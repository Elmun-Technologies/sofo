/**
 * Which changes on saved titles become a phone notification. Pure (unit-tested); the background task in
 * `notify.ts` feeds it the `list?ids=` answer and the state kept on the phone.
 *
 * Rules (same spirit as the site's Telegram alerts, lib/alerts/plan.ts):
 * - No backfill: the first check after notifications are turned on only records what is already there.
 * - Each change is announced once (key = title × kind × service × date), and only while it is fresh (7 days).
 * - Nothing the user already saw in the Alerts inbox.
 * - At most 3 a local day; the rest wait for the next day (if still fresh) and stay in the inbox anyway.
 * - Removals are not pushed (the inbox shows them); everything pushed is a fact the service listed.
 */
import type { AppChange } from "@/api/types";
import { changeWords } from "@/lib/format";

export type NotifyState = {
  /** Set by the first check; until then nothing is sent. */
  baselineAt: string | null;
  /** Keys already announced (or recorded by the baseline), newest last. */
  sent: string[];
  /** Local day (YYYY-MM-DD) the counter belongs to. */
  day: string | null;
  dayCount: number;
};

export const EMPTY_NOTIFY_STATE: NotifyState = { baselineAt: null, sent: [], day: null, dayCount: 0 };
export const DAILY_CAP = 3;
const FRESH_MS = 7 * 86_400_000;
const MAX_KEYS = 400;

/** Pushed kinds, most urgent first. */
const PRIORITY: AppChange["kind"][] = ["leaving_announced", "audio_added", "added", "subtitle_added"];

export const changeKey = (e: AppChange) => `${e.titleId}:${e.kind}:${e.service}:${e.at}`;

export function localDay(d: Date): string {
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

export function parseNotifyState(raw: string | null): NotifyState {
  if (!raw) return EMPTY_NOTIFY_STATE;
  try {
    const o = JSON.parse(raw) as Partial<NotifyState>;
    return {
      baselineAt: typeof o.baselineAt === "string" ? o.baselineAt : null,
      sent: Array.isArray(o.sent) ? o.sent.filter((k): k is string => typeof k === "string").slice(-MAX_KEYS) : [],
      day: typeof o.day === "string" ? o.day : null,
      dayCount: Number.isInteger(o.dayCount) && (o.dayCount as number) >= 0 ? (o.dayCount as number) : 0,
    };
  } catch {
    return EMPTY_NOTIFY_STATE;
  }
}

export function planNotifications(events: AppChange[], state: NotifyState, opts: { now: Date; seenAt: string | null }): { send: AppChange[]; state: NotifyState } {
  const now = opts.now.getTime();
  const sent = new Set(state.sent);
  const keys = events.map(changeKey);

  if (!state.baselineAt) {
    // First check: remember what exists, announce nothing.
    return { send: [], state: { baselineAt: opts.now.toISOString(), sent: trim([...state.sent, ...keys.filter((k) => !sent.has(k))]), day: localDay(opts.now), dayCount: 0 } };
  }

  const today = localDay(opts.now);
  const used = state.day === today ? state.dayCount : 0;
  const seen = opts.seenAt ? Date.parse(opts.seenAt) : 0;
  const due = events
    .filter((e) => PRIORITY.includes(e.kind))
    .filter((e) => !sent.has(changeKey(e)))
    .filter((e) => {
      const at = Date.parse(e.at);
      return Number.isFinite(at) && at <= now && now - at <= FRESH_MS && at > seen;
    })
    .sort((a, b) => PRIORITY.indexOf(a.kind) - PRIORITY.indexOf(b.kind) || Date.parse(b.at) - Date.parse(a.at));

  // One notification per title per check: the most urgent change speaks for it.
  const perTitle = new Set<number>();
  const send: AppChange[] = [];
  for (const e of due) {
    if (send.length >= DAILY_CAP - used) break;
    if (perTitle.has(e.titleId)) continue;
    perTitle.add(e.titleId);
    send.push(e);
  }
  // Same-title changes folded into a sent one count as announced; capped ones wait.
  const announced = due.filter((e) => perTitle.has(e.titleId)).map(changeKey);
  return { send, state: { baselineAt: state.baselineAt, sent: trim([...state.sent, ...announced]), day: today, dayCount: used + send.length } };
}

function trim(keys: string[]): string[] {
  return keys.length > MAX_KEYS ? keys.slice(-MAX_KEYS) : keys;
}

/** Title and body of one notification: the title's name, then what changed where. */
export function notificationText(e: AppChange, lensLabel: string): { title: string; body: string } {
  return { title: e.name, body: `${changeWords(e.kind, e.service, lensLabel)}. Checked by Sofo — tap for where to watch.` };
}

/** The app route a tapped notification opens. */
export const notificationPath = (e: Pick<AppChange, "type" | "slug">) => `/title/${e.type}/${e.slug}`;
