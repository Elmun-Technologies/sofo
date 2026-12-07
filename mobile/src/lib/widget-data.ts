/**
 * What the home-screen widget shows, built from the Tonight answer the app already has. Pure (unit-tested);
 * `src/widgets/tonight*.tsx` hands the result to the widget. Same rules as the app: only titles Sofo
 * checked, the edition-language badge only when the service confirms it, a time on every snapshot.
 */
import type { AppCard, AppHome } from "@/api/types";

export type WidgetItem = {
  name: string;
  /** "Netflix · 2024" */
  line: string;
  /** "TR DUB" / "ES AUDIO" when confirmed, else the subtitle badge when confirmed, else null. */
  badge: string | null;
  /** Opens the title in the app (`sofo://` → `+native-intent` → `lib/links.ts`). */
  url: string;
};

export type WidgetProps = {
  heading: string;
  items: WidgetItem[];
  /** "Checked 18:59" or the reason there is nothing to show. */
  footer: string;
  /** Opens the app when the widget (or its empty state) is tapped. */
  url: string;
};

export type WidgetLens = { lensLabel: string; lensShort: string; subShort: string };

/** The edition's badges, as the app shows them (`EDITIONS` in prefs + the subtitle badge). */
export function widgetLens(code: string, e: { lensLabel: string; lensShort: string }): WidgetLens {
  return { lensLabel: e.lensLabel, lensShort: e.lensShort, subShort: code === "tr" ? "TR SUB" : "ES SUB" };
}

export const EMPTY_WIDGET: WidgetProps = { heading: "Tonight on Sofo", items: [], footer: "Open Sofo to load tonight's picks", url: "sofo://" };

const MAX_ITEMS = 6;

export function widgetFromHome(home: AppHome, opts: { services: string[]; lens: WidgetLens; now: Date }): WidgetProps {
  const edition = home.edition.code;
  // The personal row when the user chose services; else the edition's confirmed dubs; else trending.
  const [heading, cards] =
    opts.services.length && home.yours.length
      ? ["Tonight on your services", home.yours]
      : home.justDubbed.length
        ? [`Just got ${opts.lens.lensLabel}`, home.justDubbed]
        : ["Trending on Sofo", home.trending];

  const items = cards.slice(0, MAX_ITEMS).map((c) => itemOf(c, edition, opts.services, opts.lens));
  const time = `${String(opts.now.getHours()).padStart(2, "0")}:${String(opts.now.getMinutes()).padStart(2, "0")}`;
  const footer = items.length ? `${home.sample ? "Sample data · " : ""}Checked by Sofo · ${time}` : "Nothing checked yet — open Sofo";
  return { heading, items, footer, url: "sofo://" };
}

function itemOf(c: AppCard, edition: string, services: string[], lens: WidgetLens): WidgetItem {
  // Name the user's own service first when the title is on one of them.
  const service = c.services.find((s) => services.includes(s.slug)) ?? c.services[0];
  const line = [service?.name, c.year].filter(Boolean).join(" · ");
  return {
    name: c.name,
    line,
    badge: c.dub ? lens.lensShort : c.sub ? lens.subShort : null,
    url: `sofo://title/${c.type}/${c.slug}?edition=${edition}`,
  };
}
