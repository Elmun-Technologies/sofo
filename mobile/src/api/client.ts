/** Read-only client for the site’s app API v1 (app/api/app/v1 in the Next.js project). */
import type { AppAsk, AppBrowse, AppBrowseFilters, AppChanges, AppHome, AppList, AppSearch, AppTitle } from "./types";

/** Site origin. Set EXPO_PUBLIC_SOFO_API at build time (EAS env / .env); dev default is a local `pnpm dev`. */
export const API_ORIGIN = (process.env.EXPO_PUBLIC_SOFO_API ?? "http://localhost:3000").replace(/\/+$/, "");

export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

const TIMEOUT_MS = 15_000;

async function get<T>(path: string, params: Record<string, string | number | boolean | null | undefined>): Promise<T> {
  const qs = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v === null || v === undefined || v === false || v === "") continue;
    qs.set(k, v === true ? "1" : String(v));
  }
  const url = `${API_ORIGIN}/api/app/v1/${path}${qs.size ? `?${qs}` : ""}`;
  let res: Response;
  // A request that hangs on a bad connection counts as offline, so the saved copy can take over.
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), TIMEOUT_MS);
  try {
    res = await fetch(url, { headers: { accept: "application/json" }, signal: ctl.signal });
  } catch {
    throw new ApiError(0, "offline");
  } finally {
    clearTimeout(timer);
  }
  if (!res.ok) throw new ApiError(res.status, res.status === 404 ? "not_found" : "server");
  return (await res.json()) as T;
}

export const api = {
  home: (edition: string, services: string[]) => get<AppHome>("home", { edition, services: services.join(",") }),
  title: (edition: string, type: string, slug: string) => get<AppTitle>(`title/${encodeURIComponent(type)}/${encodeURIComponent(slug)}`, { edition }),
  search: (edition: string, q: string) => get<AppSearch>("search", { edition, q }),
  ask: (edition: string, q: string) => get<AppAsk>("ask", { edition, q }),
  changes: (edition: string, kind: "new" | "leaving") => get<AppChanges>("changes", { edition, kind }),
  list: (edition: string, ids: number[]) => get<AppList>("list", { edition, ids: ids.join(",") }),
  browse: (edition: string, f: Partial<AppBrowseFilters>, page = 1) =>
    get<AppBrowse>("browse", { edition, type: f.type, dub: f.dub, sub: f.sub, free: f.free, service: f.service, page }),
};

/** Posters/logos: absolute TMDB URLs pass through; sample data paths (/sample/…) resolve against the site. */
export function img(path: string | null | undefined): string | null {
  if (!path) return null;
  return /^https?:\/\//.test(path) ? path : `${API_ORIGIN}${path.startsWith("/") ? "" : "/"}${path}`;
}
