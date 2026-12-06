import Link from "next/link";
import { CatalogMenu } from "@/components/catalog-menu";
import { FilmIcon, PinIcon, PlayIcon, SearchIcon, ShieldCheckIcon, SparkleIcon } from "@/components/icons";
import { Logo } from "@/components/logo";
import { MainNav } from "@/components/main-nav";
import { HeaderSearch } from "@/components/search/header-search";
import type { MegaMenuData } from "@/lib/queries/mega-menu";
import { pdPaths } from "@/lib/queries/public-domain";
import { US_EDITION, usPaths } from "@/lib/us/edition";

/**
 * The TR v3 header (components/site-header.tsx) for the US pages: dark utility strip → white main bar
 * (logo, orange Catalogue, search, icon actions) → category row. The US pages have no My list, alerts,
 * trailers or service pages yet, so those entries are left out instead of pointing at TR pages.
 */
export function UsHeader({ menu }: { menu: MegaMenuData }) {
  const r = US_EDITION.routes;
  const nav = [
    { href: r.newLeaving, label: "New & leaving", dot: "bg-red-500" },
    { href: r.movies, label: "Movies" },
    { href: r.series, label: "Series" },
    { href: r.anime, label: "Anime" },
    { href: usPaths.spanish, label: "Spanish audio", dot: "bg-dub" },
    { href: usPaths.turkish, label: "Turkish series" },
    { href: usPaths.free, label: "Free" },
    { href: pdPaths.hub, label: "Free classics" },
  ];

  return (
    <>
      <div className="theme-dark hidden bg-[#0d0e11] text-[13px] text-[#c7cad1] md:block [&_a:hover]:text-[#ff7a47]">
        <div className="wrap flex h-9 items-center gap-5">
          <Link href="/" className="inline-flex items-center gap-1.5 font-semibold text-white" title="Change country">
            <PinIcon className="size-4 text-[#ff7a47]" />
            United States
          </Link>
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheckIcon className="size-4 text-available" />
            Legal services only · checked daily
          </span>
          <span className="ml-auto flex items-center gap-5">
            <Link href={usPaths.search} className="inline-flex items-center gap-1.5">
              <SparkleIcon className="size-3.5 text-[#ff7a47]" />
              Ask sofo
            </Link>
            <Link href={pdPaths.hub}>Public Domain Day 2027</Link>
            <Link href={r.about}>How it works</Link>
          </span>
        </div>
      </div>

      <header className="sticky top-0 z-40 border-b border-hairline bg-white/95 backdrop-blur-xl">
        <div className="wrap flex h-16 items-center gap-3 md:h-[76px] md:gap-4">
          <Link href={r.home} aria-label="sofo United States — home" className="shrink-0 text-[24px] hover:text-text md:text-[28px]">
            <Logo className="" />
          </Link>
          <CatalogMenu
            data={menu}
            links={{ movies: r.movies, series: r.series, anime: r.anime, kids: r.kids, dubHub: r.dubHub, subHub: r.subHub, newLeaving: r.newLeaving, releases: r.releases, trailers: r.trailers, collections: r.collections }}
            services={[]}
            dubLabel="Spanish audio"
            subLabel="Spanish subtitles"
            lang="en-US"
            only={["movie", "tv", "anime", "dub", "sub", "new", "collections"]}
            labels={{ collections: "Turkish series" }}
          />
          <div className="hidden min-w-0 flex-1 md:block">
            <HeaderSearch action={r.search} />
          </div>
          <div className="ml-auto flex shrink-0 items-center gap-1 md:ml-2 md:gap-2">
            <Link href={r.search} aria-label="Ask sofo" className="inline-flex size-11 items-center justify-center rounded-full bg-surface text-text hover:bg-surface-2 md:hidden">
              <SearchIcon className="size-5" />
            </Link>
            <HeaderAction href={usPaths.free} label="Free" icon={<PlayIcon className="size-[19px]" />} />
            <HeaderAction href={pdPaths.hub} label="Classics" icon={<FilmIcon className="size-[21px]" />} />
          </div>
        </div>
        <div className="hidden border-t border-hairline md:block">
          <div className="wrap">
            <MainNav items={nav} />
          </div>
        </div>
      </header>
    </>
  );
}

function HeaderAction({ href, label, icon }: { href: string; label: string; icon: React.ReactNode }) {
  return (
    <Link href={href} aria-label={label} className="group flex flex-col items-center gap-0.5 px-1.5 text-text-2 hover:text-text md:min-w-[64px]">
      <span className="inline-flex size-11 items-center justify-center rounded-full bg-surface transition-colors group-hover:bg-surface-2 md:size-10">{icon}</span>
      <span className="hidden text-[11px] leading-none font-semibold md:block">{label}</span>
    </Link>
  );
}
