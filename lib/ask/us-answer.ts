/**
 * The one-sentence answer of "Ask sofo" for one title in the US, under the asked conditions
 * (service, free, language). Pure and unit-tested. Rules (CLAUDE.md business rules):
 * - legal services only, never a guess about languages: a language a service doesn't list is
 *   "not confirmed", never "not available";
 * - a service without an active offer is "we don't see it there", stated with the check date by the page.
 */
import { askLanguageLabel, type UsIntent } from "./us-intent";

export type AskOffer = {
  serviceSlug: string;
  serviceName: string;
  type: string;
  url: string;
  audio: string[];
  subtitles: string[];
};

export type AskAnswer = {
  /** yes = an offer meets every condition */
  kind: "yes" | "no";
  sentence: string;
  /** Offers to show as buttons: the matching ones, else the title's offers (cheapest first) */
  offers: AskOffer[];
};

const RANK: Record<string, number> = { free: 0, ads: 1, subscription: 2, rent: 3, buy: 4 };
const byCost = (a: AskOffer, b: AskOffer) => (RANK[a.type] ?? 9) - (RANK[b.type] ?? 9) || a.serviceName.localeCompare(b.serviceName);
const isFree = (o: AskOffer) => o.type === "free" || o.type === "ads";

/** "Netflix", "Netflix and Hulu", "Netflix, Hulu and 2 more" */
export function serviceList(offers: AskOffer[]): string {
  const names = [...new Set(offers.map((o) => o.serviceName))];
  if (names.length <= 2) return names.join(" and ");
  if (names.length === 3) return `${names[0]}, ${names[1]} and ${names[2]}`;
  return `${names.slice(0, 2).join(", ")} and ${names.length - 2} more`;
}

function hasLanguage(o: AskOffer, l: NonNullable<UsIntent["language"]>): boolean {
  return (l.kind === "audio" ? o.audio : o.subtitles).includes(l.lang);
}

export function answerUs(name: string, all: AskOffer[], intent: Pick<UsIntent, "service" | "free" | "language">): AskAnswer {
  const offers = [...all].sort(byCost);
  const where = " in the United States";
  if (!offers.length) return { kind: "no", sentence: `${name} isn't on any service we check${where} right now.`, offers: [] };

  const onService = intent.service ? offers.filter((o) => o.serviceSlug === intent.service) : offers;
  const free = intent.free ? onService.filter(isFree) : onService;
  const matching = intent.language ? free.filter((o) => hasLanguage(o, intent.language!)) : free;
  const lang = intent.language ? askLanguageLabel(intent.language) : null;

  if (matching.length) {
    const verb = intent.free ? "free to watch on" : "on";
    const tail = lang ? `, with ${lang}` : "";
    return { kind: "yes", sentence: `Yes — ${name} is ${verb} ${serviceList(matching)}${where}${tail}.`, offers: matching };
  }

  // Say which condition failed, most specific first.
  if (intent.service && !onService.length) {
    const asked = SERVICE_NAME[intent.service] ?? intent.service;
    return { kind: "no", sentence: `We don't see ${name} on ${asked}${where}. It's on ${serviceList(offers)}.`, offers };
  }
  if (intent.free && !free.length) {
    const scope = intent.service ? `on ${onService[0]!.serviceName}` : "on any service we check";
    return { kind: "no", sentence: `${name} isn't free ${scope}${where}. It's on ${serviceList(onService)}.`, offers: onService };
  }
  // Only the language is missing.
  const elsewhere = intent.language ? offers.filter((o) => hasLanguage(o, intent.language!) && !free.includes(o)) : [];
  const many = new Set(free.map((o) => o.serviceSlug)).size > 1;
  const scope = free.length === offers.length ? "no service confirms" : `${serviceList(free)} ${many ? "don't" : "doesn't"} confirm`;
  const also = elsewhere.length ? ` ${serviceList(elsewhere)} ${elsewhere.length === 1 ? "does" : "do"}.` : "";
  return {
    kind: "no",
    sentence: `${name} is on ${serviceList(free)}${where}, but ${scope} ${lang} for it.${also}`,
    offers: elsewhere.length ? [...free, ...elsewhere] : free,
  };
}

/** Display names for a service asked about but not carrying the title (US_REGION services). */
const SERVICE_NAME: Record<string, string> = {
  netflix: "Netflix", "prime-video": "Prime Video", "disney-plus": "Disney+", "hbo-max": "HBO Max", hulu: "Hulu", "apple-tv": "Apple TV",
  peacock: "Peacock", "paramount-plus": "Paramount+", tubi: "Tubi", "pluto-tv": "Pluto TV", "roku-channel": "The Roku Channel",
  crunchyroll: "Crunchyroll", starz: "Starz", "amc-plus": "AMC+", shudder: "Shudder", britbox: "BritBox", "acorn-tv": "Acorn TV",
  "criterion-channel": "The Criterion Channel", mubi: "Mubi", kanopy: "Kanopy", "curiosity-stream": "Curiosity Stream",
  "discovery-plus": "Discovery+", globoplay: "Globoplay", zee5: "Zee5",
};
export const askServiceName = (slug: string) => SERVICE_NAME[slug] ?? slug;
