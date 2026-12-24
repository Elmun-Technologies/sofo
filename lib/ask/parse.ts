/**
 * "Ask Zuu" — turns one sentence (Turkish or English) into catalogue filters. Pure and deterministic:
 * no language model, so nothing is invented; words it does not know are returned in `ignored`.
 */
import { langName } from "../lang";
import { transliterate } from "../slug";

export const MAX_ASK_LENGTH = 200;

export type AskGenre = {
  /** Label shown to the visitor */
  name: string;
  /** TMDB genre names that count (movies and series use different ones) */
  any: string[];
};

export type AskIntent = {
  type?: "movie" | "tv";
  kids?: true;
  anime?: true;
  animation?: true;
  genres: AskGenre[];
  without: AskGenre[];
  /** Service slug, e.g. "netflix" */
  service?: string;
  audio?: { lang: string; kind: "audio" | "subtitle" };
  originalLang?: string;
  free?: true;
  maxRuntime?: number;
  fromYear?: number;
  toYear?: number;
  sort: "popular" | "top" | "newest";
  /** "something like X" */
  like?: string;
  /** Words that were not understood */
  ignored: string[];
};

const g = (name: string, ...any: string[]): AskGenre => ({ name, any: any.length ? any : [name] });
const SCI_FI = g("Sci-fi", "Science Fiction", "Sci-Fi & Fantasy");

/** Folded text → genre. Turkish entries are stems: suffixes ("komedisi", "korkutucu") are allowed. */
const GENRES: [RegExp, AskGenre][] = [
  [/\b(?:bilim ?kurgu\w*|sci ?fi|science fiction|uzay\w*|space)\b/g, SCI_FI],
  [/\b(?:romantik komedi\w*|rom ?coms?|romantic comed\w+)\b/g, g("Romantic comedy", "Romance")],
  [/\b(?:komedi\w*|komik\w*|comed\w+|funny|gulmek|gulme\w*|eglenceli|laugh\w*)\b/g, g("Comedy")],
  [/\b(?:korku\w*|korkunc\w*|horror|scary|creepy)\b/g, g("Horror")],
  [/\b(?:gerilim\w*|thrillers?|suspense\w*|tense)\b/g, g("Thriller")],
  [/\b(?:aksiyon\w*|action|dovus\w*|fight\w*)\b/g, g("Action", "Action", "Action & Adventure")],
  [/\b(?:macera\w*|adventures?)\b/g, g("Adventure", "Adventure", "Action & Adventure")],
  [/\b(?:romantik\w*|ask|romance|romantic|love stor(?:y|ies))\b/g, g("Romance")],
  [/\b(?:suc|polisiye\w*|mafya\w*|crime|detective|mafia)\b/g, g("Crime")],
  [/\b(?:gizem\w*|myster(?:y|ies))\b/g, g("Mystery")],
  [/\b(?:fantastik\w*|fantezi\w*|fantasy|buyu\w*|magic\w*)\b/g, g("Fantasy", "Fantasy", "Sci-Fi & Fantasy")],
  [/\b(?:belgesel\w*|documentar(?:y|ies)|docu\w*)\b/g, g("Documentary")],
  [/\b(?:savas\w*|war)\b/g, g("War", "War", "War & Politics")],
  [/\b(?:tarihi\w*|tarih|history|historical)\b/g, g("History")],
  [/\b(?:muzik\w*|muzikal\w*|musicals?|music)\b/g, g("Music")],
  [/\b(?:western|kovboy\w*|cowboys?)\b/g, g("Western")],
  [/\b(?:dram|drama|dramatik|dramas|duygusal|sad|aglatan)\b/g, g("Drama")],
  [/\b(?:reality|yarisma\w*)\b/g, g("Reality")],
];

