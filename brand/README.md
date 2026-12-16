# Zuu brand assets

Source files for the Zuu identity ("Ko'zlar" / Eyes direction). Use these files; never retype the logo in a font.

| Folder | What |
| --- | --- |
| `logo/` | Wordmark: primary (light bg), inverse (dark bg), on-orange, mono black, mono white |
| `symbol/` | The "eyes" (`uu` + pupils) on its own |
| `lockup/` | Sub-brand lockups: wordmark + descriptor pill (tv, cinema, toons, games, baby), light and inverse |
| `icon/` | App icons (iOS 1024, Play 512, Android adaptive foreground), favicon SVG/PNG, sub-brand icons |
| `corporate/` | Company-level lockups: Zuu Media and Zuu Studios (no pill), light and inverse |
| `social/` | Profile avatars for the main and sub-brand accounts |
| `tokens/` | Colour, font, radius, spacing and motion tokens (CSS + JSON) |

## Core rules

- Stroke width `x` is the base unit (26 in the 316×109 wordmark box). Clear space: `2x` on every side.
- Minimum size: wordmark 72 px / 18 mm wide; below that use the app icon. Icons ≤ 48 px use the bold favicon variant.
- Colours: Zuu Orange `#FF5A1F`, Ink `#111317`, Paper `#FFFFFF`. Orange is never used for text on white — use Orange deep `#C2410C`.
- Sub-brands: TV `#00C2A8`, Toons `#FFC21A`, Games `#7B61FF`, Baby `#6CCBFF`; Cinema uses Orange with a night (Ink) icon.
- Sub-brand on its own colour: Ink pill with the descriptor in the sub-brand colour.
- Fonts: Nunito 800/900 (display) and Inter 400–700 (text/UI), both SIL OFL. Manrope (current site font) lacks `ʻ` (U+02BB) and Uzbek Cyrillic `қ ғ ҳ`, so the site should migrate.

Pupils sit at `(169, 85)` and `(279, 85)`, `r = 12`, in the wordmark's coordinate system — keep `components/logo.tsx`, `app/icon.svg` and the OG renderers in sync with these files.
