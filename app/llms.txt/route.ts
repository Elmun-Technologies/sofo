import { EDITIONS } from "@/lib/editions";
import { dubTerm } from "@/lib/lang";
import { feedPath } from "@/lib/seo/feed";
import { DEMO_DATA, siteUrl } from "@/lib/site";

export const dynamic = "force-static";

/** /llms.txt — short guide for AI assistants that cite the site: what a page proves and what it does not. */
export function GET() {
  if (DEMO_DATA) return new Response("Not found", { status: 404 });
  const u = (path: string) => new URL(path, siteUrl()).toString();
  const editions = Object.values(EDITIONS).map((e) => {
    const r = e.routes;
    return `## ${e.countryName}

- [Movies](${u(r.movies)}), [Series](${u(r.series)}), [Anime](${u(r.anime)}), [Kids](${u(r.kids)}): titles on legal services now
- [${dubTerm(e.contentLang)}](${u(r.dubHub)}): titles whose dub a service confirmed
- [New & leaving](${u(r.newLeaving)}): changes by day ([RSS new](${u(feedPath(e, "new"))}), [RSS leaving](${u(feedPath(e, "leaving"))}))
- [Coming to digital](${u(r.releases)}): announced release dates; "~" marks an estimate
- Title pages: ${u(`/${e.code}/${e.segments.movie}/`)}{slug} and ${u(`/${e.code}/${e.segments.tv}/`)}{slug}`;
  });
  const about = Object.values(EDITIONS).find((e) => e.contentLang === "en") ?? Object.values(EDITIONS)[0]!;
  return new Response(
    `# zuu

> Where to watch movies and series legally, by country, with the audio and subtitle languages each service offers.

- Availability differs by country: use the section for the reader's country.
- Every title page shows when its availability was last checked. Quote that date.
- A language is listed only when the service confirms it. "Not confirmed" means unknown, not "no".
- zuu hosts no video and links only to official services.
- How data is checked: ${u(about.routes.about)}

${editions.join("\n\n")}
`,
    { headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=86400" } },
  );
}
