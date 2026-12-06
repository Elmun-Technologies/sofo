import { test, expect, type APIRequestContext } from "@playwright/test";
import { resolve } from "node:path";
import { openSqliteFile } from "../../lib/sqlite-file";
import { TEST_SETUP_TOKEN, TEST_INGEST_TOKEN, TEST_ADMIN_USER, TEST_ADMIN_PASSWORD } from "./test-environment";

// Mutation/auth checks require the explicit, isolated local server fixtures, not a deployed site.
test.skip(!!process.env.PLAYWRIGHT_BASE_URL, "API mutation checks require the isolated local demo server");

const secured = [
  { path: "/api/setup", token: TEST_SETUP_TOKEN, data: { action: "migrate" } },
  { path: "/api/ingest", token: TEST_INGEST_TOKEN, data: { kind: "known", items: [] } },
  { path: "/api/revalidate", token: TEST_INGEST_TOKEN, data: {} },
];

for (const endpoint of secured) {
  for (const mode of ["missing", "wrong", "bare", "basic"] as const) {
    test(`${endpoint.path} rejects ${mode} authorization`, async ({ request }) => {
      const authorization = mode === "missing" ? undefined : mode === "wrong" ? "Bearer wrong-token" : mode === "bare" ? endpoint.token : `Basic ${endpoint.token}`;
      const response = await request.post(endpoint.path, { data: endpoint.data, headers: authorization ? { authorization } : {} });
      expect(response.status()).toBe(401);
    });
  }
  test(`${endpoint.path} accepts a valid case-insensitive Bearer scheme`, async ({ request }) => {
    const response = await request.post(endpoint.path, { data: endpoint.data, headers: { authorization: `bEaReR ${endpoint.token}` } });
    expect(response.status()).toBe(200);
  });
}

for (const body of ["null", "[]", "42", '"migrate"', "{broken", '{"action":42}', '{"action":"unknown"}']) {
  test(`setup rejects invalid body ${body}`, async ({ request }) => {
    const response = await request.post("/api/setup", {
      data: body, headers: { authorization: `Bearer ${TEST_SETUP_TOKEN}`, "content-type": "application/json" },
    });
    expect(response.status()).toBe(400);
  });
}

test("admin challenges anonymous requests and rejects a forged mode header", async ({ request }) => {
  const response = await request.get("/admin", { headers: { "x-sofo-admin-auth": "dev" } });
  expect(response.status()).toBe(401);
  expect(response.headers()["www-authenticate"]).toContain('charset="UTF-8"');
  expect(response.headers()["cache-control"]).toContain("no-store");
});

test("admin accepts UTF-8 credentials and preserves private/noindex responses", async ({ request }) => {
  const authorization = `Basic ${Buffer.from(`${TEST_ADMIN_USER}:${TEST_ADMIN_PASSWORD}`, "utf8").toString("base64")}`;
  for (const path of ["/admin", "/admin/qa", "/admin/lists"]) {
    const response = await request.get(path, { headers: { authorization } });
    expect(response.status(), path).toBe(200);
    expect(response.headers()["x-robots-tag"]).toContain("noindex");
    expect(response.headers()["cache-control"]).toContain("no-store");
  }
});

test("admin rejects incorrect passwords", async ({ request }) => {
  const authorization = `Basic ${Buffer.from(`${TEST_ADMIN_USER}:wrong`).toString("base64")}`;
  expect((await request.get("/admin/qa", { headers: { authorization } })).status()).toBe(401);
});

test("subscribe rejects missing, malformed and cross-site origins", async ({ request }) => {
  for (const origin of [undefined, "https://untrusted.example", "null", "not-a-url", "ftp://127.0.0.1:3100", "https://user@127.0.0.1:3100"]) {
    const response = await request.post("/api/subscribe", { data: {}, headers: origin ? { origin } : {} });
    expect(response.status(), origin ?? "no-origin").toBe(403);
    expect(response.headers()["cache-control"]).toBe("no-store");
  }
});

