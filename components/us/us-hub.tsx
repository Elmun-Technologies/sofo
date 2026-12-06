import Link from "next/link";
import { HeroSearch } from "@/components/catalog/hero-search";
import { PosterStack } from "@/components/catalog/poster-stack";
import { ArrowLeftIcon, ArrowRightIcon } from "@/components/icons";
import { Faq, type FaqItem } from "@/components/title/faq";
import { BentoHead } from "@/components/ui/bento-head";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { JsonLd } from "@/components/ui/json-ld";
import { PosterGrid } from "@/components/ui/poster-grid";
import type { TitleCard } from "@/lib/catalog";
import { pdPaths } from "@/lib/queries/public-domain";
import { US_EDITION, usChecked, usPaths } from "@/lib/us/edition";

export type HubChip = { href: string; label: string; active: boolean; dot?: string };
export type HubGroup = { label: string; chips: HubChip[] };

const GUIDES = [
  { key: "spanish", href: usPaths.spanish, label: "Spanish audio", dot: "bg-dub" },
  { key: "turkish", href: usPaths.turkish, label: "Turkish series", dot: "bg-[#dc2626]" },
  { key: "free", href: usPaths.free, label: "Free with ads", dot: "bg-[#7c3aed]" },
  { key: "classics", href: pdPaths.hub, label: "Free classics", dot: "bg-orange" },
] as const;

/**
 * The US hubs (Spanish audio, Turkish series, free) on the TR v3 catalogue look: white header panel with the
 * guide switcher, split H1, check line, Ask sofo box and a poster stack; a toolbar panel of filter chips;
 * the grid panel with pages; extra rows; the FAQ panel (+ FAQPage JSON-LD).
 */
export function UsHub({
  current,
  crumb,
  title,
  intro,
  lastChecked,
  heroCards,
  groups,
  gridLabel,
  cards,
  empty,
  prevHref,
  nextHref,
  faq,
  after,
}: {
  current: (typeof GUIDES)[number]["key"];
  crumb: string;
  title: React.ReactNode;
  intro: React.ReactNode;
  lastChecked: Date | null;
  heroCards: TitleCard[];
  groups: HubGroup[];
  gridLabel: string;
  cards: TitleCard[];
  empty: React.ReactNode;
  prevHref?: string;
  nextHref?: string;
  faq: FaqItem[];
  after?: React.ReactNode;
}) {
  const tab = (active: boolean) =>
    `inline-flex h-10 items-center gap-2 rounded-full px-4 text-sm font-medium whitespace-nowrap transition duration-200 ease-out ${
      active ? "bg-text text-ink hover:text-ink" : "text-text-2 ring-1 ring-inset ring-hairline-strong hover:bg-text/6 hover:text-text hover:ring-text/30"
    }`;
  return (
    <div className="bento-page pb-6 md:pb-10">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: faq.map((x) => ({ "@type": "Question", name: x.q, acceptedAnswer: { "@type": "Answer", text: x.a } })),
        }}
      />
      <div className="mx-auto flex max-w-[1376px] flex-col gap-2.5 px-2.5 md:gap-4 md:px-8">
        <Breadcrumbs className="px-1.5 pt-3 md:px-0 md:pt-4" items={[{ name: "Home", href: usPaths.home }, { name: crumb }]} />

        <header className="bento p-5 md:p-8 lg:p-10">
          <div className="flex items-end justify-between gap-12">
            <div className="min-w-0 flex-1">
              <nav aria-label="US guides" className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 md:mx-0 md:flex-wrap md:px-0">
                {GUIDES.map((g) => (
                  <Link key={g.key} href={g.href} aria-current={g.key === current ? "page" : undefined} className={tab(g.key === current)}>
                    <span aria-hidden="true" className={`size-1.5 rounded-full ${g.dot}`} />
                    {g.label}
                  </Link>
                ))}
              </nav>
              <h1 className="text-split mt-6 max-w-[18ch] text-[34px] md:mt-8 md:text-[56px]">{title}</h1>
              <p className="mt-4 max-w-[60ch] text-[15px] leading-relaxed text-text-2 md:text-[17px]">{intro}</p>
              <p className="tnum mt-4 flex items-start gap-2 text-[13px] text-text-2 md:text-sm">
                <span aria-hidden="true" className="mt-[7px] size-1.5 shrink-0 rounded-full bg-available md:mt-2" />
                <span>
                  On legal US services · checked every day{lastChecked ? ` · ${usChecked(lastChecked).replace(/^Checked/, "last check")}` : ""}
                </span>
              </p>
              <HeroSearch action={usPaths.search} label="Ask sofo" placeholder="Is it on Netflix in Spanish?" className="mt-6 max-w-[560px] md:mt-8" />
            </div>
            <PosterStack cards={heroCards.filter((c) => c.posterPath)} />
          </div>
        </header>

        {groups.length ? (
          <section aria-label="Filters" className="bento flex flex-col gap-3 px-3 py-3 md:rounded-[20px] md:px-4 md:py-4">
            {groups.map((g) => (
              <div key={g.label} className="flex min-w-0 items-center gap-3">
                <span className="w-20 shrink-0 text-xs font-semibold text-text-3 max-sm:hidden">{g.label}</span>
                <ul aria-label={g.label} className="no-scrollbar -mr-3 flex min-w-0 gap-1.5 overflow-x-auto pr-3 md:mr-0 md:flex-wrap md:pr-0">
                  {g.chips.map((c) => (
                    <li key={c.href} className="shrink-0">
                      <Link
                        href={c.href}
                        scroll={false}
                        aria-current={c.active ? "true" : undefined}
                        className={`inline-flex h-9 items-center gap-1.5 rounded-full px-3.5 text-[13px] font-semibold whitespace-nowrap transition-colors ${
                          c.active ? "bg-text text-ink hover:text-ink" : "bg-surface text-text-2 hover:bg-surface-2 hover:text-text"
                        }`}
                      >
                        {c.dot ? <span aria-hidden="true" className={`size-1.5 rounded-full ${c.dot}`} /> : null}
                        {c.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </section>
        ) : null}

        <section aria-labelledby="titles" className="bento p-3 md:p-6">
          <h2 id="titles" className="sr-only">
            {gridLabel}
          </h2>
          {cards.length ? <PosterGrid cards={cards} edition={US_EDITION} /> : <div className="p-2 text-[15px] text-text-2 md:p-1">{empty}</div>}
          {prevHref || nextHref ? (
            <nav aria-label="Pages" className="mt-6 flex items-center justify-between gap-3">
              {prevHref ? (
                <Link href={prevHref} className="inline-flex h-11 items-center gap-2 rounded-full bg-surface px-5 text-sm font-bold hover:bg-surface-2 hover:text-text">
                  <ArrowLeftIcon className="size-4" />
                  Previous
                </Link>
              ) : (
                <span />
              )}
              {nextHref ? (
                <Link href={nextHref} className="inline-flex h-11 items-center gap-2 rounded-full bg-text px-5 text-sm font-bold text-ink hover:text-ink">
                  Next
                  <ArrowRightIcon className="size-4" />
                </Link>
              ) : null}
            </nav>
          ) : null}
        </section>

        {after}

        <section aria-labelledby="faq" className="bento px-4 py-5 md:p-7">
          <BentoHead id="faq" title="Questions" bold="people ask" className="mb-2" />
          <Faq items={faq} />
        </section>
      </div>
    </div>
  );
}
