import { beforeEach, describe, expect, it, vi } from "vitest";
import { resetRateLimitsForTests } from "../../lib/http/rate-limit";
import { getRejectStats, resetRejectStatsForTests } from "../../lib/http/reject-stats";

const mocks = vi.hoisted(() => ({
  headers: new Headers(),
  title: vi.fn(), offer: vi.fn(), create: vi.fn(),
}));
vi.mock("next/headers", () => ({ headers: async () => mocks.headers }));
vi.mock("@/lib/db", () => ({ db: {
  title: { findUnique: mocks.title }, offer: { findFirst: mocks.offer }, errorReport: { create: mocks.create },
} }));
import { submitReport } from "./report";

function form(fields: Record<string, string> = {}) {
  const fd = new FormData();
  for (const [key, value] of Object.entries({ titleId: "1", kind: "other", note: "  Check this  ", ...fields })) fd.set(key, value);
  return fd;
}
beforeEach(() => {
  vi.clearAllMocks();
  resetRateLimitsForTests();
  resetRejectStatsForTests();
  mocks.headers = new Headers({ origin: "https://sofo.example", host: "sofo.example" });
  mocks.title.mockResolvedValue({ id: 1 });
  mocks.offer.mockResolvedValue({ id: 2 });
  mocks.create.mockResolvedValue({ id: 1 });
});

describe("public report mutation", () => {
  it.each([undefined, "null", "not-a-url", "https://evil.example", "ftp://sofo.example"])("rejects missing/invalid/cross-site origin %j without touching DB", async (origin) => {
    if (origin === undefined) mocks.headers.delete("origin"); else mocks.headers.set("origin", origin);
    expect((await submitReport(null, form()))?.ok).toBe(false);
    expect(mocks.title).not.toHaveBeenCalled();
    expect(mocks.create).not.toHaveBeenCalled();
    expect(getRejectStats().counts.origin).toBeGreaterThan(0);
  });
  it.each(["0", "-1", "1.5", "1e30", "2147483648", "0x1", "", "NaN"])("rejects invalid title id %j before DB", async (titleId) => {
    expect((await submitReport(null, form({ titleId })))?.ok).toBe(false);
    expect(mocks.title).not.toHaveBeenCalled();
  });
  it.each(["0", "-1", "1.5", "2147483648", "Infinity", "oops"])("rejects invalid explicit offer id %j before DB", async (offerId) => {
    expect((await submitReport(null, form({ offerId })))?.ok).toBe(false);
    expect(mocks.title).not.toHaveBeenCalled();
  });
  it("does not silently change an unrelated offer report into a generic report", async () => {
    mocks.offer.mockResolvedValue(null);
    expect((await submitReport(null, form({ offerId: "2" })))?.ok).toBe(false);
    expect(mocks.create).not.toHaveBeenCalled();
  });
  it("rejects files instead of storing their coerced object string", async () => {
    const fd = form();
    fd.set("note", new File(["payload"], "note.txt"));
    expect((await submitReport(null, fd))?.ok).toBe(false);
    expect(mocks.create).not.toHaveBeenCalled();
    expect(getRejectStats().counts.input).toBe(1);
  });
  it("rejects unknown kinds and unknown titles", async () => {
    expect((await submitReport(null, form({ kind: "invented" })))?.ok).toBe(false);
    expect(mocks.title).not.toHaveBeenCalled();
    mocks.title.mockResolvedValue(null);
    expect((await submitReport(null, form()))?.ok).toBe(false);
    expect(mocks.create).not.toHaveBeenCalled();
  });
  it("creates a title-level report with trimmed, bounded plain text", async () => {
    expect((await submitReport(null, form({ note: "  " + "a".repeat(550) })))?.ok).toBe(true);
    expect(mocks.create).toHaveBeenCalledWith({ data: { titleId: 1, offerId: null, kind: "other", note: "a".repeat(500) } });
  });
  it("only attaches an offer belonging to this title", async () => {
    expect((await submitReport(null, form({ offerId: "2" })))?.ok).toBe(true);
    expect(mocks.offer).toHaveBeenCalledWith({ where: { id: 2, titleId: 1 }, select: { id: true } });
    expect(mocks.create).toHaveBeenCalledWith({ data: { titleId: 1, offerId: 2, kind: "other", note: "Check this" } });
  });
  it("rate-limits the eleventh report in a minute before any DB access", async () => {
    for (let i = 0; i < 10; i++) expect((await submitReport(null, form({ note: `sonov-${i}` })))?.ok).toBe(true);
    expect(mocks.create).toHaveBeenCalledTimes(10);
    expect((await submitReport(null, form({ note: "overflow" })))?.message).toContain("Too many");
    expect(mocks.title).toHaveBeenCalledTimes(10);
    expect(mocks.create).toHaveBeenCalledTimes(10);
    expect(getRejectStats().counts.rate_limit).toBe(1);
  });
  it("supports the public host supplied by a reverse proxy", async () => {
    mocks.headers.set("host", "internal:3000");
    mocks.headers.set("x-forwarded-host", "sofo.example");
    expect((await submitReport(null, form()))?.ok).toBe(true);
  });
});
