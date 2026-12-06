/**
 * HTTP smoke test (no browser): run against any deployment —
 *   pnpm smoke -- --base=http://localhost:3000 --demo (local sample database)
 *   pnpm smoke -- --base=https://sofo.tv              (production, also from the Coolify terminal)
 * Checks the pages, SEO tags, structured data and outbound links the PRD acceptance criteria rely on.
 * Exit code 1 on any failure.
 */
const args = process.argv.slice(2);
const base = (args.find((a) => a.startsWith("--base="))?.slice(7) ?? process.env.SMOKE_BASE ?? "http://localhost:3000").replace(/\/+$/, "");
const edition = args.find((a) => a.startsWith("--edition="))?.slice(10) ?? "tr";
// Explicit opt-in: production checks must still catch accidentally deployed demo/noindex settings.
const demo = args.includes("--demo");

type Check = { name: string; ok: boolean; detail?: string };
const results: Check[] = [];
const check = (name: string, ok: boolean, detail?: string) => results.push({ name, ok, detail });

async function get(path: string): Promise<{ status: number; body: string; url: string; headers: Headers }> {
  const res = await fetch(base + path, { redirect: "follow", headers: { "user-agent": "sofo-smoke/1.0" } });
  return { status: res.status, body: await res.text(), url: res.url, headers: res.headers };
}

const attr = (tag: string, name: string) => new RegExp(`${name}="([^"]*)"`, "i").exec(tag)?.[1] ?? null;

