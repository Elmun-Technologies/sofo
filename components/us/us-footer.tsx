import Link from "next/link";
import { ShieldCheckIcon, SparkleIcon } from "@/components/icons";
import { Logo } from "@/components/logo";
import { EDITIONS } from "@/lib/editions";
import { pdPaths } from "@/lib/queries/public-domain";
import { US_EDITION, usPaths } from "@/lib/us/edition";

/** The TR v3 footer (components/site-footer.tsx) for the US pages: dark island, Ask sofo strip, link columns. */
export function UsFooter() {
  const r = US_EDITION.routes;
  return (
    <footer className="theme-dark bg-[#0d0e11] text-[#c7cad1] [&_a:hover]:!text-[#ff7a47]">
      <div className="wrap flex flex-col gap-3 border-b border-hairline py-6 md:flex-row md:items-center md:gap-6">
        <p className="flex items-center gap-3 text-[17px] font-extrabold tracking-[-0.015em] text-white md:text-[19px]">
          <span className="inline-flex size-10 items-center justify-center rounded-full bg-orange text-[#111317]">
            <SparkleIcon className="size-5" />
          </span>
          Is it in Spanish? Ask sofo
        </p>
        <Link href={usPaths.search} className="inline-flex h-11 w-fit items-center rounded-button bg-orange px-5 text-sm font-extrabold text-[#111317] hover:bg-orange-hover md:ml-auto [&:hover]:!text-[#111317]">
          Ask a question
        </Link>
      </div>
      <div className="wrap grid gap-10 py-12 md:py-14 lg:grid-cols-[minmax(0,1fr)_auto] lg:gap-16">
        <div className="max-w-sm">
          <Link href={r.home} className="inline-block text-white" aria-label="sofo United States — home">
            <Logo className="text-[28px]" />
          </Link>
          <p className="mt-4 text-sm leading-relaxed text-text-2">
            Where a movie or series streams legally in the United States, and whether it has Spanish audio — as each service confirms it. sofo never hosts video and never
            links to pirate sites.
          </p>
          <p className="mt-5 inline-flex items-center gap-2 rounded-chip bg-text/5 py-1.5 pr-3.5 pl-2.5 text-xs font-bold text-text-2 ring-1 ring-hairline ring-inset">
            <ShieldCheckIcon className="size-4 text-available" />
            Legal services only · checked daily
          </p>
        </div>
        <nav aria-label="Footer" className="grid grid-cols-2 gap-x-10 gap-y-10 text-sm sm:grid-cols-4 lg:gap-x-16">
          <FooterCol heading="Browse">
            <Link href={r.movies}>Movies</Link>
            <Link href={r.series}>Series</Link>
            <Link href={r.anime}>Anime</Link>
            <Link href={r.kids}>Family</Link>
            <Link href={r.newLeaving}>New &amp; leaving</Link>
          </FooterCol>
          <FooterCol heading="Languages">
            <Link href={usPaths.spanish}>Spanish audio</Link>
            <Link href={r.subHub}>Spanish subtitles</Link>
            <Link href={usPaths.turkish}>Turkish series</Link>
          </FooterCol>
          <FooterCol heading="Free">
            <Link href={usPaths.free}>Free with ads</Link>
            <Link href={pdPaths.hub}>Free classics</Link>
            <Link href={`${r.movies}?offer=free`}>Free movies</Link>
          </FooterCol>
          <FooterCol heading="sofo">
            <Link href={usPaths.search}>Ask sofo</Link>
            <Link href={`${r.about}#how-we-verify`}>How it works</Link>
            <Link href={`${r.about}#contact`}>Contact</Link>
            <Link href={r.privacy}>Privacy</Link>
          </FooterCol>
        </nav>
      </div>
      <div className="border-t border-hairline">
        <div className="wrap flex flex-col gap-4 py-6 text-xs text-text-3 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-2">
            <span className="overline mr-1 text-text-3">Editions</span>
            <Link href={r.home} aria-current="page" className="inline-flex h-7 items-center gap-1.5 rounded-[8px] bg-white px-2.5 font-bold text-[#0d0e11]">
              <span aria-hidden="true" className="size-1.5 rounded-full bg-available" />
              United States
            </Link>
            {Object.values(EDITIONS).map((e) => (
              <Link key={e.code} href={e.routes.home} className="inline-flex h-7 items-center gap-1.5 rounded-[8px] px-2.5 font-bold ring-1 ring-[#30323a] ring-inset">
                {e.countryName}
              </Link>
            ))}
          </div>
          <p className="md:text-right">
            © {new Date().getFullYear()} sofo.tv · Metadata &amp; images: TMDB · Availability: Streaming Availability API · Public domain: Wikidata (CC0)
          </p>
        </div>
      </div>
    </footer>
  );
}

function FooterCol({ heading, children }: { heading: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col items-start gap-2.5 [&_a]:text-text-2 [&_a:hover]:text-text">
      <span className="overline mb-1.5 text-text-3">{heading}</span>
      {children}
    </div>
  );
}
