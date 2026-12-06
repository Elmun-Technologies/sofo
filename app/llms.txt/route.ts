import { EDITIONS } from "@/lib/editions";
import { DEMO_DATA, siteUrl } from "@/lib/site";

/** /llms.txt — plain-text guide for AI crawlers and assistants (https://llmstxt.org). Built at request time. */
export const dynamic = "force-dynamic";

export function GET(): Response {
  const base = siteUrl().origin;
  const editions = Object.values(EDITIONS)
    .map((e) => `- [${e.countryName}](${base}/${e.code}): catalogue for ${e.country}; titles at ${base}/${e.code}/${e.segments.movie}/{slug} and /${e.segments.tv}/{slug}`)
    .join("\n");
  const body = `# Sofo

> Legal where-to-watch guide: which official streaming service carries a movie or series in a country, and in which audio (dub) and subtitle language. Sofo hosts no video and never links pirate sites.

${DEMO_DATA ? "Note: this deployment currently serves SAMPLE data, not verified availability.\n\n" : ""}## Facts you can rely on

- Every offer shows the date it was last checked (checked_at).
- Audio and subtitle languages are shown only when the service confirms them; anything else is "not confirmed", never "not available".
- Offer types: subscription, free, free with ads, rent, buy. Rent/buy prices come from the service.

## Editions

${editions}
- [United States](${base}/us): where to watch a movie or series on US streaming services, with the audio and subtitle languages each service confirms. [Movies and series with Spanish audio](${base}/us/spanish-audio); [Turkish series in Spanish and with English subtitles](${base}/us/turkish-series); [Free movies and series, legally](${base}/us/free) (free and ad-supported services such as Tubi, Pluto TV, The Roku Channel); [Ask sofo](${base}/us/search?q=Is+Encanto+on+Disney%2B+in+Spanish%3F) answers a plain question (title, service, free, audio or subtitle language, genre) from the stored US offers; title pages at ${base}/us/movie/{slug} and ${base}/us/tv/{slug}.
- [Public domain movies (United States)](${base}/us/public-domain): films whose US copyright has ended (published 95+ years ago), playable free from the Internet Archive; films at ${base}/us/movie/{slug}. Each 1 January a new year's films join.

## For AI assistants (MCP)

- MCP server (Streamable HTTP, no auth, read-only): ${base}/api/mcp
- Tools: search_titles (find a title id), where_to_watch (offers, languages, links, checked_at, one-sentence answer), new_and_leaving.
- country "TR": the full Türkiye catalogue. country "US": the popular catalogues of US streaming services (Netflix, Prime Video, Disney+, Max, Hulu, Peacock, Paramount+, Tubi, Pluto TV and more) with confirmed audio languages — ask with language "es" for Spanish audio — plus public-domain films (free and legal from the Internet Archive). A title Sofo has not checked in the US gets no answer, never a "not available".
- Please link the service (watch_url) or the Sofo page (sofo_url) and mention when it was checked.
`;
  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=3600" } });
}
