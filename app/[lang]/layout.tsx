import { Spotlight } from "@/components/live/spotlight";
import { LiveTicker } from "@/components/live/live-ticker";
import { getLiveChanges } from "@/lib/queries/live";
import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { DemoBanner } from "@/components/demo-banner";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { Analytics } from "@/components/retention/analytics";
import { CookieBanner } from "@/components/retention/cookie-banner";
import { OnboardingModal } from "@/components/retention/onboarding-modal";
import { TabBar } from "@/components/tab-bar";
import { getServices } from "@/lib/catalog";
import { getEdition } from "@/lib/editions";
import { getMegaMenu } from "@/lib/queries/mega-menu";
import { manrope, nunito } from "@/lib/fonts";
import { DEMO_DATA, SITE_NAME, siteUrl, siteVerification } from "@/lib/site";
import "../globals.css";

// No build-time params (D1 isn't reachable during the build — ADR 0002). Returning [] still makes the
// segment ISR-cacheable: pages render on first request, then serve from cache. Unknown codes 404 below.
export function generateStaticParams() {
  return [];
}

export const viewport: Viewport = {
  themeColor: "#0a0b0d",
  colorScheme: "dark",
};

export const metadata: Metadata = {
  metadataBase: siteUrl(),
  title: { default: SITE_NAME, template: `%s · ${SITE_NAME}` },
  // Default social-card fields for pages without their own openGraph (catalog/hubs/static pages).
  // Title pages override this whole object with their per-title OG; Next auto-fills og:title,
  // og:description and og:url from the page's resolved title/description/canonical.
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    images: [{ url: "/og-default.png", width: 1200, height: 630, alt: "sofo — nerede izlenir?" }],
  },
  twitter: { card: "summary" },
  ...siteVerification(),
  ...(DEMO_DATA ? { robots: { index: false, follow: false } } : {}),
};

export default async function EditionLayout({ children, params }: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  const edition = getEdition(lang);
  if (!edition) notFound();
  const [all, menu, live] = await Promise.all([getServices(edition), getMegaMenu(edition), getLiveChanges(edition)]);
  const services = all.map((s) => ({ slug: s.slug, name: s.name, logoPath: s.logoPath }));

  return (
    <html lang={edition.hreflang} className={`${manrope.variable} ${nunito.variable}`}>
      <body className="flex min-h-dvh flex-col pb-[84px] md:pb-0">
        {/* Keyboard users must not tab through the whole mega menu on every page. */}
        <a href="#main-content" className="skip-link">
          İçeriğe geç
        </a>
        <DemoBanner />
        <SiteHeader edition={edition} menu={menu} services={services} />
        <LiveTicker items={live} edition={edition} logHref={edition.routes.newLeaving} />
        <main id="main-content" tabIndex={-1} className="grow">
          {children}
        </main>
        <SiteFooter edition={edition} />
        <TabBar routes={edition.routes} />
        <OnboardingModal
          edition={{ code: edition.code, countryName: edition.countryName, contentLang: edition.contentLang, coreServices: edition.coreServices, home: edition.routes.home }}
          services={services}
        />
        <CookieBanner privacyHref={edition.routes.privacy} />
        <Spotlight />
        <Analytics />
      </body>
    </html>
  );
}
