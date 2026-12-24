import type { Edition } from "../editions";
import { dubTerm } from "../lang";

/** Example requests, in the edition language where we have one. */
export function askExamples(e: Edition): { text: string; local: boolean }[] {
  if (e.contentLang === "tr") {
    return [
      { text: "Çocuklarla izleyecek türkçe dublaj animasyon", local: true },
      { text: "Netflix'te 2 saatten kısa komedi filmi", local: true },
      { text: "Korean series with Turkish subtitles", local: false },
      { text: "2015 sonrası en iyi bilim kurgu", local: true },
      { text: "Thriller but not scary", local: false },
    ];
  }
  return [
    { text: `Animation for kids with ${dubTerm(e.contentLang)}`, local: false },
    { text: "Comedy on Netflix under 2 hours", local: false },
    { text: "Best sci-fi since 2015", local: false },
    { text: "Thriller but not scary", local: false },
  ];
}
