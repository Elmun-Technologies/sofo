/**
 * Sofo app API v1 — response shapes. Byte-identical copies: lib/app-api/types.ts (site) and
 * mobile/src/api/types.ts (app); CI compares them. Read-only, public catalogue data only; never user data.
 *
 * Rules carried into every response (CLAUDE.md "Business rules"): legal services only, `checkedAt` on every
 * availability fact, an unlisted language is "unknown" (never "not available"), no catalogue counts.
 */

export type LangState = "confirmed_yes" | "confirmed_no" | "unknown";
export type OfferType = "subscription" | "free" | "ads" | "rent" | "buy";

export type AppEditionInfo = {
  code: string;
  country: string;
  countryName: string;
  /** Language the badges and the short answer report (TR: "tr", US: "es"). */
  lang: string;
  /** Local term for audio in that language, e.g. "türkçe dublaj", "Spanish audio". */
  dubLabel: string;
  subLabel: string;
};

export type AppService = { slug: string; name: string; logo: string | null };

export type AppCard = {
  id: number;
  type: "movie" | "tv";
  slug: string;
  name: string;
  year: number | null;
  /** Absolute URL, or a site-relative path (sample data) the client resolves against the API origin. */
  poster: string | null;
  backdrop: string | null;
  score: number | null;
  genres: string[];
  /** Edition-language audio confirmed on at least one active offer. */
  dub: boolean;
  sub: boolean;
  free: boolean;
  services: AppService[];
};

export type AppBest = { service: AppService; type: OfferType; url: string; audio: boolean; subtitle: boolean };

export type AppHero = { card: AppCard; overview: string | null; runtimeMin: number | null; best: AppBest | null };

export type AppChangeKind = "added" | "audio_added" | "subtitle_added" | "leaving_announced" | "removed";

export type AppChange = {
  titleId: number;
  type: "movie" | "tv";
  slug: string;
  name: string;
  kind: AppChangeKind;
  service: string;
  at: string;
};

export type AppLeaving = { card: AppCard; service: string; leavingAt: string };

export type AppHome = {
  edition: AppEditionInfo;
  sample: boolean;
  hero: AppHero[];
  live: AppChange[];
  /** Available on one of the services the request named (`services=`), dub first. Empty when none named. */
  yours: AppCard[];
  trending: AppCard[];
  justDubbed: AppCard[];
  newThisWeek: AppCard[];
  leaving: AppLeaving[];
};

export type AppOffer = {
  service: AppService;
  type: OfferType;
  quality: string | null;
  /** Rent/buy price from the service; never a plan price. */
  price: number | null;
  currency: string | null;
  url: string;
  leavingAt: string | null;
  checkedAt: string;
  /** language code → state; a language missing here is unknown. */
  audio: Record<string, LangState>;
  subtitle: Record<string, LangState>;
};

export type AppEvent = { kind: string; service: string; offerType: string | null; lang: string | null; at: string };

export type AppAnswerKind = "yes_audio" | "yes_subtitle" | "yes_unconfirmed" | "rent_only" | "none";

export type AppTitle = {
  edition: AppEditionInfo;
  sample: boolean;
  id: number;
  type: "movie" | "tv";
  slug: string;
  name: string;
  originalName: string | null;
  year: number | null;
  runtimeMin: number | null;
  ageRating: string | null;
  score: number | null;
  genres: string[];
  overview: string | null;
  poster: string | null;
  backdrop: string | null;
  answer: { kind: AppAnswerKind; text: string; best: AppOffer | null };
  offers: AppOffer[];
  /** Core services of the edition without an active offer at the last check. */
  notOn: { slug: string; name: string }[];
  checkedAt: string | null;
  events: AppEvent[];
  cast: { name: string; role: string }[];
  trailer: { youtubeKey: string; name: string } | null;
  similar: AppCard[];
  /** Series only (movies: []), oldest first. */
  seasons: AppSeason[];
  webUrl: string;
};

export type AppEpisode = { number: number; name: string | null; airDate: string | null; runtimeMin: number | null; score: number | null };

export type AppSeason = {
  number: number;
  name: string | null;
  year: number | null;
  episodeCount: number | null;
  poster: string | null;
  /**
   * Edition-language audio on this season's own offers. null = the series has no season-level offers at all
   * (language data is per title then: show facts only, never "not confirmed" × N). "unknown" = not listed.
   */
  dub: "yes" | "no" | "unknown" | null;
  /** Services with an active offer for this season. */
  services: AppService[];
  /** Ingested for the newest aired seasons only; [] elsewhere. */
  episodes: AppEpisode[];
};

export type AppSearch = { q: string; suggestion: string | null; titles: AppCard[] };

export type AppChanges = {
  edition: AppEditionInfo;
  sample: boolean;
  /** Newest first, last 30 days (new) or soonest first (leaving). */
  items: (AppChange & { card: AppCard | null; leavingAt: string | null })[];
};

/** My list (ids kept on the device): fresh cards + the last 30 days of changes for those titles. */
export type AppList = { edition: AppEditionInfo; sample: boolean; titles: AppCard[]; events: AppChange[] };

export type AppBrowseFilters = { type: "movie" | "tv" | null; dub: boolean; sub: boolean; free: boolean; service: string | null };

export type AppBrowse = {
  edition: AppEditionInfo;
  sample: boolean;
  filters: AppBrowseFilters;
  /** The edition's services that have at least one title (filter chips). */
  services: AppService[];
  titles: AppCard[];
  page: number;
  hasMore: boolean;
};

/** Ask sofo. US: the site's question parser (/us/search); TR: title search + the title's short answer. */
export type AppAskOffer = { service: AppService; type: OfferType; url: string; audio: string[]; subtitles: string[] };

export type AppAsk = {
  edition: AppEditionInfo;
  sample: boolean;
  q: string;
  mode: "empty" | "title" | "pd" | "list" | "none";
  /** "Understood as" chips, e.g. "Comedy", "On Netflix", "Spanish audio". */
  understood: string[];
  /** mode title: one sentence, the matching offers (cheapest first) and when we checked. */
  title: { card: AppCard; kind: "yes" | "no"; sentence: string; offers: AppAskOffer[]; checkedAt: string | null } | null;
  /** mode pd: a US public-domain film (watch free on the site's Internet Archive player). */
  pd: { name: string; year: number | null; poster: string | null; sentence: string; webUrl: string } | null;
  /** Other matches (title/pd/none) or the filtered list (list). */
  cards: AppCard[];
  /** The site hub with the same filters, when one exists. */
  hub: { label: string; webUrl: string } | null;
};
