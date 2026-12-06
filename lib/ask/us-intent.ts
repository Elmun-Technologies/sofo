/**
 * "Ask sofo" v1 for the US pages: a rule-based reader for questions like
 * "Is Encanto on Disney+ in Spanish?" or "turkish series with english subtitles".
 * No LLM: known words become filters, everything else is the title to look up.
 * Pure (unit-tested); the page turns the result into a search + an answer.
 */
import { foldQuery } from "../search";

export type AskLanguage = { lang: string; kind: "audio" | "subtitle" };
export type AskGenre = { label: string; names: string[] };

export type UsIntent = {
  /** Folded words left for the title search ("" = no title asked) */
  match: string;
  type?: "movie" | "tv";
  /** Service slug */
  service?: string;
  language?: AskLanguage;
  /** TMDB genre names (English, as stored in title.genres) — any of them */
  genre?: AskGenre;
  /** Free or free with ads */
  free: boolean;
  /** Turkish originals ("turkish series", "novelas turcas") */
  turkish: boolean;
};

/** Language words (folded) → ISO 639-1. */
const LANGS: Record<string, string> = {
  spanish: "es", espanol: "es", castellano: "es", latino: "es", latin: "es",
  english: "en", ingles: "en",
  turkish: "tr", turco: "tr", turca: "tr", turcas: "tr", turcos: "tr",
  french: "fr", frances: "fr",
  portuguese: "pt", portugues: "pt",
  german: "de", aleman: "de",
  italian: "it", italiano: "it",
  japanese: "ja", japones: "ja",
  korean: "ko", coreano: "ko",
  hindi: "hi",
  arabic: "ar", arabe: "ar",
};
/** English dub words: "dubbed" alone means an English dub in the US ("demon slayer dubbed"). */
const DUB_EN = new Set(["dub", "dubbed", "dubbing", "voice", "voices", "voiceover"]);
/** Spanish dub words: "doblada" alone means Spanish audio. */
const DUB_ES = new Set(["doblaje", "doblada", "doblado", "dobladas", "doblados"]);
const AUDIO = new Set(["audio", ...DUB_EN, ...DUB_ES]);
const SUBS = new Set(["subtitles", "subtitle", "subs", "sub", "subbed", "subtitled", "captions", "subtitulos", "subtitulada", "subtitulado", "subtituladas", "subtitulados"]);
const MOVIE = new Set(["movie", "movies", "film", "films", "pelicula", "peliculas"]);
const TV = new Set(["series", "serie", "show", "shows", "tv", "novela", "novelas", "dizi", "dizis", "telenovela", "telenovelas"]);

/** Genre words (folded, one or two words) → TMDB English genre names of movies and series. */
const GENRES: { label: string; names: string[]; words: string[] }[] = [
  { label: "Action", names: ["Action", "Action & Adventure"], words: ["action", "accion"] },
  { label: "Adventure", names: ["Adventure", "Action & Adventure"], words: ["adventure", "adventures", "aventura", "aventuras"] },
  { label: "Animation", names: ["Animation"], words: ["animated", "animation", "cartoon", "cartoons", "animadas", "animados", "animacion", "dibujos animados"] },
  { label: "Comedy", names: ["Comedy"], words: ["comedy", "comedies", "comedia", "comedias", "funny"] },
  { label: "Crime", names: ["Crime"], words: ["crime", "crimen", "policiacas"] },
  { label: "Documentary", names: ["Documentary"], words: ["documentary", "documentaries", "docuseries", "documental", "documentales"] },
  { label: "Drama", names: ["Drama"], words: ["drama", "dramas"] },
  { label: "Family", names: ["Family", "Kids"], words: ["family", "kids", "familia", "familiares", "infantiles", "ninos"] },
  { label: "Fantasy", names: ["Fantasy", "Sci-Fi & Fantasy"], words: ["fantasy", "fantasia"] },
  { label: "Horror", names: ["Horror"], words: ["horror", "scary", "terror", "miedo"] },
  { label: "Mystery", names: ["Mystery"], words: ["mystery", "mysteries", "misterio"] },
  { label: "Romance", names: ["Romance"], words: ["romance", "romantic", "romcom", "romcoms", "romantica", "romanticas", "romanticos"] },
  { label: "Sci-fi", names: ["Science Fiction", "Sci-Fi & Fantasy", "Sci-Fi"], words: ["sci fi", "scifi", "science fiction", "ciencia ficcion"] },
  { label: "Thriller", names: ["Thriller"], words: ["thriller", "thrillers", "suspense"] },
  { label: "War", names: ["War", "War & Politics"], words: ["war", "guerra"] },
  { label: "Western", names: ["Western"], words: ["western", "westerns"] },
];
const FREE = new Set(["free", "gratis"]);
/** Glue words dropped only next to something we understood ("in spanish", "on netflix", "with subtitles"). */
const GLUE = new Set(["in", "on", "en", "with", "con", "via", "the", "a"]);
/** Small words that are never a title on their own ("peliculas de terror" leaves "de"). */
const STOP = new Set([...GLUE, "de", "del", "el", "la", "las", "los", "of", "and", "y", "for", "para", "some", "any", "good", "best", "buenas", "mejores"]);
/** Question words — never a whole title on their own. */
const QUESTION = new Set([
  "where", "watch", "stream", "streaming", "online", "legally", "legal", "available", "find",
  "donde", "ver", "puedo", "disponible",
]);
const LEADING = new Set(["is", "are", "can", "does", "do", "i", "to", "it", "me", "esta", "hay"]);

