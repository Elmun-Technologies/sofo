import { describe, expect, it } from "vitest";
import type { TitleCard } from "../catalog";
import { getEdition } from "../editions";
import type { OfferView } from "../queries/title";
import { US_EDITION } from "../us/edition";
import { cardOut, editionInfo, eventOut, offerOut, parseServices, rankForTonight } from "./serialize";

const card = (id: number, dub: boolean, sub: boolean): TitleCard => ({
  id, tmdbId: id, type: "movie", slug: `t-${id}`, name: `T${id}`, year: 2024, posterPath: "/p.jpg", backdropPath: null,
  score: 7, genres: ["Animation"], isKids: false, isAnimation: true, services: [{ slug: "netflix", name: "Netflix", logoPath: null }], dub, sub, hasFree: false,
});

const offer = (type: OfferView["type"], price: number | null): OfferView => ({
  id: 1, service: { id: 1, slug: "netflix", name: "Netflix", logoPath: "/sample/lg-netflix.png" }, type, quality: "hd", price, currency: "TRY", planPrice: 149.99,
  url: "https://www.netflix.com/title/1", leavingAt: null, checkedAt: new Date("2026-12-07T06:40:00Z"), audio: { tr: "confirmed_yes" }, subtitle: {},
});

describe("app API v1 serializers", () => {
  it("names the edition's wedge language and its local terms", () => {
    expect(editionInfo(getEdition("tr")!)).toMatchObject({ code: "tr", country: "TR", lang: "tr", dubLabel: "türkçe dublaj", subLabel: "türkçe altyazı" });
    expect(editionInfo(US_EDITION)).toMatchObject({ code: "us", country: "US", lang: "es", dubLabel: "Spanish audio" });
  });

  it("maps cards with TMDB image URLs and keeps sample paths site-relative", () => {
    const out = cardOut(card(1, true, false));
    expect(out.poster).toMatch(/^https:\/\/image\.tmdb\.org\/t\/p\/w342\/p\.jpg$/);
    expect(out).toMatchObject({ dub: true, sub: false, free: false, services: [{ slug: "netflix", name: "Netflix", logo: null }] });
    expect(cardOut({ ...card(2, false, false), posterPath: "/sample/p2.jpg" }).poster).toBe("/sample/p2.jpg");
  });

  it("never shows a plan price as a title's price; rent/buy keep theirs", () => {
    expect(offerOut(offer("subscription", 149.99))).toMatchObject({ price: null, currency: null });
    expect(offerOut(offer("rent", 39.9))).toMatchObject({ price: 39.9, currency: "TRY", checkedAt: "2026-12-07T06:40:00.000Z" });
  });

  it("keeps unlisted languages absent (unknown), never confirmed_no", () => {
    const o = offerOut(offer("subscription", null));
    expect(o.audio).toEqual({ tr: "confirmed_yes" });
    expect(o.subtitle).toEqual({});
  });

  it("reads the language of audio/subtitle events", () => {
    const at = new Date("2026-12-06T00:00:00Z");
    expect(eventOut({ id: "1", type: "audio_added", serviceSlug: "netflix", serviceName: "Netflix", offerType: "subscription", before: null, after: { lang: "tr" }, occurredAt: at })).toEqual({ kind: "audio_added", service: "Netflix", offerType: "subscription", lang: "tr", at: at.toISOString() });
    expect(eventOut({ id: "2", type: "added", serviceSlug: "netflix", serviceName: "Netflix", offerType: null, before: null, after: null, occurredAt: at }).lang).toBeNull();
  });

  it("parses services= leniently: valid unique slugs, at most ten", () => {
    expect(parseServices(null)).toEqual([]);
    expect(parseServices("netflix, Disney-Plus,netflix,,../etc,a b")).toEqual(["netflix", "disney-plus"]);
    expect(parseServices(Array.from({ length: 15 }, (_, i) => `s${i}`).join(","))).toHaveLength(10);
  });

  it("ranks tonight's row dub first, then sub, stable within groups", () => {
    const ranked = rankForTonight([card(1, false, false), card(2, false, true), card(3, true, false), card(4, true, true), card(5, false, true)], 4);
    expect(ranked.map((c) => c.id)).toEqual([3, 4, 2, 5]);
  });
});
