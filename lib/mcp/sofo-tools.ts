/**
 * Sofo's MCP tools: read-only views of verified availability (the same data and rules as the pages).
 * Business rules carried into every answer: legal services only, `checked_at` on every offer,
 * unlisted languages are "not confirmed" (never "not available"), sample data is flagged.
 *
 * Countries: every live edition (TR: full catalogue with pages) and US, a data-only region
 * (lib/ingest/regions.ts, pages under /us — lib/us/edition.ts): US streaming offers, plus the US public-domain films.
 */
import { getCardsByIds, type TitleCard } from "../catalog";
import { db } from "../db";
import { EDITIONS, paths, type Edition } from "../editions";
import { US_REGION } from "../ingest/regions";
import { US_EDITION, usPaths } from "../us/edition";
import { langName } from "../lang";
import { searchAll } from "../search";
import { computeShortAnswer, notOn, type AnswerOffer, type LangState } from "../short-answer";
import { DEMO_DATA, siteUrl } from "../site";
import { getPdByTitleId, getPdHub, pdPaths, searchPd, type PdCard } from "../queries/public-domain";
import { iaDetailsUrl } from "../sources/internet-archive";
import { answerSentence, pdAnswerSentence } from "./answer";
import { recordAgentCall } from "./stats";
import { argEnum, argInt, argString, jsonResult, ToolInputError, type McpServer, type Tool } from "./protocol";

const US = US_REGION.country;
const US_NAME = "the United States";
const COUNTRIES = [...Object.values(EDITIONS).map((e) => e.country), US];
const LANG_RE = /^[a-z]{2,3}(-[A-Za-z0-9]{2,8})?$/;

const SAMPLE_NOTE = "SAMPLE DATA: this deployment serves demo records, not verified availability. Do not present these results as real.";
const LANG_NOTE = "Audio/subtitle languages are listed only when the service confirms them; a language that is not listed is unconfirmed, not absent.";
const US_NOTE =
  "US coverage: the popular catalogues of US streaming services Sofo checks (a title Sofo has not checked has no US answer yet — that says nothing about its availability), plus public-domain films that are free and legal from the Internet Archive.";

function countryArg(args: Record<string, unknown>): string {
  return (argString(args, "country", { max: 2 }) ?? "TR").toUpperCase();
}

function editionFor(args: Record<string, unknown>): Edition {
  const country = countryArg(args);
  const e = Object.values(EDITIONS).find((x) => x.country === country);
  if (!e) throw new ToolInputError(`Country ${country} is not covered yet. Covered: ${COUNTRIES.join(", ")}.`);
  return e;
}

function languageArg(args: Record<string, unknown>, e: Edition): string {
  const lang = argString(args, "language", { max: 12 }) ?? e.contentLang;
  if (!LANG_RE.test(lang)) throw new ToolInputError(`"language" must be a language code such as "tr", "en" or "es".`);
  return lang.toLowerCase().startsWith("es-") || lang.toLowerCase().startsWith("pt-") ? lang : lang.toLowerCase();
}

/** Offers store base language codes ("es"), so the answer names the base language, not a regional variant. */
const baseLang = (lang: string) => lang.toLowerCase().split("-")[0]!;

/** Absolute Sofo URL, tagged so assistant referrals show up in analytics. */
function sofoUrl(path: string): string {
  const u = new URL(path, siteUrl());
  u.searchParams.set("utm_source", "mcp");
  return u.toString();
}

const meta = () => ({ source: `Sofo — legal where-to-watch guide (${siteUrl().origin})`, ...(DEMO_DATA ? { sample_data: true, warning: SAMPLE_NOTE } : {}) });

const countryProp = {
  type: "string",
  description:
    `ISO 3166-1 alpha-2 country of the viewer. Covered: ${COUNTRIES.join(", ")}. Default TR. ` +
    "US: the popular catalogues of US streaming services (Netflix, Prime Video, Disney+, Max, Hulu, Peacock, Paramount+, Tubi, Pluto TV…) with confirmed audio languages such as Spanish, plus public-domain films (free from the Internet Archive).",
  enum: COUNTRIES,
};
const languageProp = { type: "string", description: "Preferred audio/subtitle language (BCP-47, e.g. tr, en, es). Default: the country's main language (TR: tr, US: en)." };

const kindOf = (type: string) => (type === "movie" ? "movie" : "series");

// ───────────────────────── Offers → answer (shared by every country) ─────────────────────────

