import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PdGrid, shortDate } from "@/components/pd/pd-card";
import { BentoHead } from "@/components/ui/bento-head";
import { JsonLd } from "@/components/ui/json-ld";
import { getPdHub, pdPaths } from "@/lib/queries/public-domain";
import { robotsForPage } from "@/lib/seo/robots";
import { siteUrl } from "@/lib/site";

// Reads the database and ?page= at request time; the 1 January switch needs no rebuild (date rule at render).
export const dynamic = "force-dynamic";

const PER_PAGE = 36;

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

const pageOf = (v: string | string[] | undefined) => {
  const n = Number(Array.isArray(v) ? v[0] : v);
  return Number.isInteger(n) && n > 1 && n < 10_000 ? n : 1;
};

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const page = pageOf((await searchParams).page);
  const hub = await getPdHub();
  return {
    title: { absolute: page > 1 ? `Public domain movies — page ${page} · sofo` : "Public domain movies: watch free and legally · sofo" },
    description: `Silent classics and early talkies in the US public domain — watch them free and legally, streamed from the Internet Archive. Next: films from ${hub.nextYear}, free on ${shortDate(hub.nextDate)}.`,
    alternates: { canonical: page > 1 ? `${pdPaths.hub}?page=${page}` : pdPaths.hub, languages: { "en-US": pdPaths.hub } },
    robots: robotsForPage(page === 1 && hub.features.length > 0),
  };
}

const FAQ = [
  {
    q: "Why are these movies free?",
    a: "In the United States, a film published before 1978 is protected for 95 years from publication. When that term ends, the film enters the public domain: anyone may watch, copy and share it. We list only films whose term has ended, counted from the earliest publication date on Wikidata.",
  },
  {
    q: "Can I watch them outside the United States?",
    a: "Public-domain status is decided country by country. Many of these films are also free elsewhere, but other countries count from the deaths of the authors, so we only promise the United States.",
  },
  {
    q: "Where does the video come from?",
    a: "From the Internet Archive, a non-profit library. sofo never hosts video. We check each archive copy before listing it and leave out copies with problems, such as silent films with a newer soundtrack.",
  },
];

export default async function PublicDomainHub({ searchParams }: Props) {
  const page = pageOf((await searchParams).page);
  const hub = await getPdHub();
  const pages = Math.max(1, Math.ceil(hub.features.length / PER_PAGE));
  if (page > pages) notFound();
  const features = hub.features.slice((page - 1) * PER_PAGE, page * PER_PAGE);
  const days = hub.daysToNext;
  const base = siteUrl().origin;

  return (
    <div className="wrap grid grid-cols-1 gap-3 py-3 md:gap-4 md:py-5">
      <JsonLd
        data={[
          {
            "@context": "https://schema.org",
            "@type": "CollectionPage",
            name: "Public domain movies",
            url: `${base}${pdPaths.hub}`,
            mainEntity: {
              "@type": "ItemList",
              itemListElement: features.slice(0, 20).map((c, i) => ({ "@type": "ListItem", position: i + 1, url: `${base}${pdPaths.film(c.slug)}`, name: c.name })),
            },
          },
          ...(page === 1
            ? [{ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: FAQ.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) }]
            : []),
        ]}
      />

      <section className="theme-dark relative isolate overflow-hidden rounded-[24px] bg-cinema island px-5 py-8 text-white md:rounded-bento md:px-10 md:py-14">
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[radial-gradient(80%_120%_at_100%_0%,rgb(255_90_31/0.28),transparent_60%)]" />
        <p className="tag !bg-white/10 !text-white">United States · Public domain</p>
        <h1 className="text-split mt-4 max-w-[16ch] text-[36px] md:text-[64px]">
          Public domain movies. <b>Free and legal.</b>
        </h1>
        <p className="mt-4 max-w-[58ch] text-[15px] leading-relaxed text-[#c9ccd3] md:text-[17px]">
          Silent classics and early talkies whose US copyright has ended. Watch them here — the video streams from the Internet Archive — or share them with anyone.
        </p>
        {hub.upcoming.length ? (
          <a href="#next-year" className="mt-6 inline-flex items-center gap-3 rounded-full bg-white/10 py-2 pr-4 pl-2 text-sm ring-1 ring-white/15 ring-inset hover:bg-white/15 hover:text-white">
            <span className="tnum rounded-full bg-orange px-3 py-1 font-bold text-[#111317]">{days === 0 ? "Today" : days === 1 ? "1 day" : `${days} days`}</span>
            Films from {hub.nextYear} become free on {shortDate(hub.nextDate)}
          </a>
        ) : null}
      </section>

      {page === 1 && hub.upcoming.length ? (
        <section aria-labelledby="next-year" className="bento p-5 md:p-7">
          <BentoHead id="next-year" title={`Free on ${shortDate(hub.nextDate)}:`} bold={`the class of ${hub.nextYear}`} sub="Their US term ends at midnight on New Year's Eve. Until then they are still under copyright." className="mb-5" />
          <PdGrid cards={hub.upcoming.slice(0, 18)} priorityFirst={3} />
        </section>
      ) : null}

      {features.length ? (
        <section aria-labelledby="features" className="bento p-5 md:p-7">
          <BentoHead id="features" title="Feature films," bold="free now" sub="Most popular first." className="mb-5" />
          <PdGrid cards={features} priorityFirst={page === 1 && !hub.upcoming.length ? 3 : 0} />
          {pages > 1 ? (
            <nav aria-label="Pages" className="mt-6 flex flex-wrap items-center gap-2 text-sm">
              {page > 1 ? (
                <Link className="rounded-full bg-surface px-4 py-2 font-semibold hover:bg-surface-2" href={page === 2 ? `${pdPaths.hub}#features` : `${pdPaths.hub}?page=${page - 1}#features`}>
                  ← Previous
                </Link>
              ) : null}
              <span className="tnum px-2 text-text-3">
                Page {page} of {pages}
              </span>
              {page < pages ? (
                <Link className="rounded-full bg-surface px-4 py-2 font-semibold hover:bg-surface-2" href={`${pdPaths.hub}?page=${page + 1}#features`}>
                  Next →
                </Link>
              ) : null}
            </nav>
          ) : null}
        </section>
      ) : (
        <section className="bento p-5 md:p-7">
          <p className="text-text-2">The film list is being prepared. Check back soon.</p>
        </section>
      )}

      {page === 1 && hub.shorts.length ? (
        <section aria-labelledby="shorts" className="bento p-5 md:p-7">
          <BentoHead id="shorts" title="Short films" bold="and early cinema" className="mb-5" />
          <PdGrid cards={hub.shorts.slice(0, 18)} />
        </section>
      ) : null}

      {page === 1 ? (
        <section aria-labelledby="faq" className="bento p-5 md:p-7">
          <BentoHead id="faq" title="Free," bold="but why?" className="mb-4" />
          <dl className="grid gap-4 md:grid-cols-3 md:gap-6">
            {FAQ.map((f) => (
              <div key={f.q}>
                <dt className="font-bold">{f.q}</dt>
                <dd className="mt-1.5 text-[14px] leading-relaxed text-text-2">{f.a}</dd>
              </div>
            ))}
          </dl>
          {hub.lastChecked ? <p className="mt-5 text-xs text-text-3">Every archive copy is re-checked at least monthly · last check {shortDate(new Date(hub.lastChecked))}.</p> : null}
        </section>
      ) : null}
    </div>
  );
}
