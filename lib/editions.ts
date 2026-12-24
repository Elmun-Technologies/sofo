/**
 * Editions = country catalogues (/tr, later /us, /fr...). UI copy defaults to English;
 * localized titles, slugs and language terms come from the edition.
 */
export type Edition = {
  /** URL segment, e.g. "tr" */
  code: string;
  /** ISO 3166-1 alpha-2 country of the catalogue */
  country: string;
  countryName: string;
  /** Content language (TitleLocalization.lang, slugs) */
  contentLang: string;
  /** hreflang value for this edition's pages */
  hreflang: string;
  /** Short label shown in the edition switcher, e.g. "TR · EN" */
  switcherLabel: string;
  /** Currency of price changes that carry none (lib/alerts) */
  currency: string;
  routes: EditionRoutes;
  segments: EditionSegments;
  /** Service slugs every title is compared against ("not on …") */
  coreServices: string[];
};

export type EditionRoutes = {
  home: string;
  search: string;
  /** "Ask Zuu": one sentence → filters (noindex) */
  ask: string;
  movies: string;
  series: string;
  anime: string;
  kids: string;
  dubHub: string;
  subHub: string;
  collections: string;
  newLeaving: string;
  trailers: string;
  releases: string;
  myList: string;
  /** Category index (mobile "Catalogue" tab — santehnika's mobile catalogue page) */
  catalog: string;
  about: string;
  /** "Where to watch" card for other sites (embed code) */
  widget: string;
  privacy: string;
};

/** Localized path segments for entity pages. */
export type EditionSegments = {
  movie: string;
  tv: string;
  season: string;
  list: string;
  franchise: string;
  person: string;
};

const tr: Edition = {
  code: "tr",
  country: "TR",
  countryName: "Türkiye",
  contentLang: "tr",
  hreflang: "tr",
  switcherLabel: "TR · EN",
  currency: "TRY",
  routes: {
    home: "/tr",
    search: "/tr/ara",
    ask: "/tr/sor",
    movies: "/tr/filmler",
    series: "/tr/diziler",
    anime: "/tr/anime",
    kids: "/tr/cocuk",
    dubHub: "/tr/turkce-dublaj",
    subHub: "/tr/turkce-altyazi",
    collections: "/tr/turkce-dublaj#collections",
    newLeaving: "/tr/yeni-ve-ayrilanlar",
    trailers: "/tr/fragmanlar",
    releases: "/tr/yakinda-dijitalde",
    myList: "/tr/listem",
    catalog: "/tr/katalog",
    about: "/tr/hakkinda",
    widget: "/tr/widget",
    privacy: "/tr/gizlilik",
  },
  segments: { movie: "film", tv: "dizi", season: "sezon", list: "turkce-dublaj", franchise: "seri", person: "kisi" },
  // 2026-11-25: services the Streaming Availability API covers in TR (TASK-006). TOD, tabii, Exxen, Gain
  // return once a data source exists — docs/research/2026-11-25-streaming-availability-tr.md.
  coreServices: ["netflix", "prime-video", "disney-plus", "hbo-max", "crunchyroll"],
};

/**
 * English edition = the US catalogue (IT-7, 2026-12-16). URLs are English ("/en/movie/{slug}"); the
 * app folders stay Turkish-named, so `editionRewrites()` maps these paths onto them (next.config.ts).
 * Content language "en": titles, slugs and the dub term ("English dub") come from the en localization.
 */
const en: Edition = {
  code: "en",
  country: "US",
  countryName: "United States",
  contentLang: "en",
  hreflang: "en-US",
  switcherLabel: "US · EN",
  currency: "USD",
  routes: {
    home: "/en",
    search: "/en/search",
    ask: "/en/ask",
    movies: "/en/movies",
    series: "/en/tv-shows",
    anime: "/en/anime",
    kids: "/en/kids",
    dubHub: "/en/english-dub",
    subHub: "/en/english-subtitles",
    collections: "/en/english-dub#collections",
    newLeaving: "/en/new-and-leaving",
    trailers: "/en/trailers",
    releases: "/en/coming-to-digital",
    myList: "/en/my-list",
    catalog: "/en/browse",
    about: "/en/about",
    widget: "/en/widget",
    privacy: "/en/privacy",
  },
  segments: { movie: "movie", tv: "tv", season: "season", list: "english-dub", franchise: "watch-order", person: "person" },
  // Same five services as TR until the ingest service map covers Hulu, Peacock, Max add-ons etc.
  coreServices: ["netflix", "prime-video", "disney-plus", "hbo-max", "crunchyroll"],
};

