import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { FilterIcon, XIcon } from "@/components/icons";
import { ButtonLink } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { PosterGrid } from "@/components/ui/poster-grid";
import { dubLangOf, type Edition } from "@/lib/editions";
import { imageUrl } from "@/lib/images";
import { dubTerm, langName, subTerm } from "@/lib/lang";
import { getMegaMenu } from "@/lib/queries/mega-menu";
import { getCatalog, parseCatalogParams, type CatalogFilters, type CatalogKind, type CatalogResult } from "@/lib/queries/catalog-pages";
import { buildAlternates } from "@/lib/seo/hreflang";
import { robotsForPage } from "@/lib/seo/robots";
import { cap, catalogHref, decadeLabel, isFiltered, OFFER_LABELS, SORT_LABELS } from "./catalog-url";
import { FilterSidebar } from "./filter-sidebar";
import { FilterSheet } from "./filter-sheet";
import { Pagination } from "./pagination";
import { SortMenu } from "./sort-menu";

type SearchParams = Record<string, string | string[] | undefined>;

const NOUN: Record<CatalogKind, { plural: string; one: string }> = {
  movies: { plural: "Movies", one: "movie" },
  series: { plural: "Series", one: "series" },
  anime: { plural: "Anime", one: "anime title" },
};

const ABOUT: Record<CatalogKind, string> = {
  movies:
    "Every movie you can watch legally in {country}, with the services that carry it and — where the service confirms it — {lang} dub and subtitles. Tick a service or an audio option to see only what you can actually watch tonight.",
  series:
    "Series streaming legally in {country}. We show which service carries each show and whether {lang} audio or subtitles are confirmed by the service — never guessed. Season-level language details live on each series page.",
  anime:
    "Japanese animation on legal services in {country}. Many anime come with {lang} subtitles first and a {lang} dub later — filter by audio to see which is confirmed today on each service.",
};

/** H1 / <title> from the active filters, e.g. "Animation movies with Turkish dub on Netflix". */
function heading(e: Edition, kind: CatalogKind, f: CatalogFilters, r: Pick<CatalogResult, "genreName" | "services">): string {
  const noun = NOUN[kind].plural;
  let h = r.genreName ? `${r.genreName} ${kind === "anime" ? "anime" : noun.toLowerCase()}` : noun;
  if (f.audio) h += ` with ${langName(dubLangOf(e))} ${f.audio === "dub" ? "dub" : "subtitles"}`;
  const service = r.services.find((s) => s.slug === f.service);
  if (service) h += ` on ${service.name}`;
  if (f.decade != null) h += f.decade === 0 ? " before 1990" : ` from the ${f.decade}s`;
  if (f.offer) h += f.offer === "free" ? " — free" : f.offer === "subscription" ? "" : ` to ${f.offer}`;
  if (!isFiltered(f)) h = `${noun} to watch in ${e.countryName}`;
  return h;
}

export async function catalogMetadata(e: Edition, kind: CatalogKind, base: string, sp: SearchParams): Promise<Metadata> {
  const f = parseCatalogParams(e, sp);
  const r = await getCatalog(e, kind, f);
  const filtered = isFiltered(f);
  const title = heading(e, kind, f, r) + (f.page > 1 ? ` — page ${f.page}` : "");
  // Plain pages (incl. ?page=N) are canonical to themselves; filtered combinations are noindex.
  const canonical = filtered ? base : catalogHref(base, { page: f.page });
  return {
    title,
    description: `${kind === "movies" ? "Movies" : kind === "series" ? "Series" : "Anime"} on legal services in ${e.countryName}, with ${dubTerm(dubLangOf(e))} and ${subTerm(dubLangOf(e))} confirmed by each service. Updated daily.`,
    alternates: buildAlternates(canonical, { [e.hreflang]: canonical }),
    robots: robotsForPage(!filtered),
  };
}

