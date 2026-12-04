import { beforeEach, describe, expect, it, vi } from "vitest";
import { resetRateLimitsForTests } from "../../../lib/http/rate-limit";
import { getRejectStats, resetRejectStatsForTests } from "../../../lib/http/reject-stats";

const mocks = vi.hoisted(() => ({
  headers: new Headers(),
  upsert: vi.fn(),
}));
vi.mock("next/headers", () => ({ headers: async () => mocks.headers }));
vi.mock("@/lib/db", () => ({ db: { searchStat: { upsert: mocks.upsert } } }));
import { requestTitle } from "./actions";

function form(fields: Record<string, string> = {}) {
  const fd = new FormData();
  for (const [key, value] of Object.entries({ lang: "tr", title: "  Vahşi   Robot ", ...fields })) fd.set(key, value);
  return fd;
}
beforeEach(() => {
  vi.clearAllMocks();
  resetRateLimitsForTests();
  resetRejectStatsForTests();
  mocks.headers = new Headers({ origin: "https://sofo.example", host: "sofo.example" });
});

describe("request title mutation", () => {
  it.each([undefined, "null", "garbage", "https://evil.example", "ftp://sofo.example"])("rejects missing/invalid/cross-site origin %j without recording", async (origin) => {
    if (origin === undefined) mocks.headers.delete("origin"); else mocks.headers.set("origin", origin);
    expect((await requestTitle({ status: "idle" }, form())).status).toBe("error");
    expect(mocks.upsert).not.toHaveBeenCalled();
    expect(getRejectStats().counts.origin).toBeGreaterThan(0);
  });
  it("rejects non-FormData input", async () => {
    expect((await requestTitle({ status: "idle" }, null as unknown as FormData)).status).toBe("error");
    expect(mocks.upsert).not.toHaveBeenCalled();
  });
  it("honeypot submissions get a fake success without any record", async () => {
    const state = await requestTitle({ status: "idle" }, form({ website: "https://spam.example", title: "Spam Title" }));
    expect(state).toEqual({ status: "done", title: "Spam Title" });
    expect(mocks.upsert).not.toHaveBeenCalled();
  });
  it("rejects file payloads instead of recording their object string", async () => {
    const fd = form();
    fd.set("title", new File(["x"], "title.txt"));
    expect((await requestTitle({ status: "idle" }, fd)).status).toBe("error");
    expect((await requestTitle({ status: "idle" }, form({ lang: new File(["x"], "lang.txt") as unknown as string }))).status).toBe("error");
    expect(mocks.upsert).not.toHaveBeenCalled();
  });
  it.each(["a", "x".repeat(101)])("rejects titles outside 2..100 (%j)", async (title) => {
    expect((await requestTitle({ status: "idle" }, form({ title }))).status).toBe("error");
    expect(mocks.upsert).not.toHaveBeenCalled();
    expect(getRejectStats().counts.input).toBeGreaterThan(0);
  });
  it("records the normalized, zero-result aggregate once per accepted request", async () => {
    expect((await requestTitle({ status: "idle" }, form())).status).toBe("done");
    expect(mocks.upsert).toHaveBeenCalledWith({
      where: { day_countryCode_query: { day: expect.any(Date), countryCode: "TR", query: "vahşi robot" } },
      create: { day: expect.any(Date), countryCode: "TR", query: "vahşi robot", count: 1, zeroResults: true },
      update: { count: { increment: 1 }, zeroResults: true },
    });
  });
  it("rate-limits the eleventh request in a minute without recording", async () => {
    for (let i = 0; i < 10; i++) expect((await requestTitle({ status: "idle" }, form({ title: `Title ${i}` }))).status).toBe("done");
    expect(mocks.upsert).toHaveBeenCalledTimes(10);
    const limited = await requestTitle({ status: "idle" }, form({ title: "Overflow" }));
    expect(limited.status).toBe("error");
    if (limited.status === "error") expect(limited.message).toContain("Too many");
    expect(mocks.upsert).toHaveBeenCalledTimes(10);
  });
});
