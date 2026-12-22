/**
 * Ingest writers — the only place that touches Offer / AvailabilityEvent / metadata tables.
 * Diff semantics live in ./diff.ts (pure); this file only persists the plan.
 */
import { Prisma, type LangKind, type LangStatus } from "@prisma/client";
import { db, toList, type Db } from "../db";
import { slugify } from "../slug";
import { planDiff, planStats, type CurrentOfferState, type DiffPlan } from "./diff";
import type { TitleMetadata } from "./metadata";
import type { SnapshotOffer, SnapshotTitle } from "./normalize";

type Tx = Db;

export type AvailabilityIngestResult = {
  titleId: number | null;
  created: number;
  updated: number;
  deactivated: number;
  unchanged: number;
  events: number;
  note?: string;
  /** Present on --dry-run */
  plan?: DiffPlan;
};

export type MetadataIngestResult = {
  titleId: number;
  created: boolean;
  localizations: number;
  seasons: number;
  videos: number;
  franchise: string | null;
};

// countryCode comes from the SNAPSHOT (single source of truth for writes): reviveSnapshot enforces
// per-offer countryCode === snapshot.countryCode, so both are equal — the snapshot value cannot drift.
const offerFields = (offer: SnapshotOffer, serviceId: number, now: Date) => ({
  serviceId,
  type: offer.type,
  quality: offer.quality,
  price: offer.price,
  currency: offer.currency,
  url: offer.url,
  leavingAt: offer.leavingAt,
  source: "streaming_availability",
  checkedAt: now,
});

const languageRows = (offer: SnapshotOffer) => [
  ...offer.audio.map((l) => ({ lang: l.lang, kind: "audio" as LangKind, status: l.status })),
  ...offer.subtitle.map((l) => ({ lang: l.lang, kind: "subtitle" as LangKind, status: l.status })),
];

const langMap = (rows: { lang: string; kind: LangKind; status: LangStatus }[], kind: LangKind): Record<string, LangStatus> => {
  const map: Record<string, LangStatus> = {};
  for (const row of rows) if (row.kind === kind) map[row.lang] = row.status;
  return map;
};

async function loadServiceMaps(): Promise<{ idBySlug: Map<string, number>; slugById: Map<number, string> }> {
  const services = await db.service.findMany({ select: { id: true, slug: true } });
  return {
    idBySlug: new Map(services.map((s) => [s.slug, s.id])),
    slugById: new Map(services.map((s) => [s.id, s.slug])),
  };
}

/**
 * Offers on a service this database does not carry (the source covers more than the edition's service list,
 * e.g. Gain / tabii in TR since 2026-12) are left out before the diff, so they never block the title's other offers.
 */
const onKnownServices = (offers: SnapshotOffer[], services: { idBySlug: Map<string, number> }) => offers.filter((o) => services.idBySlug.has(o.serviceSlug));

type OfferRow = Awaited<ReturnType<typeof db.offer.findMany<{ include: { languages: true } }>>>[number];

const toCurrent = (services: { slugById: Map<number, string> }) => (row: OfferRow): CurrentOfferState => ({
  id: row.id,
  serviceSlug: services.slugById.get(row.serviceId) ?? `service-${row.serviceId}`,
  type: row.type,
  quality: row.quality,
  price: row.price === null ? null : Number(row.price),
  currency: row.currency,
  url: row.url,
  leavingAt: row.leavingAt,
  audio: langMap(row.languages, "audio"),
  subtitle: langMap(row.languages, "subtitle"),
});

/**
 * Snapshot → Offer/OfferLanguage/AvailabilityEvent for one title and country (title level), then the
 * per-season offers when the snapshot carries seasons.
 * Idempotent: the same snapshot twice produces no creates/updates/events, only a checkedAt refresh.
 */
