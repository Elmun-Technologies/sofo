import type { Metadata } from "next";
import { UsHub } from "@/components/us/us-hub";
import { usPaths } from "@/lib/us/edition";
import { getTurkishHub, hasIndexableUsTitle, TURKISH_LANGUAGES, turkishSeriesWhere, type TurkishHubFilter, type TurkishLanguage } from "@/lib/queries/us";
import { robotsForPage } from "@/lib/seo/robots";

// Reads the database at request time (no DB at build — ADR 0002).
export const dynamic = "force-dynamic";

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);
const LANGUAGES = Object.entries(TURKISH_LANGUAGES) as [TurkishLanguage, (typeof TURKISH_LANGUAGES)[TurkishLanguage]][];

function parse(sp: Record<string, string | string[] | undefined>): TurkishHubFilter & { filtered: boolean } {
  const language = one(sp.language);
  const raw = Number(one(sp.page) ?? 1);
  const page = Number.isInteger(raw) && raw >= 1 && raw <= 10_000 ? raw : 1;
  return {
    type: one(sp.type) === "movies" ? "movie" : "tv",
    language: language && language in TURKISH_LANGUAGES ? (language as TurkishLanguage) : undefined,
    page,
    filtered: Object.keys(sp).length > 0,
  };
}

function hubHref(f: { type?: "movie" | "tv"; language?: TurkishLanguage; page?: number }) {
  const q = new URLSearchParams();
  if (f.type === "movie") q.set("type", "movies");
  if (f.language) q.set("language", f.language);
  if (f.page && f.page > 1) q.set("page", String(f.page));
  const s = q.toString();
  return s ? `${usPaths.turkish}?${s}` : usPaths.turkish;
}

const FAQ = [
  {
    q: "Where can I watch Turkish series legally in the United States?",
    a: "On the US streaming services listed on each title — Netflix, Prime Video, Max and others carry Turkish dramas. Every link goes to the service itself; Sofo never links to pirate sites or re-uploads.",
  },
  {
    q: "Which Turkish series have English subtitles?",
    a: "Choose “English subtitles”: a title is listed only when the streaming service confirms an English subtitle track for it in the United States. If the service doesn't say, we don't guess.",
  },
  {
    q: "Can I watch Turkish series in Spanish?",
    a: "Many Turkish dramas come with Spanish audio (doblaje) or Spanish subtitles on US services. Choose “Spanish audio” or “Spanish subtitles” to see the ones each service confirms.",
  },
  {
    q: "Why is a Turkish series on one service but not another?",
    a: "Each service licenses its own titles, seasons and language tracks for the United States, and those deals change. Every title page shows when we last checked.",
  },
];

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const f = parse(await searchParams);
  return {
    title: { absolute: "Turkish series in Spanish and with English subtitles — where to stream in the US · sofo" },
    description:
      "Turkish dramas on US streaming services, with the audio and subtitle languages each service confirms: Spanish audio, English subtitles and more. Legal services only, with the date we last checked.",
    alternates: { canonical: usPaths.turkish, languages: { "en-US": usPaths.turkish } },
    // Filters and later pages are for people, not for the index.
    robots: robotsForPage(!f.filtered && (await hasIndexableUsTitle({ where: turkishSeriesWhere }))),
  };
}

export default async function TurkishSeriesHub({ searchParams }: Props) {
  const f = parse(await searchParams);
  const hub = await getTurkishHub(f);
  const what = f.type === "movie" ? "movie" : "series";
  const language = f.language ? TURKISH_LANGUAGES[f.language].label : null;

  return (
    <UsHub
      current="turkish"
      crumb="Turkish series"
      title={
        <>
          Turkish series <b>in Spanish and English</b>
        </>
      }
      intro="Turkish dramas on US streaming services, with the audio and subtitle languages each service confirms — Spanish audio, English subtitles and more. Open a title to see every service, its languages and when we last checked."
      lastChecked={hub.lastChecked}
      heroCards={hub.cards}
      groups={[
        {
          label: "Type",
          chips: [
            { href: hubHref({ language: f.language }), label: "Series", active: f.type === "tv" },
            { href: hubHref({ type: "movie", language: f.language }), label: "Movies", active: f.type === "movie" },
          ],
        },
        {
          label: "Language",
          chips: [
            { href: hubHref({ type: f.type }), label: "Any language", active: !f.language },
            ...LANGUAGES.map(([key, l]) => ({ href: hubHref({ type: f.type, language: key }), label: l.label, active: f.language === key })),
          ],
        },
      ]}
      gridLabel={`Turkish ${what === "movie" ? "movies" : "series"}${language ? ` with ${language}` : ""}`}
      cards={hub.cards}
      empty={<>No Turkish {what} {language ? `with confirmed ${language} ` : ""}on US services yet. We add titles as the services confirm them.</>}
      prevHref={f.page > 1 ? hubHref({ ...f, page: f.page - 1 }) : undefined}
      nextHref={hub.hasMore ? hubHref({ ...f, page: f.page + 1 }) : undefined}
      faq={FAQ}
    />
  );
}
