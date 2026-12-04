import { describe, expect, it } from "vitest";
import { filterReportRows, parseReportFilter, reportStatusCounts, type ReportFilter } from "./report-filter";
import type { ReportRow } from "./queries";

function row(status: ReportRow["status"], id = 1): ReportRow {
  return { status, id } as unknown as ReportRow;
}

const rows = [row("open", 1), row("open", 2), row("rechecking", 3), row("fixed", 4), row("rejected", 5)];

describe("parseReportFilter", () => {
  it("falls back to all on missing or unknown values", () => {
    expect(parseReportFilter(undefined)).toBe<ReportFilter>("all");
    expect(parseReportFilter("")).toBe("all");
    expect(parseReportFilter("bogus")).toBe("all");
    expect(parseReportFilter("DROP TABLE")).toBe("all");
  });

  it("accepts every known filter, including query-array values", () => {
    for (const filter of ["all", "open", "rechecking", "fixed", "rejected"] as const) {
      expect(parseReportFilter(filter)).toBe(filter);
    }
    expect(parseReportFilter(["rechecking"])).toBe("rechecking");
  });
});

describe("reportStatusCounts", () => {
  it("counts each status plus the all total", () => {
    expect(reportStatusCounts(rows)).toEqual({ all: 5, open: 2, rechecking: 1, fixed: 1, rejected: 1 });
  });

  it("stays all-zero except the total for an empty queue", () => {
    expect(reportStatusCounts([])).toEqual({ all: 0, open: 0, rechecking: 0, fixed: 0, rejected: 0 });
  });
});

describe("filterReportRows", () => {
  it("returns the full set for all", () => {
    expect(filterReportRows(rows, "all")).toHaveLength(5);
  });

  it("narrow rows to the requested status only", () => {
    expect(filterReportRows(rows, "open").map((r) => r.id)).toEqual([1, 2]);
    expect(filterReportRows(rows, "fixed").map((r) => r.id)).toEqual([4]);
    expect(filterReportRows(rows, "rejected")).toHaveLength(1);
    expect(filterReportRows(rows, "rechecking")).toHaveLength(1);
  });
});
