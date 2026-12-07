import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { EmptyState } from "@/components/ui/empty-state";
import { PosterImage } from "@/components/ui/poster-image";
import { ServiceLogo } from "@/components/ui/service-logo";
import { hrefWith, one, Segmented, ServiceChips, ToggleChip } from "@/components/value/filters";
import { CardLang } from "@/components/value/watch";
import { getServices } from "@/lib/catalog";
import { paths } from "@/lib/editions";
import { daysUntil, formatDate } from "@/lib/format";
import { hasIndexableUsTitle } from "@/lib/queries/us";
import { getNewLeaving, type CalendarItem } from "@/lib/queries/value-pages";
import { robotsForPage } from "@/lib/seo/robots";
import { US_EDITION, usPaths } from "@/lib/us/edition";

// Reads the database and searchParams at request time (no DB at build — ADR 0002).
export const dynamic = "force-dynamic";

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

const VIEWS = { new: "New", leaving: "Leaving soon" } as const;

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const sp = await searchParams;
  const filtered = !!(one(sp.service) || one(sp.audio) || one(sp.view));
  return {
    title: "New & leaving on US streaming — new Spanish audio and last chances",
    description: "What's new on Netflix, Hulu, Max, Disney+, Prime Video, Peacock and other legal US services in the last two weeks, new Spanish audio tracks and titles leaving soon.",
    alternates: { canonical: usPaths.newLeaving, languages: { "en-US": usPaths.newLeaving } },
    // Filters are noindex; the plain page follows the US index rule (at least one indexable US title page).
    robots: robotsForPage(!filtered && (await hasIndexableUsTitle())),
  };
}