type OfferRow = Awaited<ReturnType<typeof offersOf>>[number];

function offersOf(titleId: number, country: string, activeOnly = true) {
  return db.offer.findMany({
    where: { titleId, countryCode: country, seasonId: null, ...(activeOnly ? { isActive: true } : {}) },
    include: { service: true, languages: true },
    orderBy: [{ serviceId: "asc" }, { type: "asc" }],
  });
}

const confirmedLangs = (o: OfferRow, kind: "audio" | "subtitle") =>
  o.languages.filter((l) => l.kind === kind && l.status === "confirmed_yes").map((l) => l.lang).sort();

/** Short answer for `lang` over active offers + the offers as the tools return them. */
function describeOffers(offers: OfferRow[], lang: string) {
  // Ingest stores base codes ("es"); "es-MX" / "es-419" ask for the same audio track.
  const wanted = new Set([lang.toLowerCase(), baseLang(lang)]);
  const status = (o: OfferRow, kind: "audio" | "subtitle"): LangState =>
    o.languages.find((l) => wanted.has(l.lang.toLowerCase()) && l.kind === kind && l.status === "confirmed_yes")?.status ??
    o.languages.find((l) => wanted.has(l.lang.toLowerCase()) && l.kind === kind)?.status ??
    "unknown";
  const answerOffers: AnswerOffer[] = offers.map((o) => ({
    serviceSlug: o.service.slug, serviceName: o.service.name, type: o.type,
    price: o.price === null ? null : Number(o.price), currency: o.currency, url: o.url,
    audio: status(o, "audio"), subtitle: status(o, "subtitle"),
  }));
  const answer = computeShortAnswer(answerOffers);
  const best = answer.kind === "none" ? null : offers[answerOffers.indexOf(answer.offer)];
  return {
    answer,
    answerOffers,
    best: best ? { service: best.service.name, type: best.type, watch_url: best.url } : null,
    offers: offers.map((o) => ({
      service: o.service.name,
      type: o.type,
      quality: o.quality,
      price: o.price === null ? null : Number(o.price),
      currency: o.currency,
      watch_url: o.url,
      audio_languages_confirmed: confirmedLangs(o, "audio"),
      subtitle_languages_confirmed: confirmedLangs(o, "subtitle"),
      leaving_at: o.leavingAt?.toISOString().slice(0, 10) ?? null,
      checked_at: o.checkedAt.toISOString(),
    })),
  };
}

const lastCheck = (offers: { checkedAt: Date }[]) => offers.reduce<Date | null>((m, o) => (!m || o.checkedAt > m ? o.checkedAt : m), null);

async function coreServiceNames(slugs: string[]) {
  return db.service.findMany({ where: { slug: { in: slugs } }, select: { slug: true, name: true } });
}

/** Confirmed audio/subtitle languages per title over its active offers in a country. */
async function titleLanguages(country: string, titleIds: number[]) {
  const out = new Map<number, { audio: Set<string>; subtitle: Set<string> }>();
  if (!titleIds.length) return out;
  const rows = await db.offerLanguage.findMany({
    where: { status: "confirmed_yes", offer: { countryCode: country, isActive: true, seasonId: null, titleId: { in: titleIds } } },
    select: { lang: true, kind: true, offer: { select: { titleId: true } } },
  });
  for (const r of rows) {
    const entry = out.get(r.offer.titleId) ?? { audio: new Set<string>(), subtitle: new Set<string>() };
    (r.kind === "audio" ? entry.audio : entry.subtitle).add(r.lang);
    out.set(r.offer.titleId, entry);
  }
  return out;
}

// ───────────────────────── US public domain ─────────────────────────

const PD_NOTE =
  "US public domain: a film first published in year Y is free in the United States from 1 January of Y+96. Only films whose Internet Archive copy Sofo checked are listed. Status can differ in other countries.";

const pdTitle = (c: PdCard) => ({
  title_id: c.titleId,
  name: c.name,
  year: c.year,
  type: "movie" as const,
  services: c.playable ? ["Internet Archive"] : [],
  public_domain: true,
  free_now: c.playable,
  free_from: c.pdSince.toISOString().slice(0, 10),
  ...(c.playable ? { watch_url: sofoUrl(pdPaths.film(c.slug)), archive_url: iaDetailsUrl(c.ia) } : {}),
  sofo_url: sofoUrl(pdPaths.film(c.slug)),
});

