/**
 * Daily, after the refresh: submits pages whose availability changed in the last 26 hours to IndexNow.
 *   pnpm seo:indexnow [-- --dry-run]
 * Does nothing without INDEXNOW_KEY or in demo mode. A failure is logged, never fails the refresh.
 */
import { db } from "../../lib/db";
import { withNodeDb } from "../../lib/db-node";
import { EDITIONS } from "../../lib/editions";
import { changedPaths, indexNowKey, submitIndexNow } from "../../lib/seo/indexnow";
import { getPageInventory } from "../../lib/seo/pages";
import { DEMO_DATA, siteUrl } from "../../lib/site";

const dryRun = process.argv.includes("--dry-run");
const log = (s: string) => console.log(`[indexnow] ${s}`);

async function main() {
  const key = indexNowKey();
  if (DEMO_DATA) return log("skipped: demo data");
  if (!key && !dryRun) return log("skipped: INDEXNOW_KEY is not set");
  const since = new Date(Date.now() - 26 * 3_600_000);
  const paths: string[] = [];
  for (const e of Object.values(EDITIONS)) {
    const events = await db.availabilityEvent.findMany({ where: { countryCode: e.country, occurredAt: { gte: since } }, select: { titleId: true }, distinct: ["titleId"] });
    paths.push(...changedPaths(await getPageInventory(e), new Set(events.map((x) => x.titleId))));
  }
  if (dryRun || !key) return log(`dry run: ${paths.length} URLs\n${paths.slice(0, 20).join("\n")}`);
  log(`sent ${await submitIndexNow({ origin: siteUrl().origin, key, paths })} URLs`);
}

withNodeDb(main).catch((err) => log(`failed: ${err instanceof Error ? err.message : String(err)}`));
