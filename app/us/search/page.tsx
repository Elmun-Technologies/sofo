import type { Metadata } from "next";
import Link from "next/link";
import { HeroSearch } from "@/components/catalog/hero-search";
import Image from "next/image";
import { SeeAll } from "@/components/home/bento";
import { ArrowRightIcon, ArrowUpRightIcon, SparkleIcon } from "@/components/icons";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { OutboundLink } from "@/components/outbound-link";
import { buttonClass } from "@/components/ui/button";
import { ChipLink } from "@/components/ui/chip";
import { PosterGrid } from "@/components/ui/poster-grid";
import { PosterImage } from "@/components/ui/poster-image";
import { askServiceName } from "@/lib/ask/us-answer";
import { imageUrl } from "@/lib/images";
import type { TitleCard } from "@/lib/catalog";
import { pdPaths } from "@/lib/queries/public-domain";
import { askPath, askUs, intentChips, type AskResult } from "@/lib/queries/us-ask";
import { US_EDITION, usChecked, usPaths } from "@/lib/us/edition";

// Reads the database at request time (no DB at build — ADR 0002).
export const dynamic = "force-dynamic";

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

/** Questions people ask — each one exercises a different filter. */
const EXAMPLES = [
  "Is Encanto on Disney+ in Spanish?",
  "Turkish series with English subtitles",
  "Free movies in Spanish",
  "Movies on Netflix with Spanish audio",
  "Where to watch Arcane",
];

const TYPE_WORD: Record<string, string> = { free: "free", ads: "free with ads", subscription: "subscription", rent: "rent", buy: "buy" };

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const q = one((await searchParams).q).trim();
  return {
    title: { absolute: q ? `${q.slice(0, 80)} — Ask sofo` : "Ask sofo — where to watch in the US, in which language" },
    description: "Ask where a movie or series streams in the United States, and whether it has Spanish audio or English subtitles. Legal services only, as each service confirms it.",
    // Answers to free-text questions are for people, never for the index.
    robots: { index: false, follow: true },
  };
}

export default async function AskPage({ searchParams }: Props) {
  const r = await askUs(one((await searchParams).q));

  return (
    <div className="bento-page pb-6 md:pb-10">
      <div className="mx-auto flex max-w-[1376px] flex-col gap-2.5 px-2.5 md:gap-4 md:px-8">
        <Breadcrumbs className="px-1.5 pt-3 md:px-0 md:pt-4" items={[{ name: "Home", href: usPaths.home }, { name: "Ask sofo" }]} />

        <header className="bento p-5 md:p-8 lg:p-10">
          <p className="overline flex items-center gap-2 text-text-3">
            <SparkleIcon className="size-3.5 text-accent-text" />
            No AI guesses — answers from checked US offers
          </p>
          <h1 className="text-split mt-3 text-[34px] md:text-[56px]">
            Ask <b>sofo</b>
          </h1>
          <p className="mt-3 max-w-[62ch] text-[15px] leading-relaxed text-text-2 md:text-[17px]">
            Ask about a movie or series, a service or a language — answered from the US offers we check, never guessed.
          </p>
          <HeroSearch
            action={usPaths.search}
            label="Ask a question"
            placeholder="Encanto on Disney+ in Spanish?"
            defaultValue={r.question}
            className="mt-6 max-w-[720px] md:mt-8"
          />
          {r.mode !== "empty" ? <Understood r={r} /> : null}
        </header>

        {r.mode === "title" ? <TitleAnswer r={r} /> : null}
        {r.mode === "pd" ? <PdAnswer r={r} /> : null}
        {r.mode === "list" ? <ListAnswer r={r} /> : null}
        {r.mode === "none" ? <NoAnswer r={r} /> : null}
        {r.mode === "empty" || r.mode === "none" ? <Examples /> : null}
      </div>
    </div>
  );
}

function Understood({ r }: { r: Exclude<AskResult, { mode: "empty" }> }) {
  const chips = intentChips(r.intent, askServiceName);
  if (!chips.length) return null;
  return (
    <p className="mt-4 flex flex-wrap items-center gap-2 text-[13px] text-text-3">
      <span>Understood as</span>
      {chips.map((c) => (
        <span key={c} className="rounded-chip bg-surface px-3 py-1 font-medium text-text-2">
          {c}
        </span>
      ))}
    </p>
  );
}

