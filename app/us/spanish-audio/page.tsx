import type { Metadata } from "next";
import Link from "next/link";
import { Faq } from "@/components/title/faq";
import { ChipLink } from "@/components/ui/chip";
import { JsonLd } from "@/components/ui/json-ld";
import { PosterGrid } from "@/components/ui/poster-grid";
import { getSpanishHub, hasIndexableUsTitle, type SpanishHubFilter } from "@/lib/queries/us";
import { robotsForPage } from "@/lib/seo/robots";
import { US_EDITION, usChecked, usPaths } from "@/lib/us/edition";

// Reads the database at request time (no DB at build — ADR 0002).
export const dynamic = "force-dynamic";

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

const TYPES = { movies: "movie", series: "tv" } as const;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

function parse(sp: Record<string, string | string[] | undefined>): SpanishHubFilter & { filtered: boolean } {
  const t = one(sp.type);
  const type = t && t in TYPES ? TYPES[t as keyof typeof TYPES] : undefined;
  const service = one(sp.service);
  const raw = Number(one(sp.page) ?? 1);
  const page = Number.isInteger(raw) && raw >= 1 && raw <= 10_000 ? raw : 1;
  return { type, service: service && /^[a-z0-9-]{2,40}$/.test(service) ? service : undefined, page, filtered: Object.keys(sp).length > 0 };
}

function hubHref(f: { type?: "movie" | "tv"; service?: string; page?: number }) {
  const q = new URLSearchParams();
  if (f.type) q.set("type", f.type === "movie" ? "movies" : "series");
  if (f.service) q.set("service", f.service);
  if (f.page && f.page > 1) q.set("page", String(f.page));
  const s = q.toString();
  return s ? `${usPaths.spanish}?${s}` : usPaths.spanish;
}

const FAQ = [
  {
    q: "How do you know a title has Spanish audio?",
    a: "We mark Spanish audio only when the streaming service itself lists a Spanish audio track for that title in the United States. If the service doesn't say, the title is not listed here — we never guess.",
  },
  {
    q: "Spanish audio or Spanish subtitles — what's the difference?",
    a: "Spanish audio means the voices are in Spanish (dubbed, or the original language). Subtitles keep the original voices and add Spanish text. Each title page shows both separately for every service.",
  },
  {
    q: "Why does a title have Spanish audio on one service but not another?",
    a: "Each service licenses its own audio tracks, so the same movie can come with Spanish audio on one platform and only English on another. That's why we check per service.",
  },
];

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const f = parse(await searchParams);
  return {
    title: { absolute: "Movies & series with Spanish audio in the US — where to stream · sofo" },
    description: "Which streaming service has it in Spanish? Movies and series with Spanish audio on US services, confirmed by each service — with subtitles, prices and the date we last checked.",
    alternates: { canonical: usPaths.spanish, languages: { "en-US": usPaths.spanish } },
    // Filters and later pages are for people, not for the index.
    robots: robotsForPage(!f.filtered && (await hasIndexableUsTitle({ spanish: true }))),
  };
}

export default async function SpanishAudioHub({ searchParams }: Props) {
  const f = parse(await searchParams);
  const hub = await getSpanishHub(f);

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
        <span className="text-text-2">Spanish audio</span>
      </nav>

      <section className="theme-dark rounded-[24px] bg-[#0d0e11] p-5 text-white md:rounded-bento md:p-8">
        <h1 className="text-split text-[34px] md:text-[56px]">
          Watch it in <b>Spanish</b>
        </h1>
        <p className="mt-3 max-w-[62ch] text-[15px] leading-relaxed text-[#c9ccd3]">
          Movies and series with Spanish audio on US streaming services — confirmed by each service, never guessed. Open a title to see every service, subtitles and prices.
        </p>
        {hub.lastChecked ? <p className="mt-3 text-xs text-[#9aa0ab]">{usChecked(hub.lastChecked)}</p> : null}
      </section>

      <section aria-label="Filters" className="bento flex flex-col gap-3 p-4 md:p-5">
        <div className="flex flex-wrap gap-2">
          <ChipLink href={hubHref({ service: f.service })} active={!f.type}>
            All
          </ChipLink>
          <ChipLink href={hubHref({ type: "movie", service: f.service })} active={f.type === "movie"}>
            Movies
          </ChipLink>
          <ChipLink href={hubHref({ type: "tv", service: f.service })} active={f.type === "tv"}>
            Series
          </ChipLink>
        </div>
        {hub.services.length ? (
          <div className="flex flex-wrap gap-2">
            <ChipLink href={hubHref({ type: f.type })} active={!f.service}>
              Every service
            </ChipLink>
            {hub.services.map((s) => (
              <ChipLink key={s.slug} href={hubHref({ type: f.type, service: s.slug })} active={f.service === s.slug}>
                {s.name}
              </ChipLink>
            ))}
          </div>
        ) : null}
      </section>

      <section aria-labelledby="titles" className="bento p-4 md:p-7">
        <h2 id="titles" className="sr-only">
          Titles with Spanish audio
        </h2>
        {hub.cards.length ? (
          <PosterGrid cards={hub.cards} edition={US_EDITION} />
        ) : (
          <p className="text-[15px] text-text-2">No title with confirmed Spanish audio {f.service || f.type ? "for this filter " : ""}yet. We add titles as the services confirm their audio tracks.</p>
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
