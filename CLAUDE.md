# Sofo (Global Movie Search) — CLAUDE.md

Loyihaning yagona bilim manbai. Muhim qaror o'zgarsa — shu fayl va Notion "Qarorlar jurnali" birga yangilanadi.

## Overview

Legal "qayerda ko'rish" gidi: film yoki serialni qaysi legal servisda, qaysi davlatda va **qaysi audio/subtitr tilida** ko'rish mumkinligini ko'rsatadi. Film fayllarini saqlamaymiz, pirat manbalarga havola bermaymiz.

- Pozitsiya: TR-first "Türkçe dublaj rehberi", EN — ikkinchi navbatda (long-tail).
- Lokal SEO (founder qarori, 2026-11-03): davlat/til bo'yicha edition (/tr, /fr, /us...). Har editionda o'sha davlat katalogi, mahalliy nomlar va mahalliy til atamalari (TR: "türkçe dublaj/altyazı"; FR: VF, VOSTFR; US: "Spanish audio"). IP bo'yicha avto-redirect yo'q — faqat taklif banneri; hreflang majburiy.
- Dizayn modeli: IVI tuzilmasi (karusel, kayfiyat qatorlari, belgilar, katalog filtrlari), lekin qidiruv birinchi o'rinda va brend bizniki. To'liq ko'rish — faqat platformaning o'zida.
- UI tili (founder qarori, 2026-11-02): default — ingliz tili, sayt ko'p tilli (til tanlagich: EN, TR, ES, DE, FR, PT, RU, AR, UZ...). Kontent sahifalari tillar bo'yicha bosqichma-bosqich (avtomatik tarjima matni yo'q).
- Wedge: audio/dublaj tili bo'yicha qidiruv — JustWatch va boshqalar bu ma'lumotni bermaydi.
- Kanal: SEO (Google). Asosiy KPI: indekslangan sifatli sahifalar va organik tashrif.
- Task boshqaruvi: Notion "Global Movie Search — HQ" → Master Tasks (TASK-xxx).

## Goals (MVP, 90 kun)

- 500 sahifa (TR 411 + EN 89), bosqichma-bosqich indeksatsiya: 100 → 250 → 500.
- 90-kun gate: 4 000+ indekslangan sahifa yoki rejaga mos, 50 000+ oylik organik tashrif, 10%+ outbound click.

## Business rules

1. Faqat legal servislarga havola. Pirat sayt, torrent, "izle" ko'zgu saytlariga havola — **taqiqlangan**.
2. Har bir availability yozuvida `checked_at` bo'ladi va sahifada ko'rsatiladi.
3. Audio/subtitr ma'lumoti faqat manbada tasdiqlangan bo'lsa ko'rsatiladi; noma'lum bo'lsa "ma'lumot yo'q", taxmin qilinmaydi.
4. Sahifa faqat sifat mezonidan o'tsa indekslanadi (kamida 1 ta tasdiqlangan availability + metadata to'liq); aks holda `noindex`.
5. Monetizatsiya MVP'da yo'q (founder qarori, 2026-11-02). Outbound click tracking esa birinchi kundan bor.
6. Sport kontenti — MVP doirasidan tashqarida.

## Tech stack

Qaror va sabablar: `docs/adr/0001-tech-stack.md`, `docs/adr/0002-cloudflare-d1.md` (2026-11-06), **`docs/adr/0003-self-host-coolify.md` (2026-11-25, production)**.

- Next.js (App Router, ISR), TypeScript
- **Cloudflare D1 (SQLite) + Prisma 7 (`@prisma/adapter-d1`)** — ADR 0002
- Hosting: **Coolify (founder serveri, Docker)** — `Dockerfile`, SQLite fayl `/data/sofo.db` (ADR 0003). Zaxira yo'l: Freebuff Sites (Workers + D1) — `deploy/freebuff-site.json`
- DB tanlovi: `SOFO_SQLITE_PATH` bor → better-sqlite3 adapter (self-host); yo'q → D1 binding (`lib/runtime.ts`)
- Ingest: Node/TypeScript skriptlar; production'ga `pnpm ingest:push` → `POST /api/ingest` (Bearer `INGEST_TOKEN`), GitHub Actions har kuni (`.github/workflows/ingest.yml`)
- Qidiruv: TypeScript trigram reyting (`lib/search.ts`), alohida dvigatelsiz
- Analytics: GA4 + Google Search Console

## Data sources (TASK-004 qarori)

| Ma'lumot | Manba | Holat |
| --- | --- | --- |
| Availability + audio/subtitr | Streaming Availability API (Movie of the Night) | API kaliti kutilmoqda |
| Metadata, posterlar | TMDB API | Tijoriy foydalanish uchun shartnoma kerak (TASK-005) |
| Zaxira availability | Watchmode | Ixtiyoriy |
| **Ishlatilmaydi** | TMDB watch providers, JustWatch API | JustWatch'ga qaramlik va majburiy atributsiya |

## Folder structure

```
/app                 Next.js routes: (editions)/ → "/", [lang]/ → editions
/components          shared UI (header, footer, tab bar, logo)
/lib                 domain logikasi, db client, editions, seo, sources
/prisma              schema.prisma (27 model, validate ✓), migrations
/scripts/ingest      metadata va availability ingest
/scripts/seo         sitemap, indeksatsiya rejasi
/docs                PRD.md (v2), data-model.md, adr/
/data                seed va indeksatsiya ro'yxatlari (CSV)
```

## URL conventions

