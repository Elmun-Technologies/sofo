import localFont from "next/font/local";

// Keep builds independent of Google Fonts availability. The variable font also includes
// the 800 weight used by DS4 headings, without synthesizing bold from a 700 font.
export const manrope = localFont({
  src: "../public/fonts/Manrope-variable.ttf",
  weight: "200 800",
  style: "normal",
  variable: "--font-manrope",
  display: "swap",
});

/** Logo only (Nunito Black 900). */
export const nunito = localFont({
  src: "../public/fonts/Nunito-900.ttf",
  weight: "900",
  style: "normal",
  variable: "--font-nunito",
  display: "swap",
});
