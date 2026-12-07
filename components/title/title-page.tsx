import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { SubscribeForm } from "@/components/retention/subscribe-form";
import { WatchlistButton } from "@/components/watchlist-button";
import { ArrowUpRightIcon, CaptionsIcon, PlayIcon, StarIcon, VolumeIcon } from "@/components/icons";
import { OutboundLink } from "@/components/outbound-link";
import { Pill } from "@/components/ui/badges";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { buttonClass } from "@/components/ui/button";
import { CheckedAt } from "@/components/ui/checked-at";
import { JsonLd } from "@/components/ui/json-ld";
import { PosterImage } from "@/components/ui/poster-image";
import { PosterRow } from "@/components/ui/poster-row";
import { BentoHead } from "@/components/ui/bento-head";
import { TrailerPlayer } from "@/components/value/trailer-player";
import { getEdition, paths, type Edition } from "@/lib/editions";
import { formatRuntime } from "@/lib/format";
import { imageUrl } from "@/lib/images";
import { dubTerm, langName, subTerm } from "@/lib/lang";
import { getSimilar, getTitlePage, type TitlePageData } from "@/lib/queries/title";
import { buildAlternates } from "@/lib/seo/hreflang";
import { robotsForPage } from "@/lib/seo/robots";
import { hreflangPaths, titleEditionLinks } from "@/lib/seo/title-alternates";
import { siteUrl } from "@/lib/site";
import { Cast } from "./cast";
import { buildFaq, Faq } from "./faq";
import { History } from "./history";
import { TitleTabs } from "./title-tabs";
import { LangMatrix } from "./lang-matrix";
import { OfferRow } from "./offer-row";
import { Seasons } from "./seasons";
import { ShareButton } from "./share-button";
import { ShortAnswerBlock, ShortAnswerFacts } from "./short-answer";
import { StickyCta } from "./sticky-cta";
import { WhereToWatchTabs } from "./where-to-watch";

type Params = { lang: string; slug: string };

async function load(params: Promise<Params>, type: "movie" | "tv") {
  const { lang, slug } = await params;
  const edition = getEdition(lang);
  if (!edition) notFound();
  const data = await getTitlePage(edition, type, slug);
  if (!data) notFound();
  return { edition, data };
}

export async function titleMetadata(params: Promise<Params>, type: "movie" | "tv"): Promise<Metadata> {
  const { edition, data } = await load(params, type);
  const { local, title, offers } = data;
  const path = paths.title(edition, type, local.slug);
  const lang = edition.contentLang;
  const dub = [...new Set(offers.filter((o) => o.audio[lang] === "confirmed_yes").map((o) => o.service.name))];
  const services = [...new Set(offers.map((o) => o.service.name))];
  // Title/description in the edition language: they target local queries ("… hangi platformda").
  const description = services.length
    ? `${local.name}${title.year ? ` (${title.year})` : ""} ${edition.countryName}'de ${services.join(", ")} üzerinde. ${dub.length ? `Türkçe dublaj: ${dub.join(", ")}.` : "Türkçe dublaj henüz doğrulanmadı."} Fiyatlar, altyazı ve tarihçe.`
    : `${local.name} şu an ${edition.countryName}'de yasal olarak yayında değil. Geldiğinde haber verelim.`;
  return {
    title: `${local.name}${title.year ? ` (${title.year})` : ""} nerede izlenir? ${dub.length ? "Türkçe dublaj" : "Platformlar"}`,
    description,
    // Same title on other editions (e.g. the US page) when that page is indexable.
    alternates: buildAlternates(path, hreflangPaths({ edition, path }, await titleEditionLinks(title.id))),
    robots: robotsForPage(data.gate.index),
    openGraph: {
      title: local.name,
      description,
      type: type === "movie" ? "video.movie" : "video.tv_show",
      url: path,
      images: [{ url: `/og/${edition.code}/${type}/${local.slug}` }],
    },
    // The layout default is "summary"; with a large per-title card, upgrade to the large variant.
    twitter: { card: "summary_large_image" },
  };
}

