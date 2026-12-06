import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { SearchIcon } from "@/components/icons";
import { Logo } from "@/components/logo";
import { Analytics } from "@/components/retention/analytics";
import { CookieBanner } from "@/components/retention/cookie-banner";
import { manrope, nunito } from "@/lib/fonts";
import { pdPaths } from "@/lib/queries/public-domain";
import { usPaths } from "@/lib/us/edition";
import { DEMO_DATA, SITE_NAME, siteUrl } from "@/lib/site";
import "../globals.css";

/**
 * United States edition v0 (2026-12-06): US streaming title pages with Spanish audio, the Spanish-audio hub
 * and the public-domain section. A separate root layout (`<html lang="en-US">`); `[lang]` serves the editions.
 */
export const viewport: Viewport = { themeColor: "#ffffff", colorScheme: "light" };

export const metadata: Metadata = {
  metadataBase: siteUrl(),
  title: { default: SITE_NAME, template: `%s · ${SITE_NAME}` },
  openGraph: { type: "website", siteName: SITE_NAME, locale: "en_US", images: [{ url: "/og-default.png", width: 1200, height: 630, alt: "sofo — where to watch, legally" }] },
  twitter: { card: "summary" },
  ...(DEMO_DATA ? { robots: { index: false, follow: false } } : {}),
};

export default function UsLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-US" className={`${manrope.variable} ${nunito.variable}`}>
      <body className="bento-page flex min-h-dvh flex-col">
        <a href="#main-content" className="skip-link">
          Skip to content
        </a>
        <header className="bg-[#0d0e11] text-white">
          <div className="wrap flex h-16 items-center justify-between gap-4 md:h-[72px]">
            <Link href={usPaths.home} aria-label="sofo United States — home">
              <Logo className="text-[24px] md:text-[26px]" />
            </Link>
            <nav aria-label="United States" className="flex items-center gap-0.5 text-[13px] font-semibold whitespace-nowrap sm:gap-1 md:text-sm">
              <Link href={usPaths.spanish} className="rounded-full px-2.5 py-2 text-white/90 hover:bg-white/10 hover:text-white sm:px-3">
                Spanish<span className="hidden sm:inline"> audio</span>
              </Link>
              <Link href={usPaths.turkish} className="rounded-full px-2.5 py-2 text-white/90 hover:bg-white/10 hover:text-white sm:px-3">
                Turkish<span className="hidden sm:inline"> series</span>
              </Link>
              <Link href={usPaths.free} className="rounded-full px-2.5 py-2 text-white/90 hover:bg-white/10 hover:text-white sm:px-3">
                Free
              </Link>
              {/* Mobile: the free hub links the classics; no room for a fifth item. */}
              <Link href={pdPaths.hub} className="hidden rounded-full px-3 py-2 text-white/90 hover:bg-white/10 hover:text-white md:inline">
                Free classics
              </Link>
              <Link href={usPaths.search} aria-label="Ask sofo" title="Ask sofo" className="flex size-9 items-center justify-center rounded-full text-white/90 hover:bg-white/10 hover:text-white">
                <SearchIcon className="size-[18px]" />
              </Link>
              <Link href="/" className="rounded-full px-2.5 py-2 text-white/60 hover:bg-white/10 hover:text-white sm:px-3">
                <span className="hidden sm:inline">United States · </span>US<span className="sr-only"> — change country</span>
              </Link>
            </nav>
          </div>
        </header>
        <main id="main-content" tabIndex={-1} className="grow">
          {children}
        </main>
        <footer className="mt-10 bg-[#0d0e11] text-[#9aa0ab]">
          <div className="wrap grid gap-3 py-8 text-[13px] leading-relaxed md:grid-cols-[1fr_auto] md:items-end">
            <p className="max-w-[62ch]">
              sofo shows where a movie or series can be watched legally in the United States and in which audio and subtitle languages, as each service confirms them.
              We never host video and never link to pirate sites. Public-domain films play from the Internet Archive.
            </p>
            <p>
              © {new Date().getFullYear()} sofo · Metadata &amp; images: TMDB · Availability: Streaming Availability API · Public domain: Wikidata (CC0)
            </p>
          </div>
        </footer>
        <CookieBanner privacyHref="/tr/gizlilik" />
        <Analytics />
      </body>
    </html>
  );
}
