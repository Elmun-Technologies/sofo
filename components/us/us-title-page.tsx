import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpRightIcon, CaptionsIcon, CheckIcon, PlayIcon, SparkleIcon, StarIcon, VolumeIcon } from "@/components/icons";
import { OutboundLink } from "@/components/outbound-link";
import { Cast } from "@/components/title/cast";
import { buildFaq, Faq, type FaqItem } from "@/components/title/faq";
import { History } from "@/components/title/history";
import { LangMatrix } from "@/components/title/lang-matrix";
import { OfferRow } from "@/components/title/offer-row";
import { ReportButton } from "@/components/title/report-button";
import { ShortAnswerFacts } from "@/components/title/short-answer";
import { StickyCta } from "@/components/title/sticky-cta";
import { TitleTabs } from "@/components/title/title-tabs";
import { WhereToWatchTabs } from "@/components/title/where-to-watch";
import { Pill } from "@/components/ui/badges";
import { BentoHead } from "@/components/ui/bento-head";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { buttonClass } from "@/components/ui/button";
import { JsonLd } from "@/components/ui/json-ld";
import { PosterImage } from "@/components/ui/poster-image";
import { PosterRow } from "@/components/ui/poster-row";
import { TrailerPlayer } from "@/components/value/trailer-player";
import { formatPrice, formatRuntime } from "@/lib/format";
import { imageUrl } from "@/lib/images";
import { langName } from "@/lib/lang";
import { getSimilar, type OfferView } from "@/lib/queries/title";
import { askPath } from "@/lib/queries/us-ask";
import { getUsTitlePage, TURKISH_ORIGINAL, type UsTitlePageData } from "@/lib/queries/us";
import { buildAlternates } from "@/lib/seo/hreflang";
import { robotsForPage } from "@/lib/seo/robots";
import { hreflangPaths, titleEditionLinks } from "@/lib/seo/title-alternates";
import { siteUrl } from "@/lib/site";
import { US_DUB_LANG, US_EDITION, usChecked, usPaths } from "@/lib/us/edition";

const SPANISH = langName(US_DUB_LANG);
const IN_US = "in the United States";

async function load(type: "movie" | "tv", slug: string) {
  const data = await getUsTitlePage(type, slug);
  if (!data) notFound();
  return data;
}

const servicesWith = (offers: OfferView[], pick: (o: OfferView) => boolean) => [...new Set(offers.filter(pick).map((o) => o.service.name))];
const spanishAudioOn = (offers: OfferView[]) => servicesWith(offers, (o) => o.audio[US_DUB_LANG] === "confirmed_yes");
const spanishSubsOn = (offers: OfferView[]) => servicesWith(offers, (o) => o.audio[US_DUB_LANG] !== "confirmed_yes" && o.subtitle[US_DUB_LANG] === "confirmed_yes");

export async function usTitleMetadata(type: "movie" | "tv", slug: string): Promise<Metadata> {
  const data = await getUsTitlePage(type, slug);
  if (!data) return { title: "Not found", robots: { index: false, follow: false } };
  const { local, title, offers } = data;
  const path = usPaths.title(type, local.slug);
  const services = [...new Set(offers.map((o) => o.service.name))];
  const spanish = spanishAudioOn(offers);
  const name = `${local.name}${title.year ? ` (${title.year})` : ""}`;
  const description = services.length
    ? `${name} is on ${services.join(", ")} ${IN_US}. ${spanish.length ? `${SPANISH} audio: ${spanish.join(", ")}.` : `${SPANISH} audio is not confirmed by the services.`} Subtitles, prices and the date we last checked.`
    : `${name} is not streaming, for rent or for sale ${IN_US} at the last check.`;
  return {
    title: { absolute: `Where to watch ${name} ${spanish.length ? `— ${SPANISH} audio` : "in the US"} · sofo` },
    description,
    alternates: buildAlternates(path, hreflangPaths({ edition: US_EDITION, path }, await titleEditionLinks(title.id))),
    robots: robotsForPage(data.gate.index),
    openGraph: {
      type: type === "movie" ? "video.movie" : "video.tv_show",
      title: name,
      description,
      url: path,
      ...(title.posterPath ? { images: [{ url: `https://image.tmdb.org/t/p/w780${title.posterPath}` }] } : {}),
    },
    twitter: { card: "summary_large_image" },
  };
}

