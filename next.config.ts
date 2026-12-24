import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";
import type { NextConfig } from "next";
import { editionRewrites } from "./lib/editions";
import { EMBED_HEADERS, SECURITY_HEADERS, STATIC_CACHE_RULES } from "./lib/http/security-headers";

const EDITION_ROUTING = editionRewrites();

const nextConfig: NextConfig = {
  images: {
    // Production: TMDB's CDN serves every size (lib/image-loader.ts) — no server-side resizing.
    loader: "custom",
    loaderFile: "./lib/image-loader.ts",
    // Fewer srcset candidates → smaller HTML (139 images on the home page).
    deviceSizes: [640, 828, 1080, 1280, 1920],
    imageSizes: [48, 96, 128, 256, 384],
    remotePatterns: [{ protocol: "https", hostname: "image.tmdb.org", pathname: "/t/p/**" }],
  },
  // Prisma ships workerd-specific builds; OpenNext patches them when they stay external.
  serverExternalPackages: ["@prisma/client", ".prisma/client"],
  // Dev only: allow opening the dev server via 127.0.0.1 and an optional preview host (comma-separated).
  allowedDevOrigins: ["127.0.0.1", ...(process.env.DEV_ALLOWED_ORIGINS?.split(",").filter(Boolean) ?? [])],
  poweredByHeader: false,
  // Localized edition paths (/en/movie/…) → the app's folders (/en/film/…); see lib/editions.ts.
  async rewrites() {
    return { beforeFiles: EDITION_ROUTING.rewrites, afterFiles: [], fallback: [] };
  },
  async redirects() {
    return EDITION_ROUTING.redirects.map((r) => ({ ...r, permanent: true }));
  },
  async headers() {
    return [
      { source: "/((?!embed/).*)", headers: [...SECURITY_HEADERS] },
      { source: "/embed/:path*", headers: [...EMBED_HEADERS] },
      ...STATIC_CACHE_RULES.map(({ source, value }) => ({ source, headers: [{ key: "Cache-Control", value }] })),
    ];
  },
  experimental: {
    // Multiple root layouts ((editions), [lang], admin) → one 404 for unmatched URLs.
    globalNotFound: true,
  },
};

if (process.env.NODE_ENV === "development") {
  // `next dev` gets the local D1 binding (env.DB) from Wrangler — same database as `pnpm db:seed`.
  initOpenNextCloudflareForDev({ configPath: "./freebuff.wrangler.jsonc" });
}

export default nextConfig;
