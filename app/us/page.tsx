import type { Metadata } from "next";
import Link from "next/link";
import { HeroSearch } from "@/components/catalog/hero-search";
import { BentoTiles, FeatureCards, LastChance, LiveFeed, PairPanel, PosterPanel, RankList, SeeAll, TopTenGrid, WhyPills, type BentoTile } from "@/components/home/bento";
import { HeroCarousel, type HeroSlide } from "@/components/home/hero-carousel";
import { SegmentTabs } from "@/components/home/segment-tabs";
import { PdGrid, shortDate } from "@/components/pd/pd-card";
import { BentoHead } from "@/components/ui/bento-head";
import { ChipLink } from "@/components/ui/chip";
import { JsonLd } from "@/components/ui/json-ld";
import { PosterRow } from "@/components/ui/poster-row";
import { paths } from "@/lib/editions";
import { formatRuntime } from "@/lib/format";
import { imageUrl } from "@/lib/images";
import { getHomeData } from "@/lib/queries/home";
import { pdPaths } from "@/lib/queries/public-domain";
import { askPath } from "@/lib/queries/us-ask";
import { getUsHome, hasIndexableUsTitle } from "@/lib/queries/us";
import { robotsForPage } from "@/lib/seo/robots";
import { siteUrl } from "@/lib/site";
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

const ASK_EXAMPLES = ["Is Encanto on Disney+ in Spanish?", "Turkish series with English subtitles", "Free movies in Spanish"];

/**
 * US home on the TR v3 "cinema bento" (app/[lang]/page.tsx): carousel · trending in Spanish · last chance +
 * live changes, category tiles, Top 10, panels. US-only rows: Ask sofo, Turkish series, free with ads,
 * public-domain classics. Every block is real data; an empty block is not rendered.
 */
