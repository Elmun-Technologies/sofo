import type { Metadata } from "next";
import Link from "next/link";
import { HeroSearch } from "@/components/catalog/hero-search";
import { PdGrid, shortDate } from "@/components/pd/pd-card";
import { BentoHead } from "@/components/ui/bento-head";
import { buttonClass } from "@/components/ui/button";
import { PosterRow } from "@/components/ui/poster-row";
import { pdPaths } from "@/lib/queries/public-domain";
import { getUsHome, hasIndexableUsTitle } from "@/lib/queries/us";
import { robotsForPage } from "@/lib/seo/robots";
import { US_EDITION, usPaths } from "@/lib/us/edition";

// Reads the database at request time (no DB at build — ADR 0002).
export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: { absolute: "sofo — where to watch in the US, in English and Spanish" },
    description:
      "Which US streaming service has a movie or series — and does it have Spanish audio? Legal services only, languages confirmed by each service, plus public-domain classics free to watch.",
    alternates: { canonical: usPaths.home, languages: { "en-US": usPaths.home } },
    // Same rule as the sitemap: indexable once it links at least one indexable title page.
    robots: robotsForPage(await hasIndexableUsTitle()),
  };
}

/** US edition v0 home: Spanish audio, free with ads, new arrivals, public-domain classics. Empty rows are hidden. */
export default async function UsHome() {
  const home = await getUsHome();
  return (
    <div className="wrap grid grid-cols-1 gap-3 py-3 md:gap-4 md:py-5">
      <section className="theme-dark rounded-[24px] bg-[#0d0e11] p-6 text-white md:rounded-bento md:p-10">
        <h1 className="text-split max-w-[18ch] text-[36px] md:text-[64px]">
          Where to watch in the US — <b>in Spanish too</b>
        </h1>
        <p className="mt-4 max-w-[60ch] text-[15px] leading-relaxed text-[#c9ccd3] md:text-[17px]">
          The legal way to watch a movie or series in the United States, and whether it comes with Spanish audio or subtitles — as each streaming service confirms it. No
          piracy, no guesses.
        </p>
        <HeroSearch action={usPaths.search} label="Ask sofo" placeholder="Encanto on Disney+ in Spanish?" className="mt-6 max-w-[620px]" />
        <div className="mt-4 flex flex-wrap gap-2.5">
          <Link href={usPaths.spanish} className={buttonClass("accent", "lg")}>
            Spanish audio
          </Link>
          <Link href={usPaths.free} className={buttonClass("glass", "lg")}>
            Watch free
          </Link>
        </div>
      </section>

      {home.spanish.length ? <PosterRow bento title="Watch it in" bold="Spanish" sub="Spanish audio confirmed by the service" cards={home.spanish} edition={US_EDITION} href={usPaths.spanish} /> : null}
      {home.turkish.length ? <PosterRow bento title="Turkish series" bold="in Spanish & English" sub="Turkish dramas on US services, with the languages each service confirms" cards={home.turkish} edition={US_EDITION} href={usPaths.turkish} /> : null}
      {home.free.length ? <PosterRow bento title="Free" bold="with ads" sub="Legal and free on Tubi, Pluto TV, The Roku Channel and more" cards={home.free} edition={US_EDITION} href={usPaths.free} /> : null}
      {home.fresh.length ? <PosterRow bento title="New on" bold="US streaming" sub="Added in the last two weeks" cards={home.fresh} edition={US_EDITION} /> : null}

      {home.pd.length || home.pdNext.length ? (
        <section aria-labelledby="pd" className="bento p-5 md:p-7">
          <BentoHead
            id="pd"
            title="Public domain:"
            bold="free classics"
            sub={home.pdNext.length ? `More join on ${shortDate(home.pdNextDate)}` : "Free and legal in the United States"}
            href={pdPaths.hub}
            linkLabel="All public domain movies"
            className="mb-5"
          />
          <PdGrid cards={home.pd.length ? home.pd : home.pdNext} />
        </section>
      ) : null}
    </div>
  );
}