export async function TitlePage({ params, type }: { params: Promise<Params>; type: "movie" | "tv" }) {
  const { edition, data } = await load(params, type);
  const { title, local, en, offers } = data;
  const lang = edition.contentLang;
  const similar = await getSimilar(edition, { id: title.id, genres: title.genres, type: title.type, isKids: title.isKids });
  const routes = edition.routes;
  const listRoute = type === "movie" ? routes.movies : routes.series;
  const hasDub = offers.some((o) => o.audio[lang] === "confirmed_yes");
  const hasSub = offers.some((o) => o.subtitle[lang] === "confirmed_yes");
  const audioLangs = new Set(offers.flatMap((o) => Object.entries(o.audio).filter(([, s]) => s === "confirmed_yes").map(([l]) => l)));
  const uhd = offers.some((o) => o.quality === "uhd");
  const backdrop = imageUrl(title.backdropPath, "w1280");
  const saved = { id: title.id, type: title.type, slug: local.slug, name: local.name, posterPath: title.posterPath, year: title.year };
  const seasonsCount = title.seasons.length;
  // Last aired season year from TMDB air dates — never derived from the season count.
  const lastYear = Math.max(0, ...title.seasons.map((s) => (s.airDate ? s.airDate.getUTCFullYear() : 0)));
  const yearSpan = title.year ? (type === "tv" && lastYear > title.year ? `${title.year}–${lastYear}` : String(title.year)) : null;
  const meta = [
    type === "movie" ? "Movie" : "Series",
    yearSpan,
    type === "movie" ? formatRuntime(title.runtimeMin) : seasonsCount ? `${seasonsCount} season${seasonsCount > 1 ? "s" : ""}` : null,
    title.genres.join(", ") || null,
  ].filter(Boolean);

  const stream = offers.filter((o) => o.type === "subscription" || o.type === "free" || o.type === "ads");
  const rent = offers.filter((o) => o.type === "rent");
  const buy = offers.filter((o) => o.type === "buy");
  const primary = data.shortAnswer.kind !== "none" ? data.shortAnswer.offer : null;
  const isPrimary = (o: (typeof offers)[number]) => !!primary && o.service.slug === primary.serviceSlug && o.type === primary.type;
  const list = (xs: typeof offers) =>
    xs.length ? (
      <ul className="flex flex-col gap-2">
        {xs.map((o) => (
          <OfferRow key={o.id} offer={o} lang={lang} titleName={local.name} country={edition.country} primary={isPrimary(o)} />
        ))}
      </ul>
    ) : null;
  const faq = buildFaq(data, edition);
  const now = new Date();
  const hasHistory = data.events.length > 0 || title.releases.some((r) => r.stage === "theatrical" && r.date && r.date <= now);
  const directors = title.credits.filter((c) => c.job === "Director" || c.job === "Creator");

  const facts: [string, React.ReactNode][] = [
    ["Original title", title.originalTitle],
    ...(en && en.name !== local.name && en.name !== title.originalTitle ? ([["International title", en.name]] as [string, React.ReactNode][]) : []),
    ...(directors.length ? ([[type === "movie" ? "Director" : "Created by", directors.map((c) => c.person.name).join(", ")]] as [string, React.ReactNode][]) : []),
    ["Type", type === "movie" ? "Movie" : "Series"],
    ...(title.year ? ([["Year", String(title.year)]] as [string, React.ReactNode][]) : []),
    ...(type === "movie" && title.runtimeMin ? ([["Runtime", formatRuntime(title.runtimeMin)]] as [string, React.ReactNode][]) : []),
    ...(title.ageRating ? ([["Age rating", title.ageRating]] as [string, React.ReactNode][]) : []),
    ...(type === "tv" && seasonsCount ? ([["Seasons", String(seasonsCount)]] as [string, React.ReactNode][]) : []),
    ...(title.genres.length ? ([["Genres", title.genres.join(", ")]] as [string, React.ReactNode][]) : []),
    ["Original language", langName(title.originalLang)],
  ];

  const ctaLabel = primary ? `${primary.type === "rent" ? "Rent" : primary.type === "buy" ? "Buy" : "Watch"} on ${primary.serviceName}` : null;
  const outbound = (className: string, size = "size-[18px]") =>
    primary ? (
      <OutboundLink
        href={primary.url}
        service={primary.serviceSlug}
        title={local.name}
        country={edition.country}
        lang={data.shortAnswer.kind === "yes_audio" ? lang : undefined}
        offerType={primary.type}
        className={className}
      >
        {ctaLabel}
        <ArrowUpRightIcon className={size} />
      </OutboundLink>
    ) : null;

  const hasCast = title.credits.length > 0;

  return (
    <article className="bento-page pb-6 max-md:pb-24 md:pb-10">
      <div className="mx-auto flex max-w-[1376px] flex-col gap-2.5 px-2.5 md:gap-4 md:px-8">
        <Breadcrumbs
          className="px-1.5 pt-3 md:px-0 md:pt-4"
          items={[
            { name: "Home", href: routes.home },
            { name: type === "movie" ? "Movies" : "Series", href: listRoute },
            { name: local.name },
          ]}
        />

        {/* Hero: black cinema island — poster · title + short answer · where to watch */}
        <section aria-labelledby="title-h1" className="theme-dark relative isolate overflow-hidden rounded-[24px] bg-cinema island md:rounded-bento">
          {backdrop ? (
            <div aria-hidden="true" className="absolute inset-x-0 top-0 -z-10 h-[360px] overflow-hidden md:h-[540px]">
              <Image src={backdrop} alt="" fill priority sizes="(max-width: 1376px) 100vw, 1376px" className="kenburns object-cover object-[60%_25%] opacity-55" />
              <div className="absolute inset-0 bg-[linear-gradient(90deg,#0d0e11_18%,rgb(13_14_17/0.7)_55%,rgb(13_14_17/0.2))] max-lg:bg-[linear-gradient(180deg,rgb(13_14_17/0.3),#0d0e11_92%)]" />
              <div className="absolute inset-0 bg-[linear-gradient(180deg,transparent_55%,#0d0e11)]" />
            </div>
          ) : (
            <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[radial-gradient(60%_80%_at_20%_0%,rgb(255_90_31/0.14),transparent_70%)]" />
          )}

          <div className="grid grid-cols-[minmax(0,1fr)] gap-5 p-3.5 sm:p-5 md:p-7 lg:grid-cols-12 lg:gap-7">
            <div className="flex min-w-0 gap-4 md:gap-7 lg:col-span-8">
              <div className="w-[108px] shrink-0 sm:w-[170px] xl:w-[236px]">
                <PosterImage path={title.posterPath} alt={`${local.name} poster`} priority sizes="(max-width: 640px) 108px, 236px" className="!rounded-[14px] shadow-[0_20px_50px_rgb(0_0_0/0.5)] md:!rounded-[20px]" />
                <div className="mt-3 hidden gap-2 sm:grid">
                  {title.videos[0] ? (
                    <a href="#trailers" className="inline-flex h-[42px] items-center justify-center gap-2 rounded-[12px] bg-white/10 text-[13px] font-extrabold text-white ring-1 ring-white/20 ring-inset hover:bg-white/15 hover:text-white">
                      <PlayIcon className="size-3.5" />
                      Trailer
                    </a>
                  ) : null}
                  <ShareButton edition={edition.code} type={type} slug={local.slug} name={local.name} />
                </div>
              </div>
              <div className="flex min-w-0 flex-1 flex-col gap-3 md:gap-3.5 md:pt-2">
                <div className="flex flex-wrap gap-1.5">
                  {hasDub ? (
                    <Pill tone="dub">
                      <VolumeIcon className="size-3.5" />
                      <span lang={edition.hreflang}>{dubTerm(lang)}</span>
                    </Pill>
                  ) : null}
                  {hasSub ? (
                    <Pill>
                      <CaptionsIcon className="size-3.5" />
                      <span lang={edition.hreflang} className="text-text">{subTerm(lang)}</span>
                    </Pill>
                  ) : null}
                  {uhd ? <Pill>4K</Pill> : null}
                  {audioLangs.size > 1 ? <Pill>+{audioLangs.size - (hasDub ? 1 : 0)} audio languages</Pill> : null}
                  {!hasDub && offers.length ? <Pill tone="leaving">{langName(lang)} dub not confirmed</Pill> : null}
                </div>
                <div>
                  <h1 id="title-h1" className="text-[28px] leading-[0.98] font-extrabold tracking-[-0.045em] sm:text-[40px] xl:text-[58px]">
                    {local.name}
                  </h1>
                  <p className="mt-1.5 text-sm text-[#9aa0ab] md:mt-2 md:text-[15px]">
                    {title.originalTitle !== local.name ? `${title.originalTitle} · ` : ""}
                    {type === "movie" ? "Movie" : "Series"}
                  </p>
                </div>
                <p className="tnum flex flex-wrap items-center gap-x-3.5 gap-y-1.5 text-[13px] text-[#c7cad1] md:text-sm">
                  {title.tmdbScore ? (
                    <span className="inline-flex items-center gap-1 font-extrabold text-white" title="TMDB score">
                      <StarIcon className="size-3.5 text-[#fbbf24]" />
                      {Number(title.tmdbScore).toFixed(1)}
                      <span className="font-semibold text-[#9aa0ab]">TMDB</span>
                    </span>
                  ) : null}
                  {meta.slice(1).map((m, i) => (
                    <span key={i}>{m}</span>
                  ))}
                  {title.ageRating ? (
                    <span title="Age rating" className="inline-flex h-[22px] items-center rounded-[6px] px-1.5 text-[12px] font-bold text-white ring-1 ring-white/40 ring-inset">
                      {title.ageRating}
                    </span>
                  ) : null}
                </p>
                <div className="mt-1 hidden rounded-[18px] bg-white/[0.07] p-4 ring-1 ring-white/10 ring-inset sm:block md:p-5">
                  <ShortAnswerBlock data={data} edition={edition} />
                </div>
                <div className="hidden sm:block">
                  <WatchlistButton title={saved} variant="secondary" />
                </div>
              </div>
            </div>

            <div className="rounded-[18px] bg-white/[0.07] p-4 ring-1 ring-white/10 ring-inset sm:hidden">
              <ShortAnswerBlock data={data} edition={edition} idPrefix="answer" />
              <div className="mt-4 grid grid-cols-2 gap-2">
                <WatchlistButton title={saved} variant="secondary" />
                <ShareButton edition={edition.code} type={type} slug={local.slug} name={local.name} />
              </div>
            </div>

            <div className="min-w-0 lg:col-span-4 lg:pt-2">
              <WhereToWatchTabs
                heading="Where to watch"
                where={`in ${edition.countryName}`}
                tabs={[
                  { key: "stream", label: "Stream", count: stream.length, content: list(stream) ?? <NoOption /> },
                  { key: "rent", label: "Rent", count: rent.length, content: list(rent) },
                  { key: "buy", label: "Buy", count: buy.length, content: list(buy) },
                ]}
                footer={
                  <p className="text-xs leading-relaxed text-[#9aa0ab]">
                    {data.checkedAt ? (
                      <>
                        <CheckedAt at={data.checkedAt} /> · prices are set by the service.{" "}
                      </>
                    ) : (
                      <>No legal option found in {edition.countryName} yet. </>
                    )}
                    Links open the official service — we never host video.
                  </p>
                }
              />
            </div>
          </div>

          <div className="px-3.5 pb-3.5 sm:px-5 sm:pb-5 md:px-7 md:pb-7">
            <ShortAnswerFacts data={data} edition={edition} />
          </div>
        </section>

        <TitleTabs
          action={outbound("inline-flex h-10 items-center gap-1.5 rounded-[12px] bg-orange px-4 text-[13px] font-extrabold text-[#111317] hover:bg-[#ff7a47] hover:text-[#111317]", "size-4")}
          tabs={[
            ...(offers.length ? [{ id: "langs", label: "Audio & subtitles" }] : []),
            ...(type === "tv" && title.seasons.length ? [{ id: "seasons", label: "Seasons" }] : []),
            ...(hasHistory ? [{ id: "history", label: "History" }] : []),
            { id: "story", label: type === "movie" ? "About the film" : "About the series" },
            ...(title.videos.length ? [{ id: "trailers", label: "Trailers" }] : []),
            ...(hasCast ? [{ id: "cast", label: "Cast & crew" }] : []),
            { id: "faq", label: "Questions" },
          ]}
        />

        <div className="grid grid-cols-1 gap-2.5 md:gap-4 lg:grid-cols-12">
          {offers.length ? (
            <section aria-labelledby="langs" className="bento min-w-0 px-4 py-5 md:p-7 lg:col-span-7">
              <BentoHead id="langs" title="Audio &" bold="subtitles" sub="Only what the service confirms — we never guess." className="mb-4 md:mb-5" />
              <LangMatrix offers={offers} editionLang={lang} originalLang={title.originalLang} />
            </section>
          ) : null}
          <section id="alerts" aria-labelledby="follow" className={`bento flex min-w-0 scroll-mt-44 flex-col gap-4 px-4 py-5 md:p-7 ${offers.length ? "lg:col-span-5" : "lg:col-span-12"}`}>
            <BentoHead id="follow" title="Follow" bold={local.name} sub={`${hasDub ? "We'll tell you if it leaves or gets cheaper." : `We'll tell you when ${langName(lang)} dub arrives.`} Email or Telegram.`} />
            <SubscribeForm titleId={title.id} kinds={hasDub ? ["leaving", "price_drop"] : ["dub_available", "leaving"]} variant="compact" />
            <div className="mt-auto rounded-[18px] bg-surface p-4 text-sm text-text-2">
              <p className="font-bold text-text">In other countries</p>
              <p className="mt-1">
                sofo checks the {edition.countryName} catalogue today. More editions are on the way — availability depends on the country you watch from.
              </p>
            </div>
          </section>
        </div>

        {type === "tv" && title.seasons.length ? (
          <section aria-labelledby="seasons" className="bento px-4 py-5 md:p-7">
            <BentoHead
              id="seasons"
              title="Seasons &"
              bold="episodes"
              sub={title.seasons.some((s) => s.offers.length > 0) ? `${dubTerm(lang)} status per season — it can differ.` : "Language info above covers the whole series."}
              className="mb-4 md:mb-5"
            />
            <Seasons data={data} edition={edition} />
          </section>
        ) : null}

        {hasHistory ? <History data={data} editionLang={lang} countryName={edition.countryName} /> : null}

        <div className="grid grid-cols-1 gap-2.5 md:gap-4 lg:grid-cols-12">
          <section aria-labelledby="story" className={`bento min-w-0 px-4 py-5 md:p-7 ${hasCast ? "lg:col-span-7" : "lg:col-span-12"}`}>
            <BentoHead id="story" title="About" bold={type === "movie" ? "the film" : "the series"} />
            {local.overview ? (
              <p lang={edition.hreflang} className="mt-3.5 max-w-3xl text-[15px] leading-relaxed text-text-2 md:text-base">
                {local.overview}
              </p>
            ) : null}
            <dl className="mt-5 grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-3">
              {facts.map(([k, v]) => (
                <div key={k} className="min-w-0">
                  <dt className="text-xs font-bold text-text-3">{k}</dt>
                  <dd className="mt-0.5 text-[15px] font-bold break-words">{v}</dd>
                </div>
              ))}
            </dl>
          </section>
          {hasCast ? (
            <section aria-labelledby="cast" className="bento min-w-0 px-4 py-5 md:p-7 lg:col-span-5">
              <BentoHead id="cast" title="Cast &" bold="crew" className="mb-4" />
              <Cast data={data} edition={edition} />
            </section>
          ) : null}
        </div>

        {title.videos.length ? (
          <section id="trailers" aria-labelledby="trailers-h" className="theme-dark scroll-mt-44 rounded-[24px] bg-cinema island px-4 py-5 md:rounded-bento md:p-7">
            <BentoHead id="trailers-h" title="Official" bold="trailers" dark sub="YouTube embed — loads only when you press play." href={routes.trailers} linkLabel="All trailers" className="mb-4 md:mb-5" />
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {title.videos.slice(0, 3).map((v) => (
                <figure key={v.id}>
                  <TrailerPlayer videoKey={v.key} title={`${local.name} — ${v.name}`} lang={v.lang} />
                  <figcaption className="mt-2.5 text-sm font-bold">
                    {v.name} <span className="font-medium text-[#9aa0ab]">· {v.lang ? langName(v.lang) : "Original"}</span>
                  </figcaption>
                </figure>
              ))}
            </div>
          </section>
        ) : null}

        <section aria-labelledby="faq" className="bento px-4 py-5 md:p-7">
          <BentoHead id="faq" title="Questions" bold="people ask" className="mb-2" />
          <Faq items={faq} />
        </section>

        {data.franchiseCards.length > 1 && title.franchise ? (
          <PosterRow bento title={`${title.franchise.name}:`} bold="watch order" cards={data.franchiseCards} edition={edition} href={paths.franchise(edition, title.franchise.slug)} />
        ) : null}

        <PosterRow bento title="More like" bold="this" sub={hasDub ? `Also with ${langName(lang)} dub` : undefined} cards={similar} edition={edition} href={listRoute} />
      </div>

      {/* Phones: the answer's action stays one thumb away. */}
      {primary ? <StickyCta targetId="answer-cta">{outbound(`${buttonClass("accent")} w-full`)}</StickyCta> : null}

      <TitleJsonLd data={data} edition={edition} type={type} faq={faq} />
    </article>
  );
}

function NoOption() {
  return <p className="rounded-card bg-text/5 p-4 text-sm text-text-2">Not on any subscription or free service here right now.</p>;
}

function TitleJsonLd({ data, edition, type, faq }: { data: TitlePageData; edition: Edition; type: "movie" | "tv"; faq: { q: string; a: string }[] }) {
  const { title, local, en, offers } = data;
  const url = new URL(paths.title(edition, type, local.slug), siteUrl()).toString();
  const poster = imageUrl(title.posterPath, "w500");
  const dateModified = (data.checkedAt ?? title.updatedAt).toISOString();
  const languages = [...new Set(offers.flatMap((o) => Object.entries(o.audio).filter(([, s]) => s === "confirmed_yes").map(([l]) => l)))];
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": type === "movie" ? "Movie" : "TVSeries",
          name: local.name,
          alternateName: [title.originalTitle, en?.name].filter((n, i, a) => n && n !== local.name && a.indexOf(n) === i),
          url,
          ...(poster ? { image: new URL(poster, siteUrl()).toString() } : {}),
          ...(local.overview ? { description: local.overview } : {}),
          ...(title.year ? { datePublished: String(title.year) } : {}),
          genre: title.genres,
          inLanguage: title.originalLang,
          ...(languages.length ? { availableLanguage: languages } : {}),
          ...(type === "tv" ? { numberOfSeasons: title.seasons.length } : {}),
          ...(title.runtimeMin && type === "movie" ? { duration: `PT${title.runtimeMin}M` } : {}),
          director: title.credits.filter((c) => c.job === "Director").map((c) => ({ "@type": "Person", name: c.person.name })),
          dateModified,
          ...(offers.length
            ? {
                potentialAction: offers.map((o) => ({
                  "@type": "WatchAction",
                  target: { "@type": "EntryPoint", urlTemplate: o.url, actionPlatform: ["https://schema.org/DesktopWebPlatform", "https://schema.org/MobileWebPlatform"] },
                  provider: { "@type": "Organization", name: o.service.name },
                  expectsAcceptanceOf: {
                    "@type": "Offer",
                    category: o.type === "subscription" ? "subscription" : o.type === "rent" ? "rental" : o.type === "buy" ? "purchase" : "free",
                    eligibleRegion: { "@type": "Country", name: edition.country },
                    ...(o.price != null ? { price: o.price, priceCurrency: o.currency ?? "TRY" } : {}),
                  },
                })),
              }
            : {}),
        }}
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
        }}
      />
    </>
  );
}
