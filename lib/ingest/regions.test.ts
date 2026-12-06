import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { catalogIdsFor } from "./normalize";
import { getRegion, REGIONS, regionByCountry, US_REGION } from "./regions";

const migration = (name: string) => readFileSync(path.join(process.cwd(), "migrations", name), "utf8");

describe("ingest regions", () => {
  it("has unique codes and countries, TR edition first", () => {
    expect(new Set(REGIONS.map((r) => r.code)).size).toBe(REGIONS.length);
    expect(new Set(REGIONS.map((r) => r.country)).size).toBe(REGIONS.length);
    expect(getRegion("TR")?.hasPages).toBe(true);
    expect(getRegion("us")).toBe(US_REGION);
    expect(regionByCountry("us")).toBe(US_REGION);
    expect(getRegion("fr")).toBeUndefined();
  });

  it("maps every region service to a Streaming Availability catalog", () => {
    for (const region of REGIONS) expect(catalogIdsFor(region.services)).toHaveLength(region.services.length);
  });

  it("keeps the US region data-only and English-only", () => {
    expect(US_REGION.hasPages).toBe(false);
    expect(US_REGION.metadataLangs).toEqual(["en"]);
    expect(US_REGION.titleFile).not.toBe(getRegion("tr")?.titleFile);
  });

  it("has a service row and a US service_country row for every US service (migration 0005)", () => {
    const sql = migration("0002_base_services.sql") + migration("0005_us_services.sql");
    const us = migration("0005_us_services.sql");
    for (const slug of US_REGION.services) {
      expect(sql, `service ${slug}`).toContain(`'${slug}'`);
      expect(us, `service_country US ${slug}`).toMatch(new RegExp(`'${slug}'`));
    }
  });
});
