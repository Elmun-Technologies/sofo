/** RSS 2.0 feeds of real catalogue changes (new, dubs, leaving). Pure rendering; queries in lib/queries/value-pages.ts. */
import { paths, type Edition } from "../editions";
import { formatDate } from "../format";
import { dubTerm } from "../lang";
import type { CalendarItem } from "../queries/value-pages";

export const FEEDS = ["new", "dubs", "leaving"] as const;
export type FeedKind = (typeof FEEDS)[number];
const MAX_ITEMS = 100;

export const feedPath = (e: Edition, kind: FeedKind) => `/feed/${e.code}/${kind}.xml`;

export function parseFeedFile(file: string): FeedKind | null {
  return FEEDS.find((k) => file === `${k}.xml`) ?? null;
}

export function feedTitle(e: Edition, kind: FeedKind): string {
  const what = kind === "new" ? "New on streaming" : kind === "dubs" ? `New ${dubTerm(e.contentLang)}` : "Leaving soon";
  return `zuu — ${what} in ${e.countryName}`;
}

/** XML text: escapes markup and drops the control characters XML 1.0 forbids. */
const x = (s: string) =>
  s
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]/g, "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

function headline(e: Edition, it: CalendarItem): string {
  const name = `${it.card.name}${it.card.year ? ` (${it.card.year})` : ""}`;
  if (it.kind === "leaving") return `${name} leaves ${it.service.name} on ${formatDate(it.date)}`;
  if (it.kind === "new_dub") return `${name}: ${dubTerm(e.contentLang)} added on ${it.service.name}`;
  return `${name} is now on ${it.service.name}`;
}

export function pickFeedItems(kind: FeedKind, data: { added: CalendarItem[]; leavingSoon: CalendarItem[] }): CalendarItem[] {
  const items = kind === "leaving" ? data.leavingSoon : kind === "dubs" ? data.added.filter((i) => i.kind === "new_dub") : data.added;
  return items.slice(0, MAX_ITEMS);
}

export function renderFeed(e: Edition, kind: FeedKind, items: CalendarItem[], origin: string): string {
  const abs = (p: string) => new URL(p, origin).toString();
  const body = items
    .map((it) => {
      const link = abs(paths.title(e, it.card.type, it.card.slug));
      const facts = [it.card.dub ? `${dubTerm(e.contentLang)} confirmed` : null, it.card.genres.slice(0, 3).join(", ") || null].filter(Boolean).join(" · ");
      return (
        `<item><title>${x(headline(e, it))}</title><link>${x(link)}</link>` +
        `<guid isPermaLink="false">${x(`${e.code}:${it.key}:${it.day}`)}</guid>` +
        // A leaving date is in the future: readers would hide or reorder such an item, so it carries no pubDate.
        (it.kind === "leaving" ? "" : `<pubDate>${it.date.toUTCString()}</pubDate>`) +
        (facts ? `<description>${x(facts)}</description>` : "") +
        `</item>`
      );
    })
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel>
<title>${x(feedTitle(e, kind))}</title>
<link>${x(abs(e.routes.newLeaving))}</link>
<atom:link href="${x(abs(feedPath(e, kind)))}" rel="self" type="application/rss+xml"/>
<description>${x(`Changes on legal streaming services in ${e.countryName}, checked daily. Metadata: TMDB.`)}</description>
<language>${x(e.hreflang.toLowerCase())}</language>
${body}
</channel></rss>`;
}