export async function ingestTitleAvailability(snapshot: SnapshotTitle, opts: { now?: Date; dryRun?: boolean } = {}): Promise<AvailabilityIngestResult> {
  const now = opts.now ?? new Date();
  const result = await ingestTitleLevel(snapshot, { ...opts, now });
  if (!result.titleId || !snapshot.seasons || opts.dryRun) return result;
  const seasons = await ingestSeasonOffers(result.titleId, snapshot, now);
  return {
    ...result,
    created: result.created + seasons.created,
    updated: result.updated + seasons.updated,
    deactivated: result.deactivated + seasons.deactivated,
    unchanged: result.unchanged + seasons.unchanged,
  };
}

/**
 * Season-level offers (TASK-006): same diff per season, keyed by Season.number. No events — the title-level
 * history already records when a title arrives or leaves; seasons only refine which seasons carry a dub.
 * A season that had offers but is missing from the snapshot gets them deactivated.
 */
async function ingestSeasonOffers(titleId: number, snapshot: SnapshotTitle, now: Date) {
  const totals = { created: 0, updated: 0, deactivated: 0, unchanged: 0 };
  const services = await loadServiceMaps();
  const seasonRows = await db.season.findMany({ where: { titleId }, select: { id: true, number: true } });
  const idByNumber = new Map(seasonRows.map((r) => [r.number, r.id]));
  const incoming = new Map((snapshot.seasons ?? []).map((se) => [se.number, onKnownServices(se.offers, services)]));
  const rows = await db.offer.findMany({
    where: { titleId, countryCode: snapshot.countryCode, isActive: true, seasonId: { not: null }, episodeId: null },
    include: { languages: true },
  });
  const seasonIds = new Set<number>([...rows.map((r) => r.seasonId!), ...[...incoming.keys()].flatMap((n) => idByNumber.get(n) ?? [])]);
  for (const seasonId of seasonIds) {
    const number = seasonRows.find((r) => r.id === seasonId)?.number;
    const next = (number != null ? incoming.get(number) : undefined) ?? [];
    const current = rows.filter((r) => r.seasonId === seasonId).map(toCurrent(services));
    const plan = planDiff(current, next, { baseline: true });
    for (const offer of plan.creates) {
      const serviceId = services.idBySlug.get(offer.serviceSlug);
      if (!serviceId) continue;
      await db.offer.create({ data: { titleId, seasonId, countryCode: snapshot.countryCode, ...offerFields(offer, serviceId, now), languages: { create: languageRows(offer) } } });
      totals.created++;
    }
    for (const { current: cur, next: offer } of plan.updates) {
      await db.offer.update({
        where: { id: cur.id },
        data: { quality: offer.quality, price: offer.price, currency: offer.currency, url: offer.url, leavingAt: offer.leavingAt, checkedAt: now, languages: { deleteMany: {}, create: languageRows(offer) } },
      });
      totals.updated++;
    }
    for (const cur of plan.deactivates) {
      await db.offer.update({ where: { id: cur.id }, data: { isActive: false, checkedAt: now } });
      totals.deactivated++;
    }
    const touched = new Set([...plan.updates.map((u) => u.current.id), ...plan.deactivates.map((d) => d.id)]);
    const unchanged = current.filter((c) => !touched.has(c.id)).map((c) => c.id);
    if (unchanged.length) await db.offer.updateMany({ where: { id: { in: unchanged } }, data: { checkedAt: now } });
    totals.unchanged += unchanged.length;
  }
  return totals;
}

