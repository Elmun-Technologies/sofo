import { describe, expect, it } from "vitest";
import { createJsonStorage, isStringArray, isBoolean, isNullableString, isRecord } from "./json-storage";
import { isPrefs } from "./prefs";
import { isSavedTitles } from "./watchlist";

function setup() {
  const disk = new Map<string, string>();
  let readBlocked = false;
  let writeBlocked = false;
  const storage = createJsonStorage(() => ({
    getItem: (key) => {
      if (readBlocked) throw new Error("SecurityError");
      return disk.get(key) ?? null;
    },
    setItem: (key, value) => {
      if (writeBlocked) throw new Error("QuotaExceededError");
      disk.set(key, value);
    },
  }));
  return { disk, storage, blockRead: () => { readBlocked = true; }, blockWrite: () => { writeBlocked = true; } };
}

const empty: string[] = [];

describe("JSON storage", () => {
  it("returns a stable fallback for a missing key", () => {
    const { storage } = setup();
    expect(storage.read("test", empty, isStringArray)).toBe(empty);
    expect(storage.read("test", empty, isStringArray)).toBe(empty);
  });

  it.each(["{broken", "null", "{}", "42", '["ok",1]'])("rejects malformed or wrong-shaped arrays: %s", (raw) => {
    const { disk, storage } = setup();
    disk.set("test", raw);
    expect(storage.read("test", empty, isStringArray)).toBe(empty);
  });

  it("caches valid arrays by reference and observes external storage changes", () => {
    const { disk, storage } = setup();
    disk.set("test", '["one"]');
    const first = storage.read("test", empty, isStringArray);
    expect(first).toEqual(["one"]);
    expect(storage.read("test", empty, isStringArray)).toBe(first);
    disk.set("test", '["two"]');
    expect(storage.read("test", empty, isStringArray)).toEqual(["two"]);
    disk.delete("test");
    expect(storage.read("test", empty, isStringArray)).toBe(empty);
  });

  it("persists functional updates", () => {
    const { disk, storage } = setup();
    storage.write("test", empty, ["one"], isStringArray);
    storage.write("test", empty, (previous) => [...previous, "two"], isStringArray);
    expect(disk.get("test")).toBe('["one","two"]');
    expect(storage.read("test", empty, isStringArray)).toEqual(["one", "two"]);
  });

  it("survives a blocked localStorage getter", () => {
    const storage = createJsonStorage(() => { throw new Error("SecurityError"); });
    expect(storage.read("test", empty, isStringArray)).toBe(empty);
    storage.write("test", empty, ["one"], isStringArray);
    expect(storage.read("test", empty, isStringArray)).toEqual(["one"]);
    storage.write("test", empty, (previous) => [...previous, "two"], isStringArray);
    expect(storage.read("test", empty, isStringArray)).toEqual(["one", "two"]);
  });

  it("keeps a value in memory when getItem becomes blocked", () => {
    const { storage, blockRead } = setup();
    storage.write("test", empty, ["one"], isStringArray);
    blockRead();
    expect(storage.read("test", empty, isStringArray)).toEqual(["one"]);
  });

  it("keeps updates in memory when storage is full, until an external change", () => {
    const { storage, disk, blockWrite } = setup();
    disk.set("test", '["old"]');
    blockWrite();
    storage.write("test", empty, (previous) => [...previous, "new"], isStringArray);
    expect(disk.get("test")).toBe('["old"]');
    expect(storage.read("test", empty, isStringArray)).toEqual(["old", "new"]);
    storage.write("test", empty, (previous) => [...previous, "again"], isStringArray);
    expect(storage.read("test", empty, isStringArray)).toEqual(["old", "new", "again"]);
    disk.set("test", '["other-tab"]');
    expect(storage.read("test", empty, isStringArray)).toEqual(["other-tab"]);
  });

  it("preserves deliberately stored null", () => {
    const { disk, storage } = setup();
    disk.set("test", "null");
    expect(storage.read<string | null>("test", "fallback", isNullableString)).toBeNull();
  });
});

describe("stored-data validators", () => {
  it("distinguishes records, arrays and scalar settings", () => {
    expect(isRecord(null)).toBe(false);
    expect(isRecord([])).toBe(false);
    expect(isBoolean("true")).toBe(false);
    expect(isBoolean(false)).toBe(true);
    expect(isNullableString({})).toBe(false);
  });

  it("validates preferences before any component reads services", () => {
    expect(isPrefs(null)).toBe(false);
    expect(isPrefs({ onboarded: true, audio: "dub", services: null })).toBe(false);
    expect(isPrefs({ onboarded: true, audio: "unknown", services: [] })).toBe(false);
    expect(isPrefs({ onboarded: true, audio: "sub", services: ["netflix"] })).toBe(true);
  });

  it("rejects malformed saved-title items and optional properties", () => {
    const item = { id: 1, type: "movie", slug: "test", name: "Test", posterPath: null, year: 2024, addedAt: "2026-12-04" };
    expect(isSavedTitles([])).toBe(true);
    expect(isSavedTitles([item])).toBe(true);
    expect(isSavedTitles([null])).toBe(false);
    expect(isSavedTitles([{ ...item, id: "1" }])).toBe(false);
    expect(isSavedTitles([{ ...item, name: null }])).toBe(false);
    expect(isSavedTitles([{ ...item, alerts: {} }])).toBe(false);
    expect(isSavedTitles([{ ...item, watched: "yes" }])).toBe(false);
  });
});
