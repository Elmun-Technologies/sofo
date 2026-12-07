import { describe, expect, it } from "vitest";
import type { AppChange } from "@/api/types";
import { changeKey, DAILY_CAP, EMPTY_NOTIFY_STATE, notificationPath, notificationText, parseNotifyState, planNotifications } from "./notify-plan";

const NOW = new Date("2026-12-07T12:00:00Z");
const hoursAgo = (h: number) => new Date(NOW.getTime() - h * 3_600_000).toISOString();
const ev = (titleId: number, kind: AppChange["kind"], h = 1, service = "Netflix"): AppChange => ({ titleId, type: "tv", slug: `t${titleId}`, name: `Title ${titleId}`, kind, service, at: hoursAgo(h) });
const base = { ...EMPTY_NOTIFY_STATE, baselineAt: hoursAgo(48) };

describe("phone notifications plan", () => {
  it("first check records a baseline and announces nothing (no backfill)", () => {
    const events = [ev(1, "audio_added"), ev(2, "added")];
    const r = planNotifications(events, EMPTY_NOTIFY_STATE, { now: NOW, seenAt: null });
    expect(r.send).toEqual([]);
    expect(r.state.baselineAt).toBe(NOW.toISOString());
    expect(r.state.sent).toEqual(events.map(changeKey));
    // The same events later: still nothing.
    expect(planNotifications(events, r.state, { now: NOW, seenAt: null }).send).toEqual([]);
  });

  it("announces each change once, most urgent first, one per title", () => {
    const events = [ev(1, "added", 2), ev(1, "audio_added", 1), ev(2, "leaving_announced", 5), ev(3, "subtitle_added", 1)];
    const r = planNotifications(events, base, { now: NOW, seenAt: null });
    expect(r.send.map((e) => [e.titleId, e.kind])).toEqual([
      [2, "leaving_announced"],
      [1, "audio_added"],
      [3, "subtitle_added"],
    ]);
    // Title 1's "added" was folded into its dub notification.
    expect(r.state.sent).toContain(changeKey(ev(1, "added", 2)));
    expect(planNotifications(events, r.state, { now: NOW, seenAt: null }).send).toEqual([]);
  });

  it("caps at 3 a local day; the rest wait for tomorrow while fresh", () => {
    const events = [1, 2, 3, 4, 5].map((id) => ev(id, "added", id));
    const r = planNotifications(events, base, { now: NOW, seenAt: null });
    expect(r.send).toHaveLength(DAILY_CAP);
    expect(r.state.dayCount).toBe(3);
    expect(planNotifications(events, r.state, { now: new Date(NOW.getTime() + 60_000), seenAt: null }).send).toEqual([]);
    const tomorrow = new Date(NOW.getTime() + 86_400_000);
    expect(planNotifications(events, r.state, { now: tomorrow, seenAt: null }).send.map((e) => e.titleId)).toEqual([4, 5]);
  });

  it("skips removals, stale changes, future dates and anything already seen in the inbox", () => {
    const events = [ev(1, "removed"), ev(2, "added", 24 * 8), ev(3, "added", -2), ev(4, "added", 10), ev(5, "added", 1)];
    const r = planNotifications(events, base, { now: NOW, seenAt: hoursAgo(5) });
    expect(r.send.map((e) => e.titleId)).toEqual([5]);
  });

  it("text names the title and what changed, never 'not available'", () => {
    const t = notificationText(ev(7, "audio_added", 1, "Disney+"), "Türkçe dublaj");
    expect(t).toEqual({ title: "Title 7", body: "Türkçe dublaj added on Disney+. Checked by Sofo — tap for where to watch." });
    expect(notificationText(ev(7, "leaving_announced"), "Spanish audio").body).toMatch(/^Leaving Netflix\./);
    expect(notificationPath(ev(7, "added"))).toBe("/title/tv/t7");
  });

  it("stored state is validated", () => {
    expect(parseNotifyState(null)).toEqual(EMPTY_NOTIFY_STATE);
    expect(parseNotifyState("{nope")).toEqual(EMPTY_NOTIFY_STATE);
    expect(parseNotifyState(JSON.stringify({ baselineAt: 5, sent: ["a", 3], dayCount: -1 }))).toEqual({ baselineAt: null, sent: ["a"], day: null, dayCount: 0 });
  });
});
