import { test, expect, type APIRequestContext } from "@playwright/test";

// Read-only: also runs against a deployed site (PLAYWRIGHT_BASE_URL).
const rpc = (request: APIRequestContext, method: string, params?: unknown, id: number | string = 1) =>
  request.post("/api/mcp", { data: { jsonrpc: "2.0", id, method, ...(params === undefined ? {} : { params }) }, headers: { accept: "application/json, text/event-stream" } });

type ToolCall = { result: { structuredContent: Record<string, unknown>; isError?: boolean; content: { text: string }[] } };

test("MCP handshake: initialize, initialized notification, tools/list", async ({ request }) => {
  const init = await rpc(request, "initialize", { protocolVersion: "2025-06-18", capabilities: {}, clientInfo: { name: "e2e", version: "1" } });
  expect(init.status()).toBe(200);
  const body = await init.json();
  expect(body.result.protocolVersion).toBe("2025-06-18");
  expect(body.result.serverInfo.name).toBe("sofo");
  expect(body.result.instructions).toContain("Only legal services");

  const note = await request.post("/api/mcp", { data: { jsonrpc: "2.0", method: "notifications/initialized" } });
  expect(note.status()).toBe(202);

  const list = await (await rpc(request, "tools/list", undefined, 2)).json();
  expect(list.result.tools.map((t: { name: string }) => t.name)).toEqual(["search_titles", "where_to_watch", "new_and_leaving"]);
  for (const t of list.result.tools) expect(t.annotations.readOnlyHint).toBe(true);
});

test("MCP search_titles → where_to_watch returns legal offers with checked_at and links", async ({ request, baseURL }) => {
  const search = (await (await rpc(request, "tools/call", { name: "search_titles", arguments: { query: "arcane", country: "TR" } })).json()) as ToolCall;
  const results = search.result.structuredContent.results as { title_id: number; name: string; sofo_url: string }[];
  expect(results.length).toBeGreaterThan(0);
  expect(results[0]!.sofo_url).toContain("utm_source=mcp");

  const watch = (await (await rpc(request, "tools/call", { name: "where_to_watch", arguments: { title_id: results[0]!.title_id } })).json()) as ToolCall;
  const data = watch.result.structuredContent as { found: boolean; answer: string; offers: { watch_url: string; checked_at: string; audio_languages_confirmed: string[] }[]; sample_data?: boolean };
  expect(data.found).toBe(true);
  expect(data.answer).toMatch(/Arcane/);
  expect(data.offers.length).toBeGreaterThan(0);
  for (const o of data.offers) {
    expect(o.watch_url).toMatch(/^https:\/\//);
    expect(o.watch_url).not.toMatch(/torrent|izle|dizibox/i);
    expect(Number.isNaN(Date.parse(o.checked_at))).toBe(false);
  }
  // Local fixture = sample data → assistants are told not to present it as real.
  if (!process.env.PLAYWRIGHT_BASE_URL && baseURL?.includes("127.0.0.1")) expect(data.sample_data).toBe(true);
});

test("MCP where_to_watch by query, new_and_leaving, and model-fixable argument errors", async ({ request }) => {
  const byQuery = (await (await rpc(request, "tools/call", { name: "where_to_watch", arguments: { query: "arcane türkçe dublaj", language: "tr" } })).json()) as ToolCall;
  expect(byQuery.result.structuredContent.found).toBe(true);

  const fresh = (await (await rpc(request, "tools/call", { name: "new_and_leaving", arguments: { kind: "leaving", limit: 5 } })).json()) as ToolCall;
  expect(Array.isArray(fresh.result.structuredContent.items)).toBe(true);

  const badCountry = (await (await rpc(request, "tools/call", { name: "search_titles", arguments: { query: "x", country: "ZZ" } })).json()) as ToolCall;
  expect(badCountry.result.isError).toBe(true);
  expect(badCountry.result.content[0]!.text).toContain("not covered");
});

test("MCP transport errors: GET 405, bad JSON, unknown method, unsupported protocol header", async ({ request }) => {
  expect((await request.get("/api/mcp")).status()).toBe(405);
  const broken = await request.post("/api/mcp", { data: Buffer.from("{broken"), headers: { "content-type": "application/json" } });
  expect(broken.status()).toBe(400);
  expect((await broken.json()).error.code).toBe(-32700);
  expect((await (await rpc(request, "resources/read")).json()).error.code).toBe(-32601);
  const old = await request.post("/api/mcp", { data: { jsonrpc: "2.0", id: 1, method: "ping" }, headers: { "mcp-protocol-version": "1999-01-01" } });
  expect(old.status()).toBe(400);
});
