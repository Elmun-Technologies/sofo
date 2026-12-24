import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  BentoTiles,
  CollectionsPanel,
  ComingPanel,
  FeatureCards,
  LastChance,
  LiveFeed,
  PairPanel,
  PlatformCards,
  PosterPanel,
  RankList,
  SeeAll,
  TopTenGrid,
  TrailerPanel,
  WhyPills,
  type BentoTile,
} from "@/components/home/bento";
import { AskPanel } from "@/components/home/ask-panel";
import { HeroCarousel, type HeroSlide } from "@/components/home/hero-carousel";
import { MyServices } from "@/components/home/my-services";
import { SegmentTabs } from "@/components/home/segment-tabs";
import { SubscribeForm } from "@/components/retention/subscribe-form";
import { JsonLd } from "@/components/ui/json-ld";
import { getServices } from "@/lib/catalog";
import { getEdition, paths } from "@/lib/editions";
import { formatPrice, formatRuntime } from "@/lib/format";
import { imageUrl } from "@/lib/images";
import { dubTerm, langName, subTerm } from "@/lib/lang";
import { getHomeData, getServiceShelves } from "@/lib/queries/home";
import { buildAlternates } from "@/lib/seo/hreflang";
import { homeCopy } from "@/lib/seo/edition-copy";
import { SITE_NAME, siteUrl } from "@/lib/site";

export const revalidate = 3600;

export async function generateMetadata({ params }: PageProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  const edition = getEdition(lang);
  if (!edition) notFound();
  const home = edition.routes.home;
  return {
    title: { absolute: homeCopy(edition, SITE_NAME).title },
    description: homeCopy(edition, SITE_NAME).description,
    alternates: buildAlternates(home, { [edition.hreflang]: home }),
  };
}

