import { test, expect, type APIRequestContext } from "@playwright/test";
import { resolve } from "node:path";
import { openSqliteFile } from "../../lib/sqlite-file";
import { TEST_INGEST_TOKEN } from "./test-environment";

// US data-only region (lib/ingest/regions.ts): one fixture movie ingested the way `ingest:push --region=us`
// does it (English metadata only, US offers), then read back through the MCP server. Removed afterwards.
test.skip(!!process.env.PLAYWRIGHT_BASE_URL, "writes fixtures through /api/ingest");
test.describe.configure({ mode: "serial" });

const dbPath = resolve(".cache/e2e/sofo.db");
const TMDB_ID = 990_000_123;
const NAME = "Sofo Drill Streamer";
// On both editions: TR name + TR offer, English name + US offer → hreflang between the two pages.
const BRIDGE_ID = 990_000_124;
const BRIDGE_EN = "Sofo Drill Bridge";
const BRIDGE_TR = "Sofo Tatbikat Köprü";
// A Turkish series on a US service (Turkish + English audio, English + Spanish subtitles): the Turkish-series hub.
const SERIES_ID = 990_000_125;
const SERIES_EN = "Sofo Drill Dizi";
const DAY = 86_400_000;
/** The page body only: the sitewide live ticker (header) may name any recently changed title. */
const main = (html: string) => html.slice(html.indexOf("<main"), html.indexOf("</main>"));

async function sql<T>(text: string, ...params: unknown[]): Promise<T[]> {
  const file = openSqliteFile(dbPath);
  try {
    return (await file.db.prepare(text).bind(...params).all<T>()).results;
  } finally {
    file.close();
  }
}

async function exec(text: string, ...params: unknown[]) {
  const file = openSqliteFile(dbPath);
  try {
    await file.db.prepare(text).bind(...params).run();
  } finally {
    file.close();
  }
}

async function ingest(request: APIRequestContext, kind: "metadata" | "availability", items: unknown[]) {
  const res = await request.post("/api/ingest", { headers: { authorization: `Bearer ${TEST_INGEST_TOKEN}` }, data: { kind, items } });
  expect(res.status(), await res.text()).toBe(200);
  return res.json() as Promise<{ errors: unknown[] }>;
}

const offer = (serviceSlug: string, type: string, audio: string[], subtitle: string[], extra: Record<string, unknown> = {}) => ({
  countryCode: "US", serviceSlug, type, quality: "hd", price: null, currency: null,
  url: `https://example.com/${serviceSlug}/sofo-drill-streamer`, leavingAt: null,
  availableSince: new Date(Date.now() - 2 * DAY).toISOString(),
  audio: audio.map((lang) => ({ lang, status: "confirmed_yes" })),
  subtitle: subtitle.map((lang) => ({ lang, status: "confirmed_yes" })),
  ...extra,
});

const mcp = (request: APIRequestContext, name: string, args: Record<string, unknown>) =>
  request.post("/api/mcp", { data: { jsonrpc: "2.0", id: 1, method: "tools/call", params: { name, arguments: args } }, headers: { accept: "application/json, text/event-stream" } });
type Call = { result: { structuredContent: Record<string, unknown>; isError?: boolean; content: { text: string }[] } };
const call = async (request: APIRequestContext, name: string, args: Record<string, unknown>) => (await (await mcp(request, name, args)).json()) as Call;

async function cleanup() {
  const ids = (
    await sql<{ id: number }>("SELECT id FROM title WHERE (tmdb_id IN (?, ?) AND type = 'movie') OR (tmdb_id = ? AND type = 'tv')", TMDB_ID, BRIDGE_ID, SERIES_ID)
  ).map((r) => r.id);
  for (const id of ids) {
    await exec("DELETE FROM offer_language WHERE offer_id IN (SELECT id FROM offer WHERE title_id = ?)", id);
    await exec("DELETE FROM availability_event WHERE title_id = ?", id);
    await exec("DELETE FROM offer WHERE title_id = ?", id);
    await exec("DELETE FROM title_localization WHERE title_id = ?", id);
    await exec("DELETE FROM title WHERE id = ?", id);
  }
}

let titleId = 0;

