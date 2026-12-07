/** App API v1 Ask sofo: the US question parser for US, a title answer for the other editions. */
import { askServiceName } from "../ask/us-answer";
import type { Edition } from "../editions";
import { imageUrl } from "../images";
import { askUs, intentChips } from "../queries/us-ask";
import { DEMO_DATA, siteUrl } from "../site";
import { US_EDITION, usPaths } from "../us/edition";
import { cardOut, editionInfo } from "./serialize";
import type { AppAsk, AppAskOffer, OfferType } from "./types";
import { getAppTitle, searchApp } from "./v1";

/** TR words that ask about language or a service, not about the title ("Arcane türkçe dublaj var mı"). */
// Letter-aware boundaries: \b is ASCII-only and fails next to "ı" or "ç".
const TR_NOISE = /(?<![\p{L}\p{N}])(türkçe|turkce|dublaj(l[ıi])?|altyaz[ıi](l[ıi])?|var\s*m[ıi]|nerede|izle(nir)?|hangi|platform(da)?|netflix|disney\+?|prime( video)?|hbo( max)?|crunchyroll)(?![\p{L}\p{N}])/giu;

export function stripTrNoise(q: string): string {
  return q.replace(TR_NOISE, " ").replace(/[?!.,]/g, " ").replace(/\s+/g, " ").trim();
}

const web = (path: string) => {
  const u = new URL(path, siteUrl());
  u.searchParams.set("utm_source", "app");
  return u.toString();
};

const base = (e: Edition, q: string): Omit<AppAsk, "mode"> => ({ edition: editionInfo(e), sample: DEMO_DATA, q, understood: [], title: null, pd: null, cards: [], hub: null });

export async function askApp(e: Edition, q: string): Promise<AppAsk> {
  if (e === US_EDITION) return askUsApp(q);
  const words = stripTrNoise(q);
  if (words.length < 2) return { ...base(e, q), mode: "empty" };
  const s = await searchApp(e, words);
  const top = s.titles[0];
  const t = top ? await getAppTitle(e, top.type, top.slug) : null;
  if (!top || !t) return { ...base(e, q), mode: "none", cards: s.titles };
  const best = t.answer.best;
  return {
    ...base(e, q),
    mode: "title",
    understood: [`“${words}”`],
    title: {
      card: top,
      kind: t.answer.kind === "none" ? "no" : "yes",
      sentence: t.answer.text,
      offers: best ? [{ service: best.service, type: best.type, url: best.url, audio: langsOf(best.audio), subtitles: langsOf(best.subtitle) }] : [],
      checkedAt: t.checkedAt,
    },
    cards: s.titles.slice(1),
  };
}

const langsOf = (m: Record<string, string>) => Object.keys(m).filter((k) => m[k] === "confirmed_yes");

async function askUsApp(q: string): Promise<AppAsk> {
  const r = await askUs(q);
  const b = base(US_EDITION, r.question);
  if (r.mode === "empty") return { ...b, mode: "empty" };
  const understood = intentChips(r.intent, askServiceName);
  switch (r.mode) {
    case "title": {
      const logos = new Map(r.card.services.map((s) => [s.slug, s.logoPath]));
      const offers: AppAskOffer[] = r.answer.offers.map((o) => ({
        service: { slug: o.serviceSlug, name: o.serviceName, logo: logos.get(o.serviceSlug) ?? null },
        type: o.type as OfferType,
        url: o.url,
        audio: o.audio,
        subtitles: o.subtitles,
      }));
      return {
        ...b,
        mode: "title",
        understood,
        title: { card: cardOut(r.card), kind: r.answer.kind, sentence: r.answer.sentence, offers, checkedAt: r.checkedAt?.toISOString() ?? null },
        cards: r.others.map(cardOut),
      };
    }
    case "pd":
      return {
        ...b,
        mode: "pd",
        understood,
        pd: { name: r.film.name, year: r.film.year, poster: imageUrl(r.film.posterPath, "w342"), sentence: r.sentence, webUrl: web(usPaths.title("movie", r.film.slug)) },
        cards: r.others.map(cardOut),
      };
    case "list":
      return { ...b, mode: "list", understood, cards: r.cards.map(cardOut), hub: r.hub ? { label: r.hub.label, webUrl: web(r.hub.href) } : null };
    case "none":
      return { ...b, mode: "none", understood, cards: r.titles.map(cardOut) };
  }
}
