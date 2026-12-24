import type { Edition } from "../editions";
import { dubTerm } from "../lang";

const LOCAL: Record<string, string[]> = {
  fr: ["Dessin animé en VF pour les enfants", "Comédie sur Netflix de moins de 2 heures", "Série coréenne en VOSTFR", "Meilleure science-fiction depuis 2015"],
  de: ["Zeichentrick auf Deutsch für Kinder", "Komödie auf Netflix unter 2 Stunden", "Koreanische Serie mit deutschen Untertiteln", "Beste Science-Fiction seit 2015"],
  es: ["Dibujos animados en español para niños", "Comedia en Netflix de menos de 2 horas", "Serie coreana con subtítulos en español", "La mejor ciencia ficción desde 2015"],
};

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
  const own = LOCAL[e.contentLang];
  if (own) return own.map((text) => ({ text, local: true }));
  return [
    { text: `Animation for kids with ${dubTerm(e.contentLang)}`, local: false },
    { text: "Comedy on Netflix under 2 hours", local: false },
    { text: "Best sci-fi since 2015", local: false },
    { text: "Thriller but not scary", local: false },
  ];
}
