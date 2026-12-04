/**
 * Minimal reverse proxy reproducing the exact header contract from docs/ingress-rate-limit.md:
 *   proxy_set_header Host $host; X-Forwarded-Host $host; X-Forwarded-For $remote_addr;
 *   X-Forwarded-Proto $scheme;  +  limit_req (30r/m, burst=20 nodelay) → 429 with Retry-After.
 * This is the drill harness ONLY (dev tooling, like scripts/selfhost/*): it is not production code,
 * not imported by the app, and only ever started manually with node scripts/ingress-drill/proxy.js.
 * Each in-flight request is one token (fixed window 60s, mirrors limit_req burst=20 nodelay over a minute).
 */
/* eslint-disable @typescript-eslint/no-require-imports -- plain-Node CJS drill harness, no bundler */
const http = require("node:http");

const TARGET_PORT = Number(process.env.DRILL_TARGET_PORT || 3112);
const PORT = Number(process.env.DRILL_PROXY_PORT || 3200);
const RATE = 30; // requests per minute per client IP
const BURST = 20; // immediate requests allowed on top of a steady rate
const WINDOW_MS = 60_000;

const hits = new Map(); // ip → timestamps within the window
setInterval(() => {
  const cutoff = Date.now() - WINDOW_MS;
  for (const [ip, list] of hits) {
    const recent = list.filter((t) => t > cutoff);
    if (recent.length) hits.set(ip, recent);
    else hits.delete(ip);
  }
}, 30_000).unref();

const server = http.createServer((req, res) => {
  const ip = req.socket.remoteAddress || "unknown";
  const now = Date.now();
  const list = (hits.get(ip) || []).filter((t) => now - t < WINDOW_MS);
  // Steady rate adds tokens over the window (30/min), burst covers short immediate spikes.
  const allowance = Math.min(RATE, BURST + Math.floor(((now % WINDOW_MS) / WINDOW_MS) * RATE));
  if (list.length >= allowance) {
    const retry = Math.ceil((WINDOW_MS - (now - list[0])) / 1000);
    res.writeHead(429, { "content-type": "text/plain", "retry-after": String(retry) });
    res.end("Too Many Requests (ingress drill proxy)");
    return;
  }
  list.push(now);
  hits.set(ip, list);
  const target = http.request(
    { host: "127.0.0.1", port: TARGET_PORT, path: req.url, method: req.method, headers: req.headers },
    (up) => {
      res.writeHead(up.statusCode || 502, up.headers);
      up.pipe(res);
    },
  );
  // The documented contract: single trusted values, client-supplied forwarding is overwritten.
  target.setHeader("host", req.headers.host || `127.0.0.1:${PORT}`);
  target.setHeader("x-forwarded-host", (req.headers.host || `127.0.0.1:${PORT}`).split(",")[0].trim());
  target.setHeader("x-forwarded-for", ip);
  target.setHeader("x-forwarded-proto", "http");
  req.pipe(target);
});

server.listen(PORT, "127.0.0.1", () => console.log(`[drill-proxy] 127.0.0.1:${PORT} → 127.0.0.1:${TARGET_PORT} (${RATE}/min, burst ${BURST})`));
