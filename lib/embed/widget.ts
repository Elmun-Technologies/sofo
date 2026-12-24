/**
 * V7 — "where to watch" card for other sites (iframe). Plain HTML: no scripts, no cookies, no tracking.
 * Rows link to the title page on zuu, never straight to a service.
 */
import { answerSentence } from "../answer-text";
import type { Edition } from "../editions";
import { formatDate, formatPrice } from "../format";
import { imageUrl } from "../images";
import { dubBadge, subBadge } from "../lang";
import type { OfferView } from "../queries/title";
import type { ShortAnswer } from "../short-answer";

export type WidgetTheme = "light" | "dark";
export const EMBED_HEIGHT = 250;
const MAX_ROWS = 3;

export const embedPath = (e: Edition, type: "movie" | "tv", slug: string, theme: WidgetTheme = "light") =>
  `/embed/${e.code}/${type}/${slug}${theme === "dark" ? "?theme=dark" : ""}`;

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** The code a site owner copies. The credit link is an ordinary link under the frame. */
export function embedSnippet(opts: { origin: string; path: string; pageUrl: string; name: string }): string {
  return (
    `<iframe src="${esc(opts.origin + opts.path)}" title="Where to watch ${esc(opts.name)}" width="100%" height="${EMBED_HEIGHT}" style="max-width:480px;border:0" loading="lazy"></iframe>\n` +
    `<p><a href="${esc(opts.pageUrl)}" rel="nofollow">Where to watch ${esc(opts.name)} — zuu</a></p>`
  );
}

export type WidgetData = {
  name: string;
  year: number | null;
  posterPath: string | null;
  answer: ShortAnswer;
  offers: Pick<OfferView, "service" | "type" | "price" | "currency" | "audio" | "subtitle">[];
  checkedAt: Date | null;
  /** Absolute title page URL */
  pageUrl: string;
};

const TYPE_LABEL: Record<OfferView["type"], string> = { subscription: "Subscription", free: "Free", ads: "Free with ads", rent: "Rent", buy: "Buy" };

/** One row per service × price type; the confirmed language wins over other qualities of the same offer. */
export function widgetRows(offers: WidgetData["offers"], lang: string) {
  const rows = new Map<string, { service: string; how: string; dub: boolean; sub: boolean }>();
  for (const o of offers) {
    const key = `${o.service.slug}:${o.type}`;
    const dub = o.audio[lang] === "confirmed_yes";
    const sub = o.subtitle[lang] === "confirmed_yes";
    const row = rows.get(key);
    if (row) {
      row.dub ||= dub;
      row.sub ||= sub;
    } else {
      const price = formatPrice(o.price, o.currency);
      rows.set(key, { service: o.service.name, how: `${TYPE_LABEL[o.type]}${price ? ` · ${price}` : ""}`, dub, sub });
    }
  }
  return [...rows.values()];
}

const EYES = `<svg viewBox="0 22 332 122" role="img" aria-label="zuu" height="15"><g fill="none" stroke="currentColor" stroke-width="26" stroke-linecap="round" stroke-linejoin="round"><path d="M18 40H88L18 120H88"/><path d="M128 40V88a35 35 0 0 0 70 0V40"/><path d="M238 40V88a35 35 0 0 0 70 0V40"/></g><circle cx="169" cy="85" r="12" fill="#FF5A1F"/><circle cx="279" cy="85" r="12" fill="#FF5A1F"/></svg>`;

export function renderWidget(e: Edition, d: WidgetData, theme: WidgetTheme): string {
  const url = new URL(d.pageUrl);
  url.searchParams.set("utm_source", "widget");
  url.searchParams.set("utm_medium", "embed");
  const href = esc(url.toString());
  const rows = widgetRows(d.offers, e.contentLang);
  const poster = imageUrl(d.posterPath, "w185");
  const c = theme === "dark" ? { bg: "#0d0e11", card: "#1a1b20", text: "#fff", muted: "#a5abb6", line: "#2b2d34" } : { bg: "#fff", card: "#f3f5f9", text: "#111317", muted: "#5c6476", line: "#e3e6ec" };
  const badge = (text: string, bg: string) => `<span class="b" lang="${esc(e.hreflang)}" style="background:${bg}">${esc(text)}</span>`;
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Where to watch ${esc(d.name)}</title><style>
*{box-sizing:border-box;margin:0}html,body{height:100%}body{font:14px/1.4 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;color:${c.text};background:transparent}
a{color:inherit;text-decoration:none}a:focus-visible{outline:2px solid #ff5a1f;outline-offset:2px}
.w{display:flex;gap:14px;height:100%;min-height:${EMBED_HEIGHT}px;padding:14px;background:${c.bg};border:1px solid ${c.line};border-radius:18px;overflow:hidden}
.p{flex:none;width:104px;height:156px;object-fit:cover;border-radius:10px;background:${c.card}}
.m{flex:1;min-width:0;display:flex;flex-direction:column}
h1{font-size:16px;line-height:1.25;font-weight:800;overflow:hidden;display:-webkit-box;-webkit-line-clamp:1;-webkit-box-orient:vertical}
.a{margin-top:4px;font-size:13px;color:${c.muted};overflow:hidden;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical}
ul{list-style:none;padding:0;margin-top:8px}li a{display:flex;align-items:center;gap:6px;padding:5px 9px;margin-bottom:4px;border-radius:9px;background:${c.card};font-size:13px;white-space:nowrap}
li b{overflow:hidden;text-overflow:ellipsis}li i{font-style:normal;color:${c.muted};overflow:hidden;text-overflow:ellipsis;margin-right:auto}
.b{flex:none;padding:1px 7px;border-radius:99px;color:#fff;font-size:10.5px;font-weight:700}
.f{margin-top:auto;padding-top:6px;display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:11.5px;color:${c.muted}}.f a{color:${c.text};display:inline-flex;align-items:center}
@media(max-width:340px){.p{display:none}}
</style></head><body><main class="w">${poster ? `<a href="${href}" target="_blank" rel="noopener" tabindex="-1" aria-hidden="true"><img class="p" src="${esc(poster)}" alt="" width="104" height="156"></a>` : ""}<div class="m">
<h1><a href="${href}" target="_blank" rel="noopener">${esc(d.name)}${d.year ? ` (${d.year})` : ""}</a></h1>
<p class="a">${esc(answerSentence(d.answer, d.name, e, d.offers))}</p>
<ul>${rows
    .slice(0, MAX_ROWS)
    .map(
      (r) =>
        `<li><a href="${href}" target="_blank" rel="noopener"><b>${esc(r.service)}</b><i>${esc(r.how)}</i>${r.dub ? badge(dubBadge(e.contentLang), "#2563eb") : r.sub ? badge(subBadge(e.contentLang), "#4b5563") : ""}</a></li>`,
    )
    .join("")}</ul>
<p class="f"><span>${d.checkedAt ? `Checked ${esc(formatDate(d.checkedAt))}` : "Legal services only"}</span><a href="${href}" target="_blank" rel="noopener" aria-label="See all options on zuu">${EYES}</a></p>
</div></main></body></html>`;
}