export default async function EditionHome({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;
  const edition = getEdition(lang);
  if (!edition) notFound();
  const [data, services] = await Promise.all([getHomeData(edition), getServices(edition)]);
  const shelves = await getServiceShelves(
    edition,
    services.map((s) => s.slug),
  );
  const r = edition.routes;
  const now = new Date();
  const cap = (t: string) => t.replace(/^./, (c) => c.toLocaleUpperCase(edition.hreflang));
  const dub = dubTerm(edition.contentLang);
  const sub = subTerm(edition.contentLang);
  const L = edition.hreflang;
  const intro = homeCopy(edition, SITE_NAME);

  const slides: HeroSlide[] = data.spotlight.map(({ card: c, runtimeMin, best }) => ({
    id: c.id,
    type: c.type,
    slug: c.slug,
    href: paths.title(edition, c.type, c.slug),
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
    { href: r.dubHub, label: cap(dub), cards: data.art.dub, tone: "bg-[#2563eb] text-white hover:text-white", lang: L },
    { href: r.subHub, label: cap(sub), cards: data.trending.series.slice(3, 5), tone: "bg-white hover:text-text", lang: L, dot: "bg-[#4b5263]" },
    { href: r.anime, label: "Anime", cards: data.art.anime, tone: "bg-[#ede9fe] hover:text-text", dot: "bg-[#7c3aed]" },
    { href: r.kids, label: "Kids", cards: data.art.kids, tone: "bg-[#dcfce7] hover:text-text", dot: "bg-[#15803d]" },
    { href: r.newLeaving, label: "New & leaving", cards: data.newThisWeek.slice(0, 2), tone: "bg-orange text-[#111317] hover:text-[#111317]" },
    { href: r.releases, label: "Coming to digital", cards: data.coming.slice(0, 2).map((c) => c.card), tone: "bg-white hover:text-text" },
    { href: r.trailers, label: "Trailers", cards: data.topSeries.slice(5, 7), tone: "bg-[#fef3c7] hover:text-text", dot: "bg-[#b45309]" },
    { href: r.collections, label: "Collections", cards: data.topMovies.slice(6, 8), tone: "bg-white hover:text-text" },
  ];

  const trending = (
    <SegmentTabs
      label="Trending filter"
      tone="dark"
      className="flex min-w-0 flex-col rounded-[18px] bg-[#17181c] p-3.5 md:rounded-[20px] md:p-4"
      headClassName="mb-1.5"
      head={
        <div className="mb-2 flex items-center justify-between gap-2">
          <h2 className="text-[15px] font-extrabold md:text-[17px]">
            Trending with <span lang={L}>{dub}</span>
          </h2>
          <Link href={r.dubHub} className="text-xs text-[#9aa0ab] hover:text-white">
            All
          </Link>
        </div>
      }
      labels={["All", "Movies", "Series"]}
      panels={[data.trending.all, data.trending.movies, data.trending.series].map((cards, i) => (
        <RankList key={i} cards={cards.slice(0, 6)} edition={edition} />
      ))}
    />
  );

  const priceOf = (s: (typeof services)[number]) => (s.priceFrom ? `${formatPrice(s.priceFrom, s.currency)}/mo` : null);
  const platforms = services.map((s) => ({
    slug: s.slug,
    name: s.name,
    logoPath: s.logoPath,
    price: priceOf(s),
    offer: s.hasAdsTier ? "Ads tier" : "Subscription",
    cards: shelves[s.slug] ?? [],
  }));

  const hasLeft = data.leavingList.length > 0 || data.live.length > 0;

  return (
    <div className="bento-page pb-6 md:pb-10">
      <h1 className="sr-only">
        Where to watch movies and series in {edition.countryName} — with <span lang={L}>{dub}</span>
      </h1>

      <div className="mx-auto flex max-w-[1376px] flex-col gap-2.5 px-2.5 pt-2.5 md:gap-4 md:px-8 md:pt-4">
        {/* Above the fold: cinema bento — carousel · trending · last chance + live changes */}
        {slides.length ? (
          <section aria-label="Featured" className="theme-dark grid grid-cols-1 gap-2.5 rounded-[24px] bg-[#0d0e11] p-2.5 md:grid-cols-2 md:gap-3.5 md:rounded-bento md:p-3.5 xl:grid-cols-12">
            <div className="min-w-0 md:col-span-2 xl:col-span-6">
              <HeroCarousel slides={slides} country={edition.country} dubLabel={dub} subLabel={sub} localLang={L} />
            </div>
            <div className={`min-w-0 ${hasLeft ? "xl:col-span-3" : "md:col-span-2 xl:col-span-6"}`}>{trending}</div>
            {hasLeft ? (
              <div className="flex min-w-0 flex-col gap-2.5 md:gap-3.5 xl:col-span-3">
                <LastChance items={data.leavingList} edition={edition} now={now} />
                <LiveFeed items={data.live} edition={edition} now={now} />
              </div>
            ) : null}
          </section>
        ) : null}

        <BentoTiles tiles={tiles} />

        {/* Top 10 */}
        {data.topMovies.length ? (
          <section aria-labelledby="top10" className="bento py-4 md:px-[26px] md:pt-[26px] md:pb-7">
            <SegmentTabs
              label="Top 10 type"
              headClassName="flex flex-col gap-3 border-[#eceef1] px-4 md:flex-row md:items-end md:justify-between md:border-b md:px-0 md:pb-[18px]"
              head={
                <div>
                  <h2 id="top10" className="text-split text-[26px] md:text-[40px]">
                    Top 10 in <b>{edition.countryName}</b>
                  </h2>
                  <p className="mt-1.5 text-xs text-text-3 md:text-sm">Most popular titles on legal services here this week</p>
                </div>
              }
              labels={data.topSeries.length ? ["Movies", "Series"] : ["Movies"]}
              panels={[data.topMovies, data.topSeries].filter((l) => l.length).map((cards, i) => (
                <TopTenGrid key={i} cards={cards} edition={edition} />
              ))}
            />
          </section>
        ) : null}

        {/* Platforms */}
        {platforms.length ? (
          <section aria-labelledby="platforms" className="grid grid-cols-1 gap-2.5 rounded-[24px] bg-[#111317] py-4 text-white md:gap-4 md:rounded-none md:bg-transparent md:py-0 md:text-text lg:grid-cols-12">
            <div className="flex items-center justify-between gap-3 px-4 md:rounded-bento md:bg-[#111317] md:p-[26px] md:text-white lg:col-span-3 lg:flex-col lg:items-start lg:justify-between">
              <span aria-hidden="true" className="tnum hidden text-[64px] leading-[0.8] font-light tracking-[-0.06em] text-[#6b7180] lg:block">
                02
              </span>
              <div>
                <h2 id="platforms" className="text-split text-[22px] md:text-[30px]">
                  Platforms in <b>{edition.countryName}</b>
                </h2>
                <p className="mt-2 hidden text-sm leading-relaxed text-[#b9bdc7] md:block">Prices, offers and what each service carries — checked every day.</p>
                <Link href={paths.service(edition, platforms[0]!.slug)} className="mt-3.5 hidden h-[42px] items-center gap-2 rounded-[12px] bg-white px-4 text-sm font-extrabold text-[#111317] hover:text-[#111317] lg:inline-flex">
                  Compare platforms
                  <span aria-hidden="true">→</span>
                </Link>
              </div>
            </div>
            <div className="min-w-0 lg:col-span-9">
              <PlatformCards items={platforms} edition={edition} />
            </div>
          </section>
        ) : null}

        <PosterPanel
          id="just-dubbed"
          badge="New dub"
          badgeTone="bg-[#2563eb]"
          title={`Just dubbed into ${langName(edition.contentLang)}`}
          sub="Dub tracks confirmed by the service in the last two weeks"
          href={r.newLeaving}
          cards={data.justDubbed}
          edition={edition}
          badgeFor={() => "new-dub"}
        />
        <PosterPanel
          id="new-week"
          badge="New"
          badgeTone="bg-[#15803d]"
          title="New this week"
          sub={`Just added to services in ${edition.countryName}`}
          href={r.newLeaving}
          cards={data.newThisWeek}
          edition={edition}
        />

        <FeatureCards
          items={[
            { href: r.dubHub, title: `${cap(dub)} guide`, text: `Movies and series with a ${langName(edition.contentLang)} dub confirmed by the service`, tone: "bg-[#2563eb] text-white hover:text-white", btn: "bg-white text-[#111317]", lang: L },
            { href: `${r.myList}#alerts`, title: "Telegram alerts", text: "A message when a title gets a dub or is about to leave", tone: "bg-white hover:text-text", btn: "bg-orange text-[#111317]" },
            { href: r.releases, title: "Coming to digital", text: "Cinema releases and when they reach a service", tone: "bg-[#111317] text-white hover:text-white", btn: "bg-orange text-[#111317]" },
            { href: r.about, title: "How we check", text: "Only legal services, re-checked every day — never guessed", tone: "bg-orange text-[#111317] hover:text-[#111317]", btn: "bg-[#111317] text-white" },
          ]}
        />

        <TrailerPanel
          href={r.trailers}
          localLangName={langName(edition.contentLang)}
          items={data.trailers.map((v) => ({
            id: v.id,
            name: v.name,
            titleName: v.titleName,
            href: `${paths.title(edition, v.titleType, v.slug)}#trailers`,
            backdrop: imageUrl(v.backdropPath, "w780"),
            poster: imageUrl(v.posterPath, "w342"),
            lang: v.lang,
            isLocal: v.lang === edition.contentLang,
          }))}
        />

        {data.anime.length || data.kids.length ? (
          <div className="grid grid-cols-1 gap-2.5 md:gap-4 lg:grid-cols-2">
            <PairPanel title="Anime — sub or dub" sub="Japanese & Korean animation on legal services" href={r.anime} cards={data.anime} edition={edition} tone="dark" />
            <PairPanel title={`For kids — in ${langName(edition.contentLang)}`} sub="Family picks with the language shown on every poster" href={r.kids} cards={data.kids} edition={edition} tone="warm" />
          </div>
        ) : null}

        <MyServices services={services} href={r.movies} />

        {data.coming.length || data.lists.length ? (
          <div className="grid grid-cols-1 gap-2.5 md:gap-4 lg:grid-cols-12">
            <ComingPanel
              href={r.releases}
              items={data.coming.map((t) => ({
                id: t.card.id,
                name: t.card.name,
                href: paths.title(edition, t.card.type, t.card.slug),
                posterPath: t.card.posterPath,
                date: t.next.date!,
                estimate: t.next.isEstimate,
                dub: t.next.stage === "dub",
                note:
                  t.next.stage === "dub"
                    ? `${cap(dub)}${t.next.service ? ` on ${t.next.service}` : ""}`
                    : t.next.stage === "theatrical"
                      ? "In cinemas"
                      : t.next.stage === "digital"
                        ? "Digital rent / buy"
                        : `Streaming${t.next.service ? ` on ${t.next.service}` : ""}`,
              }))}
            />
            <CollectionsPanel
              edition={edition}
              wide={!data.coming.length}
              items={data.lists.map((l) => ({ id: l.id, slug: l.slug, name: l.name, posterPath: l.items[0]?.title.posterPath ?? null, backdropPath: l.items[0]?.title.backdropPath ?? null }))}
            />
          </div>
        ) : null}

        <AskPanel edition={edition} />

        <WhyPills
          items={[
            { k: "Only official services", v: "Legal" },
            { k: "Every offer re-checked", v: "Daily" },
            { k: "Dub & subtitles never guessed", v: "Verified" },
            { k: "Every platform in one search", v: "One place" },
            { k: "No sign-up needed", v: "Free" },
          ]}
        />

        {/* Alerts + SEO copy */}
        <div className="grid grid-cols-1 gap-2.5 md:gap-4 lg:grid-cols-12">
          <section aria-labelledby="alerts-h" className="flex flex-col gap-3.5 rounded-[24px] bg-orange p-5 text-[#111317] md:rounded-bento md:p-[30px] lg:col-span-7">
            <h2 id="alerts-h" className="text-split text-[30px] md:text-[44px]">
              Never miss <b>a dub.</b>
            </h2>
            <p className="max-w-[460px] text-sm md:text-[15px]">
              A weekly list of new {langName(edition.contentLang)} dubs and what&apos;s leaving your services. Email or Telegram — no password, unsubscribe anytime.
            </p>
            <div className="max-w-[560px] [&_.field]:border-transparent [&_.field]:bg-white [&_p]:text-[#111317]">
              <SubscribeForm variant="inline" />
            </div>
          </section>
          <section lang={L} className="bento p-5 md:p-[26px] lg:col-span-5">
            <h2 className="text-[18px] leading-snug font-extrabold tracking-[-0.02em] md:text-[19px]">{intro.introHeading}</h2>
            <p className="mt-2.5 text-sm leading-relaxed text-text-2">{intro.introText}</p>
            <details className="group mt-1 text-sm leading-relaxed text-text-2">
              <summary className="list-none">
                <span lang="en" className="inline-block font-extrabold text-accent-text group-open:hidden">
                  Read more →
                </span>
              </summary>
              {intro.introMore ? (
                <p className="mt-1">{intro.introMore}</p>
              ) : edition.contentLang === "tr" ? (
                <p className="mt-1">
                  Dil bilgisi yalnızca platform onayladığında gösterilir; doğrulanmamışsa “Not confirmed by the service” yazarız ve asla tahmin etmeyiz. Her sonuçta son kontrol zamanı
                  yer alır. Video barındırmayız; izleme her zaman resmi platformda gerçekleşir. Korsan sitelere bağlantı vermeyiz.
                </p>
              ) : (
                <p className="mt-1">
                  We show a language only when the service confirms it; otherwise we say “Not confirmed by the service” and never guess. Every result shows when it was last
                  checked. We never host video: you always watch on the official service, and we never link to pirate sites.
                </p>
              )}
            </details>
            <div className="mt-4">
              <SeeAll href={r.about} label="How zuu works" showLabel />
            </div>
          </section>
        </div>
      </div>

      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebSite",
          name: "zuu",
          url: new URL(r.home, siteUrl()).toString(),
          publisher: { "@type": "Organization", name: "zuu", url: siteUrl().toString(), logo: new URL("/icon-512.png", siteUrl()).toString() },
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
