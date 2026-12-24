import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { signUserRef } from "../alerts/token";
import { db } from "../db";
import { openTempDb } from "../testing/temp-db";
import { handleUpdate, parseUpdate } from "./bot";

const SITE = "https://zuu.tv";
let close: () => Promise<void> | void;
beforeAll(async () => {
  vi.stubEnv("ALERTS_SECRET", "test-secret-test-secret-test-secret-1");
  const t = await openTempDb({ demo: true });
  close = t.close;
});
afterAll(() => close());

const say = (text: string, lang = "tr", id = 42, type = "private") => handleUpdate({ update_id: 1, message: { text, chat: { id, type }, from: { language_code: lang } } }, SITE);

describe("telegram bot", () => {
  it("answers a title question for the user's country", async () => {
    const r = await say("vahşi robot");
    expect(r?.text).toContain("Vahşi Robot");
    expect(r?.text).toContain("in Türkiye");
    expect(r?.buttons[0]?.url).toMatch(/^https:\/\/zuu\.tv\/tr\/film\/vahsi-robot\?.*utm_source=telegram/);
  });

  it("reads a wish and lists linked titles", async () => {
    const r = await say("Netflix'te animasyon filmi");
    expect(r?.text).toContain("On Netflix");
    expect(r?.text).toContain('<a href="https://zuu.tv/tr/film/');
  });

  it("escapes what the user typed, ignores groups, explains unknown commands", async () => {
    expect((await say("<b>qqzzxx</b>"))?.text).not.toContain("qqzzxx");
    expect(await say("vahşi robot", "tr", 42, "group")).toBeNull();
    expect((await say("/help"))?.text).toContain("in Türkiye");
    expect((await say("/en"))?.text).toContain("in United States");
    expect((await say("/start tampered.ref"))?.text).toContain("Send me a movie");
  });

  it("links a chat with a signed ref and unlinks it on /stop", async () => {
    const user = await db.user.create({ data: { countryCode: "TR" } });
    expect((await say(`/start ${signUserRef(user.id)}`, "tr", 77))?.text).toContain("You're in");
    expect((await db.user.findUnique({ where: { id: user.id } }))?.telegramId).toBe(77n);
    await say("/stop", "tr", 77);
    expect((await db.user.findUnique({ where: { id: user.id } }))?.telegramId).toBeNull();
  });

  it("rejects malformed updates", () => {
    for (const bad of [null, 1, {}, { update_id: "1" }, { update_id: 1, message: { chat: {} } }, { update_id: 1, message: { chat: { id: 1, type: "private" }, text: 5 } }]) expect(parseUpdate(bad)).toBeNull();
    expect(parseUpdate({ update_id: 1 })).toEqual({ update_id: 1 });
  });
});
