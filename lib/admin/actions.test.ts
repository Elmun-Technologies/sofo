import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  headers: new Headers(),
  db: {
    errorReport: { findUnique: vi.fn(), update: vi.fn() },
    title: { findUnique: vi.fn(), update: vi.fn() },
    list: { findUnique: vi.fn(), create: vi.fn(), update: vi.fn() },
    listItem: { findUnique: vi.fn(), findMany: vi.fn(), deleteMany: vi.fn(), count: vi.fn(), updateMany: vi.fn(), update: vi.fn() },
    $transaction: vi.fn(),
  },
  revalidate: vi.fn(),
}));
vi.mock("next/headers", () => ({ headers: async () => mocks.headers }));
vi.mock("next/cache", () => ({ revalidatePath: mocks.revalidate }));
vi.mock("next/navigation", () => ({ redirect: vi.fn() }));
vi.mock("../db", () => ({ db: mocks.db }));
import * as actions from "./actions";
import { requireAdmin } from "./guard";
import { getRejectStats, resetRejectStatsForTests } from "../http/reject-stats";

const allActions = Object.entries(actions);
function form(fields: Record<string, string> = {}) {
  const fd = new FormData();
  for (const [key, value] of Object.entries(fields)) fd.set(key, value);
  return fd;
}
function expectNoDb() {
  for (const model of Object.values(mocks.db)) {
    if (typeof model === "function") expect(model).not.toHaveBeenCalled();
    else for (const method of Object.values(model)) expect(method).not.toHaveBeenCalled();
  }
}
beforeEach(() => {
  vi.resetAllMocks();
  resetRejectStatsForTests();
  vi.stubEnv("NODE_ENV", "production");
  vi.stubEnv("ADMIN_USER", "admin");
  vi.stubEnv("ADMIN_PASSWORD", "secret");
  mocks.headers = new Headers({ host: "sofo.example", origin: "https://sofo.example", authorization: `Basic ${btoa("admin:secret")}` });
});
afterEach(() => vi.unstubAllEnvs());

describe("every admin mutation authorizes before reading or writing data", () => {
  it.each(allActions)("%s rejects unauthenticated callers", async (_name, action) => {
    mocks.headers.delete("authorization");
    await expect(action(null, form())).rejects.toThrow("Unauthorized");
    expectNoDb();
    expect(getRejectStats().counts.auth).toBeGreaterThan(0);
  });
  it.each(allActions)("%s rejects non-FormData input", async (_name, action) => {
    expect((await action(null, null as unknown as FormData))?.ok).toBe(false);
    expectNoDb();
  });
  it.each(allActions)("%s rejects missing Origin even with correct credentials", async (_name, action) => {
    mocks.headers.delete("origin");
    await expect(action(null, form())).rejects.toThrow("Invalid request");
    expectNoDb();
    expect(getRejectStats().counts.origin).toBeGreaterThan(0);
  });
  it.each(["null", "bad-origin", "https://evil.example", "ftp://sofo.example"])("guard rejects origin %s", async (origin) => {
    mocks.headers.set("origin", origin);
    await expect(requireAdmin()).rejects.toThrow("Invalid request");
  });
  it("accepts a matching public reverse-proxy host", async () => {
    mocks.headers.set("host", "internal:3000");
    mocks.headers.set("x-forwarded-host", "sofo.example");
    await expect(requireAdmin()).resolves.toBeUndefined();
  });
});

describe("admin mutation input and membership", () => {
  it.each(allActions.filter(([name]) => name !== "createList"))("%s rejects overflowing IDs before DB", async (_name, action) => {
    const result = await action(null, form({ id: "2147483648", titleId: "2147483648", listId: "2147483648", tmdbId: "123", status: "fixed", dir: "up" }));
    expect(result?.ok).toBe(false);
    expectNoDb();
  });
  it("rejects fabricated TMDB hosts rather than extracting an embedded id", async () => {
    const result = await actions.linkTmdbId(null, form({ titleId: "1", tmdbId: "https://evilthemoviedb.org/movie/123" }));
    expect(result?.ok).toBe(false);
    expectNoDb();
  });
  it("refuses to remove an absent list item without any normalization or unpublishing", async () => {
    mocks.db.listItem.findUnique.mockResolvedValue(null);
    mocks.db.listItem.deleteMany.mockResolvedValue({ count: 0 });
    mocks.db.listItem.findMany.mockResolvedValue([]);
    mocks.db.listItem.count.mockResolvedValue(0);
    mocks.db.$transaction.mockResolvedValue([]);
    const result = await actions.removeListItem(null, form({ listId: "123", titleId: "1" }));
    expect(result?.ok).toBe(false);
    expect(mocks.db.listItem.deleteMany).not.toHaveBeenCalled();
    expect(mocks.db.listItem.findMany).not.toHaveBeenCalled();
    expect(mocks.db.list.update).not.toHaveBeenCalled();
  });
  it("does not normalize a list when asked to move a nonmember", async () => {
    mocks.db.listItem.findUnique.mockResolvedValue(null);
    mocks.db.listItem.findMany.mockResolvedValue([{ titleId: 5, position: 8 }]);
    mocks.db.$transaction.mockResolvedValue([]);
    const result = await actions.moveListItem(null, form({ listId: "1", titleId: "2", dir: "up" }));
    expect(result?.ok).toBe(false);
    expect(mocks.db.listItem.findMany).not.toHaveBeenCalled();
    expect(mocks.db.$transaction).not.toHaveBeenCalled();
  });
  it("requires a real edition before creating lists", async () => {
    expect((await actions.createList(null, form({ lang: "xx", country: "TR", name: "Test list" })))?.ok).toBe(false);
    expectNoDb();
  });
  it("prevents publishing lists without an intro or any items", async () => {
    mocks.db.list.findUnique.mockResolvedValueOnce({ id: 1, lang: "tr", _count: { items: 0 } }).mockResolvedValueOnce(null);
    expect((await actions.saveList(null, form({ id: "1", name: "Test list", slug: "test-list", intro: "x".repeat(40), published: "on" })))?.ok).toBe(false);
    expect(mocks.db.list.update).not.toHaveBeenCalled();
  });
  it("validates report status before DB and records resolution timestamps", async () => {
    expect((await actions.setReportStatus(null, form({ id: "1", status: "invented" })))?.ok).toBe(false);
    expectNoDb();
    mocks.db.errorReport.findUnique.mockResolvedValue({ id: 1 });
    expect((await actions.setReportStatus(null, form({ id: "1", status: "fixed" })))?.ok).toBe(true);
    expect(mocks.db.errorReport.update).toHaveBeenLastCalledWith({ where: { id: 1 }, data: { status: "fixed", resolvedAt: expect.any(Date) } });
    await actions.setReportStatus(null, form({ id: "1", status: "rechecking" }));
    expect(mocks.db.errorReport.update).toHaveBeenLastCalledWith({ where: { id: 1 }, data: { status: "rechecking", resolvedAt: null } });
  });
});