test("subscribe accepts the same-origin happy path and stores the user (cleaned up after)", async ({ request, baseURL }) => {
  const email = `qa-subscribe-marker-${Date.now()}@example.test`;
  const response = await request.post("/api/subscribe", {
    headers: { origin: baseURL!, "x-forwarded-for": "192.0.2.55" },
    data: { contact: email, edition: "tr", alerts: [] },
  });
  expect(response.status()).toBe(200);
  const body = (await response.json()) as { ok?: boolean; status?: string };
  expect(body).toMatchObject({ ok: true, status: "pending_email_confirmation" });
  const file = openSqliteFile(dbPath);
  try {
    const users = (await file.db.prepare("SELECT id FROM app_user WHERE email = ?").bind(email).all<{ id: string }>()).results;
    expect(users).toHaveLength(1);
    // Remove the marker user (alerts cascade) so other tests' row counts stay stable.
    await file.db.prepare("DELETE FROM app_user WHERE email = ?").bind(email).run();
    const remaining = (await file.db.prepare("SELECT count(*) AS n FROM app_user WHERE email = ?").bind(email).first<{ n: number }>())!;
    expect(remaining.n).toBe(0);
  } finally {
    file.close();
  }
});

test("setup migrate is idempotent on an already-migrated database", async ({ request }) => {
  const response = await request.post("/api/setup", { headers: { authorization: `Bearer ${TEST_SETUP_TOKEN}` }, data: { action: "migrate" } });
  expect(response.status()).toBe(200);
  expect(await response.json()).toEqual({ migrated: [] });
});

test("token-authed API routes never advertise CORS (browser scripts cannot read them cross-site)", async ({ request }) => {
  const response = await request.post("/api/setup", { data: { action: "migrate" }, headers: { authorization: `Bearer ${TEST_SETUP_TOKEN}` } });
  expect(response.status()).toBe(200);
  expect(response.headers()["access-control-allow-origin"]).toBeUndefined();
});

test("subscribe rejects invalid JSON, content types and overflowing title ids", async ({ request, baseURL }) => {
  // Unique test IP avoids sharing the process-local anti-flood counter with other cases.
  const headers = { origin: baseURL!, "x-forwarded-for": "192.0.2.10" };
  const malformed = await request.post("/api/subscribe", { data: "{broken", headers: { ...headers, "content-type": "application/json" } });
  expect(malformed.status()).toBe(400);
  const plain = await request.post("/api/subscribe", { data: "{}", headers: { ...headers, "content-type": "text/plain" } });
  expect(plain.status()).toBe(415);
  for (const titleId of [1e30, 2147483648]) {
    const response = await request.post("/api/subscribe", { headers, data: { contact: "qa@example.test", edition: "tr", alerts: [{ titleId, kinds: ["leaving"] }] } });
    expect(response.status()).toBe(400);
  }
});

test("production Telegram subscription fails closed without creating a user when no signing secret exists", async ({ request, baseURL }) => {
  const file = openSqliteFile(resolve(".cache/e2e/sofo.db"));
  try {
    const before = await file.db.prepare("SELECT count(*) AS n FROM app_user WHERE email NOT LIKE 'qa-subscribe-marker-%'").first();
    const response = await request.post("/api/subscribe", {
      headers: { origin: baseURL!, "x-forwarded-for": "192.0.2.11" },
      data: { contact: "@sofo_qa", edition: "tr", alerts: [] },
    });
    expect(response.status()).toBe(503);
    expect(await file.db.prepare("SELECT count(*) AS n FROM app_user WHERE email NOT LIKE 'qa-subscribe-marker-%'").first()).toEqual(before);
  } finally {
    file.close();
  }
});

for (const path of ["/api/setup", "/api/ingest"]) {
  test(`${path} requires JSON even with valid authorization`, async ({ request }) => {
    const token = path.endsWith("setup") ? TEST_SETUP_TOKEN : TEST_INGEST_TOKEN;
    const response = await request.post(path, { data: "{}", headers: { authorization: `Bearer ${token}`, "content-type": "text/plain" } });
    expect(response.status()).toBe(415);
  });
}

