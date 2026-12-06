import { test, expect, type APIRequestContext } from "@playwright/test";
import { resolve } from "node:path";
import { openSqliteFile } from "../../lib/sqlite-file";
import { PD_US } from "../../lib/generated/pd-us";
import { FEATURE_MIN, withState } from "../../lib/pd/films";
import { usPdCutoffYear } from "../../lib/pd/us-rule";
import { TEST_INGEST_TOKEN } from "./test-environment";

// US public-domain section. Writes two fixture films through /api/ingest (English metadata only,
// as `ingest:push --source=pd` does) and removes them afterwards — local test server only.
test.skip(!!process.env.PLAYWRIGHT_BASE_URL, "writes fixtures through /api/ingest");
test.describe.configure({ mode: "serial" });

const dbPath = resolve(".cache/e2e/sofo.db");
const now = new Date();
const playable = PD_US.find((f) => withState(f, now).playable && (f.runtimeMin ?? 0) >= FEATURE_MIN);
const upcoming = PD_US.find((f) => withState(f, now).year === usPdCutoffYear(now) + 1);
const fixtures = [
  { film: playable, name: "Sofo Drill Classic", overview: "A public-domain drill film." },
  { film: upcoming, name: "Sofo Drill Upcoming", overview: "A film that enters the public domain next January." },
];

const meta = (tmdbId: number, name: string, overview: string, year: number) => ({
  tmdbId, type: "movie", originalTitle: name, originalLang: "en", year, runtimeMin: 70, tmdbScore: 7, popularity: 9999,
  posterPath: "/sample/p1011985.jpg", backdropPath: null, genres: ["Drama"], isAnimation: false, isKids: false, collection: null,
  localizations: [{ lang: "en", name, altNames: [], overview }], seasons: [], videos: [],
});

async function exec(text: string, ...params: unknown[]) {
  const file = openSqliteFile(dbPath);
  try {
    await file.db.prepare(text).bind(...params).run();
  } finally {
    file.close();
  }
}

async function sql<T>(text: string, ...params: unknown[]): Promise<T[]> {
  const file = openSqliteFile(dbPath);
  try {
    return (await file.db.prepare(text).bind(...params).all<T>()).results;
  } finally {
    file.close();
  }
}

const slugOf = async (tmdbId: number) =>
  (await sql<{ slug: string }>("SELECT l.slug FROM title_localization l JOIN title t ON t.id = l.title_id WHERE t.tmdb_id = ? AND t.type = 'movie' AND l.lang = 'en'", tmdbId))[0]?.slug;

async function ingest(request: APIRequestContext, items: unknown[]) {
  const res = await request.post("/api/ingest", { headers: { authorization: `Bearer ${TEST_INGEST_TOKEN}` }, data: { kind: "metadata", items } });
  expect(res.status(), await res.text()).toBe(200);
}

test.beforeAll(async ({ request }) => {
  expect(playable, "dataset has a playable feature film").toBeTruthy();
  expect(upcoming, "dataset has a film for next 1 January").toBeTruthy();
  await ingest(request, fixtures.map((f) => meta(f.film!.tmdbId, f.name, f.overview, Number(f.film!.published.slice(0, 4)))));
});

test.afterAll(async () => {
  for (const f of fixtures) if (f.film) await exec("DELETE FROM title WHERE tmdb_id = ? AND type = 'movie'", f.film.tmdbId);
});

test("hub lists free films and next January's class", async ({ request }) => {
  const res = await request.get("/us/public-domain");
  expect(res.status()).toBe(200);
  const html = await res.text();
  expect(html.match(/<h1[\s>]/g)?.length).toBe(1);
  expect(html).toContain('lang="en-US"');
  expect(html).toContain("Sofo Drill Classic");
  expect(html).toContain("Sofo Drill Upcoming");
  expect(html).toContain(`class of ${usPdCutoffYear(now) + 1}`);
  expect(html).toContain('"@type":"FAQPage"');
  expect(html).not.toMatch(/torrent|dizibox|\bizle\b/i);
});

