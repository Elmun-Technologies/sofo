# Sofo — holat, tekshiruvlar va topilmalar (2026-12-08)

Bitta joyda: nima qurilgan, nima tekshirilgan, tadqiqotda nima topildi, nima ma'lum cheklov, nima qoldi.
Founder bajaradigan ishlar: **[`instructions/README.md`](instructions/README.md)**. Loyiha bilimi: `CLAUDE.md`.

## 1. Umumiy holat

| Qism | Holat |
| --- | --- |
| Kod (sayt, ingest, MCP, App API, mobil ilova) | ✅ yakunlangan, PRD qabul mezonlari 1–10 kodda bajarilgan |
| Testlar | ✅ hammasi yashil (pastda) |
| Hujjatlar | ✅ `docs/instructions/` (founder), `CLAUDE.md` (texnik), `docs/LAUNCH.md` (qisqa ro'yxat) |
| `main` branch | ⏳ ish `claude/laughing-planck-n1fm5o` da — birlashtirish founder'da (instructions/01 §1) |
| Production | ⏳ deploy, kalitlar, domen — founder (instructions/01–03) |
| Do'kon (App Store / Google Play) | ⏳ hisoblar va build — founder (instructions/05) |

## 2. Nima qurilgan

**Sayt — TR edition (`/tr`, "Türkçe dublaj rehberi"):** bosh sahifa (hero, Top 10, live changes, last chance, coming to digital), film/serial/sezon sahifalari (qisqa javob, "Where to watch", audio × subtitr matritsasi, mavjudlik tarixi, treylerlar, cast, FAQ, JSON-LD), katalog (filmler/diziler/anime, filtrlar), til hublari (türkçe dublaj/altyazı), muharrir to'plamlari, 5 servis sahifasi (Netflix, Prime Video, Disney+, HBO Max, Crunchyroll), yangi va ketayotganlar, treylerlar, chiqish kuzatuvchisi, franshiza, kids, shaxs, qidiruv, My list, alertlar (Telegram), about/privacy, admin.

**Sayt — US edition (`/us`):** bosh sahifa, Spanish audio hubi, Turkish series hubi (TR ↔ US ko'prigi), Free hubi (FAST: Tubi, Pluto TV, Roku…), Public domain (1 yanvar 2027 uchun 1931-yil filmlari o'zi ochiladi), katalog, new & leaving, title sahifalari, "Ask sofo" (LLM'siz savol tahlili).

**Dizayn:** v4 "Live cinema" (dark-first, jonli ticker, harakat `prefers-reduced-motion` ni hurmat qiladi). `docs/design-system.md`.

**Ma'lumot quvuri:** Streaming Availability (availability + audio/subtitr) + TMDB (metadata) → SQLite. Kunlik crawl + rotatsiya, eskirgan nomlarni qayta tekshirish, "Something wrong?" xabarlarini avtomatik qayta tekshirish, ingest idempotent (qayta = 0 hodisa), har o'zgarish `availability_event` ga yoziladi.

**AI:** MCP server `/api/mcp` (search_titles, where_to_watch, new_and_leaving; TR + US), `/llms.txt`, foydalanish statistikasi `/admin`.

**Mobil ilova (`mobile/`, Expo):** 13+ ekran (Tonight, qidiruv, Ask, Browse, dub hub, kalendar, title + sezonlar, My list, Alerts, Me), offline nusxa, share karta (9:16 PNG), push serverisiz mahalliy bildirishnomalar, home-screen widget (iOS + Android), sayt havolalari ilovada, planshet layout. Do'kon matnlari va privacy manifest tayyor.

## 3. Tekshiruvlar (2026-12-08)

| Tekshiruv | Natija |
| --- | --- |
| Sayt lint / typecheck | ✅ toza |
| Sayt unit (vitest) | ✅ 420 |
| Sayt E2E (Playwright, desktop + mobil + API) | ✅ 112/112 |
| Smoke — demo rejim | ✅ 98/98 |
| Smoke — indekslanadigan rejim | ✅ 112/112 |
| SEO probe (59 sahifa, TR + US + sitemap) | ✅ 0 xato |
| Lighthouse mobil (lokal, 22 sahifa) | a11y 100, SEO 100, perf 88–96, CLS 0 |
| Ilova tsc / lint / unit | ✅ toza / toza / 28 |
| Ilova E2E (web build, telefon + planshet) | ✅ 23/23 |
| Ilova iOS / Android / web bundle | ✅ yig'iladi; prebuild ikkala native targetni yaratadi |
| CI (`.github/workflows/checks.yml`) | quality, mobile, app-e2e — PR va `main` uchun |

**Tekshirilmagan (bu muhitda imkonsiz):** haqiqiy telefonda bildirishnoma, widget, universal links, share sheet (instructions/05 §6); joriy Docker image'ning to'liq qayta sinovi (oxirgi Docker sinovi 2026-11-25 da muvaffaqiyatli); server tashqarisidan backup tiklash.

## 4. Topilmalar

### 4.1 Bozor va strategiya (`docs/research/`)

- **TR:** "… türkçe dublaj izle" so'rovlarini pirat saytlar egallagan; qaysi legal servisda turkcha dublaj borligini ko'rsatadigan gid yo'q. Bozor: Netflix 23%, Prime Video 18%, Disney+ 17%, HBO Max 13% — hammasi bizning manbamizda.
- **US:** (1) ispanzabon tomoshabinlarning 72% ispan tilidagi kontentni ko'radi — "X in Spanish" ga servis × til bo'yicha javob beradigan gid yo'q; (2) FAST tomosha +55% (2025), lekin "discovery and metadata haven't kept up"; (3) Public Domain Day 2027 — 1931-yil filmlari (Dracula, Frankenstein, City Lights, M).
- **TR ↔ US:** turk seriallari xalqaro qamrovda 2-o'rinda; "series turcas en español dónde ver" ni pirat saytlar egallagan.
- **AI:** neytral, ko'p servisli, tilni biladigan "qayerda ko'rish" gidi AI assistentlar ichida yo'q. MCP — bizga $0 LLM xarajati.
- **Exit mantiqi:** xaridorlar auditoriya, noyob ma'lumot (til × servis × davlat + tarix) va tarqatish kanalini sotib oladi.
- Keyword Planner: TR 784 so'z / ~277 ming qidiruv oyiga; US 1 012 so'z / ~7,3 mln oyiga.

### 4.2 Ma'lumot manbalari

- Streaming Availability TR'da: Netflix, Prime Video, Disney+, HBO Max, Mubi, Crunchyroll, Curiosity, Zee5. **TOD, tabii, Exxen, Gain — yo'q** (MVP'dan olib turildi).
- 30 mashhur nomdan: 30 tasi legal servisda, 26 tasida türkçe dublaj, 28 tasida altyazı tasdiqlangan. Crunchyroll anime'da til ro'yxati bo'sh → "Not confirmed" (taxmin qilmaymiz).
- Kvota: bepul tarif 1 000 so'rov/oy. TR kunlik ≈ 28–31, US ≈ 6–8 → **birga limitdan oshadi** → `selfhost:refresh:shared` qo'shildi (instructions/02 §4).
- Birinchi real ingest (2026-11-25): 343 nom, 472 taklif, 394 indekslanadigan URL.
- Public domain: 1 183 Wikidata nomzodi → 998 tomosha qilinadigan, 65 tasi 1931-yil (1 yanvar 2027), 120 tasi chiqarilgan (83 tasi ovozli nusxa, 22 tasi arxivda yo'q, 11 tasi TMDB id'siz).
- Uzmovi — pirat belgilari (ko'zgu domenlar, "skachat", havaskor tarjima) → havola bermaymiz. UZ legal yo'llari: Allplay, iTV, Kinopoisk (keyingi bosqich).

### 4.3 QA va xavfsizlik (2026-12-04 … 12-08)

- API: Bearer auth, body limitlari (setup 4 KiB, subscribe 20 000 B, ingest 8 MiB), 400/413/415.
- Server action'lar: origin tekshiruvi fail-closed, int32 chegaralar, rate-limit (10/daq), stored-XSS yo'q (E2E).
- Xavfsizlik headerlari: HSTS (preload'siz), nosniff, Referrer-Policy, X-Frame-Options, CSP (frame-ancestors/base-uri/form-action/object-src), COOP, Permissions-Policy.
- Backup: online snapshot, integrity/FK tekshiruvi, atomik nashr, retention; tiklash mashqi — 25/25 jadval bir xil.
- Prisma 7.10.1 + better-sqlite3 12.6.0 (versiyalar bir xil bo'lishi shart — WAL muammosi).
- Batafsil: `docs/qa-2026-12-04.md`.

### 4.4 SEO audit (2026-12-08)

- 59 sahifa (TR, US, sitemap'dagi hammasi): bitta H1, sarlavha tartibi, title + description (takrorsiz), canonical = o'zi, hreflang, `html lang`, JSON-LD, OG/Twitter, img alt — **0 xato**.
- Tuzatildi: `/` (edition tanlash) da OG/Twitter kartochka yo'q edi; report dialogi sarlavhasining `id` si takrorlanardi.
- Qo'shildi: `GOOGLE_SITE_VERIFICATION`, `BING_SITE_VERIFICATION`, `YANDEX_SITE_VERIFICATION` (Dockerfile build arg'lari bilan).
- Realistik kutish: umumiy so'zlar ("film izle", "Netflix") — yo'q; aniq long-tail ("X türkçe dublaj hangi platformda", "X in Spanish") — ha; yangi domen 3–6 oyda.

## 5. Ma'lum cheklovlar

- Next 16.3+ upstream xatosi: mos kelgan route'dagi `notFound()` SSR'da bo'sh shell qaytaradi (status 404 to'g'ri; next.js #98583 kutilmoqda).
- To'liq script CSP yo'q (GA4/YouTube/Next inline skriptlari nonce talab qiladi → ISR buziladi).
- Rate-limit per-instance — bir nechta replikada ingress kerak (`docs/ingress-rate-limit.md`).
- Email alertlar — provayder tanlanmagan (dry-run).
- Epizod darajasidagi availability, server push, Live Activities — keyingi bosqich.
- `/tr/gizlilik` — yurist tasdiqlaguncha `noindex`.
- Share kartalar serverda render qilinmaydi (`SHARE_CARD_RENDER = false`); ilova kartani telefonda yaratadi.

## 6. Hujjatlar xaritasi

| Hujjat | Nima |
| --- | --- |
| `docs/instructions/` | **Founder yo'riqnomalari** (deploy, ma'lumot, SEO, analytics, ilova, yuridik, MCP, muntazam ishlar, qarorlar) |
| `docs/LAUNCH.md` | Bir sahifalik ishga tushirish ro'yxati |
| `docs/HANDOFF.md` | Har qadamning eski batafsil tavsifi (instructions ichiga ko'chirilgan) |
| `CLAUDE.md` | Texnik bilim manbai (Claude sessiyalari uchun) |
| `docs/PRD.md`, `docs/data-model.md` | Mahsulot talablari, ma'lumot modeli |
| `docs/design-system.md` | Dizayn tizimi (v4) |
| `docs/adr/` | Arxitektura qarorlari (stack, D1, Coolify) |
| `docs/research/` | Bozor, raqobat, manbalar, strategiya |
| `docs/qa-2026-12-04.md`, `docs/selfhost-backup.md`, `docs/ingress-rate-limit.md` | QA hisoboti, backup runbook, ingress |
| `mobile/README.md`, `mobile/STORE.md` | Ilova va do'kon matnlari |
