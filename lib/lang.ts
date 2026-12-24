/** Language labels. Edition-local terms (TR: "türkçe dublaj / altyazı") live here, not in components. */
const NAMES: Record<string, string> = {
  tr: "Turkish", en: "English", ja: "Japanese", ko: "Korean", es: "Spanish", fr: "French", de: "German",
  it: "Italian", pt: "Portuguese", ru: "Russian", ar: "Arabic", uz: "Uzbek", "es-419": "Spanish (LatAm)", "pt-BR": "Portuguese (BR)",
};

const LOCAL_NAMES: Record<string, string> = {
  tr: "Türkçe", en: "English", ja: "日本語", ko: "한국어", es: "Español", fr: "Français", de: "Deutsch",
  it: "Italiano", pt: "Português", ru: "Русский", ar: "العربية", uz: "Oʻzbekcha",
};

let display: Intl.DisplayNames | null | undefined;

/** English language name: our table first, then the runtime's CLDR names ("cs" → "Czech"), else the code. */
export function langName(code: string): string {
  if (NAMES[code]) return NAMES[code];
  if (display === undefined) {
    try {
      display = new Intl.DisplayNames(["en"], { type: "language" });
    } catch {
      display = null;
    }
  }
  try {
    const name = display?.of(code);
    if (name && name.toLowerCase() !== code.toLowerCase()) return name;
  } catch {
    // Invalid code: fall through.
  }
  return code.toUpperCase();
}

export function localLangName(code: string): string {
  return LOCAL_NAMES[code] ?? langName(code);
}

/** What people in that market call it (search terms, poster badges). */
const LOCAL_TERMS: Record<string, { dub: string; sub: string }> = {
  tr: { dub: "türkçe dublaj", sub: "türkçe altyazı" },
  fr: { dub: "VF", sub: "VOSTFR" },
  de: { dub: "deutsche Synchro", sub: "deutsche Untertitel" },
  es: { dub: "doblaje en español", sub: "subtítulos en español" },
};

/** Edition-local term for a dub / subtitle in the edition language, e.g. "türkçe dublaj". */
export function dubTerm(editionLang: string): string {
  return LOCAL_TERMS[editionLang]?.dub ?? `${langName(editionLang)} dub`;
}

export function subTerm(editionLang: string): string {
  return LOCAL_TERMS[editionLang]?.sub ?? `${langName(editionLang)} subtitles`;
}

/** Poster badges have room for about 14 characters on a phone. */
const BADGES: Record<string, { dub: string; sub: string }> = {
  de: { dub: "auf Deutsch", sub: "Untertitel" },
  es: { dub: "en español", sub: "subtitulado" },
};

export const dubBadge = (editionLang: string): string => BADGES[editionLang]?.dub ?? dubTerm(editionLang);
export const subBadge = (editionLang: string): string => BADGES[editionLang]?.sub ?? subTerm(editionLang);
