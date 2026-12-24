/** Index quality gate (data-model.md §5, PRD §10). */
export const MAX_CHECK_AGE_DAYS = 7;

export type GateInput = {
  name?: string | null;
  overview?: string | null;
  posterPath?: string | null;
  year?: number | null;
  /** checkedAt of active offers in the edition country */
  activeOfferCheckedAt: Date[];
};

export type GateResult = { index: boolean; reasons: string[] };

export function qualityGate(input: GateInput, now = new Date()): GateResult {
  const reasons: string[] = [];
  if (!input.name) reasons.push("missing localized name");
  if (!input.overview) reasons.push("missing localized overview");
  if (!input.posterPath) reasons.push("missing poster");
  if (!input.year) reasons.push("missing year");
  const fresh = input.activeOfferCheckedAt.some((d) => now.getTime() - d.getTime() <= MAX_CHECK_AGE_DAYS * 86_400_000);
  if (input.activeOfferCheckedAt.length === 0) reasons.push("no active offer");
  else if (!fresh) reasons.push(`offers not checked in ${MAX_CHECK_AGE_DAYS} days`);
  return { index: reasons.length === 0, reasons };
}

const isFresh = (d: Date, now: Date) => now.getTime() - d.getTime() <= MAX_CHECK_AGE_DAYS * 86_400_000;

/**
 * Season and person pages stay noindex until the founder opens them (thin-content risk, CLAUDE.md):
 * SOFO_INDEX_SEASONS=1 / SOFO_INDEX_PERSONS=1 at run time. The gates below still apply afterwards.
 */
export const indexSeasons = (env: Record<string, string | undefined> = process.env) => env.SOFO_INDEX_SEASONS === "1";
export const indexPersons = (env: Record<string, string | undefined> = process.env) => env.SOFO_INDEX_PERSONS === "1";

export const MIN_SEASON_EPISODES = 3;
export const MIN_PERSON_TITLES = 3;

export type SeasonGateInput = {
  /** The series page itself passes qualityGate */
  seriesIndexed: boolean;
  /** Seasons of the series; a single-season page would repeat the series page */
  seasonCount: number;
  episodes: number;
  /** Active offers recorded for this very season */
  offers: { checkedAt: Date; languageConfirmed: boolean }[];
};

/** A season page earns a place in the index only with facts the series page does not have. */
export function seasonGate(input: SeasonGateInput, now = new Date()): GateResult {
  const reasons: string[] = [];
  if (!input.seriesIndexed) reasons.push("series page is noindex");
  if (input.seasonCount < 2) reasons.push("only season");
  if (input.episodes < MIN_SEASON_EPISODES) reasons.push(`fewer than ${MIN_SEASON_EPISODES} episodes listed`);
  if (!input.offers.some((o) => o.languageConfirmed && isFresh(o.checkedAt, now))) reasons.push("no fresh season offer with a confirmed language");
  return { index: reasons.length === 0, reasons };
}

export function personGate(input: { photoPath: string | null; availableTitles: number }): GateResult {
  const reasons: string[] = [];
  if (!input.photoPath) reasons.push("missing photo");
  if (input.availableTitles < MIN_PERSON_TITLES) reasons.push(`fewer than ${MIN_PERSON_TITLES} titles available`);
  return { index: reasons.length === 0, reasons };
}
