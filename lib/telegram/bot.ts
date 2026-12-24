/**
 * Telegram bot (TASK-044): "where can I watch X?" plus alert linking. Pure request → reply;
 * the webhook route and the dispatcher's polling loop both use it.
 * Message text is never logged or stored.
 */
import type { Prisma } from "@prisma/client";
import { answerSentence } from "../answer-text";
import { withUtm, type TelegramMessage } from "../alerts/format";
import type { AlertKindName } from "../alerts/kinds";
import { verifyUserRef } from "../alerts/token";
import { mergeKinds } from "../alerts/validate";
import { MAX_ASK_LENGTH, describeAsk, parseAsk } from "../ask/parse";
import { runAsk } from "../ask/query";
import type { TitleCard } from "../catalog";
import { db, toList } from "../db";
import { EDITIONS, getEdition, paths, type Edition } from "../editions";
import { formatDate } from "../format";
import { langName } from "../lang";
import { getTitlePage } from "../queries/title";
import { searchAll } from "../search";

export type BotUpdate = {
  update_id: number;
  message?: { text?: string; chat: { id: number; type: string }; from?: { language_code?: string } };
};

const LIST_SIZE = 5;
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** Parameters of the Bot API sendMessage method. */
export function sendParams(m: TelegramMessage) {
  return {
    chat_id: m.chatId,
    text: m.text,
    parse_mode: "HTML",
    disable_web_page_preview: "true",
    reply_markup: m.buttons.length ? JSON.stringify({ inline_keyboard: m.buttons.map((b) => [{ text: b.text, url: b.url }]) }) : undefined,
  };
}

/** Shape check for the webhook body: anything else is ignored. */
export function parseUpdate(body: unknown): BotUpdate | null {
  const u = body as BotUpdate | null;
  if (!u || typeof u !== "object" || !Number.isSafeInteger(u.update_id)) return null;
  const m = u.message;
  if (m === undefined) return { update_id: u.update_id };
  if (!m || typeof m !== "object" || !m.chat || !Number.isSafeInteger(m.chat.id) || typeof m.chat.type !== "string") return null;
  if (m.text !== undefined && typeof m.text !== "string") return null;
  return u;
}

/** Country: the linked account's, else the Telegram app language ("tr" → Türkiye), else the English edition. */
async function editionOf(chatId: bigint, languageCode: string | undefined): Promise<Edition> {
  const all = Object.values(EDITIONS);
  const user = await db.user.findUnique({ where: { telegramId: chatId }, select: { countryCode: true } });
  const lang = languageCode?.slice(0, 2).toLowerCase();
  return all.find((e) => e.country === user?.countryCode) ?? all.find((e) => e.contentLang === lang) ?? all.find((e) => e.contentLang === "en") ?? all[0]!;
}

const help = (e: Edition) =>
  `Send me a movie or series name and I'll tell you where to watch it legally in ${esc(e.countryName)}, and whether it has a ${langName(e.contentLang)} dub.\n\n` +
  `You can also describe it: “a short comedy on Netflix”.\n\n` +
  `Another country: ${Object.values(EDITIONS).map((x) => `/${x.code} (${esc(x.countryName)})`).join(", ")} before the name.`;

export async function handleUpdate(u: BotUpdate, siteUrl: string): Promise<TelegramMessage | null> {
  const msg = u.message;
  if (!msg?.text || msg.chat.type !== "private") return null;
  const chatId = BigInt(msg.chat.id);
  const reply = (text: string, buttons: TelegramMessage["buttons"] = []): TelegramMessage => ({ chatId: String(chatId), text, buttons });
  const text = msg.text.trim();
  // "/start@zuubot payload" → command "start", rest "payload"
  const command = /^\/([a-z_]+)(?:@\w+)?(?:\s+([\s\S]*))?$/i.exec(text);
  const name = command?.[1]?.toLowerCase();
  const rest = (command ? (command[2] ?? "") : text).trim();

  if (name === "start" && rest) {
    const userId = verifyUserRef(rest);
    if (userId && (await linkChat(userId, chatId))) {
      return reply("You're in ✓ We'll message you when a title you follow gets a dub, leaves a service or gets cheaper — max 3 messages a day. Send /stop to unsubscribe.\n\nYou can also send me any title to see where to watch it.");
    }
  }
  if (name === "stop") {
    await unlinkChat(chatId);
    return reply("Unsubscribed. We won't message you again. You can reconnect from My list anytime.");
  }
  const named = name ? getEdition(name) : undefined;
  const e = named ?? (await editionOf(chatId, msg.from?.language_code));
  if ((name && !named) || !rest) return reply(help(e), [{ text: "Open zuu", url: withUtm(new URL(`/${e.code}`, siteUrl).toString(), "telegram", "bot") }]);
  return { chatId: String(chatId), ...(await answerQuestion(e, rest.slice(0, MAX_ASK_LENGTH), siteUrl)) };
}

