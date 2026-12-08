# Sofo — ishga tushirish (yakuniy ro'yxat, 2026-12-08)

Kod tomoni **yakunlandi** (PRD qabul mezonlari 1–10 kodda bajarilgan). Qolgan hamma narsa — server, kalitlar, domen, hisoblar, yuridik tasdiq — founder (yoki deploy agenti) qadami. Bu fayl ularni **tartib bilan** beradi.

**Bosqichma-bosqich yo'riqnomalar: [`docs/instructions/`](instructions/README.md)** (deploy, ma'lumot, SEO, analytics, ilova, yuridik, MCP, muntazam ishlar, qarorlar). Nima qurilgani va topilgani: [`docs/STATUS.md`](STATUS.md). Eski batafsil tavsif: `docs/HANDOFF.md` (§).

## 1. Nima tayyor

| Qism | Holat | Qayerda |
| --- | --- | --- |
| Sayt TR (`/tr`) — bosh, film/serial/sezon, katalog, hublar, servislar, yangi/ketayotganlar, treylerlar, franshiza, kids, shaxs, qidiruv, My list, alertlar, about/privacy | ✓ v4 "Live cinema" | `app/[lang]` |
| Sayt US (`/us`) — Spanish audio, Turkish series, Free (FAST), public domain (PD Day 2027), Ask sofo | ✓ | `app/us` |
| Ingest (TR + US), kunlik yangilash, stale sweep, backup | ✓ | `scripts/ingest`, `scripts/selfhost` |
| MCP server (AI assistentlar uchun) + `/llms.txt` | ✓ | `/api/mcp` |
| App API v1 (read-only) | ✓ | `/api/app/v1/*` |
| Mobil ilova (iPhone, iPad, Android) — 13+ ekran, offline nusxa, share karta, mahalliy bildirishnomalar, home-screen widget, sayt havolalari ilovada | ✓ kod; do'kon build — founder | `mobile/`, `mobile/STORE.md` |
| Testlar | sayt unit 420, E2E 112, smoke demo 98 / indexed 112, SEO probe 59 sahifa 0 xato, ilova unit 28, ilova E2E 23 | `pnpm test`, `pnpm test:e2e`, `pnpm smoke`, `pnpm test:app` |
| CI | `checks.yml`: quality (lint/type/unit/build/E2E), mobile, app-e2e | `.github/workflows` |

## 2. Sizga qoladigan ishlar (faqat shular)

Kod, testlar, hujjatlar va do'kon materiallari tayyor. Quyidagilarni men qila olmayman — ular server, hisob yoki yuridik qaror.

### A. Server (siz yoki deploy agenti)

