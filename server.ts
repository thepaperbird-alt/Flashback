import crypto from 'node:crypto';
import dns from 'node:dns/promises';
import net from 'node:net';
import path from 'node:path';
import { Readable } from 'node:stream';
import type { ReadableStream as WebReadableStream } from 'node:stream/web';
import { fileURLToPath } from 'node:url';
import express from 'express';
import type { Request, Response } from 'express';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

const ALLOWED_ACTIONS = new Set(['get_live_categories', 'get_live_streams']);
const STREAM_ID_PATTERN = /^[a-zA-Z0-9_-]{1,64}$/;
const TOKEN_PATTERN = /^[A-Za-z0-9_-]{16,64}$/;
const REF_PATTERN = /^[A-Za-z0-9_-]{6,32}$/;

const MAX_SESSIONS = 400;
const SESSION_TTL_MS = 6 * 60 * 60 * 1000; // 6 hours
const MAX_REFS_PER_SESSION = 800;
const MAX_REDIRECTS = 4;
const MAX_JSON_BYTES = 30 * 1024 * 1024; // 30 MB for large IPTV channel lists
const MAX_PLAYLIST_BYTES = 2 * 1024 * 1024; // 2 MB for .m3u8 playlists

const SAFE_MEDIA_CONTENT_TYPES = new Set([
  'application/vnd.apple.mpegurl',
  'application/x-mpegurl',
  'audio/mpegurl',
  'video/mp2t',
  'video/mpeg',
  'video/mp4',
  'audio/aac',
  'audio/mpeg',
  'audio/mp4',
  'application/octet-stream',
]);

interface StreamSession {
  token: string;
  baseUrl: string;
  username: string;
  password: string;
  streamId: string;
  ext: 'm3u8' | 'ts';
  createdAt: number;
  lastUsedAt: number;
  refs: Map<string, string>;
}

const streamSessions = new Map<string, StreamSession>();

function pruneSessions(): void {
  const now = Date.now();
  for (const [token, session] of streamSessions.entries()) {
    if (now - session.lastUsedAt > SESSION_TTL_MS) {
      streamSessions.delete(token);
    }
  }
  while (streamSessions.size > MAX_SESSIONS) {
    const oldestKey = streamSessions.keys().next().value;
    if (!oldestKey) break;
    streamSessions.delete(oldestKey);
  }
}

function getSession(token: string): StreamSession | null {
  if (!TOKEN_PATTERN.test(token)) return null;
  const session = streamSessions.get(token);
  if (!session) return null;
  if (Date.now() - session.lastUsedAt > SESSION_TTL_MS) {
    streamSessions.delete(token);
    return null;
  }
  session.lastUsedAt = Date.now();
  return session;
}

function registerRef(session: StreamSession, targetUrl: string): string {
  const ref = crypto.randomBytes(9).toString('base64url');
  session.refs.set(ref, targetUrl);
  if (session.refs.size > MAX_REFS_PER_SESSION) {
    const oldestRef = session.refs.keys().next().value;
    if (oldestRef) session.refs.delete(oldestRef);
  }
  return ref;
}

function isBlockedIpv4(ip: string): boolean {
  const parts = ip.split('.').map((part) => Number(part));
  if (parts.length !== 4 || parts.some((n) => !Number.isInteger(n) || n < 0 || n > 255)) {
    return true;
  }
  const [a, b] = parts;
  if (a === 0) return true; // 0.0.0.0/8 unspecified
  if (a === 10) return true; // 10.0.0.0/8 private
  if (a === 100 && b >= 64 && b <= 127) return true; // 100.64.0.0/10 CGNAT
  if (a === 127) return true; // 127.0.0.0/8 loopback
  if (a === 169 && b === 254) return true; // 169.254.0.0/16 link-local / metadata
  if (a === 172 && b >= 16 && b <= 31) return true; // 172.16.0.0/12 private
  if (a === 192 && b === 0 && parts[2] === 0) return true; // 192.0.0.0/24 IETF
  if (a === 192 && b === 168) return true; // 192.168.0.0/16 private
  if (a === 198 && (b === 18 || b === 19)) return true; // benchmarking
  if (a >= 224) return true; // multicast & reserved
  return false;
}

