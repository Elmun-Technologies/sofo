import type { Metadata } from "next";
import Link from "next/link";
import { ArchivePlayer } from "@/components/pd/archive-player";
import { UsTitlePage, usTitleMetadata } from "@/components/us/us-title-page";
import { PdGrid, shortDate } from "@/components/pd/pd-card";
import { ArrowUpRightIcon, ShieldCheckIcon } from "@/components/icons";
import { FreeBadge, LeavingBadge } from "@/components/ui/badges";
import { BentoHead } from "@/components/ui/bento-head";
import { JsonLd } from "@/components/ui/json-ld";
import { PosterImage } from "@/components/ui/poster-image";
import { iaDetailsUrl } from "@/lib/sources/internet-archive";
import { getPdFilm, pdIndexable, pdPaths } from "@/lib/queries/public-domain";
import { robotsForPage } from "@/lib/seo/robots";
import { siteUrl } from "@/lib/site";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

// One URL space for US movies: a public-domain film gets the PD page (archive player), any other movie the
// US edition title page (US streaming offers, Spanish audio).
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const slug = (await params).slug;
  const film = await getPdFilm(slug);
  if (!film) return usTitleMetadata("movie", slug);
  const path = pdPaths.film(film.slug);
  const status = film.playable ? "Watch free and legally" : `Free from ${shortDate(film.pdSince)}`;
  return {
    title: { absolute: `${film.name} (${film.year}) — ${status} · sofo` },
    description: film.playable
      ? `${film.name} (${film.year}) is in the US public domain. Watch the full film free and legally — streamed from the Internet Archive.`
      : `${film.name} (${film.year}) enters the US public domain on ${shortDate(film.pdSince)}. Until then it is under copyright.`,
    alternates: { canonical: path, languages: { "en-US": path } },
    robots: robotsForPage(pdIndexable(film)),
    openGraph: { type: "video.movie", title: `${film.name} (${film.year})`, ...(film.posterPath ? { images: [{ url: `https://image.tmdb.org/t/p/w780${film.posterPath}` }] } : {}) },
    twitter: { card: "summary_large_image" },
  };
}

export default async function UsMoviePage({ params }: Props) {
  const slug = (await params).slug;
  const film = await getPdFilm(slug);
  if (!film) return <UsTitlePage type="movie" slug={slug} />;
  const base = siteUrl().origin;
  const archive = iaDetailsUrl(film.ia);
  const facts = [
    { k: "Year", v: String(film.year) },
    film.runtime ? { k: "Runtime", v: `${film.runtime} min` } : null,
    film.sound ? { k: "Format", v: film.sound === "silent" ? "Silent film" : "Sound film" } : null,
    film.directors.length ? { k: film.directors.length > 1 ? "Directors" : "Director", v: film.directors.join(", ") } : null,
    film.genres.length ? { k: "Genre", v: film.genres.slice(0, 3).join(", ") } : null,
  ].filter((f): f is { k: string; v: string } => f !== null);

  return (
    <div className="wrap grid grid-cols-1 gap-3 py-3 md:gap-4 md:py-5">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Movie",
          name: film.name,
          url: `${base}${pdPaths.film(film.slug)}`,
          datePublished: film.published,
          ...(film.overview ? { description: film.overview } : {}),
          ...(film.posterPath ? { image: `https://image.tmdb.org/t/p/w780${film.posterPath}` } : {}),
          ...(film.runtime ? { duration: `PT${film.runtime}M` } : {}),
          ...(film.directors.length ? { director: film.directors.map((name) => ({ "@type": "Person", name })) } : {}),
          sameAs: [`https://www.wikidata.org/wiki/${film.wikidataId}`],
          ...(film.playable
            ? {
                isAccessibleForFree: true,
                potentialAction: {
                  "@type": "WatchAction",
                  target: [{ "@type": "EntryPoint", urlTemplate: archive }],
                  actionAccessibilityRequirement: { "@type": "ActionAccessSpecification", category: "free", eligibleRegion: { "@type": "Country", name: "US" } },
                },
              }
            : {}),
        }}
      />

      <nav aria-label="Breadcrumb" className="px-1 text-[13px] text-text-3">
        <Link href={pdPaths.hub} className="hover:text-text">
          Public domain movies
        </Link>
        <span aria-hidden="true"> / </span>
        <span className="text-text-2">{film.name}</span>
      </nav>

      <section className="theme-dark relative isolate overflow-hidden rounded-[24px] bg-cinema island p-5 text-white md:rounded-bento md:p-8">
        <div className="grid gap-6 md:grid-cols-[200px_1fr] md:gap-8 lg:grid-cols-[240px_1fr]">
          <PosterImage path={film.posterPath} alt={film.name} priority sizes="(max-width: 768px) 40vw, 240px" className="w-[40%] max-w-[200px] md:w-full md:max-w-none" />
          <div className="min-w-0">
            <div className="flex flex-wrap gap-2">
              {film.playable ? <FreeBadge>free · US public domain</FreeBadge> : <LeavingBadge>free from {shortDate(film.pdSince)}</LeavingBadge>}
            </div>
            <h1 className="text-split mt-3 text-[32px] md:text-[52px]">
              {film.name} <b>({film.year})</b>
            </h1>
            <dl className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-[14px]">
              {facts.map((f) => (
                <div key={f.k}>
                  <dt className="text-[12px] text-[#9aa0ab]">{f.k}</dt>
                  <dd className="font-semibold">{f.v}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-5 max-w-[60ch] rounded-2xl bg-white/6 p-4 text-[15px] leading-relaxed ring-1 ring-white/10 ring-inset">
              {film.playable ? (
                <>
                  <b>Yes — free and legal in the United States.</b> {film.name} was published in {film.year}; its US copyright ended on {shortDate(film.pdSince)}. Play it below or
                  on the Internet Archive.
                </>
              ) : (
                <>
                  <b>Not yet.</b> {film.name} was published in {film.year}; its US copyright ends at midnight on December 31, {film.year + 95}. From {shortDate(film.pdSince)} it
                  is free for everyone in the United States.
                </>
              )}
            </p>
            {film.overview ? <p className="mt-4 max-w-[68ch] text-[15px] leading-relaxed text-[#c9ccd3]">{film.overview}</p> : null}
            {film.cast.length ? (
              <p className="mt-3 text-[13px] text-[#9aa0ab]">
                With {film.cast.join(", ")}
              </p>
            ) : null}
          </div>
        </div>
      </section>

      {film.playable ? (
        <section aria-labelledby="watch" className="bento p-4 md:p-7">
          <BentoHead id="watch" title="Watch" bold="free" sub="Public domain in the United States · video from the Internet Archive" className="mb-4 md:mb-5" />
          <ArchivePlayer identifier={film.ia} title={film.name} backdropPath={film.backdropPath} posterPath={film.posterPath} />
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-[13px] text-text-3">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheckIcon className="size-4 text-text-2" />
              Archive copy checked {shortDate(new Date(film.checkedAt))}
            </span>
            <a href={archive} target="_blank" rel="noopener nofollow" className="inline-flex items-center gap-1 font-semibold text-text hover:text-orange">
              Open on the Internet Archive <ArrowUpRightIcon className="size-3.5" />
            </a>
          </div>
        </section>
      ) : null}

      {film.related.length ? (
        <section aria-labelledby="more" className="bento p-5 md:p-7">
          <BentoHead id="more" title="More free classics" bold={`from the ${Math.floor(film.year / 10) * 10}s`} href={pdPaths.hub} linkLabel="All public domain movies" className="mb-5" />
          <PdGrid cards={film.related} />
        </section>
      ) : null}
    </div>
  );
}