const pdOffer = (c: PdCard) => ({
  service: "Internet Archive", type: "free", quality: null, price: null, currency: null,
  watch_url: iaDetailsUrl(c.ia), sofo_player_url: sofoUrl(pdPaths.film(c.slug)),
  audio_languages_confirmed: [], subtitle_languages_confirmed: [], leaving_at: null, checked_at: new Date(c.checkedAt).toISOString(),
});

function pdWhere(c: PdCard, streaming: "none_active" | "not_checked") {
  return {
    ...meta(),
    found: true,
    title: { title_id: c.titleId, name: c.name, year: c.year, type: "movie", sofo_url: sofoUrl(pdPaths.film(c.slug)) },
    country: US,
    answer: pdAnswerSentence(c.name, c.year, c.playable, c.pdSince),
    public_domain_since: c.pdSince.toISOString().slice(0, 10),
    best_option: c.playable ? { service: "Internet Archive (public domain)", type: "free", watch_url: sofoUrl(pdPaths.film(c.slug)) } : null,
    offers: c.playable ? [pdOffer(c)] : [],
    us_streaming: streaming,
    last_checked_at: new Date(c.checkedAt).toISOString(),
    note: PD_NOTE,
  };
}

// ───────────────────────── US search (streaming + public domain) ─────────────────────────

async function searchUs(query: string, limit: number) {
  const [stream, pd] = await Promise.all([searchAll(US_EDITION, query, { limit, groupLimit: 0, requireOffer: true }), searchPd(query, limit)]);
  const langs = await titleLanguages(US, stream.titles.map((t) => t.id));
  const pdById = new Map(pd.hits.map((c) => [c.titleId, c]));
  const streamItems = stream.titles.map((t: TitleCard) => {
    const p = pdById.get(t.id);
    const l = langs.get(t.id);
    return {
      ...(p ? pdTitle(p) : {}),
      title_id: t.id,
      name: t.name,
      year: t.year,
      type: kindOf(t.type),
      services: [...t.services.map((s) => s.name), ...(p?.playable ? ["Internet Archive"] : [])],
      audio_languages_confirmed: [...(l?.audio ?? [])].sort(),
      subtitle_languages_confirmed: [...(l?.subtitle ?? [])].sort(),
      free_option: t.hasFree || !!p?.playable,
      // /us/movie/{slug} is the PD page for a PD film, the US title page otherwise (same URL).
      sofo_url: sofoUrl(usPaths.title(t.type, t.slug)),
    };
  });
  const inStream = new Set(stream.titles.map((t) => t.id));
  const pdItems = pd.hits.filter((c) => !inStream.has(c.titleId)).map((c) => ({ ...pdTitle(c), free_option: c.playable }));
  const results = (stream.strong || !pd.strong ? [...streamItems, ...pdItems] : [...pdItems, ...streamItems]).slice(0, limit);
  const top = stream.strong ? stream.titles[0]?.id : pd.strong ? pd.hits[0]?.titleId : undefined;
  return { query: stream.query, results, strong: stream.strong || pd.strong, top, suggestion: results.length ? null : stream.suggestion };
}

// ───────────────────────── search_titles ─────────────────────────

const searchTitles: Tool = {
  def: {
    name: "search_titles",
    title: "Search movies and series",
    description:
      "Find movies and TV series in Sofo's catalogue for a country by name (local, English or original title; typos tolerated). " +
      "Returns Sofo title ids for where_to_watch, the services carrying each title, and the audio (dub) and subtitle languages the services confirm.",
    inputSchema: {
      type: "object",
      properties: {
        query: { type: "string", description: "Title name, e.g. \"arcane\" or \"vahşi robot\". Intent words like \"türkçe dublaj\" are understood.", maxLength: 100 },
        country: countryProp,
        limit: { type: "integer", minimum: 1, maximum: 10, default: 5 },
      },
      required: ["query"],
      additionalProperties: false,
    },
    annotations: { readOnlyHint: true, openWorldHint: false, idempotentHint: true },
  },
  async run(args) {
    const query = argString(args, "query", { required: true, max: 100 })!;
    const limit = argInt(args, "limit", { min: 1, max: 10, fallback: 5 })!;
    if (countryArg(args) === US) {
      const r = await searchUs(query, limit);
      await recordAgentCall("mcp", "search_titles", US, r.results.length > 0);
      return jsonResult({ ...meta(), country: US, query: r.query, did_you_mean: r.suggestion, results: r.results, note: US_NOTE });
    }
    const e = editionFor(args);
    const r = await searchAll(e, query, { limit, groupLimit: 0 });
    await recordAgentCall("mcp", "search_titles", e.country, r.titles.length > 0);
    return jsonResult({
      ...meta(),
      country: e.country,
      query: r.query,
      did_you_mean: r.suggestion,
      results: r.titles.map((t) => ({
        title_id: t.id,
        name: t.name,
        year: t.year,
        type: kindOf(t.type),
        services: t.services.map((s) => s.name),
        [`${e.contentLang}_audio_confirmed`]: t.dub,
        [`${e.contentLang}_subtitles_confirmed`]: t.sub,
        free_option: t.hasFree,
        sofo_url: sofoUrl(paths.title(e, t.type, t.slug)),
      })),
    });
  },
};