/**
 * US title page on the TR v3 layout (components/title/title-page.tsx): black hero island with the backdrop,
 * poster, the short answer (cheapest way + the Spanish line) and "Where to watch" tabs, facts strip, sticky
 * tabs, then bento rows. US differences: no My list / alerts / share / person pages; "In other countries"
 * links the other editions' pages; answers name "the United States".
 */
export async function UsTitlePage({ type, slug }: { type: "movie" | "tv"; slug: string }) {
  const data = await load(type, slug);
  const { title, local, en, offers } = data;
  const [similar, links] = await Promise.all([
    getSimilar(US_EDITION, { id: title.id, genres: title.genres, type: title.type, isKids: title.isKids }),
    titleEditionLinks(title.id),
  ]);
  const elsewhere = links.filter((l) => l.edition.code !== US_EDITION.code);
  const r = US_EDITION.routes;

  const a = data.shortAnswer;
  const primary = a.kind !== "none" ? a.offer : null;
  const isPrimary = (o: OfferView) => !!primary && o.service.slug === primary.serviceSlug && o.type === primary.type;
  const spanish = spanishAudioOn(offers);
  const spanishSubs = spanishSubsOn(offers);
  const hasSub = offers.some((o) => o.subtitle[US_DUB_LANG] === "confirmed_yes");
  const hasFree = offers.some((o) => o.type === "free" || o.type === "ads");
  const uhd = offers.some((o) => o.quality === "uhd");
  const audioLangs = new Set(offers.flatMap((o) => Object.entries(o.audio).filter(([, s]) => s === "confirmed_yes").map(([l]) => l)));
  const backdrop = imageUrl(title.backdropPath, "w1280");
  const seasonsCount = title.seasons.length;
  const lastYear = Math.max(0, ...title.seasons.map((s) => (s.airDate ? s.airDate.getUTCFullYear() : 0)));
  const yearSpan = title.year ? (type === "tv" && lastYear > title.year ? `${title.year}–${lastYear}` : String(title.year)) : null;
  const meta = [
    yearSpan,
    type === "movie" ? formatRuntime(title.runtimeMin) : seasonsCount ? `${seasonsCount} season${seasonsCount > 1 ? "s" : ""}` : null,
    title.genres.join(", ") || null,
  ].filter(Boolean);
  const directors = title.credits.filter((c) => c.job === "Director" || c.job === "Creator");
  const turkish = title.originalLang === TURKISH_ORIGINAL;
  const listRoute = type === "movie" ? r.movies : r.series;
  const crumb = turkish
    ? { name: `Turkish ${type === "tv" ? "series" : "movies"}`, href: type === "tv" ? usPaths.turkish : `${usPaths.turkish}?type=movies` }
    : spanish.length
      ? { name: `${SPANISH} audio`, href: usPaths.spanish }
      : { name: type === "movie" ? "Movies" : "Series", href: listRoute };

  const stream = offers.filter((o) => o.type === "subscription" || o.type === "free" || o.type === "ads");
  const rent = offers.filter((o) => o.type === "rent");
  const buy = offers.filter((o) => o.type === "buy");
  const list = (xs: OfferView[]) =>
    xs.length ? (
      <ul className="flex flex-col gap-2">
        {xs.map((o) => (
          <OfferRow key={o.id} offer={o} lang={US_DUB_LANG} titleName={local.name} country={US_EDITION.country} primary={isPrimary(o)} />
        ))}
      </ul>
    ) : null;

  const faq = buildFaq(data, US_EDITION);
  const now = new Date();
  const hasHistory = data.events.length > 0 || title.releases.some((rel) => rel.stage === "theatrical" && rel.date && rel.date <= now);
  const hasCast = title.credits.length > 0;
  const trailers = [...title.videos].sort((x, y) => Number(y.lang === "en") - Number(x.lang === "en")).slice(0, 3);

  const facts: [string, string][] = [
    ["Original title", title.originalTitle],
    ...(en && en.name !== local.name && en.name !== title.originalTitle ? ([["International title", en.name]] as [string, string][]) : []),
    ...(directors.length ? ([[type === "movie" ? "Director" : "Created by", directors.map((c) => c.person.name).join(", ")]] as [string, string][]) : []),
    ["Type", type === "movie" ? "Movie" : "Series"],
    ...(title.year ? ([["Year", String(title.year)]] as [string, string][]) : []),
    ...(type === "movie" && title.runtimeMin ? ([["Runtime", formatRuntime(title.runtimeMin)!]] as [string, string][]) : []),
    ...(title.ageRating ? ([["Age rating", title.ageRating]] as [string, string][]) : []),
    ...(type === "tv" && seasonsCount ? ([["Seasons", String(seasonsCount)]] as [string, string][]) : []),
    ...(title.genres.length ? ([["Genres", title.genres.join(", ")]] as [string, string][]) : []),
    ["Original language", langName(title.originalLang)],
  ];

  const outbound = (className: string, size = "size-[18px]") =>
    primary ? (
      <OutboundLink href={primary.url} service={primary.serviceSlug} title={local.name} country={US_EDITION.country} offerType={primary.type} className={className}>
        {primary.type === "rent" ? "Rent" : primary.type === "buy" ? "Buy" : "Watch"} on {primary.serviceName}
        <ArrowUpRightIcon className={size} />
      </OutboundLink>
    ) : null;

  return (
    <article className="bento-page pb-6 max-md:pb-24 md:pb-10">
      <div className="mx-auto flex max-w-[1376px] flex-col gap-2.5 px-2.5 md:gap-4 md:px-8">
        <Breadcrumbs className="px-1.5 pt-3 md:px-0 md:pt-4" items={[{ name: "Home", href: usPaths.home }, crumb, { name: local.name }]} />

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
                {trailers[0] ? (
                  <div className="mt-3 hidden sm:grid">
                    <a href="#trailers" className="inline-flex h-[42px] items-center justify-center gap-2 rounded-[12px] bg-white/10 text-[13px] font-extrabold text-white ring-1 ring-white/20 ring-inset hover:bg-white/15 hover:text-white">
                      <PlayIcon className="size-3.5" />
                      Trailer
                    </a>
                  </div>
                ) : null}
              </div>
              <div className="flex min-w-0 flex-1 flex-col gap-3 md:gap-3.5 md:pt-2">
                <div className="flex flex-wrap gap-1.5">
                  {spanish.length ? (
                    <Pill tone="dub">
                      <VolumeIcon className="size-3.5" />
                      {SPANISH} audio
                    </Pill>
                  ) : null}
                  {hasSub ? (
                    <Pill>
                      <CaptionsIcon className="size-3.5" />
                      <span className="text-text">{SPANISH} subtitles</span>
                    </Pill>
                  ) : null}
                  {hasFree ? <Pill tone="free">Free</Pill> : null}
                  {uhd ? <Pill>4K</Pill> : null}
                  {audioLangs.size > 1 ? <Pill>+{audioLangs.size - (spanish.length ? 1 : 0)} audio languages</Pill> : null}
                  {!spanish.length && offers.length ? <Pill tone="leaving">{SPANISH} audio not confirmed</Pill> : null}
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
                  {meta.map((m, i) => (
                    <span key={i}>{m}</span>
                  ))}
                  {title.ageRating ? (
                    <span title="Age rating" className="inline-flex h-[22px] items-center rounded-[6px] px-1.5 text-[12px] font-bold text-white ring-1 ring-white/40 ring-inset">
                      {title.ageRating}
                    </span>
                  ) : null}
                </p>
                <div className="mt-1 hidden rounded-[18px] bg-white/[0.07] p-4 ring-1 ring-white/10 ring-inset sm:block md:p-5">
                  <UsAnswer data={data} spanish={spanish} spanishSubs={spanishSubs} />
                </div>
              </div>
            </div>

            <div className="rounded-[18px] bg-white/[0.07] p-4 ring-1 ring-white/10 ring-inset sm:hidden">
              <UsAnswer data={data} spanish={spanish} spanishSubs={spanishSubs} idPrefix="answer" />
            </div>

            <div className="min-w-0 lg:col-span-4 lg:pt-2">
              <WhereToWatchTabs
                heading="Where to watch"
                where="in the US"
                tabs={[
                  { key: "stream", label: "Stream", count: stream.length, content: list(stream) ?? <NoOption /> },
                  { key: "rent", label: "Rent", count: rent.length, content: list(rent) },
                  { key: "buy", label: "Buy", count: buy.length, content: list(buy) },
                ]}
                footer={
                  <p className="text-xs leading-relaxed text-[#9aa0ab]">
                    {data.checkedAt ? <>{usChecked(data.checkedAt)} · prices are set by the service. </> : <>No legal option {IN_US} at the last check. </>}
                    Languages are listed only when the service confirms them. Links open the official service — we never host video.
                  </p>
                }
              />
            </div>
          </div>

          <div className="px-3.5 pb-3.5 sm:px-5 sm:pb-5 md:px-7 md:pb-7">
            <ShortAnswerFacts data={data} edition={US_EDITION} audioWord="audio" />
          </div>
        </section>

        <TitleTabs
          action={outbound("inline-flex h-10 items-center gap-1.5 rounded-[12px] bg-orange px-4 text-[13px] font-extrabold text-[#111317] hover:bg-[#ff7a47] hover:text-[#111317]", "size-4")}
          tabs={[
            ...(offers.length ? [{ id: "langs", label: "Audio & subtitles" }] : []),
            ...(hasHistory ? [{ id: "history", label: "History" }] : []),
            { id: "story", label: type === "movie" ? "About the film" : "About the series" },
            ...(trailers.length ? [{ id: "trailers", label: "Trailers" }] : []),
            ...(hasCast ? [{ id: "cast", label: "Cast & crew" }] : []),
            { id: "faq", label: "Questions" },
          ]}
        />

        <div className="grid grid-cols-1 gap-2.5 md:gap-4 lg:grid-cols-12">
          {offers.length ? (
            <section aria-labelledby="langs" className="bento min-w-0 px-4 py-5 md:p-7 lg:col-span-7">
              <BentoHead id="langs" title="Audio &" bold="subtitles" sub="As each service lists them for the United States — we never guess." className="mb-4 md:mb-5" />
              <LangMatrix offers={offers} editionLang={US_DUB_LANG} originalLang={title.originalLang} />
            </section>
          ) : null}
          <section aria-labelledby="ask-about" className={`bento flex min-w-0 flex-col gap-4 px-4 py-5 md:p-7 ${offers.length ? "lg:col-span-5" : "lg:col-span-12"}`}>
            <BentoHead id="ask-about" title="Ask" bold="sofo" sub="A question about this title, a service or a language — answered from the offers above." />
            <div className="flex flex-wrap gap-2">
              {[`Is ${local.name} on Netflix in Spanish?`, `Is ${local.name} free?`].map((q) => (
                <Link key={q} href={askPath(q)} className="inline-flex min-h-9 items-center gap-1.5 rounded-full bg-surface px-4 py-1.5 text-[13px] font-semibold hover:bg-surface-2 hover:text-text">
                  <SparkleIcon className="size-3.5 text-accent-text" />
                  {q}
                </Link>
              ))}
            </div>
            <div className="mt-auto rounded-[18px] bg-surface p-4 text-sm text-text-2">
              <p className="font-bold text-text">In other countries</p>
              {elsewhere.length ? (
                <ul className="mt-2.5 flex flex-wrap gap-2">
                  {elsewhere.map((l) => (
                    <li key={l.edition.code}>
                      <Link href={l.path} hrefLang={l.edition.hreflang} className={buttonClass("secondary", "md")}>
                        Where to watch in {l.edition.countryName}
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-1">sofo checks the US catalogue here. Availability depends on the country you watch from.</p>
              )}
            </div>
          </section>
        </div>

        {hasHistory ? <History data={data} editionLang={US_DUB_LANG} countryName={US_EDITION.countryName} /> : null}

        <div className="grid grid-cols-1 gap-2.5 md:gap-4 lg:grid-cols-12">
          <section aria-labelledby="story" className={`bento min-w-0 px-4 py-5 md:p-7 ${hasCast ? "lg:col-span-7" : "lg:col-span-12"}`}>
            <BentoHead id="story" title="About" bold={type === "movie" ? "the film" : "the series"} />
            {local.overview ? <p className="mt-3.5 max-w-3xl text-[15px] leading-relaxed text-text-2 md:text-base">{local.overview}</p> : null}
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
              <Cast data={data} edition={US_EDITION} linked={false} />
            </section>
          ) : null}
        </div>

        {trailers.length ? (
          <section id="trailers" aria-labelledby="trailers-h" className="theme-dark scroll-mt-44 rounded-[24px] bg-cinema island px-4 py-5 md:rounded-bento md:p-7">
            <BentoHead id="trailers-h" title="Official" bold="trailers" dark sub="YouTube embed — loads only when you press play." className="mb-4 md:mb-5" />
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {trailers.map((v) => (
                <figure key={v.id}>
                  <TrailerPlayer videoKey={v.key} title={`${local.name} — ${v.name}`} lang={v.lang} highlightLang={US_DUB_LANG} />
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

        {similar.length ? (
          <PosterRow bento title="More like" bold="this" sub={spanish.length ? `Also with ${SPANISH} audio` : undefined} cards={similar} edition={US_EDITION} href={spanish.length ? usPaths.spanish : listRoute} />
        ) : null}
      </div>

      {/* Phones: the answer's action stays one thumb away. */}
      {primary ? <StickyCta targetId="answer-cta">{outbound(`${buttonClass("accent")} w-full`)}</StickyCta> : null}

      <UsTitleJsonLd data={data} type={type} faq={faq} />
    </article>
  );
}

/**
 * The short answer for the US page: the cheapest legal way (any language), then the Spanish line and,
 * when the Spanish-audio way is another service, a second CTA. Same look as ShortAnswerBlock (TR).
 */
function UsAnswer({ data, spanish, spanishSubs, idPrefix }: { data: UsTitlePageData; spanish: string[]; spanishSubs: string[]; idPrefix?: string }) {
  const { shortAnswer: a, spanishAnswer: es, local, title, offers } = data;
  const primary = a.kind !== "none" ? a.offer : null;
  const spanishCta = es.kind === "yes_audio" && (!primary || es.offer.serviceSlug !== primary.serviceSlug || es.offer.type !== primary.type) ? es.offer : null;
  const name = <span className="text-text">{local.name}</span>;
  const yes = a.kind !== "none" && a.kind !== "rent_only";
  const sentence = (() => {
    switch (a.kind) {
      case "yes_audio":
      case "yes_subtitle":
      case "yes_unconfirmed": {
        const how = a.offer.type === "free" ? "free to watch" : a.offer.type === "ads" ? "free with ads" : "streaming";
        return <>Yes — {name} is {how} on {a.offer.serviceName} {IN_US}.</>;
      }
      case "rent_only":
        return <>Not on subscription {IN_US} — {a.offer.type === "buy" ? "buy" : "rent"} {name} from {formatPrice(a.offer.price, a.offer.currency)} on {a.offer.serviceName}.</>;
      case "none":
        return <>{name} isn&apos;t streaming, for rent or for sale {IN_US} right now.</>;
    }
  })();
  const spanishLine = spanish.length
    ? `${SPANISH} audio on ${spanish.join(", ")}.`
    : spanishSubs.length
      ? `${SPANISH} subtitles only (${spanishSubs.join(", ")}); ${SPANISH} audio is not confirmed by the services.`
      : `${SPANISH} audio is not confirmed by the services.`;
  const cta = (o: { url: string; serviceSlug: string; serviceName: string; type: string }, label: string, variant: "accent" | "glass", lang?: string) => (
    <OutboundLink href={o.url} service={o.serviceSlug} title={local.name} country={US_EDITION.country} lang={lang} offerType={o.type} className={`${buttonClass(variant, "lg")} max-sm:w-full`}>
      {label}
      <ArrowUpRightIcon className="size-[18px]" />
    </OutboundLink>
  );
  const headingId = idPrefix ? `${idPrefix}-heading` : "short-answer";

  return (
    <section aria-labelledby={headingId}>
      <p id={headingId} className="overline flex items-center gap-2 text-text-3">
        <span aria-hidden="true" className={`inline-flex size-[18px] items-center justify-center rounded-full ring-1 ring-inset ${yes ? "text-available ring-available/60" : "text-text-2 ring-text/25"}`}>
          {yes ? <CheckIcon className="size-3 stroke-[3]" /> : <span className="h-0.5 w-2 rounded-full bg-current" />}
        </span>
        The short answer
      </p>
      <p className="mt-2.5 max-w-[34ch] text-[21px] leading-[1.3] font-extrabold tracking-[-0.02em] sm:max-w-none md:text-[26px]">{sentence}</p>
      <p className="mt-2 flex items-start gap-2 text-[15px] leading-relaxed text-text-2">
        <VolumeIcon className={`mt-1 size-4 shrink-0 ${spanish.length ? "text-dub" : "text-text-3"}`} />
        <span>
          <b className="text-text">In {SPANISH}:</b> {spanishLine}
        </span>
      </p>
      <div className="mt-5 flex flex-wrap items-center gap-2.5" id={idPrefix ? `${idPrefix}-cta` : undefined}>
        {primary ? cta(primary, `${primary.type === "rent" ? "Rent" : primary.type === "buy" ? "Buy" : "Watch"} on ${primary.serviceName}`, "accent") : null}
        {spanishCta ? cta(spanishCta, `${SPANISH} audio on ${spanishCta.serviceName}`, "glass", US_DUB_LANG) : null}
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-text-3">
        {data.checkedAt ? (
          <>
            <span aria-hidden="true" className="size-1.5 rounded-full bg-available" />
            <time dateTime={data.checkedAt.toISOString()} className="tnum text-text-2">
              {usChecked(data.checkedAt)} · US catalogue
            </time>
            <span aria-hidden="true">·</span>
          </>
        ) : null}
        <ReportButton titleId={title.id} titleName={local.name} offers={offers.map((o) => ({ id: o.id, label: `${o.service.name} · ${o.type}` }))} />
      </div>
    </section>
  );
}

function NoOption() {
  return <p className="rounded-card bg-text/5 p-4 text-sm text-text-2">Not on any subscription or free service in the US right now.</p>;
}

function UsTitleJsonLd({ data, type, faq }: { data: UsTitlePageData; type: "movie" | "tv"; faq: FaqItem[] }) {
  const { title, local, offers } = data;
  const url = new URL(usPaths.title(type, local.slug), siteUrl()).toString();
  const poster = imageUrl(title.posterPath, "w500");
  const languages = [...new Set(offers.flatMap((o) => Object.entries(o.audio).filter(([, s]) => s === "confirmed_yes").map(([l]) => l)))];
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": type === "movie" ? "Movie" : "TVSeries",
          name: local.name,
          ...(title.originalTitle !== local.name ? { alternateName: [title.originalTitle] } : {}),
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
          dateModified: (data.checkedAt ?? title.updatedAt).toISOString(),
          ...(offers.length
            ? {
                potentialAction: offers.map((o) => ({
                  "@type": "WatchAction",
                  target: { "@type": "EntryPoint", urlTemplate: o.url, actionPlatform: ["https://schema.org/DesktopWebPlatform", "https://schema.org/MobileWebPlatform"] },
                  provider: { "@type": "Organization", name: o.service.name },
                  expectsAcceptanceOf: {
                    "@type": "Offer",
                    category: o.type === "subscription" ? "subscription" : o.type === "rent" ? "rental" : o.type === "buy" ? "purchase" : "free",
                    eligibleRegion: { "@type": "Country", name: US_EDITION.country },
                    ...(o.price != null ? { price: o.price, priceCurrency: o.currency ?? "USD" } : {}),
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
