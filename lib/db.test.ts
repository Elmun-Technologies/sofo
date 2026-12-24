import { expect, it } from "vitest";
import { getEdition } from "./editions";
import { getPageInventory } from "./seo/pages";
import { openTempDb } from "./testing/temp-db";

it("loads relations for more titles than Prisma's default 999-value chunk", async () => {
  const t = await openTempDb();
  try {
    const n = 1100;
    const ids = Array.from({ length: n }, (_, i) => i + 1);
    await t.db.title.createMany({ data: ids.map((id) => ({ id, tmdbId: id, type: "movie" as const, originalTitle: `T${id}`, originalLang: "en", year: 2020, posterPath: "/p.jpg" })) });
    await t.db.titleLocalization.createMany({ data: ids.map((id) => ({ titleId: id, lang: "tr", name: `T${id}`, overview: "o", slug: `t-${id}` })) });
    const service = await t.db.service.findFirstOrThrow({ where: { slug: "netflix" } });
    await t.db.offer.createMany({ data: ids.map((id) => ({ titleId: id, countryCode: "TR", serviceId: service.id, type: "subscription" as const, url: "https://x.test", source: "t", checkedAt: new Date() })) });
    const pages = await getPageInventory(getEdition("tr")!);
    expect(pages.filter((p) => p.type === "title" && p.index)).toHaveLength(n);
  } finally {
    await t.close();
  }
});