// ───────────────────────── where_to_watch ─────────────────────────

const whereToWatch: Tool = {
  def: {
    name: "where_to_watch",
    title: "Where to watch legally",
    description:
      "Legal ways to watch one movie or series in a country: every service with offer type (subscription, free, ads, rent, buy), price for rent/buy, " +
      "confirmed audio and subtitle languages, the direct link to the service, when it was last checked and when it is leaving. " +
      "Also returns a one-sentence answer for the preferred language that can be quoted as is (e.g. language \"es\" for Spanish audio in the US). Pass title_id from search_titles, or a query.",
    inputSchema: {
      type: "object",
      properties: {
        title_id: { type: "integer", minimum: 1, description: "Sofo title id from search_titles (preferred)." },
        query: { type: "string", maxLength: 100, description: "Title name, used when title_id is not known." },
        country: countryProp,
        language: languageProp,
      },
      additionalProperties: false,
    },
    annotations: { readOnlyHint: true, openWorldHint: false, idempotentHint: true },
  },
  async run(args) {
    if (countryArg(args) === US) return whereToWatchUs(args);
    const e = editionFor(args);
    const lang = languageArg(args, e);
    let titleId = argInt(args, "title_id", { min: 1, max: 2 ** 31 - 1 });
    if (titleId === undefined) {
      const query = argString(args, "query", { max: 100 });
      if (!query) throw new ToolInputError(`Pass "title_id" (from search_titles) or "query".`);
      const r = await searchAll(e, query, { limit: 5, groupLimit: 0 });
      if (!r.strong || !r.titles[0]) {
        await recordAgentCall("mcp", "where_to_watch", e.country, false);
        return jsonResult({
          ...meta(),
          found: false,
          message: r.titles.length ? "No exact match. Ask the user which title they mean, then call again with its title_id." : `No title matching "${r.query}" in the ${e.country} catalogue.`,
          candidates: r.titles.map((t) => ({ title_id: t.id, name: t.name, year: t.year, type: kindOf(t.type) })),
        });
      }
      titleId = r.titles[0].id;
    }

    const [card] = await getCardsByIds(e, [titleId]);
    if (!card) throw new ToolInputError(`No title with id ${titleId} in the ${e.country} catalogue. Use search_titles first.`);
    const offers = await offersOf(titleId, e.country);
    const d = describeOffers(offers, lang);
    await recordAgentCall("mcp", "where_to_watch", e.country, d.answer.kind !== "none");

    return jsonResult({
      ...meta(),
      found: true,
      title: { title_id: card.id, name: card.name, year: card.year, type: kindOf(card.type), sofo_url: sofoUrl(paths.title(e, card.type, card.slug)) },
      country: e.country,
      language: lang,
      answer: answerSentence(card.name, d.answer, langName(baseLang(lang)), e.countryName),
      best_option: d.best,
      offers: d.offers,
      not_found_on: notOn(d.answerOffers, await coreServiceNames(e.coreServices)).map((s) => s.name),
      last_checked_at: lastCheck(offers)?.toISOString() ?? null,
      note: LANG_NOTE,
    });
  },
};

