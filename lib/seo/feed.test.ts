import { describe, expect, it, vi } from "vitest";
import { getEdition } from "../editions";
import type { CalendarItem } from "../queries/value-pages";
import { parseFeedFile, pickFeedItems, renderFeed } from "./feed";
import { changedPaths, indexNowKey, submitIndexNow } from "./indexnow";
import type { PageEntry } from "./pages";

const e = getEdition("tr")!;
const item = (kind: CalendarItem["kind"], name = "Tom & <Jerry>\u0001") =>
  ({ key: `${kind}-1-2`, kind, day: "2026-12-24", date: new Date("2026-12-24T10:00:00Z"), popularity: 1, card: { name, year: 2020, type: "movie", slug: "tom", dub: true, genres: ["Comedy"] }, service: { slug: "netflix", name: "Netflix", logoPath: null } }) as unknown as CalendarItem;

describe("feeds", () => {
  it("escapes names and links to the title page", () => {
    const xml = renderFeed(e, "new", [item("new")], "https://zuu.tv");
    expect(xml).toContain("<title>Tom &amp; &lt;Jerry&gt; (2020) is now on Netflix</title><link>https://zuu.tv/tr/film/tom</link>");
    expect(xml).not.toContain("\u0001");
    expect(xml).toContain("<pubDate>Thu, 24 Dec 2026 10:00:00 GMT</pubDate>");
  });

  it("gives leaving items no publication date and splits the kinds", () => {
    expect(renderFeed(e, "leaving", [item("leaving")], "https://zuu.tv")).not.toContain("<pubDate>");
    const data = { added: [item("new"), item("new_dub")], leavingSoon: [item("leaving")] };
    expect(pickFeedItems("dubs", data).map((i) => i.kind)).toEqual(["new_dub"]);
    expect(pickFeedItems("leaving", data)).toHaveLength(1);
    expect([parseFeedFile("new.xml"), parseFeedFile("new"), parseFeedFile("x.xml")]).toEqual(["new", null, null]);
  });
});

describe("IndexNow", () => {
  const page = (over: Partial<PageEntry>) => ({ path: "/tr/film/a", type: "title", index: true, entityId: 1, ...over }) as PageEntry;

  it("submits only indexable pages that changed", () => {
    const pages = [page({}), page({ path: "/b", entityId: 2 }), page({ path: "/c", index: false }), page({ path: "/cal", type: "new_leaving", entityId: null })];
    expect(changedPaths(pages, new Set([1]))).toEqual(["/tr/film/a", "/cal"]);
    expect(changedPaths(pages, new Set())).toEqual([]);
  });

  it("rejects malformed keys and sends absolute URLs", async () => {
    expect([indexNowKey({}), indexNowKey({ INDEXNOW_KEY: "a b" }), indexNowKey({ INDEXNOW_KEY: "abcd1234" })]).toEqual([null, null, "abcd1234"]);
    const fetchImpl = vi.fn(async () => new Response("", { status: 202 }));
    expect(await submitIndexNow({ origin: "https://zuu.tv", key: "abcd1234", paths: ["/tr"], fetchImpl: fetchImpl as unknown as typeof fetch })).toBe(1);
    const body = JSON.parse((fetchImpl.mock.calls[0] as unknown as [string, { body: string }])[1].body);
    expect(body).toEqual({ host: "zuu.tv", key: "abcd1234", keyLocation: "https://zuu.tv/indexnow.txt", urlList: ["https://zuu.tv/tr"] });
  });
});
