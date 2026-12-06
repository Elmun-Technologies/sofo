/**
 * United States public-domain rule for films, by publication date only (17 U.S.C. §304 as extended
 * in 1998): a work published before 1978 is protected for 95 years from publication, to the end of
 * that calendar year. So a film first published in year Y enters the US public domain on
 * 1 January of Y + 96 (published 1930 → free since 2026-01-01; 1931 → 2027-01-01).
 *
 * Deliberately conservative: later PD routes (no notice, no renewal) need per-title evidence and are
 * not applied here. The rule is US-only — other countries count from the authors' deaths.
 */
export function usPdSince(publishedYear: number): Date {
  return new Date(Date.UTC(publishedYear + 96, 0, 1));
}

/** Latest publication year that is in the US public domain on `now`. */
export function usPdCutoffYear(now: Date): number {
  return now.getUTCFullYear() - 96;
}

export function isUsPublicDomain(publishedYear: number, now: Date): boolean {
  return publishedYear <= usPdCutoffYear(now);
}

export type IaItem = {
  identifier: string;
  exists: boolean;
  mediatype: string | null;
  dark: boolean;
  restricted: boolean;
  /** Has at least one browser-playable video derivative (MPEG4 / h.264 / Ogg). */
  hasVideo: boolean;
  runtimeMin: number | null;
  /** IA "sound" field: "sound" | "silent" | null */
  sound: string | null;
  licenseUrl: string | null;
  title: string | null;
};

export type PdStatus = "playable" | "upcoming" | "excluded";

/**
 * Whether Sofo may show the Internet Archive copy. Exclusions are conservative:
 * - the item must exist, be a public, non-restricted movie with a playable file;
 * - a "sound" copy of a film published before 1927 (before synchronized-sound features) most
 *   likely carries a later, possibly copyrighted score → excluded.
 */
export function classifyPd(publishedYear: number, ia: IaItem, now: Date): { status: PdStatus; reason: string } {
  if (!ia.exists) return { status: "excluded", reason: "archive item missing" };
  if (ia.dark || ia.restricted) return { status: "excluded", reason: "archive item not public" };
  if (ia.mediatype !== "movies") return { status: "excluded", reason: `archive item is ${ia.mediatype ?? "unknown"}, not a movie` };
  if (!ia.hasVideo) return { status: "excluded", reason: "no playable video file" };
  if (ia.sound === "sound" && publishedYear < 1927) return { status: "excluded", reason: "sound copy of a silent-era film (later score)" };
  if (!isUsPublicDomain(publishedYear, now)) {
    return { status: "upcoming", reason: `enters the US public domain on ${usPdSince(publishedYear).toISOString().slice(0, 10)}` };
  }
  return { status: "playable", reason: `published ${publishedYear}: US public domain (95-year term ended)` };
}

const VIDEO_FORMATS = /^(mpeg4|h\.264|h\.264 ia|512kb mpeg4|ogg video|matroska|cinepack)$/i;

/** Parses archive.org/metadata/{id}. Pure — the fetch lives in lib/sources/internet-archive.ts. */
export function parseIaMetadata(identifier: string, json: unknown): IaItem {
  const empty: IaItem = { identifier, exists: false, mediatype: null, dark: false, restricted: false, hasVideo: false, runtimeMin: null, sound: null, licenseUrl: null, title: null };
  if (typeof json !== "object" || json === null) return empty;
  const m = json as { is_dark?: unknown; metadata?: Record<string, unknown>; files?: { format?: unknown }[] };
  if (!m.metadata || typeof m.metadata !== "object") return { ...empty, dark: m.is_dark === true };
  const md = m.metadata;
  const str = (v: unknown) => (typeof v === "string" ? v : Array.isArray(v) && typeof v[0] === "string" ? v[0] : null);
  const restricted = str(md["access-restricted-item"]) === "true" || md["access-restricted-item"] === true;
  const files = Array.isArray(m.files) ? m.files : [];
  return {
    identifier,
    exists: true,
    mediatype: str(md.mediatype),
    dark: m.is_dark === true,
    restricted,
    hasVideo: files.some((f) => typeof f.format === "string" && VIDEO_FORMATS.test(f.format)),
    runtimeMin: parseRuntime(str(md.runtime)),
    sound: str(md.sound)?.toLowerCase() ?? null,
    licenseUrl: str(md.licenseurl),
    title: str(md.title),
  };
}

/** "45:10" → 45, "1:12:03" → 72, "86 minutes" → 86, "00:59:30" → 60. */
export function parseRuntime(v: string | null): number | null {
  if (!v) return null;
  const t = v.trim();
  const clock = /^(?:(\d+):)?(\d{1,3}):(\d{2})(?:\.\d+)?$/.exec(t);
  if (clock) return Math.round(Number(clock[1] ?? 0) * 60 + Number(clock[2]) + Number(clock[3]) / 60);
  const mins = /^(\d+(?:\.\d+)?)\s*(?:min|minutes|mins|m)\b/i.exec(t);
  if (mins) return Math.round(Number(mins[1]));
  return null;
}