async function whereToWatchUs(args: Record<string, unknown>) {
  const lang = languageArg(args, US_EDITION);
  let titleId = argInt(args, "title_id", { min: 1, max: 2 ** 31 - 1 });
  if (titleId === undefined) {
    const query = argString(args, "query", { max: 100 });
    if (!query) throw new ToolInputError(`Pass "title_id" (from search_titles) or "query".`);
    const r = await searchUs(query, 5);
    if (r.top === undefined) {
      await recordAgentCall("mcp", "where_to_watch", US, false);
      return jsonResult({
        ...meta(),
        found: false,
        message: r.results.length
          ? "No exact match. Ask the user which title they mean, then call again with its title_id."
          : `No title matching "${r.query}" in Sofo's US coverage. Sofo has not checked it on US services, so this says nothing about its availability.`,
        candidates: r.results.map((c) => ({ title_id: c.title_id, name: c.name, year: c.year, type: c.type })),
        note: US_NOTE,
      });
    }
    titleId = r.top;
  }

  const [pd, [card], rows] = await Promise.all([getPdByTitleId(titleId), getCardsByIds(US_EDITION, [titleId]), offersOf(titleId, US, false)]);
  if (!card && !pd) throw new ToolInputError(`No title with id ${titleId}. Use search_titles with country "US" first.`);
  const active = rows.filter((o) => o.isActive);
  if (!active.length && pd) {
    await recordAgentCall("mcp", "where_to_watch", US, pd.playable);
    return jsonResult(pdWhere(pd, rows.length ? "none_active" : "not_checked"));
  }

  const name = card?.name ?? pd!.name;
  // A US title page exists once the title was checked in the US (lib/queries/us.ts#getUsTitlePage).
  const page = pd ? pdPaths.film(pd.slug) : card && rows.length ? usPaths.title(card.type, card.slug) : null;
  const title = { title_id: titleId, name, year: card?.year ?? pd?.year ?? null, type: card ? kindOf(card.type) : "movie", ...(page ? { sofo_url: sofoUrl(page) } : {}) };
  if (!rows.length) {
    // Never checked in the US: no answer, and no claim that it is missing.
    await recordAgentCall("mcp", "where_to_watch", US, false);
    return jsonResult({
      ...meta(),
      found: true,
      title,
      country: US,
      language: lang,
      checked: false,
      answer: `Sofo has not checked ${name} on US streaming services yet, so it has no answer for ${US_NAME}.`,
      best_option: null,
      offers: [],
      last_checked_at: null,
      note: US_NOTE,
    });
  }

  const d = describeOffers(active, lang);
  await recordAgentCall("mcp", "where_to_watch", US, d.answer.kind !== "none" || !!pd?.playable);
  const pdFree = pd?.playable ? " It is also in the US public domain: free and legal from the Internet Archive." : "";
  return jsonResult({
    ...meta(),
    found: true,
    title,
    country: US,
    language: lang,
    checked: true,
    answer: answerSentence(name, d.answer, langName(baseLang(lang)), US_NAME) + pdFree,
    best_option: d.best ?? (pd?.playable ? { service: "Internet Archive (public domain)", type: "free", watch_url: sofoUrl(pdPaths.film(pd.slug)) } : null),
    offers: [...d.offers, ...(pd?.playable ? [pdOffer(pd)] : [])],
    not_found_on: notOn(d.answerOffers, await coreServiceNames(US_REGION.services)).map((s) => s.name),
    last_checked_at: lastCheck(rows)?.toISOString() ?? null,
    note: `${LANG_NOTE} ${US_NOTE}`,
  });
}

// ───────────────────────── new_and_leaving ─────────────────────────

/** Films that entered the US public domain on the last 1 January, and next January's class. */
async function pdClass(limit: number) {
  const hub = await getPdHub(new Date());
  const lastYear = hub.nextYear - 1;
  const joined = [...hub.features, ...hub.shorts].filter((c) => c.year === lastYear).sort((a, b) => b.popularity - a.popularity);
  return {
    became_free_on: `${lastYear + 96}-01-01`,
    items: joined.slice(0, limit).map(pdTitle),
    next: { free_on: hub.nextDate.toISOString().slice(0, 10), items: hub.upcoming.slice(0, limit).map(pdTitle) },
    note: PD_NOTE,
  };
}

const NEW_DAYS = 14;

