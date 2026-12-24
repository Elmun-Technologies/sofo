/**
 * Times the heavy reads: search, page inventory (sitemap).
 *   SOFO_SQLITE_PATH=.cache/bench/big.db pnpm exec tsx scripts/bench/scale.ts
 */
import { withNodeDb } from "../../lib/db-node";
import { getEdition } from "../../lib/editions";
import { searchAll } from "../../lib/search";
import { getPageInventory } from "../../lib/seo/pages";

async function time<T>(label: string, fn: () => Promise<T>): Promise<T> {
  const t = performance.now();
  const r = await fn();
  console.log(`${label.padEnd(24)} ${(performance.now() - t).toFixed(0).padStart(6)} ms`);
  return r;
}

withNodeDb(async () => {
  const e = getEdition("tr")!;
  await time("search, cold index", () => searchAll(e, "kayıp şehir"));
  const queries = ["kayıp şehir", "gece", "silent forest", "kirmizi adaa", "ateş kapı yolu", "a", "yıldz deniz", "golden road 700"];
  const ms: number[] = [];
  for (const q of [...queries, ...queries]) {
    const t = performance.now();
    await searchAll(e, q);
    ms.push(performance.now() - t);
  }
  ms.sort((a, b) => a - b);
  console.log(`search warm: median ${ms[8]!.toFixed(0)} ms, max ${ms.at(-1)!.toFixed(0)} ms`);
  const pages = await time("page inventory", () => getPageInventory(e));
  console.log(`${pages.length} pages, ${pages.filter((p) => p.index).length} indexable · RSS ${(process.memoryUsage.rss() / 1e6).toFixed(0)} MB`);
}).catch((err) => {
  console.error(err);
  process.exit(1);
});
