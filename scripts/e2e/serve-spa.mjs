/**
 * Static server for the app's web export (mobile/dist) in browser tests: files as they are, every other path
 * → index.html (Expo Router single-page output). Usage: node scripts/e2e/serve-spa.mjs <dir> <port>
 */
import { createReadStream, existsSync, statSync } from "node:fs";
import { createServer } from "node:http";
import { extname, join, resolve, sep } from "node:path";

const root = resolve(process.argv[2] ?? "mobile/dist");
const port = Number(process.argv[3] ?? 3301);
const TYPES = { ".js": "text/javascript", ".html": "text/html", ".css": "text/css", ".ttf": "font/ttf", ".png": "image/png", ".ico": "image/x-icon", ".json": "application/json", ".svg": "image/svg+xml" };

if (!existsSync(join(root, "index.html"))) {
  console.error(`No ${join(root, "index.html")}: export the app first (see playwright.app.config.ts).`);
  process.exit(1);
}

createServer((req, res) => {
  let path = "";
  try {
    path = resolve(root, `.${decodeURIComponent(new URL(req.url ?? "/", "http://x").pathname)}`);
  } catch {
    path = "";
  }
  if (!path.startsWith(root + sep) || !existsSync(path) || statSync(path).isDirectory()) path = join(root, "index.html");
  res.writeHead(200, { "content-type": TYPES[extname(path)] ?? "application/octet-stream" });
  createReadStream(path).pipe(res);
}).listen(port, "127.0.0.1", () => console.log(`app web export on http://127.0.0.1:${port}`));