test.beforeAll(async ({ request }) => {
  await cleanup();
  await ingest(request, "metadata", [{
    tmdbId: TMDB_ID, type: "movie", originalTitle: NAME, originalLang: "en", year: 2025, runtimeMin: 101, tmdbScore: 7.1, popularity: 50,
    posterPath: "/sample/p1011985.jpg", backdropPath: null, genres: ["Drama"], isAnimation: false, isKids: false, collection: null,
    localizations: [{ lang: "en", name: NAME, altNames: [], overview: "A US availability drill." }], seasons: [], videos: [],
  }]);
  const res = await ingest(request, "availability", [{
    tmdbId: TMDB_ID, type: "movie", countryCode: "US",
    offers: [
      offer("hulu", "subscription", ["en", "es"], ["en", "es"]),
      offer("peacock", "ads", ["en"], ["en"], { leavingAt: new Date(Date.now() + 10 * DAY).toISOString() }),
    ],
  }]);
  expect(res.errors).toEqual([]);
  titleId = (await sql<{ id: number }>("SELECT id FROM title WHERE tmdb_id = ? AND type = 'movie'", TMDB_ID))[0]!.id;

  await ingest(request, "metadata", [{
    tmdbId: BRIDGE_ID, type: "movie", originalTitle: BRIDGE_EN, originalLang: "tr", year: 2024, runtimeMin: 95, tmdbScore: 7.4, popularity: 40,
    posterPath: "/sample/p1011985.jpg", backdropPath: null, genres: ["Drama"], isAnimation: false, isKids: false, collection: null,
    localizations: [
      { lang: "tr", name: BRIDGE_TR, altNames: [], overview: "Bir tatbikat filmi." },
      { lang: "en", name: BRIDGE_EN, altNames: [], overview: "A drill film on both editions.", posterPath: "/sample/p1022789.jpg" },
    ],
    seasons: [], videos: [],
  }]);
  const bridge = (countryCode: string, serviceSlug: string, audio: string[]) => ({ ...offer(serviceSlug, "subscription", audio, ["en"]), countryCode });
  for (const [countryCode, o] of [["TR", bridge("TR", "netflix", ["tr", "en"])], ["US", bridge("US", "netflix", ["en", "es"])]] as const) {
    expect((await ingest(request, "availability", [{ tmdbId: BRIDGE_ID, type: "movie", countryCode, offers: [o] }])).errors).toEqual([]);
  }

  await ingest(request, "metadata", [{
    tmdbId: SERIES_ID, type: "tv", originalTitle: "Sofo Tatbikat Dizisi", originalLang: "tr", year: 2023, runtimeMin: 120, tmdbScore: 7.9, popularity: 30,
    posterPath: "/sample/p1011985.jpg", backdropPath: null, genres: ["Drama"], isAnimation: false, isKids: false, collection: null,
    localizations: [{ lang: "en", name: SERIES_EN, altNames: [], overview: "A Turkish drama drill." }], seasons: [], videos: [],
  }]);
  expect((await ingest(request, "availability", [{ tmdbId: SERIES_ID, type: "tv", countryCode: "US", offers: [offer("netflix", "subscription", ["tr", "en"], ["en", "es"])] }])).errors).toEqual([]);
});

const slugOf = async (tmdbId: number, lang: string, type: "movie" | "tv" = "movie") =>
  (await sql<{ slug: string }>("SELECT l.slug FROM title_localization l JOIN title t ON t.id = l.title_id WHERE t.tmdb_id = ? AND t.type = ? AND l.lang = ?", tmdbId, type, lang))[0]!.slug;

test.afterAll(cleanup);

test("search_titles US: streaming services and confirmed audio languages", async ({ request }) => {
  const r = await call(request, "search_titles", { query: "sofo drill streamer", country: "US" });
  const hit = (r.result.structuredContent.results as Record<string, unknown>[])[0]!;
  expect(hit).toMatchObject({ title_id: titleId, name: NAME, type: "movie", free_option: true });
  expect(hit.services).toEqual(expect.arrayContaining(["Hulu", "Peacock"]));
  expect(hit.audio_languages_confirmed).toEqual(["en", "es"]);
  expect(hit.sofo_url).toMatch(/\/us\/movie\/sofo-drill-streamer\?utm_source=mcp$/);

  // The title never reaches the TR edition (English metadata only, no TR offers).
  const tr = await call(request, "search_titles", { query: "sofo drill streamer", country: "TR" });
  expect((tr.result.structuredContent.results as { title_id: number }[]).some((x) => x.title_id === titleId)).toBe(false);
});