const SERVICES: [RegExp, string][] = [
  [/\b(?:netflix\w*)\b/g, "netflix"],
  [/\b(?:amazon prime(?: video\w*)?|prime video\w*|amazon\w*|prime\w*)\b/g, "prime-video"],
  [/\b(?:disney ?(?:plus|arti)?\w*)\b/g, "disney-plus"],
  [/\b(?:hbo(?: ?max\w*)?)\b/g, "hbo-max"],
  [/\b(?:crunchyroll\w*)\b/g, "crunchyroll"],
];

/** Names of a language as people type them (folded): spoken language, and the people/country form. */
const LANGS: { lang: string; spoken: string; origin?: string }[] = [
  { lang: "tr", spoken: "turkce|turkish", origin: "turk|yerli|turkish" },
  { lang: "en", spoken: "ingilizce|english" },
  { lang: "fr", spoken: "fransizca|french|francais", origin: "fransiz|french" },
  { lang: "de", spoken: "almanca|german|deutsch", origin: "alman|german" },
  { lang: "es", spoken: "ispanyolca|spanish|espanol", origin: "ispanyol|spanish" },
  { lang: "it", spoken: "italyanca|italian", origin: "italyan|italian" },
  { lang: "ko", spoken: "korece|korean", origin: "kore|koreli|korean|k drama|kdrama|k dramas|kdramas" },
  { lang: "ja", spoken: "japonca|japanese", origin: "japon|japanese" },
  { lang: "hi", spoken: "hintce|hindi", origin: "hint|hindi|indian|bollywood" },
  { lang: "ru", spoken: "rusca|russian", origin: "rus|russian" },
  { lang: "zh", spoken: "cince|chinese", origin: "cin|chinese" },
];

const DUB = "dublaj\\w*|dub|dubs|dubbed|seslendirme\\w*|audio";
const SUB = "altyazi\\w*|alt yazi\\w*|subtitles?|subtitled|subs?|subbed";

/** Words that carry no filter. Everything else that stays unmatched is reported as ignored. */
const FILLER = new Set(
  (
    "a an the and or of for to in on at with me my i we us our you is are was it its that this these some any something anything want wanna need find show give watch watching looking see please can could which what where " +
    "movie movies film films series show shows tv good great nice really very family night tonight evening weekend about from by " +
    "bir bi ve veya ile icin bana bize ben biz sen bu su o da de ki mi mu ne hangi olan olsun olarak gibi istiyorum istiyoruz ister lazim var oner onerir misin onerisi oneri bul goster izle izlemek izleyebilecegim izleyebilecegimiz izlenecek izleyelim izlesem seyretmek seyredelim " +
    "aksam aksami bugun bu gece gecesi hafta sonu guzel iyi cok tum bir sey seyler uzerinde uzerinden platformunda uzerine icinde ile dilinde dili"
  ).split(" "),
);

