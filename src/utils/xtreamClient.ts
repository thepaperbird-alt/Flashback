export interface XtreamCredentials {
  serverUrl: string;
  username: string;
  password: string;
}

export interface XtreamCategory {
  id: string;
  name: string;
}

export interface XtreamChannel {
  id: string;
  num: number;
  name: string;
  categoryId: string;
  categoryName: string;
  iconUrl: string | null;
}

export interface XtreamConnectionResult {
  normalizedServerUrl: string;
  categories: XtreamCategory[];
  channels: XtreamChannel[];
  accountStatus: string | null;
}

const FAVORITES_CATEGORY_PATTERN = /\b(?:fav|favs|favorites?|favourites?)\b|★|⭐/i;

export function isFavoritesCategoryName(categoryName: string): boolean {
  return FAVORITES_CATEGORY_PATTERN.test(categoryName.trim());
}

export function getPlaylistFavoriteChannels(
  channels: XtreamChannel[]
): XtreamChannel[] {
  return channels.filter((ch) => isFavoritesCategoryName(ch.categoryName));
}

export function normalizeXtreamServerUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) {
    throw new Error('Please enter your Xtream server URL.');
  }

  const withScheme = /^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(trimmed)
    ? trimmed
    : `https://${trimmed}`;

  let parsed: URL;
  try {
    parsed = new URL(withScheme);
  } catch {
    throw new Error('Enter a valid server URL (for example, https://tv.example.com:8080).');
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new Error('Only http:// and https:// server URLs are supported.');
  }

  if (parsed.username || parsed.password) {
    throw new Error('Do not include username or password inside the server URL.');
  }

  // Strip common pasted endpoints and trailing slashes
  const cleanPath = parsed.pathname
    .replace(/\/(player_api\.php|get\.php|xmltv\.php)\/?$/i, '')
    .replace(/\/+$/, '');

  return `${parsed.origin}${cleanPath}`;
}

export function isSafeHttpUrl(raw?: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return null;
    }
    return parsed.href;
  } catch {
    return null;
  }
}

export function needsMixedContentProxy(serverUrl: string): boolean {
  const pageIsHttps =
    typeof window !== 'undefined' && window.location.protocol === 'https:';
  return pageIsHttps && serverUrl.trim().toLowerCase().startsWith('http://');
}

function buildApiUrl(
  baseUrl: string,
  username: string,
  password: string,
  action?: string
): string {
  const url = new URL(`${baseUrl}/player_api.php`);
  url.searchParams.set('username', username);
  url.searchParams.set('password', password);
  if (action) {
    url.searchParams.set('action', action);
  }
  return url.toString();
}

export function buildXtreamStreamUrl(
  creds: XtreamCredentials,
  streamId: string,
  ext: 'm3u8' | 'ts' = 'm3u8'
): string {
  const safeBase = normalizeXtreamServerUrl(creds.serverUrl);
  const safeExt = ext === 'ts' ? 'ts' : 'm3u8';
  const encUser = encodeURIComponent(creds.username);
  const encPass = encodeURIComponent(creds.password);
  const encId = encodeURIComponent(streamId);
  return `${safeBase}/live/${encUser}/${encPass}/${encId}.${safeExt}`;
}

export async function createProxiedStreamUrl(
  creds: XtreamCredentials,
  streamId: string,
  ext: 'm3u8' | 'ts' = 'm3u8',
  signal?: AbortSignal
): Promise<string> {
  const normalizedServerUrl = normalizeXtreamServerUrl(creds.serverUrl);
  const res = await fetch('/api/iptv/stream-session', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      serverUrl: normalizedServerUrl,
      username: creds.username.trim(),
      password: creds.password,
      streamId,
      ext,
    }),
    signal,
  });

  const contentType = res.headers.get('content-type') || '';
  if (!res.ok || !contentType.includes('application/json')) {
    throw new Error('Could not initialize Live TV stream proxy.');
  }
  const data = (await res.json()) as { streamPath?: unknown };
  if (typeof data.streamPath !== 'string' || !data.streamPath.startsWith('/api/iptv/')) {
    throw new Error('Invalid stream proxy response.');
  }
  return data.streamPath;
}