async function ingestTitleLevel(snapshot: SnapshotTitle, opts: { now: Date; dryRun?: boolean }): Promise<AvailabilityIngestResult> {
  const now = opts.now;
  const title = await db.title.findUnique({
    where: { tmdbId_type: { tmdbId: snapshot.tmdbId, type: snapshot.type } },
    select: { id: true },
  });
  if (!title) return { titleId: null, created: 0, updated: 0, deactivated: 0, unchanged: 0, events: 0, note: "title not in DB — run ingest:metadata first" };

  const services = await loadServiceMaps();
  const rows = await db.offer.findMany({
    where: { titleId: title.id, countryCode: snapshot.countryCode, isActive: true, seasonId: null, episodeId: null },
    include: { languages: true },
  });
  const current: CurrentOfferState[] = rows.map(toCurrent(services));

  // Baseline = this title has never had an offer in this country (active or not).
  const baseline = rows.length === 0 && !(await db.offer.findFirst({ where: { titleId: title.id, countryCode: snapshot.countryCode }, select: { id: true } }));
  const plan = planDiff(current, onKnownServices(snapshot.offers, services), { baseline });
  const stats = planStats(plan, current.length);
  const unknown = [...new Set(snapshot.offers.map((o) => o.serviceSlug).filter((slug) => !services.idBySlug.has(slug)))];
  const result: AvailabilityIngestResult = { titleId: title.id, ...stats, ...(unknown.length ? { note: `ignored offers on services not in DB: ${unknown.join(", ")}` } : {}) };
  if (opts.dryRun) return { ...result, plan };
  if (plan.creates.length + plan.updates.length + plan.deactivates.length + plan.events.length === 0) {
    if (current.length) await db.offer.updateMany({ where: { id: { in: current.map((c) => c.id) } }, data: { checkedAt: now } });
    return result;
  }

  const changedIds = new Set(plan.updates.map((u) => u.current.id));
  const deactivatedIds = new Set(plan.deactivates.map((d) => d.id));
  const unchangedIds = current.filter((c) => !changedIds.has(c.id) && !deactivatedIds.has(c.id)).map((c) => c.id);

  // D1 has no interactive transactions (ADR 0002): writes run in order; the next run re-diffs anything left half-done.
  await (async (tx: Db) => {
      for (const next of plan.creates) {
        const serviceId = services.idBySlug.get(next.serviceSlug);
        if (!serviceId) continue; // unreachable: filtered by onKnownServices
        await tx.offer.create({
          data: { titleId: title.id, countryCode: snapshot.countryCode, ...offerFields(next, serviceId, now), languages: { create: languageRows(next) } },
        });
      }
      for (const { current: cur, next } of plan.updates) {
        await tx.offer.update({
          where: { id: cur.id },
          data: {
            quality: next.quality,
            price: next.price,
            currency: next.currency,
            url: next.url,
            leavingAt: next.leavingAt,
            checkedAt: now,
            languages: { deleteMany: {}, create: languageRows(next) },
          },
        });
      }
      for (const cur of plan.deactivates) {
        await tx.offer.update({ where: { id: cur.id }, data: { isActive: false, checkedAt: now } });
      }
      if (unchangedIds.length) {
        await tx.offer.updateMany({ where: { id: { in: unchangedIds } }, data: { checkedAt: now } });
      }

      const events = plan.events.flatMap((event) => {
        const serviceId = services.idBySlug.get(event.serviceSlug);
        if (!serviceId) return [];
        return [
          {
            titleId: title.id,
            countryCode: snapshot.countryCode,
            serviceId,
            type: event.type,
            offerType: event.offerType,
            before: event.before ? (event.before as Prisma.InputJsonValue) : undefined,
            after: event.after ? (event.after as Prisma.InputJsonValue) : undefined,
            // The source's date when it has one (never in the future), else the write time.
            occurredAt: event.occurredAt && event.occurredAt <= now ? event.occurredAt : now,
          },
        ];
      });
      if (events.length) await tx.availabilityEvent.createMany({ data: events });
  })(db);

  return result;
}

// ───────────────────────── Metadata ─────────────────────────

async function uniqueLocalizationSlug(tx: Tx, lang: string, desired: string, titleId: number, tmdbId: number): Promise<string> {
  let slug = desired;
  for (let n = 1; ; n++) {
    const existing = await tx.titleLocalization.findUnique({ where: { lang_slug: { lang, slug } }, select: { titleId: true } });
    if (!existing || existing.titleId === titleId) return slug;
    slug = n === 1 ? `${desired}-${tmdbId}` : `${desired}-${tmdbId}-${n}`;
  }
}