test("playable film: short answer, archive player facade, WatchAction JSON-LD", async ({ request }) => {
  const slug = await slugOf(playable!.tmdbId);
  const res = await request.get(`/us/movie/${slug}`);
  expect(res.status()).toBe(200);
  const html = await res.text();
  expect(html.match(/<h1[\s>]/g)?.length).toBe(1);
  expect(html).toContain("Yes — free and legal in the United States.");
  expect(html).toContain("Play “Sofo Drill Classic” free");
  // Click-to-load: no archive iframe before the visitor asks for it.
  expect(html).not.toContain("archive.org/embed/");
  expect(html).toContain(`https://archive.org/details/${playable!.ia}`);
  expect(html).toMatch(/rel="noopener nofollow"/);
  expect(html).toContain('"isAccessibleForFree":true');
  expect(html).toContain('"@type":"WatchAction"');
  expect(html).toContain(`<link rel="canonical" href="`);
});

test("upcoming film: countdown, no player", async ({ request }) => {
  const slug = await slugOf(upcoming!.tmdbId);
  const html = await (await request.get(`/us/movie/${slug}`)).text();
  expect(html).toContain("Not yet.");
  expect(html).not.toContain("archive.org/details/");
  expect(html).not.toContain('"isAccessibleForFree":true');
});

test("unknown slug is 404, /us home links the hub, PD films stay out of the TR edition", async ({ request }) => {
  expect((await request.get("/us/movie/no-such-film-xyz")).status()).toBe(404);
  const us = await request.get("/us");
  expect(us.status()).toBe(200);
  const home = await us.text();
  expect(home).toContain('href="/us/public-domain"');
  expect(home).toContain("Sofo Drill Classic");
  const slug = await slugOf(playable!.tmdbId);
  expect((await request.get(`/tr/film/${slug}`)).status()).toBe(404);
});

const mcp = (request: APIRequestContext, name: string, args: Record<string, unknown>) =>
  request.post("/api/mcp", { data: { jsonrpc: "2.0", id: 1, method: "tools/call", params: { name, arguments: args } }, headers: { accept: "application/json, text/event-stream" } });
type Call = { result: { structuredContent: Record<string, unknown>; isError?: boolean; content: { text: string }[] } };

test("MCP country US: public-domain search, where_to_watch answer, new_and_leaving", async ({ request }) => {
  const search = (await (await mcp(request, "search_titles", { query: "sofo drill classic", country: "US" })).json()) as Call;
  const hits = search.result.structuredContent.results as { title_id: number; name: string; free_now: boolean; watch_url?: string; archive_url?: string }[];
  expect(hits[0]?.name).toBe("Sofo Drill Classic");
  expect(hits[0]?.free_now).toBe(true);
  expect(hits[0]?.archive_url).toBe(`https://archive.org/details/${playable!.ia}`);
  expect(hits[0]?.watch_url).toContain("utm_source=mcp");

  const watch = (await (await mcp(request, "where_to_watch", { title_id: hits[0]!.title_id, country: "US" })).json()) as Call;
  const data = watch.result.structuredContent as { answer: string; offers: { type: string; watch_url: string; checked_at: string }[] };
  expect(data.answer).toContain("is in the public domain in the United States");
  expect(data.offers[0]).toMatchObject({ type: "free", watch_url: `https://archive.org/details/${playable!.ia}` });

  const later = (await (await mcp(request, "where_to_watch", { query: "sofo drill upcoming", country: "US" })).json()) as Call;
  const upcomingData = later.result.structuredContent as { answer: string; offers: unknown[]; best_option: unknown };
  expect(upcomingData.answer).toContain("enters the public domain in the United States on");
  expect(upcomingData.offers).toEqual([]);
  expect(upcomingData.best_option).toBeNull();

  const news = (await (await mcp(request, "new_and_leaving", { country: "US" })).json()) as Call;
  const pd = news.result.structuredContent.public_domain as { next: { items: { name: string }[] } };
  expect(pd.next.items.map((i) => i.name)).toContain("Sofo Drill Upcoming");

  // Public-domain films never leave; "leaving" in the US lists streaming offers (none for these fixtures).
  const leaving = (await (await mcp(request, "new_and_leaving", { country: "US", kind: "leaving" })).json()) as Call;
  expect(leaving.result.isError).toBeFalsy();
  expect(leaving.result.structuredContent.public_domain).toBeUndefined();

  // An unknown title id is a tool error the model can act on.
  const missing = (await (await mcp(request, "where_to_watch", { title_id: 2 ** 31 - 2, country: "US" })).json()) as Call;
  expect(missing.result.isError).toBe(true);
  expect(missing.result.content[0]!.text).toContain('search_titles with country "US"');
});
