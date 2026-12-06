# Bundled fonts

These fonts are self-hosted so production builds do not need access to Google Fonts.
Both families are distributed under the SIL Open Font License 1.1; see the adjacent
`Manrope-OFL.txt` and `Nunito-OFL.txt` files.

- `Manrope-variable.ttf`: upstream `Manrope[wght].ttf`, weights 200–800, from
  <https://github.com/google/fonts/tree/main/ofl/manrope>.
  Git blob: `75274da58537d6123b14f2cd0c355ad4681fc2b3`.
- `Manrope-700.ttf`, `Manrope-800.ttf`: existing static fonts used by share cards.
- `Nunito-900.ttf`: existing static Nunito Black font used by the logo and share cards.
  Upstream: <https://github.com/google/fonts/tree/main/ofl/nunito>.

`lib/fonts.ts` loads WOFF2 subsets of the variable Manrope and static Nunito through
`next/font/local` (the TTFs above stay for share cards — satori cannot read WOFF2):

- `Manrope-variable.subset.woff2` (≈41 KB, wght 200–800 kept): Latin + Latin Extended-A/B
  (Turkish, Azerbaijani, Uzbek ʻ), every Cyrillic glyph Manrope has (Russian, Ukrainian, part of Kazakh/Uzbek — the rest falls back to the system font), spacing diacritics, general
  punctuation, super/subscripts, ẞ, currency, arrows, ≈ ≤ ≥ −, ✓ ✕.
- `Nunito-900.logo.woff2` (≈8 KB): Basic Latin only (logo wordmark and poster placeholder).

Rebuild (`pip install fonttools brotli`):

```
pyftsubset Manrope-variable.ttf --unicodes="U+0000-024F,U+0259,U+02BB-02BC,U+02C6-02DD,U+0300-0301,U+0303,U+0307-0308,U+0327,U+0400-04FF,U+1E80-1E85,U+1E9E,U+2000-206F,U+2070-209F,U+20A0-20CF,U+2100-2122,U+2190-21FF,U+2212,U+2248,U+2260-2265,U+2713,U+2715,U+FB01-FB02,U+FEFF,U+FFFD" --layout-features='*' --flavor=woff2 --output-file=Manrope-variable.subset.woff2
pyftsubset Nunito-900.ttf --unicodes="U+0020-007E,U+00A0" --layout-features='kern,liga' --flavor=woff2 --output-file=Nunito-900.logo.woff2
```
