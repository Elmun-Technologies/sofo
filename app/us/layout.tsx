import { Spotlight } from "@/components/live/spotlight";
import type { Metadata, Viewport } from "next";
import { DemoBanner } from "@/components/demo-banner";
import { LiveTicker } from "@/components/live/live-ticker";
import { TabBar } from "@/components/tab-bar";
import { UsFooter } from "@/components/us/us-footer";
import { UsHeader } from "@/components/us/us-header";
import { Analytics } from "@/components/retention/analytics";
import { CookieBanner } from "@/components/retention/cookie-banner";
import { manrope, nunito } from "@/lib/fonts";
import { getLiveChanges } from "@/lib/queries/live";
import { getMegaMenu } from "@/lib/queries/mega-menu";
import { US_EDITION, usPaths } from "@/lib/us/edition";
import { DEMO_DATA, SITE_NAME, siteUrl, siteVerification } from "@/lib/site";
import "../globals.css";

/**
 * United States edition v0 (2026-12-06): US streaming title pages with Spanish audio, the Spanish-audio hub
 * and the public-domain section. A separate root layout (`<html lang="en-US">`); `[lang]` serves the editions.
 */
export const viewport: Viewport = { themeColor: "#0a0b0d", colorScheme: "dark" };

export const metadata: Metadata = {
  metadataBase: siteUrl(),
  title: { default: SITE_NAME, template: `%s · ${SITE_NAME}` },
  openGraph: { type: "website", siteName: SITE_NAME, locale: "en_US", images: [{ url: "/og-default.png", width: 1200, height: 630, alt: "sofo — where to watch, legally" }] },
  twitter: { card: "summary" },
  ...siteVerification(),
  ...(DEMO_DATA ? { robots: { index: false, follow: false } } : {}),
};

export default async function UsLayout({ children }: { children: React.ReactNode }) {
  const [menu, live] = await Promise.all([getMegaMenu(US_EDITION), getLiveChanges(US_EDITION)]);
  return (
    <html lang="en-US" className={`${manrope.variable} ${nunito.variable}`}>
      <body className="bento-page flex min-h-dvh flex-col pb-[84px] md:pb-0">
        <a href="#main-content" className="skip-link">
          Skip to content
        </a>
        <DemoBanner />
        <UsHeader menu={menu} />
        <LiveTicker items={live} edition={US_EDITION} logHref={usPaths.newLeaving} />
        <main id="main-content" tabIndex={-1} className="grow">
          {children}
        </main>
        <UsFooter />
        <TabBar routes={US_EDITION.routes} free={usPaths.free} />
        <CookieBanner privacyHref="/tr/gizlilik" />
        <Spotlight />
        <Analytics />
      </body>
    </html>
  );
}