function fold(input: string): string {
  return transliterate(input.slice(0, MAX_ASK_LENGTH).replace(/(\d)[.,](\d)/g, "$1_$2"))
    .toLowerCase()
    .replace(/['’ʻ`]/g, "")
    .replace(/[^\p{L}\p{N}_]+/gu, " ")
    .trim();
}

const num = (s: string) => Number(s.replace("_", "."));

export function parseAsk(input: string, opts: { contentLang: string; services: readonly string[]; now?: Date }): AskIntent {
  const intent: AskIntent = { genres: [], without: [], sort: "popular", ignored: [] };
  let text = ` ${fold(input)} `;
  /** Runs `fn` on the first match and blanks every match. */
  const take = (re: RegExp, fn: (m: RegExpMatchArray) => void): boolean => {
    const m = text.match(new RegExp(re.source, "u"));
    if (!m) return false;
    fn(m);
    text = text.replace(new RegExp(re.source, "gu"), " ");
    return true;
  };

  // "like Dark" / "Dark gibi" / "Dark benzeri": keep the rest of the sentence for other filters.
  if (!take(/\b(?:something |anything |movies? |shows? |series |films? )?(?:similar to|like) (.+?)(?= (?:on|with|but|in|for|under|from|and) |\s*$)/, (m) => (intent.like = m[1]!.trim())))
    take(/^ (.+?) (?:gibi|benzeri|tarzi|tarzinda)\b/, (m) => (intent.like = m[1]!.trim()));

  // Languages before countries: "türkçe dublaj", "Spanish audio", "in English".
  for (const { lang, spoken } of LANGS) {
    if (intent.audio) break;
    void (take(new RegExp(`\\b(?:${spoken}) (?:${DUB})\\b`), () => (intent.audio = { lang, kind: "audio" })) ||
      take(new RegExp(`\\b(?:${spoken}) (?:${SUB})\\b`), () => (intent.audio = { lang, kind: "subtitle" })) ||
      take(new RegExp(`\\b(?:(?:in|speaks?) (?:${spoken})|\\w+ce(?<=${spoken.split("|")[0]}))\\b`), () => (intent.audio = { lang, kind: "audio" })));
  }
  if (!intent.audio) {
    void (take(new RegExp(`\\b(?:${DUB})\\b`), () => (intent.audio = { lang: opts.contentLang, kind: "audio" })) ||
      take(new RegExp(`\\b(?:${SUB})\\b`), () => (intent.audio = { lang: opts.contentLang, kind: "subtitle" })));
  }

  for (const [re, slug] of SERVICES) if (!intent.service && opts.services.includes(slug)) take(re, () => (intent.service = slug));

  take(/\b(?:anime\w*)\b/, () => (intent.anime = true));
  take(/\b(?:animasyon\w*|cizgi film\w*|animation|animated|cartoons?)\b/, () => (intent.animation = true));
  take(/\b(?:cocuk\w*|kids?|child(?:ren)?|toddlers?|aile\w*|family friendly|(?:whole|with the) family|oglum\w*|kizim\w*|my (?:son|daughter))\b/, () => (intent.kids = true));

  // Length: "90 dakikadan kısa", "under 2 hours", "1,5 saat".
  const minutes = (n: string, unit: string) => Math.round(num(n) * (/^(?:s|h)/.test(unit) ? 60 : 1));
  const UNIT = "(saat|dakika|dk|hours?|hrs?|h|minutes?|mins?|min)";
  void (take(new RegExp(`\\b(?:under|less than|shorter than|max|up to|en fazla|below) (\\d[\\d_]*) ?${UNIT}\\b`), (m) => (intent.maxRuntime = minutes(m[1]!, m[2]!))) ||
    take(new RegExp(`\\b(\\d[\\d_]*) ?${UNIT}\\w*(?: (?:kisa|az|altinda|alti|or less|max)\\w*)?\\b`), (m) => (intent.maxRuntime = minutes(m[1]!, m[2]!))));
  take(/\b(?:kisa|short)\b/, () => (intent.maxRuntime ??= 95));

  // Years: "2015 sonrası", "after 2015", "90lar", "2010s", "2024".
  const thisYear = (opts.now ?? new Date()).getUTCFullYear();
  const Y = "(19[2-9]\\d|20[0-4]\\d)";
  take(new RegExp(`\\b(?:after|since|newer than) ${Y}\\b|\\b${Y}\\w* (?:sonra\\w*|beri|itibaren)\\b`), (m) => (intent.fromYear = Number(m[1] ?? m[2])));
  take(new RegExp(`\\b(?:before|older than) ${Y}\\b|\\b${Y}\\w* once\\w*\\b`), (m) => (intent.toYear = Number(m[1] ?? m[2]) - 1));
  take(/\b(?:19|20)?([0-9]0)(?:s|lar\w*|ler\w*)\b/, (m) => {
    const d = Number(m[1]);
    const start = /\b20/.test(m[0]) ? 2000 + d : /\b19/.test(m[0]) ? 1900 + d : d <= 20 ? 2000 + d : 1900 + d;
    intent.fromYear = start;
    intent.toYear = start + 9;
  });
  if (intent.fromYear === undefined && intent.toYear === undefined) take(new RegExp(`\\b${Y}\\b`), (m) => (intent.fromYear = intent.toYear = Number(m[1])));
  take(/\b(?:bu yil\w*|this year)\b/, () => (intent.fromYear = thisYear));
  take(/\b(?:klasik\w*|eski\w*|classics?|old)\b/, () => (intent.toYear ??= 1999));
  take(/\b(?:yeni\w*|son cikan\w*|new|newest|latest|recent)\b/, () => (intent.sort = "newest"));
  take(/\b(?:en iyi\w*|yuksek puanli|kaliteli|best|top(?: rated)?|highest rated|acclaimed)\b/, () => (intent.sort = "top"));
  take(/\b(?:populer\w*|trend\w*|popular)\b/, () => undefined);
  take(/\b(?:bedava\w*|ucretsiz\w*|free)\b/, () => (intent.free = true));

  // Genres, with "not / without / no X" and "X olmasın / olmayan / değil / içermeyen".
  for (const [re, genre] of GENRES) {
    const word = re.source.replace(/^\\b|\\b$/g, "");
    const no = take(new RegExp(`\\b(?:not(?: too| so)?|no|without|except) ${word}\\b|\\b${word} (?:olmasin|olmayan|degil|haric|istemiyorum|icermeyen)\\b`), () => intent.without.push(genre));
    if (!no) take(re, () => intent.genres.push(genre));
  }

  for (const { lang, origin } of LANGS) {
    if (!origin || intent.originalLang) continue;
    take(new RegExp(`\\b(?:${origin})(?: yapimi)?\\b`), () => (intent.originalLang = lang));
  }

  const tv = /\b(?:dizi\w*|series|tv|shows)\b/;
  const movie = /\b(?:film\w*|movies?|sinema)\b/;
  const isTv = take(tv, () => undefined);
  const isMovie = take(movie, () => undefined);
  if (isTv !== isMovie) intent.type = isTv ? "tv" : "movie";

  intent.ignored = [...new Set(text.split(" ").filter((w) => w.length > 1 && !FILLER.has(w)))];
  return intent;
}

export type AskKey = "like" | "service" | "audio" | "originalLang" | "type" | "kids" | "anime" | "animation" | "genres" | "without" | "free" | "maxRuntime" | "years";

/** What was understood, for the visitor: one label per filter. */
export function describeAsk(i: AskIntent, serviceName: (slug: string) => string): { key: AskKey; label: string }[] {
  const out: { key: AskKey; label: string }[] = [];
  const add = (key: AskKey, label: string | false | undefined) => {
    if (label) out.push({ key, label });
  };
  add("like", i.like && `Like “${i.like}”`);
  add("type", i.type && (i.type === "tv" ? "Series" : "Movies"));
  add("kids", i.kids && "For kids");
  add("anime", i.anime && "Anime");
  add("animation", i.animation && "Animation");
  add("genres", i.genres.map((x) => x.name).join(" + "));
  add("without", i.without.length > 0 && `No ${i.without.map((x) => x.name.toLowerCase()).join(", ")}`);
  add("originalLang", i.originalLang && `Originally in ${langName(i.originalLang)}`);
  add("audio", i.audio && `${langName(i.audio.lang)} ${i.audio.kind === "audio" ? "audio" : "subtitles"}`);
  add("service", i.service && `On ${serviceName(i.service)}`);
  add("free", i.free && "Free to watch");
  add("maxRuntime", i.maxRuntime !== undefined && `Up to ${i.maxRuntime} min`);
  if (i.fromYear !== undefined || i.toYear !== undefined) {
    add("years", i.fromYear === i.toYear ? String(i.fromYear) : i.toYear === undefined ? `Since ${i.fromYear}` : i.fromYear === undefined ? `Before ${i.toYear + 1}` : `${i.fromYear}–${i.toYear}`);
  }
  return out;
}

/** The same request with one filter removed. */
export function withoutKey(i: AskIntent, key: AskKey): AskIntent {
  if (key === "years") return { ...i, fromYear: undefined, toYear: undefined };
  if (key === "genres" || key === "without") return { ...i, [key]: [] };
  return { ...i, [key]: undefined };
}