function explainNetworkError(baseUrl: string, err: unknown): Error {
  if (err instanceof Error && err.name === 'AbortError') {
    return new Error('Connection timed out. Check your server URL and try again.');
  }

  const pageIsHttps =
    typeof window !== 'undefined' && window.location.protocol === 'https:';
  const targetIsHttp = baseUrl.startsWith('http://');

  if (pageIsHttps && targetIsHttp) {
    return new Error(
      'Could not connect to your http:// IPTV server from this host. Use an https:// URL from your provider if available, or run RetroTube with its Live TV proxy server.'
    );
  }

  return new Error(
    'Could not reach your IPTV server from the browser. Check the URL, or verify that your provider allows browser (CORS) access.'
  );
}

async function fetchJsonWithTimeout(
  url: string,
  timeoutMs = 15000,
  externalSignal?: AbortSignal
): Promise<unknown> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);

  const onExternalAbort = () => controller.abort();
  externalSignal?.addEventListener('abort', onExternalAbort, { once: true });

  try {
    const res = await fetch(url, {
      method: 'GET',
      signal: controller.signal,
      credentials: 'omit',
      referrerPolicy: 'no-referrer',
    });
    if (!res.ok) {
      if (res.status === 401 || res.status === 403 || res.status === 404) {
        throw new Error(`Server rejected the request (HTTP ${res.status}). Check your URL and login.`);
      }
      throw new Error(`Server returned HTTP ${res.status}.`);
    }
    return await res.json();
  } finally {
    window.clearTimeout(timer);
    externalSignal?.removeEventListener('abort', onExternalAbort);
  }
}

async function fetchViaServerProxy(
  baseUrl: string,
  username: string,
  password: string,
  action: 'get_live_categories' | 'get_live_streams' | undefined,
  timeoutMs: number,
  externalSignal?: AbortSignal
): Promise<unknown> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);

  const onExternalAbort = () => controller.abort();
  externalSignal?.addEventListener('abort', onExternalAbort, { once: true });

  try {
    const res = await fetch('/api/iptv/player_api', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        serverUrl: baseUrl,
        username,
        password,
        ...(action ? { action } : {}),
      }),
      signal: controller.signal,
    });

    const contentType = res.headers.get('content-type') || '';
    if (!contentType.includes('application/json')) {
      throw new Error(
        'This hosting site does not have the Live TV proxy active for http:// servers. Use an https:// server URL from your provider if available.'
      );
    }

    const payload = (await res.json()) as unknown;
    if (!res.ok) {
      const errMsg =
        payload &&
        typeof payload === 'object' &&
        'error' in payload &&
        typeof (payload as { error?: unknown }).error === 'string'
          ? (payload as { error: string }).error
          : `Server returned HTTP ${res.status}.`;
      throw new Error(errMsg);
    }
    return payload;
  } finally {
    window.clearTimeout(timer);
    externalSignal?.removeEventListener('abort', onExternalAbort);
  }
}

function isServerAuthOrProxyError(err: unknown): boolean {
  return (
    err instanceof Error &&
    (err.message.startsWith('Server ') ||
      err.message.startsWith('Invalid Xtream') ||
      err.message.startsWith('This Xtream') ||
      err.message.startsWith('Unexpected response') ||
      err.message.startsWith('This hosting site') ||
      err.message.startsWith('Private or internal') ||
      err.message.startsWith('That destination') ||
      err.message.startsWith('That server resolves') ||
      err.message.startsWith('Could not resolve') ||
      err.message.startsWith('Could not reach') ||
      err.message.startsWith('Connection timed out'))
  );
}

