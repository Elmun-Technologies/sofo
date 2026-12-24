import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { getEdition } from "../editions";
import { openTempDb } from "../testing/temp-db";
import { describeAsk, parseAsk } from "./parse";
import { runAsk } from "./query";

let t: Awaited<ReturnType<typeof openTempDb>>;
beforeAll(async () => {
  t = await openTempDb({ demo: true });
});
afterAll(() => t.close());

const e = getEdition("tr")!;
const ask = (q: string) => {
  const i = parseAsk(q, { contentLang: "tr", services: e.coreServices });
  return runAsk(e, i, describeAsk(i, (s) => s).map((x) => x.key));
};

describe("runAsk on the sample catalogue", () => {
  it("returns only titles that satisfy every filter on one offer", async () => {
    const r = await ask("Netflix'te türkçe dublaj dizi");
    expect(r.relaxed).toBeNull();
    expect(r.cards.length).toBeGreaterThan(0);
    for (const c of r.cards) {
      expect(c.type).toBe("tv");
      expect(c.dub).toBe(true);
      expect(c.services.map((s) => s.slug)).toContain("netflix");
    }
  });

  it("finds similar titles and leaves the reference out", async () => {
    const r = await ask("Vahşi Robot gibi film");
    expect(r.reference).toBe("Vahşi Robot");
    expect(r.cards.length).toBeGreaterThan(0);
    expect(r.cards.map((c) => c.name)).not.toContain("Vahşi Robot");
    expect(r.cards.every((c) => c.isAnimation)).toBe(true);
  });

  it("says which filter was dropped when nothing fits everything", async () => {
    const r = await ask("Netflix dizi 1950 öncesi");
    expect(r.relaxed).toBe("years");
    expect(r.cards.length).toBeGreaterThan(0);
  });

  it("never widens a request for children", async () => {
    const r = await ask("çocuklarla korku filmi");
    expect(r.cards.every((c) => c.isKids)).toBe(true);
  });

  it("returns nothing when it understood nothing", async () => {
    expect(await ask("zebra blorp")).toEqual({ cards: [], reference: null, relaxed: null });
  });
});
