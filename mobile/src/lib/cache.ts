/**
 * Last good API responses on the device, so the app still shows something when the phone is offline.
 * Public catalogue data only (the same JSON the API sends); the request key never leaves the phone.
 * Each entry keeps the time it was saved; screens say so when they fall back to it.
 */
import AsyncStorage from "@react-native-async-storage/async-storage";

const PREFIX = "sofo.cache.v1:";
const INDEX = `${PREFIX}index`;
/** Most-recently-used entries kept. Home ≈ 60–120 KB of JSON, so this stays well under Android's 6 MB default. */
const MAX_ENTRIES = 20;
const MAX_BYTES = 400_000;
/** Older than this is not shown at all: availability changes too often to be useful. */
export const MAX_AGE_MS = 14 * 86_400_000;

export type Cached<T> = { savedAt: string; data: T };

// Index writes are serialised so two screens saving at once never drop each other's key.
let queue: Promise<unknown> = Promise.resolve();
const serial = <R>(job: () => Promise<R>): Promise<R> => {
  const next = queue.then(job, job);
  queue = next.catch(() => undefined);
  return next;
};

async function readIndex(): Promise<string[]> {
  try {
    const raw = await AsyncStorage.getItem(INDEX);
    const v: unknown = raw ? JSON.parse(raw) : [];
    return Array.isArray(v) ? v.filter((k): k is string => typeof k === "string") : [];
  } catch {
    return [];
  }
}

/** Pure: most recent first, unique, at most `max`; returns the keys to keep and the keys to drop. */
export function touchIndex(index: string[], key: string, max = MAX_ENTRIES): { keep: string[]; drop: string[] } {
  const next = [key, ...index.filter((k) => k !== key)];
  return { keep: next.slice(0, max), drop: next.slice(max) };
}

export async function readCache<T>(key: string, now = Date.now()): Promise<Cached<T> | null> {
  try {
    const raw = await AsyncStorage.getItem(PREFIX + key);
    if (!raw) return null;
    const v = JSON.parse(raw) as Partial<Cached<T>>;
    if (typeof v.savedAt !== "string" || v.data === undefined) return null;
    if (now - Date.parse(v.savedAt) > MAX_AGE_MS) return null;
    return { savedAt: v.savedAt, data: v.data };
  } catch {
    return null;
  }
}

export function writeCache<T>(key: string, data: T, now = new Date()): Promise<void> {
  return serial(async () => {
    try {
      const raw = JSON.stringify({ savedAt: now.toISOString(), data });
      if (raw.length > MAX_BYTES) return;
      await AsyncStorage.setItem(PREFIX + key, raw);
      const { keep, drop } = touchIndex(await readIndex(), key);
      await AsyncStorage.setItem(INDEX, JSON.stringify(keep));
      if (drop.length) await AsyncStorage.multiRemove(drop.map((k) => PREFIX + k));
    } catch {
      // Storage full or unavailable: the app works without the offline copy.
    }
  });
}

/** "Reset" in Me clears everything personal, offline copies included. */
export async function clearCache(): Promise<void> {
  await serial(async () => {
    const keys = await readIndex();
    await AsyncStorage.multiRemove([INDEX, ...keys.map((k) => PREFIX + k)]);
  });
}