export async function CatalogPage({ edition: e, kind, base, searchParams }: { edition: Edition; kind: CatalogKind; base: string; searchParams: SearchParams }) {
  const f = parseCatalogParams(e, searchParams);
  const r = await getCatalog(e, kind, f);
  if (f.page > r.pages) notFound();
  const h1 = heading(e, kind, f, r);
  const to = (patch: Partial<CatalogFilters>) => catalogHref(base, { ...f, ...patch, page: 1 });

  const active: { label: string; href: string; local?: boolean }[] = [];
  if (f.audio) active.push({ label: cap(f.audio === "dub" ? dubTerm(dubLangOf(e)) : subTerm(dubLangOf(e))), href: to({ audio: undefined }), local: true });
  if (f.service) active.push({ label: r.services.find((s) => s.slug === f.service)?.name ?? f.service, href: to({ service: undefined }) });
  if (r.genreName) active.push({ label: r.genreName, href: to({ genre: undefined }) });
  if (f.offer) active.push({ label: OFFER_LABELS[f.offer], href: to({ offer: undefined }) });
  if (f.decade != null) active.push({ label: decadeLabel(f.decade), href: to({ decade: undefined }) });
  const clearHref = catalogHref(base, { sort: f.sort });

  const menu = kind === "anime" ? null : await getMegaMenu(e);
  const genreTiles = menu ? (kind === "movies" ? menu.movie : menu.tv).slice(0, 8) : [];
  const listHref = kind === "movies" ? e.routes.movies : kind === "series" ? e.routes.series : e.routes.anime;

  const [h1First, ...h1Rest] = h1.split(" ");
  const kinds: { label: string; href: string; on: boolean }[] = [
    { label: "Movies", href: e.routes.movies, on: kind === "movies" },
    { label: "Series", href: e.routes.series, on: kind === "series" },
    { label: "Anime", href: e.routes.anime, on: kind === "anime" },
    { label: "Kids", href: e.routes.kids, on: false },
  ];

  return (
    <div className="bento-page pb-6 md:pb-10">
      <div className="mx-auto flex max-w-[1376px] flex-col gap-2.5 px-2.5 md:gap-4 md:px-8">
        <Breadcrumbs
          className="px-1.5 pt-3 md:px-0 md:pt-4"
          items={[{ name: "Home", href: e.routes.home }, { name: NOUN[kind].plural, href: listHref }, ...(r.genreName ? [{ name: r.genreName }] : [])]}
        />
        <header className="flex flex-col gap-4 px-1.5 md:flex-row md:items-end md:justify-between md:px-0">
          <div className="min-w-0">
            <h1 className="text-split max-w-4xl text-[30px] md:text-[48px]">
              {h1First} {h1Rest.length ? <b>{h1Rest.join(" ")}</b> : null}
            </h1>
            <p className="mt-2.5 max-w-2xl text-sm text-text-2 md:text-[15px]">
              Only titles a legal service in {e.countryName} carries today — with the audio and subtitle languages each service confirms.
            </p>
          </div>
          <nav aria-label="Catalogue type" className="no-scrollbar flex shrink-0 gap-1.5 overflow-x-auto">
            {kinds.map((k) => (
              <Link
                key={k.label}
                href={k.href}
                aria-current={k.on ? "page" : undefined}
                className={`inline-flex h-10 items-center rounded-[12px] px-4 text-sm font-bold whitespace-nowrap transition-colors ${k.on ? "bg-[#111317] text-white hover:text-white" : "bg-white text-text hover:bg-[#f6f7f9] hover:text-text"}`}
              >
                {k.label}
              </Link>
            ))}
          </nav>
        </header>

        {genreTiles.length ? (
          <nav aria-label="Genres">
            <ul className="no-scrollbar -mx-2.5 flex gap-2 overflow-x-auto px-2.5 md:mx-0 md:grid md:grid-cols-4 md:gap-3 md:px-0 xl:grid-cols-8">
              {genreTiles.map((g) => {
                const on = f.genre === g.slug;
                const img = imageUrl(g.posterPath, "w342");
                return (
                  <li key={g.slug} className="shrink-0">
                    <Link
                      href={to({ genre: on ? undefined : g.slug })}
                      scroll={false}
                      aria-current={on ? "true" : undefined}
                      className={`relative flex h-[72px] w-[124px] items-end overflow-hidden rounded-[16px] bg-[#0d0e11] p-2.5 text-white hover:text-white md:h-[104px] md:w-auto md:rounded-[20px] md:p-3.5 ${on ? "ring-3 ring-orange ring-inset" : ""}`}
                    >
                      {img ? <Image src={img} alt="" fill sizes="(max-width: 768px) 124px, 170px" className="object-cover object-[50%_25%] opacity-55 transition-opacity duration-300 hover:opacity-70" /> : null}
                      <span aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(180deg,transparent_30%,rgb(13_14_17/0.85))]" />
                      <span className="relative truncate text-[13px] font-extrabold md:text-base">{g.name}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
        ) : null}

        {/* Mobile / tablet: filter sheet + sort stay within reach. */}
        <div className="sticky top-16 z-30 -mx-2.5 bg-page/95 px-2.5 py-1.5 backdrop-blur-xl md:top-[120px] lg:hidden">
          <div className="flex items-center gap-2">
            <FilterSheet
              base={base}
              filters={f}
              dubLabel={dubTerm(dubLangOf(e))}
              subLabel={subTerm(dubLangOf(e))}
              localLang={e.hreflang}
              services={r.services}
              genres={r.genres}
              activeCount={active.length}
              className="max-md:flex-1"
            />
            <SortMenu base={base} filters={f} className="max-md:flex-1 md:ml-auto" />
          </div>
        </div>

        <div className="lg:grid lg:grid-cols-[300px_minmax(0,1fr)] lg:items-start lg:gap-4">
          <div className="hidden lg:block">
            <FilterSidebar edition={e} base={base} filters={f} result={r} activeCount={active.length} clearHref={clearHref} />
          </div>
          <div className="flex min-w-0 flex-col gap-2.5 md:gap-4">
            <div className="bento flex flex-wrap items-center gap-2 px-3 py-2.5 md:rounded-[20px] md:px-3.5 md:py-3">
              {active.length ? (
                <ul aria-label="Active filters" className="flex flex-wrap items-center gap-1.5">
                  {active.map((a) => (
                    <li key={a.label}>
                      <Link
                        href={a.href}
                        scroll={false}
                        aria-label={`Remove filter ${a.label}`}
                        className="inline-flex h-[34px] items-center gap-1.5 rounded-[10px] bg-[#111317] pr-2.5 pl-3 text-[13px] font-bold whitespace-nowrap text-white transition-colors hover:bg-[#25262c] hover:text-white"
                      >
                        <span lang={a.local ? e.hreflang : undefined}>{a.label}</span>
                        <XIcon aria-hidden="true" className="size-3.5" />
                      </Link>
                    </li>
                  ))}
                  <li>
                    <Link href={clearHref} scroll={false} className="inline-flex h-[34px] items-center px-2 text-[13px] font-bold whitespace-nowrap text-accent-text hover:underline">
                      Clear all
                    </Link>
                  </li>
                </ul>
              ) : (
                <QuickPicks e={e} r={r} to={to} sort={f.sort} />
              )}
              <div className="ml-auto hidden items-center gap-1 text-[13px] font-bold lg:flex">
                <span className="mr-1 font-semibold text-text-2">Sort:</span>
                {(Object.keys(SORT_LABELS) as (keyof typeof SORT_LABELS)[]).map((k) => (
                  <Link
                    key={k}
                    href={catalogHref(base, { ...f, sort: k, page: 1 })}
                    scroll={false}
                    aria-current={f.sort === k ? "true" : undefined}
                    className={`rounded-[9px] px-2.5 py-1.5 whitespace-nowrap ${f.sort === k ? "bg-[#f1f2f4] text-text" : "text-text-2 hover:text-text"}`}
                  >
                    {SORT_LABELS[k]}
                  </Link>
                ))}
              </div>
            </div>

            <div className="bento px-3 py-4 md:p-[22px]">
              {r.cards.length ? (
                <>
                  <PosterGrid cards={r.cards} edition={e} dense />
                  <Pagination page={f.page} pages={r.pages} href={(p) => catalogHref(base, { ...f, page: p })} />
                </>
              ) : (
                <EmptyState
                  icon={<FilterIcon className="size-5" />}
                  title="Nothing matches these filters"
                  action={
                    <ButtonLink href={base} variant="primary">
                      Reset filters
                    </ButtonLink>
                  }
                >
                  Try removing a filter — or switch between dub and subtitles. We only list titles a legal service in {e.countryName} carries today.
                </EmptyState>
              )}
            </div>

            <section aria-labelledby="about-catalog" className="bento grid gap-3 px-4 py-5 md:grid-cols-12 md:gap-6 md:p-7">
              <h2 id="about-catalog" className="text-split text-[22px] md:col-span-5 md:text-[26px]">
                About this <b>catalogue</b>
              </h2>
              <p className="text-[15px] leading-relaxed text-text-2 md:col-span-7">{ABOUT[kind]
                  .replace("{country}", e.countryName)
                  .replaceAll("{lang} dub", dubLangOf(e) === "tr" ? "Turkish dub" : `${langName(dubLangOf(e))} audio`)
                  .replaceAll("{lang}", langName(dubLangOf(e)))}</p>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * santehnika "Популярные подборки": one-tap combinations above the grid (they are ordinary filter
 * links, so the pages they open stay noindex like any filtered view). Shown only while no filter is set.
 */
function QuickPicks({ e, r, to, sort }: { e: Edition; r: CatalogResult; to: (patch: Partial<CatalogFilters>) => string; sort: CatalogFilters["sort"] }) {
  const dub = cap(dubTerm(dubLangOf(e)));
  const top = [...r.services].sort((a, b) => b.count - a.count)[0];
  const picks: { href: string; label: string; count?: number; local?: boolean; dot?: string }[] = [
    { href: to({ audio: "dub" }), label: dub, count: r.audioCounts.dub, local: true, dot: "bg-dub" },
    { href: to({ audio: "sub" }), label: cap(subTerm(dubLangOf(e))), count: r.audioCounts.sub, local: true },
    ...(top && top.count > 0 ? [{ href: to({ service: top.slug, audio: "dub" }), label: `${top.name} · ${dub}`, local: true }] : []),
    { href: to({ offer: "free" }), label: "Free to watch", dot: "bg-available" },
    ...(sort !== "top" ? [{ href: to({ sort: "top" }), label: "Top rated" }] : []),
    { href: to({ decade: 2020, sort: "newest" }), label: "New releases" },
  ].filter((p) => p.count === undefined || p.count > 0);
  return (
    <nav aria-label="Quick picks" className="min-w-0 max-lg:w-full">
      <ul className="no-scrollbar flex items-center gap-1.5 overflow-x-auto md:flex-wrap">
        <li className="shrink-0 pr-1 text-[13px] font-semibold text-text-3 max-md:hidden">Quick picks</li>
        {picks.map((p) => (
          <li key={p.href} className="shrink-0">
            <Link
              href={p.href}
              scroll={false}
              lang={p.local ? e.hreflang : undefined}
              className="inline-flex h-[34px] items-center gap-1.5 rounded-[10px] bg-[#f1f2f4] px-3 text-[13px] font-bold whitespace-nowrap text-text transition-colors hover:bg-[#e3e5e9] hover:text-text"
            >
              {p.dot ? <span aria-hidden="true" className={`size-1.5 rounded-full ${p.dot}`} /> : null}
              {p.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
