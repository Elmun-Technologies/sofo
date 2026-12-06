import type { Metadata } from "next";
import Link from "next/link";
import { Faq } from "@/components/title/faq";
import { ChipLink } from "@/components/ui/chip";
import { JsonLd } from "@/components/ui/json-ld";
import { PosterGrid } from "@/components/ui/poster-grid";
import { getTurkishHub, hasIndexableUsTitle, TURKISH_LANGUAGES, turkishSeriesWhere, type TurkishHubFilter, type TurkishLanguage } from "@/lib/queries/us";
import { robotsForPage } from "@/lib/seo/robots";
import { US_EDITION, usChecked, usPaths } from "@/lib/us/edition";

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
    <div className="wrap grid grid-cols-1 gap-3 py-3 md:gap-4 md:py-5">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: FAQ.map((x) => ({ "@type": "Question", name: x.q, acceptedAnswer: { "@type": "Answer", text: x.a } })),
        }}
      />
      <nav aria-label="Breadcrumb" className="px-1 text-[13px] text-text-3">
        <Link href={usPaths.home} className="hover:text-text">
          United States
        </Link>
        <span aria-hidden="true"> / </span>
        <span className="text-text-2">Turkish series</span>
      </nav>

      <section className="theme-dark rounded-[24px] bg-[#0d0e11] p-5 text-white md:rounded-bento md:p-8">
        <h1 className="text-split text-[34px] md:text-[56px]">
          Turkish series — <b>in Spanish and English</b>
        </h1>
        <p className="mt-3 max-w-[62ch] text-[15px] leading-relaxed text-[#c9ccd3]">
          Turkish dramas on US streaming services, with the audio and subtitle languages each service confirms — Spanish audio, English subtitles and more. Open a
          title to see every service, its languages and when we last checked.
        </p>
        {hub.lastChecked ? <p className="mt-3 text-xs text-[#9aa0ab]">{usChecked(hub.lastChecked)}</p> : null}
      </section>

      <section aria-label="Filters" className="bento flex flex-col gap-3 p-4 md:p-5">
        <div className="flex flex-wrap gap-2">
          <ChipLink href={hubHref({ language: f.language })} active={f.type === "tv"}>
            Series
          </ChipLink>
          <ChipLink href={hubHref({ type: "movie", language: f.language })} active={f.type === "movie"}>
            Movies
          </ChipLink>
        </div>
        <div className="flex flex-wrap gap-2">
          <ChipLink href={hubHref({ type: f.type })} active={!f.language}>
            Any language
          </ChipLink>
          {LANGUAGES.map(([key, l]) => (
            <ChipLink key={key} href={hubHref({ type: f.type, language: key })} active={f.language === key}>
              {l.label}
            </ChipLink>
          ))}
        </div>
      </section>

      <section aria-labelledby="titles" className="bento p-4 md:p-7">
        <h2 id="titles" className="sr-only">
          Turkish {what === "movie" ? "movies" : "series"}
          {language ? ` with ${language}` : ""}
        </h2>
        {hub.cards.length ? (
          <PosterGrid cards={hub.cards} edition={US_EDITION} />
        ) : (
          <p className="text-[15px] text-text-2">
            No Turkish {what} {language ? `with confirmed ${language} ` : ""}on US services yet. We add titles as the services confirm them.
          </p>
        )}
        {f.page > 1 || hub.hasMore ? (
          <nav aria-label="Pages" className="mt-6 flex items-center justify-between gap-3 text-[14px] font-semibold">
            {f.page > 1 ? <Link href={hubHref({ ...f, page: f.page - 1 })}>← Previous</Link> : <span />}
            {hub.hasMore ? <Link href={hubHref({ ...f, page: f.page + 1 })}>Next →</Link> : null}
          </nav>
        ) : null}
      </section>

      <section aria-labelledby="faq" className="bento p-5 md:p-7">
        <h2 id="faq" className="mb-4 text-[20px] font-extrabold">
          Questions
        </h2>
        <Faq items={FAQ} />
      </section>
    </div>
  );
}
