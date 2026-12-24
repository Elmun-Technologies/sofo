import { describe, expect, it } from "vitest";
import { getEdition, READY_EDITIONS } from "../editions";
import { homeCopy, titleDescription, titleTag } from "./edition-copy";

const tr = getEdition("tr")!;
const en = getEdition("en")!;
const base = { name: "Frieren", year: 2023, originalLang: "ja", services: ["Crunchyroll"], dubServices: [] as string[] };

describe("titleTag", () => {
  it("TR follows 'nereden izlenir' and only says 'var' when a dub is confirmed", () => {
    expect(titleTag(tr, base)).toBe("Frieren (2023) nereden izlenir? Türkçe dublaj var mı?");
    expect(titleTag(tr, { ...base, dubServices: ["Netflix"] })).toBe("Frieren (2023) nereden izlenir? Türkçe dublaj var");
  });
  it("EN asks about an English dub only for foreign titles", () => {
    expect(titleTag(en, base)).toBe("Where to watch Frieren (2023): is there an English dub?");
    expect(titleTag(en, { ...base, dubServices: ["Crunchyroll"] })).toBe("Where to watch Frieren (2023) with English dub");
    expect(titleTag(en, { ...base, name: "Dune", originalLang: "en" })).toBe("Where to watch Dune (2023): streaming in the US");
    expect(titleTag(en, { ...base, name: "Dune", originalLang: "en", services: [] })).toBe("Where to watch Dune (2023)");
  });
});

describe("titleDescription", () => {
  it("never claims an unconfirmed English dub", () => {
    expect(titleDescription(en, base)).toContain("No service confirms an English dub yet.");
    expect(titleDescription(en, { ...base, services: [] })).toContain("isn't streaming legally");
  });
});

describe("FR, DE and ES copy", () => {
  const base = { name: "Dune", year: 2021, originalLang: "en", services: ["Netflix"], dubServices: [] as string[] };
  it.each(Object.values(READY_EDITIONS))("$code never claims an unconfirmed dub and drops the question for local originals", (e) => {
    const unconfirmed = titleTag(e, base) + titleDescription(e, base);
    const confirmed = titleTag(e, { ...base, dubServices: ["Netflix"] });
    expect(titleTag(e, base)).toContain("?");
    expect(confirmed).not.toBe(titleTag(e, base));
    expect(unconfirmed).toMatch(/non confirmée|nicht bestätigt|sin confirmar/);
    expect(titleTag(e, { ...base, originalLang: e.contentLang })).not.toMatch(/VF|Deutsch|español/);
    expect(titleDescription(e, { ...base, services: [] })).not.toContain("undefined");
    expect(homeCopy(e, "zuu").introMore).toBeTruthy();
  });
});
