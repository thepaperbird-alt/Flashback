import {
  deleteDoc,
  doc,
  getDoc,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import {
  OperationType,
  db,
  handleFirestoreError,
} from '../firebase';
import {
  normalizeXtreamServerUrl,
  type XtreamCredentials,
} from './xtreamClient';

// Limits mirrored verbatim from firebase-blueprint.json
const MAX_UID_LEN = 128;
const MAX_SERVER_URL_LEN = 500;
const MAX_USERNAME_LEN = 128;
const MAX_PASSWORD_LEN = 256;
const MAX_CHANNEL_ID_LEN = 64;
const MAX_CHANNEL_NAME_LEN = 160;
const MAX_FAVORITES_COUNT = 100;
const SERVER_URL_PATTERN = /^https?:\/\/[^\s@]+$/;
const ID_PATTERN = /^[a-zA-Z0-9_-]+$/;
const CHANNEL_ID_PATTERN = /^[a-zA-Z0-9_-]*$/;
const FAVORITE_CHANNEL_ID_PATTERN = /^[a-zA-Z0-9_-]+$/;

export interface SavedLiveTvConfig extends XtreamCredentials {
  lastChannelId: string;
  lastChannelName: string;
  favoriteChannelIds: string[];
}

function getConfigRef(uid: string) {
  return doc(db, 'users', uid, 'liveTvSettings', 'config');
}

function getConfigPath(uid: string): string {
  return `users/${uid}/liveTvSettings/config`;
}

function sanitizeChannelId(raw?: string): string {
  const trimmed = (raw ?? '').trim().slice(0, MAX_CHANNEL_ID_LEN);
  return CHANNEL_ID_PATTERN.test(trimmed) ? trimmed : '';
}

function sanitizeChannelName(raw?: string): string {
  return (raw ?? '').trim().slice(0, MAX_CHANNEL_NAME_LEN);
}

export function sanitizeFavoriteChannelIds(raw?: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const clean: string[] = [];
  for (const item of raw) {
    if (typeof item !== 'string') continue;
    const trimmed = item.trim();
    if (
      trimmed.length < 1 ||
      trimmed.length > MAX_CHANNEL_ID_LEN ||
      !FAVORITE_CHANNEL_ID_PATTERN.test(trimmed) ||
      seen.has(trimmed)
    ) {
      continue;
    }
    seen.add(trimmed);
    clean.push(trimmed);
    if (clean.length >= MAX_FAVORITES_COUNT) break;
  }
  return clean;
}

function assertValidPayload(
  uid: string,
  creds: XtreamCredentials
): { serverUrl: string; username: string; password: string } {
  if (!ID_PATTERN.test(uid) || uid.length > MAX_UID_LEN) {
    throw new Error('Invalid user account identifier.');
  }
  const serverUrl = normalizeXtreamServerUrl(creds.serverUrl);
  if (
    serverUrl.length < 8 ||
    serverUrl.length > MAX_SERVER_URL_LEN ||
    !SERVER_URL_PATTERN.test(serverUrl)
  ) {
    throw new Error('Server URL must be a valid http(s) address under 500 characters.');
  }
  const username = creds.username.trim();
  if (username.length < 1 || username.length > MAX_USERNAME_LEN) {
    throw new Error('Username must be between 1 and 128 characters.');
  }
  const password = creds.password;
  if (password.length < 1 || password.length > MAX_PASSWORD_LEN) {
    throw new Error('Password must be between 1 and 256 characters.');
  }
  return { serverUrl, username, password };
}

export async function loadSavedLiveTvConfig(
  uid: string
): Promise<SavedLiveTvConfig | null> {
  const path = getConfigPath(uid);
  try {
    const snap = await getDoc(getConfigRef(uid));
    if (!snap.exists()) return null;
    const data = snap.data();
    if (
      typeof data.serverUrl !== 'string' ||
      typeof data.username !== 'string' ||
      typeof data.password !== 'string'
    ) {
      return null;
    }
    return {
      serverUrl: data.serverUrl,
      username: data.username,
      password: data.password,
      lastChannelId:
        typeof data.lastChannelId === 'string' ? data.lastChannelId : '',
      lastChannelName:
        typeof data.lastChannelName === 'string' ? data.lastChannelName : '',
      favoriteChannelIds: sanitizeFavoriteChannelIds(data.favoriteChannelIds),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function saveLiveTvConfig(
  uid: string,
  creds: XtreamCredentials,
  lastChannel?: { id: string; name: string },
  favoriteChannelIds?: string[]
): Promise<void> {
  const path = getConfigPath(uid);
  const clean = assertValidPayload(uid, creds);
  const lastChannelId = sanitizeChannelId(lastChannel?.id);
  const lastChannelName = sanitizeChannelName(lastChannel?.name);
  const ref = getConfigRef(uid);

  try {
    const existing = await getDoc(ref);
    if (existing.exists()) {
      const updatePayload: Record<string, unknown> = {
        serverUrl: clean.serverUrl,
        username: clean.username,
        password: clean.password,
        lastChannelId,
        lastChannelName,
        updatedAt: serverTimestamp(),
      };
      if (favoriteChannelIds !== undefined) {
        updatePayload.favoriteChannelIds = sanitizeFavoriteChannelIds(
          favoriteChannelIds
        );
      }
      await updateDoc(ref, updatePayload);
    } else {
      await setDoc(ref, {
        userId: uid,
        serverUrl: clean.serverUrl,
        username: clean.username,
        password: clean.password,
        lastChannelId,
        lastChannelName,
        favoriteChannelIds: sanitizeFavoriteChannelIds(favoriteChannelIds),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function updateSavedLastChannel(
  uid: string,
  channel: { id: string; name: string }
): Promise<void> {
  const path = getConfigPath(uid);
  const lastChannelId = sanitizeChannelId(channel.id);
  const lastChannelName = sanitizeChannelName(channel.name);
  try {
    await updateDoc(getConfigRef(uid), {
      lastChannelId,
      lastChannelName,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function updateSavedFavorites(
  uid: string,
  favoriteChannelIds: string[]
): Promise<void> {
  const path = getConfigPath(uid);
  const cleanIds = sanitizeFavoriteChannelIds(favoriteChannelIds);
  try {
    await updateDoc(getConfigRef(uid), {
      favoriteChannelIds: cleanIds,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteSavedLiveTvConfig(uid: string): Promise<void> {
  const path = getConfigPath(uid);
  try {
    await deleteDoc(getConfigRef(uid));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
