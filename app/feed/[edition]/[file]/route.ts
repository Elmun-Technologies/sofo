import { getEdition } from "@/lib/editions";
import { getNewLeaving } from "@/lib/queries/value-pages";
import { parseFeedFile, pickFeedItems, renderFeed } from "@/lib/seo/feed";
import { DEMO_DATA, siteUrl } from "@/lib/site";

/** GET /feed/{edition}/{new|dubs|leaving}.xml. Sample data is never syndicated (404 in demo mode). */
export async function GET(_req: Request, ctx: RouteContext<"/feed/[edition]/[file]">) {
  const { edition, file } = await ctx.params;
  const e = getEdition(edition);
  const kind = parseFeedFile(file);
  if (!e || !kind || DEMO_DATA) return new Response("Not found", { status: 404 });
  const items = pickFeedItems(kind, await getNewLeaving(e, {}));
  return new Response(renderFeed(e, kind, items, siteUrl().origin), {
    headers: { "Content-Type": "application/rss+xml; charset=utf-8", "Cache-Control": "public, max-age=900, s-maxage=3600, stale-while-revalidate=86400" },
  });
}
