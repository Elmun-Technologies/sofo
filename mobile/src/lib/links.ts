/**
 * Sofo web links → app routes, for links opened on a phone with the app installed (universal / app links,
 * `src/app/+native-intent.tsx`). Pure and unit-tested. Unknown paths open the app's home; nothing is guessed.
 */
export type EditionCode = "tr" | "us";

const TITLE: Record<string, { edition: EditionCode; type: "movie" | "tv" }> = {
  "tr/film": { edition: "tr", type: "movie" },
  "tr/dizi": { edition: "tr", type: "tv" },
  "us/movie": { edition: "us", type: "movie" },
  "us/tv": { edition: "us", type: "tv" },
};

const HUBS: Record<string, string> = {
  "tr/turkce-dublaj": "/dub",
  "us/spanish-audio": "/dub",
  "tr/yeni-ve-ayrilanlar": "/changes",
  "us/new-and-leaving": "/changes",
  "tr/listem": "/list",
  "tr/filmler": "/browse?type=movie",
  "tr/diziler": "/browse?type=tv",
  "us/movies": "/browse?type=movie",
  "us/series": "/browse?type=tv",
};

const APP_ROUTES = /^\/(title\/(movie|tv)\/[a-z0-9-]+|share\/(movie|tv)\/[a-z0-9-]+|browse|ask|alerts|me|dub|changes|list|settings|onboarding)?$/;
const SLUG = /^[a-z0-9-]{1,120}$/;

/** `path` is what the OS hands the app: a full https URL, `sofo://…`, or a bare path. */
export function appPathFor(path: string): string {
  // Development builds wrap the path: exp://host:8081/--/title/movie/x.
  const dev = path.indexOf("/--/");
  if (dev >= 0) path = path.slice(dev + 3);
  let u: URL;
  try {
    u = new URL(path, "https://sofo.invalid");
  } catch {
    return "/";
  }
  // sofo://title/movie/x → host "title", path "/movie/x".
  const raw = u.protocol === "sofo:" ? `/${u.host}${u.pathname}` : u.pathname;
  const p = raw.replace(/\/+$/, "") || "/";
  const parts = p.split("/").filter(Boolean);

  const title = TITLE[`${parts[0]}/${parts[1]}`];
  if (title && parts.length === 3 && SLUG.test(parts[2]!)) return `/title/${title.type}/${parts[2]}?edition=${title.edition}`;
  if (title && parts.length === 4 && /^sezon-\d+$/.test(parts[3]!) && SLUG.test(parts[2]!)) return `/title/${title.type}/${parts[2]}?edition=${title.edition}`;

  const hub = HUBS[`${parts[0]}/${parts[1]}`];
  if (hub && parts.length === 2) return hub;

  if ((p === "/tr/ara" || p === "/us/search") && u.searchParams.get("q")) return `/ask?q=${encodeURIComponent(u.searchParams.get("q")!.slice(0, 200))}`;

  // App routes (sofo:// links, notification taps) pass through when well-formed; keep known params only.
  if (APP_ROUTES.test(p)) {
    const keep = new URLSearchParams();
    for (const k of ["edition", "q", "kind", "type", "dub"]) {
      const v = u.searchParams.get(k);
      if (v && /^[\p{L}\p{N} ._-]{1,200}$/u.test(v)) keep.set(k, v);
    }
    return keep.size ? `${p}?${keep}` : p;
  }
  return "/";
}

/** The edition a link asks for (`?edition=`), if valid. */
export const linkEdition = (v: string | string[] | undefined): EditionCode | null => (v === "tr" || v === "us" ? v : null);
