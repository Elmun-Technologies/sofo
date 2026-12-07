import { beforeEach, describe, expect, it, vi } from "vitest";
import { memoryStorage } from "./test-storage";

const store = memoryStorage();
vi.mock("@react-native-async-storage/async-storage", () => ({ default: store }));
const { MAX_AGE_MS, clearCache, readCache, touchIndex, writeCache } = await import("./cache");

describe("offline cache", () => {
  beforeEach(() => store.map.clear());

  it("index: most recent first, unique, oldest dropped past the limit", () => {
    expect(touchIndex(["a", "b", "c"], "b", 3)).toEqual({ keep: ["b", "a", "c"], drop: [] });
    expect(touchIndex(["a", "b", "c"], "d", 3)).toEqual({ keep: ["d", "a", "b"], drop: ["c"] });
  });

  it("round trip keeps the saved time; too old or broken entries are not shown", async () => {
    const t0 = new Date("2026-12-07T10:00:00Z");
    await writeCache("tr/tv/arcane", { name: "Arcane" }, t0);
    expect(await readCache("tr/tv/arcane", t0.getTime() + 60_000)).toEqual({ savedAt: t0.toISOString(), data: { name: "Arcane" } });
    expect(await readCache("tr/tv/arcane", t0.getTime() + MAX_AGE_MS + 1)).toBeNull();
    store.map.set("sofo.cache.v1:broken", "{not json");
    expect(await readCache("broken")).toBeNull();
    expect(await readCache("missing")).toBeNull();
  });

  it("evicts beyond 20 entries, even when writes overlap", async () => {
    await Promise.all(Array.from({ length: 25 }, (_, i) => writeCache(`k${i}`, i)));
    const index = JSON.parse(store.map.get("sofo.cache.v1:index")!) as string[];
    expect(index).toHaveLength(20);
    expect(new Set(index).size).toBe(20);
    const entries = [...store.map.keys()].filter((k) => k !== "sofo.cache.v1:index");
    expect(entries.sort()).toEqual(index.map((k) => `sofo.cache.v1:${k}`).sort());
  });

  it("skips oversized responses and clears everything on reset", async () => {
    await writeCache("big", "x".repeat(500_000));
    expect(await readCache("big")).toBeNull();
    await writeCache("a", 1);
    await clearCache();
    expect(store.map.size).toBe(0);
  });
});