- `/{lang}/{type}/{slug}` — title sahifa. `type`: `film` | `dizi` (tr), `movie` | `tv` (en).
- `/tr/turkce-dublaj/{liste-slug}` — ro'yxat sahifalari.
- `/{lang}/{service}` — platforma sahifasi. MVP (2026-11-25, TASK-006 natijasi): Netflix, Prime Video, Disney+, HBO Max, Crunchyroll — ma'lumot manbasi borlar. TOD, tabii, Exxen, Gain — manba topilguncha olib turildi (`lib/editions.ts` coreServices).
- UI: dark kino uslubi (Netflix/Kinopoisk/JustWatch/Letterboxd g'oyalari). Dizayn canvas'i: https://claude.ai/artifact/QjjfE8kYPKjasiVwjSFEUS
- Har bir title sahifasida `hreflang` (tr, en, x-default).
- Slug: lotin, kichik harf, defis; TR harflari transliteratsiya (ç→c, ğ→g, ı→i, ö→o, ş→s, ü→u).

## Design v4 "Live cinema" (2026-12-07 — v3 ranglari o'rniga)

Founder (2026-12-06): v3 och bento "soxta" ko'rindi — raqobat kuchli, saytni jonli qilib qayta qur (savolsiz). v3 tuzilmasi va komponentlari qoladi; material va harakat o'zgardi. To'liq qoidalar: `docs/design-system.md` (v4).
- Dark-first tokenlar: page #0A0B0D, panel #131418 (`bento`), kino orollari `bg-cinema island` (#060708 + rim), text-2 #B6BAC4, text-3 #959BA7 (AA), accent-text #FF8A5C. Hard-code och rang (`bg-white`, `#F1F2F4`) taqiqlangan — tokenlar; oq faqat pill tugma/tab va edition chip.
- Jonlilik: sitewide **Live ticker** (`components/live/live-ticker.tsx` + `lib/queries/live.ts`, faqat haqiqiy `availability_event`, 3 tadan kam bo'lsa yo'q), scroll reveal (faqat transform — opacity emas, aks holda Lighthouse kontrast xatosi), Ken Burns hero/backdrop, poster lift + to'q sariq glow, pointer spotlight (`components/live/spotlight.tsx`), suzuvchi shisha mobil tab bar (body pb 84px, sticky CTA undan yuqorida), onboarding aksenti. Hammasi `prefers-reduced-motion`ni hurmat qiladi.
- **Mobil ilova dizayni (2026-12-07, A→Z, `mobile/` da qurilgan — pastda "App API v1 + mobile app"):** https://claude.ai/artifact/UxgzuazYARHsSENtFYMuFp — 23 board: splash, foto onboarding, mamlakat+audio, servislar, alert ruxsati, Tonight (bosh), qidiruv, Ask sofo javobi, Browse, Türkçe dublaj hub, New & leaving kalendari, title (qisqa javob + sticky CTA), Where to watch sheet, til matritsasi + tarix, share karta, My list, Alerts inbox, Me/sozlamalar, mamlakat/til sheet, bo'sh/offline/tekshirilmagan holatlar, push + widgetlar, dizayn tizimi, TabBar komponenti. Ilovaning o'z yondashuvi: global audio linza pill (TR DUB / Spanish audio) har qator va javobni qayta saralaydi; tab bar o'rtasida Ask orb; alertlar — o'rnatish sababi. v4 tokenlari bilan bir xil. Founder "go" (2026-12-07) → qurildi.
- E2E: US hub "yo'q" tekshiruvlari faqat `<main>` ichida (ticker istalgan nomni ko'rsatishi mumkin). Tekshiruv: unit 403, E2E 104/104, smoke 98/98, Lighthouse mobil a11y 100 (6 sahifa), CLS 0.

## App API v1 + mobile app (2026-12-07)

- Founder "go" (2026-12-07): build the A→Z app design. **Read-only app API** `GET /api/app/v1/{home,title/{movie|tv}/{slug},search,changes,list,browse}?edition=tr|us` (`lib/app-api/*`: `types.ts` response shapes, `serialize.ts` pure mappers + unit tests, `v1.ts` queries reusing the site's `getHomeData`/`getTitlePage`/`searchAll`/`getCards`, `route-util.ts` CORS `*` + cache headers). Rules carried over: plan prices never shown as a title's price (only rent/buy), unlisted languages absent (= unknown), `checkedAt` on every offer, unchecked title → 404, `sample: true` on demo, `webUrl` with `utm_source=app`. `home?services=` adds the personal "Tonight on your services" row (dub first); `list?ids=` (≤ 100, ids stay on the device) = cards + last 30 days of changes, language events only for the edition language; `browse` filters type/dub/sub/free/service, 30 per page, `services` = core services with ≥ 1 title. Tests: `lib/app-api/serialize.test.ts`, `tests/e2e/app-api.e2e.ts` (api project).
- Home hero CTA now ranks subscriptions by the service's plan price like the title page's short answer (`getHomeData` reads `service_country.price_from`); before, hero and title page could name different services.
- **`mobile/`** — Expo SDK 58 + Expo Router app (separate npm project; excluded from root tsconfig/eslint/vitest/Docker). Screens, rules and run commands: `mobile/README.md`. API origin = `EXPO_PUBLIC_SOFO_API`. Personal data only in AsyncStorage. Alerts are an in-app inbox (no push yet). Store builds (EAS) = founder step. Verified: app `tsc` + `expo lint` clean, `expo export --platform web` OK, 13 screens screenshotted against the demo site (no runtime errors); site unit 410, E2E 108/108, demo smoke 98/98.
- Step 2 (2026-12-07): **`GET /api/app/v1/ask?edition=&q=`** (`lib/app-api/ask.ts`, `AppAsk`): US = the site's `askUs` (`parseUsQuestion` → modes title/pd/list/none, `understood` chips from `intentChips`, hub `webUrl`); TR = `stripTrNoise` (Unicode-safe removal of "türkçe dublaj/altyazı/var mı/nerede/izle/platform names") → search → top hit's short answer. App: Ask tab uses it (chips, answer island, matching titles, hub link); new `/dub` audio hub screen (just added, leaving soon, all confirmed-dub titles); icon/adaptive/splash/favicon from the logo (`mobile/scripts/make-icons.py`, `expo-splash-screen`, splash hides once fonts load or fail). `lib/app-api/types.ts` ≡ `mobile/src/api/types.ts` byte for byte; CI job `mobile` in `checks.yml` (`cmp`, `npm ci`, `tsc`, `expo lint`, web export). Tests: `lib/app-api/ask.test.ts`, ask E2E (TR title, US parser chips + Netflix cards, empty, bad edition 400), hero best service = title answer best service. Verified: unit 411, E2E 109/109, demo smoke 98/98, app tsc/lint/export clean, Ask TR/US + dub hub screenshots without runtime errors.
- Step 3 (2026-12-07): `AppTitle.seasons` (`AppSeason`/`AppEpisode`, pure `seasonsOut` in `serialize.ts`, oldest first): per season year, episode count, poster (else the series poster), services with an active season offer, `dub` from that season's own offers only (`null` when the series has no season-level offers → the app shows facts, never "not confirmed" × N; same rule as the site's `components/title/seasons.tsx`), episodes (ingested for the newest aired seasons). App: `components/seasons.tsx` on the title screen — season chips newest first, the default (newest with episodes) scrolled into view, dub dot per season, "Season N on S · dub listed/not confirmed by the service", episode list (8, then all); hero facts say "N seasons". Verified: unit 412, E2E 110/110, demo smoke 98/98, app tsc/lint/export clean, Arcane/Breaking Bad screenshots without runtime errors.
- Step 4 (2026-12-07): app offline copy — `mobile/src/lib/cache.ts` (AsyncStorage, MRU 20 entries, ≤ 400 KB each, shown only if ≤ 14 days old; serialised index writes; cleared by "Reset app") + `useApi` (`savedAt` set only when the live request failed offline; 404/400 are answers, never replaced by a copy) + `OfflineNote` on Tonight, Browse, title, dub hub, New & leaving, My list, Alerts; `api` client aborts after 15 s (= offline). Verified in the web build with every API request aborted: opened screens show the copy + note, a never-opened title shows "You're offline", online shows no note; app tsc/lint/export clean.
- Step 5 (2026-12-07): **share card** — `mobile/src/components/share-card.tsx` (9:16, everything from the API answer: key art, name, facts, cheapest legal way, edition-language dub/sub chips only when confirmed, else "{lens} not confirmed by the service", "Checked …", "legal services only", host; SAMPLE DATA on demo; logo/text outside the top/bottom 13 % safe zone) + modal `share/[type]/[slug]` ("Share image" = `react-native-view-shot` 1080×1920 PNG → `expo-sharing`; web → Web Share files or download; "Share link"). Site `SHARE_CARD_RENDER` untouched (the card renders on the phone). **US app answer fix:** `getAppTitle` built the short answer from English audio while the sentence said Spanish, and returned US titles never checked in the US — now `computeShortAnswer` gets the edition language (`es` for US) and a US title with no US offer/event → 404 (E2E in `tests/e2e/us.e2e.ts`). App unit tests: `mobile/vitest.config.ts`, `src/lib/{format,cache,prefs}.test.ts` (11; cache eviction under concurrent writes, expiry, oversize), `npm test` in the CI `mobile` job; `mobile/.npmrc` `legacy-peer-deps=true` (vitest's optional vite peers break npm 10's resolver). A11y (axe on 14 web-export screens): fixed missing image alt (expo-image web reads only `accessibilityLabel`), `aria-checked` on chips/switch/radios, `aria-selected` tabs inside `tablist`, labels that start with the visible text; remaining = landmark/region (web preview only; native has no landmarks) and poster-card label-in-name, an axe artefact (RN-web divs joined without spaces: "TR DUBArcane"). Verified: site unit 412, E2E 111/111, demo smoke 98/98; app tsc/lint/11 unit/export clean; share card PNG TR + US.
- Step 6 (2026-12-07): **phone notifications without a push server** — `mobile/src/lib/notify.ts` (`expo-notifications` local + `expo-background-task`, OS-scheduled ≥ 12 h; `notify.web.ts` no-op) asks `list?ids=` like the inbox; `notify-plan.ts` (pure, 6 tests): first check = baseline (no backfill), each change once, fresh ≤ 7 days and not yet seen in the inbox, no removals, ≤ 3 a local day, one per title (leaving > dub > new > subtitles); tap → title. Saved ids never stored server-side, no push token. Prefs `notify` (Me → Notifications; denied → "Open phone settings"); onboarding "Turn on alerts" asks the OS. **Links into the app:** `src/app/+native-intent.tsx` → `lib/links.ts#appPathFor` (tested): TR/US title URLs → title screen with `?edition=` (title screen, answer badges and similar cards follow the link's edition, not the prefs), hubs/search/browse mapped, else home; `mobile/app.config.ts` adds associated domain / verified intent filter for the `EXPO_PUBLIC_SOFO_API` host. Site: `/.well-known/apple-app-site-association` and `/.well-known/assetlinks.json` (`lib/app-links.ts`, unit-tested; title paths only; 404 until `APP_APPLE_TEAM_ID` / `APP_ANDROID_SHA256` — founder, HANDOFF §11). Verified: site unit 415, E2E 112/112, demo smoke 98/98; app tsc/lint/22 unit, web export + iOS/Android JS bundles build; link/notification screens without runtime errors. Not verified on a device (background task, notification tap, universal links).
- Step 7 (2026-12-07): **app browser tests + tablet layout.** `pnpm test:app` (`playwright.app.config.ts`, `tests/app-e2e/`): the app's web export (`mobile/dist`, built with `EXPO_PUBLIC_SOFO_API=http://127.0.0.1:3300`; `global-setup.ts` refuses a bundle built for another host) served by `scripts/e2e/serve-spa.mjs` on :3301 against a demo site on :3300 (`.cache/app-e2e/sofo.db`); 8 flows (onboarding, Tonight → title with short answer + checked + never "not available", save → list/alerts, Ask TR, Browse dub filter, cross-edition link + unchecked US title, offline copy, share PNG) + layout on phone (Pixel 7) and tablet (1024×1366, centred column, 4-column grid); any page error fails. CI job `app-e2e` in `checks.yml`. Tablet: `mobile/src/lib/layout.ts` (`APP_MAX_W` 760 centred column in the root layout, `useAppWidth`, `gridColumns` 3/4), hero full column width with height ≤ 620, title backdrop ≤ 560; phones unchanged. Verified: app E2E 23/23 (+1 tablet-only skip on phone), site unit 415, app tsc/lint/22 unit/export clean; screenshots at 1024 and 820.
- **Step 8 — code complete (2026-12-07).** Founder: "finish it". Launch order and owners: **`docs/LAUNCH.md`** (single checklist; details stay in `docs/HANDOFF.md`). App store readiness: `mobile/eas.json` (`preview` internal APK, `production` autoIncrement, `EXPO_PUBLIC_SOFO_API=https://sofo.tv`, `appVersionSource: remote`), `app.json` iOS privacy manifest (no tracking, no collected data, UserDefaults CA92.1), `ITSAppUsesNonExemptEncryption: false`, Android blocked permissions; `mobile/STORE.md` (EN/TR listing, keywords, "Data Not Collected" answers, age rating, review notes); `pnpm app:store-shots` (`scripts/app/store-shots.mjs`: web export → iPhone 6.9"/iPad 13"/Android PNGs, first hero title of the given API). Site privacy page `/tr/gizlilik` gained "The sofo app" section (on-device data, ids only per request, no push token/analytics) and the processors text now says self-hosted; app Me links there (`#app`). Verified: site lint/type/unit 415, E2E 112/112, demo smoke 98/98; app tsc/lint/22 unit, app E2E 23/23, web + iOS/Android bundles build.

## Design v3 "Cinema bento" (2026-12-05 — DS4 ko'rinishi o'rniga)

Founder qarori (2026-12-05): QClay deck uslubidagi v3 maket tasdiqlandi (https://claude.ai/artifact/33GnGBsafVNxtQBbEfqiui). To'liq qoidalar: `docs/design-system.md` (v3 bo'limi). DS4 tuzilmasi (Catalogue mega-menyu, filtr paneli, title tablar) qoladi, ko'rinish o'zgaradi.
- Kulrang sahifa `bento-page` (#EEF0F3) + oq `bento` panellar (radius 24/28) + qora kino orollari (#0D0E11, `theme-dark`). `text-split` sarlavhalar (300 + bitta `<b>` 800), `numeral-outline` Top 10 raqamlari, to'q sariq dumaloq `SeeAll` strelka.
- Bosh sahifa (`components/home/bento.tsx`, `hero-carousel.tsx`, `segment-tabs.tsx`, `lib/queries/home.ts`): hammasi haqiqiy ma'lumot — Trending (dublaj tasdiqlangan nomlar, TMDB popularity), Live changes (`availability_event`), Last chance (`leavingAt`), Coming to digital (release tracker). Ma'lumoti yo'q blok chiqmaydi; "Ask Sofo" — qidiruv tayyor bo'lmaguncha yo'q. Hero CTA = `computeShortAnswer` eng arzon streaming taklifi (`OutboundLink`).
- Header utility qatori va footer qora; mobil header o'zgarmadi (Main nav landmark mobilda yo'q — E2E).
- 2026-12-06: founder barcha maketlarni tasdiqladi (72 board) va hamma sahifalar v3 ga o'tkazildi. Title (film/serial/sezon): qora hero oroli (poster · split faktlar · qisqa javob · "Where to watch" kartalari, eng arzoni to'q sariq), oq sticky tab paneli + CTA, 7/5 bento qatorlar. Katalog: split H1 + tur tanlagich, rasmli janr plitkalari, oq filtr paneli, toolbar paneli (faol filtrlar/quick picks + sort), grid paneli. Qidiruv: sarlavha paneli, qora top-natija oroli. Qolgan sahifalar `bento-stack` utility orqali: uning ichidagi to'g'ridan-to'g'ri `wrap`/`section-y` bloklari oq bento panelga aylanadi (breadcrumb shaffof, boshidagi `rule` yashirin, `bg-*` yoki `theme-dark` bloklar o'z rangida qoladi). Umumiy komponentlar: `components/ui/bento-head.tsx` (split sarlavha + SeeAll), `components/ui/see-all.tsx`, `PosterRow bento`. `html { overflow-x: clip }` — telefonda yonga siljish yo'q (sticky ishlaydi). Tekshiruv: unit 357, E2E 85/85, smoke 73/73, 25 sahifada mobil overflow yo'q.
- QA (2026-12-05): onboarding faqat edition bosh sahifasida va cookie tanlovidan keyin chiqadi (E2E storage testlari shunga moslangan); `text-3` #5C6476 (AA); rasmlar `lib/image-loader.ts` orqali to'g'ridan-to'g'ri TMDB CDN'dan (server optimizer yo'q). E2E: `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome` (sandbox), 85/85; api "server action protocol" describe serial (per-instance counter poygasi). Lighthouse (demo, lokal): desktop perf 100, mobil 69–83 (demo `/sample` rasmlari o'lchamsiz; productionda TMDB o'lchamlari). 2026-12-06 a11y: accent tugma matni doim #111317, LangMark `role="img"`, feature kartalarida kontrast, alert paneli help matni, `ServiceLogo decorative` (ko'rinadigan nom yonida alt="") → Lighthouse a11y 100 (home/film/katalog), indexed smoke 66/66.

- Polish (2026-12-06, 2-bosqich): shriftlar WOFF2 subset (`public/fonts/*.woff2`, Manrope 42 KB + Nunito logo 8 KB, avval 290 KB TTF; TTF'lar share kartalar uchun qoladi; qayta yaratish — `public/fonts/README.md`). `ServiceLogo` — `name=""` yoki `decorative` bo'lsa `alt=""`/aria-hidden (nom yonida ko'rinsa takrorlanmaydi); xira logo `grayscale` (opacity kontrastni buzadi). `/tr/gizlilik` noindex → sitemap'dan chiqarildi (`REASON.legalDraft`); smoke endi sitemap'dagi barcha non-title URL'larni tekshiradi (indexed 92). `bento-stack` oq panellarga yagona vertikal padding 20/28 beradi; `SectionHead` chiziqsiz (faqat panel ichida). Franshiza hero — qora orol (`bg-ink` yorug' temada oq!). Hero H1'lar `text-split` (yengil kirish + `<b>`). Kids "Pick what to watch" kartalarida haqiqiy poster/logo, bo'sh javon kartasi chiqmaydi. `PosterGrid` faqat birinchi qator (3) priority. Lighthouse mobil (indexed, lokal, 22 sahifa): a11y 100 hammasida, perf 88–96, CLS 0; SEO 100 (noindex sahifalardan tashqari). Next 16.5.0 ham 404 SSR shell xatosini tuzatmagan (sinab ko'rildi) — 16.4.5 qoladi.
- Xavfsizlik headerlari (2026-12-06): `lib/http/security-headers.ts` → `next.config.ts headers()` — HSTS (preload'siz, founder qarori kerak), nosniff, Referrer-Policy, X-Frame-Options SAMEORIGIN, CSP faqat `frame-ancestors/base-uri/form-action/object-src` (to'liq script CSP yo'q: GA4, YouTube iframe, Next inline skriptlari nonce talab qilib ISR'ni buzadi), COOP same-origin-allow-popups, Permissions-Policy. `/fonts/*` 30 kun, `/og-default.png` va `/sample/*` 1 kun kesh. Smoke 73/73 (headerlar tekshiriladi), E2E 85/85. Bosh sahifa HTML 612 KB xom / 50 KB gzip (yarmi RSC payload) — hozircha me'yorda.
- Dizayn canvas (2026-12-06): v3 maketi 72 board / 12 sahifa (title, katalog, qidiruv, hub/ro'yxat/servis, yangi/kelayotgan, treyler, kids, shaxs, My list, onboarding, cookie, editionlar, 404/500, about/privacy, share, tablet 820, holatlar/dialoglar, design system, lokalizatsiya) — https://claude.ai/artifact/33GnGBsafVNxtQBbEfqiui. Founder tasdiqlamaguncha qurilmaydi.

## Design (DS4 "Sofo Market", 2026-11-25 — DS3 o'rniga)

Founder qarori (2026-11-25): DS3 "Netflix shabloni"dek ko'rindi. Yangi yo'nalish — **santehnika-online.ru tuzilishi** (katta katalog-do'kon: "kino = mahsulot") + **ivi.ru aksentlari** (til belgilari, kino-qora bloklar). To'liq qoidalar: **`docs/design-system.md`** (DS4).
- Yorug' tema: oq sahifa, `surface #F3F5F9`, grafit matn. Qora "kino orollari" faqat title hero va bosh sahifadagi Top 10 (`theme-dark` utility tokenlarni blok ichida almashtiradi).
- Header: utility qator → logo + to'q sariq **Catalogue** mega-menyu (`components/catalog-menu.tsx`, `lib/queries/mega-menu.ts`) + to'ldirilgan qidiruv (to'q sariq tugma) + ikonkalar → kategoriya qatori. Qidiruv takliflarida "Category / Platform" qatorlari.
- Katalog: breadcrumbs, H1 + son, rasmli janr plitkalari, chap filtr paneli (`filter-sidebar.tsx`, checkbox-linklar sonlar bilan), inline saralash. Mobil — filter sheet.
- Title sahifa: qora hero (poster, faktlar, qisqa javob, "Where to watch" bloki) + sticky tablar (`title-tabs.tsx`).
- Poster belgilari: to'ldirilgan pill — türkçe dublaj ko'k, altyazı kulrang, New yashil, Leaving to'q sariq, Free binafsha.
- Sofo Orange `#FF5A1F` = harakat (Catalogue, qidiruv, hero CTA, "Watch on …"), to'q sariq ustida qora matn. Primary neutral = grafit tugma.
- Shrift: Manrope 700/800 sarlavhalar (qalin, ixcham), Nunito Black — faqat logo. Radius: tugma/input 12, card 16, panel/hero 20.
- 2026-12-04 tekshiruv: `lib/fonts.ts` → `next/font/local` (Manrope variable 200–800 + Nunito 900, `public/fonts/`, OFL litsenziyalari bilan). Build Google Fonts tarmog'iga bog'liq emas; 800 vazn ham haqiqiy fayldan olinadi. Katalog pagination offsetlari 32-bit chegarada tekshiriladi. `robotsForPage` (`lib/seo/robots.ts`) demo noindex'ni sahifa metadata'sida saqlaydi (`robots: undefined` parent sozlamasini bekor qiladi). Demo loader snapshot'dan keyin bazaviy servislarni qayta tiklaydi (Crunchyroll 404 regressiyasi). `pnpm smoke -- --demo` namuna bazasining noindex/bo'sh sitemap holatini tekshiradi; production tekshiruvlari uchun `--demo` ishlatilmaydi. `.github/workflows/checks.yml`: PR va `main` uchun lint/typecheck/test/build.

- 2026-12-04 brauzer QA: `pnpm test:e2e` → Playwright desktop/mobile Chromium, alohida `.cache/e2e/sofo.db`, 3100-portdagi production build. `PLAYWRIGHT_BASE_URL` bilan ishlab turgan demo saytni ham tekshiradi; `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH` ixtiyoriy lokal brauzer yo'li. Artefaktlar `artifacts/playwright/` da (Git'dan tashqarida). Qidiruv takliflarining API parametrlari va kesh kaliti audio filtrini hisobga oladi. `lib/client/json-storage.ts` + validatorlar barcha localStorage qiymatlarini tekshiradi; SecurityError/QuotaExceededError bo'lsa React navigatsiyasi davomida vaqtinchalik xotira ishlatiladi (reload'da yo'qolishi mumkin). CI brauzer testlarini ham bajaradi.

- 2026-12-04 API/auth QA: `/api/setup`, `/api/ingest`, `/api/revalidate` umumiy `checkBearerAuth` bilan haqiqiy Bearer sxemasini talab qiladi. Basic credential'lar UTF-8 sifatida dekodlanadi. `readJsonBody` (`lib/http/json-body.ts`) stream'da body baytlarini cheklaydi: setup 4 KiB, subscribe 20 000 B, ingest 8 MiB; 400/413/415 javoblari. Setup action DB ochilishidan oldin tekshiriladi. Subscribe title ID'lari int32 diapazonida. Production'da `ALERTS_SECRET` yoki `CRON_SECRET` bo'lmasa Telegram obunasi DB yozuvisiz 503; development imzolash kalitiga fallback taqiqlangan. `pnpm test:e2e --project=api` — alohida demo serverda auth/validatsiya testlari, tashqi `PLAYWRIGHT_BASE_URL` bilan o'tkazib yuboriladi.
- 2026-12-04 action QA: `submitReport` va 8 admin mutatsiyasi server-action inputlari tekshiriladi: `lib/http/action-origin.ts` origin yo'q/buzilgan/cross-site bo'lsa fail-closed (Next fetch-POST CSRF aborti ustiga defense-in-depth; no-JS form POST'da Origin yo'q bo'lishi mumkin — guard kerak), `posInt` int32, boshqa filmga tegishli offer umumiy report'ga aylanmaydi, `moveListItem`/`removeListItem` membership tekshiruvidan oldin normalize/unpublish qilmaydi, `parseTmdbInput` faqat canonical themoviedb.org linklarini qabul qiladi. E2E real-protokol testlari SSR `$ACTION_*` envelope bilan no-JS POST simulyatsiya qiladi (`tests/e2e/api.e2e.ts`). Reverse proxy bitta ishonchli `X-Forwarded-Host` yozishi shart (ko'p qiymatli header rad etiladi).
- 2026-12-04 action QA (2-qadam): `requestTitle` (`app/[lang]/ara/actions.ts`) ham xuddi shu origin/File-input tekshiruvlariga ega. Umumiy per-instance rate limiter `lib/http/rate-limit.ts`: subscribe (10/daq), `submitReport` va `requestTitle` (10/daq) — kalit proxy-sanitize qilingan `X-Forwarded-For` (yoki "local"); restartda holat yo'qoladi, ko'p replikada ingress limit kerak. Forma faqat natija/NoResults sahifalarida bor (bo'sh /tr/ara'da yo'q). E2E 70 test; unit 335.
- 2026-12-04 action QA (3-qadam): origin tekshiruvi bitta `isActionOrigin` util'ida birlashtirildi (`lib/http/action-origin.ts`, ixtiyoriy `trustedOrigin` = `NEXT_PUBLIC_SITE_URL` aniq to'liq-origin tengligi); `isSameOrigin` olib tashlandi. Token-authed API route'larga CSRF origin kerak emas (brauzer cross-site Authorization o'rnatolmaydi) va CORS e'lon qilmaydi (E2E tasdiq). `pnpm smoke -- --base=... --demo` — 49 HTTP tekshiruv.
- 2026-12-04 action QA (yakun): stored-XSS render xavfsizligi E2E bilan tasdiqlandi (admin navbati report note'larni faqat matn sifatida ko'rsatadi). Barcha QA bosqichlari va `docs/qa-2026-12-04.md` hisoti branch'ga commit qilindi: 342 unit, 73 E2E, smoke 49.
- 2026-12-04 deploy QA: `docs/ingress-rate-limit.md` — ko'p replikali deploy uchun ingress rate-limit qo'llanmasi (Cloudflare rate rules, Nginx/Traefik `limit_req`, bitta ishonchli `X-Forwarded-Host` va bitta IP'li `X-Forwarded-For` talablari, admin/token route'lar, 429 monitoring). PR #8 `arena/6f5e8711-sofo` branch'ida.
- 2026-12-04 dependency QA (14-bosqichda yangilangan): Prisma **7.10.1** (`prisma.config.ts` CLI datasource bilan, schema'da `url` yo'q, bare `prisma-client-js` generator, adapter `PrismaBetterSqlite3`). `pnpm.overrides` — faqat `effect@3.20.0→3.22.1` va `cross-spawn@7.0.6→7.1.0`; prod audit 0. Sandbox generate bypass envlari (PRISMA_SCHEMA_ENGINE_BINARY/PRISMA_QUERY_ENGINE_BINARY=/bin/true) hanuz kerak. Ilova `better-sqlite3` **12.6.0** — adapter bilan bir xil versiya bo'lishi shart (aralash versiyalarda eskiroq SQLite yangisining -shm qulflarini ko'rmay, -wal/-shm ni o'chiradi → server yozuvlari yangi o'quvchilarga ko'rinmaydi).
- 2026-12-04 CI action yangilash: checkout@v7, setup-node@v7, pnpm/action-setup@v6, upload-artifact@v7 (node24; Node 20 deprecation ogohlantirishlari tugaydi). `checks.yml` va `ingest.yml`.
- 2026-12-04 reject-stats: `lib/http/reject-stats.ts` (globalThis singleton — Next bundle'lararo ulashish uchun) origin/rate_limit/input/auth rad etishlarini RAM'da sanaydi; `/admin/qa` panelda ko'rinadi. DB'ga yozilmaydi (flood → DB yo'q), per-instance. Yangi sandbox'da chromium: npm `@sparticuz/chromium` → brotli → `/tmp/chromium` + `/tmp/al2023/lib`.
- 2026-12-04 QA UX: `/admin/qa` report navbati `?status=` filtr tab'lari (`lib/admin/report-filter.ts` — parse xavfsiz, noma'lum → 'all'). `alerts:dispatch` dry-run tekshirildi: token'siz 0 yuborish, `lastSentAt` tegilmaydi, daily cap 3/kun, no-history-backfill qoidasi.
- 2026-12-04 ingest drill: `reviveSnapshot` per-offer `countryCode`'ni talab qiladi va `snapshot.countryCode` bilan mosligini tekshiradi (farq → butun batch 400); `apply.ts` create'larda snapshot qiymatini yozadi. Push drill: idempotent (qayta post = 0 event, faqat checkedAt), TMDB muvaffaqiyatsizligi oqimni uzmaydi (title ba'zi qatorlar 'skipped').
- 2026-12-04 setup drill: `/api/setup` migrate 0-baytli DB'ni HTTP orqali to'liq migratsiya qiladi va idempotent (`{migrated:[]}`); demo reload ruxsat etilgan (manual source), real ingest'dan keyin demo/clear-demo 409. `--refresh-metadata` known-skip + TMDB'siz availability davom etadi (offer kaliti service×type×quality).
- 2026-12-04 backup drill (Prisma 7/bss 12.6.0'dan keyin): online backup WAL yozuvlarini olibdi; restore → 25/25 jadval bir xil, migrate idempotent, restored server smoke 49/49, standalone writable. Batafsil: docs/selfhost-backup.md.
- 2026-12-04 a11y: admin `SubmitButton` action tugagach fokusni qaytaradi (disabled pending fokusni olib qo'yadi); icon-buttonlar titleId'li accessible name; auto-slug checkbox label'langan; moveListItem 'Moved' qaytaradi. Add/remove xabarlari transient (revalidate qatorni olib ketadi) — durable signal Items hisoblagichi.
- 2026-12-04 public a11y: skip-link `#main-content` (İçeriğe geç, layout birinchi tab-stop); report dialog aria-labelledby; mobilda Main nav yo'q (Tabs bor) — landmark testlari viewport-mos. Combobox/report-form ARIA patternlari allaqachon to'g'ri.
- 2026-12-04 ingress drill: docs/ingress-rate-limit.md namunalari `scripts/ingress-drill/proxy.js` bilan real so'rovlar bilan tekshirildi (XFF spoof samarasiz, 429+Retry-After, admin brute-force 40 urinishda 25×429). Harness faqat qo'lda ishga tushadi.
- 2026-12-04 SEO spot-audit (`scripts/seo-audit.py`, drill vositasi): 18 public sahifada one-h1/sarlavha ierarxiyası/lang/title/JSON-LD turlari/img-alt yashil; title sahifalari to'la OG+twitter+canonical+hreflang. Demo `noindex` guard'i non-title sahifalarda OG/canonical yo'qligining sababi — xato emas. **404 upstream regresiyasi:** mos kelgan route'dagi `notFound()` SSR'da bo'sh `<html id="__next_error__">` shell qaytaradi ([lang]/not-found.tsx faqat hidratatsiyada ko'rinadi; mos kelmayan URL esa to'la custom `app/global-not-found.tsx` bilan keladi) — Next 16.3.0+ upstream xatosi (next.js #99287, #100596; fix PR #98583/#98455 open), ≤16.2.11'da ishlagan; patch qilmaymiz, upstream fix kutiladi.
- 2026-12-04 indexed-rejim SEO: `robots.txt` va layout `robots` **build-time bake** — demo/indexed rejimlar alohida build talab qiladi (rejim aralashsa demo smoke 6 fail). Layout'da default OG qo'shildi (`openGraph: website + /og-default.png`, `twitter: summary`) — title'ga kirmagan sahifalarda ham OG to'la; title sahifalarida `twitter: summary_large_image` aniq berildi. Default kartochka `scripts/seo/og-default.tsx` (next/og + brend fontlar) → `public/og-default.png`. Indexed smoke 42/42 (robots `Sitemap:` qatori + sitemap URL 200-indexable), probe indexed 18/18.
- 2026-12-04 smoke OG qamrovi: `pnpm smoke` endi `/og-default.png` 200, non-title sahifalarda `og:image` borligi **va** uning 200 qaytarishi, title sahifalarida per-title og:image + `summary_large_image` tekshiradi (demo 62, indexed 55). `SHARE_CARD_RENDER=true` lokal drill: satori real render ishlaydi (og 1200×630, story 1080×1920; 0.3–0.7 s izolyatsiyada, 4-parallel da ~1.4 s; RSS ~786 MB bounded) — Freebuff'da off qoladi. Upstream 404 fix (#98583) hali open.

## Key documents

- `docs/research/2026-12-06-growth-strategy-tr-us.md` — **amaldagi strategiya** (founder qarorlari 2026-12-06): TR + US, minimal xarajat, exit; bo'shliqlar (türkçe dublaj, US ispancha audio, FAST, Public Domain Day 2027, turk seriallari ispan/ingliz tilida, AI/MCP); 90 kunlik reja. UZ mahalliy servislar va JustWatch API — yo'q.
- `docs/research/2026-12-06-global-aggregator-strategy.md` — global AI agregator vizyoni: raqobat, data manbalari (200+ davlat), legal registr (Uzmovi rad etildi), PD/FAST qatlami, Ask Sofo + MCP, bosqichli reja (founder qarori kutilmoqda).
- `docs/design-system.md` — DS4 dizayn tizimi (tokenlar, theme-dark, komponentlar); DS3 arxivi pastda.
- `docs/HANDOFF.md` — founder tomonidan ulanadigan narsalar ro'yxati.
- `docs/PRD.md` — PRD v2 (Sofo, 20 sahifa turi, qiymatlar, bosqichlar, acceptance criteria).
- `docs/data-model.md` — ma'lumotlar modeli, ingest diff → event, qisqa javob algoritmi, sifat darvozasi.
- `prisma/schema.prisma` — sxema (PostgreSQL + pg_trgm + unaccent).
- `docs/adr/0001-tech-stack.md` — Next.js + Postgres + Prisma + Vercel.

## Naming & coding standards

- TypeScript strict. Fayl nomlari kebab-case, React komponentlar PascalCase.
- DB: jadval va ustunlar snake_case; Prisma model nomlari PascalCase.
- Server Components default; client component faqat interaktivlik kerak bo'lsa.
- Har bir tashqi API chaqiruv `lib/sources/*` ichida, retry va rate-limit bilan.

## Environment variables (qiymatlarsiz)

```
SETUP_TOKEN=            # Sites secret — /api/setup (D1 has no URL)
INGEST_TOKEN=           # Sites secret — /api/ingest; same value in GitHub Actions (+ INGEST_URL)
SOFO_DEMO_DATA=         # Sites var — 0 once real data is loaded
SOFO_SQLITE_PATH=       # self-host only (Docker default /data/sofo.db); unset = Cloudflare D1
APP_APPLE_TEAM_ID=      # optional: serves /.well-known/apple-app-site-association (app universal links)
APP_ANDROID_SHA256=     # optional: comma-separated signing cert SHA-256s → /.well-known/assetlinks.json
STREAMING_AVAILABILITY_API_KEY=
TMDB_API_KEY=
NEXT_PUBLIC_SITE_URL=
NEXT_PUBLIC_GA_ID=
```

Sirlar faqat `.env.local` / Vercel env'da. Repo'ga commit qilinmaydi.

## SEO rules

- Scaled content abuse'dan himoya: har sahifada noyob ma'lumot (servislar, audio/subtitr, narx turi, checked_at), avtomatik tarjima matnlari yo'q.
- Schema.org: `Movie` / `TVSeries` + `potentialAction: WatchAction`.
- Sitemap faqat indekslanadigan sahifalar bilan.

## Page inventory (2026-11-03, TASK-050)

18 sahifa turi (canvas "YAGONA USLUB" sahifasi, 0-board = sayt xaritasi):
1 Bosh · 2 Qidiruv (noindex) · 3 Serial · 4 Film · 5 Sezon/qism (MVP noindex) · 6 Katalog · 7 Til hubi (`/tr/turkce-dublaj`) · 8 To'plam · 9 Servis · 10 Yangi va ketayotganlar · 11 Treylerlar hubi · 12 Shaxs (MVP noindex, TMDB foto bor) · 13 kids · 14 My list + xabarlar · 15 Onboarding (modal) · 16 Editionlar + bo'sh natija + 404 · 17 About/huquqiy · 18 Share kartalar (og/story rasmlari).
19 Franshiza / ko'rish tartibi (`/tr/seri/{slug}`) · 20 Chiqish kuzatuvchisi (`/tr/yakinda-dijitalde`) · + AI qidiruv "Ask Sofo" (noindex).
URL hajmi: MVP ≈ 510 indekslanadigan (TR), 12 oyda ≈ 30 000 (TR+US+FR). Mobil — alohida sahifa emas, moslashuvchan shablon.

## No counts in the UI (founder qarori, 2026-11-28)

Katalog hajmini ko'rsatuvchi sonlar saytda **yo'q** (sarlavha yonidagi son, platforma kartochkalari, filtr/menyu sonlari, tab belgilari, "N titles" meta-tavsiflar, hub/ro'yxat statistikasi). Sabab: kichik raqamlar platforma obro'sini tushiradi. Yangi komponentda katalog/ro'yxat soni chiqarmang. Istisnolar: bitta nomning faktlari (fasl/qism, yil, davomiylik, reyting, "Part n of N") va foydalanuvchining o'z "My list" hisoblagichlari.

## AI surfaces — MCP server (2026-12-06)

- `POST /api/mcp` — public, read-only MCP server (Streamable HTTP, stateless, JSON responses only; GET/DELETE 405). Core `lib/mcp/protocol.ts` (pure JSON-RPC, unit-tested; protocol versions 2025-11-25 … 2024-11-05, batch ≤ 10, body 64 KiB, 120 req/min per IP). Tools `lib/mcp/sofo-tools.ts`: `search_titles`, `where_to_watch` (all active offers with confirmed audio/subtitle languages, `watch_url`, `checked_at`, `leaving_at`, one-sentence `answer` from `lib/mcp/answer.ts` = short-answer rules), `new_and_leaving`. Bad arguments → tool error (`isError`) the model can fix; `country` = edition country (TR) or **US** (v1.2.0, 2026-12-06): US streaming offers from the data-only US region (`US_EDITION` = `dataEdition(US_REGION)` + Spanish badges; since US edition v0 US results carry `sofo_url` = the `/us/movie|tv/{slug}` page) **plus** the PD list. `search_titles` US = titles with an active US offer (`searchAll(..., { requireOffer: true })`) + PD hits, each with `audio_languages_confirmed` / `subtitle_languages_confirmed`; `where_to_watch` US = short answer for `language` (default en; `es-MX`/`es-419` match the stored base code `es`, the answer names the base language), PD Internet Archive offer appended when playable; a title with **no US offer row ever** → `checked: false`, "Sofo has not checked …" (never "not available", no `not_found_on`); PD-only titles keep `pdAnswerSentence`. `new_and_leaving` US = US events/leaving offers (US service names, e.g. "Paramount+") + `public_domain` block (last 1 January's class + next) for kind new without a service. Search index cache is a `globalThis` singleton cleared by `/api/ingest` metadata writes and `/api/revalidate` (`clearSearchIndex`), so new titles are searchable at once. Tests: `tests/e2e/us.e2e.ts` (api project; US fixture via `/api/ingest`, Spanish audio, unchecked title, leaving + service filter); smoke calls `new_and_leaving` US. Verified: unit 382, E2E 98/98, demo smoke 80/80.
- Rules in every answer: legal services only, `checked_at`, unlisted language = unconfirmed (never "not available"); demo deployment adds `sample_data: true` + warning. Sofo links carry `utm_source=mcp`.
- Usage KPI: `agent_stat` (migration 0004; day × channel × tool × country, `count`/`answered`, no queries stored) → /admin "AI assistant calls" panel. `/llms.txt` describes the site and the MCP endpoint.
- Tests: `tests/e2e/mcp.e2e.ts` (api project; read-only, also runs against a deployed site), smoke checks `/llms.txt` + `tools/list`. Interop checked with the official `@modelcontextprotocol/sdk` client (1.32.2, StreamableHTTPClientTransport). Next: register in MCP registries once the domain is live (founder).

## US edition v0 — Spanish audio (2026-12-06)

- Routes (all under the `app/us` root layout, `<html lang="en-US">`, `force-dynamic`): `/us` home (Spanish audio · Free with ads · New on US streaming · public-domain block; empty rows hidden), `/us/spanish-audio` hub (`?type=movies|series`, `?service=`, `?page=`, 42/page; filters and later pages noindex; FAQ + FAQPage JSON-LD), `/us/movie/{slug}` (PD film first, else streaming title) and `/us/tv/{slug}` → `components/us/us-title-page.tsx` (dark hero, short answer + "In Spanish:" line, cheapest-offer CTA + "Spanish audio on S" when different, offers with es audio/subtitle state, "Not on", language table, credits, trailer, "In other countries", More like this, Movie/TVSeries + WatchAction JSON-LD in USD).
- `US_EDITION` (`lib/us/edition.ts`) = `dataEdition(US_REGION)` + `dubLang: "es"`: names/slugs in English (`contentLang` en), badges and language filters in Spanish (`dubLangOf(e)`, used by `lib/catalog.ts` and `PosterCard`). Not in `EDITIONS` (no `[lang]` routes); queries `lib/queries/us.ts` read `countryCode: "US"` only.
- A US title page exists only once the title was checked in the US (an active offer or an event) — otherwise 404, never "not available". Index rule = the quality gate (English overview, poster, year, US offer checked ≤ 7 days); `/us` and the hub are indexable only when at least one title page passes (`hasIndexableUsTitle`, same rule as the sitemap's `getUsInventory`). Demo stays noindex.
- hreflang between editions: `lib/seo/title-alternates.ts#titleEditionLinks` adds `tr` ↔ `en-US` alternates only to pages of other editions that pass their own gate (TR title page and US title page both use it).
- Per-language key art (migration `0006_localization_poster.sql`): `title_localization.poster_path` from each language's TMDB response; cards and title pages use the edition language's poster, else `title.poster_path`. Payloads without it keep the stored value.
- Turkish-series hub `/us/turkish-series` (TR ↔ US bridge, strategy §2.3): titles with `original_lang = tr` on an active US offer; default view = series, `?type=movies`; `?language=spanish-audio|english-audio|english-subtitles|spanish-subtitles` (`TURKISH_LANGUAGES` in `lib/queries/us.ts`, each = a `confirmed_yes` offer language). Unfiltered page indexable only when an indexable Turkish series page exists (`hasIndexableUsTitle({ where: turkishSeriesWhere })`, same rule in the sitemap); filters noindex; FAQ + FAQPage JSON-LD. Linked from the US header ("Turkish series"), a `/us` home row and the breadcrumb of every Turkish US title page ("Turkish series" / "Turkish movies"). Verified: E2E 102/102 (fixture Turkish series: language/type filters, breadcrumbs, home row), demo smoke 89/89, indexed smoke 112/112 (hub in the sitemap).
- Free hub `/us/free` (FAST layer, strategy §2.2): titles with an active US offer of type `free` or `ads` (`freeWhere`); filters `?type=movies|series`, `?service=` (services that have free offers), `?audio=spanish` (Spanish audio confirmed on the free offer itself), `?page=` — all noindex; cards name the free service first (`freeServicesFirst`, also on the /us "Free with ads" row); public-domain block (6 features → `/us/public-domain`); FAQ + FAQPage JSON-LD. Index rule `hasIndexableUsTitle({ where: freeWhere })` = sitemap rule (`hasIndexableUsTitle` now ANDs `where` + `spanish`, so callers may pass offer conditions). Header: "Free" (all widths) + "Free classics" (≥ md). Verified: E2E 103/103, demo smoke 92/92, indexed smoke 116/116 (all four US hubs in the sitemap).
- Ask sofo v1 `/us/search?q=` (strategy §5, 2026-12-06): **no LLM**. `lib/ask/us-intent.ts#parseUsQuestion` (pure, unit-tested) turns a question into `{match, type, service, language, genre, free, turkish}` — services by longest alias (ambiguous words like "max", "prime", "disney" only after "on"/"en"), `<lang> <kind>` / `<kind> in <lang>`, bare language = audio, "turkish" alone = Turkish originals, lone "dubbed" = **English** audio (US sense), lone "doblada" = Spanish audio, lone "subtitles" = English subtitles, genre words EN+ES → TMDB English genre names; the rest is the title. `lib/queries/us-ask.ts#askUs`: title words → `searchAll(US_EDITION, …, requireOffer)` (+ PD search); if weak, the whole text is retried as a title ("Free Guy"); strong hit → `lib/ask/us-answer.ts#answerUs` one sentence from the title's active US offers (cheapest first; says which condition failed: "We don't see X on S", "isn't free", "S doesn't confirm Spanish audio for it. H does." — never "not available"), OutboundLink CTAs, checked date; PD film → `pdAnswerSentence`; filters only → list of titles meeting every filter + the hub with the same filters (`hubFor`; none for genres). Page always `noindex, follow` and `/us/search` in robots disallow. Entry points: `/us` hero form (`HeroSearch defaultValue`) + header search icon. Verified: unit 403, E2E 104/104, demo smoke 98/98, no overflow at 390 px.
- **US on the TR v3 components (2026-12-06, founder: "QClay style everywhere", built without a mockup):** every US page now uses the same Cinema-bento parts as TR. `app/us/layout.tsx` → `bento-page` + `components/us/us-header.tsx` (dark utility strip, `CatalogMenu only/labels` → Turkish series in the collections slot, `HeaderSearch action=/us/search`, Free/Classics actions, `MainNav`) + `components/us/us-footer.tsx` (dark, "Ask sofo" strip, Editions US/TR) + `TabBar free=` (Free replaces My list — the US has no My list). `/us` = TR home layout (`HeroCarousel saveable={false} where="the US"`, LastChance, LiveFeed, Top 10, BentoTiles, PosterPanels, FeatureCards, PD block) from `getHomeData(US_EDITION)` + `getUsHome()`. Title page = TR `TitlePage` layout (backdrop hero, US answer glass card, `WhereToWatchTabs`, `ShortAnswerFacts audioWord="audio"`, `TitleTabs`, `LangMatrix` → "Spanish audio/subtitles", `Cast linked={false}`, `buildFaq` + FAQPage JSON-LD, StickyCta). New catalog routes `/us/movies|series|anime` (`components/us/us-catalog.tsx` → shared `CatalogPage`; platforms with no titles hidden) and `/us/new-and-leaving` (dark Leaving island + daily New bento; filters noindex). Hubs (Spanish audio, Turkish series, Free) render through `components/us/us-hub.tsx` (GUIDES switcher, split H1, toolbar bento, grid bento, FAQ bento). Ask sofo `/us/search`: header bento + dark backdrop answer island. `US_EDITION.countryName` = "the United States"; `routes` point to real US URLs; `lib/us/resolve.ts#resolveEdition` lets `/api/search?lang=us` serve the header combobox (US: offers required, Spanish/Turkish/Free categories, "ES audio" badges). Shared components read `dubLangOf(edition)` so TR output is unchanged. Verified: unit 403, E2E 104/104, demo smoke 98/98, 12 US pages without overflow at 1365/390 px.
- MCP: US results carry `sofo_url` = the US title page (PD page for PD films). Tests: `tests/e2e/us.e2e.ts` (title page, hub/home filters, hreflang + per-language poster, 404 for unchecked titles); smoke checks `/us`, `/us/spanish-audio` and a listed US title. Verified: unit 383, E2E 101/101, demo smoke 86/86 (+89/89 on a DB with US offers), indexed smoke 108/108 (US title in the sitemap, hreflang both ways), no mobile overflow on US pages (390 px).

## US public domain — Public Domain Day 2027 (2026-12-06)

- Routes: `/us/public-domain` (hub: "Free on 1 January: the class of {year}", feature films, shorts, FAQ; `?page=`) and `/us/movie/{slug}` (dark hero, short answer, click-to-load Internet Archive player `components/pd/archive-player.tsx`, JSON-LD Movie + WatchAction `isAccessibleForFree`). `/us` → hub. `app/us/layout.tsx` is a separate root layout (`<html lang="en-US">`); the static `us` segment wins over `[lang]`, so a full US edition later replaces it.
- Rule (`lib/pd/us-rule.ts`): first published in Y → US public domain from 1 Jan Y+96. Status is computed **at request time** (`force-dynamic`), so on 1 Jan 2027 the 1931 films flip to playable with no rebuild. Date rule only (non-renewal/no-notice routes are not claimed).
- Data: `pnpm pd:build` → Wikidata SPARQL (films with IA id P724 + TMDB id P4947, earliest P577) → archive.org metadata check (mediatype movies, not dark/restricted, has a video file; a "sound" copy of a pre-1927 film is excluded as a likely later score) → `data/public-domain/us.csv` (reviewed source of truth) → `pnpm pd:module` → `lib/generated/pd-us.ts` (bundled). Editorial exclusions: `data/public-domain/exclude.txt`. Network: `query.wikidata.org`, `archive.org` (sandbox: `NODE_USE_ENV_PROXY=1`).
- Metadata: `pnpm ingest:push -- --target=<site> --source=pd` posts English-only TMDB metadata (no TR localization → the films never enter the TR edition; no offers). A film without metadata is hidden; indexable = poster + overview. Sitemap adds `getPdInventory()`.
- Tests: `lib/pd/*.test.ts`, `tests/e2e/pd.e2e.ts` (api project; ingests two fixture films and deletes them), smoke checks `/us/public-domain`.
- First dataset (2026-12-06): 1 183 Wikidata candidates → 998 playable, 65 upcoming (1931), 120 excluded (83 sound copies of silent-era films, 22 missing archive items, 11 without TMDB id). Archive runtime is often missing → unknown runtime is listed with the shorts until TMDB metadata arrives. Verified: unit 376, E2E 93/93, demo smoke 81/81, indexed smoke 120/120 (PD URLs in the sitemap).

## Value features (TASK-051, 2026-11-03)

- Film/serial sahifasi tepasida "short answer": bitta jumla (bor/yo'q, servis, til) + eng arzon yo'l + `checked_at` + "Something wrong?" havolasi.
- Mavjudlik tarixi: har o'zgarish `availability_events` jadvaliga yoziladi (birinchi kundan) — sahifada vaqt chizig'i va change log.
- Til ma'lumoti tasdiqlanmasa — "Not confirmed by the service", hech qachon taxmin yo'q.
- Chiqish sanasi taxmini "~" belgisi bilan va manba izohi bilan.
- AI faqat: ma'lumot quvuri, sayt ichidagi qidiruv/tavsiya, muharrir qoralamasi. Sahifalarga avtomatik AI matn — yo'q.

## Trailer & share policy (2026-11-03)

- Rasmiy treyler: faqat YouTube iframe embed. Video kalitlari — TMDB `/movie/{id}/videos`, `/tv/{id}/season/{n}/videos`, `/tv/{id}/season/{n}/episode/{e}/videos` (`site=YouTube`, `official=true`, `iso_639_1` = treyler tili).
- Taqiqlangan (YouTube Developer Policies III.E.1, III.I.06–07): yuklab olish, keshlash, qayta montaj, audio/videoni ajratish, player ustiga yopish. Autoplay o'chiq (data sharing).
- Film kadrlaridan o'z treylerimizni montaj qilmaymiz (mualliflik huquqi, takedown xavfi).
- "Bizning treyler" = kadrsiz motion-karta (key art + til + platforma + havola), 9:16 (1080×1920, ≤20 s) va 16:9 (1920×1080). Server-side render (masalan Remotion), CDN kesh.
- Instagram Stories: web'dan to'g'ridan-to'g'ri API yo'q → mobil Web Share API (files) orqali share sheet; havola stikerni foydalanuvchi qo'shadi (biz havolani nusxalaymiz). Native ilova bo'lsa — `instagram-stories://` + Facebook App ID.
- Safe zone: yuqori ~250 px, past ~250 px (1080×1920) — logo va matn shu zonadan tashqarida.

## Testing strategy

- Unit: slug, transliteratsiya, availability normalizatsiyasi.
- Integration: ingest → DB (mock API javoblari bilan).
- E2E (Playwright): title sahifa render, hreflang, schema, outbound link.
- Smoke (2026-11-25, brauzersiz, istalgan deploy'ga qarshi): `pnpm smoke -- --base=<url>` (`scripts/e2e/smoke.ts`) — asosiy sahifalar 200, 404, robots → sitemap, title sahifada bitta H1, canonical, hreflang, JSON-LD Movie/TVSeries + WatchAction, outbound havola `noopener nofollow`, checked sana, pirat havola yo'q, sitemap URL'lari 200 va indexable. Har deploy'dan keyin Coolify terminalida yoki lokal ishga tushiriladi.

## Common commands

```
pnpm db:migrate             # local D1 (.wrangler/state) ← migrations/*.sql
pnpm db:seed                # sample data into local D1, idempotent
pnpm dev                    # http://localhost:3000/tr (next dev + local D1 via initOpenNextCloudflareForDev)
pnpm build
pnpm lint && pnpm typecheck && pnpm test
python3 scripts/d1/build-bundle.py   # after schema/seed changes: regenerate lib/generated/d1-bundle.ts
pnpm ingest:metadata        # 04-ingest
pnpm ingest:availability    # 04-ingest
pnpm smoke -- --base=http://localhost:3000   # HTTP smoke test (also against production)
```

## Setup decisions (01-setup, 2026-11-05)

- Next.js 16 (App Router) + React 19, Tailwind v4 (tokens → `@theme` in `app/globals.css`; source `design/tokens.css`), TypeScript strict + `noUncheckedIndexedAccess`.
- Prisma pinned to **7.10.1** (D1 adapter; 8.0.0-rc'da adapterlar hali 7.x — major yangilanish keyingi task).
- Env: only `.env.local` (no `.env`); D1 needs no URL.
- ~~Postgres search/`NULLS NOT DISTINCT`~~ — superseded by ADR 0002 (D1). `release_track` unique with NULL `lang` is not enforced by SQLite → check in app code.
- Editions: `lib/editions.ts` (only `tr` live; `dynamicParams=false` → other codes 404). Two root layouts: `app/(editions)` for `/` (edition picker, no IP redirect) and `app/[lang]` (header, footer, mobile tab bar < 768px). `<html lang>` = edition hreflang (`tr`), UI copy English.
- Edition routes (TR): `/tr/ara`, `/tr/katalog` (`?tip=film|dizi`, `?tur=anime` — provisional, revisit in 02 for SEO), `/tr/cocuk`, `/tr/turkce-dublaj`, `/tr/yeni-ve-ayrilanlar`, `/tr/listem`, `/tr/hakkinda`.
- hreflang: `lib/seo/hreflang.ts#buildAlternates` → canonical + languages + `x-default` (EN page, else `/`).
- Images: `lib/images.ts` — `/sample/*` (seed, `public/sample`) or TMDB paths.
- External APIs: `lib/sources/http.ts#fetchJson` (retry/backoff on 429/5xx + per-host min interval).

## UI build (02–08 UI, 2026-11-05)

- Routes (TR): `/tr` home · `/tr/film|dizi/{slug}` (+ `/sezon-{n}`, noindex) · `/tr/filmler|diziler|anime` (filters = URL params; filtered → noindex) · `/tr/cocuk` · `/tr/turkce-dublaj`, `/tr/turkce-altyazi`, `/tr/turkce-dublaj/{list}` · `/tr/{service}` (8) · `/tr/yeni-ve-ayrilanlar` · `/tr/fragmanlar` · `/tr/yakinda-dijitalde` · `/tr/seri/{slug}` · `/tr/kisi/{slug}` (noindex) · `/tr/ara` (noindex) · `/tr/listem` (noindex, localStorage) · `/tr/hakkinda`, `/tr/gizlilik` · `/admin` (Basic auth via `proxy.ts`) · `/sitemap.xml`, `/robots.txt` · `/og|story/{edition}/{movie|tv}/{slug}`.
- Short answer: `lib/short-answer.ts` (unit-tested); offers ranked free < ads < subscription (by ServiceCountry.priceFrom) < rent < buy.
- Quality gate: `lib/quality-gate.ts`; sitemap/inventory `lib/seo/pages.ts` (live) + `pnpm seo:sync-pages` → Page table.
- Search: `lib/search.ts`, `pnpm search:bench` (50 queries; D1/TypeScript trigram: 50/50, p95 ≈ 67 ms local).
- Alerts: `lib/alerts/*`, `pnpm alerts:dispatch [--dry-run|--digest]` (Telegram only with `TELEGRAM_BOT_TOKEN`; email provider not chosen → dry-run). Telegram handle not stored: bot deep link `t.me/<bot>?start=<signed ref>` sets `telegram_id`.
- KVKK: cookie banner, GA4 loads only after consent. Onboarding modal + "my services" in localStorage (`lib/client/*`).
- `<html lang="tr">` + English UI: every `uppercase` English label needs `lang="en"` (else "i" → "İ").
- `app/global-not-found.tsx` (experimental `globalNotFound`) — several root layouts.
- Seed data is SAMPLE (prisma/seed.ts + seed-extras.ts), incl. YouTube keys — replace via ingest (04).

## Ingest (04, 2026-11-05)

- `lib/sources/tmdb.ts` — TMDB v3 (details + `videos,alternative_titles,external_ids`, `tr-TR`/`en-US`). `lib/sources/streaming-availability.ts` — Streaming Availability API v4 `/shows/{id}?country&output_language&series_granularity=show`. Both go through `lib/sources/http.ts#fetchJson` (retry + per-host rate limit). Responses are validated by hand (`parseShow`, one bad option is dropped, the run continues) — zod was not added, keep the ingest dependency-free until a source changes shape.
- Keys only in `.env.local` / GitHub Actions secrets: `TMDB_API_KEY` (v3 key → `?api_key=`, or v4 read token `eyJ…` → `Authorization: Bearer`, preferred: keeps the secret out of URLs), `STREAMING_AVAILABILITY_API_KEY`. `STREAMING_AVAILABILITY_API_URL` switches the base URL (RapidAPI host → `X-RapidAPI-Key`). Without a key the scripts exit with a config message; seed data stays untouched.
- **Quota (2026-11-25): Streaming Availability plan = 1 000 requests / month** (header `X-Quota-Used`). `/shows/{id}` costs 1 request per title → use the catalogue crawl: `pnpm ingest:catalog -- --pages=15 --kids-pages=3` (`/shows/search/filters`, 20 titles + full TR options per request) writes `data/titles.csv` and caches raw pages in `.cache/sa/<edition>-<ts>/`; then `pnpm ingest:metadata` (TMDB) and `pnpm ingest:availability -- --from-cache=<dir>` (0 requests). Use `--file=` per-title mode only for the few titles the crawl misses.
- Sandbox/proxy runs: keys are proxy-injected network secrets, so pass placeholders and Node's env proxy: `NODE_USE_ENV_PROXY=1 TMDB_API_KEY=eyJproxy-injected STREAMING_AVAILABILITY_API_KEY=proxy-injected pnpm ingest:…`. A `--dry-run` still calls the API (spends quota).
- `patches/@prisma__adapter-d1@7.10.1.patch`: relation loads chunk at 80 bind values (D1 caps at 100; Prisma adds relation filters on top of the adapter's 98 → "too many SQL variables" once the DB has a few hundred titles).
- Demo mode is an env switch: `SOFO_DEMO_DATA=0` turns off the banner/noindex/empty sitemap (default on). Local dev with real data: `SOFO_DEMO_DATA=0` in `.env.local`; `SOFO_IMAGES_UNOPTIMIZED=1` only in the sandbox (Next's image optimizer ignores HTTPS_PROXY).
- Base reference data (country TR + the 5 services, no plan prices) comes from `migrations/0002_base_services.sql`, not the demo seed.
- **Coverage & cost (2026-11-28):** `selfhost:refresh` = head crawl 12 pages + kids 3 + **rotation 8** (`--rotate=8`, `lib/ingest/rotation.ts`: one slice per UTC day — top-rated movies/series, TR originals via `show_original_language`, all-time popular movies/series, trending this month, family & comedy; 7-day cycle, a failed slice is skipped) ≈ 23 SA requests/day. Metadata runs with `--refresh-days=7` (new titles + ~1/7 of the rest daily) and `--episode-seasons=3` (TMDB `/tv/{id}/season/{n}` for the newest 3 aired seasons; generic "N. Bölüm" names → English name). Availability `--stale=5 --stale-days=9` (rotation re-checks every title weekly). Age rating: TMDB `release_dates` / `content_ratings` → `title.age_rating` "13+" (`lib/ingest/age-rating.ts`, TR → US → GB → DE; unknown labels dropped, never guessed). After deploying this change run `pnpm ingest:metadata` once without `--refresh-days` to backfill age ratings and episodes.
- **Regions (2026-12-06, `lib/ingest/regions.ts`):** ingest is per region, not per edition. Every edition is a region (TR: `coreServices`, `data/titles.csv`, TR+EN metadata, pages). **US has no `[lang]` edition** (`hasPages: false`; its pages are the separate US edition v0 under `app/us`): 24 SA services (netflix, prime, disney, hbo, hulu, apple, peacock, paramount, tubi, plutotv, roku, crunchyroll, starz, amc, shudder, britbox, acorntv, criterion, mubi, kanopy, curiosity, discovery, globoplay, zee5 → our slugs in `SERVICE_MAP`), list `data/titles-us.csv`, cache `.cache/sa/us-…`, rotation "originals" slice = Turkish originals (TR ↔ US bridge). Titles new to the DB from the US region get **English metadata only** (no TR localization → never in the TR edition, search skips titles without an edition name); known titles are never re-sent from US. `normalizeShow(show, { country, services })` keeps only the region's services, so TR never gets a US-only service. Base rows: `migrations/0005_us_services.sql` (country US + 19 services + 24 US `service_country` rows; `clear-demo` restores 0002 + 0005). Commands: `pnpm ingest:catalog -- --region=us --pages=6 --kids-pages=0`, `pnpm ingest:metadata -- --region=us`, `pnpm ingest:availability -- --region=us --from-cache=<dir>`, `pnpm ingest:push -- --region=us --target=<site>` (`--edition=` stays an alias). US quota split: docs/HANDOFF.md §10.
- **Production write path (2026-11-25):** the Worker holds no API keys. A runner crawls (`pnpm ingest:catalog`), then `pnpm ingest:push -- --target=<site>` (needs `INGEST_TOKEN` + `TMDB_API_KEY`): asks `/api/ingest` which titles exist (`kind: known`), fetches TMDB metadata only for new ones, posts `metadata` (≤10/request) then `availability` (≤25/request). The endpoint (`app/api/ingest/route.ts`, payload parser `lib/ingest/payload.ts`, unit-tested) runs the same `apply.ts` diff, so a re-push is idempotent (0 events). Verified locally: demo → `clear-demo` → push = 314 titles / 421 offers, second push 421 unchanged.
- First production import: deploy → `/api/setup {"action":"migrate"}` → `{"action":"clear-demo"}` (deletes sample rows, restores base services; refuses once real offers exist) → push → set `SOFO_DEMO_DATA=0`.
- Title list: `data/titles.csv` (`tmdb_id,type`, `#` comments, duplicates ignored). Commands: `pnpm ingest:metadata [-- --limit=50 --dry-run --file=…]` and `pnpm ingest:availability [-- --edition=tr --limit=50 --dry-run --file=…]` (default list = the edition's titles; US = `data/titles-us.csv`). Cron: `.github/workflows/ingest.yml` — daily catalogue crawl + push (needs repo secrets `STREAMING_AVAILABILITY_API_KEY`, `TMDB_API_KEY`, `INGEST_TOKEN`, `INGEST_URL`; skips with a notice otherwise).
- Metadata → `Title`, `TitleLocalization` (tr/en, `altNames` from TMDB alternative titles, slug = `slugify(name)` + tmdb id suffix on collision), `Season` (specials skipped), official YouTube `Video` (fan uploads/other sites dropped), `Franchise`/`FranchiseItem` (release order by year, recomputed after each upsert). Credits (2026-11-25): directors (movie) / creators (tv) + top 10 billed cast from the English TMDB `credits` → `Person` (by tmdb id, slug + id on collision; `photo_path` = TMDB `profile_path`, never wiped by a later payload without one) and `Credit` (replaced per title, `creditsOf` unit-tested); feeds Cast & crew, person pages and person search. `isKids` = TMDB genre Family/Kids (section placement heuristic, not an availability claim).
- Availability → title-level `Offer` (`seasonId` null) + `OfferLanguage` + `AvailabilityEvent`. Offer key = service × offer type × quality; a quality change is `removed` + `added`. Service map: netflix, prime→prime-video, disney→disney-plus, hbo→hbo-max, crunchyroll (tod, tabii, exxen, gain kept for later); `addon` options and unmapped services are skipped. Prices only come from `rent`/`buy` options (never plan prices).
- Event dating (2026-11-25): an `added` event takes the option's `availableSince` from the API (never in the future). On a title's **first** import in a country (baseline: it never had an offer there), an undated offer gets **no** `added` event — we cannot claim when it arrived, and a first import must not flood "New this week" with the back catalogue. Later undated additions are dated at write time.
- Language rule: languages the API lists become `confirmed_yes`; every other language gets **no row** (= `unknown`), never `confirmed_no`. The API's list is not treated as proof that a dub does not exist.
- Idempotency: the same snapshot twice → 0 creates/updates/deactivations/events; only `checkedAt` is refreshed (that is the page's "checked" proof). `lib/ingest/diff.ts` is pure and unit-tested: `planDiff` → `applyPlanToState` → `planDiff` is empty.
- TASK-006 (season languages, done 2026-11-25): the catalogue crawl and per-title checks use `series_granularity=season` (same request cost). `parseShow` keeps `seasons[]` (number from "Season N", else index), `normalizeShow` → `SnapshotTitle.seasons`, `apply.ts#ingestSeasonOffers` diffs offers per `Season` row (`seasonId` set, **no events**; a season missing from the snapshot is deactivated). Every title-level query filters `seasonId: null`; season cards show `türkçe dublaj` per season once any season has offers. Episode granularity not ingested.

## Deploy (Coolify, ADR 0003 — production)

- Coolify → resource from Git (public repo), build pack **Dockerfile**, port 3000, persistent storage → `/data`.
- Env: `SOFO_DEMO_DATA=0` (build + runtime), `NEXT_PUBLIC_SITE_URL` (build time — canonical/hreflang/sitemap), `INGEST_TOKEN`, `SETUP_TOKEN`, `ADMIN_USER`, `ADMIN_PASSWORD`. `SOFO_SQLITE_PATH=/data/sofo.db` is the image default.
- Start: `scripts/selfhost/migrate.ts` (idempotent migrations; demo data only in demo mode on an empty DB) → `next start`. Healthcheck `/robots.txt`.
- Fill the DB (primary, 2026-11-25 — GitHub Actions is disabled on the founder's account): Coolify env `TMDB_API_KEY` + `STREAMING_AVAILABILITY_API_KEY` (runtime), then in the container `pnpm selfhost:refresh` = catalogue crawl (12 popular + 3 animation + 8 rotation pages = 23 SA requests; see Ingest → Coverage & cost) → TMDB metadata → availability from the cache → **stale sweep** (`--stale=5`: re-checks the 5 oldest titles not checked for 9+ days via `/shows/{id}`, so titles that fell out of the popular pages still get deactivated when they leave; `lib/ingest/stale.ts`) → `POST /api/revalidate` (drops the ISR cache; pages otherwise keep an empty render for up to 1 h). Daily: Coolify Scheduled Task `pnpm selfhost:refresh` at `17 3 * * *` (≈ 28 requests/day ≈ 840/month of the 1 000 quota).
- Alternative: GitHub Actions `ingest` (secrets incl. `INGEST_URL`) or `pnpm ingest:push -- --target=<domain>` from any machine; `/api/ingest` revalidates pages itself after writes.
- **Backup (QA 2026-12-04):** `pnpm selfhost:backup` — online SQLite snapshot, unique UTC millisecond + UUID name, exclusive directory lock, private staging → integrity/FK checks → atomic no-overwrite publication → retention. `SOFO_BACKUP_KEEP` must be a positive safe integer (default 7); invalid config fails before writes. Legacy minute names also rotate; source inode and symlinks are protected. `pnpm selfhost:backup:verify <file>` checks a snapshot non-destructively. Daily task example `47 2 * * *`; copy completed files off-server. Never plain-copy a running WAL database or restore while writers run. Full recovery/stale-lock procedure: `docs/selfhost-backup.md`. Local restore drill: all rows in 26 tables identical, restored app 49/49 smoke. Current Docker/off-server restore not tested.
- **Accessibility baseline (Lighthouse mobile, local build, 2026-11-29):** a11y 97, best-practices 100. Keep text ≥ 4.5:1 (`--color-text-3` #667085 on light), badge fills dark enough for white 10.5px text, interactive targets ≥ 24px, no `aria-label` that omits the visible text.
- Scripts inside the container (Coolify terminal) use the same file: `SOFO_SQLITE_PATH` is set, so `pnpm ingest:*`, `pnpm seo:sync-pages` work there.
- Sandbox `docker build` needs proxy + CA (test-only variant); the committed Dockerfile is for a normal network.

## Deploy (Freebuff Sites, ADR 0002 — fallback)

- Site `deploy/freebuff-site.json` (production: https://site-ba9127d751304bfab1b5d5927e2fbb88.freebuff.page). D1 binding `DB` (production), secret `SETUP_TOKEN`.
- Flow: `sites_prepare_next` → `wrangler dev --config freebuff.wrangler.jsonc` (workerd) test → `sites_deploy` (manifest `freebuff-sites-build/manifest.json`) → `POST /api/setup {"action":"migrate"}` (or `"demo"` while `DEMO_DATA`) with `Authorization: Bearer $SETUP_TOKEN`.
- Schema change: edit `prisma/schema.prisma` → new `migrations/000N_*.sql` (`prisma migrate diff --from-schema-datamodel … --script`) → `pnpm db:migrate` → rebuild bundle → deploy → `/api/setup migrate`.
- No DB at build time: `[lang]` layout `generateStaticParams() → []`; pages reading `searchParams` must be `force-dynamic` (else `DYNAMIC_SERVER_USAGE` 500).
- Workers limits: no fs (use ASSETS — `readPublic` in `app/og/_lib/share.tsx`), no interactive transactions, CPU budget too small for resvg PNG (`SHARE_CARD_RENDER = false`). `patches/next@16.4.5.patch` drops next/og's bundled fallback font (Sites rejects data modules) — always pass `fonts`.
- `/admin` is 404 in production until `ADMIN_USER` / `ADMIN_PASSWORD` secrets are set. `/api/ingest` is 404 until `INGEST_TOKEN` is set.

## Glossary

- **Availability** — nom × davlat × servis × taklif turi (subscription/free/ads/rent/buy).
- **Wedge** — raqobatchilardan ajratib turuvchi tor ustunlik (bizda: audio tili).
- **Gate** — davom etish/to'xtatish qarorini beruvchi mezon.

## Known pitfalls

- Bir nechta nom noaniq ("got", "legend", "obsession") — entity resolution TMDB ID orqali.
- Keyword Planner minimal qiymati 10 — kichik hajmlar oshirib ko'rsatiladi.
- Google Ads sahifasida brauzer orqali uzun matn yozish xavfli (fokus yo'qolsa tez tugmalar ishlaydi) — CSV yuklash ishlatiladi.

## TODO / Known limitations

- TASK-006 tekshirildi (2026-11-25, `docs/research/2026-11-25-streaming-availability-tr.md`): API TR'da Netflix, Prime Video, Disney+, HBO Max (+ Mubi, Crunchyroll, Curiosity, Zee5) — **TOD, tabii, Exxen, Gain yo'q**. 30 nomdan 30 tasi mavjud, 26 tasida türkçe dublaj, 28 tasida altyazı tasdiqlangan; Crunchyroll anime'da til ro'yxati bo'sh (= unknown). Qaror (2026-11-25, founder tavsiyani qabul qildi): 4 mahalliy servis MVP ro'yxatidan olib turildi, Crunchyroll qo'shildi; keyin Watchmode tekshiriladi. API limiti: oyiga 1 000 so'rov. Lokal D1'da birinchi haqiqiy ingest: 343 nom, 472 taklif, sitemap'da 394 indekslanadigan URL.
- TMDB tijoriy litsenziyasi (TASK-005).
- Brend: **Sofo** (founder qarori, 2026-11-03). "Sof" — toza/halol (legal), "sofa" — uyda tomosha. Sub-brendlar: Sofo Cinema, Serial, Toons, Kids, Anime. Domenlar (RDAP bo'sh, 2026-11-03): sofo.tv (asosiy), sofocinema.com, sofoserial.com, sofotoons.com, sofokids.com, sofoanime.com, sofowatch.com, sofodub.com — sub-domenlar 301 redirect → sofo.tv/{bo'lim}. Ro'yxatdan o'tkazish — founder. Logo (tasdiqlangan 2026-11-03): to'q sariq kvadrat ikonka ichida oq "s" + "sofo" yozuvi, shrift Nunito Black 900, ikonka burchagi 27%. Asosiy rang — Sofo Orange #FF5A1F (yalpiz #1FD1A5 o'rniga). Semantik ranglar: dublaj #3B82F6, mavjud #4ADE80, ketayotgan #FBBF24, bepul #A78BFA. Interfeys shrifti — Manrope. TM tekshiruvi: USPTO'da SOFO belgilari boshqa sinflarda (19, 35, 7, 17, 25) — 9/38/41/42 bo'yicha to'qnashuv topilmadi; TÜRKPATENT/EUIPO rasmiy qidiruv kerak.

## Future improvements

- ES (lotin Amerikasi) — 2-bosqich.
- Telegram bot (TASK-044).
- Monetizatsiya variantlari — 5–10K oylik tashrifdan keyin.
