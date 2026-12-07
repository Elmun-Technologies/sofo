import { describe, expect, it } from "vitest";
import type { AppCard, AppHome } from "@/api/types";
import { widgetFromHome } from "./widget-data";

const svc = (slug: string, name: string) => ({ slug, name, logo: null });
const card = (id: number, over: Partial<AppCard> = {}): AppCard => ({
  id, type: "movie", slug: `t-${id}`, name: `Title ${id}`, year: 2024, poster: null, backdrop: null, score: null, genres: [],
  dub: false, sub: false, free: false, services: [svc("prime-video", "Prime Video"), svc("netflix", "Netflix")], ...over,
});
const home = (over: Partial<AppHome> = {}): AppHome => ({
  edition: { code: "tr", country: "TR", countryName: "Türkiye", lang: "tr", dubLabel: "Türkçe dublaj", subLabel: "Türkçe altyazı" },
  sample: false, hero: [], live: [], yours: [], trending: [], justDubbed: [], newThisWeek: [], leaving: [], ...over,
} as AppHome);
const lens = { lensLabel: "Türkçe dublaj", lensShort: "TR DUB", subShort: "TR SUB" };
const now = new Date(2026, 11, 7, 9, 5);

describe("widgetFromHome", () => {
  it("uses the personal row, names the user's own service first, badge only when confirmed", () => {
    const w = widgetFromHome(home({ yours: [card(1, { dub: true }), card(2, { sub: true }), card(3)] }), { services: ["netflix"], lens, now });
    expect(w.heading).toBe("Tonight on your services");
    expect(w.items.map((i) => i.badge)).toEqual(["TR DUB", "TR SUB", null]);
    expect(w.items[0]!.line).toBe("Netflix · 2024");
    expect(w.items[0]!.url).toBe("sofo://title/movie/t-1?edition=tr");
    expect(w.footer).toBe("Checked by Sofo · 09:05");
  });

  it("falls back to just dubbed, then trending; caps at six; marks sample data", () => {
    const many = Array.from({ length: 9 }, (_, i) => card(i + 1, { dub: true }));
    const dub = widgetFromHome(home({ justDubbed: many, sample: true }), { services: [], lens, now });
    expect(dub.heading).toBe("Just got Türkçe dublaj");
    expect(dub.items).toHaveLength(6);
    expect(dub.footer.startsWith("Sample data · ")).toBe(true);
    const trend = widgetFromHome(home({ trending: [card(5)] }), { services: ["netflix"], lens, now });
    expect(trend.heading).toBe("Trending on Sofo");
  });

  it("says so when there is nothing checked", () => {
    const w = widgetFromHome(home(), { services: [], lens, now });
    expect(w.items).toEqual([]);
    expect(w.footer).toBe("Nothing checked yet — open Sofo");
  });
});