export async function connectXtreamLiveTv(
  rawCreds: XtreamCredentials,
  signal?: AbortSignal
): Promise<XtreamConnectionResult> {
  const normalizedServerUrl = normalizeXtreamServerUrl(rawCreds.serverUrl);
  const username = rawCreds.username.trim();
  const password = rawCreds.password;

  if (!username || !password) {
    throw new Error('Please enter both your username and password.');
  }

  let authPayload: unknown;
  let rawCategories: unknown = [];
  let rawStreams: unknown = [];

  const runBatch = async (useProxy: boolean) => {
    const fetchAction = (
      action: 'get_live_categories' | 'get_live_streams' | undefined,
      timeoutMs: number
    ) =>
      useProxy
        ? fetchViaServerProxy(
            normalizedServerUrl,
            username,
            password,
            action,
            timeoutMs,
            signal
          )
        : fetchJsonWithTimeout(
            buildApiUrl(normalizedServerUrl, username, password, action),
            timeoutMs,
            signal
          );

    const [authRes, catRes, streamRes] = await Promise.allSettled([
      fetchAction(undefined, 12000),
      fetchAction('get_live_categories', 14000),
      fetchAction('get_live_streams', 20000),
    ]);

    if (authRes.status === 'rejected') {
      throw authRes.reason;
    }
    const nextAuthPayload = authRes.value;

    if (!nextAuthPayload || typeof nextAuthPayload !== 'object') {
      throw new Error('Unexpected response from Xtream server.');
    }

    const userInfo = (nextAuthPayload as { user_info?: Record<string, unknown> })
      .user_info;
    if (!userInfo || Number(userInfo.auth) !== 1) {
      throw new Error('Invalid Xtream username or password.');
    }

    const rawStatus =
      typeof userInfo.status === 'string' ? userInfo.status : null;
    if (rawStatus && rawStatus.toLowerCase() === 'expired') {
      throw new Error('This Xtream account has expired.');
    }
    if (rawStatus && rawStatus.toLowerCase() === 'banned') {
      throw new Error('This Xtream account is suspended or banned.');
    }

    if (streamRes.status === 'rejected') {
      throw streamRes.reason;
    }

    return {
      authPayload: nextAuthPayload,
      rawStreams: streamRes.value,
      rawCategories: catRes.status === 'fulfilled' ? catRes.value : [],
    };
  };

  try {
    const preferProxy = needsMixedContentProxy(normalizedServerUrl);
    let data;
    if (preferProxy) {
      data = await runBatch(true);
    } else {
      try {
        data = await runBatch(false);
      } catch (directErr) {
        if (isServerAuthOrProxyError(directErr)) {
          throw directErr;
        }
        // Fallback through same-origin proxy when an https:// provider blocks browser CORS
        data = await runBatch(true);
      }
    }
    authPayload = data.authPayload;
    rawStreams = data.rawStreams;
    rawCategories = data.rawCategories;
  } catch (err) {
    if (isServerAuthOrProxyError(err)) {
      throw err;
    }
    throw explainNetworkError(normalizedServerUrl, err);
  }

  const userInfo = (authPayload as { user_info?: Record<string, unknown> })
    .user_info;
  const rawStatus =
    typeof userInfo?.status === 'string' ? userInfo.status : null;

  const categories: XtreamCategory[] = [];
  const categoryNameById = new Map<string, string>();

  if (Array.isArray(rawCategories)) {
    for (const entry of rawCategories) {
      if (!entry || typeof entry !== 'object') continue;
      const rec = entry as Record<string, unknown>;
      const id = rec.category_id != null ? String(rec.category_id) : '';
      const name =
        typeof rec.category_name === 'string' ? rec.category_name.trim() : '';
      if (id && name) {
        categories.push({ id, name });
        categoryNameById.set(id, name);
      }
    }
  }

  const channels: XtreamChannel[] = [];
  if (Array.isArray(rawStreams)) {
    rawStreams.forEach((entry, index) => {
      if (!entry || typeof entry !== 'object') return;
      const rec = entry as Record<string, unknown>;
      const id = rec.stream_id != null ? String(rec.stream_id).trim() : '';
      const name =
        typeof rec.name === 'string' && rec.name.trim()
          ? rec.name.trim()
          : `Channel ${index + 1}`;
      if (!id) return;

      const categoryId = rec.category_id != null ? String(rec.category_id) : '';
      const numVal = Number(rec.num);
      channels.push({
        id,
        num: Number.isFinite(numVal) && numVal > 0 ? numVal : index + 1,
        name,
        categoryId,
        categoryName: categoryNameById.get(categoryId) || 'Live TV',
        iconUrl: isSafeHttpUrl(rec.stream_icon),
      });
    });
  }

  if (channels.length === 0) {
    throw new Error('Connected successfully, but no live TV channels were returned.');
  }

  return {
    normalizedServerUrl,
    categories,
    channels,
    accountStatus: rawStatus,
  };
}
