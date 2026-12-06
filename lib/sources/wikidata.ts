/**
 * Wikidata (CC0) — film candidates for the public-domain layer. One SPARQL query, no key.
 * Etiquette: descriptive User-Agent, one request at a time (https://w.wiki/CX6).
 */
import { siteUrl } from "../site";
import { fetchJson, SourceValidationError } from "./http";

const ENDPOINT = "https://query.wikidata.org/sparql";

export type WikidataFilm = {
  /** Q-id, e.g. "Q151895" */
  wikidataId: string;
  name: string | null;
  /** Earliest publication date (P577), YYYY-MM-DD */
  published: string;
  publishedYear: number;
  /** Internet Archive identifier (P724) */
  iaIdentifier: string;
  /** TMDB movie id (P4947) */
  tmdbId: number | null;
  imdbId: string | null;
};

type Binding = Record<string, { value: string } | undefined>;

/** Films (Q11424) with an Internet Archive copy whose earliest publication year is ≤ maxYear. */
export function pdCandidatesQuery(maxYear: number): string {
  return `SELECT ?film (MIN(?date) AS ?d) (SAMPLE(?ia) AS ?ia1) (SAMPLE(?tmdb) AS ?tmdb1) (SAMPLE(?imdb) AS ?imdb1) (SAMPLE(?label) AS ?name) WHERE {
  ?film wdt:P31 wd:Q11424; wdt:P724 ?ia; wdt:P577 ?date.
  OPTIONAL { ?film wdt:P4947 ?tmdb. }
  OPTIONAL { ?film wdt:P345 ?imdb. }
  OPTIONAL { ?film rdfs:label ?label. FILTER(LANG(?label) = "en") }
} GROUP BY ?film HAVING (YEAR(MIN(?date)) <= ${Math.trunc(maxYear)})`;
}

/** Pure parser for the SPARQL JSON result (unit-tested). Rows without a usable date or IA id are dropped. */
export function parsePdCandidates(json: unknown): WikidataFilm[] {
  const bindings = (json as { results?: { bindings?: Binding[] } })?.results?.bindings;
  if (!Array.isArray(bindings)) throw new SourceValidationError("Wikidata: results.bindings missing");
  const out: WikidataFilm[] = [];
  for (const b of bindings) {
    const id = /\/(Q\d+)$/.exec(b.film?.value ?? "")?.[1];
    const date = /^(\d{4})-(\d{2})-(\d{2})/.exec(b.d?.value ?? "");
    const ia = b.ia1?.value?.trim();
    if (!id || !date || !ia || !/^[\w.-]+$/.test(ia)) continue;
    const tmdb = Number(b.tmdb1?.value);
    out.push({
      wikidataId: id,
      name: b.name?.value ?? null,
      published: `${date[1]}-${date[2]}-${date[3]}`,
      publishedYear: Number(date[1]),
      iaIdentifier: ia,
      tmdbId: Number.isInteger(tmdb) && tmdb > 0 ? tmdb : null,
      imdbId: /^tt\d+$/.test(b.imdb1?.value ?? "") ? b.imdb1!.value : null,
    });
  }
  return out.sort((a, b) => a.wikidataId.localeCompare(b.wikidataId, "en", { numeric: true }));
}

export async function fetchPdCandidates(maxYear: number): Promise<WikidataFilm[]> {
  const url = `${ENDPOINT}?query=${encodeURIComponent(pdCandidatesQuery(maxYear))}`;
  const json = await fetchJson<unknown>(url, {
    headers: { Accept: "application/sparql-results+json", "User-Agent": `SofoBot/1.0 (+${siteUrl().origin})` },
    minIntervalMs: 2000,
  });
  return parsePdCandidates(json);
}
