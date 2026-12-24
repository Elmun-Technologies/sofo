import { describe, expect, it } from "vitest";
import { getEdition } from "../editions";
import { computeShortAnswer } from "../short-answer";
import { embedSnippet, renderWidget, widgetRows, type WidgetData } from "./widget";

const e = getEdition("tr")!;
const offer = (slug: string, audio: Record<string, "confirmed_yes"> = {}) =>
  ({ service: { id: 1, slug, name: slug, logoPath: null }, type: "subscription", price: null, currency: null, audio, subtitle: {} }) as WidgetData["offers"][number];
const data = (over: Partial<WidgetData> = {}): WidgetData => ({
  name: `<b>"Evil" & Co</b>`, year: 2024, posterPath: "/p.jpg", answer: computeShortAnswer([]), offers: [], checkedAt: new Date("2026-12-24T00:00:00Z"), pageUrl: "https://zuu.tv/tr/film/x", ...over,
});

describe("embed widget", () => {
  it("escapes the title everywhere and contains no script", () => {
    const html = renderWidget(e, data(), "light");
    expect(html).not.toContain("<b>\"Evil\"");
    expect(html).not.toMatch(/<script|onclick|javascript:/i);
    expect(embedSnippet({ origin: "https://zuu.tv", path: "/embed/x", pageUrl: "https://zuu.tv/x", name: `"><img>` })).not.toContain(`"><img>`);
  });

  it("marks a dub only when the service confirmed it", () => {
    expect(widgetRows([offer("a"), offer("b", { tr: "confirmed_yes" })], "tr")).toMatchObject([{ dub: false }, { dub: true }]);
    expect(renderWidget(e, data({ offers: [offer("a")] }), "dark")).not.toContain("türkçe dublaj");
  });

  it("merges qualities of one service and shows the check date", () => {
    expect(widgetRows([offer("a"), offer("a", { tr: "confirmed_yes" })], "tr")).toEqual([{ service: "a", how: "Subscription", dub: true, sub: false }]);
    expect(renderWidget(e, data(), "light")).toContain("Checked 24 Dec 2026");
  });
});
