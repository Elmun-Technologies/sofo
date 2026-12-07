# Sofo — ishga tushirish (yakuniy ro'yxat, 2026-12-07)

Kod tomoni **yakunlandi**. Qolgan hamma narsa — kalitlar, domen, hisoblar, yuridik tasdiq — founder (yoki deploy agenti) qadami. Bu fayl ularni **tartib bilan** beradi. Har qadamning tafsiloti `docs/HANDOFF.md` da (§ raqami ko'rsatilgan).

## 1. Nima tayyor

| Qism | Holat | Qayerda |
| --- | --- | --- |
| Sayt TR (`/tr`) — bosh, film/serial/sezon, katalog, hublar, servislar, yangi/ketayotganlar, treylerlar, franshiza, kids, shaxs, qidiruv, My list, alertlar, about/privacy | ✓ v4 "Live cinema" | `app/[lang]` |
| Sayt US (`/us`) — Spanish audio, Turkish series, Free (FAST), public domain (PD Day 2027), Ask sofo | ✓ | `app/us` |
| Ingest (TR + US), kunlik yangilash, stale sweep, backup | ✓ | `scripts/ingest`, `scripts/selfhost` |
| MCP server (AI assistentlar uchun) + `/llms.txt` | ✓ | `/api/mcp` |
| App API v1 (read-only) | ✓ | `/api/app/v1/*` |
| Mobil ilova (iPhone, iPad, Android) — 13+ ekran, offline nusxa, share karta, mahalliy bildirishnomalar, home-screen widget, sayt havolalari ilovada | ✓ kod; do'kon build — founder | `mobile/`, `mobile/STORE.md` |
| Testlar | sayt unit 415, E2E 112, smoke (demo) 98, ilova unit 28, ilova E2E 23 | `pnpm test`, `pnpm test:e2e`, `pnpm smoke`, `pnpm test:app` |
| CI | `checks.yml`: quality (lint/type/unit/build/E2E), mobile, app-e2e | `.github/workflows` |

## 2. Ishga tushirish tartibi

| # | Qadam | Kim | HANDOFF |
| --- | --- | --- | --- |
| 0 | `claude/laughing-planck-n1fm5o` branch'ini `main` ga birlashtirish (PR; CI yashil bo'lishi kerak) | founder | — |
| 1 | Coolify deploy: `/data` volume, env (`SOFO_DEMO_DATA=0`, `NEXT_PUBLIC_SITE_URL`, `INGEST_TOKEN`, `SETUP_TOKEN`, `ADMIN_USER`, `ADMIN_PASSWORD`) | deploy agenti / founder | §0 |
| 2 | Kalitlar: `TMDB_API_KEY`, `STREAMING_AVAILABILITY_API_KEY` → `pnpm selfhost:refresh` → kunlik Scheduled Task | founder | §0.6, §1 |
| 3 | US ma'lumoti + PD metadata: `pnpm selfhost:refresh:us`, `pnpm ingest:push -- --source=pd` | founder | §9, §10 |
| 4 | Tekshiruv: konteynerda `pnpm smoke -- --base=http://localhost:3000` (hammasi ✓) | deploy agenti | §0.7 |
| 5 | Domen `sofo.tv` + HTTPS, Search Console, `sitemap.xml` | founder | §2 |
| 6 | GA4 (`NEXT_PUBLIC_GA_ID`), Telegram bot + `ALERTS_SECRET` | founder | §3 |
| 7 | Yuridik: `/tr/gizlilik` matnini yurist ko'rib chiqadi, pochta qutilari (`hello@`, `privacy@`) ishlaydi, TMDB tijoriy litsenziyasi | founder | §4 |
| 8 | MCP kataloglari (official MCP Registry, Smithery, Glama, mcp.so) | founder | §8 |
| 9 | Ilova: Expo + Apple Developer + Google Play hisoblari → `cd mobile && npx eas-cli@latest build --platform all --profile production` → TestFlight / internal testing | founder | §11 |
| 10 | Ilova telefonda sinov: bildirishnoma (fon tekshiruvi), bildirishnomani bosish, havola → ilova (quyidagi 4-bo'lim) | founder | §11 |
| 11 | Do'kon formasi: `mobile/STORE.md` (matn, kalit so'zlar, privacy javoblari), skrinshotlar `pnpm app:store-shots` (production'ga qarshi) | founder | §11 |
| 12 | `APP_APPLE_TEAM_ID`, `APP_ANDROID_SHA256` sayt env'iga → `/.well-known/*` javob beradi | founder | §11 |

## 3. Ishga tushgandan keyin (muntazam)

- Har deploy'dan keyin: `pnpm smoke -- --base=<domen>`.
- Har kuni avtomatik: `selfhost:refresh` (TR) va `selfhost:refresh:us`; zaxira `selfhost:backup` + server tashqarisiga nusxa.
- Haftada bir: Search Console (indekslangan sahifalar, xatolar), `/admin` (reportlar, AI chaqiruvlari), Streaming Availability kvotasi (`X-Quota-Used`).
- Dekabrda: `pnpm pd:build` (keyingi yil public domain ro'yxati).
- 90-kun gate: 4 000+ indekslangan sahifa, 50 000+ oylik organik tashrif, 10%+ outbound click.

## 4. Faqat qurilmada tekshiriladigan narsalar

Web va JS bundle darajasida tekshirilgan, haqiqiy telefonda sinalmagan:
- Fon tekshiruvi (`expo-background-task`, OS taxminan 12 soatda) → mahalliy bildirishnoma; birinchi tekshiruv faqat baseline yozadi, bildirishnoma ikkinchi tekshiruvdan boshlanadi.
- Bildirishnomani bosish → title ekrani.
- `https://sofo.tv/tr/film/...` havolasi o'rnatilgan ilovada ochilishi (12-qadamdan keyin).
- Share rasm (`react-native-view-shot` → share sheet).
- Home-screen widget (iOS va Android): qo'shish, qatorni bosish → title, fonda yangilanishi.

## 5. Ataylab qurilmagan (keyingi bosqich)

- Epizod darajasidagi availability, server push, Live Activities.
- Email alert provayderi (hozir dry-run), monetizatsiya (5–10K oylik tashrifdan keyin), boshqa editionlar (ES, FR).
- To'liq script CSP (GA4/YouTube/Next inline skriptlari nonce talab qiladi — ISR buziladi).
- Upstream: Next 16.3+ da mos kelgan route'dagi `notFound()` SSR'da bo'sh shell qaytaradi (next.js #98583 kutilmoqda); foydalanuvchi baribir 404 sahifani ko'radi.
