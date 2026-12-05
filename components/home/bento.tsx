/**
 * v3 "cinema bento" home blocks (2026-12-05). Server components; real data only, no catalogue counts.
 * Dark islands use `theme-dark` + cinema fills; light blocks are white `bento` panels on the grey page.
 */
import Image from "next/image";
import Link from "next/link";
import { ArrowRightIcon, ArrowUpRightIcon, StarIcon } from "@/components/icons";
import { PosterImage } from "@/components/ui/poster-image";
import { PosterCard } from "@/components/ui/poster-card";
import { ServiceLogo } from "@/components/ui/service-logo";
import type { TitleCard } from "@/lib/catalog";
import { paths, type Edition } from "@/lib/editions";
import { daysUntil, formatDate } from "@/lib/format";
import { imageUrl } from "@/lib/images";
import { dubTerm, subTerm } from "@/lib/lang";
import type { LiveChange } from "@/lib/queries/home";

const TZ = "Europe/Istanbul";

/** Round orange arrow button used on "See all" links. */
export function SeeAll({ href, label = "See all", tone = "light", showLabel = false }: { href: string; label?: string; tone?: "light" | "dark"; showLabel?: boolean }) {
  return (
    <Link href={href} className={`group/see inline-flex shrink-0 items-center gap-2 text-sm font-bold ${tone === "dark" ? "text-white hover:text-white" : "text-text hover:text-text"}`}>
      <span className={showLabel ? "" : "max-sm:sr-only"}>{label}</span>
      <span aria-hidden="true" className="inline-flex size-8 items-center justify-center rounded-full bg-orange text-[#111317] transition-transform duration-200 group-hover/see:translate-x-0.5">
        <ArrowRightIcon className="size-4" />
      </span>
    </Link>
  );
}

// ───────────────────────── Cinema bento: side panels ─────────────────────────

