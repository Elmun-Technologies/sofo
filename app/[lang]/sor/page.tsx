import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRightIcon, SearchIcon } from "@/components/icons";
import { Pill } from "@/components/ui/badges";
import { BentoHead } from "@/components/ui/bento-head";
import { buttonClass, ButtonLink } from "@/components/ui/button";
import { ChipLink, ChipRow } from "@/components/ui/chip";
import { PosterGrid } from "@/components/ui/poster-grid";
import { askExamples } from "@/lib/ask/examples";
import { describeAsk, MAX_ASK_LENGTH, parseAsk } from "@/lib/ask/parse";
import { runAsk } from "@/lib/ask/query";
import { getServices } from "@/lib/catalog";
import { getEdition, paths } from "@/lib/editions";

// Reads searchParams → rendered per request (ADR 0002).
export const dynamic = "force-dynamic";

const first = (v: string | string[] | undefined) => (typeof v === "string" ? v : Array.isArray(v) ? (v[0] ?? "") : "");

export async function generateMetadata({ params }: PageProps<"/[lang]/sor">): Promise<Metadata> {
  const e = getEdition((await params).lang);
  return {
    title: "Ask zuu",
    description: e ? `Say what you feel like watching in one sentence and see what fits on legal services in ${e.countryName}.` : undefined,
    robots: { index: false, follow: true },
  };
}

export default async function AskPage({ params, searchParams }: PageProps<"/[lang]/sor">) {
  const e = getEdition((await params).lang);
  if (!e) notFound();
  const q = first((await searchParams).q).trim().slice(0, MAX_ASK_LENGTH);
  const services = await getServices(e);
  const nameOf = (slug: string) => services.find((s) => s.slug === slug)?.name ?? slug;
  const intent = q ? parseAsk(q, { contentLang: e.contentLang, services: services.map((s) => s.slug) }) : null;
  const understood = intent ? describeAsk(intent, nameOf) : [];
  const result = intent ? await runAsk(e, intent, understood.map((u) => u.key)) : null;
  const labelOf = (key: string | null) => understood.find((u) => u.key === key)?.label;
  // "Like X" only counts once we found X in the catalogue.
  const missedLike = intent?.like && !result?.reference ? intent.like : null;
  const shown = understood.filter((u) => u.key !== "like" || !missedLike);

  return (
    <div className="bento-page pb-6 md:pb-10">
      <div className="mx-auto flex max-w-[1376px] flex-col gap-2.5 px-2.5 pt-2.5 md:gap-4 md:px-8 md:pt-4">
        <header className="bento px-4 py-5 md:p-8">
          <p lang="en" className="overline text-text-3">
            Ask zuu · {e.countryName}
          </p>
          <h1 className="text-split mt-3 text-[30px] md:text-[48px]">
            Say it <b>in one sentence.</b>
          </h1>
          <form action={e.routes.ask} role="search" className="mt-5 flex max-w-[820px] flex-col gap-2.5 sm:flex-row md:mt-7">
            <label htmlFor="ask-q" className="sr-only">
              What do you feel like watching?
            </label>
            <input
              id="ask-q"
              name="q"
              type="text"
              required
              maxLength={MAX_ASK_LENGTH}
              defaultValue={q}
              autoComplete="off"
              placeholder="A funny movie for the whole family…"
              className="h-[52px] w-full min-w-0 shrink-0 sm:w-auto sm:flex-1 rounded-[14px] bg-surface px-5 text-base text-text ring-1 ring-hairline ring-inset placeholder:text-text-3 focus:ring-2 focus:ring-text focus:outline-none"
            />
            <button type="submit" className={buttonClass("accent", "lg")}>
              <SearchIcon className="size-5" />
              Find
            </button>
          </form>
          <ChipRow className="mt-4">
            {askExamples(e).map((x) => (
              <ChipLink key={x.text} href={`${e.routes.ask}?q=${encodeURIComponent(x.text)}`} active={x.text === q}>
                <span lang={x.local ? e.hreflang : "en"}>{x.text}</span>
              </ChipLink>
            ))}
          </ChipRow>
        </header>

        {intent && result ? (
          <section aria-labelledby="ask-h" className="bento px-3 py-4 md:p-7">
            {shown.length ? (
              <div className="mb-5 flex flex-wrap items-center gap-2 px-1 md:px-0">
                <span className="mr-1 text-sm text-text-2">We looked for</span>
                {shown.map((u) => (
                  <Pill key={u.key}>
                    <span className={u.key === result.relaxed ? "line-through" : ""}>{u.key === "like" ? `Like “${result.reference}”` : u.label}</span>
                  </Pill>
                ))}
              </div>
            ) : null}
            {intent.ignored.length || missedLike ? (
              <p className="mb-5 px-1 text-sm text-text-2 md:px-0">
                {missedLike ? <>We do not have “{missedLike}” to compare with. </> : null}
                {intent.ignored.length ? <>Not used: {intent.ignored.slice(0, 8).join(", ")}.</> : null}{" "}
                <Link href={paths.search(e, missedLike ?? q)} className="link inline-flex items-center gap-1">
                  Search it as a title
                  <ArrowRightIcon className="size-3.5" />
                </Link>
              </p>
            ) : null}

            {result.cards.length ? (
              <>
                <BentoHead id="ask-h" title={result.relaxed ? "Closest" : "This"} bold={result.relaxed ? "matches" : "fits"} className="mb-4 px-1 md:mb-5 md:px-0" />
                {result.relaxed ? <p className="mb-5 px-1 text-sm text-text-2 md:px-0">Nothing fits all of it. These fit without “{labelOf(result.relaxed)}”.</p> : null}
                <PosterGrid cards={result.cards} edition={e} />
              </>
            ) : (
              <div className="px-1 py-4 md:px-0">
                <h2 id="ask-h" className="text-h2">
                  {shown.length ? "Nothing fits yet" : "Tell us a bit more"}
                </h2>
                <p className="mt-2 max-w-md text-[15px] text-text-2">
                  {shown.length
                    ? "We only list titles a legal service has right now, with languages it confirmed. Try fewer conditions."
                    : "Name a mood, a genre, a service, a language or how much time you have."}
                </p>
                <ButtonLink href={paths.search(e, q)} className="mt-6">
                  Search titles for “{q.slice(0, 40)}”
                </ButtonLink>
              </div>
            )}
          </section>
        ) : null}
      </div>
    </div>
  );
}
