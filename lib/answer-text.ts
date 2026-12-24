/** The short answer as one plain sentence: title page, embed widget and Telegram bot say the same thing. */
import { formatPrice } from "./format";
import { langName } from "./lang";
import type { LangState, ShortAnswer } from "./short-answer";

type OfferLangs = { service: { slug: string }; subtitle: Record<string, LangState> };

export function answerSentence(a: ShortAnswer, name: string, edition: { countryName: string; contentLang: string }, offers: readonly OfferLangs[] = []): string {
  const where = edition.countryName;
  const lang = edition.contentLang;
  const label = langName(lang);
  switch (a.kind) {
    case "yes_audio": {
      const withSubs = offers.some((o) => o.service.slug === a.offer.serviceSlug && o.subtitle[lang] === "confirmed_yes");
      const how = a.offer.type === "subscription" ? "streaming" : "free to watch";
      return `Yes — ${name} is ${how} on ${a.offer.serviceName} in ${where}, with ${label} dub${withSubs ? " and subtitles" : ""}.`;
    }
    case "yes_subtitle":
      return `Yes, but only with ${label} subtitles — ${name} is on ${a.offer.serviceName} in ${where}.`;
    case "yes_unconfirmed":
      return `Yes — ${name} is on ${a.offer.serviceName} in ${where}. ${label} audio is not confirmed by the service.`;
    case "rent_only": {
      const price = formatPrice(a.offer.price, a.offer.currency);
      return `Not on subscription in ${where} — rent or buy ${name}${price ? ` from ${price}` : ""} on ${a.offer.serviceName}.`;
    }
    case "none":
      return `${name} isn't legally available in ${where} right now.`;
  }
}