test("setup and subscription bodies enforce byte limits", async ({ request, baseURL }) => {
  const setup = await request.post("/api/setup", {
    headers: { authorization: `Bearer ${TEST_SETUP_TOKEN}` }, data: { action: "migrate", padding: "a".repeat(4096) },
  });
  expect(setup.status()).toBe(413);
  const subscribe = await request.post("/api/subscribe", {
    headers: { origin: baseURL!, "x-forwarded-for": "192.0.2.12", "content-type": "application/json" },
    data: JSON.stringify({ padding: "🔐".repeat(5000) }),
  });
  expect(subscribe.status()).toBe(413);
});

test("subscribe rate limiter rejects an eleventh attempt in the same window", async ({ request, baseURL }) => {
  for (let i = 0; i < 11; i++) {
    const response = await request.post("/api/subscribe", {
      headers: { origin: baseURL!, "x-forwarded-for": "192.0.2.13" }, data: {},
    });
    expect(response.status()).toBe(i < 10 ? 400 : 429);
  }
});

// Real Server Action protocol checks: SSR HTML carries the progressively-enhanced action envelope,
// so a plain multipart POST can exercise the actions exactly like a no-JS browser does.
const dbPath = resolve(".cache/e2e/sofo.db");
const adminAuthorization = () => `Basic ${Buffer.from(`${TEST_ADMIN_USER}:${TEST_ADMIN_PASSWORD}`, "utf8").toString("base64")}`;

function unescapeHtml(value: string) {
  return value.replace(/&quot;/g, '"').replace(/&#x27;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
}

/** Hidden $-prefixed envelope inputs of the ONE rendered form that owns `containsField`. */
async function actionEnvelope(request: APIRequestContext, path: string, containsField: string, authorization?: string) {
  const response = await request.get(path, authorization ? { headers: { authorization } } : {});
  const html = await response.text();
  const form = (html.match(/<form[\s\S]*?<\/form>/g) ?? []).find((candidate) => candidate.includes(`name="${containsField}"`));
  expect(form, `rendered form containing ${containsField}`).toBeTruthy();
  const fields: Record<string, string> = {};
  for (const match of form!.matchAll(/<input type="hidden" name="(\$[^"]+)"(?: value="([^"]*)")?\/?>/g)) {
    const [name, rawValue] = match.slice(1) as [string, string | undefined];
    fields[name] = unescapeHtml(rawValue ?? "");
  }
  expect(Object.keys(fields).length, "action envelope present in SSR HTML").toBeGreaterThan(0);
  return fields;
}

async function query<T>(sql: string, ...params: unknown[]): Promise<T[]> {
  const file = openSqliteFile(dbPath);
  try {
    return (await file.db.prepare(sql).bind(...params).all<T>()).results;
  } finally {
    file.close();
  }
}

async function run(sql: string, ...params: unknown[]) {
  const file = openSqliteFile(dbPath);
  try {
    await file.db.prepare(sql).bind(...params).run();
  } finally {
    file.close();
  }
}

async function insertReport(note: string) {
  const file = openSqliteFile(dbPath);
  try {
    const result = (await file.db.prepare("INSERT INTO error_report (title_id, kind, note, status, created_at) VALUES (29, 'other', ?, 'open', datetime('now'))").bind(note).run()) as unknown as { lastInsertRowid: number | bigint };
    return Number(result.lastInsertRowid);
  } finally {
    file.close();
  }
}

