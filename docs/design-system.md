# Sofo design system — v4 "Live cinema" (2026-12-07, current)

Founder brief (2026-12-06): the v3 light bento "looked fake" — the market is crowded and only a strong,
systematic, *alive* UX wins; keep the QClay structure, make it feel like a real product (reference: the
founder's dark mobile apps — near-black surfaces, rounded graphite cards, white pill actions, one accent
colour, floating glass tab bar, full-bleed imagery). v4 keeps every v3 layout and component and changes
the material and the motion.

## Tokens (app/globals.css `@theme`)

- **Dark-first.** `page #0A0B0D` (html background), `panel #131418` (`bento` and `bento-stack > .wrap`, with a
  5 % white inset rim), `cinema #060708` (dark islands → `bg-cinema island`: deepest black + 7 % rim + drop
  shadow). Surfaces `#1A1B20 / #222329 / #2C2E35`, hairlines white 8 % / 16 %.
- **Text.** `text #F5F6F8`, `text-2 #B6BAC4`, `text-3 #959BA7` (≥ 4.5:1 on panel and every surface).
  `accent-text #FF8A5C` (orange as text). Semantic: dub `#6B9BFF`, available `#3DDC97`, leaving `#FBBF24`,
  free `#B197FC`. Pastel tile tints became dark washes (`#1E1833` violet, `#0F2A1C` green, `#2A210D` amber,
  `orange-deep #241109`).
- **Actions.** Orange stays the only CTA colour (dark text `#111317`). Neutral primary = white pill
  (`bg-text text-ink`), active segments/tabs = white pill; inactive = `bg-surface`.
- `theme-dark` still exists (deeper base) for islands; `bento-page` adds the ambient glow (orange top-left,
  blue top-right radial washes). `glass` = graphite 78 % + blur. Viewport `themeColor #0A0B0D`, `color-scheme: dark`.
- Never hard-code light fills (`bg-white`, `#F1F2F4`, `#111317` as a background): use tokens so islands,
  panels and future light editions keep working. White is allowed for pill actions and edition chips only.

## Life (motion and real-time)

1. **Live ticker** (`components/live/live-ticker.tsx`, `lib/queries/live.ts`): under the header on every
   TR and US page — the latest real `availability_event` lines (added / + dub / + subtitles / leaving / left,
   edition language only, one per title × type), slow marquee, pauses on hover/focus, static under reduced
   motion, hidden with fewer than 3 events. The "LIVE" label links to New & leaving. Data only — no invented
   activity.
2. **Scroll reveal**: `bento-stack` children, `.bento` panels and `.reveal` rise into place via CSS view
   timelines (transform only — never opacity, so content and contrast audits stay intact).
3. **Ken Burns** (`kenburns`): the active hero slide and title-page backdrops drift slowly (18 s).
4. **Poster lift**: cards rise 4 px with an orange glow on hover (fine pointers only).
5. **Spotlight** (`components/live/spotlight.tsx`): a soft light follows the cursor over panels
   (desktop, fine pointer, motion allowed).
6. **Floating tab bar**: mobile tabs are a glass pill 10 px above the bottom edge; the active tab is a
   lit cell with an orange icon. The sticky title CTA floats above it. Body padding 84 px on phones.
7. **Onboarding**: split heading with the last word in orange, orange progress and radio states, panel
   with an orange glow; all dialogs use the same panel.
8. Everything respects `prefers-reduced-motion`.

Verified (2026-12-07): unit 403, E2E 104/104, demo smoke 98/98, Lighthouse mobile a11y 100 on home, film,
series, dub hub, /us, /us/spanish-audio; perf 75–96 (demo images), CLS 0; 16 page types re-checked
on desktop, no overflow.

---

# Archive: v3 "Cinema bento" (2026-12-05) — layouts still current, colours superseded by v4

Founder brief (2026-12-04/05): the site must look global and dense, with as much as possible on the first desktop
screen. Style source: the QClay capabilities deck (light display type with one bold word, rounded bento
panels, black cinema islands, outline numerals, pill tags, round arrow buttons). Approved mockup (v3):
https://claude.ai/artifact/33GnGBsafVNxtQBbEfqiui (desktop 1440 + mobile 390). DS4 structure (Catalogue
mega-menu, filter sidebar, title tabs) stays; v3 changes the look. Rolled out page by page: **home, header
and footer first**; title page, catalogue and search follow after their mockups are approved.

## Principles