const usDate = (d: Date) => formatDate(d, { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" });

/**
 * US "New & leaving" on the v3 bento: a white header panel with filters, the two-week log of new titles and
 * new Spanish audio grouped by day, and the leaving-soon list with days left. No alerts on the US pages yet.
 */
export default async function UsNewLeaving({ searchParams }: Props) {
  const e = US_EDITION;
  const sp = await searchParams;
  const services = await getServices(e);
  const serviceParam = one(sp.service);
  const service = services.some((s) => s.slug === serviceParam) ? serviceParam : undefined;
  const spanish = one(sp.audio) === "spanish";
  const view = one(sp.view) === "leaving" ? "leaving" : one(sp.view) === "new" ? "new" : undefined;
  const current = { service, audio: spanish ? "spanish" : undefined, view };
  const base = usPaths.newLeaving;

  const data = await getNewLeaving(e, { service, dubOnly: spanish });
  const days = [...new Set(data.added.map((a) => a.day))].sort().reverse();
  const showNew = view !== "leaving";
  const showLeaving = view !== "new";

  return (
    <div className="bento-page pb-6 md:pb-10">
      <div className="mx-auto flex max-w-[1376px] flex-col gap-2.5 px-2.5 md:gap-4 md:px-8">
        <Breadcrumbs className="px-1.5 pt-3 md:px-0 md:pt-4" items={[{ name: "Home", href: usPaths.home }, { name: "New & leaving" }]} />

        <header className="bento p-5 md:p-8">
          <div className="flex flex-wrap gap-2">
            <span className="tag">Last 14 days · next 30 days</span>
            <span className="tag">Checked daily</span>
          </div>
          <h1 className="text-split mt-4 text-[32px] md:text-[52px]">
            New &amp; leaving <b>in the US</b>
          </h1>
          <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-text-2 md:text-[17px]">
            What landed on legal US services, what just got Spanish audio, and the last day for everything about to leave.
          </p>
          <div className="mt-6 flex flex-col gap-3 lg:flex-row lg:items-center lg:gap-4">
            <Segmented
              label="Show"
              className="max-lg:flex max-lg:w-full"
              options={[
                { href: hrefWith(base, current, { view: null }), label: "Everything", active: !view },
                { href: hrefWith(base, current, { view: "new" }), label: VIEWS.new, active: view === "new" },
                { href: hrefWith(base, current, { view: "leaving" }), label: VIEWS.leaving, active: view === "leaving" },
              ]}
            />
            <ServiceChips services={services} active={service} hrefFor={(slug) => hrefWith(base, current, { service: slug })} className="min-w-0 lg:flex-1" />
            <div className="shrink-0">
              <ToggleChip href={hrefWith(base, current, { audio: spanish ? null : "spanish" })} active={spanish} dot="bg-dub">
                Only Spanish audio
              </ToggleChip>
            </div>
          </div>
        </header>

        {showLeaving ? (
          <section aria-labelledby="leaving" className="theme-dark rounded-[24px] bg-cinema island p-5 text-white md:rounded-bento md:p-8">
            <h2 id="leaving" className="text-split text-[26px] md:text-[40px]">
              Leaving <b>soon</b>
            </h2>
            <p className="mt-1.5 text-sm text-[#9aa0ab]">Next 30 days · sorted by last day</p>
            {data.leavingSoon.length === 0 ? (
              <p className="mt-6 rounded-card border border-dashed border-white/15 px-5 py-8 text-sm text-[#c7cad1]">Nothing announced to leave in the next 30 days.</p>
            ) : (
              <ul className="mt-5 grid grid-cols-1 gap-x-8 md:grid-cols-2">
                {data.leavingSoon.map((it) => (
                  <li key={it.key} className="border-t border-white/10">
                    <LeavingRow item={it} />
                  </li>
                ))}
              </ul>
            )}
          </section>
        ) : null}

        {showNew ? (
          <section aria-labelledby="new" className="bento p-5 md:p-8">
            <h2 id="new" className="text-split text-[26px] md:text-[40px]">
              New <b>on US streaming</b>
            </h2>
            <p className="mt-1.5 text-sm text-text-3">Added in the last 14 days, newest first</p>
            {days.length === 0 ? (
              <div className="mt-6">
                <EmptyState title="Nothing new in the last two weeks">
                  {service || spanish ? "Try another service or remove the filter." : "We record every change the moment our daily check sees it."}
                </EmptyState>
              </div>
            ) : (
              <div className="mt-4">
                {days.map((d) => (
                  <section key={d} aria-labelledby={`h-${d}`} className="border-t border-hairline pt-4 pb-5 lg:grid lg:grid-cols-[180px_minmax(0,1fr)] lg:gap-x-8">
                    <h3 id={`h-${d}`} className="mb-2 flex items-baseline gap-3 lg:mb-0 lg:flex-col lg:gap-1">
                      <span className="tnum text-[36px] leading-none font-light tracking-[-0.05em] md:text-[48px]">{Number(d.slice(8))}</span>
                      <span className="text-sm text-text-2">{formatDate(new Date(`${d}T12:00:00Z`), { weekday: "long", month: "short", timeZone: "UTC" })}</span>
                    </h3>
                    <ul className="grid grid-cols-1 gap-x-6 md:grid-cols-2">
                      {data.added
                        .filter((a) => a.day === d)
                        .map((it) => (
                          <li key={it.key}>
                            <NewRow item={it} />
                          </li>
                        ))}
                    </ul>
                  </section>
                ))}
              </div>
            )}
          </section>
        ) : null}
      </div>
    </div>
  );
}

function NewRow({ item }: { item: CalendarItem }) {
  const { card, service, kind } = item;
  const href = paths.title(US_EDITION, card.type, card.slug);
  return (
    <div className="flex items-center gap-3.5 py-3">
      <Link href={href} tabIndex={-1} aria-hidden="true" className="w-12 shrink-0">
        <PosterImage path={card.posterPath} alt="" sizes="48px" className="rounded-[8px]" />
      </Link>
      <div className="min-w-0 flex-1">
        <Link href={href} className="block truncate text-[15px] leading-6 font-semibold">
          {card.name}
        </Link>
        <p className="mt-0.5 flex min-w-0 items-center gap-2 text-[13px] leading-5 text-text-2">
          <ServiceLogo {...service} size={18} decorative />
          <span className="truncate">
            <span className={kind === "new_dub" ? "font-semibold text-dub" : "font-semibold text-text"}>{kind === "new_dub" ? "New Spanish audio" : "New"}</span> · {service.name}
            <span className="tnum text-text-3"> · {[card.type === "tv" ? "Series" : "Movie", card.year].filter(Boolean).join(" · ")}</span>
          </span>
        </p>
        <CardLang dub={card.dub} sub={card.sub} edition={US_EDITION} className="mt-1" />
      </div>
    </div>
  );
}

function LeavingRow({ item }: { item: CalendarItem }) {
  const { card, service } = item;
  const href = paths.title(US_EDITION, card.type, card.slug);
  const left = Math.max(0, daysUntil(`${item.day}T23:59:59-05:00`));
  return (
    <div className="flex items-center gap-3.5 py-3.5">
      <p className="w-14 shrink-0" title={left === 0 ? "Last day" : `${left} ${left === 1 ? "day" : "days"} left`}>
        <span className="tnum block text-[32px] leading-none font-light tracking-[-0.05em] text-[#fbbf24] md:text-[40px]">{left}</span>
        <span className="mt-1 block text-[11px] leading-4 text-[#9aa0ab]">{left === 0 ? "last day" : left === 1 ? "day left" : "days left"}</span>
      </p>
      <Link href={href} tabIndex={-1} aria-hidden="true" className="w-11 shrink-0">
        <PosterImage path={card.posterPath} alt="" sizes="44px" className="rounded-[8px]" />
      </Link>
      <div className="min-w-0 flex-1">
        <Link href={href} className="block truncate text-[15px] leading-6 font-semibold text-white hover:text-[#ff7a47]">
          {card.name}
        </Link>
        <p className="mt-0.5 flex min-w-0 items-center gap-2 text-[13px] leading-5 text-[#c7cad1]">
          <ServiceLogo {...service} size={18} decorative />
          <span className="truncate">
            {service.name}
            <span className="tnum text-[#9aa0ab]"> · last day {usDate(item.date)}</span>
          </span>
        </p>
      </div>
    </div>
  );
}