test("where_to_watch US: Spanish audio answer, checked_at, not_found_on", async ({ request }) => {
  const es = (await call(request, "where_to_watch", { title_id: titleId, country: "US", language: "es" })).result.structuredContent as Record<string, unknown>;
  expect(es.answer).toBe(`${NAME} is on Hulu (subscription) in the United States with Spanish audio.`);
  expect(es.checked).toBe(true);
  expect(es.best_option).toMatchObject({ service: "Hulu", type: "subscription" });
  const offers = es.offers as { service: string; audio_languages_confirmed: string[]; checked_at: string; leaving_at: string | null }[];
  expect(offers.map((o) => o.service).sort()).toEqual(["Hulu", "Peacock"]);
  for (const o of offers) expect(Date.parse(o.checked_at)).not.toBeNaN();
  expect(offers.find((o) => o.service === "Peacock")!.leaving_at).not.toBeNull();
  expect(es.not_found_on).toEqual(expect.arrayContaining(["Netflix", "Tubi"]));
  expect(es.not_found_on).not.toContain("Hulu");

  // A regional variant asks for the same track; the answer names the base language.
  const mx = (await call(request, "where_to_watch", { query: "sofo drill streamer", country: "US", language: "es-MX" })).result.structuredContent;
  expect(mx.answer).toBe(es.answer);

  // A language no service confirmed is "not confirmed", never "not available".
  const fr = (await call(request, "where_to_watch", { title_id: titleId, country: "US", language: "fr" })).result.structuredContent;
  expect(fr.answer).toContain("French audio and subtitles are not confirmed by the service");

  // Same id in the TR catalogue: not there (no TR name, no TR offers).
  const tr = await call(request, "where_to_watch", { title_id: titleId, country: "TR" });
  expect(tr.result.isError).toBe(true);
});

test("where_to_watch US: a title never checked in the US gets no answer, not a 'missing' claim", async ({ request }) => {
  const [row] = await sql<{ id: number }>(
    "SELECT t.id FROM title t WHERE EXISTS (SELECT 1 FROM title_localization l WHERE l.title_id = t.id AND l.lang = 'en') AND NOT EXISTS (SELECT 1 FROM offer o WHERE o.title_id = t.id AND o.country_code = 'US') AND t.type = 'tv' LIMIT 1",
  );
  test.skip(!row, "demo data has no English-named series");
  const r = (await call(request, "where_to_watch", { title_id: row!.id, country: "US" })).result.structuredContent;
  expect(r.checked).toBe(false);
  expect(r.answer).toContain("has not checked");
  expect(r.offers).toEqual([]);
  expect(r.not_found_on).toBeUndefined();
});

test("new_and_leaving US: dated additions, leaving offers, service filter", async ({ request }) => {
  const news = (await call(request, "new_and_leaving", { country: "US" })).result.structuredContent;
  const added = (news.items as { title_id: number; service: string; added_on: string }[]).filter((i) => i.title_id === titleId);
  expect(added.length).toBe(1);
  expect(news.public_domain).toBeTruthy();

  const leaving = (await call(request, "new_and_leaving", { country: "US", kind: "leaving", service: "Peacock" })).result.structuredContent;
  expect((leaving.items as { title_id: number; service: string; leaving_on: string }[])[0]).toMatchObject({ title_id: titleId, service: "Peacock" });
  expect(leaving.public_domain).toBeUndefined();

  // US service names resolve ("Paramount+" → paramount-plus); a TR-only slug does not exist in the US list.
  expect((await call(request, "new_and_leaving", { country: "US", service: "Paramount+" })).result.isError).toBeFalsy();
  expect((await call(request, "new_and_leaving", { country: "US", service: "tod" })).result.isError).toBe(true);
});

test("US title page: hero short answer, Spanish audio, offers, JSON-LD, demo noindex", async ({ request }) => {
  const slug = await slugOf(TMDB_ID, "en");
  const res = await request.get(`/us/movie/${slug}`);
  expect(res.status()).toBe(200);
  const html = await res.text();
  expect(html.match(/<h1[\s>]/g)?.length).toBe(1);
  expect(html).toContain('lang="en-US"');
  // Cheapest way first (free with ads beats a subscription); the Spanish-audio way gets its own button.
  expect(html).toMatch(/is <!-- -->free with ads<!-- --> on <!-- -->Peacock/);
  expect(html).toContain("Spanish audio on Hulu.");
  expect(html).toMatch(/>Spanish audio on Hulu<svg/);
  expect(html).toMatch(/Checked [A-Z][a-z]{2} \d{1,2}, \d{4}/);
  expect(html).toContain('"@type":"Movie"');
  expect(html).toContain('"@type":"WatchAction"');
  expect(html).toMatch(/href="https:\/\/example\.com\/hulu\/[^"]*"[^>]*rel="noopener nofollow/);
  expect(html).toMatch(/<meta name="robots" content="noindex/);
  expect(html).not.toMatch(/torrent|dizibox|\bizle\b/i);

  // A movie slug under /us/tv and a title never checked in the US have no page.
  expect((await request.get(`/us/tv/${slug}`)).status()).toBe(404);
  const [unchecked] = await sql<{ slug: string }>(
    "SELECT l.slug FROM title_localization l JOIN title t ON t.id = l.title_id WHERE l.lang = 'en' AND t.type = 'movie' AND NOT EXISTS (SELECT 1 FROM offer o WHERE o.title_id = t.id AND o.country_code = 'US') AND NOT EXISTS (SELECT 1 FROM availability_event v WHERE v.title_id = t.id AND v.country_code = 'US') LIMIT 1",
  );
  if (unchecked) expect((await request.get(`/us/movie/${unchecked.slug}`)).status()).toBe(404);
});