1. **Grey page, rounded panels.** Bento pages use `bento-page` (`--color-page #EEF0F3`) with white `bento`
   panels (radius 24 px phones / 28 px from md), even 10 px (phone) / 16 px (md+) gaps, max width 1376.
2. **Black cinema islands.** Hero bento, trailers, anime and the platform intro are `theme-dark` blocks on
   `#0D0E11`, inner cards `#17181C`, rows separated by `#25262C`.
3. **Split headings.** `text-split`: weight 300, tracking −0.045em, one `<b>` word at 800
   ("Top 10 in **Türkiye**", "Never miss **a dub.**"). Section titles inside panels stay 800.
4. **Outline numerals** (`numeral-outline`) for Top 10 ranks; light `01`–`04` counters on feature cards.
5. **Round orange arrow** (`SeeAll`) instead of text-only "See all"; label hidden on phones in panel headers.
6. **Real data only, no counts** (CLAUDE.md): Trending = TMDB popularity among titles with a confirmed dub;
   Live changes = `availability_event` (added, audio/subtitle added in the edition language, leaving,
   removed); Last chance = active offers with `leavingAt`; Coming to digital = release tracker. A block
   without data is not rendered. No "Ask Sofo" entry until that search exists.
7. Orange = action, language = badge, never guess — unchanged from DS4.

## Home (app/[lang]/page.tsx, components/home/bento.tsx)

Cinema bento (carousel with thumbnail strip + progress, `HeroCarousel`; "Trending with türkçe dublaj" tabs;
Last chance; Live changes) → 10 colour category tiles → Top 10 (Movies/Series tabs, `SegmentTabs`) →
Platforms (dark intro + 5 cards: price from, offer type, 3 posters) → Just dubbed / New this week panels →
4 feature cards → New trailers (dark) → Anime + Kids pair → My services → Coming to digital + Collections →
Why sofo pills → orange alerts panel + TR SEO copy. Hero CTA "Watch on <service>" is the deterministic short
answer's cheapest streaming offer (`computeShortAnswer`), tracked through `OutboundLink`.
Only the first hero backdrop is in the HTML; the next one warms after it loads, the rest on demand.

## Rollout status (2026-12-06)

All pages are on v3 (founder approved the full canvas, 72 boards). Patterns:

- **Title pages** (`components/title/title-page.tsx`, season page): black hero island (poster, split facts,
  short answer in a glass card, "Where to watch" offer cards — cheapest highlighted orange), white sticky tab bar
  (`TitleTabs` with the outbound CTA on lg+), bento rows 7/5: audio & subtitles + follow · seasons · history +
  change log · about + cast · dark trailers · questions · watch order · more like this.
- **Catalogue** (`components/catalog/catalog-page.tsx`): split H1 + type switcher, dark picture genre tiles,
  white filter panel (dark checkboxes), toolbar panel (active pills or quick picks + sort), grid panel, about panel.
- **Search** (`app/[lang]/ara/page.tsx`): header panel, black top-result island, "More matches" panel.
- **Everything else**: `bento-page` + `bento-stack`. Direct `wrap` children of `bento-stack` render as white
  panels (24/28 radius, 16/28 gutters); `section-y` padding shrinks to 20/28; breadcrumbs stay bare; a leading
  `rule` is hidden; blocks with their own `bg-*` or `theme-dark` keep their fill. New pages should compose
  panels explicitly (`bento` + `BentoHead`) rather than rely on the legacy mapping.
- Headings: `BentoHead` (light words + one `<b>`); `ValueHero`/`EditorialHero` render the grey second half
  of a title as the bold word.

## Header / footer

Utility strip is dark (`#0D0E11`, links hover `#FF7A47`); main bar white; footer is a dark island
(`theme-dark`), editions as chips. Mobile header keeps logo + search/alerts/list icons (Search is also in
the tab bar; no Main nav landmark on phones — E2E relies on it).

---

# DS4 "Sofo Market" (2026-11-25) — structure still current, look superseded by v3

Founder brief (2026-11-25): DS3 read as "a Netflix template". References: **santehnika-online.ru** (structure
and mechanics of a big catalogue store — "a movie is the product") and **ivi.ru** (cinema accents, language
badges). Screens studied: santehnika home, Каталог mega-menu, search suggestions, Акции grid, Black Friday
and design-solution pages; ivi home, Movies catalogue (filter panel), title pages, Bloggers.

## Principles

1. **Light store, cinema islands.** White page, soft grey surfaces (`#F3F5F9`), graphite text. Dark
   "cinema" blocks only where imagery leads: the title hero and the home Top 10 shelf (`theme-dark`
   utility re-points the colour tokens inside the block).