async function uniqueFranchiseSlug(tx: Tx, desired: string, collectionId: number): Promise<string> {
  let slug = desired;
  for (let n = 1; ; n++) {
    const existing = await tx.franchise.findUnique({ where: { slug }, select: { tmdbCollectionId: true } });
    if (!existing || existing.tmdbCollectionId === collectionId) return slug;
    slug = n === 1 ? `${desired}-${collectionId}` : `${desired}-${collectionId}-${n}`;
  }
}

async function uniquePersonSlug(tx: Tx, desired: string, tmdbId: number): Promise<string> {
  const existing = await tx.person.findUnique({ where: { slug: desired }, select: { tmdbId: true } });
  return !existing || existing.tmdbId === tmdbId ? desired : `${desired}-${tmdbId}`;
}

/** Persons upserted by TMDB id; the title's credits are replaced as a whole (idempotent). */
async function replaceCredits(tx: Tx, titleId: number, credits: NonNullable<TitleMetadata["credits"]>): Promise<void> {
  const personIds = new Map<number, number>();
  for (const c of credits) {
    if (personIds.has(c.tmdbId)) continue;
    const found = await tx.person.findUnique({ where: { tmdbId: c.tmdbId }, select: { id: true, name: true, photoPath: true } });
    if (found) {
      // A missing photo in a later payload never wipes one we already have.
      const photoPath = c.photoPath ?? found.photoPath;
      if (found.name !== c.name || found.photoPath !== photoPath) await tx.person.update({ where: { id: found.id }, data: { name: c.name, photoPath } });
      personIds.set(c.tmdbId, found.id);
      continue;
    }
    const slug = await uniquePersonSlug(tx, slugify(c.name) || `person-${c.tmdbId}`, c.tmdbId);
    const created = await tx.person.create({ data: { tmdbId: c.tmdbId, name: c.name, slug, knownFor: c.knownFor, photoPath: c.photoPath ?? null } });
    personIds.set(c.tmdbId, created.id);
  }
  await tx.credit.deleteMany({ where: { titleId } });
  const rows = credits.flatMap((c) => {
    const personId = personIds.get(c.tmdbId);
    return personId ? [{ titleId, personId, job: c.job, character: c.character, order: c.order }] : [];
  });
  // Small batches: D1 caps a statement at 100 bound values (6 columns × 10 rows).
  for (let i = 0; i < rows.length; i += 10) await tx.credit.createMany({ data: rows.slice(i, i + 10) });
}

/** Watch order: release order by year, ties broken by title id. */
async function reorderFranchise(tx: Tx, franchiseId: number): Promise<void> {
  const items = await tx.franchiseItem.findMany({
    where: { franchiseId },
    include: { title: { select: { id: true, year: true } } },
  });
  const ordered = items.sort((a, b) => (a.title.year ?? 9999) - (b.title.year ?? 9999) || a.title.id - b.title.id);
  for (const [index, item] of ordered.entries()) {
    const releaseOrder = index + 1;
    if (item.releaseOrder !== releaseOrder) await tx.franchiseItem.update({ where: { id: item.id }, data: { releaseOrder } });
  }
}