test("Spanish-audio hub and /us home list the US title; filters narrow and are noindex", async ({ request }) => {
  const hub = await (await request.get("/us/spanish-audio")).text();
  expect(hub.match(/<h1[\s>]/g)?.length).toBe(1);
  expect(hub).toContain(NAME);
  expect(hub).toContain('"@type":"FAQPage"');
  const hulu = await (await request.get("/us/spanish-audio?service=hulu")).text();
  expect(hulu).toContain(NAME);
  // Peacock carries the title with English audio only.
  const peacock = main(await (await request.get("/us/spanish-audio?service=peacock")).text());
  expect(peacock).not.toContain(NAME);
  expect(main(await (await request.get("/us/spanish-audio?type=series")).text())).not.toContain(NAME);

  const home = await (await request.get("/us")).text();
  expect(home).toContain(NAME);
  expect(home).toContain('href="/us/spanish-audio"');
});

test("Turkish-series hub: Turkish originals only, language and type filters, breadcrumbs, /us home row", async ({ request }) => {
  const page = async (q = "") => main(await (await request.get(`/us/turkish-series${q}`)).text());
  const series = await page();
  expect(series.match(/<h1[\s>]/g)?.length).toBe(1);
  expect(series).toContain(SERIES_EN);
  expect(series).not.toContain(BRIDGE_EN); // a movie
  expect(series).not.toContain(NAME); // not a Turkish original
  expect(series).toContain('"@type":"FAQPage"');
  expect(await page("?language=english-subtitles")).toContain(SERIES_EN);
  expect(await page("?language=spanish-subtitles")).toContain(SERIES_EN);
  expect(await page("?language=spanish-audio")).not.toContain(SERIES_EN); // Turkish + English audio only

  const movies = await page("?type=movies");
  expect(movies).toContain(BRIDGE_EN);
  expect(movies).not.toContain(SERIES_EN);
  expect(await page("?type=movies&language=spanish-audio")).toContain(BRIDGE_EN);
  expect(await page("?type=movies&language=spanish-subtitles")).not.toContain(BRIDGE_EN); // English subtitles only

  const tv = await (await request.get(`/us/tv/${await slugOf(SERIES_ID, "en", "tv")}`)).text();
  expect(tv).toMatch(/<a [^>]*href="\/us\/turkish-series">Turkish (<!-- -->)?series/);
  const movie = await (await request.get(`/us/movie/${await slugOf(BRIDGE_ID, "en")}`)).text();
  expect(movie).toContain('href="/us/turkish-series?type=movies"');

  const home = await (await request.get("/us")).text();
  expect(home).toContain(SERIES_EN);
  expect(home).toContain('href="/us/turkish-series"');
});

test("Free hub: free/ads offers only; type, service and Spanish-audio filters", async ({ request }) => {
  const page = async (q = "") => main(await (await request.get(`/us/free${q}`)).text());
  const all = await page();
  expect(all.match(/<h1[\s>]/g)?.length).toBe(1);
  expect(all).toContain('"@type":"FAQPage"');
  expect(all).toContain(NAME); // free with ads on Peacock
  expect(all).not.toContain(SERIES_EN); // Netflix subscription only
  expect(all).not.toContain(BRIDGE_EN);
  expect(all).toMatch(/href="\/us\/free\?service=peacock"/);
  expect(await page("?service=peacock")).toContain(NAME);
  expect(await page("?service=hulu")).not.toContain(NAME); // Hulu is a subscription offer
  expect(await page("?type=series")).not.toContain(NAME);
  // Spanish audio must be confirmed on the free offer itself: Peacock lists English only.
  expect(await page("?audio=spanish")).not.toContain(NAME);

  const home = await (await request.get("/us")).text();
  expect(home).toContain('href="/us/free"');
});

