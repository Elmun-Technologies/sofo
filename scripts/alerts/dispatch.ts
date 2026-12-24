/**
 * Alert dispatcher — run hourly (GitHub Actions cron):
 *   pnpm exec dotenv -e .env.local -- tsx scripts/alerts/dispatch.ts [--dry-run] [--digest] [--now=2026-11-06T15:00:00Z]
 *
 * 1. Bot updates (getUpdates) when no webhook is set — linking, /stop and title questions, see lib/telegram/bot.ts.
 * 2. Instant Telegram alerts: events since alert.lastSentAt, one message per title, max 3 per user per day.
 * 3. Friday 18:00 Europe/Istanbul (or --digest): weekly digest — email (provider not configured → dry-run log)
 *    and Telegram "Your Friday list" with whatever the daily cap held back.
 *
 * Sends only when TELEGRAM_BOT_TOKEN is set and --dry-run is not given; otherwise logs what it would send.
 * lastSentAt is updated only for messages that were actually delivered.
 */
import { digestEmail, telegramDigest, telegramMessage, type CopyCtx, type TelegramMessage } from "../../lib/alerts/format";
import type { AlertKindName } from "../../lib/alerts/kinds";
import type { AlertEvent } from "../../lib/alerts/match";
import { planDigest, planTelegram, type PlanAlert, type PlanUser } from "../../lib/alerts/plan";
import { isDigestWindow } from "../../lib/alerts/time";
import { db } from "../../lib/db";
import { EDITIONS, paths, type Edition } from "../../lib/editions";
import { fetchJson, HttpError } from "../../lib/sources/http";
import { handleUpdate, sendParams, type BotUpdate } from "../../lib/telegram/bot";
import { withNodeDb } from "../../lib/db-node";

const args = new Set(process.argv.slice(2).filter((a) => !a.startsWith("--now=")));
const nowArg = process.argv.find((a) => a.startsWith("--now="))?.slice(6);
const now = nowArg ? new Date(nowArg) : new Date();
const TOKEN = process.env.TELEGRAM_BOT_TOKEN?.trim() || null;
const LIVE = !!TOKEN && !args.has("--dry-run");
const SITE = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
const LOOKBACK_MS = 8 * 86_400_000;

const log = (...a: unknown[]) => console.log("[alerts]", ...a);

function editionFor(country: string): Edition | undefined {
  return Object.values(EDITIONS).find((e) => e.country === country);
}

function ctxFor(e: Edition): CopyCtx {
  return { siteUrl: SITE, lang: e.contentLang, countryName: e.countryName, currency: e.country === "TR" ? "TRY" : null, myListPath: e.routes.myList };
}

// ───────────── Telegram API (token never logged) ─────────────

type TgResponse<T> = { ok: boolean; result: T; description?: string };

async function tg<T>(method: string, params: Record<string, string | number | undefined>): Promise<T> {
  if (!TOKEN) throw new Error("TELEGRAM_BOT_TOKEN not set");
  const qs = new URLSearchParams(Object.entries(params).filter((e): e is [string, string | number] => e[1] !== undefined).map(([k, v]) => [k, String(v)]));
  try {
    const r = await fetchJson<TgResponse<T>>(`https://api.telegram.org/bot${TOKEN}/${method}?${qs}`, { minIntervalMs: 50, retries: 2 });
    if (!r.ok) throw new Error(`Telegram ${method}: ${r.description ?? "not ok"}`);
    return r.result;
  } catch (err) {
    const msg = err instanceof HttpError ? `HTTP ${err.status}` : err instanceof Error ? err.message : String(err);
    throw new Error(`Telegram ${method} failed: ${msg.replaceAll(TOKEN, "***")}`);
  }
}

async function send(m: TelegramMessage): Promise<boolean> {
  if (!LIVE) {
    log(`DRY telegram → chat ${m.chatId}:\n${m.text}\n  buttons: ${m.buttons.map((b) => `${b.text} <${b.url}>`).join(" | ")}`);
    return false;
  }
  try {
    await tg("sendMessage", sendParams(m));
    return true;
  } catch (err) {
    log("send failed:", err instanceof Error ? err.message : err);
    return false;
  }
}

/** Without a webhook the bot answers here, once per run. With one (scripts/telegram/webhook.ts) Telegram refuses getUpdates (409). */
async function processUpdates() {
  if (!LIVE) return;
  let updates: BotUpdate[];
  try {
    updates = await tg<BotUpdate[]>("getUpdates", { timeout: 0, allowed_updates: JSON.stringify(["message"]) });
  } catch (err) {
    log("getUpdates skipped:", err instanceof Error ? err.message : err);
    return;
  }
  for (const u of updates) {
    try {
      const reply = await handleUpdate(u, SITE);
      if (reply) await send(reply);
    } catch (err) {
      // One bad update must not block the rest or be retried forever.
      log(`update ${u.update_id} failed:`, err instanceof Error ? err.message : err);
    }
  }
  const last = updates.at(-1);
  if (last) await tg("getUpdates", { offset: last.update_id + 1, limit: 1, timeout: 0 }).catch(() => undefined); // acknowledge
}

