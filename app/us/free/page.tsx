import type { Metadata } from "next";
import Link from "next/link";
import { PdGrid } from "@/components/pd/pd-card";
import { Faq } from "@/components/title/faq";
import { BentoHead } from "@/components/ui/bento-head";
import { ChipLink } from "@/components/ui/chip";
import { JsonLd } from "@/components/ui/json-ld";
import { PosterGrid } from "@/components/ui/poster-grid";
import { getPdHub, pdPaths } from "@/lib/queries/public-domain";
import { freeWhere, getFreeHub, hasIndexableUsTitle, type FreeHubFilter } from "@/lib/queries/us";
import { robotsForPage } from "@/lib/seo/robots";
import { US_EDITION, usChecked, usPaths } from "@/lib/us/edition";

// Reads the database at request time (no DB at build — ADR 0002).
export const dynamic = "force-dynamic";

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

const TYPES = { movies: "movie", series: "tv" } as const;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

function parse(sp: Record<string, string | string[] | undefined>): FreeHubFilter & { filtered: boolean } {
  const t = one(sp.type);
  const service = one(sp.service);
  const raw = Number(one(sp.page) ?? 1);
  const page = Number.isInteger(raw) && raw >= 1 && raw <= 10_000 ? raw : 1;
  return {
    type: t && t in TYPES ? TYPES[t as keyof typeof TYPES] : undefined,
    service: service && /^[a-z0-9-]{2,40}$/.test(service) ? service : undefined,
    spanish: one(sp.audio) === "spanish",
    page,
    filtered: Object.keys(sp).length > 0,
  };
}

function hubHref(f: { type?: "movie" | "tv"; service?: string; spanish?: boolean; page?: number }) {
  const q = new URLSearchParams();
  if (f.type) q.set("type", f.type === "movie" ? "movies" : "series");
  if (f.service) q.set("service", f.service);
  if (f.spanish) q.set("audio", "spanish");
  if (f.page && f.page > 1) q.set("page", String(f.page));
  const s = q.toString();
  return s ? `${usPaths.free}?${s}` : usPaths.free;
}

const FAQ = [
  {
    q: "Is it legal to watch movies for free on these services?",
    a: "Yes. Every title here is offered by the streaming service itself — free, or free with ads — under its own license for the United States. Sofo only links to legal services, never to pirate sites or re-uploads.",
  },
  {
    q: "Why is a movie free on one service and paid on another?",
    a: "Each service licenses titles separately: an ad-supported service can carry a movie for free while a subscription service has it in its plan. Every title page lists all of them, cheapest first.",
  },
  {
    q: "Can I watch free movies in Spanish?",
    a: "Choose “Spanish audio”: we show a title only when the free service itself confirms a Spanish audio track for it in the United States.",
  },
  {
    q: "What are public-domain movies?",
    a: "Films whose US copyright has ended. They are free for everyone, and Sofo plays them from the Internet Archive. Each 1 January a new year's films join.",
  },
];

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const f = parse(await searchParams);
  return {
    title: { absolute: "Watch movies and series free, legally — free streaming in the US · sofo" },
    description:
      "Movies and series you can stream free in the United States on ad-supported services like Tubi, Pluto TV and The Roku Channel, plus public-domain classics. Legal services only, with the date we last checked.",
    alternates: { canonical: usPaths.free, languages: { "en-US": usPaths.free } },
    // Filters and later pages are for people, not for the index.
    robots: robotsForPage(!f.filtered && (await hasIndexableUsTitle({ where: freeWhere }))),
  };
}

export default async function FreeHub({ searchParams }: Props) {
  const f = parse(await searchParams);
  const [hub, pd] = await Promise.all([getFreeHub(f), getPdHub(new Date())]);
  const classics = pd.features.slice(0, 6);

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
        <span className="text-text-2">Free</span>
      </nav>

      <section className="theme-dark rounded-[24px] bg-[#0d0e11] p-5 text-white md:rounded-bento md:p-8">
        <h1 className="text-split text-[34px] md:text-[56px]">
          Watch free — <b>legally</b>
        </h1>
        <p className="mt-3 max-w-[62ch] text-[15px] leading-relaxed text-[#c9ccd3]">
          Movies and series you can stream free in the United States, on ad-supported services like Tubi, Pluto TV and The Roku Channel — plus public-domain
          classics. Legal services only, never pirate copies.
        </p>
        {hub.lastChecked ? <p className="mt-3 text-xs text-[#9aa0ab]">{usChecked(hub.lastChecked)}</p> : null}
      </section>

      <section aria-label="Filters" className="bento flex flex-col gap-3 p-4 md:p-5">
        <div className="flex flex-wrap gap-2">
          <ChipLink href={hubHref({ ...f, type: undefined, page: 1 })} active={!f.type}>
            All
          </ChipLink>
          <ChipLink href={hubHref({ ...f, type: "movie", page: 1 })} active={f.type === "movie"}>
            Movies
          </ChipLink>
          <ChipLink href={hubHref({ ...f, type: "tv", page: 1 })} active={f.type === "tv"}>
            Series
          </ChipLink>
          <ChipLink href={hubHref({ ...f, spanish: !f.spanish, page: 1 })} active={f.spanish}>
            Spanish audio
          </ChipLink>
        </div>
        {hub.services.length ? (
          <div className="flex flex-wrap gap-2">
            <ChipLink href={hubHref({ ...f, service: undefined, page: 1 })} active={!f.service}>
              Every free service
            </ChipLink>
            {hub.services.map((s) => (
              <ChipLink key={s.slug} href={hubHref({ ...f, service: s.slug, page: 1 })} active={f.service === s.slug}>
                {s.name}
              </ChipLink>
            ))}
          </div>
        ) : null}
      </section>

      <section aria-labelledby="titles" className="bento p-4 md:p-7">
        <h2 id="titles" className="sr-only">
          Free to watch
        </h2>
        {hub.cards.length ? (
          <PosterGrid cards={hub.cards} edition={US_EDITION} />
        ) : (
          <p className="text-[15px] text-text-2">
            No free title {f.type || f.service || f.spanish ? "for this filter " : ""}yet. We add titles as the free services list them
            {classics.length ? " — meanwhile, the public-domain classics below are free for everyone" : ""}.
          </p>
        )}
        {f.page > 1 || hub.hasMore ? (
          <nav aria-label="Pages" className="mt-6 flex items-center justify-between gap-3 text-[14px] font-semibold">
            {f.page > 1 ? <Link href={hubHref({ ...f, page: f.page - 1 })}>← Previous</Link> : <span />}
            {hub.hasMore ? <Link href={hubHref({ ...f, page: f.page + 1 })}>Next →</Link> : null}
          </nav>
        ) : null}
      </section>

      {classics.length ? (
        <section aria-labelledby="classics" className="bento p-5 md:p-7">
          <BentoHead id="classics" title="Free forever:" bold="public-domain classics" sub="Play them right here, from the Internet Archive" href={pdPaths.hub} linkLabel="All public domain movies" className="mb-5" />
          <PdGrid cards={classics} />
        </section>
      ) : null}

      <section aria-labelledby="faq" className="bento p-5 md:p-7">
        <h2 id="faq" className="mb-4 text-[20px] font-extrabold">
          Questions
        </h2>
        <Faq items={FAQ} />
      </section>
    </div>
  );
}