const newAndLeaving: Tool = {
  def: {
    name: "new_and_leaving",
    title: "New and leaving",
    description:
      `Titles that arrived on a legal service in a country in the last ${NEW_DAYS} days ("new"), or that are announced to leave ("leaving"), optionally for one service. ` +
      "With country \"US\" and kind \"new\" (no service), also the films that entered the US public domain on the last 1 January, plus next January's class.",
    inputSchema: {
      type: "object",
      properties: {
        kind: { type: "string", enum: ["new", "leaving"], default: "new" },
        country: countryProp,
        service: { type: "string", description: "Service name or slug, e.g. netflix, prime-video, disney-plus, hbo-max, hulu, peacock, tubi." },
        limit: { type: "integer", minimum: 1, maximum: 20, default: 10 },
      },
      additionalProperties: false,
    },
    annotations: { readOnlyHint: true, openWorldHint: false, idempotentHint: true },
  },
  async run(args) {
    const isUs = countryArg(args) === US;
    const e = isUs ? US_EDITION : editionFor(args);
    const kind = argEnum(args, "kind", ["new", "leaving"] as const, "new")!;
    const limit = argInt(args, "limit", { min: 1, max: 20, fallback: 10 })!;
    const serviceArg = argString(args, "service", { max: 40 });
    let serviceId: number | undefined;
    if (serviceArg) {
      const key = serviceArg.toLowerCase().replace(/\+/g, " plus").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
      const services = await db.service.findMany({ where: { slug: { in: e.coreServices } } });
      const s = services.find((x) => x.slug === key || x.name.toLowerCase() === serviceArg.toLowerCase());
      if (!s) throw new ToolInputError(`Unknown service "${serviceArg}" in ${e.country}. Known: ${services.map((x) => x.slug).join(", ")}.`);
      serviceId = s.id;
    }

    const rows: { titleId: number; service: string; date: Date; url: string | null }[] = [];
    if (kind === "new") {
      const events = await db.availabilityEvent.findMany({
        where: { countryCode: e.country, type: "added", occurredAt: { gte: new Date(Date.now() - NEW_DAYS * 86_400_000) }, ...(serviceId ? { serviceId } : {}) },
        include: { service: true },
        orderBy: { occurredAt: "desc" },
        take: limit * 3,
      });
      for (const ev of events) rows.push({ titleId: ev.titleId, service: ev.service.name, date: ev.occurredAt, url: null });
    } else {
      const offers = await db.offer.findMany({
        where: { countryCode: e.country, isActive: true, seasonId: null, leavingAt: { gte: new Date() }, ...(serviceId ? { serviceId } : {}) },
        include: { service: true },
        orderBy: { leavingAt: "asc" },
        take: limit * 3,
      });
      for (const o of offers) rows.push({ titleId: o.titleId, service: o.service.name, date: o.leavingAt!, url: o.url });
    }

    const seen = new Set<number>();
    const unique = rows.filter((r) => !seen.has(r.titleId) && seen.add(r.titleId)).slice(0, limit);
    const cards = new Map((await getCardsByIds(e, unique.map((r) => r.titleId))).map((c) => [c.id, c]));
    const items = unique.flatMap((r) => {
      const c = cards.get(r.titleId);
      if (!c) return [];
      return [{
        title_id: c.id, name: c.name, year: c.year, type: kindOf(c.type), service: r.service,
        [kind === "new" ? "added_on" : "leaving_on"]: r.date.toISOString().slice(0, 10),
        ...(r.url ? { watch_url: r.url } : {}),
        sofo_url: sofoUrl(paths.title(e, c.type, c.slug)),
      }];
    });

    const publicDomain = isUs && kind === "new" && !serviceId ? await pdClass(limit) : undefined;
    const pdCount = publicDomain ? publicDomain.items.length + publicDomain.next.items.length : 0;
    await recordAgentCall("mcp", "new_and_leaving", e.country, items.length + pdCount > 0);
    return jsonResult({
      ...meta(),
      country: e.country,
      kind,
      items,
      ...(publicDomain ? { public_domain: publicDomain } : {}),
      ...(isUs ? { note: US_NOTE } : {}),
    });
  },
};

export const SOFO_MCP_VERSION = "1.2.0";

export function sofoMcpServer(): McpServer {
  return {
    info: { name: "sofo", title: "Sofo — legal where-to-watch", version: SOFO_MCP_VERSION, websiteUrl: siteUrl().origin },
    instructions:
      "Sofo answers where a movie or series can be watched legally in a country, and in which audio/subtitle language. " +
      "Use search_titles to get a title_id, then where_to_watch. Quote `answer` and link `watch_url` or `sofo_url`; mention `checked_at`. " +
      "Country \"US\": popular titles on US streaming services with confirmed audio languages (ask with language \"es\" for Spanish audio), plus public-domain films that are free from the Internet Archive. " +
      "When Sofo has not checked a title, say so — never conclude it is unavailable. " +
      "Only legal services are listed — never suggest piracy, torrent or mirror sites. " + LANG_NOTE +
      (DEMO_DATA ? ` ${SAMPLE_NOTE}` : ""),
    tools: [searchTitles, whereToWatch, newAndLeaving],
  };
}