/*
 * Built but switched off until their catalogue is imported (2026-12-24): NEXT_PUBLIC_EDITIONS=fr,de,es
 * at build time and at run time turns them on. Order of work: docs/HANDOFF.md → "Yangi davlat".
 */
const fr: Edition = {
  code: "fr",
  country: "FR",
  countryName: "France",
  contentLang: "fr",
  hreflang: "fr",
  switcherLabel: "FR · EN",
  currency: "EUR",
  routes: {
    home: "/fr",
    search: "/fr/recherche",
    ask: "/fr/demander",
    movies: "/fr/films",
    series: "/fr/series",
    anime: "/fr/anime",
    kids: "/fr/enfants",
    dubHub: "/fr/version-francaise",
    subHub: "/fr/vostfr",
    collections: "/fr/version-francaise#collections",
    newLeaving: "/fr/nouveautes-et-departs",
    trailers: "/fr/bandes-annonces",
    releases: "/fr/bientot-en-streaming",
    myList: "/fr/ma-liste",
    catalog: "/fr/catalogue",
    about: "/fr/a-propos",
    widget: "/fr/widget",
    privacy: "/fr/confidentialite",
  },
  segments: { movie: "film", tv: "serie", season: "saison", list: "version-francaise", franchise: "ordre", person: "personne" },
  coreServices: ["netflix", "prime-video", "disney-plus", "hbo-max", "crunchyroll"],
};

const de: Edition = {
  code: "de",
  country: "DE",
  countryName: "Deutschland",
  contentLang: "de",
  hreflang: "de",
  switcherLabel: "DE · EN",
  currency: "EUR",
  routes: {
    home: "/de",
    search: "/de/suche",
    ask: "/de/fragen",
    movies: "/de/filme",
    series: "/de/serien",
    anime: "/de/anime",
    kids: "/de/kinder",
    dubHub: "/de/auf-deutsch",
    subHub: "/de/deutsche-untertitel",
    collections: "/de/auf-deutsch#collections",
    newLeaving: "/de/neu-und-bald-weg",
    trailers: "/de/trailer",
    releases: "/de/bald-im-stream",
    myList: "/de/meine-liste",
    catalog: "/de/katalog",
    about: "/de/ueber-uns",
    widget: "/de/widget",
    privacy: "/de/datenschutz",
  },
  segments: { movie: "film", tv: "serie", season: "staffel", list: "auf-deutsch", franchise: "reihenfolge", person: "person" },
  coreServices: ["netflix", "prime-video", "disney-plus", "hbo-max", "crunchyroll"],
};

const es: Edition = {
  code: "es",
  country: "ES",
  countryName: "España",
  contentLang: "es",
  hreflang: "es",
  switcherLabel: "ES · EN",
  currency: "EUR",
  routes: {
    home: "/es",
    search: "/es/buscar",
    ask: "/es/pregunta",
    movies: "/es/peliculas",
    series: "/es/series",
    anime: "/es/anime",
    kids: "/es/infantil",
    dubHub: "/es/doblaje-en-espanol",
    subHub: "/es/subtitulos-en-espanol",
    collections: "/es/doblaje-en-espanol#collections",
    newLeaving: "/es/novedades-y-salidas",
    trailers: "/es/trailers",
    releases: "/es/proximamente-en-streaming",
    myList: "/es/mi-lista",
    catalog: "/es/catalogo",
    about: "/es/sobre-zuu",
    widget: "/es/widget",
    privacy: "/es/privacidad",
  },
  segments: { movie: "pelicula", tv: "serie", season: "temporada", list: "doblaje-en-espanol", franchise: "orden", person: "persona" },
  coreServices: ["netflix", "prime-video", "disney-plus", "hbo-max", "crunchyroll"],
};

