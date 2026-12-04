/** Small form-data validators for admin server actions (pure, unit-tested). */
export type ActionState = { ok: boolean; message: string } | null;

export const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
export const MAX_TMDB_ID = 2_147_483_647;

export function str(fd: FormData, key: string, max = 5000): string {
  const v = fd.get(key);
  return typeof v === "string" ? v.trim().slice(0, max) : "";
}

/** Positive integer (≤ int4 max) or null. Accepts only plain digits. */
export function posInt(value: unknown): number | null {
  if (typeof value !== "string" && typeof value !== "number") return null;
  const s = String(value).trim();
  if (!/^\d{1,10}$/.test(s)) return null;
  const n = Number(s);
  return n >= 1 && n <= MAX_TMDB_ID ? n : null;
}

/** Accepts a bare TMDB id or a TMDB URL (themoviedb.org/movie/123-name). */
export function parseTmdbInput(raw: string): { id: number; type?: "movie" | "tv" } | null {
  const s = raw.trim();
  const id = posInt(s);
  if (id) return { id };
  try {
    // Keep bare-domain URLs convenient, but never match a trusted domain inside an arbitrary string.
    const url = new URL(/^(?:www\.)?themoviedb\.org\//i.test(s) ? `https://${s}` : s);
    if (!["http:", "https:"].includes(url.protocol) || !["themoviedb.org", "www.themoviedb.org"].includes(url.hostname) || url.port || url.username || url.password) return null;
    const path = url.pathname.match(/^\/(movie|tv)\/(\d+)(?:-[^/]+)?\/?$/);
    const tmdbId = path && posInt(path[2]);
    return tmdbId ? { id: tmdbId, type: path[1] as "movie" | "tv" } : null;
  } catch {
    return null;
  }
}
