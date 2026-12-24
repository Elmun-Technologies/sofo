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

type LocalCopy = { tag: (t: TitleCopyInput, foreign: boolean) => string; description: (t: TitleCopyInput, foreign: boolean) => string; home: (site: string) => HomeCopy };

/** Editions with their own search phrasing. A native speaker should read these before the edition opens. */
const LOCAL: Record<string, LocalCopy> = {
  fr: {
    tag: (t, foreign) => `Où regarder ${withYear(t)} en streaming${foreign ? (t.dubServices.length ? " en VF" : " : VF ou VOSTFR ?") : " ?"}`,
    description: (t, foreign) =>
      t.services.length
        ? `${withYear(t)} est disponible en France sur ${t.services.join(", ")}.${foreign ? (t.dubServices.length ? ` VF : ${t.dubServices.join(", ")}.` : " VF non confirmée par les plateformes.") : ""} Prix, sous-titres et historique, vérifiés chaque jour.`
        : `${t.name} n'est pas disponible légalement en streaming en France pour le moment. Suivez ce titre pour savoir quand il arrive.`,
    home: (site) => ({
      title: `Où regarder films et séries en VF ou VOSTFR · ${site} France`,
      description: "Sur quelle plateforme voir un film ou une série en France, et en quelle langue : VF ou VOSTFR. Netflix, Prime Video, Disney+, HBO Max et Crunchyroll, vérifiés chaque jour.",
      introHeading: "Films et séries en VF ou VOSTFR : sur quelle plateforme ?",
      introText: `${site} vérifie chaque jour Netflix, Prime Video, Disney+, HBO Max et Crunchyroll en France et indique où voir légalement un film ou une série, en VF ou en VOSTFR.`,
      introMore: "Une langue n'est affichée que si la plateforme la confirme ; sinon, nous écrivons « Not confirmed by the service », sans jamais deviner. Chaque résultat indique la date de la dernière vérification. Nous n'hébergeons aucune vidéo et ne proposons aucun lien vers des sites pirates.",
    }),
  },
  de: {
    tag: (t, foreign) => `${withYear(t)} streamen: wo läuft es${foreign ? (t.dubServices.length ? " auf Deutsch" : " und gibt es das auf Deutsch") : ""}?`,
    description: (t, foreign) =>
      t.services.length
        ? `${withYear(t)} läuft in Deutschland bei ${t.services.join(", ")}.${foreign ? (t.dubServices.length ? ` Auf Deutsch: ${t.dubServices.join(", ")}.` : " Deutsche Tonspur noch nicht bestätigt.") : ""} Preise, Untertitel und Verlauf, täglich geprüft.`
        : `${t.name} ist in Deutschland zurzeit bei keinem legalen Anbieter verfügbar. Folge dem Titel und wir sagen dir, wann er kommt.`,
    home: (site) => ({
      title: `Wo läuft was? Filme und Serien auf Deutsch streamen · ${site} Deutschland`,
      description: "Bei welchem Anbieter ein Film oder eine Serie in Deutschland läuft und ob es deutschen Ton oder Untertitel gibt. Netflix, Prime Video, Disney+, HBO Max und Crunchyroll, täglich geprüft.",
      introHeading: "Filme und Serien auf Deutsch: Wo laufen sie?",
      introText: `${site} prüft täglich Netflix, Prime Video, Disney+, HBO Max und Crunchyroll in Deutschland und zeigt, wo ein Film oder eine Serie legal läuft und ob es deutschen Ton oder Untertitel gibt.`,
      introMore: "Eine Sprache zeigen wir nur, wenn der Anbieter sie bestätigt; sonst steht dort „Not confirmed by the service“. Wir raten nie. Bei jedem Ergebnis steht, wann es zuletzt geprüft wurde. Wir speichern keine Videos und verlinken nie auf illegale Seiten.",
    }),
  },
  es: {
    tag: (t, foreign) => (foreign && !t.dubServices.length ? `Dónde ver ${withYear(t)}: ¿está en español?` : `Dónde ver ${withYear(t)} online${foreign ? " en español" : ""}`),
    description: (t, foreign) =>
      t.services.length
        ? `${withYear(t)} está disponible en España en ${t.services.join(", ")}.${foreign ? (t.dubServices.length ? ` Con doblaje en español: ${t.dubServices.join(", ")}.` : " Doblaje en español sin confirmar.") : ""} Precios, subtítulos e historial, revisados a diario.`
        : `${t.name} no está disponible legalmente en España ahora mismo. Síguelo y te avisamos cuando llegue.`,
    home: (site) => ({
      title: `Dónde ver películas y series en español · ${site} España`,
      description: "En qué plataforma está cada película o serie en España y si tiene doblaje o subtítulos en español. Netflix, Prime Video, Disney+, HBO Max y Crunchyroll, revisados a diario.",
      introHeading: "Películas y series en español: ¿en qué plataforma?",
      introText: `${site} revisa a diario Netflix, Prime Video, Disney+, HBO Max y Crunchyroll en España y muestra dónde ver legalmente una película o serie, y si tiene doblaje o subtítulos en español.`,
      introMore: "Solo mostramos un idioma cuando la plataforma lo confirma; si no, escribimos «Not confirmed by the service» y nunca lo suponemos. Cada resultado indica cuándo se revisó por última vez. No alojamos vídeos ni enlazamos a sitios piratas.",
    }),
  },
};

const withYear = (t: TitleCopyInput) => `${t.name}${t.year ? ` (${t.year})` : ""}`;

export function titleTag(e: Edition, t: TitleCopyInput): string {
  if (e.contentLang === "tr") return `${withYear(t)} nereden izlenir? ${t.dubServices.length ? "Türkçe dublaj var" : "Türkçe dublaj var mı?"}`;
  const local = LOCAL[e.contentLang];
  if (local) return local.tag(t, t.originalLang !== e.contentLang);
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
  const local = LOCAL[e.contentLang];
  if (local) return local.description(t, foreign);
  if (!t.services.length) return `${t.name} isn't streaming legally in the ${e.countryName} right now. Follow it and we'll tell you when it arrives.`;
  const dub = !foreign ? "" : t.dubServices.length ? ` English dub: ${t.dubServices.join(", ")}.` : " No service confirms an English dub yet.";
  return `${head} is streaming in the ${e.countryName} on ${t.services.join(", ")}.${dub} Prices, subtitles and history, checked daily.`;
}

export type HomeCopy = { title: string; description: string; introHeading: string; introText: string; introMore?: string };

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
  const local = LOCAL[e.contentLang];
  if (local) return local.home(siteName);
  return {
    title: `Where to watch movies and TV shows, with dub and subtitle languages · ${siteName} ${e.countryName}`,
    description:
      "See which streaming service has a movie or show in the United States and whether it has an English dub or subtitles. Netflix, Prime Video, Disney+, HBO Max and Crunchyroll, checked daily.",
    introHeading: "Where to watch, and in which language",
    introText: `${siteName} checks Netflix, Prime Video, Disney+, HBO Max and Crunchyroll in the ${e.countryName} every day and shows where a movie or show is streaming legally, and whether it has an English dub or subtitles.`,
  };
}