/** Editions that go live with an env switch. */
export const READY_EDITIONS: Record<string, Edition> = { fr, de, es };

/** "fr, de" → those editions; unknown codes are ignored. */
export function liveEditions(enabled: string | undefined): Record<string, Edition> {
  const on = (enabled ?? "").split(",").map((c) => c.trim().toLowerCase());
  return { tr, en, ...Object.fromEntries(Object.entries(READY_EDITIONS).filter(([code]) => on.includes(code))) };
}

/** Live editions. */
export const EDITIONS: Record<string, Edition> = liveEditions(process.env.NEXT_PUBLIC_EDITIONS);

/** Planned editions — listed in the footer, not routable yet. */
export const PLANNED_EDITIONS: string[] = [...Object.values(READY_EDITIONS).filter((e) => !EDITIONS[e.code]).map((e) => e.countryName), "Brasil"];

/**
 * The app's folders are the TR edition's segments (app/[lang]/film, …/ara, …). Every other edition
 * serves its own localized paths through rewrites onto those folders, and its copies of the internal
 * folder paths redirect to the localized ones so each page has one URL.
 */
export function editionRewrites(editions: Record<string, Edition> = EDITIONS): { rewrites: { source: string; destination: string }[]; redirects: { source: string; destination: string }[] } {
  const rewrites: { source: string; destination: string }[] = [];
  const redirects: { source: string; destination: string }[] = [];
  const pairs = (e: Edition): [string, string][] => {
    const out: [string, string][] = [];
    const strip = (route: string, code: string) => route.split("#")[0]!.slice(code.length + 2);
    for (const key of Object.keys(e.routes) as (keyof EditionRoutes)[]) {
      if (key === "home" || key === "collections") continue;
      out.push([strip(e.routes[key], e.code), strip(tr.routes[key], tr.code)]);
    }
    for (const key of Object.keys(e.segments) as (keyof EditionSegments)[]) {
      if (key === "season" || key === "list") continue;
      out.push([e.segments[key], tr.segments[key]]);
    }
    return out;
  };
  for (const e of Object.values(editions)) {
    if (e.code === tr.code) continue;
    const seen = new Set<string>();
    for (const [local, folder] of pairs(e)) {
      if (local === folder || seen.has(local)) continue;
      seen.add(local);
      rewrites.push({ source: `/${e.code}/${local}`, destination: `/${e.code}/${folder}` });
      rewrites.push({ source: `/${e.code}/${local}/:path*`, destination: `/${e.code}/${folder}/:path*` });
      redirects.push({ source: `/${e.code}/${folder}`, destination: `/${e.code}/${local}` });
      redirects.push({ source: `/${e.code}/${folder}/:path*`, destination: `/${e.code}/${local}/:path*` });
    }
  }
  return { rewrites, redirects };
}

export function getEdition(code: string): Edition | undefined {
  return Object.hasOwn(EDITIONS, code) ? EDITIONS[code] : undefined;
}

export function editionCodes(): string[] {
  return Object.keys(EDITIONS);
}

export const paths = {
  title: (e: Edition, type: "movie" | "tv", slug: string) => `/${e.code}/${e.segments[type]}/${slug}`,
  season: (e: Edition, slug: string, n: number) => `/${e.code}/${e.segments.tv}/${slug}/${e.segments.season}-${n}`,
  list: (e: Edition, slug: string) => `/${e.code}/${e.segments.list}/${slug}`,
  service: (e: Edition, slug: string) => `/${e.code}/${slug}`,
  franchise: (e: Edition, slug: string) => `/${e.code}/${e.segments.franchise}/${slug}`,
  person: (e: Edition, slug: string) => `/${e.code}/${e.segments.person}/${slug}`,
  search: (e: Edition, q?: string) => (q ? `${e.routes.search}?q=${encodeURIComponent(q)}` : e.routes.search),
};
