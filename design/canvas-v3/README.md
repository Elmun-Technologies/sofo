# Canvas v3 generator

Source of the v3 "Cinema bento" design canvas (https://claude.ai/artifact/33GnGBsafVNxtQBbEfqiui):
72 boards on 12 pages. The canvas is the reference for building the remaining pages once the founder
approves them; it is not part of the app build.

- `lib.mjs` — tokens, sample title data, icons and shared pieces (header/footer shells, posters, pills, bento panels).
- `pages-*.mjs` — one module per page group; `groups.mjs` / `pages-more.mjs` list the boards.
- `notes.mjs` — sticky notes (data sources, index/noindex rules) placed next to each row.
- `build.mjs` — renders every board to `../project/*.dc.html` and measures heights with Playwright (`sizes.json`).
- `index.mjs` — writes `../project/canvas.json` (rows, titles, notes). `pub.py` lists files for publishing.

Run from a scratch folder that has `gen/` (these files) and an empty `project/`: `node gen/build.mjs && node gen/index.mjs`.
Sample data in the mockups is illustrative; the live pages must use real data only (CLAUDE.md).
