import { describe, expect, it } from "vitest";
import { answerUs, serviceList, type AskOffer } from "./us-answer";

const o = (serviceSlug: string, serviceName: string, type: string, audio: string[] = ["en"], subtitles: string[] = ["en"]): AskOffer => ({
  serviceSlug, serviceName, type, url: `https://example.com/${serviceSlug}`, audio, subtitles,
});
const disney = o("disney-plus", "Disney+", "subscription", ["en", "es"], ["en", "es"]);
const pluto = o("pluto-tv", "Pluto TV", "ads");
const apple = o("apple-tv", "Apple TV", "rent", ["en", "fr"]);
const none = { free: false };

describe("answerUs", () => {
  it("yes: every condition met, cheapest first", () => {
    const a = answerUs("Encanto", [disney, pluto], { ...none, service: "disney-plus", language: { lang: "es", kind: "audio" } });
    expect(a).toMatchObject({ kind: "yes", sentence: "Yes — Encanto is on Disney+ in the United States, with Spanish audio." });
    expect(answerUs("Encanto", [disney, pluto], none).sentence).toBe("Yes — Encanto is on Pluto TV and Disney+ in the United States.");
    expect(answerUs("Encanto", [disney, pluto], { free: true }).sentence).toBe("Yes — Encanto is free to watch on Pluto TV in the United States.");
  });

  it("service asked but the title isn't there: says where it is", () => {
    const a = answerUs("Encanto", [disney, pluto], { ...none, service: "netflix" });
    expect(a).toMatchObject({ kind: "no", sentence: "We don't see Encanto on Netflix in the United States. It's on Pluto TV and Disney+." });
    expect(a.offers.map((x) => x.serviceSlug)).toEqual(["pluto-tv", "disney-plus"]);
  });

  it("free asked but only paid offers", () => {
    expect(answerUs("Coco", [disney, apple], { free: true }).sentence).toBe("Coco isn't free on any service we check in the United States. It's on Disney+ and Apple TV.");
  });

  it("language missing: never 'not available' — 'doesn't confirm', and who does", () => {
    const a = answerUs("Encanto", [disney, pluto], { free: true, language: { lang: "es", kind: "audio" } });
    expect(a.kind).toBe("no");
    expect(a.sentence).toBe("Encanto is on Pluto TV in the United States, but Pluto TV doesn't confirm Spanish audio for it. Disney+ does.");
    expect(answerUs("Up", [pluto, apple], { free: false, language: { lang: "es", kind: "audio" } }).sentence).toBe(
      "Up is on Pluto TV and Apple TV in the United States, but no service confirms Spanish audio for it.",
    );
    expect(answerUs("Up", [pluto, apple, disney], { free: false, service: "pluto-tv", language: { lang: "ja", kind: "subtitle" } }).sentence).toBe(
      "Up is on Pluto TV in the United States, but Pluto TV doesn't confirm Japanese subtitles for it.",
    );
  });

  it("no offers at all", () => {
    expect(answerUs("Nope", [], none)).toMatchObject({ kind: "no", offers: [] });
  });

  it("serviceList", () => {
    const n = (name: string) => o(name, name, "subscription");
    expect(serviceList([n("A")])).toBe("A");
    expect(serviceList([n("A"), n("B"), n("C")])).toBe("A, B and C");
    expect(serviceList([n("A"), n("B"), n("C"), n("D")])).toBe("A, B and 2 more");
  });
});
