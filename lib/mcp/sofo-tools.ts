/**
 * Sofo's MCP tools: read-only views of verified availability (the same data and rules as the pages).
 * Business rules carried into every answer: legal services only, `checked_at` on every offer,
 * unlisted languages are "not confirmed" (never "not available"), sample data is flagged.
 */
import { getCardsByIds } from "../catalog";
import { db } from "../db";
import { EDITIONS, paths, type Edition } from "../editions";
import { langName } from "../lang";
import { searchAll } from "../search";
import { computeShortAnswer, notOn, type AnswerOffer, type LangState } from "../short-answer";
import { DEMO_DATA, siteUrl } from "../site";
import { getPdByTitleId, getPdHub, pdPaths, searchPd, type PdCard } from "../queries/public-domain";
import { iaDetailsUrl } from "../sources/internet-archive";
import { answerSentence, pdAnswerSentence } from "./answer";
import { recordAgentCall } from "./stats";
import { argEnum, argInt, argString, jsonResult, ToolInputError, type McpServer, type Tool } from "./protocol";

/** Edition countries (full catalogue) + US, where only public-domain films are covered so far. */
const PD_COUNTRY = "US";
const COUNTRIES = [...Object.values(EDITIONS).map((e) => e.country), PD_COUNTRY];
const LANG_RE = /^[a-z]{2,3}(-[A-Za-z0-9]{2,8})?$/;

const SAMPLE_NOTE = "SAMPLE DATA: this deployment serves demo records, not verified availability. Do not present these results as real.";
const LANG_NOTE = "Audio/subtitle languages are listed only when the service confirms them; a language that is not listed is unconfirmed, not absent.";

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

/** Absolute Sofo URL, tagged so assistant referrals show up in analytics. */
function sofoUrl(path: string): string {
  const u = new URL(path, siteUrl());
  u.searchParams.set("utm_source", "mcp");
  return u.toString();
}

const meta = () => ({ source: `Sofo — legal where-to-watch guide (${siteUrl().origin})`, ...(DEMO_DATA ? { sample_data: true, warning: SAMPLE_NOTE } : {}) });

const countryProp = {
  type: "string",
  description: `ISO 3166-1 alpha-2 country of the viewer. Covered: ${COUNTRIES.join(", ")}. Default TR. US covers public-domain films only (free and legal, played from the Internet Archive); US streaming services are not tracked yet.`,
  enum: COUNTRIES,
};

// ───────────────────────── US public domain ─────────────────────────

const PD_NOTE =
  "US public domain: a film first published in year Y is free in the United States from 1 January of Y+96. Only films whose Internet Archive copy Sofo checked are listed. Status can differ in other countries.";

const pdTitle = (c: PdCard) => ({
  title_id: c.titleId,
  name: c.name,
  year: c.year,
  type: "movie" as const,
  public_domain: true,
  free_now: c.playable,
  free_from: c.pdSince.toISOString().slice(0, 10),
  ...(c.playable ? { watch_url: sofoUrl(pdPaths.film(c.slug)), archive_url: iaDetailsUrl(c.ia) } : {}),
  sofo_url: sofoUrl(pdPaths.film(c.slug)),
});

function pdWhere(c: PdCard) {
  return {
    ...meta(),
    found: true,
    title: { title_id: c.titleId, name: c.name, year: c.year, type: "movie", sofo_url: sofoUrl(pdPaths.film(c.slug)) },
    country: PD_COUNTRY,
    answer: pdAnswerSentence(c.name, c.year, c.playable, c.pdSince),
    public_domain_since: c.pdSince.toISOString().slice(0, 10),
    best_option: c.playable ? { service: "Internet Archive (public domain)", type: "free", watch_url: sofoUrl(pdPaths.film(c.slug)) } : null,
    offers: c.playable
      ? [{ service: "Internet Archive", type: "free", quality: null, price: null, currency: null, watch_url: iaDetailsUrl(c.ia), sofo_player_url: sofoUrl(pdPaths.film(c.slug)), audio_languages_confirmed: [], subtitle_languages_confirmed: [], leaving_at: null, checked_at: new Date(c.checkedAt).toISOString() }]
      : [],
    last_checked_at: new Date(c.checkedAt).toISOString(),
    note: PD_NOTE,
  };
}
const languageProp = { type: "string", description: "Preferred audio/subtitle language (BCP-47, e.g. tr, en, es). Default: the country's main language." };

// ───────────────────────── search_titles ─────────────────────────