2. **Catalogue mechanics first** (santehnika): utility strip → main bar (logo, orange **Catalogue**
   mega-menu, filled search with an orange button, icon actions) → category row. Catalogue pages have
   breadcrumbs, H1 + count, picture genre tiles, a **left filter panel** (checkbox links with counts) and an
   inline sort bar. Search suggestions add **Category / Platform** rows.
3. **A title is a product.** Hero = poster, facts, the short answer and the "Where to watch" box (the
   buy box); below, sticky **tabs** (Description · Audio & subtitles · Seasons · Trailers · History · Questions).
4. **Language is the badge** (ivi). Poster badges are small solid pills: `türkçe dublaj` blue `#2563EB`,
   `altyazı` grey `#4B5563`, New green `#16A34A`, Leaving orange `#EA580C`, Free violet `#7C3AED`.
5. **Orange = action.** Sofo Orange `#FF5A1F` for Catalogue, search submit, hero CTA and the outbound
   "Watch on <service>"; dark text on orange (AA). Primary neutral button = graphite fill, white text.
6. **Bold, compact type.** Manrope 700/800 headings (`text-display/h1/h2` 800, tracking −0.03em),
   400/500 body. Real weights (no remap).
7. **Never guess** (unchanged): unknown language = "not confirmed"; every availability shows `checked_at`.

## Tokens (app/globals.css)

- Light: `ink #FFFFFF` (page) · `ink-2 #F8F9FC` · `surface #F3F5F9` · `surface-2 #EAEDF3` · `surface-3 #DDE1EA`
  · `hairline` rgb(21 23 28 / .08) · `text #15171C` · `text-2 #586070` · `text-3 #8A909D`.
- `theme-dark` scope: `ink #0F1013`, `surface #1C1D22`, text white — for cinema islands only.
- Radii: button/input 12 · poster 10 · card 16 · panel 20 · hero 20 · chips/badges full pill.
- Header heights: utility 36 (md+) · main bar 64/76 · category row 44 → sticky offset 120 px (md).

## Components added in DS4

`components/catalog-menu.tsx` (mega-menu, data `lib/queries/mega-menu.ts`), `components/catalog/filter-sidebar.tsx`,
`components/title/title-tabs.tsx`, `components/home/{category-tiles,leaving-card,dark-shelf,feature-bento}.tsx`.

---

# (Archive) DS3 "cinema" (2026-11-24) — superseded by DS4 above

Founder brief (2026-11-24): the DS2 build read as "cartoonish and simple". Brand stays (Sofo Orange, Manrope, Nunito Black logo). Tokens live in `app/globals.css` (`@theme`).

## Direction (2026-11-24, revised): "clean"

The first DS3 pass (violet-tinted, tight radii, heavy weights) still felt toy-like. Founder references:
the QClay agency deck (airy, oversized light type, pill controls, big rounded bento surfaces, generous
whitespace, thin hairline rules, outlined pill tags) and ivi.ru (imagery-led dark catalogue). Product
remains a dark cinema UI, but typography, radii and chrome now follow that clean, editorial language.

## Principles

1. **Imagery carries the page, chrome is almost invisible.** Near-black neutral surfaces (no tint), 1 px alpha hairlines, no shadows on panels, no glow blobs, no gradients behind text.
2. **Type does the design.** Large, light, tightly-tracked headlines (weight 500, -0.04em). Body 400/500. Small labels 500. Never bold-heavy. Numerals can be oversized and light (`numeral`).
3. **Pills and bento.** Every control is a pill (`rounded-full`): buttons, chips, tags, inputs-with-search. Containers are big soft rounded blocks (card 20, panel 24, hero 28) separated by 8–16 px gaps, like a bento grid; use them to group content rather than lines.
4. **Colour is meaning, used sparingly.** White is the primary action (white pill, black text). Sofo Orange is reserved for the **outbound "Watch on <service>" action**, the logo and nothing else. Semantic colours (dub `#3B82F6`, available `#4ADE80`, leaving `#FBBF24`, free `#A78BFA`) appear only as 6 px dots, thin outlines and text — never solid fills (exception: none).
5. **Whitespace is a feature.** Section rhythm 56–96 px on desktop (`section-y` is the minimum). Fewer elements per screen, each with room.
6. **Facts on demand.** Resting cards are quiet; hover reveals score/year/genres/languages.
7. **Never guess.** Unknown language = "not confirmed" (leaving tone). Every availability shows `checked_at`.
8. **Editorial details.** Thin `rule` dividers with a heading beneath, section counters ("01."), outlined `tag` labels, arrow-in-circle links, a one-line intro paragraph per section.

