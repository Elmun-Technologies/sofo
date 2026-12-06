/**
 * Ingest regions: where availability is crawled. Every live edition is a region (its catalogue feeds its
 * pages); "us" is a data-only region (no pages yet) that feeds the MCP server for country US.
 * Service slugs here must exist in the `service` table (migrations 0002 TR, 0005 US).
 */
import { EDITIONS, type Edition } from "../editions";

export type IngestRegion = {
  /** CLI code and cache directory prefix, e.g. "tr", "us" */
  code: string;
  /** ISO 3166-1 alpha-2 */
  country: string;
  countryName: string;
  /** Main audience language (MCP default `language`) */
  contentLang: string;
  /** Our Service.slug values crawled in this country */
  services: string[];
  /** Original language of the rotation's "originals" slice (lib/ingest/rotation.ts) */
  rotationLang: string;
  /** Default title watchlist written by ingest:catalog */
  titleFile: string;
  /** True when an edition renders pages from this region (TR); false = data only (MCP) */
  hasPages: boolean;
  /** TMDB localizations fetched for titles new to the database (a data-only region never adds an edition language) */
  metadataLangs: ("tr" | "en")[];
};

/** United States (Streaming Availability "us", docs.movieofthenight.com/guide/countries-and-services, read 2026-12-06). */
export const US_REGION: IngestRegion = {
  code: "us",
  country: "US",
  countryName: "United States",
  contentLang: "en",
  services: [
    "netflix", "prime-video", "disney-plus", "hbo-max", "hulu", "apple-tv", "peacock", "paramount-plus",
    "tubi", "pluto-tv", "roku-channel", "crunchyroll", "starz", "amc-plus", "shudder", "britbox",
    "acorn-tv", "criterion-channel", "mubi", "kanopy", "curiosity-stream", "discovery-plus", "globoplay", "zee5",
  ],
  // Turkish originals on US services: the TR ↔ US bridge (growth strategy §2.3).
  rotationLang: "tr",
  titleFile: "data/titles-us.csv",
  hasPages: false,
  metadataLangs: ["en"],
};

const fromEditions: IngestRegion[] = Object.values(EDITIONS).map((e) => ({
  code: e.code,
  country: e.country,
  countryName: e.countryName,
  contentLang: e.contentLang,
  services: e.coreServices,
  rotationLang: e.contentLang,
  titleFile: "data/titles.csv",
  hasPages: true,
  metadataLangs: ["tr", "en"],
}));

export const REGIONS: IngestRegion[] = [...fromEditions, US_REGION];

export const regionCodes = () => REGIONS.map((r) => r.code);
export const getRegion = (code: string): IngestRegion | undefined => REGIONS.find((r) => r.code === code.toLowerCase());
export const regionByCountry = (country: string): IngestRegion | undefined => REGIONS.find((r) => r.country === country.toUpperCase());

/**
 * An Edition-shaped view of a data-only region, so the catalogue/search helpers (which take an Edition)
 * can read its offers. It has no pages: never build URLs from its routes or segments.
 */
export function dataEdition(region: IngestRegion): Edition {
  const base = `/${region.code}`;
  const routes = Object.fromEntries(Object.keys(EDITIONS.tr!.routes).map((k) => [k, base])) as Edition["routes"];
  return {
    code: region.code,
    country: region.country,
    countryName: region.countryName,
    contentLang: "en",
    hreflang: `en-${region.country}`,
    switcherLabel: region.country,
    routes,
    segments: { movie: "movie", tv: "tv", season: "season", list: "list", franchise: "franchise", person: "person" },
    coreServices: region.services,
  };
}
