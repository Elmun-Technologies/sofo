/**
 * "Ask sofo" v1 for the US pages (/us/search): a question → the rule-based intent (lib/ask/us-intent.ts)
 * → either one title's answer (its US offers under the asked service / free / language) or a filtered list.
 * No LLM, no guessing: every sentence comes from stored, checked US offers (lib/ask/us-answer.ts).
 */
import type { Prisma } from "@prisma/client";
import { answerUs, type AskAnswer, type AskOffer } from "../ask/us-answer";
import { askLanguageLabel, parseUsQuestion, type UsIntent } from "../ask/us-intent";
import { getCards, type TitleCard } from "../catalog";
import { listHas } from "../db";
import { pdAnswerSentence } from "../mcp/answer";
import { foldQuery, MAX_QUERY_LENGTH, searchAll } from "../search";
import { US_EDITION, usPaths } from "../us/edition";
import { searchPd, type PdCard } from "./public-domain";
import { getUsTitlePage, TURKISH_LANGUAGES, TURKISH_ORIGINAL, type TurkishLanguage } from "./us";

const LIST_SIZE = 24;
const activeUs = { countryCode: US_EDITION.country, isActive: true, seasonId: null } as const;

export type AskResult =
  | { mode: "empty"; question: string }
  | {
      mode: "title";
      question: string;
      intent: UsIntent;
      card: TitleCard;
      answer: AskAnswer;
      checkedAt: Date | null;
      /** Other matches for the same words */
      others: TitleCard[];
    }
  | { mode: "pd"; question: string; intent: UsIntent; film: PdCard; sentence: string; others: TitleCard[] }
  | {
      mode: "list";
      question: string;
      intent: UsIntent;
      cards: TitleCard[];
      /** The hub page that lists the same thing, with its filters */
      hub: { href: string; label: string } | null;
      /** Weak title matches for the leftover words ("Did you mean") */
      titles: TitleCard[];
    }
  | { mode: "none"; question: string; intent: UsIntent; titles: TitleCard[] };

const hasFilter = (i: UsIntent) => !!(i.type || i.service || i.language || i.genre || i.free || i.turkish);

/** A question in, the answer out. `question` is the raw text (trimmed and capped here). */
export async function askUs(raw: string, now: Date = new Date()): Promise<AskResult> {
  const question = raw.trim().slice(0, MAX_QUERY_LENGTH);
  if (!foldQuery(question)) return { mode: "empty", question };
  let intent = parseUsQuestion(question);

  if (intent.match) {
    const [first, pd] = await Promise.all([titleSearch(intent.match), searchPd(intent.match, 1, now)]);
    let stream = first;
    // "Free Guy", "The Spanish Prisoner": a filter word that is part of the title — the whole text wins.
    if (!stream.strong && !pd.strong && foldQuery(question) !== intent.match) {
      const whole = await titleSearch(question);
      if (whole.strong) {
        stream = whole;
        intent = { match: whole.match, free: false, turkish: false };
      }
    }
    const [top, ...others] = stream.titles;
    if (stream.strong && top) {
      const page = await getUsTitlePage(top.type, top.slug);
      const offers = (page?.offers ?? []).map(
        (o): AskOffer => ({
          serviceSlug: o.service.slug,
          serviceName: o.service.name,
          type: o.type,
          url: o.url,
          audio: confirmed(o.audio),
          subtitles: confirmed(o.subtitle),
        }),
      );
      return { mode: "title", question, intent, card: top, answer: answerUs(top.name, offers, intent), checkedAt: page?.checkedAt ?? null, others };
    }
    const film = pd.hits[0];
    if (pd.strong && film) {
      return { mode: "pd", question, intent, film, sentence: pdAnswerSentence(film.name, film.year, film.playable, film.pdSince), others: stream.titles };
    }
    if (!hasFilter(intent)) return { mode: "none", question, intent, titles: stream.titles };
    return { ...(await list(intent)), question, titles: stream.titles };
  }
  if (!hasFilter(intent)) return { mode: "none", question, intent, titles: [] };
  return { ...(await list(intent)), question, titles: [] };
}

const confirmed = (m: Record<string, string>) => Object.entries(m).filter(([, s]) => s === "confirmed_yes").map(([l]) => l);

function titleSearch(text: string) {
  return searchAll(US_EDITION, text, { requireOffer: true, limit: 13, groupLimit: 0 });
}

/** List mode: titles on an active US offer that meets every understood filter. */
async function list(intent: UsIntent): Promise<{ mode: "list"; intent: UsIntent; cards: TitleCard[]; hub: { href: string; label: string } | null }> {
  const l = intent.language;
  const offer: Prisma.OfferWhereInput = {
    ...activeUs,
    ...(intent.service ? { service: { slug: intent.service } } : {}),
    ...(intent.free ? { type: { in: ["free", "ads"] } } : {}),
    ...(l ? { languages: { some: { lang: l.lang, kind: l.kind, status: "confirmed_yes" } } } : {}),
  };
  const where: Prisma.TitleWhereInput = {
    ...(intent.type ? { type: intent.type } : {}),
    ...(intent.turkish ? { originalLang: TURKISH_ORIGINAL } : {}),
    ...(intent.genre ? { OR: intent.genre.names.map((n) => ({ genres: listHas(n) })) } : {}),
    offers: { some: offer },
  };
  return { mode: "list", intent, cards: await getCards(US_EDITION, where, { take: LIST_SIZE }), hub: hubFor(intent) };
}

/** The hub that shows the same list with more pages, when one exists. */
export function hubFor(i: UsIntent): { href: string; label: string } | null {
  if (i.genre) return null; // no genre hubs in the US pages yet
  const q = new URLSearchParams();
  if (i.turkish) {
    const key = (Object.keys(TURKISH_LANGUAGES) as TurkishLanguage[]).find((k) => TURKISH_LANGUAGES[k].lang === i.language?.lang && TURKISH_LANGUAGES[k].kind === i.language?.kind);
    if (i.type === "movie") q.set("type", "movies");
    if (key) q.set("language", key);
    return { href: withQuery(usPaths.turkish, q), label: `All Turkish ${i.type === "movie" ? "movies" : "series"}${key ? ` with ${TURKISH_LANGUAGES[key].label}` : ""}` };
  }
  const spanishAudio = i.language?.lang === "es" && i.language.kind === "audio";
  if (i.type) q.set("type", i.type === "movie" ? "movies" : "series");
  if (i.service) q.set("service", i.service);
  if (i.free && (!i.language || spanishAudio)) {
    if (spanishAudio) q.set("audio", "spanish");
    return { href: withQuery(usPaths.free, q), label: "All free titles" + (spanishAudio ? " with Spanish audio" : "") };
  }
  if (spanishAudio && !i.free) return { href: withQuery(usPaths.spanish, q), label: "All titles with Spanish audio" };
  return null;
}

const withQuery = (path: string, q: URLSearchParams) => (q.size ? `${path}?${q}` : path);

/** "Understood as" chips for the page. */
export function intentChips(i: UsIntent, serviceName: (slug: string) => string): string[] {
  return [
    i.match ? `“${i.match}”` : null,
    i.type ? (i.type === "movie" ? "Movies" : "Series") : null,
    i.genre ? i.genre.label : null,
    i.turkish ? "Turkish originals" : null,
    i.service ? `On ${serviceName(i.service)}` : null,
    i.free ? "Free" : null,
    i.language ? askLanguageLabel(i.language) : null,
  ].filter((c): c is string => !!c);
}

export const askPath = (q: string) => `${usPaths.search}?q=${encodeURIComponent(q)}`;
