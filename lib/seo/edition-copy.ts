import type { Edition } from "../editions";

/**
 * Search-facing copy (title tags, meta descriptions, home intro) per edition language. It follows
 * how people search in that market (TR: "{ad} nereden izlenir", "türkçe dublaj var mı"; EN: "where to
 * watch {title}", "is {title} dubbed in english" — Google autocomplete, 2026-12-16). UI copy stays English.
 * Never claims a dub that no service confirms.
 */
export type TitleCopyInput = {
  name: string;
  year: number | null;
  /** Original language of the title (TMDB), e.g. "ja" */
  originalLang: string;
  /** Service names with any offer in the edition's country */
  services: string[];
  /** Service names that confirm audio in the edition's language */
  dubServices: string[];
};

const withYear = (t: TitleCopyInput) => `${t.name}${t.year ? ` (${t.year})` : ""}`;

export function titleTag(e: Edition, t: TitleCopyInput): string {
  if (e.contentLang === "tr") return `${withYear(t)} nereden izlenir? ${t.dubServices.length ? "Türkçe dublaj var" : "Türkçe dublaj var mı?"}`;
  // A dub only matters for titles not originally in the edition's language.
  const foreign = t.originalLang !== e.contentLang;
  if (!foreign) return t.services.length ? `Where to watch ${withYear(t)}: streaming in the US` : `Where to watch ${withYear(t)}`;
  return `Where to watch ${withYear(t)}${t.dubServices.length ? " with English dub" : ": is there an English dub?"}`;
}

export function titleDescription(e: Edition, t: TitleCopyInput): string {
  const head = withYear(t);
  if (e.contentLang === "tr") {
    return t.services.length
      ? `${head} ${e.countryName}'de ${t.services.join(", ")} üzerinde. ${t.dubServices.length ? `Türkçe dublaj: ${t.dubServices.join(", ")}.` : "Türkçe dublaj henüz doğrulanmadı."} Fiyatlar, altyazı ve tarihçe.`
      : `${t.name} şu an ${e.countryName}'de yasal olarak yayında değil. Geldiğinde haber verelim.`;
  }
  const foreign = t.originalLang !== e.contentLang;
  if (!t.services.length) return `${t.name} isn't streaming legally in the ${e.countryName} right now. Follow it and we'll tell you when it arrives.`;
  const dub = !foreign ? "" : t.dubServices.length ? ` English dub: ${t.dubServices.join(", ")}.` : " No service confirms an English dub yet.";
  return `${head} is streaming in the ${e.countryName} on ${t.services.join(", ")}.${dub} Prices, subtitles and history, checked daily.`;
}

export type HomeCopy = { title: string; description: string; introHeading: string; introText: string };

export function homeCopy(e: Edition, siteName: string): HomeCopy {
  if (e.contentLang === "tr") {
    return {
      title: `Türkçe dublaj filmler ve diziler hangi platformda? · ${siteName} ${e.countryName}`,
      description:
        "Netflix, Disney+, Prime Video, HBO Max ve diğer yasal platformlarda hangi film ve dizinin Türkçe dublaj ya da altyazıyla olduğunu her gün kontrol ediyoruz.",
      introHeading: "Türkçe dublaj filmler ve diziler — hangi platformda?",
      introText: `${siteName}; Netflix, Disney+, Prime Video, HBO Max ve Crunchyroll gibi Türkiye'deki yasal platformları her gün kontrol eder ve hangi film ve dizinin Türkçe dublaj ya da altyazıyla izlenebildiğini gösterir.`,
    };
  }
  return {
    title: `Where to watch movies and TV shows, with dub and subtitle languages · ${siteName} ${e.countryName}`,
    description:
      "See which streaming service has a movie or show in the United States and whether it has an English dub or subtitles. Netflix, Prime Video, Disney+, HBO Max and Crunchyroll, checked daily.",
    introHeading: "Where to watch, and in which language",
    introText: `${siteName} checks Netflix, Prime Video, Disney+, HBO Max and Crunchyroll in the ${e.countryName} every day and shows where a movie or show is streaming legally, and whether it has an English dub or subtitles.`,
  };
}
