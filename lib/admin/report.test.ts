import { describe, expect, it } from "vitest";
import { parseMonth, summarizeMonth, toCsv, type ReportEvent } from "./report";

const ev = (over: Partial<ReportEvent>): ReportEvent => ({ type: "added", titleId: 1, title: "A", slug: "a", titleType: "movie", popularity: 1, service: "Netflix", lang: null, occurredAt: new Date("2026-12-02"), ...over });

describe("monthly report", () => {
  it("counts a title once per service and only dubs in the edition language", () => {
    const r = summarizeMonth([ev({}), ev({}), ev({ titleId: 2, popularity: 9 }), ev({ type: "audio_added", lang: "tr" }), ev({ type: "audio_added", lang: "de", titleId: 3 }), ev({ type: "removed", service: "Disney+" })], "tr");
    expect(r.rows).toEqual([
      { service: "Disney+", added: 0, removed: 1, dubs: 0, priceChanges: 0 },
      { service: "Netflix", added: 2, removed: 0, dubs: 1, priceChanges: 0 },
    ]);
    expect(r.arrivals.map((x) => x.titleId)).toEqual([2, 1]);
  });

  it("parses months and never offers a future one", () => {
    const now = new Date("2026-12-24T00:00:00Z");
    expect(parseMonth("2026-01", now)).toMatchObject({ key: "2026-01", prev: "2025-12", next: "2026-02" });
    expect(parseMonth("2026-13", now)).toMatchObject({ key: "2026-12", next: null });
  });

  it("quotes CSV cells and disarms formulas", () => {
    expect(toCsv([["=1+1", 'a"b', -2]])).toBe('\ufeff"\'=1+1","a""b","-2"\r\n');
  });
});
