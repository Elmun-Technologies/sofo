/**
 * Signed user reference "<userId>_<sig>" — server-only (node:crypto).
 * Used as the Telegram deep-link payload (t.me/<bot>?start=<token>, allowed chars A–Z a–z 0–9 _ -, ≤ 64)
 * and as the browser's `ref` for anonymous Telegram subscriptions.
 */
import { createHmac, timingSafeEqual } from "node:crypto";

const DEV_SECRET = "sofo-dev-alerts-secret";
let warned = false;

export class AlertsConfigurationError extends Error {}

/** A public development key must never be used to sign production user references. */
export function getAlertsSigningKey(env: Record<string, string | undefined> = process.env): string {
  const s = env.ALERTS_SECRET?.trim() ? env.ALERTS_SECRET : env.CRON_SECRET;
  if (s?.trim()) return s;
  if (env.NODE_ENV === "production") throw new AlertsConfigurationError("ALERTS_SECRET (or CRON_SECRET) is required in production");
  if (!warned) {
    console.warn("[alerts] ALERTS_SECRET is not set — using a development secret");
    warned = true;
  }
  return DEV_SECRET;
}

function sig(userId: string, key: string): string {
  return createHmac("sha256", key).update(`user:${userId}`).digest("base64url").slice(0, 22);
}

export function signUserRef(userId: string, key = getAlertsSigningKey()): string {
  return `${userId}_${sig(userId, key)}`;
}

/** Returns the userId for a valid token, else null. cuid ids contain no "_", so split at the first one. */
export function verifyUserRef(token: string | null | undefined, key = getAlertsSigningKey()): string | null {
  if (!token) return null;
  const i = token.indexOf("_");
  if (i <= 0) return null;
  const userId = token.slice(0, i);
  if (!/^[a-z0-9]{8,40}$/.test(userId)) return null;
  const a = Buffer.from(token.slice(i + 1));
  const b = Buffer.from(sig(userId, key));
  return a.length === b.length && timingSafeEqual(a, b) ? userId : null;
}
