import localFont from "next/font/local";

// Keep builds independent of Google Fonts availability. The variable font also includes
// the 800 weight used by DS4 headings, without synthesizing bold from a 700 font.
// Web files are WOFF2 subsets (Latin + Latin Extended incl. Turkish, Cyrillic, punctuation,
// arrows, ✓/✕): 41 KB instead of the 165 KB TTF. The TTFs stay for share cards (satori).
// Rebuild: see public/fonts/README.md.
export const manrope = localFont({
  src: "../public/fonts/Manrope-variable.subset.woff2",
  weight: "200 800",
  style: "normal",
  variable: "--font-manrope",
  display: "swap",
});

/** Logo only (Nunito Black 900), Basic Latin subset — 8 KB instead of 125 KB. */
export const nunito = localFont({
  src: "../public/fonts/Nunito-900.logo.woff2",
  weight: "900",
  style: "normal",
  variable: "--font-nunito",
  display: "swap",
});
