import { getEdition, paths } from "@/lib/editions";
import { renderWidget } from "@/lib/embed/widget";
import { getTitlePage } from "@/lib/queries/title";
import { siteUrl } from "@/lib/site";

/** GET /embed/{edition}/{movie|tv}/{slug}[?theme=dark] — iframe card; headers in lib/http/security-headers.ts. */
export async function GET(req: Request, ctx: RouteContext<"/embed/[edition]/[type]/[slug]">) {
  const { edition, type, slug } = await ctx.params;
  const e = getEdition(edition);
  const data = e && (type === "movie" || type === "tv") ? await getTitlePage(e, type, slug) : null;
  if (!e || !data) return new Response("Not found", { status: 404, headers: { "X-Robots-Tag": "noindex" } });
  const html = renderWidget(
    e,
    {
      name: data.local.name,
      year: data.title.year,
      posterPath: data.title.posterPath,
      answer: data.shortAnswer,
      offers: data.offers,
      checkedAt: data.checkedAt,
      pageUrl: new URL(paths.title(e, data.title.type, data.local.slug), siteUrl()).toString(),
    },
    new URL(req.url).searchParams.get("theme") === "dark" ? "dark" : "light",
  );
  return new Response(html, {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "public, max-age=600, s-maxage=3600, stale-while-revalidate=86400",
      "X-Robots-Tag": "noindex",
    },
  });
}
