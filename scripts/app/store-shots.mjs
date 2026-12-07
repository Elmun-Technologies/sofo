/**
 * Store screenshot drafts from the app's web export (no simulator needed).
 *   node scripts/app/store-shots.mjs --app=http://127.0.0.1:3301 --api=https://sofo.tv [--edition=tr|us] [--out=artifacts/store-shots]
 * The export must be built for the site whose data should appear (EXPO_PUBLIC_SOFO_API) and served
 * (scripts/e2e/serve-spa.mjs). Use the production site: a demo site shows the "Sample data" note.
 * Sizes: iPhone 6.9" 1290×2796, iPad 13" 2064×2752, Android phone 1080×1920.
 * Screens: Tonight, the first hero title, Browse with the dub filter, Ask about that title, its share card.
 */
import { mkdir } from "node:fs/promises";
import { chromium } from "@playwright/test";

const arg = (k, d) => process.argv.find((a) => a.startsWith(`--${k}=`))?.slice(k.length + 3) ?? d;
const APP = arg("app", "http://127.0.0.1:3301").replace(/\/$/, "");
const API = arg("api", "http://127.0.0.1:3300").replace(/\/$/, "");
const EDITION = arg("edition", "tr") === "us" ? "us" : "tr";
const OUT = arg("out", "artifacts/store-shots");
const QUESTION = EDITION === "us" ? (n) => `${n} in Spanish` : (n) => `${n} türkçe dublaj var mı?`;

const DEVICES = [
  { name: "iphone", viewport: { width: 430, height: 932 }, deviceScaleFactor: 3 },
  { name: "ipad", viewport: { width: 1032, height: 1376 }, deviceScaleFactor: 2 },
  { name: "android", viewport: { width: 360, height: 640 }, deviceScaleFactor: 3 },
];
const PREFS = { onboarded: true, edition: EDITION, services: ["netflix", "prime-video", "disney-plus"], lens: true, saved: [], alerts: true, alertsSeenAt: null, notify: false };

// The first hero title of Tonight, from the same API the export talks to.
const home = await (await fetch(`${API}/api/app/v1/home?edition=${EDITION}`)).json();
const first = home.hero?.[0]?.card;
if (!first) throw new Error(`No hero title in ${API} home — does the site have data?`);
const TITLE = `/title/${first.type}/${first.slug}`;

const browser = await chromium.launch(process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH ? { executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH } : {});
for (const d of DEVICES) {
  const ctx = await browser.newContext({ viewport: d.viewport, deviceScaleFactor: d.deviceScaleFactor, isMobile: true, hasTouch: true });
  await ctx.addInitScript((v) => localStorage.setItem("sofo.prefs.v1", v), JSON.stringify(PREFS));
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const dir = `${OUT}/${EDITION}/${d.name}`;
  await mkdir(dir, { recursive: true });
  const shot = async (n) => {
    await page.waitForLoadState("networkidle");
    await page.waitForTimeout(1200); // image fades
    await page.screenshot({ path: `${dir}/${n}.png` });
    console.log(`${dir}/${n}.png`);
  };

  await page.goto(`${APP}/`);
  await shot("1-tonight");
  await page.goto(`${APP}${TITLE}`);
  await shot("2-title");
  await page.goto(`${APP}/browse?dub=1`);
  await shot("3-browse-dub");
  await page.goto(`${APP}/ask?q=${encodeURIComponent(QUESTION(first.name))}`);
  await shot("4-ask");
  await page.goto(`${APP}${TITLE.replace("/title/", "/share/")}`);
  await shot("5-share");
  if (errors.length) throw new Error(`App errors on ${d.name}: ${errors.join(" | ")}`);
  await ctx.close();
}
await browser.close();