/** Service aliases (folded). `onlyAfterOn`: a common word ("max", "prime") counts only after "on"/"en". */
const SERVICES: { slug: string; names: string[]; onlyAfterOn?: string[] }[] = [
  { slug: "netflix", names: ["netflix"] },
  { slug: "prime-video", names: ["amazon prime video", "prime video", "amazon prime", "amazon"], onlyAfterOn: ["prime"] },
  { slug: "disney-plus", names: ["disney plus", "disneyplus"], onlyAfterOn: ["disney"] },
  { slug: "hbo-max", names: ["hbo max", "hbomax", "hbo"], onlyAfterOn: ["max"] },
  { slug: "hulu", names: ["hulu"] },
  { slug: "apple-tv", names: ["apple tv plus", "apple tv", "appletv"], onlyAfterOn: ["apple"] },
  { slug: "peacock", names: ["peacock"] },
  { slug: "paramount-plus", names: ["paramount plus"], onlyAfterOn: ["paramount"] },
  { slug: "tubi", names: ["tubi"] },
  { slug: "pluto-tv", names: ["pluto tv", "plutotv"], onlyAfterOn: ["pluto"] },
  { slug: "roku-channel", names: ["the roku channel", "roku channel"], onlyAfterOn: ["roku"] },
  { slug: "crunchyroll", names: ["crunchyroll"] },
  { slug: "starz", names: ["starz"] },
  { slug: "amc-plus", names: ["amc plus"], onlyAfterOn: ["amc"] },
  { slug: "shudder", names: ["shudder"] },
  { slug: "britbox", names: ["britbox"] },
  { slug: "acorn-tv", names: ["acorn tv"], onlyAfterOn: ["acorn"] },
  { slug: "criterion-channel", names: ["the criterion channel", "criterion channel"], onlyAfterOn: ["criterion"] },
  { slug: "mubi", names: ["mubi"] },
  { slug: "kanopy", names: ["kanopy"] },
  { slug: "curiosity-stream", names: ["curiosity stream"] },
  { slug: "discovery-plus", names: ["discovery plus"], onlyAfterOn: ["discovery"] },
  { slug: "globoplay", names: ["globoplay"] },
  { slug: "zee5", names: ["zee5", "zee 5"] },
];

const ON = new Set(["on", "en", "via"]);

/** Longest service alias starting at token i; returns [slug, length] or null. */
function serviceAt(tokens: string[], i: number): [string, number] | null {
  let best: [string, number] | null = null;
  for (const s of SERVICES) {
    for (const name of s.names) {
      const words = name.split(" ");
      if (words.every((w, k) => tokens[i + k] === w) && (!best || words.length > best[1])) best = [s.slug, words.length];
    }
    if (!best && s.onlyAfterOn?.includes(tokens[i] ?? "") && ON.has(tokens[i - 1] ?? "")) best = [s.slug, 1];
  }
  return best;
}

