import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpRightIcon, CheckIcon } from "@/components/icons";
import { OutboundLink } from "@/components/outbound-link";
import { OfferRow } from "@/components/title/offer-row";
import { ReportButton } from "@/components/title/report-button";
import { DubBadge, FreeBadge, SubBadge } from "@/components/ui/badges";
import { BentoHead } from "@/components/ui/bento-head";
import { buttonClass } from "@/components/ui/button";
import { JsonLd } from "@/components/ui/json-ld";
import { PersonAvatar } from "@/components/ui/person-avatar";
import { PosterImage } from "@/components/ui/poster-image";
import { PosterRow } from "@/components/ui/poster-row";
import { TrailerPlayer } from "@/components/value/trailer-player";
import { formatPrice, formatRuntime } from "@/lib/format";
import { imageUrl } from "@/lib/images";
import { langName } from "@/lib/lang";
import { getSimilar, type OfferView } from "@/lib/queries/title";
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

export async function UsTitlePage({ type, slug }: { type: "movie" | "tv"; slug: string }) {
  const data = await load(type, slug);
  const { title, local, offers } = data;
  const [similar, links] = await Promise.all([
    getSimilar(US_EDITION, { id: title.id, genres: title.genres, type: title.type, isKids: title.isKids }),
    titleEditionLinks(title.id),
  ]);
  const elsewhere = links.filter((l) => l.edition.code !== US_EDITION.code);

  const a = data.shortAnswer;
  const primary = a.kind !== "none" ? a.offer : null;
  const isPrimary = (o: OfferView) => !!primary && o.service.slug === primary.serviceSlug && o.type === primary.type;
  const es = data.spanishAnswer;
  // A second CTA when the Spanish-audio way differs from the cheapest way.
  const spanishCta = es.kind === "yes_audio" && (!primary || es.offer.serviceSlug !== primary.serviceSlug || es.offer.type !== primary.type) ? es.offer : null;
  const spanish = spanishAudioOn(offers);
  const spanishSubs = spanishSubsOn(offers);
  const hasFree = offers.some((o) => o.type === "free" || o.type === "ads");
  const seasons = title.seasons.length;
  const directors = title.credits.filter((c) => c.job === "Director" || c.job === "Creator");
  const trailer = title.videos.find((v) => v.lang === "en") ?? title.videos[0];
  const name = <span className="text-white">{local.name}</span>;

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

  const facts = [
    { k: "Type", v: type === "movie" ? "Movie" : "Series" },
    title.year ? { k: "Year", v: String(title.year) } : null,
    type === "movie" && title.runtimeMin ? { k: "Runtime", v: formatRuntime(title.runtimeMin)! } : null,
    type === "tv" && seasons ? { k: "Seasons", v: String(seasons) } : null,
    title.ageRating ? { k: "Age rating", v: title.ageRating } : null,
    title.genres.length ? { k: "Genres", v: title.genres.slice(0, 3).join(", ") } : null,
    { k: "Original language", v: langName(title.originalLang) },
    directors.length ? { k: type === "movie" ? "Director" : "Created by", v: directors.map((c) => c.person.name).join(", ") } : null,
  ].filter((f): f is { k: string; v: string } => f !== null);

  const cta = (o: { url: string; serviceSlug: string; serviceName: string; type: string }, label: string, variant: "accent" | "glass", lang?: string) => (
    <OutboundLink href={o.url} service={o.serviceSlug} title={local.name} country={US_EDITION.country} lang={lang} offerType={o.type} className={`${buttonClass(variant, "lg")} max-sm:w-full`}>
      {label}
      <ArrowUpRightIcon className="size-[18px]" />
    </OutboundLink>
  );

  return (
    <div className="wrap grid grid-cols-1 gap-3 py-3 md:gap-4 md:py-5">
      <UsTitleJsonLd data={data} type={type} />

      <nav aria-label="Breadcrumb" className="px-1 text-[13px] text-text-3">
        <Link href={usPaths.home} className="hover:text-text">
          United States
        </Link>
        <span aria-hidden="true"> / </span>
        {title.originalLang === TURKISH_ORIGINAL ? (
          <>
            <Link href={type === "tv" ? usPaths.turkish : `${usPaths.turkish}?type=movies`} className="hover:text-text">
              Turkish {type === "tv" ? "series" : "movies"}
            </Link>
            <span aria-hidden="true"> / </span>
          </>
        ) : spanish.length ? (
          <>
            <Link href={usPaths.spanish} className="hover:text-text">
              {SPANISH} audio
            </Link>
            <span aria-hidden="true"> / </span>
          </>
        ) : null}
        <span className="text-text-2">{local.name}</span>
      </nav>

      <section className="theme-dark relative isolate overflow-hidden rounded-[24px] bg-[#0d0e11] p-5 text-white md:rounded-bento md:p-8">
        <div className="grid gap-6 md:grid-cols-[200px_1fr] md:gap-8 lg:grid-cols-[240px_1fr]">
          <PosterImage path={title.posterPath} alt={local.name} priority sizes="(max-width: 768px) 40vw, 240px" className="w-[40%] max-w-[200px] md:w-full md:max-w-none" />
          <div className="min-w-0">
            <div className="flex flex-wrap gap-2">
              {spanish.length ? <DubBadge>{SPANISH} audio</DubBadge> : spanishSubs.length ? <SubBadge>{SPANISH} subtitles</SubBadge> : null}
              {hasFree ? <FreeBadge>free</FreeBadge> : null}
            </div>
            <h1 className="text-split mt-3 text-[32px] md:text-[52px]">
              {local.name} {title.year ? <b>({title.year})</b> : null}
            </h1>
            <dl className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-[14px]">
              {facts.map((f) => (
                <div key={f.k}>
                  <dt className="text-[12px] text-[#9aa0ab]">{f.k}</dt>
                  <dd className="font-semibold">{f.v}</dd>
                </div>
              ))}
            </dl>

            <section aria-labelledby="short-answer" className="mt-6 max-w-[62ch] rounded-2xl bg-white/6 p-4 ring-1 ring-white/10 ring-inset md:p-5">
              <p id="short-answer" className="overline flex items-center gap-2 text-[#9aa0ab]">
                <span aria-hidden="true" className={`inline-flex size-[18px] items-center justify-center rounded-full ring-1 ring-inset ${primary ? "text-available ring-available/60" : "ring-white/25"}`}>
                  {primary ? <CheckIcon className="size-3 stroke-[3]" /> : <span className="h-0.5 w-2 rounded-full bg-current" />}
                </span>
                The short answer
              </p>
              <p className="mt-2.5 text-[20px] leading-[1.3] font-extrabold tracking-[-0.02em] md:text-[24px]">{sentence}</p>
              <p className="mt-2 text-[15px] leading-relaxed text-[#c9ccd3]">
                <b className="text-white">In {SPANISH}:</b> {spanishLine}
              </p>
              <div className="mt-4 flex flex-wrap items-center gap-2.5">
                {primary ? cta(primary, `${primary.type === "rent" ? "Rent" : primary.type === "buy" ? "Buy" : "Watch"} on ${primary.serviceName}`, "accent") : null}
                {spanishCta ? cta(spanishCta, `${SPANISH} audio on ${spanishCta.serviceName}`, "glass", US_DUB_LANG) : null}
              </div>
              <div className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#9aa0ab]">
                {data.checkedAt ? (
                  <>
                    <span aria-hidden="true" className="size-1.5 rounded-full bg-available" />
                    <time dateTime={data.checkedAt.toISOString()}>{usChecked(data.checkedAt)}</time>
                    <span aria-hidden="true">·</span>
                  </>
                ) : null}
                <ReportButton titleId={title.id} titleName={local.name} offers={offers.map((o) => ({ id: o.id, label: `${o.service.name} · ${o.type}` }))} />
              </div>
            </section>
          </div>
        </div>
      </section>

      <section aria-labelledby="where" className="theme-dark rounded-[24px] bg-[#0d0e11] p-4 text-white md:rounded-bento md:p-7">
        <h2 id="where" className="text-split text-[24px] md:text-[30px]">
          Where to watch <b>in the US</b>
        </h2>
        {offers.length ? (
          <ul className="mt-4 flex flex-col gap-2">
            {offers.map((o) => (
              <OfferRow key={o.id} offer={o} lang={US_DUB_LANG} titleName={local.name} country={US_EDITION.country} primary={isPrimary(o)} />
            ))}
          </ul>
        ) : (
          <p className="mt-3 text-[15px] text-[#c9ccd3]">No legal streaming, rental or purchase option at the last check.</p>
        )}
        {data.notOn.length && offers.length ? (
          <p className="mt-4 text-[13px] text-[#9aa0ab]">
            Not on: {data.notOn.slice(0, 8).map((s) => s.name).join(", ")}
            {data.notOn.length > 8 ? " and other services we check" : ""}.
          </p>
        ) : null}
        <p className="mt-2 text-[13px] text-[#9aa0ab]">Languages are listed only when the service confirms them; anything not listed is unconfirmed, not missing.</p>
      </section>

      {offers.length ? <LanguageTable offers={offers} /> : null}

      {local.overview || trailer || directors.length ? (
        <section aria-labelledby="about" className="bento grid gap-6 p-5 md:grid-cols-[1fr_1fr] md:p-7">
          <div className="min-w-0">
            <BentoHead id="about" title="About" bold={local.name} className="mb-3" />
            {local.overview ? <p className="max-w-[68ch] text-[15px] leading-relaxed text-text-2">{local.overview}</p> : null}
            <Credits data={data} />
          </div>
          {trailer ? <TrailerPlayer videoKey={trailer.key} title={`${local.name} — ${trailer.name}`} lang={trailer.lang} highlightLang={US_DUB_LANG} /> : null}
        </section>
      ) : null}

      {elsewhere.length ? (
        <section aria-labelledby="elsewhere" className="bento p-5 md:p-7">
          <h2 id="elsewhere" className="text-[17px] font-extrabold">
            In other countries
          </h2>
          <ul className="mt-3 flex flex-wrap gap-2">
            {elsewhere.map((l) => (
              <li key={l.edition.code}>
                <Link href={l.path} hrefLang={l.edition.hreflang} className={buttonClass("secondary", "md")}>
                  Where to watch in {l.edition.countryName}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {similar.length ? <PosterRow bento title="More like" bold="this" cards={similar} edition={US_EDITION} href={usPaths.spanish} /> : null}
    </div>
  );
}

/** Per service: every confirmed audio and subtitle language (unique per page: the US wedge in detail). */
function LanguageTable({ offers }: { offers: OfferView[] }) {
  const byService = new Map<string, { name: string; audio: Set<string>; subtitle: Set<string> }>();
  for (const o of offers) {
    const row = byService.get(o.service.slug) ?? { name: o.service.name, audio: new Set<string>(), subtitle: new Set<string>() };
    for (const [l, s] of Object.entries(o.audio)) if (s === "confirmed_yes") row.audio.add(l);
    for (const [l, s] of Object.entries(o.subtitle)) if (s === "confirmed_yes") row.subtitle.add(l);
    byService.set(o.service.slug, row);
  }
  const names = (s: Set<string>) =>
    s.size
      ? [...s]
          .sort((x, y) => Number(y === US_DUB_LANG) - Number(x === US_DUB_LANG) || langName(x).localeCompare(langName(y)))
          .map((l) => langName(l))
          .join(", ")
      : "Not confirmed";
  return (
    <section aria-labelledby="languages" className="bento p-5 md:p-7">
      <BentoHead id="languages" title="Audio &" bold="subtitles" sub="As each service lists them for the United States" className="mb-4" />
      <div className="overflow-x-auto">
        <table className="w-full min-w-[520px] text-left text-[14px]">
          <thead className="text-[12px] text-text-3">
            <tr>
              <th scope="col" className="py-2 pr-4 font-semibold">
                Service
              </th>
              <th scope="col" className="py-2 pr-4 font-semibold">
                Audio
              </th>
              <th scope="col" className="py-2 font-semibold">
                Subtitles
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-hairline">
            {[...byService.values()].map((r) => (
              <tr key={r.name}>
                <th scope="row" className="py-2.5 pr-4 font-bold">
                  {r.name}
                </th>
                <td className="py-2.5 pr-4 text-text-2">{names(r.audio)}</td>
                <td className="py-2.5 text-text-2">{names(r.subtitle)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

/** Cast & crew without links (no US person pages yet). */
function Credits({ data }: { data: UsTitlePageData }) {
  const people = new Map<number, { name: string; photoPath: string | null; role: string }>();
  for (const c of data.title.credits) {
    if (people.has(c.personId)) continue;
    people.set(c.personId, { name: c.person.name, photoPath: c.person.photoPath, role: c.character ?? c.job.toLowerCase() });
  }
  if (!people.size) return null;
  return (
    <ul className="mt-5 grid grid-cols-1 gap-x-4 gap-y-2 sm:grid-cols-2">
      {[...people.values()].slice(0, 8).map((p) => (
        <li key={p.name} className="flex min-w-0 items-center gap-3">
          <PersonAvatar name={p.name} photoPath={p.photoPath} size={40} />
          <span className="min-w-0">
            <span className="block truncate text-sm font-bold">{p.name}</span>
            <span className="block truncate text-xs text-text-3 capitalize">{p.role}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}

function UsTitleJsonLd({ data, type }: { data: UsTitlePageData; type: "movie" | "tv" }) {
  const { title, local, offers } = data;
  const url = new URL(usPaths.title(type, local.slug), siteUrl()).toString();
  const poster = imageUrl(title.posterPath, "w500");
  const languages = [...new Set(offers.flatMap((o) => Object.entries(o.audio).filter(([, s]) => s === "confirmed_yes").map(([l]) => l)))];
  return (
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
  );
}