/** Dark cinema island with the title's backdrop (the TR search "top result" look). */
function Island({ backdropPath, children }: { backdropPath: string | null; children: React.ReactNode }) {
  const backdrop = imageUrl(backdropPath, "w1280");
  return (
    <section aria-labelledby="answer" className="theme-dark relative isolate overflow-hidden rounded-[24px] bg-cinema island md:rounded-bento">
      {backdrop ? (
        <div aria-hidden="true" className="absolute inset-0 -z-10">
          <Image src={backdrop} alt="" fill priority sizes="(max-width: 1376px) 100vw, 1376px" className="object-cover object-[70%_20%] opacity-40 md:opacity-55" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0d0e11] via-[#0d0e11]/85 to-[#0d0e11]/10" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0d0e11]/90 via-transparent to-transparent" />
        </div>
      ) : null}
      <div className="grid grid-cols-[96px_minmax(0,1fr)] items-start gap-x-4 gap-y-5 p-4 sm:grid-cols-[132px_minmax(0,1fr)] md:grid-cols-[176px_minmax(0,1fr)] md:gap-x-8 md:p-8">{children}</div>
    </section>
  );
}

function TitleAnswer({ r }: { r: Extract<AskResult, { mode: "title" }> }) {
  const { card, answer } = r;
  const href = usPaths.title(card.type, card.slug);
  const meta = [card.year, card.type === "movie" ? "Movie" : "Series", card.genres[0]].filter(Boolean);
  return (
    <>
      <Island backdropPath={card.backdropPath}>
        <Link href={href} tabIndex={-1} aria-hidden="true">
          <PosterImage path={card.posterPath} alt="" sizes="176px" priority />
        </Link>
        <div className="min-w-0">
          <p className="overline flex items-center gap-2 text-[#ff7a47]">
            <SparkleIcon className="size-3.5" />
            The answer
          </p>
          <h2 id="answer" className="mt-2 text-[24px] leading-[1.02] font-extrabold tracking-[-0.04em] md:mt-3 md:text-[42px]">
            <Link href={href} className="text-white hover:text-white">
              {card.name}
            </Link>
          </h2>
          {meta.length ? <p className="tnum mt-2 text-[13px] text-[#9aa0ab] md:text-sm">{meta.join(" · ")}</p> : null}
          <p data-answer={answer.kind} className="mt-4 max-w-[60ch] text-[17px] leading-snug font-bold text-white md:text-[22px]">
            {answer.sentence}
          </p>
          {r.checkedAt ? (
            <p className="mt-2 flex items-center gap-2 text-xs text-[#9aa0ab]">
              <span aria-hidden="true" className="size-1.5 rounded-full bg-available" />
              {usChecked(r.checkedAt)} · US catalogue
            </p>
          ) : null}
        </div>
        <div className="col-span-2 min-w-0 sm:col-span-1 sm:col-start-2">
          {answer.offers.length ? (
            <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:gap-2.5">
              {answer.offers.slice(0, 3).map((o, k) => (
                <OutboundLink
                  key={`${o.serviceSlug}-${o.type}`}
                  href={o.url}
                  service={o.serviceSlug}
                  title={card.name}
                  country={US_EDITION.country}
                  lang={r.intent.language?.lang}
                  offerType={o.type}
                  className={`${buttonClass(k === 0 && answer.kind === "yes" ? "accent" : "glass", "lg")} max-sm:w-full`}
                >
                  Watch on {o.serviceName} <span className="font-normal opacity-75">· {TYPE_WORD[o.type] ?? o.type}</span>
                  <ArrowUpRightIcon className="size-[18px]" />
                </OutboundLink>
              ))}
            </div>
          ) : null}
          <p className="mt-4 text-[14px]">
            <Link href={href} className="inline-flex items-center gap-1.5 font-semibold text-white underline-offset-4 hover:text-[#ff7a47]">
              Every service, language and price for {card.name}
              <ArrowRightIcon className="size-3.5" />
            </Link>
          </p>
        </div>
      </Island>
      {r.others.length ? <Others cards={r.others} label="Other matches" /> : null}
    </>
  );
}