export default async function UsHome() {
  const e = US_EDITION;
  const r = e.routes;
  const [data, us] = await Promise.all([getHomeData(e), getUsHome()]);
  const now = new Date();
  const dub = "Spanish audio";
  const sub = "Spanish subtitles";

  const slides: HeroSlide[] = data.spotlight.map(({ card: c, runtimeMin, best }) => ({
    id: c.id,
    type: c.type,
    slug: c.slug,
    href: paths.title(e, c.type, c.slug),
    name: c.name,
    year: c.year,
    posterPath: c.posterPath,
    backdrop: imageUrl(c.backdropPath, "w1280")!,
    thumb: imageUrl(c.backdropPath, "w300")!,
    meta: [c.year ? String(c.year) : null, c.genres[0] ?? null, c.type === "movie" ? formatRuntime(runtimeMin) : "Series"].filter((m): m is string => !!m),
    score: c.score,
    dub: c.dub,
    sub: c.sub,
    free: c.hasFree,
    best,
  }));

  const tiles: BentoTile[] = [
    { href: r.movies, label: "Movies", cards: data.art.movies, tone: "bg-[#111317] text-white hover:text-white" },
    { href: r.series, label: "Series", cards: data.art.series, tone: "bg-white hover:text-text" },
    { href: usPaths.spanish, label: dub, cards: data.art.dub, tone: "bg-[#2563eb] text-white hover:text-white" },
    { href: r.subHub, label: sub, cards: data.trending.series.slice(3, 5), tone: "bg-white hover:text-text", dot: "bg-[#4b5263]" },
    { href: r.anime, label: "Anime", cards: data.art.anime, tone: "bg-[#ede9fe] hover:text-text", dot: "bg-[#7c3aed]" },
    { href: r.kids, label: "Family", cards: data.art.kids, tone: "bg-[#dcfce7] hover:text-text", dot: "bg-[#15803d]" },
    { href: r.newLeaving, label: "New & leaving", cards: data.newThisWeek.slice(0, 2), tone: "bg-orange text-[#111317] hover:text-[#111317]" },
    { href: usPaths.turkish, label: "Turkish series", cards: us.turkish.slice(0, 2), tone: "bg-white hover:text-text", dot: "bg-[#dc2626]" },
    { href: usPaths.free, label: "Free with ads", cards: us.free.slice(0, 2), tone: "bg-[#fef3c7] hover:text-text", dot: "bg-[#7c3aed]" },
    { href: usPaths.search, label: "Ask sofo", cards: data.topMovies.slice(6, 8), tone: "bg-white hover:text-text", dot: "bg-orange" },
  ].filter((t) => t.cards.length);

  const trending = (
    <SegmentTabs
      label="Trending filter"
      tone="dark"
      className="flex min-w-0 flex-col rounded-[18px] bg-[#17181c] p-3.5 md:rounded-[20px] md:p-4"
      headClassName="mb-1.5"
      head={
        <div className="mb-2 flex items-center justify-between gap-2">
          <h2 className="text-[15px] font-extrabold md:text-[17px]">Trending with Spanish audio</h2>
          <Link href={usPaths.spanish} className="text-xs text-[#9aa0ab] hover:text-white">
            All
          </Link>
        </div>
      }
      labels={["All", "Movies", "Series"]}
      panels={[data.trending.all, data.trending.movies, data.trending.series].map((cards, i) => (
        <RankList key={i} cards={cards.slice(0, 6)} edition={e} />
      ))}
    />
  );
  const hasTrending = data.trending.all.length > 0;
  const hasLeft = data.leavingList.length > 0 || data.live.length > 0;

  return (
    <div className="bento-page pb-6 md:pb-10">
      <h1 className="sr-only">Where to watch movies and series in the United States — with Spanish audio</h1>

      <div className="mx-auto flex max-w-[1376px] flex-col gap-2.5 px-2.5 pt-2.5 md:gap-4 md:px-8 md:pt-4">
        {slides.length ? (
          <section aria-label="Featured" className="theme-dark grid grid-cols-1 gap-2.5 rounded-[24px] bg-[#0d0e11] p-2.5 md:grid-cols-2 md:gap-3.5 md:rounded-bento md:p-3.5 xl:grid-cols-12">
            <div className={`min-w-0 md:col-span-2 ${hasTrending || hasLeft ? "xl:col-span-6" : "xl:col-span-12"}`}>
              <HeroCarousel slides={slides} country={e.country} dubLabel={dub} subLabel={sub} localLang="en-US" saveable={false} where="the US" />
            </div>
            {hasTrending ? <div className={`min-w-0 ${hasLeft ? "xl:col-span-3" : "md:col-span-2 xl:col-span-6"}`}>{trending}</div> : null}
            {hasLeft ? (
              <div className={`flex min-w-0 flex-col gap-2.5 md:gap-3.5 ${hasTrending ? "xl:col-span-3" : "md:col-span-2 xl:col-span-6"}`}>
                <LastChance items={data.leavingList} edition={e} now={now} />
                <LiveFeed items={data.live} edition={e} now={now} />
              </div>
            ) : null}
          </section>
        ) : null}

        {/* Ask sofo: the rule-based question box (/us/search) — ready in the US, so it sits on the first screen. */}
        <section aria-labelledby="ask" className="bento grid grid-cols-1 gap-4 p-5 md:p-[26px] lg:grid-cols-12 lg:items-center lg:gap-8">
          <div className="lg:col-span-5">
            <h2 id="ask" className="text-split text-[28px] md:text-[40px]">
              Ask <b>sofo</b>
            </h2>
            <p className="mt-1.5 max-w-[46ch] text-sm text-text-3 md:text-[15px]">Ask about a title, a service or a language — answered from the US offers we check, never guessed.</p>
          </div>
          <div className="min-w-0 lg:col-span-7">
            <HeroSearch action={usPaths.search} label="Ask sofo" placeholder="Encanto on Disney+ in Spanish?" />
            <div className="mt-3 flex flex-wrap gap-2">
              {ASK_EXAMPLES.map((q) => (
                <ChipLink key={q} href={askPath(q)}>
                  {q}
                </ChipLink>
              ))}
            </div>
          </div>
        </section>

        {tiles.length ? <BentoTiles tiles={tiles} /> : null}

        {data.topMovies.length ? (
          <section aria-labelledby="top10" className="bento py-4 md:px-[26px] md:pt-[26px] md:pb-7">
            <SegmentTabs
              label="Top 10 type"
              headClassName="flex flex-col gap-3 border-[#eceef1] px-4 md:flex-row md:items-end md:justify-between md:border-b md:px-0 md:pb-[18px]"
              head={
                <div>
                  <h2 id="top10" className="text-split text-[26px] md:text-[40px]">
                    Top 10 in <b>the US</b>
                  </h2>
                  <p className="mt-1.5 text-xs text-text-3 md:text-sm">Most popular titles on legal US services this week</p>
                </div>
              }
              labels={data.topSeries.length ? ["Movies", "Series"] : ["Movies"]}
              panels={[data.topMovies, data.topSeries].filter((l) => l.length).map((cards, i) => (
                <TopTenGrid key={i} cards={cards} edition={e} />
              ))}
            />
          </section>
        ) : null}

        <PosterPanel
          id="just-dubbed"
          badge="New audio"
          badgeTone="bg-[#2563eb]"
          title="Just got Spanish audio"
          sub="Spanish audio tracks confirmed by the service in the last two weeks"
          href={r.newLeaving}
          cards={data.justDubbed}
          edition={e}
          badgeFor={() => "new-dub"}
        />
        {us.spanish.length ? <PosterRow bento title="Watch it in" bold="Spanish" sub="Spanish audio confirmed by the service" cards={us.spanish} edition={e} href={usPaths.spanish} /> : null}
        <PosterPanel id="new-week" badge="New" badgeTone="bg-[#15803d]" title="New this week" sub="Just added to US services" href={r.newLeaving} cards={data.newThisWeek} edition={e} />

        <FeatureCards
          items={[
            { href: usPaths.spanish, title: "Spanish audio guide", text: "Movies and series with Spanish audio confirmed by the service", tone: "bg-[#2563eb] text-white hover:text-white", btn: "bg-white text-[#111317]" },
            { href: usPaths.search, title: "Ask sofo", text: "“Is Encanto on Disney+ in Spanish?” — one sentence, from checked offers", tone: "bg-white hover:text-text", btn: "bg-orange text-[#111317]" },
            { href: usPaths.free, title: "Free with ads", text: "Tubi, Pluto TV, The Roku Channel — legal and free", tone: "bg-[#111317] text-white hover:text-white", btn: "bg-orange text-[#111317]" },
            { href: r.about, title: "How we check", text: "Only legal services, re-checked every day — never guessed", tone: "bg-orange text-[#111317] hover:text-[#111317]", btn: "bg-[#111317] text-white" },
          ]}
        />

        {us.turkish.length ? (
          <PosterRow bento title="Turkish series" bold="in Spanish & English" sub="Turkish dramas on US services, with the languages each service confirms" cards={us.turkish} edition={e} href={usPaths.turkish} />
        ) : null}
        {us.free.length ? <PosterRow bento title="Free" bold="with ads" sub="Legal and free on Tubi, Pluto TV, The Roku Channel and more" cards={us.free} edition={e} href={usPaths.free} /> : null}

        {data.anime.length || data.kids.length ? (
          <div className="grid grid-cols-1 gap-2.5 md:gap-4 lg:grid-cols-2">
            <PairPanel title="Anime — sub or dub" sub="Japanese & Korean animation on legal US services" href={r.anime} cards={data.anime} edition={e} tone="dark" />
            <PairPanel title="For the family" sub="Family picks with the language shown on every poster" href={r.kids} cards={data.kids} edition={e} tone="warm" />
          </div>
        ) : null}

        {us.pd.length || us.pdNext.length ? (
          <section aria-labelledby="pd" className="bento p-5 md:p-7">
            <BentoHead
              id="pd"
              title="Public domain:"
              bold="free classics"
              sub={us.pdNext.length ? `More join on ${shortDate(us.pdNextDate)}` : "Free and legal in the United States"}
              href={pdPaths.hub}
              linkLabel="All public domain movies"
              className="mb-5"
            />
            <PdGrid cards={us.pd.length ? us.pd : us.pdNext} />
          </section>
        ) : null}

        <WhyPills
          items={[
            { k: "Only official services", v: "Legal" },
            { k: "Every offer re-checked", v: "Daily" },
            { k: "Spanish audio never guessed", v: "Verified" },
            { k: "Every US service in one search", v: "One place" },
            { k: "No sign-up needed", v: "Free" },
          ]}
        />

        <div className="grid grid-cols-1 gap-2.5 md:gap-4 lg:grid-cols-12">
          <section aria-labelledby="pd-day" className="flex flex-col gap-3.5 rounded-[24px] bg-orange p-5 text-[#111317] md:rounded-bento md:p-[30px] lg:col-span-7">
            <h2 id="pd-day" className="text-split text-[30px] md:text-[44px]">
              Free on <b>1 January.</b>
            </h2>
            <p className="max-w-[460px] text-sm md:text-[15px]">
              Every year the films of one more year enter the US public domain. sofo plays them free and legally from the Internet Archive — the day their copyright ends.
            </p>
            <Link href={pdPaths.hub} className="inline-flex h-11 w-fit items-center rounded-button bg-[#111317] px-5 text-sm font-extrabold text-white hover:text-white">
              Public Domain Day →
            </Link>
          </section>
          <section className="bento p-5 md:p-[26px] lg:col-span-5">
            <h2 className="text-[18px] leading-snug font-extrabold tracking-[-0.02em] md:text-[19px]">Where to watch in the US — with Spanish audio</h2>
            <p className="mt-2.5 text-sm leading-relaxed text-text-2">
              sofo checks Netflix, Hulu, Max, Disney+, Prime Video, Peacock, Paramount+, Tubi and other legal US services every day, and shows which movies and series you can watch
              with Spanish audio or subtitles.
            </p>
            <details className="group mt-1 text-sm leading-relaxed text-text-2">
              <summary className="list-none">
                <span className="inline-block font-extrabold text-accent-text group-open:hidden">Read more →</span>
              </summary>
              <p className="mt-1">
                A language is shown only when the service confirms it; otherwise we say “Not confirmed by the service” and never guess. Every result carries its last check date. We
                never host video and never link to pirate sites.
              </p>
            </details>
            <div className="mt-4">
              <SeeAll href={r.about} label="How sofo works" showLabel />
            </div>
          </section>
        </div>
      </div>

      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebSite",
          name: "sofo",
          url: new URL(r.home, siteUrl()).toString(),
          potentialAction: {
            "@type": "SearchAction",
            target: { "@type": "EntryPoint", urlTemplate: `${new URL(r.search, siteUrl()).toString()}?q={search_term_string}` },
            "query-input": "required name=search_term_string",
          },
        }}
      />
    </div>
  );
}
