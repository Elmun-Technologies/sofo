import type { NextRequest } from "next/server";
import { subscribe, SubscribeError } from "@/lib/alerts/subscribe";
import { AlertsConfigurationError } from "@/lib/alerts/token";
import { parseSubscribeInput } from "@/lib/alerts/validate";
import { isActionOrigin } from "@/lib/http/action-origin";
import { clientKey, createRateLimiter } from "@/lib/http/rate-limit";
import { recordRejection } from "@/lib/http/reject-stats";
import { JsonBodyError, JSON_BODY_LIMITS, readJsonBody } from "@/lib/http/json-body";

// Small in-memory limiter (per instance) — enough to stop accidental floods; edge rate limits come later.
const limited = createRateLimiter(60_000, 10).limited;

const json = (body: unknown, status = 200) => Response.json(body, { status, headers: { "cache-control": "no-store" } });

/** POST { contact, edition, alerts: [{ titleId, kinds }], ref?, website? } → subscribe to alerts. */
export async function POST(req: NextRequest) {
  if (!isActionOrigin(req.headers, process.env.NEXT_PUBLIC_SITE_URL)) {
    recordRejection("origin");
    return json({ ok: false, error: "Invalid request." }, 403);
  }

  if (limited(clientKey(req.headers))) {
    recordRejection("rate_limit");
    return json({ ok: false, error: "Too many attempts. Try again in a minute." }, 429);
  }

  let body: unknown;
  try {
    body = await readJsonBody(req, JSON_BODY_LIMITS.subscribe);
  } catch (error) {
    if (error instanceof JsonBodyError) return json({ ok: false, error: error.message }, error.status);
    throw error;
  }

  const parsed = parseSubscribeInput(body);
  if (!parsed.ok) {
    recordRejection("input");
    return json({ ok: false, error: parsed.error }, 400);
  }

  try {
    const r = await subscribe(parsed.value);
    return json({ ok: true, status: r.status, message: r.message, telegramLink: r.telegramLink, ref: r.ref, alerts: r.alerts });
  } catch (err) {
    if (err instanceof AlertsConfigurationError) return json({ ok: false, error: "Alerts are temporarily unavailable. Try again later." }, 503);
    if (err instanceof SubscribeError) return json({ ok: false, error: err.message }, 400);
    console.error("[api/subscribe]", err);
    return json({ ok: false, error: "Something broke on our side. Try again in a minute." }, 500);
  }
}