| # | Qadam | Yo'riqnoma |
| --- | --- | --- |
| A1 | `claude/laughing-planck-n1fm5o` → `main` (PR; men "PR och" desangiz ochaman, birlashtirish — siz) | instructions/01 §1 |
| A2 | Coolify deploy: `/data` volume, env `SOFO_DEMO_DATA=0`, `NEXT_PUBLIC_SITE_URL`, `INGEST_TOKEN`, `SETUP_TOKEN`, `ADMIN_USER`, `ADMIN_PASSWORD` | instructions/01 |
| A3 | Kalitlar `TMDB_API_KEY`, `STREAMING_AVAILABILITY_API_KEY` → `pnpm selfhost:refresh` bir marta | instructions/02 §1–2 |
| A4 | Scheduled Tasks: TR `pnpm selfhost:refresh:shared` (`17 3 * * *`; bepul 1 000/oy tarifda US bilan birga — to'liq `selfhost:refresh` + US limitdan oshadi), `pnpm selfhost:refresh:us` (`47 3 * * *`), `pnpm selfhost:backup` (`47 2 * * *`). Ixtiyoriy: `pnpm alerts:dispatch` har soatda | instructions/02 §4 |
| A5 | US + public domain metadata: `pnpm ingest:push -- --source=pd --target=http://localhost:3000` (konteynerda) bir marta | instructions/02 §3 |
| A6 | Tekshiruv: konteynerda `pnpm smoke -- --base=http://localhost:3000` (hammasi ✓) | instructions/01 §5 |
| A7 | Domen `sofo.tv` + HTTPS, Search Console (+ Bing / Yandex Webmaster), `sitemap.xml` yuborish. Tasdiqlash: DNS TXT yozuvi **yoki** HTML-tag usuli — Coolify env `GOOGLE_SITE_VERIFICATION` / `BING_SITE_VERIFICATION` / `YANDEX_SITE_VERIFICATION` (build + runtime, faqat token qiymati), keyin redeploy | instructions/03 |
| A8 | Env: `NEXT_PUBLIC_GA_ID` (GA4), `TELEGRAM_BOT_TOKEN` + `ALERTS_SECRET`; ilova build'dan keyin `APP_APPLE_TEAM_ID`, `APP_ANDROID_SHA256` | instructions/04, 05 §5 |

### B. Hisoblar va yuridik (siz)

| # | Qadam | Yo'riqnoma |
| --- | --- | --- |
| B1 | Yurist: `/tr/gizlilik` matni; `hello@`, `privacy@` pochtalari; TMDB tijoriy litsenziyasi; TÜRKPATENT/EUIPO qidiruvi | instructions/06 |
| B2 | Expo + Apple Developer + Google Play hisoblari → `cd mobile && npx eas-cli@latest build --platform all --profile production` → TestFlight / internal testing | instructions/05 |
| B3 | Do'kon formasi: `mobile/STORE.md` dagi tayyor matnlar; skrinshotlar `pnpm app:store-shots` (production domenga qarshi) | instructions/05 §4 |
| B4 | MCP kataloglari (official MCP Registry, Smithery, Glama, mcp.so) — domen ishlagach | instructions/07 |

### C. Telefonda sinov (siz, B2 dan keyin) — 4-bo'lim va instructions/05 §6

### D. Qarorlar — instructions/09 (kvota varianti, email provayderi, HSTS preload, Dub report, keyingi edition)

## 3. Ishga tushgandan keyin (muntazam)

- Har deploy'dan keyin: `pnpm smoke -- --base=<domen>`.
- Har kuni avtomatik: `selfhost:refresh` (TR: crawl → metadata → availability → ochiq "Something wrong?" xabarlarini qayta tekshirish → sahifa keshini yangilash → Telegram alertlar) va `selfhost:refresh:us`; zaxira `selfhost:backup` + server tashqarisiga nusxa.
- `/admin/qa`: avtomatik qayta tekshirilgan xabarlar `rechecking` holatida turadi — fixed/rejected deb belgilang.
- Haftada bir: Search Console (indekslangan sahifalar, xatolar), `/admin` (reportlar, AI chaqiruvlari), Streaming Availability kvotasi (`X-Quota-Used`).
- Dekabrda: `pnpm pd:build` (keyingi yil public domain ro'yxati).
- 90-kun gate: 4 000+ indekslangan sahifa, 50 000+ oylik organik tashrif, 10%+ outbound click.

## 4. Faqat qurilmada tekshiriladigan narsalar

Web va JS bundle darajasida tekshirilgan, haqiqiy telefonda sinalmagan:
- Fon tekshiruvi (`expo-background-task`, OS taxminan 12 soatda) → mahalliy bildirishnoma; birinchi tekshiruv faqat baseline yozadi, bildirishnoma ikkinchi tekshiruvdan boshlanadi.
- Bildirishnomani bosish → title ekrani.
- `https://sofo.tv/tr/film/...` havolasi o'rnatilgan ilovada ochilishi (A8 dan keyin).
- Share rasm (`react-native-view-shot` → share sheet).
- Home-screen widget (iOS va Android): qo'shish, qatorni bosish → title, fonda yangilanishi.

## 5. Ataylab qurilmagan (keyingi bosqich)

- Epizod darajasidagi availability, server push, Live Activities.
- Email alert provayderi (hozir dry-run), monetizatsiya (5–10K oylik tashrifdan keyin), boshqa editionlar (ES, FR).
- To'liq script CSP (GA4/YouTube/Next inline skriptlari nonce talab qiladi — ISR buziladi).
- Upstream: Next 16.3+ da mos kelgan route'dagi `notFound()` SSR'da bo'sh shell qaytaradi (next.js #98583 kutilmoqda); foydalanuvchi baribir 404 sahifani ko'radi.