type Answer = Pick<TelegramMessage, "text" | "buttons">;

/** A clear title match gets the short answer; otherwise the sentence is read as a wish ("Ask zuu"). */
export async function answerQuestion(e: Edition, question: string, siteUrl: string): Promise<Answer> {
  const link = (path: string) => withUtm(new URL(path, siteUrl).toString(), "telegram", "bot");
  const found = await searchAll(e, question, { limit: LIST_SIZE, groupLimit: 0 });
  const top = found.titles[0];
  if (top && found.strong) {
    const page = await getTitlePage(e, top.type, top.slug);
    if (page) {
      const label = `${page.local.name}${page.title.year ? ` (${page.title.year})` : ""}`;
      return {
        text:
          `<b>${esc(label)}</b>\n${esc(answerSentence(page.shortAnswer, page.local.name, e, page.offers))}` +
          (page.checkedAt ? `\n\n<i>Checked ${esc(formatDate(page.checkedAt))}</i>` : ""),
        buttons: [{ text: "Where to watch ↗", url: link(paths.title(e, top.type, top.slug)) }],
      };
    }
  }

  const services = await db.service.findMany({ where: { slug: { in: [...e.coreServices] } }, select: { slug: true, name: true } });
  const intent = parseAsk(question, { contentLang: e.contentLang, services: services.map((s) => s.slug) });
  const parts = describeAsk(intent, (slug) => services.find((s) => s.slug === slug)?.name ?? slug);
  const list = (cards: TitleCard[]) =>
    cards.map((c) => `• <a href="${esc(link(paths.title(e, c.type, c.slug)))}">${esc(c.name)}</a>${c.year ? ` (${c.year})` : ""}`).join("\n");
  if (parts.length) {
    const r = await runAsk(e, intent, parts.map((p) => p.key));
    if (r.cards.length) {
      const dropped = parts.find((p) => p.key === r.relaxed)?.label;
      return {
        text: `${dropped ? `Nothing fits all of it. Without “${esc(dropped)}”` : esc(parts.map((p) => p.label).join(" · "))}:\n${list(r.cards.slice(0, LIST_SIZE))}`,
        buttons: [{ text: "See all ↗", url: link(`${e.routes.ask}?q=${encodeURIComponent(question)}`) }],
      };
    }
  }
  if (found.titles.length) return { text: `Did you mean:\n${list(found.titles)}`, buttons: [] };
  return { text: `I couldn't find that in ${esc(e.countryName)}. Try the original title or another spelling.`, buttons: [{ text: "Search on zuu ↗", url: link(paths.search(e, question)) }] };
}

async function unlinkChat(chatId: bigint) {
  const user = await db.user.findUnique({ where: { telegramId: chatId }, select: { id: true } });
  if (!user) return;
  await db.$transaction([
    db.alert.deleteMany({ where: { userId: user.id, channel: "telegram" } }),
    db.user.update({ where: { id: user.id }, data: { telegramId: null } }),
  ]);
}

async function linkChat(userId: string, chatId: bigint): Promise<boolean> {
  const [user, owner] = await Promise.all([
    db.user.findUnique({ where: { id: userId }, include: { alerts: true } }),
    db.user.findUnique({ where: { telegramId: chatId }, include: { alerts: true } }),
  ]);
  if (!user) return false;
  if (!owner || owner.id === user.id) {
    await db.user.update({ where: { id: user.id }, data: { telegramId: chatId } });
    return true;
  }
  // This chat already belongs to another user: move the new alerts there, drop the anonymous user.
  const ops: Prisma.PrismaPromise<unknown>[] = user.alerts.map((a) => {
    const prev = owner.alerts.find((x) => x.titleId === a.titleId);
    return prev
      ? db.alert.update({ where: { id: prev.id }, data: { kinds: toList(mergeKinds(prev.kinds as AlertKindName[], a.kinds as AlertKindName[])), channel: "telegram" } })
      : db.alert.create({ data: { userId: owner.id, titleId: a.titleId, kinds: toList(a.kinds), channel: "telegram" } });
  });
  if (!user.email) ops.push(db.user.delete({ where: { id: user.id } }));
  await db.$transaction(ops);
  return true;
}
