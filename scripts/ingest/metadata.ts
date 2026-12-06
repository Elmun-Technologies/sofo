/**
 * Metadata ingest — TMDB → Title, TitleLocalization (tr/en), Season, official Video, Franchise.
 *
 *   pnpm ingest:metadata [-- --limit=50] [--dry-run] [--file=data/titles.csv] [--refresh-days=7] [--episode-seasons=3]
 *
 * --region=us       data-only region (lib/ingest/regions.ts): list from data/titles-us.csv, only titles the
 *                    database does not have yet, English localization only, no episodes.
 *
 * Requires TMDB_API_KEY in .env.local (never in the repo). Idempotent: existing rows are updated.
 * --refresh-days=N   skip titles whose metadata was updated in the last N days (new titles always run),
 *                    so a growing list costs about (new + all/N) titles a day instead of all of them.
 * --episode-seasons=N  series: fetch episodes of the newest N aired seasons (1 request each, +1 when
 *                    TMDB has only generic local episode names). 0 = no episodes.
 */
import { readFile } from "node:fs/promises";
import { upsertTitleMetadata } from "../../lib/ingest/apply";
import { mapMovie, mapTv, withLocalizations } from "../../lib/ingest/metadata";
import { getRegion, regionCodes } from "../../lib/ingest/regions";
import { parseTitleCsv } from "../../lib/ingest/title-list";
import { HttpError, SourceConfigError } from "../../lib/sources/http";
import { getMovie, getTv, getTvSeason, isTmdbConfigured } from "../../lib/sources/tmdb";
import { isGenericEpisodeName, mapEpisodes, type TitleMetadata } from "../../lib/ingest/metadata";
import { db } from "../../lib/db";
import { withNodeDb } from "../../lib/db-node";

const args = process.argv.slice(2);
const has = (name: string) => args.includes(`--${name}`);
const value = (name: string) => args.find((arg) => arg.startsWith(`--${name}=`))?.slice(name.length + 3);

const dryRun = has("dry-run");
const region = getRegion(value("region") ?? "tr");
if (!region) throw new Error(`unknown region "${value("region")}" (known: ${regionCodes().join(", ")})`);
const file = value("file") ?? region.titleFile;
const dataOnly = !region.hasPages;
const limit = Number(value("limit") ?? 0) || 0;
const refreshDays = Math.max(0, Number(value("refresh-days") ?? 0) || 0);
const episodeSeasons = dataOnly ? 0 : Math.max(0, Number(value("episode-seasons") ?? 3) || 0);

const log = (...parts: unknown[]) => console.log("[metadata]", ...parts);
const describe = (err: unknown) => (err instanceof Error ? err.message : String(err));

async function main() {
  if (!isTmdbConfigured()) throw new SourceConfigError("TMDB_API_KEY is not set — add it to .env.local (never commit it)");

  const rows = parseTitleCsv(await readFile(file, "utf8"));
  let list = limit > 0 ? rows.slice(0, limit) : rows;
  let skipped = 0;
  if (dataOnly) {
    // A data-only region never rewrites a title an edition already owns (names, age rating stay the edition's).
    const known = await db.title.findMany({ select: { tmdbId: true, type: true } });
    const knownKeys = new Set(known.map((t) => `${t.tmdbId}:${t.type}`));
    const before = list.length;
    list = list.filter((r) => !knownKeys.has(`${r.tmdbId}:${r.type}`));
    skipped = before - list.length;
  } else if (refreshDays > 0) {
    const cutoff = new Date(Date.now() - refreshDays * 86_400_000);
    const fresh = await db.title.findMany({ where: { updatedAt: { gte: cutoff } }, select: { tmdbId: true, type: true } });
    const freshKeys = new Set(fresh.map((t) => `${t.tmdbId}:${t.type}`));
    const before = list.length;
    list = list.filter((r) => !freshKeys.has(`${r.tmdbId}:${r.type}`));
    skipped = before - list.length;
  }
  log(`${list.length} titles from ${file}${skipped ? ` (${skipped} ${dataOnly ? "already in the database" : `updated in the last ${refreshDays} days`} skipped)` : ""}${dryRun ? " (dry run)" : ""}`);

  let ok = 0;
  let failed = 0;

  for (const [index, row] of list.entries()) {
    const label = `[${index + 1}/${list.length}] ${row.type} ${row.tmdbId}`;
    try {
      const meta = dataOnly
        ? await englishOnly(row)
        : row.type === "movie"
          ? mapMovie(await getMovie(row.tmdbId, "tr-TR"), await getMovie(row.tmdbId, "en-US"))
          : await withEpisodes(mapTv(await getTv(row.tmdbId, "tr-TR"), await getTv(row.tmdbId, "en-US")));
      const result = await upsertTitleMetadata(meta, { dryRun });
      const name = meta.localizations[0]?.name ?? meta.originalTitle;
      const action = dryRun ? "would upsert" : result.created ? "created" : "updated";
      log(`${label} ${name} → ${action} (${result.localizations} loc, ${result.seasons} seasons, ${result.videos} videos${result.franchise ? `, collection ${result.franchise}` : ""})`);
      ok++;
    } catch (err) {
      failed++;
      const status = err instanceof HttpError ? `HTTP ${err.status} ` : "";
      console.error(`${label} FAILED: ${status}${describe(err)}`);
    }
  }

  log(`done: ${ok} ok, ${failed} failed`);
  if (failed) process.exitCode = 1;
}

/** Data-only region: one English TMDB request per title, English localization only. */
async function englishOnly(row: { tmdbId: number; type: "movie" | "tv" }): Promise<TitleMetadata> {
  if (row.type === "movie") {
    const en = await getMovie(row.tmdbId, "en-US");
    return withLocalizations(mapMovie(en, en, region!.country), region!.metadataLangs);
  }
  const en = await getTv(row.tmdbId, "en-US");
  return withLocalizations(mapTv(en, en, region!.country), region!.metadataLangs);
}

/** Adds episodes for the newest aired seasons; a failed season keeps its stored episodes. */
async function withEpisodes(meta: TitleMetadata): Promise<TitleMetadata> {
  if (episodeSeasons === 0) return meta;
  const now = Date.now();
  const aired = meta.seasons.filter((s) => s.airDate && s.airDate.getTime() <= now).slice(-episodeSeasons);
  for (const season of aired) {
    try {
      const tr = await getTvSeason(meta.tmdbId, season.number, "tr-TR");
      const local = tr.episodes ?? [];
      const en = local.some((e) => isGenericEpisodeName(e.name)) ? ((await getTvSeason(meta.tmdbId, season.number, "en-US")).episodes ?? []) : [];
      season.episodes = mapEpisodes(local, en);
    } catch (err) {
      console.error(`[metadata] tv ${meta.tmdbId} season ${season.number} episodes skipped: ${describe(err)}`);
    }
  }
  return meta;
}

withNodeDb(main)
  .catch((err) => {
    console.error(`[metadata] ${describe(err)}`);
    process.exitCode = 1;
  })
