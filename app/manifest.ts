import type { MetadataRoute } from "next";
import { SITE_NAME } from "@/lib/site";

/** Web app manifest: name and icons for "Add to Home Screen" and Android. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${SITE_NAME} — where to watch`,
    short_name: SITE_NAME,
    description: "Where to watch any movie or series legally — with audio and subtitle languages.",
    start_url: "/",
    display: "browser",
    background_color: "#ffffff",
    theme_color: "#FF5A1F",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