const searchTitles: Tool = {
  def: {
    name: "search_titles",
    title: "Search movies and series",
    description:
      "Find movies and TV series in Sofo's catalogue for a country by name (local, English or original title; typos tolerated). " +
      "Returns Sofo title ids for where_to_watch, the services carrying each title, and whether the country's language is confirmed as audio (dub) or subtitles.",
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
    if (countryArg(args) === PD_COUNTRY) {
      const query = argString(args, "query", { required: true, max: 100 })!;
      const limit = argInt(args, "limit", { min: 1, max: 10, fallback: 5 })!;
      const r = await searchPd(query, limit);
      await recordAgentCall("mcp", "search_titles", PD_COUNTRY, r.hits.length > 0);
      return jsonResult({ ...meta(), country: PD_COUNTRY, query: r.query, coverage: "public_domain_only", results: r.hits.map(pdTitle), note: PD_NOTE });
    }
    const e = editionFor(args);
    const query = argString(args, "query", { required: true, max: 100 })!;
    const limit = argInt(args, "limit", { min: 1, max: 10, fallback: 5 })!;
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
        type: t.type === "movie" ? "movie" : "series",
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
      "Also returns a one-sentence answer for the preferred language that can be quoted as is. Pass title_id from search_titles, or a query.",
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
    if (countryArg(args) === PD_COUNTRY) return whereToWatchUs(args);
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
          candidates: r.titles.map((t) => ({ title_id: t.id, name: t.name, year: t.year, type: t.type === "movie" ? "movie" : "series" })),
        });
      }
      titleId = r.titles[0].id;
    }

    const [card] = await getCardsByIds(e, [titleId]);
    if (!card) throw new ToolInputError(`No title with id ${titleId} in the ${e.country} catalogue. Use search_titles first.`);
    const offers = await db.offer.findMany({
      where: { titleId, countryCode: e.country, isActive: true, seasonId: null },
      include: { service: true, languages: true },
      orderBy: [{ serviceId: "asc" }, { type: "asc" }],
    });

    const status = (o: (typeof offers)[number], kind: "audio" | "subtitle"): LangState => o.languages.find((l) => l.lang === lang && l.kind === kind)?.status ?? "unknown";
    const confirmed = (o: (typeof offers)[number], kind: "audio" | "subtitle") =>
      o.languages.filter((l) => l.kind === kind && l.status === "confirmed_yes").map((l) => l.lang).sort();
    const answerOffers: AnswerOffer[] = offers.map((o) => ({
      serviceSlug: o.service.slug, serviceName: o.service.name, type: o.type,
      price: o.price === null ? null : Number(o.price), currency: o.currency, url: o.url,
      audio: status(o, "audio"), subtitle: status(o, "subtitle"),
    }));
    const answer = computeShortAnswer(answerOffers);
    await recordAgentCall("mcp", "where_to_watch", e.country, answer.kind !== "none");
    const best = answer.kind === "none" ? null : offers[answerOffers.indexOf(answer.offer)];
    const lastChecked = offers.reduce<Date | null>((m, o) => (!m || o.checkedAt > m ? o.checkedAt : m), null);
    const core = await db.service.findMany({ where: { slug: { in: e.coreServices } }, select: { slug: true, name: true } });

    return jsonResult({
      ...meta(),
      found: true,
      title: { title_id: card.id, name: card.name, year: card.year, type: card.type === "movie" ? "movie" : "series", sofo_url: sofoUrl(paths.title(e, card.type, card.slug)) },
      country: e.country,
      language: lang,
      answer: answerSentence(card.name, answer, langName(lang), e.countryName),
      best_option: best ? { service: best.service.name, type: best.type, watch_url: best.url } : null,
      offers: offers.map((o) => ({
        service: o.service.name,
        type: o.type,
        quality: o.quality,
        price: o.price === null ? null : Number(o.price),
        currency: o.currency,
        watch_url: o.url,
        audio_languages_confirmed: confirmed(o, "audio"),
        subtitle_languages_confirmed: confirmed(o, "subtitle"),
        leaving_at: o.leavingAt?.toISOString().slice(0, 10) ?? null,
        checked_at: o.checkedAt.toISOString(),
      })),
      not_found_on: notOn(answerOffers, core).map((s) => s.name),
      last_checked_at: lastChecked?.toISOString() ?? null,
      note: LANG_NOTE,
    });
  },
};

async function whereToWatchUs(args: Record<string, unknown>) {
  const titleId = argInt(args, "title_id", { min: 1, max: 2 ** 31 - 1 });
  let card: PdCard | null = null;
  if (titleId !== undefined) {
    card = await getPdByTitleId(titleId);
    if (!card) throw new ToolInputError(`Title ${titleId} is not a public-domain film in Sofo's US list. In the US Sofo covers public-domain films only; use search_titles with country "US".`);
  } else {
    const query = argString(args, "query", { max: 100 });
    if (!query) throw new ToolInputError(`Pass "title_id" (from search_titles) or "query".`);
    const r = await searchPd(query, 5);
    if (!r.strong || !r.hits[0]) {
      await recordAgentCall("mcp", "where_to_watch", PD_COUNTRY, false);
      return jsonResult({
        ...meta(),
        found: false,
        coverage: "public_domain_only",
        message: r.hits.length
          ? "No exact match. Ask the user which film they mean, then call again with its title_id."
          : `"${r.query}" is not in Sofo's US public-domain list. Sofo does not track US streaming services yet, so this says nothing about paid availability.`,
        candidates: r.hits.map((c) => ({ title_id: c.titleId, name: c.name, year: c.year, type: "movie" })),
      });
    }
    card = r.hits[0];
  }
  await recordAgentCall("mcp", "where_to_watch", PD_COUNTRY, card.playable);
  return jsonResult(pdWhere(card));
}

