# Zuu, avval Sofo (Global Movie Search) — CLAUDE.md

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
/prisma              schema.prisma (26 model, validate ✓), migrations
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

## Brend: Zuu (founder qarori, 2026-12-16 — Sofo o'rniga)

- Sabab: sofo.tv boshqa "Sofo" IPTV ilovasida band; nom global bo'lishi, bitta tilga bog'lanmasligi va sub-brendlarga cho'zilishi kerak: Zuu Cinema, Zuu Toons, Zuu Games (keyin o'yinlar → Steam), Zuu Baby, Zuu TV. To'liq tahlil (4 raund, 170+ nom): https://claude.ai/artifact/9Bt3AU7taPykVLxjTkp14y
- Tekshiruv (2026-12-16, RDAP): zuu.tv yozuvsiz (premium narx bo'lishi mumkin), watchzuu.com / getzuu.com / zuucinema.com / zuugames.com bo'sh; zuu.com, zuu.app band. ZUUS Media (AQSh musiqa-video tarmog'i) 2016-yil yanvarida yopilgan; ZUU Co. (Yaponiya) — fintech media, boshqa soha. Kio rad etildi: MTS KION (Rossiya onlayn-kinoteatri) bilan bir harf farq. Rasmiy tovar belgisi qidiruvi (WIPO/EUIPO/TÜRKPATENT/Rospatent/JP) hali qilinmagan.
- Logo — "Ko'zlar" yo'nalishi: kichik harfli yumaloq "zuu" so'z-belgisi (stroke, `currentColor`), "uu" ichida ikki to'q sariq qorachiq o'ngga qaraydi ("qidiryapmiz"). Kod: `components/logo.tsx` (`ZuuMark`, `Logo`), favicon `app/icon.svg` (to'q sariq kvadrat + "uu" ko'zlar), share karta `app/og/_lib/share.tsx`, `public/og-default.png` (`scripts/seo/og-default.tsx` bilan qayta yaratiladi). Belgi media turiga bog'lanmagan (kino lentasi yo'q) — Games ham sig'adi.
- Rang: asosiy to'q sariq #FF5A1F qoladi (token nomi `orange`, hujjatlarda "Sofo Orange" deb qolgan). Sub-brend = faqat aksent rangi (brendbuk 1.1, 2026-12-16): Cinema to'q sariq (ikonkasi tungi — Ink fon), TV #00C2A8, Toons #FFC21A, Games #7B61FF, Baby #6CCBFF; zaxira Music #FF5FA8, Sport #9BDC28. Oq fondagi to'q sariq matn — #C2410C.
- Brend fayllari: `brand/` (logo, ko'zlar belgisi, sub-brend lokaplari, Zuu Media/Studios, ikonkalar, avatarlar, tokenlar; qoidalar `brand/README.md`). Qorachiqlar (169,85) r=12 — `logo.tsx`, `app/icon.svg`, OG rendererlar shu bilan mos turadi. Lokap = so'zbelgi + Nunito 900 kapsula; kompaniya darajasi (Zuu Media) kapsulasiz.
- Shrift (brendbuk taklifi): Nunito 800/900 sarlavha + Inter matn. Manrope'da o'zbek kirilidagi қ ғ ҳ yo'q — saytni ko'chirish alohida task. Matnda o'/g' uchun ‘ (U+2018).
- Ichki nomlar ataylab o'zgartirilmadi (deploy va foydalanuvchi ma'lumotini buzmaslik uchun): `SOFO_*` env o'zgaruvchilari, `sofo.db`, backup fayl nomlari, `sofo:*` localStorage kalitlari, `x-sofo-admin-auth`, `prose-sofo`, package nomi, repo nomi. DB'dagi ro'yxat muallifi default'i `'sofo editors'` (migration talab qiladi) — admin'da qo'lda o'zgartiriladi yoki keyingi migration.
- Kontakt manzillar `hello@ / privacy@ / partners@zuu.tv` — domen olinib, pochta ulanmaguncha ishlamaydi.

## EN edition (US, 2026-12-16 — PR claude/en-edition)

- `lib/editions.ts` `en`: country US, contentLang en, hreflang `en-US`, 5 coreServices. Routes: `/en`, `/en/movies`, `/en/tv-shows`, `/en/anime`, `/en/kids`, `/en/search`, `/en/english-dub`, `/en/english-subtitles`, `/en/new-and-leaving`, `/en/trailers`, `/en/coming-to-digital`, `/en/my-list`, `/en/browse`, `/en/about`, `/en/privacy`; title `/en/movie/{slug}`, `/en/tv/{slug}`, `/season-{n}`, franchise `/en/watch-order/{slug}`, person `/en/person/{slug}`.
- App folders stay Turkish (`app/[lang]/film`, `dizi`, `ara`…): `editionRewrites()` → `next.config.ts` beforeFiles rewrites (local path → folder) + 308 redirects (folder path under /en → local path). Query params stay Turkish (`tip`, `servis`, `dublaj`…).
- Copy per edition: `lib/seo/edition-copy.ts` (`titleTag`, `titleDescription`, `homeCopy`); EN never claims an unconfirmed dub. `dubTerm` for non-TR = "{Lang} dub". KVKK texts only on TR. Privacy page (`app/[lang]/gizlilik`) is edition-aware (KVKK only on TR), still a noindex draft pending legal review; processors = Hetzner (Germany) self-host. TMDB attribution notice ("This product uses the TMDB API but is not endorsed or certified by TMDB.") is in the footer and the privacy terms — required by TMDB's API terms.
- hreflang: cross-edition alternates from `title.localizations`; x-default = en/en-US page, else `/`.
- Data: `migrations/0004_base_us.sql` (country US + service_country for 5 services); `restoreBaseData` runs every `NNNN_base_*` migration. US offers need `pnpm ingest:catalog -- --edition=en` — the 1 000/month SA quota is already used by TR, so US needs a bigger plan (founder decision). US-only services (Hulu, Peacock, Paramount+, Apple TV+) are not in the ingest service map yet.

## 1-yillik reja: kod qismi (2026-12-24, founder topshirig'i)

- **Ask zuu** — `/tr/sor`, `/en/ask` (noindex): bitta gap → filtrlar (`lib/ask/parse.ts`, AI emas, deterministik; TR/EN/FR/DE/ES so'zlari). Hammasiga mos nom bo'lmasa bitta shart ochiq aytib olib tashlanadi; "bolalar" sharti hech qachon olib tashlanmaydi.
- **Vidjet (V7)** — `/embed/{edition}/{movie|tv}/{slug}[?theme=dark]`: skriptsiz, cookie'siz HTML karta; boshqa saytlar iframe qila oladigan yagona yo'l (`EMBED_HEADERS`). Kod olish sahifasi `/tr/widget`, `/en/widget`. Qisqa javob jumlasi hamma joyda `lib/answer-text.ts` dan.
- **Feed** — `/feed/{edition}/{new|dubs|leaving}.xml` (demo rejimda 404), `/llms.txt`. **IndexNow** (Bing/Yandex): `INDEXNOW_KEY` bo'lsa `selfhost:refresh` oxirida o'zgargan sahifalar yuboriladi.
- **Telegram bot (TASK-044)** — `lib/telegram/bot.ts`: nom yozilsa qisqa javob, istak yozilsa ro'yxat, `/tr`, `/en` boshqa davlat. Darhol javob: `TELEGRAM_WEBHOOK_SECRET` + bir marta `pnpm telegram:webhook` (`/api/telegram`, javob HTTP body'da). Webhook bo'lmasa `alerts:dispatch` har ishga tushganda javob beradi. Xabar matni saqlanmaydi va logga yozilmaydi.
- **FR, DE, ES editionlar** — `lib/editions.ts` `READY_EDITIONS`, default o'chiq; `NEXT_PUBLIC_EDITIONS=fr,de,es` (build + runtime) yoqadi. Mahalliy atamalar: VF/VOSTFR, deutsche Synchro, doblaje en español (poster belgisi qisqa: `dubBadge`). TMDB nomlari yoqilgan edition tillari uchun ham olinadi (`lib/ingest/fetch-metadata.ts`). Matnlarni ochishdan oldin shu tilda so'zlashuvchi o'qib chiqishi kerak. Base data: `0005_base_eu.sql`.
- **Fasl va shaxs sahifalari** — o'z darvozasi bor (`seasonGate`, `personGate`), lekin `SOFO_INDEX_SEASONS=1` / `SOFO_INDEX_PERSONS=1` qo'yilmaguncha noindex. Sahifa metadata'si va sitemap bitta qoidadan foydalanadi.
- **Oylik hisobot (V8)** — `/admin/report` + CSV: faqat yozib borilgan `availability_event`lar.
- **Hajm** — Prisma'ning 999 bind chegarasi ~1 000 nomdan keyin sitemap/admin'ni yiqitardi: `lib/db.ts` `SQLITE_BIND_VALUES`. 10 000 nomda sinalgan (`scripts/bench/*`). Bazada yo'q servis ingest'ni to'xtatmaydi, `unknownServices` da ko'rinadi.
- Migratsiya qo'shilganda demo ma'lumotga tegmaslik: `python3 scripts/d1/build-bundle.py --migrations-only`.
- Build xotirasi ~1,7 GB; `experimental.cpus` va thread cheklovlari foyda bermadi (o'lchangan), qo'shilmadi.

## Starter lists (SEO plan, 2026-12-16)

- `lib/admin/list-presets.ts`: first list pages from the keyword map (TR: kore-dizileri-netflix, hint-filmleri-netflix, aksiyon-filmleri, anime; EN: crunchyroll-anime). A preset matches type / original language / TMDB genre / animation / service and needs a **confirmed** edition-language offer (`confirmed_yes`) — unknown never counts.
- `/admin/lists` → "Starter lists" panel shows matching counts; "Create draft" (`createListFromPreset`) makes an **unpublished** list with the top 30 by TMDB popularity. The editor checks titles, writes the intro (human-written rule stands) and publishes. `MIN_LIST_ITEMS = 12` (proposed, founder may change) — the panel marks lists below it.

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

- `docs/design-system.md` — DS4 dizayn tizimi (tokenlar, theme-dark, komponentlar); DS3 arxivi pastda.
- `docs/HANDOFF.md` — founder tomonidan ulanadigan narsalar ro'yxati.
- `docs/PRD.md` — PRD v2 (Sofo, 20 sahifa turi, qiymatlar, bosqichlar, acceptance criteria).
- `docs/data-model.md` — ma'lumotlar modeli, ingest diff → event, qisqa javob algoritmi, sifat darvozasi.
- `prisma/schema.prisma` — sxema (SQLite: self-host better-sqlite3 yoki D1; qidiruv — `lib/search.ts` TypeScript trigram).
- `docs/adr/0001-tech-stack.md` — dastlabki stack (Postgres/Vercel); keyin ADR 0002 (D1) va ADR 0003 (Coolify, production) bilan almashgan.

## Naming & coding standards

- TypeScript strict. Fayl nomlari kebab-case, React komponentlar PascalCase.
- DB: jadval va ustunlar snake_case; Prisma model nomlari PascalCase.
- Server Components default; client component faqat interaktivlik kerak bo'lsa.
- Har bir tashqi API chaqiruv `lib/sources/*` ichida, retry va rate-limit bilan.

## Environment variables (qiymatlarsiz)

```
SETUP_TOKEN=            # Sites secret — /api/setup (D1 has no URL)
NEXT_PUBLIC_EDITIONS=   # fr,de,es — build + runtime; empty = TR + US
SOFO_INDEX_SEASONS=     # 1 = season pages may be indexed (own gate)
SOFO_INDEX_PERSONS=     # 1 = person pages may be indexed (own gate)
INDEXNOW_KEY=           # optional, Bing/Yandex
TELEGRAM_WEBHOOK_SECRET= # instant bot answers, with pnpm telegram:webhook
INGEST_TOKEN=           # Sites secret — /api/ingest; same value in GitHub Actions (+ INGEST_URL)
SOFO_DEMO_DATA=         # Sites var — 0 once real data is loaded
SOFO_SQLITE_PATH=       # self-host only (Docker default /data/sofo.db); unset = Cloudflare D1
STREAMING_AVAILABILITY_API_KEY=
TMDB_API_KEY=
NEXT_PUBLIC_SITE_URL=
NEXT_PUBLIC_GA_ID=
NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION=   # optional, build-time (GSC can verify by DNS instead)
NEXT_PUBLIC_BING_SITE_VERIFICATION=     # optional, build-time
```

Sirlar faqat `.env.local`, Coolify env yoki GitHub Actions secrets'da. Repo'ga commit qilinmaydi.

## SEO rules

- Launch prep (2026-12-16): title tag `{Ad} (yıl) nereden izlenir? Türkçe dublaj var` (dub confirmed) / `… Türkçe dublaj var mı?` (not confirmed) — from Google autocomplete ("nereden izlenir", "türkçe dublaj var mı"); search stopwords include "nereden", "izleyebilirim", "izlenebilir". Verification meta via `siteVerification()` (`lib/site.ts`). `app/manifest.ts` + `app/apple-icon.png` + `public/icon-192/512.png` (from `app/icon.svg`); home WebSite JSON-LD carries `publisher` Organization with logo. Keyword map and first-pages plan: `/mnt/project-files/zuu-seo/keyword-research-2026-12-16.md` (project files, not in repo).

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
- Editions: `lib/editions.ts` (`tr` live, `en` added 2026-12-16; `dynamicParams=false` → other codes 404). Two root layouts: `app/(editions)` for `/` (edition picker, no IP redirect) and `app/[lang]` (header, footer, mobile tab bar < 768px). `<html lang>` = edition hreflang (`tr`), UI copy English.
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
- **Production write path (2026-11-25):** the Worker holds no API keys. A runner crawls (`pnpm ingest:catalog`), then `pnpm ingest:push -- --target=<site>` (needs `INGEST_TOKEN` + `TMDB_API_KEY`): asks `/api/ingest` which titles exist (`kind: known`), fetches TMDB metadata only for new ones, posts `metadata` (≤10/request) then `availability` (≤25/request). The endpoint (`app/api/ingest/route.ts`, payload parser `lib/ingest/payload.ts`, unit-tested) runs the same `apply.ts` diff, so a re-push is idempotent (0 events). Verified locally: demo → `clear-demo` → push = 314 titles / 421 offers, second push 421 unchanged.
- First production import: deploy → `/api/setup {"action":"migrate"}` → `{"action":"clear-demo"}` (deletes sample rows, restores base services; refuses once real offers exist) → push → set `SOFO_DEMO_DATA=0`.
- Title list: `data/titles.csv` (`tmdb_id,type`, `#` comments, duplicates ignored). Commands: `pnpm ingest:metadata [-- --limit=50 --dry-run --file=…]` and `pnpm ingest:availability [-- --edition=tr --limit=50 --dry-run --file=…]` (default list = every title in the DB). Cron: `.github/workflows/ingest.yml` — daily catalogue crawl + push (needs repo secrets `STREAMING_AVAILABILITY_API_KEY`, `TMDB_API_KEY`, `INGEST_TOKEN`, `INGEST_URL`; skips with a notice otherwise).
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
- **Quota warning (2026-12-16):** GitHub Actions `ingest.yml` is active again since PR #25 (daily 03:17 UTC, ≈ 540 SA requests/month). Running it together with the Coolify task (≈ 840/month) exceeds the 1 000 quota — once the Coolify Scheduled Task runs on Hetzner, make `ingest.yml` `workflow_dispatch`-only (branch `claude/fix-ingest-pnpm` has that commit).
- Fill the DB (primary, 2026-11-25): Coolify env `TMDB_API_KEY` + `STREAMING_AVAILABILITY_API_KEY` (runtime), then in the container `pnpm selfhost:refresh` = catalogue crawl (12 popular + 3 animation + 8 rotation pages = 23 SA requests; see Ingest → Coverage & cost) → TMDB metadata → availability from the cache → **stale sweep** (`--stale=5`: re-checks the 5 oldest titles not checked for 9+ days via `/shows/{id}`, so titles that fell out of the popular pages still get deactivated when they leave; `lib/ingest/stale.ts`) → `POST /api/revalidate` (drops the ISR cache; pages otherwise keep an empty render for up to 1 h). Daily: Coolify Scheduled Task `pnpm selfhost:refresh` at `17 3 * * *` (≈ 28 requests/day ≈ 840/month of the 1 000 quota).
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
- ~~Brend: **Sofo**~~ — 2026-12-16 da **Zuu** bilan almashtirildi (yuqoridagi "Brend: Zuu" bo'limi). Tarix: brend **Sofo** (founder qarori, 2026-11-03). "Sof" — toza/halol (legal), "sofa" — uyda tomosha. Sub-brendlar: Sofo Cinema, Serial, Toons, Kids, Anime. Domenlar (RDAP bo'sh, 2026-11-03): sofo.tv (asosiy), sofocinema.com, sofoserial.com, sofotoons.com, sofokids.com, sofoanime.com, sofowatch.com, sofodub.com — sub-domenlar 301 redirect → sofo.tv/{bo'lim}. Ro'yxatdan o'tkazish — founder. Logo (tasdiqlangan 2026-11-03): to'q sariq kvadrat ikonka ichida oq "s" + "sofo" yozuvi, shrift Nunito Black 900, ikonka burchagi 27%. Asosiy rang — Sofo Orange #FF5A1F (yalpiz #1FD1A5 o'rniga). Semantik ranglar: dublaj #3B82F6, mavjud #4ADE80, ketayotgan #FBBF24, bepul #A78BFA. Interfeys shrifti — Manrope. TM tekshiruvi: USPTO'da SOFO belgilari boshqa sinflarda (19, 35, 7, 17, 25) — 9/38/41/42 bo'yicha to'qnashuv topilmadi; TÜRKPATENT/EUIPO rasmiy qidiruv kerak.

## Future improvements

- ES (lotin Amerikasi) — 2-bosqich (Ispaniya editioni tayyor, o'chiq).
- Monetizatsiya variantlari — 5–10K oylik tashrifdan keyin.