/** Ranked compact list (dark): rank · poster · name · service + language dot. */
export function RankList({ cards, edition, start = 1 }: { cards: TitleCard[]; edition: Edition; start?: number }) {
  return (
    <ol className="mt-1">
      {cards.map((c, i) => (
        <li key={c.id}>
          <Link href={paths.title(edition, c.type, c.slug)} className="group flex items-center gap-2.5 border-t border-[#25262c] py-[7px] text-white hover:text-white">
            <span className="tnum w-5 shrink-0 text-center text-[17px] font-extrabold text-[#6b7180]">{start + i}</span>
            <PosterImage path={c.posterPath} alt="" sizes="34px" className="!rounded-[7px] w-[34px] shrink-0" />
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-bold group-hover:text-[#ff7a47]">{c.name}</span>
              <span className="flex items-center gap-1.5 text-xs text-[#9aa0ab]">
                <span aria-hidden="true" className={`size-1.5 shrink-0 rounded-full ${c.dub ? "bg-[#4f8bff]" : c.sub ? "bg-[#c7cad1]" : "bg-[#4b5263]"}`} />
                <span className="truncate">{[c.services[0]?.name, c.type === "movie" ? "Movie" : "Series"].filter(Boolean).join(" · ")}</span>
              </span>
            </span>
            {c.score ? (
              <span className="tnum inline-flex shrink-0 items-center gap-0.5 text-[11px] font-bold text-[#c7cad1]">
                <StarIcon className="size-3 text-[#fbbf24]" />
                {c.score.toFixed(1)}
              </span>
            ) : null}
          </Link>
        </li>
      ))}
    </ol>
  );
}

export type LeavingItem = { titleId: number; type: "movie" | "tv"; slug: string; name: string; posterPath: string | null; service: string; leavingAt: Date };

/** "Last chance": the soonest-leaving title plus the next few as thumbnails. */
export function LastChance({ items, edition, now }: { items: LeavingItem[]; edition: Edition; now: Date }) {
  const [first, ...rest] = items;
  if (!first) return null;
  const days = Math.max(0, daysUntil(first.leavingAt, now));
  return (
    <div className="rounded-[18px] bg-[#17181c] p-3.5 md:rounded-[20px] md:p-4">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-[15px] font-extrabold md:text-[17px]">Last chance</h2>
        <Link href={edition.routes.newLeaving} className="text-xs text-[#9aa0ab] hover:text-white">
          All leaving
        </Link>
      </div>
      <Link href={paths.title(edition, first.type, first.slug)} className="group mt-3 flex gap-3 text-white hover:text-white">
        <PosterImage path={first.posterPath} alt={first.name} sizes="74px" className="w-[58px] shrink-0 md:w-[74px]" />
        <span className="flex min-w-0 flex-col gap-1.5">
          <span className="self-start rounded-full bg-[#fbbf24] px-2.5 py-[3px] text-[11px] leading-none font-extrabold text-[#111317]">
            {days === 0 ? "Leaves today" : days === 1 ? "1 day left" : `${days} days left`}
          </span>
          <span className="line-clamp-2 text-[15px] leading-tight font-extrabold group-hover:text-[#ff7a47] md:text-[17px]">{first.name}</span>
          <span className="text-xs text-[#9aa0ab]">
            Leaves {first.service} on {formatDate(first.leavingAt, { day: "numeric", month: "short" })}
          </span>
        </span>
      </Link>
      {rest.length ? (
        <ul className="mt-3 hidden gap-1.5 md:flex">
          {rest.slice(0, 4).map((l) => (
            <li key={l.titleId} className="w-10">
              <Link href={paths.title(edition, l.type, l.slug)} title={`${l.name} — leaves ${l.service}`}>
                <PosterImage path={l.posterPath} alt={l.name} sizes="40px" className="!rounded-[8px]" />
              </Link>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

function liveTime(d: Date, now: Date) {
  const day = (x: Date) => x.toLocaleDateString("en-CA", { timeZone: TZ });
  return day(d) === day(now) ? d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: TZ }) : formatDate(d, { day: "numeric", month: "short" });
}

/** Latest availability events — the change log, live. */
export function LiveFeed({ items, edition, now, compact = false }: { items: LiveChange[]; edition: Edition; now: Date; compact?: boolean }) {
  if (!items.length) return null;
  const dub = dubTerm(edition.contentLang);
  const sub = subTerm(edition.contentLang);
  const what = (e: LiveChange) => {
    switch (e.type) {
      case "audio_added":
        return { c: "text-[#7aa7ff]", t: <>+ <span lang={edition.hreflang}>{dub}</span> on {e.service}</> };
      case "subtitle_added":
        return { c: "text-[#c7cad1]", t: <>+ <span lang={edition.hreflang}>{sub}</span> on {e.service}</> };
      case "added":
        return { c: "text-[#34d399]", t: <>now on {e.service}</> };
      case "leaving_announced":
        return { c: "text-[#fbbf24]", t: <>leaving {e.service}</> };
      default:
        return { c: "text-[#f87171]", t: <>left {e.service}</> };
    }
  };
  return (
    <div className="flex-1 rounded-[18px] bg-[#17181c] p-3.5 md:rounded-[20px] md:p-4">
      <div className="flex items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 text-[15px] font-extrabold md:text-[17px]">
          <span aria-hidden="true" className="size-2 rounded-full bg-orange shadow-[0_0_0_4px_rgb(255_90_31/0.25)]" />
          Live changes
        </h2>
        <Link href={edition.routes.newLeaving} className="text-xs text-[#9aa0ab] hover:text-white">
          Log
        </Link>
      </div>
      <ul className="mt-1">
        {items.slice(0, compact ? 3 : 5).map((e) => {
          const w = what(e);
          return (
            <li key={e.id} className="flex gap-2.5 pt-2.5 text-[13px] leading-[1.35]">
              <time dateTime={e.occurredAt.toISOString()} className="tnum w-[42px] shrink-0 pt-px text-[11px] text-[#9aa0ab]">
                {liveTime(e.occurredAt, now)}
              </time>
              <span className="min-w-0">
                <Link href={paths.title(edition, e.titleType, e.slug)} className="font-bold text-white hover:text-[#ff7a47]">
                  {e.name}
                </Link>{" "}
                <span className={w.c}>{w.t}</span>
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

// ───────────────────────── Category tiles ─────────────────────────

export type BentoTile = { href: string; label: string; cards: TitleCard[]; tone: string; dot?: string; lang?: string };

/** Ten colourful category tiles with two fanned posters (first screen). */
export function BentoTiles({ tiles }: { tiles: BentoTile[] }) {
  return (
    <ul aria-label="Browse" className="grid grid-cols-3 gap-2 sm:grid-cols-5 md:gap-2.5 xl:grid-cols-10">
      {tiles.map((t, i) => (
        <li key={t.href} className={i === 9 ? "max-sm:hidden" : ""}>
          <Link href={t.href} className={`group relative block h-[92px] overflow-hidden rounded-[16px] p-2.5 md:h-[116px] md:rounded-[18px] md:p-3 ${t.tone}`}>
            <span lang={t.lang} className="relative z-10 flex items-start gap-1.5 text-[13px] leading-tight font-extrabold md:text-sm">
              {t.dot ? <span aria-hidden="true" className={`mt-[5px] size-1.5 shrink-0 rounded-full ${t.dot}`} /> : null}
              {t.label}
            </span>
            {t.cards[0] ? (
              <span aria-hidden="true" className="absolute right-[34px] -bottom-4 hidden w-[46px] -rotate-9 transition-transform duration-300 group-hover:-translate-y-1 md:block">
                <PosterImage path={t.cards[0].posterPath} alt="" sizes="46px" className="!rounded-[8px] shadow-[0_6px_16px_rgb(0_0_0/0.25)]" />
              </span>
            ) : null}
            {(t.cards[1] ?? t.cards[0]) ? (
              <span aria-hidden="true" className="absolute right-2 -bottom-3 w-[38px] rotate-7 transition-transform duration-300 group-hover:-translate-y-1.5 md:-bottom-2 md:w-[46px]">
                <PosterImage path={(t.cards[1] ?? t.cards[0])!.posterPath} alt="" sizes="46px" className="!rounded-[8px] shadow-[0_6px_16px_rgb(0_0_0/0.25)]" />
              </span>
            ) : null}
          </Link>
        </li>
      ))}
    </ul>
  );
}

// ───────────────────────── Top 10 ─────────────────────────

/** Outline-numeral Top 10 grid (5 × 2 on desktop, swipeable row on phones). */
export function TopTenGrid({ cards, edition }: { cards: TitleCard[]; edition: Edition }) {
  return (
    <ol className="no-scrollbar mt-4 flex gap-1 overflow-x-auto px-4 md:mt-6 md:grid md:grid-cols-3 md:gap-x-3.5 md:gap-y-[18px] md:overflow-visible md:px-0 lg:grid-cols-5">
      {cards.map((c, i) => (
        <li key={c.id} className="shrink-0 md:min-w-0">
          <Link href={paths.title(edition, c.type, c.slug)} className="group relative flex items-end md:items-center md:gap-3 hover:text-text">
            <span aria-hidden="true" className="numeral-outline -mr-2 text-[72px] md:mr-0 md:w-[54px] md:shrink-0 md:text-right md:text-[64px]">
              {i + 1}
            </span>
            <span className="sr-only">{i + 1}. </span>
            <span className="relative block w-[100px] shrink-0 md:w-[76px]">
              <PosterImage path={c.posterPath} alt={c.name} sizes="100px" imgClassName="transition duration-500 group-hover:scale-105" />
              {c.dub ? (
                <span lang={edition.hreflang} className="absolute top-1.5 left-1.5 rounded-full bg-[#2563eb] px-1.5 py-[2px] text-[9px] leading-none font-bold text-white md:hidden">
                  dublaj
                </span>
              ) : null}
            </span>
            <span className="hidden min-w-0 flex-col gap-1 md:flex">
              <span className="line-clamp-2 text-[15px] leading-tight font-extrabold group-hover:text-accent-text">{c.name}</span>
              <span className="tnum truncate text-xs text-text-3">{[c.services[0]?.name, c.year].filter(Boolean).join(" · ")}</span>
              {c.dub || c.sub ? (
                <span lang={edition.hreflang} className={`self-start rounded-full px-2 py-[3px] text-[10px] leading-none font-bold text-white ${c.dub ? "bg-[#2563eb]" : "bg-[#4b5263]"}`}>
                  {c.dub ? dubTerm(edition.contentLang) : subTerm(edition.contentLang)}
                </span>
              ) : null}
            </span>
          </Link>
        </li>
      ))}
    </ol>
  );
}

// ───────────────────────── Platforms ─────────────────────────

export type PlatformCard = { slug: string; name: string; logoPath: string | null; price: string | null; offer: string; cards: TitleCard[] };

export function PlatformCards({ items, edition }: { items: PlatformCard[]; edition: Edition }) {
  return (
    <ul className="no-scrollbar flex gap-2 overflow-x-auto px-4 md:grid md:grid-cols-5 md:gap-3 md:overflow-visible md:px-0">
      {items.map((s) => (
        <li key={s.slug} className="w-[150px] shrink-0 md:w-auto">
          <Link href={paths.service(edition, s.slug)} className="group flex h-full flex-col gap-3 rounded-[18px] bg-[#1c1d22] p-3.5 text-white hover:text-white md:rounded-[24px] md:bg-white md:p-[18px] md:text-[#111317] md:hover:text-[#111317]">
            <span className="flex items-center justify-between">
              <ServiceLogo slug={s.slug} name={s.name} logoPath={s.logoPath} size={44} />
              <span aria-hidden="true" className="hidden size-8 items-center justify-center rounded-full ring-1 ring-[#dfe1e6] ring-inset transition-colors group-hover:bg-orange group-hover:ring-orange md:inline-flex">
                <ArrowUpRightIcon className="size-4" />
              </span>
            </span>
            <span className="text-[15px] font-extrabold md:text-[17px]">{s.name}</span>
            <span className="flex flex-col gap-1.5 text-xs text-[#b9bdc7] md:text-[#4b5263]">
              <span className="flex justify-between gap-2">
                <span>From</span>
                <b className="tnum text-white md:text-[#111317]">{s.price ?? "—"}</b>
              </span>
              <span className="flex justify-between gap-2">
                <span>Offer</span>
                <b className="text-white md:text-[#111317]">{s.offer}</b>
              </span>
            </span>
            {s.cards.length ? (
              <span aria-hidden="true" className="mt-auto hidden gap-1 md:flex">
                {s.cards.map((c) => (
                  <PosterImage key={c.id} path={c.posterPath} alt="" sizes="32px" className="!rounded-[6px] w-[30px]" />
                ))}
              </span>
            ) : null}
          </Link>
        </li>
      ))}
    </ul>
  );
}

// ───────────────────────── Poster panels ─────────────────────────

/** White panel: pill badge + heading + See all, then an 8-up grid (swipe row on phones). */
export function PosterPanel({
  title,
  sub,
  badge,
  badgeTone = "bg-[#2563eb]",
  href,
  cards,
  edition,
  badgeFor,
  id,
}: {
  title: React.ReactNode;
  sub?: React.ReactNode;
  badge?: string;
  badgeTone?: string;
  href: string;
  cards: TitleCard[];
  edition: Edition;
  badgeFor?: (c: TitleCard) => React.ReactNode | "new-dub" | "none" | undefined;
  id?: string;
}) {
  if (!cards.length) return null;
  return (
    <section aria-labelledby={id} className="bento py-4 md:p-6">
      <div className="flex items-center justify-between gap-4 px-4 md:px-0">
        <div className="flex min-w-0 items-center gap-3 md:gap-3.5">
          {badge ? <span className={`hidden shrink-0 rounded-full px-2.5 py-1 text-xs font-extrabold text-white md:inline-block ${badgeTone}`}>{badge}</span> : null}
          <div className="min-w-0">
            <h2 id={id} className="text-[20px] leading-tight font-extrabold tracking-[-0.03em] md:text-[26px]">
              {title}
            </h2>
            {sub ? <p className="mt-0.5 text-xs text-text-3 md:text-[13px]">{sub}</p> : null}
          </div>
        </div>
        <SeeAll href={href} />
      </div>
      <ul className="no-scrollbar mt-3 flex gap-2.5 overflow-x-auto px-4 md:mt-[18px] md:grid md:grid-cols-6 md:gap-3.5 md:overflow-visible md:px-0 xl:grid-cols-8">
        {cards.slice(0, 8).map((c, i) => (
          <li key={c.id} className={`w-[108px] shrink-0 md:w-auto ${i >= 6 ? "md:max-xl:hidden" : ""}`}>
            <PosterCard card={c} edition={edition} badge={badgeFor?.(c)} sizes="(max-width: 768px) 108px, 160px" />
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Half-width coloured panel with a 5-up poster grid (Anime / Kids pair). */
export function PairPanel({ title, sub, href, cards, edition, tone }: { title: string; sub: string; href: string; cards: TitleCard[]; edition: Edition; tone: "dark" | "warm" }) {
  if (!cards.length) return null;
  const dark = tone === "dark";
  return (
    <section className={`min-w-0 rounded-[24px] py-4 md:rounded-bento md:p-6 ${dark ? "theme-dark bg-[#111317]" : "bg-[#fff1eb]"}`}>
      <div className="flex items-end justify-between gap-3 px-4 md:px-0">
        <div>
          <h2 className="text-[20px] leading-tight font-extrabold tracking-[-0.03em] md:text-[26px]">{title}</h2>
          <p className={`mt-0.5 text-xs md:text-[13px] ${dark ? "text-[#b9bdc7]" : "text-[#4b5263]"}`}>{sub}</p>
        </div>
        <SeeAll href={href} tone={dark ? "dark" : "light"} />
      </div>
      <ul className="no-scrollbar mt-3 flex gap-2.5 overflow-x-auto px-4 md:mt-4 md:grid md:grid-cols-5 md:overflow-visible md:px-0">
        {cards.slice(0, 5).map((c) => (
          <li key={c.id} className="w-[100px] shrink-0 md:w-auto">
            <PosterCard card={c} edition={edition} sizes="(max-width: 768px) 100px, 120px" />
          </li>
        ))}
      </ul>
    </section>
  );
}

// ───────────────────────── Features ─────────────────────────

export type FeatureCard = { href: string; title: string; text: string; tone: string; btn: string; lang?: string };

export function FeatureCards({ items }: { items: FeatureCard[] }) {
  return (
    <ul className="grid grid-cols-2 gap-2 md:gap-4 lg:grid-cols-4">
      {items.map((f, i) => (
        <li key={f.href}>
          <Link href={f.href} className={`group flex h-full min-h-[148px] flex-col justify-between gap-6 rounded-[20px] p-3.5 md:min-h-[200px] md:gap-10 md:rounded-bento md:p-6 ${f.tone}`}>
            <span className="flex items-start justify-between">
              <span aria-hidden="true" className="tnum text-[34px] leading-[0.8] font-light tracking-[-0.06em] opacity-55 md:text-[44px]">
                {String(i + 1).padStart(2, "0")}
              </span>
              <span aria-hidden="true" className={`inline-flex size-9 items-center justify-center rounded-full transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 md:size-11 ${f.btn}`}>
                <ArrowUpRightIcon className="size-4 md:size-[18px]" />
              </span>
            </span>
            <span>
              <span lang={f.lang} className="block text-[15px] leading-tight font-extrabold tracking-[-0.025em] md:text-[22px]">
                {f.title}
              </span>
              <span className="mt-1.5 block text-xs leading-snug opacity-80 md:text-sm">{f.text}</span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

// ───────────────────────── Trailers ─────────────────────────

export type TrailerCard = { id: number; name: string; titleName: string; href: string; backdrop: string | null; poster: string | null; lang: string | null; isLocal: boolean };

export function TrailerPanel({ items, href, localLangName }: { items: TrailerCard[]; href: string; localLangName: string }) {
  if (!items.length) return null;
  return (
    <section className="theme-dark rounded-[24px] bg-[#0d0e11] py-4 md:rounded-bento md:p-6">
      <div className="flex items-center justify-between gap-3 px-4 md:px-0">
        <h2 className="text-split text-[22px] md:text-[26px]">
          New <b>trailers</b>
          <span className="ml-2 hidden text-sm font-medium tracking-normal text-[#9aa0ab] md:inline">· official, {localLangName} first</span>
        </h2>
        <SeeAll href={href} label="All trailers" tone="dark" />
      </div>
      <ul className="no-scrollbar mt-3 flex gap-2.5 overflow-x-auto px-4 md:mt-[18px] md:grid md:grid-cols-4 md:gap-3.5 md:overflow-visible md:px-0">
        {items.map((v) => (
          <li key={v.id} className="w-[220px] shrink-0 md:w-auto">
            <Link href={v.href} className="group block text-white hover:text-white">
              <span className="relative block aspect-video overflow-hidden rounded-[14px] bg-[#25262c] md:rounded-[16px]">
                {v.backdrop ? (
                  <Image src={v.backdrop} alt="" fill sizes="(max-width: 768px) 220px, 320px" className="object-cover transition duration-500 group-hover:scale-105" />
                ) : v.poster ? (
                  // No wide art: the poster, cropped to its upper half, still reads as the title.
                  <Image src={v.poster} alt="" fill sizes="(max-width: 768px) 220px, 320px" className="object-cover object-[50%_20%] transition duration-500 group-hover:scale-105" />
                ) : null}
                <span aria-hidden="true" className="absolute inset-0 flex items-center justify-center">
                  <span className="inline-flex size-12 items-center justify-center rounded-full bg-white/92 text-[#111317] transition-transform group-hover:scale-110">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                      <path d="M8 5.5v13l11-6.5z" />
                    </svg>
                  </span>
                </span>
                {v.lang ? (
                  <span className={`absolute top-2 left-2 rounded-full px-2 py-[3px] text-[10px] leading-none font-extrabold uppercase ${v.isLocal ? "bg-[#2563eb]" : "bg-black/70"}`} lang="en">
                    {v.lang}
                  </span>
                ) : null}
              </span>
              <span className="mt-2 block truncate text-sm font-bold">{v.titleName}</span>
              <span className="block truncate text-xs text-[#9aa0ab]">{v.name}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

// ───────────────────────── Coming to digital + collections ─────────────────────────

export type ComingItem = { id: number; name: string; href: string; posterPath: string | null; date: Date; estimate: boolean; note: string; dub: boolean };

export function ComingPanel({ items, href }: { items: ComingItem[]; href: string }) {
  if (!items.length) return null;
  return (
    <section className="bento min-w-0 p-4 md:p-6 lg:col-span-5">
      <div className="flex items-end justify-between gap-3">
        <div>
          <h2 className="text-[20px] leading-tight font-extrabold tracking-[-0.03em] md:text-[26px]">Coming to digital</h2>
          <p className="mt-0.5 text-xs text-text-3 md:text-[13px]">From cinema to services — “~” marks an estimate</p>
        </div>
        <SeeAll href={href} label="Calendar" />
      </div>
      <ul className="mt-2.5">
        {items.map((c) => (
          <li key={c.id}>
            <Link href={c.href} className="group flex items-center gap-3 border-t border-[#eceef1] py-2.5 hover:text-text">
              <span className={`tnum w-[50px] shrink-0 rounded-[12px] py-1 text-center ${c.dub ? "bg-[#2563eb] text-white" : "bg-[#f1f2f4] text-text"}`}>
                <span lang="en" className="block text-[10px] leading-tight font-extrabold uppercase">
                  {c.date.toLocaleDateString("en-GB", { month: "short", timeZone: TZ })}
                </span>
                <span className="block text-[18px] leading-tight font-extrabold">
                  {c.estimate ? "~" : ""}
                  {c.date.toLocaleDateString("en-GB", { day: "numeric", timeZone: TZ })}
                </span>
              </span>
              <PosterImage path={c.posterPath} alt="" sizes="30px" className="!rounded-[6px] w-[30px] shrink-0" />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-bold group-hover:text-accent-text">{c.name}</span>
                <span className="block truncate text-xs text-text-3">{c.note}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

export type CollectionTile = { id: number; slug: string; name: string; posterPath: string | null; backdropPath: string | null };

export function CollectionsPanel({ items, edition, wide }: { items: CollectionTile[]; edition: Edition; wide: boolean }) {
  if (!items.length) return null;
  return (
    <section className={`bento min-w-0 p-4 md:p-6 ${wide ? "lg:col-span-12" : "lg:col-span-7"}`}>
      <div className="flex items-end justify-between gap-3">
        <div>
          <h2 className="text-[20px] leading-tight font-extrabold tracking-[-0.03em] md:text-[26px]">Collections</h2>
          <p className="mt-0.5 text-xs text-text-3 md:text-[13px]">Hand-picked by sofo editors</p>
        </div>
        <SeeAll href={edition.routes.collections} label="All collections" />
      </div>
      <ul className={`mt-3.5 grid gap-2.5 md:gap-3 sm:grid-cols-2 ${wide ? "lg:grid-cols-4" : ""}`}>
        {items.map((l) => {
          const img = imageUrl(l.backdropPath, "w780") ?? imageUrl(l.posterPath, "w342");
          return (
            <li key={l.id}>
              <Link href={paths.list(edition, l.slug)} lang={edition.hreflang} className="group relative block h-[92px] overflow-hidden rounded-[18px] bg-[#25262c] text-white hover:text-white md:h-[128px] md:rounded-[20px]">
                {img ? <Image src={img} alt="" fill sizes="(max-width: 640px) 100vw, 360px" className="object-cover transition duration-500 group-hover:scale-105" /> : null}
                <span aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(90deg,rgb(13_14_17/0.9)_0%,rgb(13_14_17/0.35)_100%)]" />
                <span className="absolute inset-x-4 bottom-3.5 line-clamp-2 text-[16px] leading-tight font-extrabold md:text-[17px]">{l.name}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

// ───────────────────────── Why sofo ─────────────────────────

export function WhyPills({ items }: { items: { k: string; v: string }[] }) {
  return (
    <ul aria-label="Why sofo" className="no-scrollbar -mx-2.5 flex gap-2 overflow-x-auto px-2.5 md:mx-0 md:grid md:grid-cols-5 md:gap-3 md:px-0">
      {items.map((w) => (
        <li key={w.v} className="flex w-[200px] shrink-0 items-end justify-between gap-2.5 rounded-[20px] bg-white px-4 py-3.5 md:w-auto md:rounded-[22px] md:px-5 md:py-[18px]">
          <span className="text-[13px] leading-snug text-text-2 italic">{w.k}</span>
          <span className="text-[20px] leading-none font-extrabold tracking-[-0.03em] whitespace-nowrap md:text-[22px] xl:text-[24px]">{w.v}</span>
        </li>
      ))}
    </ul>
  );
}