// ───────────── Load + plan ─────────────

async function loadEvents(): Promise<AlertEvent[]> {
  const since = new Date(now.getTime() - LOOKBACK_MS);
  const countries = Object.values(EDITIONS).map((e) => e.country);
  const rows = await db.availabilityEvent.findMany({
    where: { occurredAt: { gte: since, lte: now }, countryCode: { in: countries } },
    include: { service: { select: { slug: true, name: true } }, title: { select: { type: true, localizations: { select: { lang: true, name: true, slug: true } } } } },
    orderBy: { occurredAt: "asc" },
  });

  // "added" events reference an offer; season/episode offers mean a new episode, not a new title.
  const offerIds = rows.map((r) => (r.type === "added" ? Number((r.after as { offerId?: unknown } | null)?.offerId) : NaN)).filter(Number.isInteger);
  const parts = new Map(
    (await db.offer.findMany({ where: { id: { in: offerIds } }, select: { id: true, seasonId: true, episodeId: true } })).map((o) => [o.id, o]),
  );

  return rows.map((r) => {
    const e = editionFor(r.countryCode);
    const loc = r.title.localizations.find((l) => l.lang === e?.contentLang) ?? r.title.localizations[0];
    let after = r.after;
    const offerId = Number((r.after as { offerId?: unknown } | null)?.offerId);
    const part = r.type === "added" ? parts.get(offerId) : undefined;
    if (part && (part.seasonId || part.episodeId)) after = { ...(r.after as object), seasonId: part.seasonId, episodeId: part.episodeId };
    return {
      id: r.id.toString(),
      titleId: r.titleId,
      titleName: loc?.name ?? `#${r.titleId}`,
      titlePath: e && loc ? paths.title(e, r.title.type, loc.slug) : null,
      countryCode: r.countryCode,
      serviceSlug: r.service.slug,
      serviceName: r.service.name,
      type: r.type,
      offerType: r.offerType,
      before: r.before,
      after,
      occurredAt: r.occurredAt,
    };
  });
}

async function main() {
  log(`run at ${now.toISOString()} · ${LIVE ? "LIVE" : TOKEN ? "dry-run (--dry-run)" : "dry-run (TELEGRAM_BOT_TOKEN not set)"}`);
  await processUpdates();

  const userRows = await db.user.findMany({
    where: { OR: [{ email: { not: null } }, { telegramId: { not: null } }] },
    select: { id: true, email: true, telegramId: true, countryCode: true },
  });
  const users: PlanUser[] = userRows.map((u) => ({ ...u, telegramId: u.telegramId?.toString() ?? null }));
  const alerts: PlanAlert[] = (
    await db.alert.findMany({
      where: { userId: { in: users.map((u) => u.id) } },
      select: { id: true, userId: true, titleId: true, kinds: true, channel: true, lastSentAt: true, createdAt: true },
    })
  ).map((a) => ({ ...a, kinds: a.kinds as AlertKindName[] }));
  const events = await loadEvents();
  const langForCountry = (cc: string) => editionFor(cc)?.contentLang;
  const userCountry = new Map(users.map((u) => [u.id, u.countryCode]));
  log(`${users.length} users · ${alerts.length} alerts · ${events.length} events in the last 8 days`);

  // Instant Telegram alerts
  const { messages, deferred } = planTelegram({ users, alerts, events, now, langForCountry });
  let sent = 0;
  for (const m of messages) {
    const e = editionFor(userCountry.get(m.userId) ?? "");
    if (!e) continue;
    if (await send(telegramMessage(m, ctxFor(e)))) {
      await db.alert.update({ where: { id: m.alertId }, data: { lastSentAt: now } });
      const a = alerts.find((x) => x.id === m.alertId);
      if (a) a.lastSentAt = now;
      sent++;
    }
  }
  log(`telegram: ${messages.length} planned, ${sent} sent, ${deferred.length} deferred (daily cap / already sent today)`);

  // Weekly digest
  if (isDigestWindow(now) || args.has("--digest")) {
    const digests = planDigest({ users, alerts, events, now, langForCountry });
    let delivered = 0;
    for (const d of digests) {
      const e = editionFor(userCountry.get(d.userId) ?? "");
      if (!e) continue;
      let ok = false;
      if (d.channel === "telegram") ok = await send(telegramDigest(d, ctxFor(e)));
      else {
        // No email provider configured yet (and no verified-email column) → never send, only log.
        const mail = digestEmail(d, ctxFor(e), now);
        log(`DRY email digest → user ${d.userId}: "${mail.subject}" (${mail.text.length} chars)`);
      }
      if (ok && d.alertIds.length) {
        await db.alert.updateMany({ where: { id: { in: d.alertIds } }, data: { lastSentAt: now } });
        delivered++;
      }
    }
    log(`digest: ${digests.length} planned, ${delivered} delivered`);
  }
}

withNodeDb(main)
  .catch((err) => {
    console.error("[alerts] failed:", err instanceof Error ? err.message : err);
    process.exitCode = 1;
  })
