import type { Metadata } from "next";
import Link from "next/link";
import { HeroSearch } from "@/components/catalog/hero-search";
import { ArrowUpRightIcon } from "@/components/icons";
import { OutboundLink } from "@/components/outbound-link";
import { buttonClass } from "@/components/ui/button";
import { ChipLink } from "@/components/ui/chip";
import { PosterGrid } from "@/components/ui/poster-grid";
import { PosterImage } from "@/components/ui/poster-image";
import { askServiceName } from "@/lib/ask/us-answer";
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
    <div className="wrap grid grid-cols-1 gap-3 py-3 md:gap-4 md:py-5">
      <nav aria-label="Breadcrumb" className="px-1 text-[13px] text-text-3">
        <Link href={usPaths.home} className="hover:text-text">
          United States
        </Link>
        <span aria-hidden="true"> / </span>
        <span className="text-text-2">Ask sofo</span>
      </nav>

      <section className="bento p-5 md:p-8">
        <h1 className="text-split text-[32px] md:text-[48px]">
          Ask <b>sofo</b>
        </h1>
        <p className="mt-2 max-w-[62ch] text-[15px] leading-relaxed text-text-2">
          Ask about a movie or series, a service or a language — answered from the US offers we check, never guessed.
        </p>
        <HeroSearch
          action={usPaths.search}
          label="Ask a question"
          placeholder="Encanto on Disney+ in Spanish?"
          defaultValue={r.question}
          className="mt-5 max-w-[720px]"
        />
        {r.mode !== "empty" ? <Understood r={r} /> : null}
      </section>

      {r.mode === "title" ? <TitleAnswer r={r} /> : null}
      {r.mode === "pd" ? <PdAnswer r={r} /> : null}
      {r.mode === "list" ? <ListAnswer r={r} /> : null}
      {r.mode === "none" ? <NoAnswer r={r} /> : null}
      {r.mode === "empty" || r.mode === "none" ? <Examples /> : null}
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

function TitleAnswer({ r }: { r: Extract<AskResult, { mode: "title" }> }) {
  const { card, answer } = r;
  const href = usPaths.title(card.type, card.slug);
  return (
    <>
      <section aria-labelledby="answer" className="theme-dark rounded-[24px] bg-[#0d0e11] p-5 text-white md:rounded-bento md:p-8">
        <div className="grid grid-cols-[88px_1fr] items-start gap-4 md:grid-cols-[140px_1fr] md:gap-7">
          <Link href={href} tabIndex={-1} aria-hidden="true">
            <PosterImage path={card.posterPath} alt="" sizes="140px" priority />
          </Link>
          <div className="min-w-0">
            <h2 id="answer" className="text-[22px] leading-tight font-extrabold md:text-[30px]">
              <Link href={href} className="hover:underline">
                {card.name}
              </Link>
              {card.year ? <span className="font-normal text-[#9aa0ab]"> ({card.year})</span> : null}
            </h2>
            <p data-answer={answer.kind} className="mt-3 max-w-[60ch] text-[17px] leading-relaxed text-[#e6e8ec] md:text-[19px]">
              {answer.sentence}
            </p>
            {r.checkedAt ? <p className="mt-2 text-xs text-[#9aa0ab]">{usChecked(r.checkedAt)}</p> : null}
          </div>
        </div>
        {answer.offers.length ? (
          <div className="mt-5 flex flex-wrap gap-2.5">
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
        <p className="mt-5 text-[14px]">
          <Link href={href} className="font-semibold text-white underline-offset-4 hover:underline">
            Every service, language and price for {card.name} →
          </Link>
        </p>
      </section>
      {r.others.length ? <Others cards={r.others} label="Other matches" /> : null}
    </>
  );
}

function PdAnswer({ r }: { r: Extract<AskResult, { mode: "pd" }> }) {
  return (
    <>
      <section aria-labelledby="answer" className="theme-dark rounded-[24px] bg-[#0d0e11] p-5 text-white md:rounded-bento md:p-8">
        <div className="grid grid-cols-[88px_1fr] items-start gap-4 md:grid-cols-[140px_1fr] md:gap-7">
          <PosterImage path={r.film.posterPath} alt="" sizes="140px" priority />
          <div className="min-w-0">
            <h2 id="answer" className="text-[22px] leading-tight font-extrabold md:text-[30px]">
              {r.film.name} <span className="font-normal text-[#9aa0ab]">({r.film.year})</span>
            </h2>
            <p data-answer={r.film.playable ? "yes" : "no"} className="mt-3 max-w-[60ch] text-[17px] leading-relaxed text-[#e6e8ec] md:text-[19px]">
              {r.sentence}
            </p>
            <Link href={pdPaths.film(r.film.slug)} className={`${buttonClass(r.film.playable ? "accent" : "glass", "lg")} mt-5 max-sm:w-full`}>
              {r.film.playable ? "Watch free on sofo" : "See the film"}
            </Link>
          </div>
        </div>
      </section>
      {r.others.length ? <Others cards={r.others} label="Other matches" /> : null}
    </>
  );
}

function ListAnswer({ r }: { r: Extract<AskResult, { mode: "list" }> }) {
  return (
    <>
      <section aria-labelledby="matches" className="bento p-4 md:p-7">
        <h2 id="matches" className="mb-4 text-[20px] font-extrabold">
          {r.cards.length ? "Titles that match" : "Nothing matches all of that yet"}
        </h2>
        {r.cards.length ? (
          <PosterGrid cards={r.cards} edition={US_EDITION} />
        ) : (
          <p className="text-[15px] text-text-2">
            We list a title only when a US service confirms it. Try fewer conditions, or one of the questions below.
          </p>
        )}
        {r.hub ? (
          <p className="mt-6 text-[14px] font-semibold">
            <Link href={r.hub.href} className="hover:underline">
              {r.hub.label} →
            </Link>
          </p>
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
        <h2 id="answer" className="text-[20px] font-extrabold">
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
      <h2 id="others" className="mb-4 text-[20px] font-extrabold">
        {label}
      </h2>
      <PosterGrid cards={cards} edition={US_EDITION} />
    </section>
  );
}

function Examples() {
  return (
    <section aria-labelledby="examples" className="bento p-5 md:p-7">
      <h2 id="examples" className="mb-4 text-[20px] font-extrabold">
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