test.describe("server action protocol", () => {
  // The admin panel counters are per instance: tests that trigger origin rejections must not run
  // concurrently with the counter assertion, or the "+2" delta picks up a neighbour's rejection.
  test.describe.configure({ mode: "serial" });
  test("report action accepts a real no-JS form POST and stores the row", async ({ request, baseURL }) => {
    const envelope = await actionEnvelope(request, "/tr/film/vahsi-robot", "titleId");
    const note = `protokol-happy-${Date.now()}-${process.pid}`;
    const response = await request.post("/tr/film/vahsi-robot", {
      headers: { origin: baseURL! },
      multipart: { ...envelope, titleId: "29", kind: "other", note },
    });
    expect(response.status(), await response.text()).toBe(200);
    expect(await query<{ title_id: number; status: string }>("SELECT title_id, status FROM error_report WHERE note = ?", note)).toEqual([{ title_id: 29, status: "open" }]);
  });
  test("report action rejects a missing Origin before writing (regression: it used to store the row)", async ({ request }) => {
    const envelope = await actionEnvelope(request, "/tr/film/vahsi-robot", "titleId");
    const response = await request.post("/tr/film/vahsi-robot", {
      multipart: { ...envelope, titleId: "29", kind: "other", note: "origin-yoq-marker" },
    });
    expect([200, 400, 500]).toContain(response.status());
    expect(await query("SELECT id FROM error_report WHERE note = 'origin-yoq-marker'")).toEqual([]);
  });
  test("cross-site origins cannot invoke the report action", async ({ request }) => {
    const envelope = await actionEnvelope(request, "/tr/film/vahsi-robot", "titleId");
    const response = await request.post("/tr/film/vahsi-robot", {
      headers: { origin: "https://attacker.example" },
      multipart: { ...envelope, titleId: "29", kind: "other", note: "cross-origin-marker" },
    });
    expect(response.status()).toBeGreaterThanOrEqual(400);
    expect(await query("SELECT id FROM error_report WHERE note = 'cross-origin-marker'")).toEqual([]);
  });
  test("report action rejects malformed origins and overflowing title ids without writing", async ({ request, baseURL }) => {
    const envelope = await actionEnvelope(request, "/tr/film/vahsi-robot", "titleId");
    for (const [marker, extra] of [
      ["origin-buzilgan-marker", { headers: { origin: "null" }, multipart: { titleId: "29" } }],
      ["overflow-marker", { headers: { origin: baseURL! }, multipart: { titleId: "2147483648" } }],
    ] as const) {
      await request.post("/tr/film/vahsi-robot", { ...extra, multipart: { ...envelope, ...extra.multipart, kind: "other", note: marker } });
      expect(await query("SELECT id FROM error_report WHERE note = ?", marker)).toEqual([]);
    }
  });
  test("ingest roundtrip: metadata creates, known sees it, availability diffs idempotently", async ({ request }) => {
    const authorization = { authorization: `Bearer ${TEST_INGEST_TOKEN}` };
    const meta = {
      tmdbId: 9999123, type: "movie", originalTitle: "Ingest Roundtrip Drill", originalLang: "en",
      year: 2026, runtimeMin: 100, tmdbScore: 7.1, popularity: 50.5, posterPath: null, backdropPath: null,
      genres: ["Drama"], isAnimation: false, isKids: false, collection: null,
      localizations: [{ lang: "tr", name: "Ingest Roundtrip Drill", altNames: [], overview: null }],
      seasons: [], videos: [],
    };
    const key = { tmdbId: meta.tmdbId, type: meta.type };
    const snapshot = {
      tmdbId: meta.tmdbId, type: meta.type, countryCode: "TR",
      offers: [{
        countryCode: "TR", serviceSlug: "netflix", type: "subscription", url: "https://example.com/roundtrip", quality: "hd",
        price: null, currency: null, leavingAt: null, availableSince: new Date().toISOString(),
        audio: [{ lang: "tr", status: "confirmed_yes" }], subtitle: [],
      }],
    };
    try {
      const before = await request.post("/api/ingest", { headers: authorization, data: { kind: "known", items: [key] } });
      expect((await before.json() as { known: unknown[] }).known).toEqual([]);

      const created = await request.post("/api/ingest", { headers: authorization, data: { kind: "metadata", items: [meta] } });
      expect(created.status(), await created.text()).toBe(200);
      expect(await created.json()).toMatchObject({ created: 1, updated: 0, errors: [] });

      const after = await request.post("/api/ingest", { headers: authorization, data: { kind: "known", items: [key] } });
      expect((await after.json() as { known: unknown[] }).known).toEqual([key]);

      const updated = await request.post("/api/ingest", { headers: authorization, data: { kind: "metadata", items: [meta] } });
      expect(await updated.json()).toMatchObject({ created: 0, updated: 1, errors: [] });

      const av = await request.post("/api/ingest", { headers: authorization, data: { kind: "availability", items: [snapshot] } });
      expect(av.status(), await av.text()).toBe(200);
      expect(await av.json()).toMatchObject({ created: 1, updated: 0, deactivated: 0, events: 1, skipped: 0, errors: [] });

      const avAgain = await request.post("/api/ingest", { headers: authorization, data: { kind: "availability", items: [snapshot] } });
      expect(await avAgain.json()).toMatchObject({ created: 0, updated: 0, deactivated: 0, events: 0, unchanged: 1, errors: [] });

      const events = await query<{ n: number }>("SELECT count(*) AS n FROM availability_event WHERE title_id = (SELECT id FROM title WHERE tmdb_id = ? AND type = 'movie')", meta.tmdbId);
      expect(events, "one added event, no duplicates").toEqual([{ n: 1 }]);
    } finally {
      await run("DELETE FROM availability_event WHERE title_id = (SELECT id FROM title WHERE tmdb_id = ? AND type = 'movie')", meta.tmdbId);
      await run("DELETE FROM offer WHERE title_id = (SELECT id FROM title WHERE tmdb_id = ? AND type = 'movie')", meta.tmdbId);
      await run("DELETE FROM title WHERE tmdb_id = ? AND type = 'movie'", meta.tmdbId);
    }
  });

  test("admin qa status filter tabs narrow the queue to a single status", async ({ request }) => {
    const openNote = `filter-open-${Date.now()}`;
    const fixedNote = `filter-fixed-${Date.now()}`;
    const openId = await insertReport(openNote);
    const fixedId = await insertReport(fixedNote);
    await run("UPDATE error_report SET status = 'fixed', resolved_at = datetime('now') WHERE id = ?", fixedId);
    try {
      const authorization = adminAuthorization();
      const all = await request.get("/admin/qa", { headers: { authorization } });
      expect(all.status()).toBe(200);
      const allHtml = await all.text();
      expect(allHtml).toContain('aria-current="page"'); // the active tab is announced
      expect(allHtml).toContain("/admin/qa?edition=tr&amp;status=rejected"); // every tab reachable without JS
      const fixed = await request.get("/admin/qa?status=fixed", { headers: { authorization } });
      expect(fixed.status()).toBe(200);
      const fixedHtml = await fixed.text();
      expect(fixedHtml).toContain(fixedNote);
      expect(fixedHtml, "open rows must not leak into the fixed view").not.toContain(openNote);
      const open = await request.get("/admin/qa?status=open", { headers: { authorization } });
      expect((await open.text())).toContain(openNote);
    } finally {
      await run("DELETE FROM error_report WHERE id IN (?, ?)", openId, fixedId);
    }
  });

  test("admin queue renders report notes as text, never as HTML (stored XSS)", async ({ request, baseURL }) => {
    const note = `<img src=x onerror=alert(1)> <script>alert(1)</script> "onclick=alert(2)`;
    const envelope = await actionEnvelope(request, "/tr/film/vahsi-robot", "titleId");
    const response = await request.post("/tr/film/vahsi-robot", {
      headers: { origin: baseURL! },
      multipart: { ...envelope, titleId: "29", kind: "other", note },
    });
    expect(response.status()).toBe(200);
    const page = await request.get("/admin/qa", { headers: { authorization: adminAuthorization() } });
    expect(page.status()).toBe(200);
    const html = await page.text();
    expect(html).not.toContain("<img src=x");
    expect(html).not.toContain("<script>alert(");
    expect(html).toContain("&lt;img src=x");
    await run("DELETE FROM error_report WHERE note = ?", note);
    expect(await query("SELECT id FROM error_report WHERE note = ?", note)).toEqual([]);
  });
  test("setReportStatus applies valid admin requests through the real protocol", async ({ request, baseURL }) => {
    const note = `status-happy-${Date.now()}-${process.pid}`;
    const rowId = await insertReport(note);
    const envelope = await actionEnvelope(request, "/admin/qa", "id", adminAuthorization());
    const response = await request.post("/admin/qa", {
      headers: { origin: baseURL!, authorization: adminAuthorization() },
      multipart: { ...envelope, id: String(rowId), status: "fixed" },
    });
    expect(response.status(), await response.text()).toBe(200);
    expect(await query<{ status: string; resolved_at: string | null }>("SELECT status, resolved_at FROM error_report WHERE id = ?", rowId)).toEqual([{ status: "fixed", resolved_at: expect.any(String) }]);
  });
  test("admin qa reflects this instance's rejection counters", async ({ request }) => {
    // Cross-origin POSTs are aborted by Next before our guard runs, so drive the no-origin vector:
    // it reaches the action and must grow the panel's origin counter by exactly two.
    const envelope = await actionEnvelope(request, "/tr/film/vahsi-robot", "titleId");
    const originCount = (html: string) => Number(/Bad\/missing origin \(CSRF guard\)<\/dt><dd[^>]*>(\d+)<\/dd>/.exec(html)?.[1] ?? -1);
    const before = originCount(await (await request.get("/admin/qa", { headers: { authorization: adminAuthorization() } })).text());
    expect(before).toBeGreaterThanOrEqual(0);
    for (const note of [`stat-marker-${Date.now()}-a`, `stat-marker-${Date.now()}-b`]) {
      const response = await request.post("/tr/film/vahsi-robot", {
        multipart: { ...envelope, titleId: "29", kind: "other", note },
      });
      expect(response.status()).toBe(200);
      expect(await query("SELECT id FROM error_report WHERE note = ?", note)).toEqual([]);
    }
    const html = await (await request.get("/admin/qa", { headers: { authorization: adminAuthorization() } })).text();
    expect(html).toContain("Rejected requests — this instance");
    expect(originCount(html), "origin rejection counter on the panel").toBe(before + 2);
    for (const label of ["Throttled (10/min per client)", "Invalid input/IDs", "Failed auth"]) expect(html, label).toContain(label);
    expect(html).toContain("never persisted");
  });
  test("setReportStatus rejects wrong credentials, missing origins and overflow ids", async ({ request, baseURL }) => {
    const envelope = await actionEnvelope(request, "/admin/qa", "id", adminAuthorization());
    for (const [label, headers] of [
      ["wrong-password", { authorization: `Basic ${Buffer.from(`${TEST_ADMIN_USER}:wrong`, "utf8").toString("base64")}` }],
      ["origin-yoq", {}],
    ] as const) {
      const rowId = await insertReport(`${label}-marker-${Date.now()}`);
      await request.post("/admin/qa", { headers: { origin: baseURL!, ...headers }, multipart: { ...envelope, id: String(rowId), status: "fixed" } });
      expect(await query<{ status: string }>("SELECT status FROM error_report WHERE id = ?", rowId), label).toEqual([{ status: "open" }]);
    }
    const overflowRowId = await insertReport(`overflow-marker-${Date.now()}`);
    await request.post("/admin/qa", {
      headers: { origin: baseURL!, authorization: adminAuthorization() },
      multipart: { ...envelope, id: "2147483648", status: "fixed" },
    });
    expect(await query<{ status: string }>("SELECT status FROM error_report WHERE id = ?", overflowRowId)).toEqual([{ status: "open" }]);
    expect(await query("SELECT id FROM error_report WHERE id = 2147483648")).toEqual([]);
  });
});

