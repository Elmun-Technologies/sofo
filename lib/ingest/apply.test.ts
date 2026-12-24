import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { openTempDb } from "../testing/temp-db";
import { ingestTitleAvailability } from "./apply";
import type { SnapshotOffer, SnapshotTitle } from "./normalize";

let t: Awaited<ReturnType<typeof openTempDb>>;
beforeEach(async () => {
  t = await openTempDb();
  await t.db.title.create({ data: { tmdbId: 1, type: "movie", originalTitle: "Test", originalLang: "en", genres: "[]" } });
});
afterEach(() => t.close());

const offer = (serviceSlug: string): SnapshotOffer => ({
  countryCode: "TR", serviceSlug, type: "subscription", quality: "hd", price: null, currency: null,
  url: `https://example.com/${serviceSlug}`, leavingAt: null, audio: [{ lang: "tr", status: "confirmed_yes" }], subtitle: [],
});
const snapshot = (...slugs: string[]): SnapshotTitle => ({ tmdbId: 1, type: "movie", countryCode: "TR", offers: slugs.map(offer) });

describe("ingestTitleAvailability with a service we do not list", () => {
  it("writes the known offers and reports the unknown service instead of failing the title", async () => {
    const result = await ingestTitleAvailability(snapshot("netflix", "gain"));
    expect(result).toMatchObject({ created: 1, unknownServices: ["gain"] });
    const offers = await t.db.offer.findMany({ include: { service: true } });
    expect(offers.map((o) => o.service.slug)).toEqual(["netflix"]);
  });

  it("stays idempotent and still deactivates offers that disappeared", async () => {
    await ingestTitleAvailability(snapshot("netflix", "gain"));
    expect(await ingestTitleAvailability(snapshot("netflix", "gain"))).toMatchObject({ created: 0, updated: 0, deactivated: 0, events: 0, unchanged: 1 });
    expect(await ingestTitleAvailability(snapshot("gain"))).toMatchObject({ deactivated: 1, events: 1 });
    expect(await t.db.offer.count({ where: { isActive: true } })).toBe(0);
  });

  it("does not add the field when every service is listed", async () => {
    expect(await ingestTitleAvailability(snapshot("netflix"))).not.toHaveProperty("unknownServices");
  });
});