function isBlockedIp(rawIp: string): boolean {
  const ip = rawIp.trim().toLowerCase();
  const family = net.isIP(ip);
  if (family === 4) {
    return isBlockedIpv4(ip);
  }
  if (family === 6) {
    if (ip === '::' || ip === '::1') return true;
    if (ip.startsWith('fc') || ip.startsWith('fd')) return true; // fc00::/7 ULA
    if (/^fe[89ab]/.test(ip)) return true; // fe80::/10 link-local
    if (ip.startsWith('ff')) return true; // multicast
    const mappedV4 = ip.match(/::ffff:(\d+\.\d+\.\d+\.\d+)$/);
    if (mappedV4) {
      return isBlockedIpv4(mappedV4[1]);
    }
    return false;
  }
  return true;
}

function isBlockedHostname(hostname: string): boolean {
  const host = hostname.toLowerCase().replace(/\.+$/, '');
  if (!host) return true;
  if (
    host === 'localhost' ||
    host.endsWith('.localhost') ||
    host.endsWith('.local') ||
    host.endsWith('.internal') ||
    host === 'metadata.google.internal' ||
    host === 'metadata.goog' ||
    host === 'metadata'
  ) {
    return true;
  }
  return false;
}

async function validateOutboundUrl(rawUrl: string): Promise<URL> {
  let parsed: URL;
  try {
    parsed = new URL(rawUrl);
  } catch {
    throw new Error('Invalid server URL.');
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new Error('Only http:// and https:// URLs are allowed.');
  }

  if (parsed.username || parsed.password) {
    throw new Error('Credentials are not allowed inside the URL.');
  }

  const hostname = parsed.hostname.replace(/^\[|\]$/g, '');
  if (isBlockedHostname(hostname)) {
    throw new Error('That destination host is not allowed.');
  }

  if (net.isIP(hostname)) {
    if (isBlockedIp(hostname)) {
      throw new Error('Private or internal IP addresses are not allowed.');
    }
    return parsed;
  }

  const addresses = await dns.lookup(hostname, { all: true, verbatim: true });
  if (!addresses.length) {
    throw new Error('Could not resolve server hostname.');
  }
  for (const entry of addresses) {
    if (isBlockedIp(entry.address)) {
      throw new Error('That server resolves to a private or blocked address.');
    }
  }
  return parsed;
}

function normalizeServerBaseUrl(raw: unknown): string {
  if (typeof raw !== 'string') {
    throw new Error('Please enter your Xtream server URL.');
  }
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length > 500) {
    throw new Error('Please enter a valid Xtream server URL.');
  }
  const withScheme = /^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(trimmed)
    ? trimmed
    : `https://${trimmed}`;
  const parsed = new URL(withScheme);
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new Error('Only http:// and https:// server URLs are supported.');
  }
  if (parsed.username || parsed.password) {
    throw new Error('Do not include username or password inside the server URL.');
  }
  const cleanPath = parsed.pathname
    .replace(/\/(player_api\.php|get\.php|xmltv\.php)\/?$/i, '')
    .replace(/\/+$/, '');
  return `${parsed.origin}${cleanPath}`;
}

function isAllowedOrigin(req: Request): boolean {
  const origin = req.get('origin');
  if (!origin) return true;
  const forwardedHost = req.get('x-forwarded-host')?.split(',')[0]?.trim();
  const host = forwardedHost || req.get('host');
  if (!host) return false;
  try {
    const originUrl = new URL(origin);
    return originUrl.host === host;
  } catch {
    return false;
  }
}

async function fetchWithValidatedRedirects(
  initialUrl: string,
  timeoutMs: number,
  signal?: AbortSignal
): Promise<{ response: globalThis.Response; finalUrl: string }> {
  let currentUrl = initialUrl;
  for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
    const validated = await validateOutboundUrl(currentUrl);
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    const onExternalAbort = () => controller.abort();
    signal?.addEventListener('abort', onExternalAbort, { once: true });

    let response: globalThis.Response;
    try {
      response = await fetch(validated.toString(), {
        method: 'GET',
        redirect: 'manual',
        signal: controller.signal,
        headers: {
          'User-Agent': 'RetroTube-LiveTV/1.0',
          Accept: '*/*',
        },
      });
    } finally {
      clearTimeout(timer);
      signal?.removeEventListener('abort', onExternalAbort);
    }

    if (
      response.status >= 300 &&
      response.status < 400 &&
      response.headers.get('location')
    ) {
      const location = response.headers.get('location')!;
      try {
        await response.body?.cancel();
      } catch {
        // Ignore body cancel errors
      }
      if (hop === MAX_REDIRECTS) {
        throw new Error('Too many redirects from IPTV server.');
      }
      currentUrl = new URL(location, validated.toString()).toString();
      continue;
    }

    return { response, finalUrl: validated.toString() };
  }

  throw new Error('Too many redirects from IPTV server.');
}

