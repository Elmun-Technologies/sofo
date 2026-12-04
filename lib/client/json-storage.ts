/** Validated JSON storage with a session-memory fallback for privacy mode / full storage. */
export type Validator<T> = (value: unknown) => value is T;
type StorageAccess = Pick<Storage, "getItem" | "setItem">;
type Entry = { raw: string | null; value: unknown };

export const isRecord = (value: unknown): value is Record<string, unknown> => value !== null && typeof value === "object" && !Array.isArray(value);
export const isStringArray = (value: unknown): value is string[] => Array.isArray(value) && value.every((item) => typeof item === "string");
export const isBoolean = (value: unknown): value is boolean => typeof value === "boolean";
export const isNullableString = (value: unknown): value is string | null => value === null || typeof value === "string";

export function createJsonStorage(access: () => StorageAccess) {
  const cache = new Map<string, Entry>();

  function read<T>(key: string, fallback: T, validate?: Validator<T>): T {
    const hit = cache.get(key);
    let raw: string | null;
    try {
      raw = access().getItem(key);
    } catch {
      // Storage getters themselves can throw SecurityError. Keep this tab usable without persistence.
      return hit && (!validate || validate(hit.value)) ? hit.value as T : fallback;
    }
    if (hit && hit.raw === raw) return !validate || validate(hit.value) ? hit.value as T : fallback;
    let value: T = fallback;
    try {
      const parsed: unknown = raw === null ? undefined : JSON.parse(raw);
      if (raw !== null && (!validate || validate(parsed))) value = parsed as T;
    } catch {
      // Broken JSON is treated just like a missing value, not a render error.
    }
    cache.set(key, { raw, value });
    return value;
  }

  function write<T>(key: string, fallback: T, next: T | ((prev: T) => T), validate?: Validator<T>): void {
    const prev = read(key, fallback, validate);
    const value = typeof next === "function" ? (next as (p: T) => T)(prev) : next;
    // If persistence fails, associate the in-memory value with the last observed disk value.
    // Subsequent reads retain it until a real cross-tab storage change is observed.
    let raw = cache.get(key)?.raw ?? null;
    try {
      const serialized = JSON.stringify(value);
      access().setItem(key, serialized);
      raw = serialized;
    } catch {
      // QuotaExceededError and SecurityError must not break click handlers.
    }
    cache.set(key, { raw, value });
  }

  return { read, write };
}
