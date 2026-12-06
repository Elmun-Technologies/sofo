/**
 * next/image loader (production, 2026-12-05): TMDB artwork is served straight from TMDB's global CDN
 * at the nearest pre-rendered size; nothing goes through our server's image optimizer. One Coolify box
 * serving worldwide traffic must not spend CPU resizing JPEGs, and TMDB's CDN is closer to most visitors.
 * Local files (/sample, /fonts, logos) are already small and served as static assets with long caching.
 */
type LoaderArgs = { src: string; width: number; quality?: number };

const TMDB = /^https:\/\/image\.tmdb\.org\/t\/p\/(w\d+|h\d+|original)(\/.+)$/;

// Size ladders per image kind (TMDB /configuration): the requested size in the URL tells us the kind.
const BACKDROP = [300, 780, 1280];
const STILL = [92, 185, 300];
const PROFILE = [45, 185];
const POSTER = [92, 154, 185, 342, 500, 780];

function ladder(size: string): number[] {
  const w = Number(size.slice(1));
  if (size === "original" || w >= 1280) return BACKDROP;
  if (w === 300) return STILL;
  if (w <= 185 && w !== 154 && w !== 92) return PROFILE;
  return POSTER;
}

export default function sofoImageLoader({ src, width }: LoaderArgs): string {
  const m = TMDB.exec(src);
  if (!m) return src.startsWith("/") ? `${src}?w=${width}` : src;
  const [, size, file] = m as unknown as [string, string, string];
  const sizes = ladder(size);
  const pick = sizes.find((s) => s >= width) ?? sizes[sizes.length - 1]!;
  return `https://image.tmdb.org/t/p/w${pick}${file}`;
}