function PdAnswer({ r }: { r: Extract<AskResult, { mode: "pd" }> }) {
  return (
    <>
      <Island backdropPath={r.film.backdropPath}>
        <PosterImage path={r.film.posterPath} alt="" sizes="176px" priority />
        <div className="min-w-0">
          <p className="overline flex items-center gap-2 text-[#ff7a47]">
            <SparkleIcon className="size-3.5" />
            Public domain
          </p>
          <h2 id="answer" className="mt-2 text-[24px] leading-[1.02] font-extrabold tracking-[-0.04em] md:mt-3 md:text-[42px]">
            {r.film.name} <span className="font-light text-[#9aa0ab]">({r.film.year})</span>
          </h2>
          <p data-answer={r.film.playable ? "yes" : "no"} className="mt-4 max-w-[60ch] text-[17px] leading-snug font-bold text-white md:text-[22px]">
            {r.sentence}
          </p>
        </div>
        <div className="col-span-2 min-w-0 sm:col-span-1 sm:col-start-2">
          <Link href={pdPaths.film(r.film.slug)} className={`${buttonClass(r.film.playable ? "accent" : "glass", "lg")} max-sm:w-full`}>
            {r.film.playable ? "Watch free on sofo" : "See the film"}
          </Link>
        </div>
      </Island>
      {r.others.length ? <Others cards={r.others} label="Other matches" /> : null}
    </>
  );
}

function ListAnswer({ r }: { r: Extract<AskResult, { mode: "list" }> }) {
  return (
    <>
      <section aria-labelledby="matches" className="bento p-4 md:p-7">
        <h2 id="matches" className="text-split mb-5 text-[26px] md:text-[40px]">
          {r.cards.length ? (
            <>
              Titles that <b>match</b>
            </>
          ) : (
            <>
              Nothing matches <b>all of that yet</b>
            </>
          )}
        </h2>
        {r.cards.length ? (
          <PosterGrid cards={r.cards} edition={US_EDITION} />
        ) : (
          <p className="text-[15px] text-text-2">
            We list a title only when a US service confirms it. Try fewer conditions, or one of the questions below.
          </p>
        )}
        {r.hub ? (
          <div className="mt-6">
            <SeeAll href={r.hub.href} label={r.hub.label} showLabel />
          </div>
        ) : null}
      </section>
      {r.titles.length ? <Others cards={r.titles} label={`Titles named like “${r.intent.match}”`} /> : null}
      {!r.cards.length ? <Examples /> : null}
    </>
  );
}

function NoAnswer({ r }: { r: Extract<AskResult, { mode: "none" }> }) {
  return (
    <>
      <section aria-labelledby="answer" className="bento p-5 md:p-7">
        <h2 id="answer" className="text-[22px] leading-tight font-extrabold tracking-[-0.02em] md:text-[28px]">
          {r.titles.length ? "Did you mean" : `We don't have “${r.question}” on the US services we check`}
        </h2>
        {r.titles.length ? (
          <div className="mt-4">
            <PosterGrid cards={r.titles} edition={US_EDITION} />
          </div>
        ) : (
          <p className="mt-2 max-w-[62ch] text-[15px] text-text-2">
            Check the spelling, or ask with the title&apos;s English name. A title we haven&apos;t checked in the United States isn&apos;t listed — that doesn&apos;t mean
            it isn&apos;t streaming.
          </p>
        )}
      </section>
    </>
  );
}

function Others({ cards, label }: { cards: TitleCard[]; label: string }) {
  return (
    <section aria-labelledby="others" className="bento p-4 md:p-7">
      <h2 id="others" className="mb-5 text-[22px] leading-tight font-extrabold tracking-[-0.02em] md:text-[28px]">
        {label}
      </h2>
      <PosterGrid cards={cards} edition={US_EDITION} />
    </section>
  );
}

function Examples() {
  return (
    <section aria-labelledby="examples" className="bento p-5 md:p-7">
      <h2 id="examples" className="mb-4 text-[22px] leading-tight font-extrabold tracking-[-0.02em] md:text-[28px]">
        Try asking
      </h2>
      <div className="flex flex-wrap gap-2">
        {EXAMPLES.map((q) => (
          <ChipLink key={q} href={askPath(q)}>
            {q}
          </ChipLink>
        ))}
      </div>
    </section>
  );
}
