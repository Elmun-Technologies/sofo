import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { Logo } from "@/components/logo";
import { Analytics } from "@/components/retention/analytics";
import { CookieBanner } from "@/components/retention/cookie-banner";
import { manrope, nunito } from "@/lib/fonts";
import { pdPaths } from "@/lib/queries/public-domain";
import { DEMO_DATA, SITE_NAME, siteUrl } from "@/lib/site";
import "../globals.css";

/**
 * United States, first section: public-domain films (strategy 2026-12-06). The full US edition
 * (streaming services, Spanish audio) comes later under the same /us prefix.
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
            <Link href="/" aria-label="sofo — choose your edition">
              <Logo className="text-[24px] md:text-[26px]" />
            </Link>
            <nav aria-label="United States" className="flex items-center gap-1 text-[13px] font-semibold md:text-sm">
              <Link href={pdPaths.hub} className="rounded-full px-3 py-2 text-white/90 hover:bg-white/10 hover:text-white">
                Free classics
              </Link>
              <Link href="/" className="rounded-full px-3 py-2 text-white/60 hover:bg-white/10 hover:text-white">
                <span className="hidden sm:inline">United States · </span>change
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
              Films shown here are in the public domain in the United States (published 95+ years ago). Video plays from the Internet Archive; sofo never hosts video and
              never links to pirate sites. Status can differ in other countries.
            </p>
            <p>
              © {new Date().getFullYear()} sofo · Metadata &amp; images: TMDB · Data: Wikidata (CC0)
            </p>
          </div>
        </footer>
        <CookieBanner privacyHref="/tr/gizlilik" />
        <Analytics />
      </body>
    </html>
  );
}
