import { test, expect } from "@playwright/test";

// Read-only: also runs against a deployed site (PLAYWRIGHT_BASE_URL).
type Card = { id: number; type: "movie" | "tv"; slug: string; name: string; dub: boolean; services: { slug: string }[] };

test("app API home: edition info, hero with a legal CTA, CORS for any origin", async ({ request }) => {
  const res = await request.get("/api/app/v1/home?edition=tr&services=netflix");
  expect(res.status()).toBe(200);
  expect(res.headers()["access-control-allow-origin"]).toBe("*");
  const body = await res.json();
  expect(body.edition).toMatchObject({ code: "tr", country: "TR", lang: "tr", dubLabel: "türkçe dublaj" });
  expect(body.hero.length).toBeGreaterThan(0);
  for (const h of body.hero) if (h.best) expect(h.best.url).toMatch(/^https:\/\//);
  // "Tonight on your services" only holds titles on a named service.
  expect(body.yours.length).toBeGreaterThan(0);
  for (const c of body.yours as Card[]) expect(c.services.map((s) => s.slug)).toContain("netflix");
  // No services named → no personal row.
  const none = await (await request.get("/api/app/v1/home")).json();
  expect(none.yours).toEqual([]);
});

test("app API title: short answer, dated offers, unknown languages left out; unchecked → 404", async ({ request }) => {
  const home = await (await request.get("/api/app/v1/home?edition=tr")).json();
  const card = home.hero[0].card as Card;
  const res = await request.get(`/api/app/v1/title/${card.type}/${card.slug}?edition=tr`);
  expect(res.status()).toBe(200);
  const t = await res.json();
  expect(t.name).toBe(card.name);
  expect(t.answer.text).toContain(card.name);
  expect(t.offers.length).toBeGreaterThan(0);
  for (const o of t.offers) {
    expect(o.url).toMatch(/^https:\/\//);
    expect(o.url).not.toMatch(/torrent|izle|dizibox/i);
    expect(Number.isNaN(Date.parse(o.checkedAt))).toBe(false);
    for (const v of [...Object.values(o.audio), ...Object.values(o.subtitle)]) expect(v).not.toBe("confirmed_no");
    if (o.type === "subscription") expect(o.price).toBeNull();
  }
  expect(t.webUrl).toContain("utm_source=app");
  // The home hero's CTA and the title's short answer name the same cheapest service.
  if (home.hero[0].best && t.answer.best) expect(home.hero[0].best.service.slug).toBe(t.answer.best.service.slug);

  expect((await request.get("/api/app/v1/title/movie/no-such-title-anywhere?edition=tr")).status()).toBe(404);
  expect((await request.get("/api/app/v1/title/episode/x?edition=tr")).status()).toBe(404);
});

test("app API title seasons: oldest first, dub only from the season's own offers, movies have none", async ({ request }) => {
  const s = await (await request.get("/api/app/v1/search?edition=tr&q=arcane")).json();
  const arcane = (s.titles as Card[]).find((c) => c.name === "Arcane")!;
  const t = await (await request.get(`/api/app/v1/title/tv/${arcane.slug}?edition=tr`)).json();
  expect(t.seasons.length).toBeGreaterThan(0);
  expect(t.seasons.map((x: { number: number }) => x.number)).toEqual([...t.seasons.map((x: { number: number }) => x.number)].sort((a, b) => a - b));
  for (const season of t.seasons) {
    expect([null, "yes", "no", "unknown"]).toContain(season.dub);
    // A season "yes" needs a service that carries it.
    if (season.dub === "yes") expect(season.services.length).toBeGreaterThan(0);
    for (const ep of season.episodes) expect(ep.number).toBeGreaterThan(0);
  }
  const movie = ((await (await request.get("/api/app/v1/browse?edition=tr&type=movie")).json()).titles as Card[])[0];
  expect(movie).toBeTruthy();
  if (movie) expect((await (await request.get(`/api/app/v1/title/movie/${movie.slug}?edition=tr`)).json()).seasons).toEqual([]);
});

test("app API search, changes and bad input", async ({ request }) => {
  const s = await (await request.get("/api/app/v1/search?edition=tr&q=arcane")).json();
  expect(s.titles.map((c: Card) => c.name)).toContain("Arcane");
  expect((await (await request.get("/api/app/v1/search?edition=tr&q=")).json()).titles).toEqual([]);

  for (const kind of ["new", "leaving"]) {
    const r = await request.get(`/api/app/v1/changes?edition=tr&kind=${kind}`);
    expect(r.status()).toBe(200);
    const b = await r.json();
    for (const it of b.items) if (kind === "leaving") expect(Date.parse(it.leavingAt)).toBeGreaterThan(Date.now() - 86_400_000);
  }
  expect((await request.get("/api/app/v1/changes?kind=soon")).status()).toBe(400);
  expect((await request.get("/api/app/v1/home?edition=xx")).status()).toBe(400);

  const pre = await request.fetch("/api/app/v1/home", { method: "OPTIONS" });
  expect(pre.status()).toBe(204);
  expect(pre.headers()["access-control-allow-methods"]).toContain("GET");
});

test("app API list and browse: device ids in, cards and changes out; filters hold", async ({ request }) => {
  const home = await (await request.get("/api/app/v1/home?edition=tr")).json();
  const ids = (home.trending as Card[]).slice(0, 3).map((c) => c.id);
  const list = await (await request.get(`/api/app/v1/list?edition=tr&ids=${ids.join(",")},999999999,abc`)).json();
  expect(list.titles.map((c: Card) => c.id)).toEqual(ids);
  for (const ev of list.events) expect(ids).toContain(ev.titleId);
  expect((await (await request.get("/api/app/v1/list?edition=tr")).json()).titles).toEqual([]);
  expect((await request.get(`/api/app/v1/list?ids=${Array.from({ length: 101 }, (_, i) => i + 1).join(",")}`)).status()).toBe(400);

  const b = await (await request.get("/api/app/v1/browse?edition=tr&type=tv&dub=1")).json();
  expect(b.titles.length).toBeGreaterThan(0);
  for (const c of b.titles as Card[]) expect(c).toMatchObject({ type: "tv", dub: true });
  expect(b.services.length).toBeGreaterThan(0);
  const svc = b.services[0].slug as string;
  const bs = await (await request.get(`/api/app/v1/browse?edition=tr&service=${svc}`)).json();
  for (const c of bs.titles as Card[]) expect(c.services.map((s) => s.slug)).toContain(svc);
  expect((await request.get("/api/app/v1/browse?type=episode")).status()).toBe(400);
  expect((await request.get("/api/app/v1/browse?page=0")).status()).toBe(400);
});

test("app API ask: TR title answer, US question parser, empty and bad input", async ({ request }) => {
  const tr = await (await request.get(`/api/app/v1/ask?edition=tr&q=${encodeURIComponent("Arcane türkçe dublaj var mı?")}`)).json();
  expect(tr.mode).toBe("title");
  expect(tr.title.card.name).toBe("Arcane");
  expect(tr.title.sentence).toContain("Arcane");
  for (const o of tr.title.offers) expect(o.url).toMatch(/^https:\/\//);

  const us = await (await request.get(`/api/app/v1/ask?edition=us&q=${encodeURIComponent("comedies with spanish audio on netflix")}`)).json();
  expect(["list", "none", "title"]).toContain(us.mode);
  expect(us.understood).toEqual(expect.arrayContaining(["Comedy", "On Netflix", "Spanish audio"]));
  for (const c of us.cards) expect(c.services.map((s: { slug: string }) => s.slug)).toContain("netflix");

  expect((await (await request.get("/api/app/v1/ask?edition=us&q=")).json()).mode).toBe("empty");
  expect((await request.get("/api/app/v1/ask?edition=zz&q=x")).status()).toBe(400);
});

test("app link files: 404 until the store identities are set, else valid JSON for title pages only", async ({ request }) => {
  const ios = await request.get("/.well-known/apple-app-site-association");
  expect([200, 404]).toContain(ios.status());
  if (ios.status() === 200) {
    expect(ios.headers()["content-type"]).toContain("application/json");
    const body = await ios.json();
    expect(body.applinks.details[0].appIDs[0]).toMatch(/^[A-Z0-9]{10}\.tv\.sofo\.app$/);
  }
  const android = await request.get("/.well-known/assetlinks.json");
  expect([200, 404]).toContain(android.status());
  if (android.status() === 200) expect((await android.json())[0].target.package_name).toBe("tv.sofo.app");
  if (!process.env.PLAYWRIGHT_BASE_URL) {
    expect(ios.status()).toBe(404);
    expect(android.status()).toBe(404);
  }
});
