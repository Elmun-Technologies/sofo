import type { NextRequest } from "next/server";
import { safeEqual } from "@/lib/admin/auth";
import { JsonBodyError, JSON_BODY_LIMITS, readJsonBody } from "@/lib/http/json-body";
import { createRateLimiter } from "@/lib/http/rate-limit";
import { recordRejection } from "@/lib/http/reject-stats";
import { siteUrl } from "@/lib/site";
import { handleUpdate, parseUpdate, sendParams } from "@/lib/telegram/bot";

const perChat = createRateLimiter(60_000, 20).limited;
const empty = (status = 200) => new Response(null, { status });

/**
 * Bot webhook. Telegram sends the secret we registered; the reply travels in the response body, so the
 * web server needs no bot token. Every handled update gets 200, otherwise Telegram repeats it.
 */
export async function POST(req: NextRequest) {
  const secret = process.env.TELEGRAM_WEBHOOK_SECRET?.trim();
  if (!secret) return empty(404);
  if (!(await safeEqual(req.headers.get("x-telegram-bot-api-secret-token") ?? "", secret))) {
    recordRejection("auth");
    return empty(401);
  }
  let body: unknown;
  try {
    body = await readJsonBody(req, JSON_BODY_LIMITS.telegram);
  } catch (error) {
    if (error instanceof JsonBodyError) return empty(error.status);
    throw error;
  }
  const update = parseUpdate(body);
  if (!update?.message) return empty();
  if (perChat(String(update.message.chat.id))) {
    recordRejection("rate_limit");
    return empty();
  }
  try {
    const reply = await handleUpdate(update, siteUrl().origin);
    return reply ? Response.json({ method: "sendMessage", ...sendParams(reply) }) : empty();
  } catch (error) {
    console.error("[api/telegram]", error instanceof Error ? error.message : "failed");
    return empty();
  }
}
