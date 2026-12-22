import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { applyMigrations } from "../d1-setup";
import { createSqliteClient, setDb, type Db } from "../db";
import { openSqliteFile } from "../sqlite-file";
import { ingestTitleAvailability } from "./apply";
import type { SnapshotOffer, SnapshotTitle } from "./normalize";

const offer = (serviceSlug: string, over: Partial<SnapshotOffer> = {}): SnapshotOffer => ({
  countryCode: "TR",
  serviceSlug,
  type: "subscription",
  quality: "hd",
  price: null,
  currency: null,
  url: `https://example.com/${serviceSlug}`,
  leavingAt: null,
  audio: [{ lang: "tr", status: "confirmed_yes" }],
  subtitle: [],
  ...over,
});

describe("ingestTitleAvailability with a service that is not in the DB", () => {
  let dir: string;
  let client: Db;
  let titleId: number;

  beforeAll(async () => {
    dir = mkdtempSync(join(tmpdir(), "sofo-apply-"));
    const path = join(dir, "test.db");
    const file = openSqliteFile(path);
    await applyMigrations(file.db);
    file.close();
    client = createSqliteClient(path);
    setDb(client);
    const title = await client.title.create({
      data: { tmdbId: 1, type: "tv", originalTitle: "Test", originalLang: "tr", genres: "[]", seasons: { create: { number: 1 } } },
    });
    titleId = title.id;
  });

  afterAll(async () => {
    setDb(undefined);
    await client.$disconnect();
    rmSync(dir, { recursive: true, force: true });
  });

  // Gain comes first: before the fix it threw and Netflix was never written.
  const snapshot = (url?: string): SnapshotTitle => {
    const offers = [offer("gain"), offer("netflix", url ? { url } : {})];
    return { tmdbId: 1, type: "tv", countryCode: "TR", offers, seasons: [{ number: 1, offers }] } as SnapshotTitle;
  };

  it("writes the known service and reports the ignored one", async () => {
    const res = await ingestTitleAvailability(snapshot(), { now: new Date("2026-12-22T00:00:00Z") });
    expect(res.created).toBe(2); // title level + season 1
    expect(res.note).toContain("gain");
    const rows = await client.offer.findMany({ where: { titleId }, include: { service: true } });
    expect(rows.map((r) => r.service.slug)).toEqual(["netflix", "netflix"]);
  });

  it("is idempotent, refreshes checkedAt and still applies later changes", async () => {
    const later = new Date("2026-12-23T00:00:00Z");
    const again = await ingestTitleAvailability(snapshot(), { now: later });
    expect(again).toMatchObject({ created: 0, updated: 0, deactivated: 0, events: 0, unchanged: 2 });
    const rows = await client.offer.findMany({ where: { titleId } });
    expect(rows.every((r) => r.checkedAt.getTime() === later.getTime())).toBe(true);

    const changed = await ingestTitleAvailability(snapshot("https://example.com/new"), { now: later });
    expect(changed).toMatchObject({ created: 0, updated: 2, deactivated: 0 });
  });
});
