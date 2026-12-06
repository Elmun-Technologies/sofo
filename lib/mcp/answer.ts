/**
 * One-sentence answer for AI assistants — the same rules as the page's short answer
 * (lib/short-answer.ts), worded so a model can quote it without adding guesses.
 */
import type { ShortAnswer } from "../short-answer";

const TYPE_LABEL = { subscription: "subscription", free: "free", ads: "free with ads", rent: "rent", buy: "buy" } as const;

function price(o: { price: number | null; currency: string | null }): string {
  return o.price !== null && o.currency ? ` from ${o.price.toFixed(2)} ${o.currency}` : "";
}

export function answerSentence(name: string, answer: ShortAnswer, lang: string, countryName: string): string {
  switch (answer.kind) {
    case "yes_audio":
      return `${name} is on ${answer.offer.serviceName} (${TYPE_LABEL[answer.offer.type]}) in ${countryName} with ${lang} audio.`;
    case "yes_subtitle":
      return `${name} is on ${answer.offer.serviceName} (${TYPE_LABEL[answer.offer.type]}) in ${countryName} with ${lang} subtitles; ${lang} audio is not confirmed by the service.`;
    case "yes_unconfirmed":
      return `${name} is on ${answer.offer.serviceName} (${TYPE_LABEL[answer.offer.type]}) in ${countryName}; ${lang} audio and subtitles are not confirmed by the service.`;
    case "rent_only":
      return `${name} is not included in any subscription in ${countryName}; it can be ${answer.offer.type === "buy" ? "bought" : "rented"} on ${answer.offer.serviceName}${price(answer.offer)}.`;
    case "none":
      return `No legal streaming, rental or purchase option for ${name} was found in ${countryName} at the last check.`;
  }
}

/** US public domain (lib/pd/us-rule.ts): free now, or the date it becomes free. Never claims anything about paid services. */
export function pdAnswerSentence(name: string, year: number, playable: boolean, pdSince: Date): string {
  return playable
    ? `${name} (${year}) is in the public domain in the United States: it can be watched free and legally, streamed from the Internet Archive.`
    : `${name} (${year}) enters the public domain in the United States on ${pdSince.toISOString().slice(0, 10)}; until then it is under copyright, and Sofo does not track US streaming services yet.`;
}
