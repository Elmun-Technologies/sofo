import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { applyMigrations, clearDemoData, loadDemoData } from "./d1-setup";
import { EDITIONS } from "./editions";
import { openSqliteFile } from "./sqlite-file";

let database: ReturnType<typeof openSqliteFile>;

beforeEach(() => { database = openSqliteFile(":memory:"); });
afterEach(() => { database.close(); });

async function coreServices() {
  const rows = await database.db.prepare(
    "SELECT s.slug FROM service s JOIN service_country sc ON sc.service_id = s.id WHERE sc.country_code = 'TR'",
  ).all<{ slug: string }>();
  return rows.results.map((r) => r.slug);
}

describe("database setup", () => {
  it("applies migrations only once and includes every core service", async () => {
    expect((await applyMigrations(database.db)).length).toBeGreaterThan(0);
    expect(await applyMigrations(database.db)).toEqual([]);
    expect(await coreServices()).toEqual(expect.arrayContaining(EDITIONS.tr!.coreServices));
  });

  it("preserves core services after loading the older bundled demo snapshot", async () => {
    await applyMigrations(database.db);
    await loadDemoData(database.db);
    expect(await coreServices()).toEqual(expect.arrayContaining(EDITIONS.tr!.coreServices));
    const count = await database.db.prepare("SELECT count(*) AS n FROM title").first<{ n: number }>();
    expect(count!.n).toBeGreaterThan(0);
    // Repeated demo loading must not duplicate or remove reference services.
    await loadDemoData(database.db);
    const services = await coreServices();
    expect(services).toEqual(expect.arrayContaining(EDITIONS.tr!.coreServices));
    expect(new Set(services).size).toBe(services.length);
  });

  it("restores base references when clearing demo data", async () => {
    await applyMigrations(database.db);
    await loadDemoData(database.db);
    await clearDemoData(database.db);
    expect(await coreServices()).toEqual(expect.arrayContaining(EDITIONS.tr!.coreServices));
    expect(await database.db.prepare("SELECT count(*) AS n FROM title").first()).toEqual({ n: 0 });
  });
});
