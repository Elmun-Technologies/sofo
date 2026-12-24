/** "Ask Zuu": runs a parsed request against the catalogue. Only active offers in the edition country count. */
import type { Prisma } from "@prisma/client";
import { getCards, type TitleCard } from "../catalog";
import { db, listHas } from "../db";
import type { Edition } from "../editions";
import { searchAll } from "../search";
import { withoutKey, type AskIntent, type AskKey } from "./parse";

const LIMIT = 24;

type Reference = { id: number; name: string; genres: string[]; isAnimation: boolean; originalLang: string };

export function askWhere(e: Edition, i: AskIntent, ref?: Reference | null): Prisma.TitleWhereInput {
  const and: Prisma.TitleWhereInput[] = i.genres.map((x) => ({ OR: x.any.map((name) => ({ genres: listHas(name) })) }));
  // "Romantic comedy" is stored as two genres.
  if (i.genres.some((x) => x.name === "Romantic comedy")) and.push({ genres: listHas("Comedy") });
  for (const x of i.without) for (const name of x.any) and.push({ NOT: { genres: listHas(name) } });
  if (ref) and.push({ id: { not: ref.id } }, { isAnimation: ref.isAnimation }, { OR: ref.genres.map((name) => ({ genres: listHas(name) })) });
  if (i.anime) and.push({ isAnimation: true, originalLang: "ja" });
  if (i.animation) and.push({ isAnimation: true });
  if (i.originalLang) and.push({ originalLang: i.originalLang });
  return {
    ...(i.type ? { type: i.type } : {}),
    ...(i.kids ? { isKids: true } : {}),
    ...(i.maxRuntime !== undefined ? { runtimeMin: { gt: 0, lte: i.maxRuntime } } : {}),
    ...(i.fromYear !== undefined || i.toYear !== undefined ? { year: { gte: i.fromYear, lte: i.toYear } } : {}),
    AND: and,
    // Service, price and language must hold on the same offer.
    offers: {
      some: {
        countryCode: e.country,
        isActive: true,
        seasonId: null,
        ...(i.service ? { service: { slug: i.service } } : {}),
        ...(i.free ? { type: { in: ["free", "ads"] } } : {}),
        ...(i.audio ? { languages: { some: { lang: i.audio.lang, kind: i.audio.kind, status: "confirmed_yes" } } } : {}),
      },
    },
  };
}

const ORDER: Record<AskIntent["sort"], Prisma.TitleOrderByWithRelationInput[]> = {
  popular: [{ popularity: { sort: "desc", nulls: "last" } }, { id: "asc" }],
  top: [{ tmdbScore: { sort: "desc", nulls: "last" } }, { id: "asc" }],
  newest: [{ year: { sort: "desc", nulls: "last" } }, { popularity: { sort: "desc", nulls: "last" } }, { id: "asc" }],
};

async function findReference(e: Edition, name: string): Promise<Reference | null> {
  const r = await searchAll(e, name, { limit: 1, groupLimit: 0 });
  const top = r.titles[0];
  if (!top || !r.strong) return null;
  const t = await db.title.findUnique({ where: { id: top.id }, select: { id: true, genres: true, isAnimation: true, originalLang: true } });
  return t && t.genres.length ? { ...t, name: top.name } : null;
}

/** Shared genres first; the query order (popularity) breaks ties. */
export function rankByGenres(cards: TitleCard[], genres: readonly string[]): TitleCard[] {
  const shared = (c: TitleCard) => c.genres.filter((x) => genres.includes(x)).length;
  return cards.map((c, i) => ({ c, i, n: shared(c) })).sort((a, b) => b.n - a.n || a.i - b.i).map((x) => x.c);
}

async function run(e: Edition, i: AskIntent, ref: Reference | null, take = LIMIT): Promise<TitleCard[]> {
  const cards = await getCards(e, askWhere(e, i, ref), { orderBy: ORDER[i.sort], take: ref ? 120 : take });
  return (ref ? rankByGenres(cards, ref.genres) : cards).slice(0, take);
}

export type AskResult = {
  cards: TitleCard[];
  /** The title behind "like X"; null when X was not found */
  reference: string | null;
  /** Nothing matched everything: the filter that was dropped to get `cards` */
  relaxed: AskKey | null;
};

/** The filter people give up most easily goes first. "kids" is not here: such a request is never widened. */
const RELAX: AskKey[] = ["maxRuntime", "years", "free", "service", "without", "audio", "genres", "originalLang"];

export async function runAsk(e: Edition, intent: AskIntent, keys: readonly AskKey[]): Promise<AskResult> {
  const ref = intent.like ? await findReference(e, intent.like) : null;
  const usable = keys.filter((k) => k !== "like" || ref);
  if (usable.length === 0 && intent.sort === "popular") return { cards: [], reference: null, relaxed: null };
  const cards = await run(e, intent, ref);
  if (cards.length || usable.length < 2) return { cards, reference: ref?.name ?? null, relaxed: null };
  for (const key of RELAX) {
    if (!keys.includes(key)) continue;
    const closest = await run(e, withoutKey(intent, key), ref, 12);
    if (closest.length) return { cards: closest, reference: ref?.name ?? null, relaxed: key };
  }
  return { cards: [], reference: ref?.name ?? null, relaxed: null };
}
