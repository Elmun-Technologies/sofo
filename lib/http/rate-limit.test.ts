import { describe, expect, it, vi } from "vitest";
import { clientKey, createRateLimiter, resetRateLimitsForTests } from "./rate-limit";

describe("in-memory sliding-window limiter", () => {
  it("allows up to the maximum and blocks beyond it", () => {
    const limiter = createRateLimiter(60_000, 3);
    expect([1, 2, 3].map(() => limiter.limited("ip"))).toEqual([false, false, false]);
    expect(limiter.limited("ip")).toBe(true);
  });
  it("tracks keys independently", () => {
    const limiter = createRateLimiter(60_000, 1);
    expect(limiter.limited("a")).toBe(false);
    expect(limiter.limited("a")).toBe(true);
    expect(limiter.limited("b")).toBe(false);
  });
  it("unblocks after the window passes", () => {
    vi.useFakeTimers();
    try {
      const limiter = createRateLimiter(60_000, 1);
      expect(limiter.limited("ip")).toBe(false);
      expect(limiter.limited("ip")).toBe(true);
      vi.advanceTimersByTime(60_001);
      expect(limiter.limited("ip")).toBe(false);
    } finally {
      vi.useRealTimers();
    }
  });
  it("survives bucket-capacity resets without throwing", () => {
    const limiter = createRateLimiter(60_000, 0);
    for (let i = 0; i < 5002; i++) limiter.limited(`key-${i}`);
    expect(limiter.limited("key-x")).toBe(true);
  });
  it("resets every live limiter (test helper)", () => {
    const limiter = createRateLimiter(60_000, 1);
    limiter.limited("ip");
    resetRateLimitsForTests();
    expect(limiter.limited("ip")).toBe(false);
  });
  it("clientKey prefers the first forwarded IP and falls back to local", () => {
    expect(clientKey(new Headers({ "x-forwarded-for": "203.0.113.7, 10.0.0.1" }))).toBe("203.0.113.7");
    expect(clientKey(new Headers())).toBe("local");
  });
});