async function readResponseTextWithLimit(
  response: globalThis.Response,
  maxBytes: number
): Promise<string> {
  const reader = response.body?.getReader();
  if (!reader) return '';
  const chunks: Uint8Array[] = [];
  let total = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    if (!value) continue;
    total += value.byteLength;
    if (total > maxBytes) {
      try {
        await reader.cancel();
      } catch {
        // Ignore
      }
      throw new Error('Response from IPTV server exceeded the allowed size limit.');
    }
    chunks.push(value);
  }
  const merged = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    merged.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return new TextDecoder('utf-8').decode(merged);
}

function isLikelyPlaylistUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    return parsed.pathname.toLowerCase().endsWith('.m3u8');
  } catch {
    return /\.m3u8(\?|$)/i.test(rawUrl);
  }
}

function rewritePlaylist(
  playlistText: string,
  basePlaylistUrl: string,
  session: StreamSession
): string {
  const toProxyPath = (rawUri: string): string => {
    const trimmed = rawUri.trim();
    if (!trimmed) return rawUri;
    let resolved: string;
    try {
      const url = new URL(trimmed, basePlaylistUrl);
      if (url.protocol !== 'http:' && url.protocol !== 'https:') {
        return '';
      }
      if (url.username || url.password) {
        return '';
      }
      resolved = url.toString();
    } catch {
      return '';
    }
    const ref = registerRef(session, resolved);
    if (isLikelyPlaylistUrl(resolved)) {
      return `/api/iptv/hls/${session.token}/sub/${ref}`;
    }
    return `/api/iptv/seg/${session.token}/${ref}`;
  };

  return playlistText
    .split(/\r?\n/)
    .map((line) => {
      const trimmed = line.trim();
      if (!trimmed) return line;
      if (trimmed.startsWith('#')) {
        return line.replace(/URI="([^"]+)"/g, (_match, uri: string) => {
          const proxied = toProxyPath(uri);
          return proxied ? `URI="${proxied}"` : 'URI=""';
        });
      }
      return toProxyPath(trimmed);
    })
    .join('\n');
}

function pickSafeMediaContentType(raw: string | null): string {
  if (!raw) return 'application/octet-stream';
  const base = raw.split(';')[0]?.trim().toLowerCase() ?? '';
  if (SAFE_MEDIA_CONTENT_TYPES.has(base)) return base;
  return 'application/octet-stream';
}

async function handlePlaylistRequest(
  req: Request,
  res: Response,
  session: StreamSession,
  targetUrl: string
): Promise<void> {
  const abortController = new AbortController();
  const onClose = () => {
    if (!res.writableEnded) {
      abortController.abort();
    }
  };
  res.on('close', onClose);

  try {
    const { response, finalUrl } = await fetchWithValidatedRedirects(
      targetUrl,
      15000,
      abortController.signal
    );

    if (!response.ok) {
      try {
        await response.body?.cancel();
      } catch {
        // Ignore
      }
      res.status(response.status).send('Upstream playlist unavailable.');
      return;
    }

    const text = await readResponseTextWithLimit(response, MAX_PLAYLIST_BYTES);
    const rewritten = rewritePlaylist(text, finalUrl, session);
    res
      .status(200)
      .set({
        'Content-Type': 'application/vnd.apple.mpegurl; charset=utf-8',
        'Cache-Control': 'no-store',
        'X-Content-Type-Options': 'nosniff',
      })
      .send(rewritten);
  } catch (err) {
    if (abortController.signal.aborted || res.writableEnded) return;
    const message =
      err instanceof Error ? err.message : 'Could not load IPTV playlist.';
    res.status(502).set('X-Content-Type-Options', 'nosniff').send(message);
  } finally {
    res.off('close', onClose);
  }
}