async function main() {
  // 1. Core pages render.
  const pages = [`/`, `/${edition}`, `/${edition}/filmler`, `/${edition}/diziler`, `/${edition}/turkce-dublaj`, `/${edition}/yeni-ve-ayrilanlar`, `/${edition}/netflix`, `/${edition}/crunchyroll`, `/${edition}/ara?q=dune`, `/robots.txt`, `/sitemap.xml`];
  for (const p of pages) {
    const r = await get(p);
    check(`GET ${p} → 200`, r.status === 200, `status ${r.status}`);
    if (demo && !/\.(txt|xml)$/.test(p)) check(`${p} demo is noindex`, /<meta name="robots" content="[^"]*noindex/.test(r.body));
  }

  // 2. Unknown URL → real 404.
  const missing = await get(`/${edition}/smoke-test-missing-page-${Date.now()}`);
  check("unknown URL → 404", missing.status === 404, `status ${missing.status}`);

  // Malformed pagination must never reach Prisma as an infinite or overflowing offset.
  for (const page of ["Infinity", "1e30"]) {
    const r = await get(`/${edition}/filmler?page=${page}`);
    check(`invalid page=${page} safely renders the first page`, r.status === 200, `status ${r.status}`);
  }

  // 3. Demo data must stay out of the index; live deployments must advertise the sitemap.
  const robots = await get("/robots.txt");
  if (demo) {
    check("demo robots.txt disallows the whole site", /^Disallow:\s*\/\s*$/im.test(robots.body));
  } else {
    check("robots.txt lists the sitemap", /sitemap:\s*\S+\/sitemap\.xml/i.test(robots.body));
    check("live robots.txt does not disallow the whole site", !/^Disallow:\s*\/\s*$/im.test(robots.body));
  }

  // 3a. Security headers (next.config.ts → lib/http/security-headers.ts) on HTML and on a static route.
  for (const p of [`/${edition}`, `/robots.txt`]) {
    const h = (await get(p)).headers;
    check(`${p}: X-Content-Type-Options nosniff`, h.get("x-content-type-options") === "nosniff");
    check(`${p}: CSP frame-ancestors`, /frame-ancestors 'self'/.test(h.get("content-security-policy") ?? ""), h.get("content-security-policy") ?? "missing");
    check(`${p}: Strict-Transport-Security`, /max-age=\d+/.test(h.get("strict-transport-security") ?? ""));
    check(`${p}: Referrer-Policy`, h.get("referrer-policy") === "strict-origin-when-cross-origin");
    check(`${p}: no X-Powered-By`, !h.has("x-powered-by"));
  }
  const font = await get("/fonts/Manrope-OFL.txt");
  if (font.status === 200) check("/fonts/* long Cache-Control", /max-age=2592000/.test(font.headers.get("cache-control") ?? ""), font.headers.get("cache-control") ?? "missing");

  // 3b. Default social-card coverage (23-bosqich: layout default OG). Every page — title or not —
  // must carry og:* / twitter tags; the og:image target must actually resolve on this deployment.
  check("/og-default.png → 200", (await get("/og-default.png")).status === 200);
  for (const p of [`/${edition}`, `/${edition}/filmler`]) {
    const r = await get(p);
    const ogImage = /<meta property="og:image" content="([^"]*)"/.exec(r.body)?.[1];
    check(`${p} has og:image (layout default)`, !!ogImage, "missing");
    check(`${p} og:image → 200`, ogImage ? (await get(new URL(ogImage).pathname)).status === 200 : false, ogImage ?? "missing");
    check(`${p} has twitter:card`, /<meta name="twitter:card" content="[^"]+"/.test(r.body));
  }

  // 3c. AI surfaces: /llms.txt and the MCP endpoint (read-only, no auth).
  const llms = await get("/llms.txt");
  check("/llms.txt → 200 and names the MCP endpoint", llms.status === 200 && /\/api\/mcp/.test(llms.body), `status ${llms.status}`);
  const mcp = await fetch(base + "/api/mcp", {
    method: "POST",
    headers: { "content-type": "application/json", accept: "application/json, text/event-stream", "user-agent": "sofo-smoke/1.0" },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/list" }),
  });
  const tools = mcp.ok ? (((await mcp.json()) as { result?: { tools?: { name: string }[] } }).result?.tools ?? []).map((t) => t.name) : [];
  check("MCP tools/list offers where_to_watch", tools.includes("where_to_watch"), `status ${mcp.status}`);
  // US answers come from the data-only US region + public domain; the call must not be a tool error.
  const usCall = await fetch(base + "/api/mcp", {
    method: "POST",
    headers: { "content-type": "application/json", accept: "application/json, text/event-stream", "user-agent": "sofo-smoke/1.0" },
    body: JSON.stringify({ jsonrpc: "2.0", id: 2, method: "tools/call", params: { name: "new_and_leaving", arguments: { country: "US" } } }),
  });
  const usResult = usCall.ok ? ((await usCall.json()) as { result?: { isError?: boolean; structuredContent?: { country?: string } } }).result : undefined;
  check("MCP new_and_leaving country US answers", !!usResult && !usResult.isError && usResult.structuredContent?.country === "US", `status ${usCall.status}`);

  // 3d. US public-domain section (/us/public-domain): renders, en-US, no pirate links; demo stays noindex.
  const pd = await get("/us/public-domain");
  check("/us/public-domain → 200", pd.status === 200, `status ${pd.status}`);
  check("/us/public-domain has one <h1> and lang=en-US", (pd.body.match(/<h1[\s>]/g) ?? []).length === 1 && /<html[^>]*lang="en-US"/.test(pd.body));
  check("/us/public-domain has no pirate links", !/torrent|dizibox|hdfilmcehennemi/i.test(pd.body));
  if (demo) check("/us/public-domain demo is noindex", /<meta name="robots" content="[^"]*noindex/.test(pd.body));
  const pdFilm = /href="(\/us\/movie\/[a-z0-9-]+)"/.exec(pd.body)?.[1];
  if (pdFilm) {
    const r = await get(pdFilm);
    check(`${pdFilm} → 200 with one <h1>`, r.status === 200 && (r.body.match(/<h1[\s>]/g) ?? []).length === 1, `status ${r.status}`);
    check(`${pdFilm} has Movie JSON-LD`, /"@type":"Movie"/.test(r.body));
  }

  // 3e. US edition v0: /us home and the Spanish-audio hub render (en-US, one H1, no pirate links);
  // a US streaming title page, when the hub lists one, has one H1, JSON-LD and safe outbound links.
  for (const path of ["/us", "/us/free", "/us/turkish-series", "/us/spanish-audio"]) {
    const r = await get(path);
    check(`${path} → 200, one <h1>, lang=en-US`, r.status === 200 && (r.body.match(/<h1[\s>]/g) ?? []).length === 1 && /<html[^>]*lang="en-US"/.test(r.body), `status ${r.status}`);
    check(`${path} has no pirate links`, !/torrent|dizibox|hdfilmcehennemi/i.test(r.body));
    if (demo) check(`${path} demo is noindex`, /<meta name="robots" content="[^"]*noindex/.test(r.body));
    if (path !== "/us/spanish-audio") continue;
    const usTitle = /href="(\/us\/(?:movie|tv)\/[a-z0-9-]+)"/.exec(r.body)?.[1];
    if (!usTitle) continue;
    const t = await get(usTitle);
    check(`${usTitle} → 200 with one <h1>`, t.status === 200 && (t.body.match(/<h1[\s>]/g) ?? []).length === 1, `status ${t.status}`);
    check(`${usTitle} has Movie/TVSeries JSON-LD + WatchAction`, /"@type":"(Movie|TVSeries)"/.test(t.body) && /"WatchAction"/.test(t.body));
    const outbound = [...t.body.matchAll(/<a [^>]*href="https?:\/\/(?!image\.tmdb)[^"]*"[^>]*>/g)].map((m) => m[0]).filter((a) => /target="_blank"/.test(a));
    check(`${usTitle} outbound links are noopener nofollow`, outbound.length > 0 && outbound.every((a) => /rel="[^"]*noopener[^"]*nofollow|rel="[^"]*nofollow[^"]*noopener/.test(a)));
  }

  // 3f. Ask sofo (/us/search): a question page renders and is never indexable (also in production).
  for (const q of ["", "spanish movies", "where to watch arcane on netflix"]) {
    const path = `/us/search${q ? `?q=${encodeURIComponent(q)}` : ""}`;
    const r = await get(path);
    check(`${path} → 200, one <h1>, noindex`, r.status === 200 && (r.body.match(/<h1[\s>]/g) ?? []).length === 1 && /<meta name="robots" content="noindex/.test(r.body), `status ${r.status}`);
    check(`${path} has no pirate links`, !/torrent|dizibox|hdfilmcehennemi/i.test(r.body));
  }

  // 4. Pick a movie and a series from the catalogue.
  const titles: string[] = [];
  for (const [list, kind] of [[`/${edition}/filmler`, "film"], [`/${edition}/diziler`, "dizi"]] as const) {
    const r = await get(list);
    const href = new RegExp(`href="(/${edition}/${kind}/[a-z0-9-]+)"`).exec(r.body)?.[1];
    check(`catalogue ${list} links to a ${kind} page`, !!href);
    if (href) titles.push(href);
  }

  // 5. Title pages: H1, canonical, hreflang, JSON-LD, outbound links.
  for (const path of titles) {
    const r = await get(path);
    check(`${path} → 200`, r.status === 200, `status ${r.status}`);
    check(`${path} has one <h1>`, (r.body.match(/<h1[\s>]/g) ?? []).length === 1);
    if (demo) check(`${path} demo is noindex`, /<meta name="robots" content="[^"]*noindex/.test(r.body));
    const canonical = /<link rel="canonical"[^>]*>/.exec(r.body)?.[0];
    check(`${path} canonical is self`, !!canonical && (attr(canonical, "href") ?? "").endsWith(path), canonical ?? "missing");
    const hreflangs = [...r.body.matchAll(/<link rel="alternate" hrefLang="([^"]+)"/gi)].map((m) => m[1]);
    check(`${path} hreflang includes ${edition} + x-default`, hreflangs.includes(edition) && hreflangs.includes("x-default"), hreflangs.join(","));
    const ogImage = /<meta property="og:image" content="([^"]*)"/.exec(r.body)?.[1];
    check(`${path} has per-title og:image`, !!ogImage, "missing");
    check(`${path} og:image → 200`, ogImage ? (await get(new URL(ogImage).pathname)).status === 200 : false, ogImage ?? "missing");
    check(`${path} twitter:card is summary_large_image`, /<meta name="twitter:card" content="summary_large_image"/.test(r.body));
    const ld = [...r.body.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => m[1] ?? "").join("\n");
    check(`${path} JSON-LD Movie/TVSeries`, /"@type":"(Movie|TVSeries)"/.test(ld));
    check(`${path} JSON-LD WatchAction`, /"@type":"WatchAction"/.test(ld));
    const outbound = [...r.body.matchAll(/<a [^>]*href="(https:\/\/[^"]+)"[^>]*target="_blank"[^>]*>/g)].map((m) => m[0]);
    const watch = outbound.filter((a) => !/themoviedb|youtube|t\.me|google/.test(attr(a, "href") ?? ""));
    check(`${path} has an outbound "watch" link`, watch.length > 0);
    check(`${path} outbound links are rel=noopener nofollow`, watch.every((a) => /rel="[^"]*noopener[^"]*nofollow|rel="[^"]*nofollow[^"]*noopener/.test(a)));
    check(`${path} shows a checked date`, /Checked (today|yesterday|\d)/.test(r.body));
    check(`${path} never links pirate mirrors`, !/href="[^"]*(izle|torrent|dizibox|hdfilmcehennemi)[^"]*"/i.test(r.body.replace(/turkce-|dizi\//g, "")));
  }

  // 6. Sitemap only lists live pages of this site.
  const sitemap = await get("/sitemap.xml");
  const locs = [...sitemap.body.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1] ?? "");
  if (demo) {
    check("demo sitemap is empty", locs.length === 0, `${locs.length} URLs`);
  } else {
    check("sitemap has title URLs", locs.some((l) => /\/(film|dizi)\//.test(l)), `${locs.length} URLs`);
  }
  // Every non-title URL (hubs, catalogues, services, lists, franchises, static pages) plus three
  // titles: a page that is noindex in its own metadata must never be in the sitemap.
  const isTitle = (l: string) => /\/(film|dizi)\//.test(l);
  const sample = [...locs.filter((l) => !isTitle(l)), ...locs.filter(isTitle).slice(0, 3)];
  for (const loc of sample) {
    const path = new URL(loc).pathname;
    const r = await get(path);
    check(`sitemap URL ${path} → 200 and indexable`, r.status === 200 && !/<meta name="robots" content="[^"]*noindex/.test(r.body), `status ${r.status}`);
  }

  const failed = results.filter((r) => !r.ok);
  for (const r of results) console.log(`${r.ok ? "✓" : "✗"} ${r.name}${!r.ok && r.detail ? ` — ${r.detail}` : ""}`);
  console.log(`\n${results.length - failed.length}/${results.length} checks passed against ${base}`);
  if (failed.length) process.exitCode = 1;
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});

export {};
