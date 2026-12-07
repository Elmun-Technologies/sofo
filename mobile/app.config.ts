/**
 * app.json + universal links (iOS) / app links (Android) for the production site, derived from
 * EXPO_PUBLIC_SOFO_API at build time. No https production origin (local dev) → no associated domain.
 * The site answers the matching files at /.well-known/* once APP_APPLE_TEAM_ID / APP_ANDROID_SHA256 are set.
 */
import type { ConfigContext, ExpoConfig } from "expo/config";

const LINK_PATHS = ["/tr/film", "/tr/dizi", "/us/movie", "/us/tv"];

function siteHost(): string | null {
  try {
    const u = new URL(process.env.EXPO_PUBLIC_SOFO_API ?? "");
    return u.protocol === "https:" && !/^(localhost|127\.|10\.|192\.168\.)/.test(u.hostname) ? u.hostname : null;
  } catch {
    return null;
  }
}

export default ({ config }: ConfigContext): ExpoConfig => {
  const host = siteHost();
  if (!host) return config as ExpoConfig;
  return {
    ...(config as ExpoConfig),
    ios: { ...config.ios, associatedDomains: [`applinks:${host}`] },
    android: {
      ...config.android,
      intentFilters: [
        {
          action: "VIEW",
          autoVerify: true,
          data: LINK_PATHS.map((pathPrefix) => ({ scheme: "https", host, pathPrefix })),
          category: ["BROWSABLE", "DEFAULT"],
        },
      ],
    },
  };
};
