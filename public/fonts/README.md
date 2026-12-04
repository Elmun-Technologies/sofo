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

`lib/fonts.ts` loads the variable Manrope and static Nunito through `next/font/local`.