test.describe("request-title action protocol", () => {
  // The request form renders on search-result pages (and NoResults), not on the empty search landing.
  async function requestEnvelope(request: APIRequestContext) {
    return await actionEnvelope(request, "/tr/ara?q=arcane", "title");
  }
  async function searchStatRow(queryText: string) {
    return await query<{ query: string; count: number; zero_results: number }>("SELECT query, count, zero_results FROM search_stat WHERE query = ? AND country_code = 'TR'", queryText);
  }

  test("request-title accepts a real no-JS form POST and records the aggregate", async ({ request, baseURL }) => {
    const envelope = await requestEnvelope(request);
    // Avoid the Turkish İ/I subtlety here (unit tests cover it): "ROBOT" has no i/I pair,
    // so the stored form is identical under plain and Turkish lowercasing.
    const sent = `Deneme Robot ${Date.now()}`;
    const stored = sent.toLocaleLowerCase("tr");
    const response = await request.post("/tr/ara", {
      headers: { origin: baseURL! },
      multipart: { ...envelope, lang: "tr", title: `  ${sent.toUpperCase()}  ` },
    });
    expect(response.status(), await response.text()).toBe(200);
    expect(await searchStatRow(stored)).toEqual([{ query: stored, count: 1, zero_results: 1 }]);
  });
  test("request-title rejects missing/malformed/cross-site origins and oversized titles without recording", async ({ request, baseURL }) => {
    const envelope = await requestEnvelope(request);
    for (const [marker, extra] of [
      ["origin-yoq-soruv", { multipart: { title: "origin-yoq-soruv" } }],
      ["buzilgan-origin-soruv", { headers: { origin: "null" }, multipart: { title: "buzilgan-origin-soruv" } }],
      ["boshqa-sayt-soruvi", { headers: { origin: "https://attacker.example" }, multipart: { title: "boshqa-sayt-soruvi" } }],
      ["ortiqcha-uzun-soruv", { headers: { origin: baseURL! }, multipart: { title: "x".repeat(101) } }],
    ] as const) {
      await request.post("/tr/ara", { ...extra, multipart: { ...envelope, lang: "tr", ...extra.multipart } });
      if (marker === "ortiqcha-uzun-soruv") continue;
      expect(await searchStatRow(marker), marker).toEqual([]);
    }
    // A >100-char title never reaches the aggregate even though normalizeQuery would truncate to 100.
    expect(await searchStatRow("x".repeat(100)), "ortiqcha-uzun-soruv").toEqual([]);
  });
  test("honeypot submissions pretend success without recording", async ({ request, baseURL }) => {
    const envelope = await requestEnvelope(request);
    const title = `bot soruvi ${Date.now()}`;
    const response = await request.post("/tr/ara", {
      headers: { origin: baseURL! },
      multipart: { ...envelope, lang: "tr", title, website: "https://spam.example" },
    });
    expect(response.status()).toBe(200);
    expect(await searchStatRow(title)).toEqual([]);
  });
  test("request-title rate-limits the eleventh attempt in a minute per client", async ({ request }) => {
    const envelope = await requestEnvelope(request);
    const headers = { origin: "http://127.0.0.1:3100", "x-forwarded-for": `192.0.2.${77 + (Date.now() % 100)}` };
    const prefix = `limit-sinov-${Date.now()}`;
    for (let i = 0; i < 11; i++) {
      const response = await request.post("/tr/ara", { headers, multipart: { ...envelope, lang: "tr", title: `${prefix} ${i}` } });
      expect(response.status()).toBe(200);
    }
    // Each title normalizes to a distinct row; exactly the first ten requests were recorded.
    const rows = await query<{ query: string; count: number }>("SELECT query, count FROM search_stat WHERE query LIKE ?", `${prefix}%`);
    expect(rows).toHaveLength(10);
    expect(rows.every((row) => row.count === 1)).toBe(true);
  });
});
