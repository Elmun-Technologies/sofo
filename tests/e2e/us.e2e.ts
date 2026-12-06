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
const DAY = 86_400_000;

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
  const ids = (await sql<{ id: number }>("SELECT id FROM title WHERE tmdb_id = ? AND type = 'movie'", TMDB_ID)).map((r) => r.id);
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
});

test.afterAll(cleanup);

test("search_titles US: streaming services and confirmed audio languages", async ({ request }) => {
  const r = await call(request, "search_titles", { query: "sofo drill streamer", country: "US" });
  const hit = (r.result.structuredContent.results as Record<string, unknown>[])[0]!;
  expect(hit).toMatchObject({ title_id: titleId, name: NAME, type: "movie", free_option: true });
  expect(hit.services).toEqual(expect.arrayContaining(["Hulu", "Peacock"]));
  expect(hit.audio_languages_confirmed).toEqual(["en", "es"]);
  expect(hit.sofo_url).toBeUndefined(); // no US title pages

  // The title never reaches the TR edition (English metadata only, no TR offers).
  const tr = await call(request, "search_titles", { query: "sofo drill streamer", country: "TR" });
  expect((tr.result.structuredContent.results as unknown[]).length).toBe(0);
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
