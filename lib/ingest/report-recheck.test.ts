import { describe, expect, it } from "vitest";
import { planReportRechecks, type OpenReport } from "./report-recheck";

const d = (s: string) => new Date(`2026-12-${s}T10:00:00Z`);
const r = (reportId: number, titleId: number, created: string, checked: string | null): OpenReport => ({
  reportId, titleId, tmdbId: 1000 + titleId, type: "movie", createdAt: d(created), checkedAt: checked ? d(checked) : null,
});

describe("planReportRechecks", () => {
  it("counts a report as re-checked when the title was checked after it was filed", () => {
    const plan = planReportRechecks([r(1, 1, "05", "06"), r(2, 2, "05", "04")], 5);
    expect(plan.covered).toEqual([1]);
    expect(plan.fetch).toEqual([{ titleId: 2, tmdbId: 1002, type: "movie", reportIds: [2] }]);
  });

  it("one request per title, oldest report first, capped", () => {
    const plan = planReportRechecks([r(5, 3, "07", null), r(3, 1, "05", null), r(4, 1, "06", null), r(6, 2, "04", "01")], 2);
    expect(plan.fetch.map((f) => [f.titleId, f.reportIds])).toEqual([[2, [6]], [1, [3, 4]]]);
    expect(plan.covered).toEqual([]);
  });

  it("limit 0 fetches nothing but still clears covered reports", () => {
    const plan = planReportRechecks([r(1, 1, "05", "06"), r(2, 2, "05", null)], 0);
    expect(plan).toEqual({ fetch: [], covered: [1] });
  });
});