export function parseUsQuestion(input: string): UsIntent {
  const tokens = foldQuery(input).split(" ").filter(Boolean);
  const used = new Array<boolean>(tokens.length).fill(false);
  const intent: UsIntent = { match: "", free: false, turkish: false };
  const take = (...idx: number[]) => idx.forEach((k) => (used[k] = true));
  // Drop the glue word right before an understood phrase ("on netflix", "in spanish", "with subtitles").
  const takeGlue = (k: number) => {
    if (k >= 0 && !used[k] && GLUE.has(tokens[k]!)) used[k] = true;
  };

  // 1. Services first: "apple tv", "pluto tv" must not leave a stray "tv".
  for (let i = 0; i < tokens.length; i++) {
    if (used[i]) continue;
    const hit = serviceAt(tokens, i);
    if (!hit || intent.service) continue;
    intent.service = hit[0];
    for (let k = 0; k < hit[1]; k++) take(i + k);
    takeGlue(i - 1);
    i += hit[1] - 1;
  }

  // 2. Languages: "<lang> <kind>", "<kind> (in) <lang>", "in <lang>", "turkish series".
  for (let i = 0; i < tokens.length; i++) {
    const lang = LANGS[tokens[i]!];
    if (used[i] || !lang) continue;
    const kindAt = (k: number) => (AUDIO.has(tokens[k] ?? "") ? "audio" : SUBS.has(tokens[k] ?? "") ? "subtitle" : null);
    const after = kindAt(i + 1);
    const before = kindAt(i - 1) ?? (GLUE.has(tokens[i - 1] ?? "") ? kindAt(i - 2) : null);
    if (after && !intent.language) {
      intent.language = { lang, kind: after };
      take(i, i + 1);
      takeGlue(i - 1);
      continue;
    }
    if (before && !intent.language) {
      const kp = kindAt(i - 1) ? i - 1 : i - 2;
      intent.language = { lang, kind: before };
      take(i, kp);
      takeGlue(i - 1);
      takeGlue(kp - 1);
      continue;
    }
    // "turkish series", "novelas turcas", "turkish" alone → Turkish originals.
    if (lang === "tr" && !intent.turkish) {
      intent.turkish = true;
      take(i);
      continue;
    }
    // "in spanish", "spanish movies", "en español" → audio in that language.
    if (!intent.language) {
      intent.language = { lang, kind: "audio" };
      take(i);
      takeGlue(i - 1);
    }
  }

  // 3. Lone kind words: "with subtitles" (no language) → English subtitles; "dubbed" → English audio (an English
  //    dub, as US viewers mean it); "doblada" → Spanish audio.
  for (let i = 0; i < tokens.length; i++) {
    if (used[i] || intent.language) continue;
    if (SUBS.has(tokens[i]!)) {
      intent.language = { lang: "en", kind: "subtitle" };
      take(i);
      takeGlue(i - 1);
    } else if (DUB_EN.has(tokens[i]!) || DUB_ES.has(tokens[i]!)) {
      intent.language = { lang: DUB_ES.has(tokens[i]!) ? "es" : "en", kind: "audio" };
      take(i);
      takeGlue(i - 1);
    }
  }

  // 4. Genre (one; "sci fi", "dibujos animados" are two words). Titles that are only a genre word
  //    ("Western", "Drama") are rare; the page retries the whole text as a title when nothing strong matched.
  for (let i = 0; i < tokens.length && !intent.genre; i++) {
    if (used[i]) continue;
    for (const g of GENRES) {
      const w = g.words.find((x) => x.split(" ").every((part, k) => tokens[i + k] === part && !used[i + k]));
      if (!w) continue;
      intent.genre = { label: g.label, names: g.names };
      for (let k = 0; k < w.split(" ").length; k++) take(i + k);
      break;
    }
  }
  // "Turkish dramas" = Turkish series (dizi are dramas): the type, not a genre filter.
  if (intent.turkish && intent.genre?.label === "Drama" && !intent.type) {
    intent.type = "tv";
    delete intent.genre;
  }

  // 5. Type, free, question words.
  for (let i = 0; i < tokens.length; i++) {
    const w = tokens[i]!;
    if (used[i]) continue;
    if (!intent.type && MOVIE.has(w)) {
      intent.type = "movie";
      take(i);
    } else if (!intent.type && TV.has(w)) {
      intent.type = "tv";
      take(i);
    } else if (FREE.has(w)) {
      intent.free = true;
      take(i);
      // "free with ads", "for free"
      if (tokens[i + 1] === "with" && tokens[i + 2] === "ads") take(i + 1, i + 2);
      if (tokens[i - 1] === "for") take(i - 1);
    } else if (QUESTION.has(w)) {
      take(i);
      if (w === "where" && tokens[i + 1] === "to") take(i + 1);
    }
  }

  // 6. Leading question words ("is …", "can i …") and dangling glue at either end.
  let start = 0;
  while (start < tokens.length && (used[start] || LEADING.has(tokens[start]!) || GLUE.has(tokens[start]!))) used[start++] = true;
  let end = tokens.length - 1;
  while (end >= 0 && (used[end] || GLUE.has(tokens[end]!) || LEADING.has(tokens[end]!))) used[end--] = true;

  const rest = tokens.filter((_, k) => !used[k]);
  intent.match = rest.every((w) => STOP.has(w) || LEADING.has(w)) ? "" : rest.join(" ");
  return intent;
}

const LANG_NAMES: Record<string, string> = {
  es: "Spanish", en: "English", tr: "Turkish", fr: "French", pt: "Portuguese", de: "German", it: "Italian", ja: "Japanese", ko: "Korean", hi: "Hindi", ar: "Arabic",
};
export const askLanguageName = (lang: string) => LANG_NAMES[lang] ?? lang;
export const askLanguageLabel = (l: AskLanguage) => `${askLanguageName(l.lang)} ${l.kind === "audio" ? "audio" : "subtitles"}`;
