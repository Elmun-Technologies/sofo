/**
 * Wire format for the production ingest endpoint (POST /api/ingest). Pure: no DB, no network.
 *
 * API keys never reach the Worker: a trusted runner (GitHub Actions, a laptop) calls TMDB and the
 * Streaming Availability API, normalizes the results with the same pure code the local ingest uses,
 * and posts small batches. The Worker only persists them through lib/ingest/apply.ts.
 * JSON has no Date type, so date fields are revived here; anything malformed is rejected whole.
 */
import type { MetadataEpisode, MetadataSeason, MetadataVideo, TitleMetadata } from "./metadata";
import type { SnapshotOffer, SnapshotTitle } from "./normalize";

/** Max items per request: keeps one Worker invocation well inside its time and CPU budget. */
export const MAX_BATCH = { metadata: 10, availability: 25, known: 2000 } as const;

export type TitleKey = { tmdbId: number; type: "movie" | "tv" };

export type IngestBatch =
  | { kind: "known"; items: TitleKey[]; lang?: string }
  | { kind: "metadata"; items: TitleMetadata[] }
  | { kind: "availability"; items: SnapshotTitle[] };

export class PayloadError extends Error {}

type Json = Record<string, unknown>;
const isRecord = (v: unknown): v is Json => typeof v === "object" && v !== null && !Array.isArray(v);

function fail(msg: string): never {
  throw new PayloadError(msg);
}

function titleKey(v: unknown, where: string): TitleKey {
  if (!isRecord(v)) fail(`${where}: not an object`);
  const tmdbId = v.tmdbId;
  if (typeof tmdbId !== "number" || !Number.isInteger(tmdbId) || tmdbId <= 0) fail(`${where}: invalid tmdbId`);
  if (v.type !== "movie" && v.type !== "tv") fail(`${where}: type must be "movie" or "tv"`);
  return { tmdbId, type: v.type };
}

/** ISO string | null → Date | null; anything else is an error. */
function dateOrNull(v: unknown, where: string): Date | null {
  if (v === null || v === undefined) return null;
  if (typeof v !== "string") fail(`${where}: expected an ISO date string`);
  const d = new Date(v);
  if (Number.isNaN(d.getTime())) fail(`${where}: invalid date "${v}"`);
  return d;
}

function reviveMetadata(v: unknown, i: number): TitleMetadata {
  const where = `items[${i}]`;
  titleKey(v, where);
  const m = v as TitleMetadata & Json;
  if (typeof m.originalTitle !== "string" || !m.originalTitle) fail(`${where}: missing originalTitle`);
  if (!Array.isArray(m.localizations) || m.localizations.length === 0) fail(`${where}: missing localizations`);
  if (!Array.isArray(m.seasons) || !Array.isArray(m.videos) || !Array.isArray(m.genres)) fail(`${where}: seasons, videos and genres must be arrays`);
  if (m.credits !== undefined && !Array.isArray(m.credits)) fail(`${where}: credits must be an array`);
  if (m.ageRating !== undefined && m.ageRating !== null && typeof m.ageRating !== "string") fail(`${where}: ageRating must be a string or null`);
  return {
    ...m,
    seasons: m.seasons.map((s: MetadataSeason, j: number) => {
      if (s.episodes !== undefined && !Array.isArray(s.episodes)) fail(`${where}.seasons[${j}]: episodes must be an array`);
      return {
        ...s,
        airDate: dateOrNull(s.airDate, `${where}.seasons[${j}].airDate`),
        ...(s.episodes
          ? { episodes: s.episodes.map((ep: MetadataEpisode, k: number) => ({ ...ep, airDate: dateOrNull(ep.airDate, `${where}.seasons[${j}].episodes[${k}].airDate`) })) }
          : {}),
      };
    }),
    videos: m.videos.map((x: MetadataVideo, j: number) => ({ ...x, publishedAt: dateOrNull(x.publishedAt, `${where}.videos[${j}].publishedAt`) })),
  };
}

function reviveSnapshot(v: unknown, i: number): SnapshotTitle {
  const where = `items[${i}]`;
  const key = titleKey(v, where);
  const s = v as SnapshotTitle & Json;
  if (typeof s.countryCode !== "string" || !/^[A-Z]{2}$/.test(s.countryCode)) fail(`${where}: countryCode must be ISO alpha-2`);
  if (!Array.isArray(s.offers)) fail(`${where}: offers must be an array`);
  const reviveOffers = (list: SnapshotOffer[], at: string) =>
    list.map((o: SnapshotOffer, j: number): SnapshotOffer => {
      const w = `${at}[${j}]`;
      if (!isRecord(o) || typeof o.serviceSlug !== "string" || typeof o.type !== "string" || typeof o.url !== "string") fail(`${w}: missing serviceSlug, type or url`);
      if (typeof o.countryCode !== "string") fail(`${w}: missing countryCode`);
      if (!Array.isArray(o.audio) || !Array.isArray(o.subtitle)) fail(`${w}: audio and subtitle must be arrays`);
      return { ...o, leavingAt: dateOrNull(o.leavingAt, `${w}.leavingAt`), availableSince: dateOrNull(o.availableSince, `${w}.availableSince`) };
    });
  const offers = reviveOffers(s.offers, `${where}.offers`);
  if (s.seasons !== undefined && !Array.isArray(s.seasons)) fail(`${where}: seasons must be an array`);
  const seasons = s.seasons?.map((se, j) => {
    if (!isRecord(se) || !Number.isInteger(se.number) || !Array.isArray(se.offers)) fail(`${where}.seasons[${j}]: number and offers required`);
    return { number: se.number, offers: reviveOffers(se.offers, `${where}.seasons[${j}].offers`) };
  });
  // Every offer must agree with the snapshot's country — a mismatch would file offers under the wrong
  // country (creates used offer.countryCode while the diff used snapshot.countryCode).
  for (const o of [...offers, ...(seasons ?? []).flatMap((se) => se.offers)]) {
    if (o.countryCode !== s.countryCode) fail(`${where}: offer countryCode ${o.countryCode} does not match snapshot ${s.countryCode}`);
  }
  return { ...key, countryCode: s.countryCode, offers, ...(seasons ? { seasons } : {}) };
}

export function parseIngestBatch(body: unknown): IngestBatch {
  if (!isRecord(body)) fail("body must be a JSON object");
  const { kind, items } = body;
  if (kind !== "known" && kind !== "metadata" && kind !== "availability") fail('kind must be "known", "metadata" or "availability"');
  if (!Array.isArray(items)) fail("items must be an array");
  if (items.length > MAX_BATCH[kind]) fail(`too many items: ${items.length} > ${MAX_BATCH[kind]} for "${kind}"`);
  if (kind === "known") {
    const { lang } = body;
    if (lang !== undefined && (typeof lang !== "string" || !/^[a-z]{2}$/.test(lang))) fail("lang must be a two-letter code");
    return { kind, items: items.map((v, i) => titleKey(v, `items[${i}]`)), ...(lang ? { lang } : {}) };
  }
  if (kind === "metadata") return { kind, items: items.map(reviveMetadata) };
  return { kind, items: items.map(reviveSnapshot) };
}

/** Splits a list into request-sized batches. */
export function chunk<T>(items: T[], size: number): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < items.length; i += size) out.push(items.slice(i, i + size));
  return out;
}
