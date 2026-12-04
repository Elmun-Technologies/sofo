import { beforeEach, describe, expect, it, vi } from "vitest";
import { getRejectStats, recordRejection, REJECT_KINDS, resetRejectStatsForTests, type RejectKind } from "./reject-stats";

beforeEach(() => resetRejectStatsForTests());

describe("in-memory rejection counters", () => {
  it("counts each kind independently", () => {
    recordRejection("origin");
    recordRejection("origin");
    recordRejection("rate_limit");
    recordRejection("input");
    recordRejection("auth");
    const stats = getRejectStats();
    expect(stats.counts).toEqual({ origin: 2, rate_limit: 1, input: 1, auth: 1 });
    expect(stats.total).toBe(5);
  });
  it("returns a snapshot: mutating it does not affect the live counters", () => {
    recordRejection("origin");
    const stats = getRejectStats();
    (stats.counts as Record<RejectKind, number>).origin = 99;
    expect(getRejectStats().counts.origin).toBe(1);
  });
  it("keeps the window start as a copy", () => {
    const stats = getRejectStats();
    stats.since.setFullYear(1999);
    expect(getRejectStats().since.getFullYear()).not.toBe(1999);
  });
  it("resets counters and the window (test helper)", () => {
    recordRejection("origin");
    resetRejectStatsForTests();
    const stats = getRejectStats();
    expect(stats.total).toBe(0);
    expect(stats.since.getTime()).toBeLessThanOrEqual(Date.now());
  });
  it("exposes a stable kind list", () => {
    expect(REJECT_KINDS).toEqual(["origin", "rate_limit", "input", "auth"]);
  });
  it("uses fake-time windows without drifting", () => {
    vi.useFakeTimers();
    try {
      const before = getRejectStats().since.getTime();
      vi.advanceTimersByTime(60_000);
      recordRejection("input");
      expect(getRejectStats().since.getTime()).toBe(before);
    } finally {
      vi.useRealTimers();
    }
  });
});