test("Ask sofo: one title's answer under service / free / language, list questions, noindex", async ({ request }) => {
  const ask = async (q: string) => {
    const html = await (await request.get(`/us/search?q=${encodeURIComponent(q)}`)).text();
    return { html, text: html.replace(/<!-- -->/g, "").replace(/&#x27;/g, "'") };
  };
  const yes = await ask(`Is ${NAME} on Hulu in Spanish?`);
  expect(yes.text).toContain(`Yes — ${NAME} is on Hulu in the United States, with Spanish audio.`);
  expect(yes.html).toContain('data-answer="yes"');
  expect(yes.html).toContain('<meta name="robots" content="noindex, follow"/>');
  expect(yes.html).toMatch(/Understood as/);
  expect(yes.text).toMatch(/<a[^>]+rel="noopener nofollow"[^>]*>Watch on Hulu/);

  // Free asked: Peacock (ads) has the title, but only Hulu confirms Spanish audio — never "not available".
  const free = await ask(`is ${NAME.toLowerCase()} free in spanish`);
  expect(free.text).toContain(`${NAME} is on Peacock in the United States, but Peacock doesn't confirm Spanish audio for it. Hulu does.`);
  expect(free.html).toContain('data-answer="no"');
  expect(free.text).toMatch(/>Watch on Peacock/);
  expect(free.text).toMatch(/>Watch on Hulu/);

  const netflix = await ask(`${NAME} on netflix`);
  expect(netflix.text).toContain(`We don't see ${NAME} on Netflix in the United States. It's on Peacock and Hulu.`);

  // A list question: filters only, a hub link with the same filters.
  const list = await ask("turkish series with english subtitles");
  expect(list.text).toContain(SERIES_EN);
  expect(main(list.text)).not.toContain(NAME);
  expect(list.html).toContain('href="/us/turkish-series?language=english-subtitles"');

  const empty = await ask("");
  expect(empty.html).toContain("Try asking");
  expect(empty.html).toContain('<meta name="robots" content="noindex, follow"/>');
  expect((await ask("qqzzxxw")).text).toContain("We don't have “qqzzxxw” on the US services we check");

  // Entry points: the /us hero form and the header link.
  const home = await (await request.get("/us")).text();
  expect(home).toMatch(/<form role="search"[^>]*action="\/us\/search"/);
  expect(home).toContain('href="/us/search"');
});

test("hreflang links the TR and US pages of the same title", async ({ request }) => {
  const en = await slugOf(BRIDGE_ID, "en");
  const tr = await slugOf(BRIDGE_ID, "tr");
  const usHtml = await (await request.get(`/us/movie/${en}`)).text();
  expect(usHtml).toMatch(new RegExp(`hrefLang="tr" href="[^"]*/tr/film/${tr}"`, "i"));
  expect(usHtml).toMatch(/Where to watch in (<!-- -->)?Türkiye/);
  const trHtml = await (await request.get(`/tr/film/${tr}`)).text();
  expect(trHtml).toMatch(new RegExp(`hrefLang="en-US" href="[^"]*/us/movie/${en}"`, "i"));

  // Each edition shows its own language's key art: the English poster in the US, the title's own in TR.
  expect(usHtml).toContain("p1022789.jpg");
  expect(trHtml).not.toContain("p1022789.jpg");
  expect(trHtml).toContain("p1011985.jpg");

  // MCP links the US page.
  const r = (await call(request, "where_to_watch", { title_id: titleId, country: "US" })).result.structuredContent as { title: { sofo_url?: string } };
  expect(r.title.sofo_url).toContain(`/us/movie/${await slugOf(TMDB_ID, "en")}`);
});

test("app API US title: the answer is about Spanish audio, never English; unchecked in the US → 404", async ({ request }) => {
  const app = async (type: "movie" | "tv", slug: string) => request.get(`/api/app/v1/title/${type}/${slug}?edition=us`);
  // Hulu lists Spanish audio; Peacock (cheaper, with ads) lists English only → the Spanish answer names Hulu.
  const streamer = await (await app("movie", await slugOf(TMDB_ID, "en"))).json();
  expect(streamer.answer.kind).toBe("yes_audio");
  expect(streamer.answer.best.service.slug).toBe("hulu");
  expect(streamer.answer.text).toBe(`${NAME} is on Hulu (subscription) in the United States with Spanish audio.`);
  // English + Turkish audio, Spanish subtitles: must not be sold as Spanish audio.
  const series = await (await app("tv", await slugOf(SERIES_ID, "en", "tv"))).json();
  expect(series.answer.kind).toBe("yes_subtitle");
  expect(series.answer.text).toContain("Spanish subtitles; Spanish audio is not confirmed by the service");
  // A demo title with no US offer and no US event: no answer at all.
  expect((await app("movie", "the-wild-robot")).status()).toBe(404);
});