## Tokens

- Neutrals: `ink #09090B` (page), `ink-2 #0D0D0F`, `surface #131316`, `surface-2 #1B1B1F`, `surface-3 #26262B`; borders `hairline` (white 7%) and `hairline-strong` (white 14%). Text `text` / `text-2 #A3A3AD` / `text-3 #70707A`.
- Radii: poster 12 · input 14 · card 20 · panel 24 · hero 28 · chip/button/tag `rounded-full`.
- Weights are remapped: `font-medium` 500, `font-semibold` 500, `font-bold` 600, `font-extrabold` 600 (700+ never; 800 is the logo only). Prefer `font-medium` for UI and `font-semibold` for emphasis.
- Type scale utilities: `text-display` (500, up to 76 px), `text-h1`, `text-h2`, `text-h3`, `overline`, `numeral`.
- Focus ring: 2 px white. Selection: white on black.
- Motion: `ease-out` 150–300 ms. `animate-fade-up`, `animate-pop-in`, `animate-sheet-up`. Reduced motion honoured globally.

## Utilities (`app/globals.css`)

| Utility | Use |
| --- | --- |
| `wrap` | Page container (max 1360, gutters 16 / 28). |
| `section-y` | Minimum vertical rhythm; prefer `py-10 md:py-20` between major sections. |
| `text-display` `text-h1` `text-h2` `text-h3` `numeral` | Type scale. One `text-h1` (or `text-display`) per page. |
| `overline` | Small caps label; always with `lang="en"` (html lang is `tr`: "i" → "İ"). |
| `tnum` | Tabular numbers for prices, dates, counts. |
| `panel` / `card` / `card-hover` | Big bento surface (24 r) / card (20 r) / interactive hover. No shadow. |
| `rule` | 1 px divider. |
| `tag` | Outlined pill label (non-interactive). |
| `glass` | Sticky bars over content. |
| `field` | Inputs, selects, textareas (14 r, white focus ring). |
| `link` | Inline text link. |
| `no-scrollbar` | Horizontal scrollers. |
| `prose-sofo` | Long-form copy. |

## Components

- `components/ui/button.tsx` — `buttonClass(variant, size)`: `primary` (white pill), `accent` (orange — outbound only), `secondary` (white/10), `ghost` (outline), `glass` (on imagery), `quiet`; sizes `lg` 52 / `md` 44 / `sm` 36. `iconButtonClass(size, tone)` is a round icon button.
- `components/ui/chip.tsx` — outlined pill chips; active = white fill.
- `components/ui/badges.tsx` — poster badges are monochrome glass pills with one semantic dot (`DubBadge`, `SubBadge`, `NewBadge` = white, `LeavingBadge`, `FreeBadge`, `MutedBadge`); `Pill tone=…` is an outlined pill; `LangMark`.
- `components/ui/section-header.tsx`, `poster-card.tsx`, `poster-row.tsx` (`Rail`), `poster-grid.tsx`, `poster-image.tsx`, `quick-save.tsx`, `page-hero.tsx`, `empty-state.tsx`, `breadcrumbs.tsx`, `checked-at.tsx`, `service-logo.tsx`.
- `components/icons.tsx` — one stroke icon set. No emoji, no glyph arrows in UI.
- `components/home/promo-slider.tsx`, `components/retention/dialog.tsx` (modal / bottom sheet).

## Layout

- Breakpoints: xs 360 (3 posters) · sm 480 (4) · md 768 (5) · lg 1024 (6) · xl 1280 (7, max 1360).
- < md: bottom tab bar (58 px + safe area); filters and modals are bottom sheets; title page has a sticky CTA above the tab bar.
- Touch targets ≥ 44 px (`md` buttons, `iconButtonClass("md")`); `sm` (36) only in dense desktop rows.
- Contrast: body text ≥ 4.5:1. `text-3` only for meta ≥ 12 px. White on orange only ≥ 18 px bold or the logo.

## Page patterns

- **Home** — promo slider → search (h1) → Top 10 → service tiles → language cards → rails → collections → subscribe.
- **Title** — full-bleed backdrop hero: poster · title/meta/language pills · *the short answer* + CTA · where-to-watch panel; fact strip; two columns (content + sticky aside: follow, details).
- **Listings / hubs** — `PageHero` → filters (chips or sidebar) → `PosterGrid`.
