/** Sofo v4 "Live cinema" tokens — the same values as the site (docs/design-system.md) and the app canvas. */
export const color = {
  page: "#0A0B0D",
  panel: "#131418",
  surface: "#1A1B20",
  raised: "#2C2E35",
  cinema: "#060708",
  glass: "rgba(22,23,27,0.82)",
  line: "rgba(255,255,255,0.08)",
  lineStrong: "rgba(255,255,255,0.14)",
  text: "#F5F6F8",
  text2: "#B6BAC4",
  text3: "#959BA7",
  orange: "#FF5A1F",
  accentText: "#FF8A5C",
  onOrange: "#111317",
  dub: "#6B9BFF",
  available: "#3DDC97",
  leaving: "#FBBF24",
  free: "#B197FC",
} as const;

export const radius = { card: 16, row: 22, panel: 28, sheet: 32, pill: 999 } as const;

/** Manrope for everything, Nunito 900 for the logo only. Loaded in src/app/_layout.tsx. */
export const font = {
  light: "Manrope_300Light",
  regular: "Manrope_400Regular",
  medium: "Manrope_500Medium",
  semibold: "Manrope_600SemiBold",
  bold: "Manrope_700Bold",
  heavy: "Manrope_800ExtraBold",
  logo: "Nunito_900Black",
} as const;

export const space = { page: 20, gap: 12, section: 28 } as const;

/** Bottom inset the floating tab bar needs (content scrolls under the glass). */
export const TAB_BAR_SPACE = 104;
