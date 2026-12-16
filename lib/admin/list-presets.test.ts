import { describe, expect, it } from "vitest";
import { EDITIONS } from "../editions";
import { findPreset, matchesPreset, MIN_LIST_ITEMS, presetsFor, rankCandidates, type PresetCandidate } from "./list-presets";

const base: PresetCandidate = {
  id: 1,
  type: "tv",
  originalLang: "ko",
  genres: ["Drama"],
  isAnimation: false,
  popularity: 10,
  confirmed: { audio: ["netflix"], subtitle: ["netflix"] },
};

describe("list presets", () => {
  const tr = EDITIONS.tr!;
  const korea = findPreset(tr, "kore-dizileri-netflix")!;

  it("has unique slugs per edition and a sane minimum", () => {
    for (const e of Object.values(EDITIONS)) {
      const slugs = presetsFor(e).map((p) => p.slug);
      expect(new Set(slugs).size).toBe(slugs.length);
    }
    expect(MIN_LIST_ITEMS).toBeGreaterThan(0);
  });

  it("needs a confirmed dub on the named service", () => {
    expect(matchesPreset(base, korea)).toBe(true);
    expect(matchesPreset({ ...base, confirmed: { audio: ["prime-video"], subtitle: [] } }, korea)).toBe(false);
    expect(matchesPreset({ ...base, confirmed: { audio: [], subtitle: ["netflix"] } }, korea)).toBe(false);
  });

  it("checks type, origin language, genre and animation", () => {
    expect(matchesPreset({ ...base, type: "movie" }, korea)).toBe(false);
    expect(matchesPreset({ ...base, originalLang: "ja" }, korea)).toBe(false);
    const action = findPreset(tr, "aksiyon-filmleri")!;
    expect(matchesPreset({ ...base, type: "movie", genres: ["Action"], confirmed: { audio: ["disney-plus"], subtitle: [] } }, action)).toBe(true);
    expect(matchesPreset({ ...base, type: "movie", genres: ["Drama"] }, action)).toBe(false);
    const anime = findPreset(tr, "anime")!;
    expect(matchesPreset({ ...base, originalLang: "ja", isAnimation: false }, anime)).toBe(false);
    expect(matchesPreset({ ...base, originalLang: "ja", isAnimation: true }, anime)).toBe(true);
  });

  it("ranks by popularity, unknown last", () => {
    const list = [
      { ...base, id: 3, popularity: null },
      { ...base, id: 2, popularity: 50 },
      { ...base, id: 4, popularity: 5 },
      { ...base, id: 5, originalLang: "ja" },
    ];
    expect(rankCandidates(list, korea).map((c) => c.id)).toEqual([2, 4, 3]);
  });
});