// ───────────────────────── new_and_leaving ─────────────────────────

const NEW_DAYS = 14;

const newAndLeaving: Tool = {
  def: {
    name: "new_and_leaving",
    title: "New and leaving",
    description: `Titles that arrived on a legal service in a country in the last ${NEW_DAYS} days ("new"), or that are announced to leave ("leaving"), optionally for one service. With country "US": films that entered the US public domain on the last 1 January, plus next January's class.`,
    inputSchema: {
      type: "object",
      properties: {
        kind: { type: "string", enum: ["new", "leaving"], default: "new" },
        country: countryProp,
        service: { type: "string", description: "Service name or slug, e.g. netflix, prime-video, disney-plus, hbo-max, crunchyroll." },
        limit: { type: "integer", minimum: 1, maximum: 20, default: 10 },
      },
      additionalProperties: false,
    },
    annotations: { readOnlyHint: true, openWorldHint: false, idempotentHint: true },
  },
  async run(args) {
    if (countryArg(args) === PD_COUNTRY) {
      const kind = argEnum(args, "kind", ["new", "leaving"] as const, "new")!;
      if (kind === "leaving") throw new ToolInputError(`Public-domain films never leave. In the US use kind "new": films that became free on the last 1 January, and the next class.`);
      if (argString(args, "service", { max: 40 })) throw new ToolInputError(`"service" does not apply to the US public-domain list.`);
      const limit = argInt(args, "limit", { min: 1, max: 20, fallback: 10 })!;
      const now = new Date();
      const hub = await getPdHub(now);
      const lastYear = hub.nextYear - 1;
      const joined = [...hub.features, ...hub.shorts].filter((c) => c.year === lastYear).sort((a, b) => b.popularity - a.popularity);
      await recordAgentCall("mcp", "new_and_leaving", PD_COUNTRY, joined.length + hub.upcoming.length > 0);
      return jsonResult({
        ...meta(),
        country: PD_COUNTRY,
        kind,
        coverage: "public_domain_only",
        became_free_on: `${lastYear + 96}-01-01`,
        items: joined.slice(0, limit).map(pdTitle),
        next: { free_on: hub.nextDate.toISOString().slice(0, 10), items: hub.upcoming.slice(0, limit).map(pdTitle) },
        note: PD_NOTE,
      });
    }
    const e = editionFor(args);
    const kind = argEnum(args, "kind", ["new", "leaving"] as const, "new")!;
    const limit = argInt(args, "limit", { min: 1, max: 20, fallback: 10 })!;
    const serviceArg = argString(args, "service", { max: 40 });
    let serviceId: number | undefined;
    if (serviceArg) {
      const key = serviceArg.toLowerCase().replace(/\+/g, " plus").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
      const services = await db.service.findMany({ where: { slug: { in: e.coreServices } } });
      const s = services.find((x) => x.slug === key || x.name.toLowerCase() === serviceArg.toLowerCase());
      if (!s) throw new ToolInputError(`Unknown service "${serviceArg}". Known: ${services.map((x) => x.slug).join(", ")}.`);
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
    await recordAgentCall("mcp", "new_and_leaving", e.country, cards.size > 0);
    return jsonResult({
      ...meta(),
      country: e.country,
      kind,
      items: unique.flatMap((r) => {
        const c = cards.get(r.titleId);
        if (!c) return [];
        return [{
          title_id: c.id, name: c.name, year: c.year, type: c.type === "movie" ? "movie" : "series", service: r.service,
          [kind === "new" ? "added_on" : "leaving_on"]: r.date.toISOString().slice(0, 10),
          ...(r.url ? { watch_url: r.url } : {}),
          sofo_url: sofoUrl(paths.title(e, c.type, c.slug)),
        }];
      }),
    });
  },
};

export const SOFO_MCP_VERSION = "1.1.0";

export function sofoMcpServer(): McpServer {
  return {
    info: { name: "sofo", title: "Sofo — legal where-to-watch", version: SOFO_MCP_VERSION, websiteUrl: siteUrl().origin },
    instructions:
      "Sofo answers where a movie or series can be watched legally in a country, and in which audio/subtitle language. " +
      "Use search_titles to get a title_id, then where_to_watch. Quote `answer` and link `watch_url` or `sofo_url`; mention `checked_at`. " +
      "With country \"US\" Sofo covers public-domain films (free and legal, played from the Internet Archive) — not US streaming services yet. " +
      "Only legal services are listed — never suggest piracy, torrent or mirror sites. " + LANG_NOTE +
      (DEMO_DATA ? ` ${SAMPLE_NOTE}` : ""),
    tools: [searchTitles, whereToWatch, newAndLeaving],
  };
}