async function startServer(): Promise<void> {
  const app = express();
  app.set('trust proxy', 1);
  app.disable('x-powered-by');
  app.use(express.json({ limit: '16kb' }));

  app.post('/api/iptv/player_api', async (req: Request, res: Response) => {
    res.set('X-Content-Type-Options', 'nosniff');
    res.set('Cache-Control', 'no-store');

    if (!isAllowedOrigin(req)) {
      res.status(403).json({ error: 'Cross-origin request rejected.' });
      return;
    }

    const body = req.body as Record<string, unknown> | undefined;
    const username = typeof body?.username === 'string' ? body.username.trim() : '';
    const password = typeof body?.password === 'string' ? body.password : '';
    const rawAction = typeof body?.action === 'string' ? body.action.trim() : '';

    if (!username || !password) {
      res.status(400).json({ error: 'Please enter both your username and password.' });
      return;
    }

    if (username.length > 160 || password.length > 160) {
      res.status(400).json({ error: 'Invalid credentials length.' });
      return;
    }

    if (rawAction && !ALLOWED_ACTIONS.has(rawAction)) {
      res.status(400).json({ error: 'Unsupported IPTV action.' });
      return;
    }

    let baseUrl: string;
    try {
      baseUrl = normalizeServerBaseUrl(body?.serverUrl);
      await validateOutboundUrl(baseUrl);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Invalid IPTV server URL.';
      res.status(400).json({ error: msg });
      return;
    }

    const apiUrl = new URL(`${baseUrl}/player_api.php`);
    apiUrl.searchParams.set('username', username);
    apiUrl.searchParams.set('password', password);
    if (rawAction) {
      apiUrl.searchParams.set('action', rawAction);
    }

    const abortController = new AbortController();
    const onClose = () => {
      if (!res.writableEnded) {
        abortController.abort();
      }
    };
    res.on('close', onClose);

    try {
      const timeoutMs = rawAction === 'get_live_streams' ? 20000 : 12000;
      const { response } = await fetchWithValidatedRedirects(
        apiUrl.toString(),
        timeoutMs,
        abortController.signal
      );

      if (!response.ok) {
        try {
          await response.body?.cancel();
        } catch {
          // Ignore
        }
        res.status(response.status).json({
          error: `Server rejected the request (HTTP ${response.status}). Check your URL and login.`,
        });
        return;
      }

      const rawText = await readResponseTextWithLimit(response, MAX_JSON_BYTES);
      let parsedJson: unknown;
      try {
        parsedJson = JSON.parse(rawText);
      } catch {
        res.status(502).json({ error: 'Unexpected response from Xtream server.' });
        return;
      }

      res.status(200).json(parsedJson);
    } catch (err) {
      if (abortController.signal.aborted || res.writableEnded) return;
      if (err instanceof Error && err.name === 'AbortError') {
        res
          .status(504)
          .json({ error: 'Connection timed out. Check your server URL and try again.' });
        return;
      }
      const message =
        err instanceof Error
          ? err.message
          : 'Could not reach your IPTV server from the proxy.';
      res.status(502).json({ error: message });
    } finally {
      res.off('close', onClose);
    }
  });

  app.post('/api/iptv/stream-session', async (req: Request, res: Response) => {
    res.set('X-Content-Type-Options', 'nosniff');
    res.set('Cache-Control', 'no-store');

    if (!isAllowedOrigin(req)) {
      res.status(403).json({ error: 'Cross-origin request rejected.' });
      return;
    }

    const body = req.body as Record<string, unknown> | undefined;
    const username = typeof body?.username === 'string' ? body.username.trim() : '';
    const password = typeof body?.password === 'string' ? body.password : '';
    const streamId = typeof body?.streamId === 'string' ? body.streamId.trim() : '';
    const ext = body?.ext === 'ts' ? 'ts' : 'm3u8';

    if (!username || !password || !STREAM_ID_PATTERN.test(streamId)) {
      res.status(400).json({ error: 'Invalid stream request.' });
      return;
    }

    if (username.length > 160 || password.length > 160) {
      res.status(400).json({ error: 'Invalid credentials length.' });
      return;
    }

    let baseUrl: string;
    try {
      baseUrl = normalizeServerBaseUrl(body?.serverUrl);
      await validateOutboundUrl(baseUrl);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Invalid IPTV server URL.';
      res.status(400).json({ error: msg });
      return;
    }

    pruneSessions();
    const token = crypto.randomBytes(18).toString('base64url');
    const now = Date.now();
    const session: StreamSession = {
      token,
      baseUrl,
      username,
      password,
      streamId,
      ext,
      createdAt: now,
      lastUsedAt: now,
      refs: new Map<string, string>(),
    };
    streamSessions.set(token, session);

    if (ext === 'ts') {
      const upstream = `${baseUrl}/live/${encodeURIComponent(username)}/${encodeURIComponent(password)}/${encodeURIComponent(streamId)}.ts`;
      const ref = registerRef(session, upstream);
      res.status(200).json({ streamPath: `/api/iptv/seg/${token}/${ref}` });
      return;
    }

    res.status(200).json({ streamPath: `/api/iptv/hls/${token}/index.m3u8` });
  });

  app.get('/api/iptv/hls/:token/index.m3u8', async (req: Request, res: Response) => {
    const token = String(req.params.token ?? '');
    const session = getSession(token);
    if (!session) {
      res.status(404).set('X-Content-Type-Options', 'nosniff').send('Stream session expired.');
      return;
    }

    const upstream = `${session.baseUrl}/live/${encodeURIComponent(session.username)}/${encodeURIComponent(session.password)}/${encodeURIComponent(session.streamId)}.m3u8`;
    await handlePlaylistRequest(req, res, session, upstream);
  });

  app.get('/api/iptv/hls/:token/sub/:ref', async (req: Request, res: Response) => {
    const token = String(req.params.token ?? '');
    const ref = String(req.params.ref ?? '');
    const session = getSession(token);
    if (!session || !REF_PATTERN.test(ref)) {
      res.status(404).set('X-Content-Type-Options', 'nosniff').send('Playlist not found.');
      return;
    }

    const upstream = session.refs.get(ref);
    if (!upstream) {
      res.status(404).set('X-Content-Type-Options', 'nosniff').send('Playlist expired.');
      return;
    }

    await handlePlaylistRequest(req, res, session, upstream);
  });

  app.get('/api/iptv/seg/:token/:ref', async (req: Request, res: Response) => {
    const token = String(req.params.token ?? '');
    const ref = String(req.params.ref ?? '');
    const session = getSession(token);
    if (!session || !REF_PATTERN.test(ref)) {
      res.status(404).set('X-Content-Type-Options', 'nosniff').send('Segment not found.');
      return;
    }

    const upstream = session.refs.get(ref);
    if (!upstream) {
      res.status(404).set('X-Content-Type-Options', 'nosniff').send('Segment expired.');
      return;
    }

    const abortController = new AbortController();
    const onClose = () => {
      if (!res.writableEnded) {
        abortController.abort();
      }
    };
    res.on('close', onClose);

    try {
      const { response } = await fetchWithValidatedRedirects(
        upstream,
        15000,
        abortController.signal
      );

      if (!response.ok || !response.body) {
        try {
          await response.body?.cancel();
        } catch {
          // Ignore
        }
        res.status(response.status || 502).set('X-Content-Type-Options', 'nosniff').end();
        return;
      }

      const contentType = pickSafeMediaContentType(response.headers.get('content-type'));
      res.status(200).set({
        'Content-Type': contentType,
        'Cache-Control': 'private, max-age=10',
        'X-Content-Type-Options': 'nosniff',
      });

      const nodeStream = Readable.fromWeb(response.body as unknown as WebReadableStream);
      nodeStream.on('error', () => {
        if (!res.headersSent) {
          res.status(502).end();
        } else {
          res.end();
        }
      });
      nodeStream.pipe(res);
    } catch {
      if (!abortController.signal.aborted && !res.headersSent) {
        res.status(502).set('X-Content-Type-Options', 'nosniff').end();
      }
    } finally {
      res.off('close', onClose);
    }
  });

  app.all('/api/*', (_req: Request, res: Response) => {
    res.status(404).json({ error: 'API route not found.' });
  });

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`RetroTube server listening on port ${PORT}`);
  });
}

void startServer();
