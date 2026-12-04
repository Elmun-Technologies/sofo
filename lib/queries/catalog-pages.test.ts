import { describe, expect, it } from "vitest";
import { EDITIONS } from "../editions";
import { parseCatalogParams, PAGE_SIZE } from "./catalog-pages";

const edition = EDITIONS.tr!;

describe("parseCatalogParams", () => {
  it("uses unfiltered first-page defaults", () => {
    expect(parseCatalogParams(edition, {})).toEqual({ sort: "popular", page: 1 });
  });

  it("preserves supported filters and takes the first repeated parameter", () => {
    expect(parseCatalogParams(edition, {
      genre: ["Animation", "Drama"], service: "netflix", audio: "dub",
      offer: "free", decade: "2020", sort: "top", page: "2",
    })).toEqual({
      genre: "animation", service: "netflix", audio: "dub", offer: "free",
      decade: 2020, sort: "top", page: 2,
    });
  });

  it("drops unsupported filter values", () => {
    expect(parseCatalogParams(edition, {
      service: "unknown", audio: "guess", offer: "pirate", decade: "2024", sort: "unknown",
    })).toEqual({ sort: "popular", page: 1 });
  });

  it.each(["", " ", "\t", "garbage"])("does not treat an empty or invalid decade %j as before 1990", (decade) => {
    expect(parseCatalogParams(edition, { decade }).decade).toBeUndefined();
  });

  it("keeps the explicit before-1990 filter", () => {
    expect(parseCatalogParams(edition, { decade: "0" }).decade).toBe(0);
  });

  it.each(["Infinity", "-Infinity", "1e309", "1e30", "9007199254740991", "71582790", "NaN", "nope", "", "0", "-5"])("safely normalizes page=%s", (page) => {
    const parsed = parseCatalogParams(edition, { page }).page;
    expect(parsed).toBe(1);
    expect(Number.isSafeInteger((parsed - 1) * PAGE_SIZE)).toBe(true);
  });

  it("preserves valid pagination and rounds down fractional pages", () => {
    expect(parseCatalogParams(edition, { page: "3.7" }).page).toBe(3);
    expect(parseCatalogParams(edition, { page: "71582789" }).page).toBe(71582789);
    expect(parseCatalogParams(edition, { page: ["2", "Infinity"] }).page).toBe(2);
  });
});