/** TMDB metadata → Title, TitleLocalization (tr/en), Season, official Video, Franchise. */
export async function upsertTitleMetadata(meta: TitleMetadata, opts: { dryRun?: boolean } = {}): Promise<MetadataIngestResult> {
  if (opts.dryRun) {
    return {
      titleId: 0,
      created: false,
      localizations: meta.localizations.length,
      seasons: meta.seasons.length,
      videos: meta.videos.length,
      franchise: meta.collection?.name ?? null,
    };
  }

  // D1 has no interactive transactions (ADR 0002): writes run in order and are idempotent upserts.
  return (async (tx: Db) => {
      const core = {
        originalTitle: meta.originalTitle,
        originalLang: meta.originalLang,
        year: meta.year,
        runtimeMin: meta.runtimeMin,
        tmdbScore: meta.tmdbScore,
        popularity: meta.popularity,
        posterPath: meta.posterPath,
        backdropPath: meta.backdropPath,
        genres: toList(meta.genres),
        isAnimation: meta.isAnimation,
        isKids: meta.isKids,
        // Older runners send no ageRating: leave the stored value alone.
        ...(meta.ageRating !== undefined ? { ageRating: meta.ageRating } : {}),
      };
      const existing = await tx.title.findUnique({
        where: { tmdbId_type: { tmdbId: meta.tmdbId, type: meta.type } },
        select: { id: true },
      });
      const title = existing
        ? await tx.title.update({ where: { id: existing.id }, data: core })
        : await tx.title.create({ data: { tmdbId: meta.tmdbId, type: meta.type, ...core } });

      for (const loc of meta.localizations) {
        const desired = slugify(loc.name) || `${meta.type}-${meta.tmdbId}`;
        const slug = await uniqueLocalizationSlug(tx, loc.lang, desired, title.id, meta.tmdbId);
        await tx.titleLocalization.upsert({
          where: { titleId_lang: { titleId: title.id, lang: loc.lang } },
          create: { titleId: title.id, lang: loc.lang, name: loc.name, altNames: toList(loc.altNames), overview: loc.overview, slug },
          update: { name: loc.name, altNames: toList(loc.altNames), overview: loc.overview, slug },
        });
      }

      for (const season of meta.seasons) {
        const data = {
          name: season.name,
          airDate: season.airDate,
          episodeCount: season.episodeCount,
          tmdbScore: season.tmdbScore,
          posterPath: season.posterPath,
        };
        const row = await tx.season.upsert({
          where: { titleId_number: { titleId: title.id, number: season.number } },
          create: { titleId: title.id, number: season.number, ...data },
          update: data,
          select: { id: true },
        });
        for (const ep of season.episodes ?? []) {
          const epData = { name: ep.name, airDate: ep.airDate, runtimeMin: ep.runtimeMin, tmdbScore: ep.tmdbScore, stillPath: ep.stillPath };
          await tx.episode.upsert({
            where: { seasonId_number: { seasonId: row.id, number: ep.number } },
            create: { seasonId: row.id, number: ep.number, ...epData },
            update: epData,
          });
        }
      }

      for (const video of meta.videos) {
        const data = {
          titleId: title.id,
          name: video.name,
          kind: video.kind,
          lang: video.lang,
          isOfficial: video.isOfficial,
          publishedAt: video.publishedAt,
        };
        await tx.video.upsert({
          where: { site_key: { site: "youtube", key: video.key } },
          create: { site: "youtube", key: video.key, ...data },
          update: data,
        });
      }

      if (meta.credits) await replaceCredits(tx, title.id, meta.credits);

      let franchiseName: string | null = null;
      if (meta.collection) {
        const collection = meta.collection;
        const slug = await uniqueFranchiseSlug(tx, slugify(collection.name) || `collection-${collection.tmdbId}`, collection.tmdbId);
        const franchise = await tx.franchise.upsert({
          where: { tmdbCollectionId: collection.tmdbId },
          create: { tmdbCollectionId: collection.tmdbId, name: collection.name, slug },
          update: { name: collection.name },
        });
        await tx.franchiseItem.upsert({
          where: { franchiseId_titleId: { franchiseId: franchise.id, titleId: title.id } },
          create: { franchiseId: franchise.id, titleId: title.id, releaseOrder: meta.year ?? 0 },
          update: { releaseOrder: meta.year ?? 0 },
        });
        await tx.title.update({ where: { id: title.id }, data: { franchiseId: franchise.id } });
        await reorderFranchise(tx, franchise.id);
        franchiseName = collection.name;
      }

      return {
        titleId: title.id,
        created: !existing,
        localizations: meta.localizations.length,
        seasons: meta.seasons.length,
        videos: meta.videos.length,
        franchise: franchiseName,
      };
  })(db);
}
