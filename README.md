# sofo

**Every movie. Every service. Your language.**

Sofo — film yoki serialni **qaysi legal servisda**, **qaysi davlatda** va **qaysi audio/subtitr tilida** ko'rish mumkinligini ko'rsatadigan gid. Editionlar: **Türkiye** (`/tr`, "Türkçe dublaj rehberi") va **AQSh** (`/us`, Spanish audio, Turkish series, Free, Public domain). Mobil ilova (iPhone, iPad, Android) va AI assistentlar uchun MCP server.

- Video saqlamaymiz — faqat rasmiy servisga yo'naltiramiz. Pirat havolalar yo'q.
- Til ma'lumoti **hech qachon taxmin qilinmaydi**: servis tasdiqlamasa → "Not confirmed by the service".
- Har bir mavjudlik yozuvida `checked_at` ko'rsatiladi; har o'zgarish tarixga yoziladi.

> **Founder uchun boshlash nuqtasi:** [`docs/instructions/`](docs/instructions/README.md) — deploy, ma'lumot, SEO, analytics, ilova, yuridik, MCP va muntazam ishlar bosqichma-bosqich. Holat, tekshiruvlar va topilmalar: [`docs/STATUS.md`](docs/STATUS.md). Qisqa ro'yxat: [`docs/LAUNCH.md`](docs/LAUNCH.md).

<p>
  <img src="docs/screenshots/home-desktop.jpg" width="49%" alt="Bosh sahifa (desktop)">
  <img src="docs/screenshots/title-desktop.jpg" width="49%" alt="Film sahifasi (desktop)">
</p>
<p>
  <img src="docs/screenshots/home-mobile.jpg" width="24%" alt="Bosh sahifa (mobil)">
  <img src="docs/screenshots/title-mobile.jpg" width="24%" alt="Film sahifasi (mobil)">
</p>

> Skrinshotlardagi ma'lumotlar — **namuna** (seed). Haqiqiy ma'lumot TMDB + Streaming Availability ingest orqali keladi.

> Skrinshotlardagi ma'lumotlar — **namuna** (seed). Haqiqiy ma'lumot TMDB + Streaming Availability ingest orqali keladi.

---

## Imkoniyatlar

| Bo'lim | URL | Nima bor |
|---|---|---|
| Bosh sahifa | `/tr`, `/us` | Hero, Top 10, live changes (haqiqiy `availability_event`), last chance, coming to digital |
| Film / serial | `/tr/film\|dizi/{slug}`, `/us/movie\|tv/{slug}` | **Qisqa javob**, "Where to watch" (eng arzon yo'l), audio × subtitr matritsasi, mavjudlik tarixi, sezonlar va qismlar, rasmiy treylerlar, cast, FAQ, JSON-LD (`Movie`/`TVSeries` + `WatchAction`) |
| Katalog | `/tr/filmler\|diziler\|anime`, `/us/movies\|series\|anime` | Janr, servis, audio, taklif turi, saralash (filtrlar `noindex`) |
| Til hublari | `/tr/turkce-dublaj`, `/tr/turkce-altyazi`, `/us/spanish-audio`, `/us/turkish-series` | Faqat tasdiqlangan til |
| Bepul | `/us/free`, `/us/public-domain` | FAST servislar; 1931-yil filmlari 1 yanvar 2027 da o'zi ochiladi (Internet Archive pleyeri) |
| Servislar | `/tr/{netflix, prime-video, disney-plus, hbo-max, crunchyroll}` | Yangi, Top 10, dublajlilar, ketayotganlar |
| Yangi va ketayotganlar | `/tr/yeni-ve-ayrilanlar`, `/us/new-and-leaving` | Kunlik o'zgarishlar |
| Boshqa (TR) | `/tr/cocuk`, `/tr/fragmanlar`, `/tr/yakinda-dijitalde`, `/tr/seri/{slug}`, `/tr/kisi/{slug}` | Kids, treylerlar, chiqish kuzatuvchisi, franshiza, shaxs |
| Qidiruv | `/tr/ara`, `/us/search` (Ask sofo) | Trigram qidiruv ("vahsi" = "Vahşi"), US savol tahlili LLM'siz |
| My list + alertlar | `/tr/listem` | Login'siz (localStorage), Telegram alertlar |
| Admin | `/admin` | KPI, "Something wrong?" navbati, to'plam muharriri, sahifa inventari, AI chaqiruvlari |
| AI | `/api/mcp`, `/llms.txt` | MCP server: `search_titles`, `where_to_watch`, `new_and_leaving` (TR + US) |
| Ilova API | `/api/app/v1/*` | Read-only, mobil ilova uchun |
| Mobil ilova | `mobile/` | Expo: Tonight, Ask, Browse, title, My list, Alerts, offline, share karta, mahalliy bildirishnomalar, widget |
| SEO | `/sitemap.xml`, `/robots.txt` | Sifat darvozasi: faqat indekslanadigan sahifalar; hreflang `tr` ↔ `en-US` |

## Texnologiyalar

Next.js 16 (App Router, ISR) · React 19 · TypeScript (strict) · Tailwind CSS v4 · **SQLite + Prisma 7** (production: Coolify + Docker, `better-sqlite3`, fayl `/data/sofo.db`; zaxira yo'l: Cloudflare Workers + D1) · Vitest · Playwright · Expo SDK 58 (ilova). Qarorlar: [`docs/adr/`](docs/adr/) (0001 stack, 0002 D1, **0003 self-host Coolify**).

## Ishga tushirish (lokal)

Talab: **Node 20+**, **pnpm 9**. Docker kerak emas — lokal D1 (SQLite) `.wrangler/` papkasida.

```bash
pnpm install                 # bog'liqliklar + prisma generate
cp .env.example .env.local   # ixtiyoriy kalitlar (TMDB, Telegram, admin…)
pnpm db:migrate              # lokal D1 ← migrations/*.sql
pnpm db:seed                 # namuna ma'lumot: nomlar, servislar, sezonlar, tarix, to'plamlar
pnpm dev                     # http://localhost:3000/tr
```

Workers'dagi kabi tekshirish: `sites_prepare_next` (yoki Publish) build'idan keyin `wrangler dev --config freebuff.wrangler.jsonc`.

### Tekshiruvlar

```bash
pnpm lint
pnpm typecheck
pnpm test
pnpm build
# Sayt ishlab turganda, lokal namuna bazasi uchun:
pnpm smoke -- --base=http://localhost:3000 --demo
# Haqiqiy ma'lumotli production sayt uchun (--demo bermang):
pnpm smoke -- --base=https://sofo.tv
```

`--demo` robots.txt butun saytni indekslashdan yopganini, title sahifalarda `noindex` borligini va
sitemap bo'shligini tekshiradi. Production tekshiruvlari esa sitemap'da indekslanadigan nomlarni kutadi.
API kalitlarisiz lint, TypeScript, unit testlar va build bajariladi; **checks** GitHub Actions workflow'i
PR ochilganda va `main` yangilanganda ularni avtomatik ishga tushiradi.
Shriftlar `public/fonts/` ichida saqlanadi — build Google Fonts'ga bog'liq emas.

### Brauzer testlari (desktop va mobil)

```bash
pnpm exec playwright install --with-deps chromium  # birinchi marta
pnpm build
pnpm test:e2e
```

Playwright avtomatik ravishda **3100-portda** production serverni ishga tushiradi va
`.cache/e2e/sofo.db` ichidagi alohida demo bazasidan foydalanadi — production bazasini ishlatmaydi.
Testlar onboarding/cookie roziligi, klaviaturali qidiruv, audio filtri va kesh, katalog filtrlari,
My list saqlanishi va tablar orasidagi sinxronlashni tekshiradi. Buzilgan, bloklangan va to'lgan
localStorage holatlari ham qamrab olingan. Bloklangan/to'lgan storage'da o'zgarishlar shu sahifa
sessiyasida xotirada qoladi, reload'dan keyin saqlanishi kafolatlanmaydi.

- Ishlab turgan **test/demo** saytni tekshirish: `PLAYWRIGHT_BASE_URL=http://localhost:3000 pnpm test:e2e`.
- O'rnatilgan Chromium fayli uchun: `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH=/path/to/chromium`.
- Hisobot: `artifacts/playwright/report/index.html`; xatolarda screenshot va trace saqlanadi.
- Tashqi rasm/analytics so'rovlari testlarda bloklanadi; ular jonli integratsiya tekshiruvi emas.

**checks** workflow'i brauzer va API testlarini ham bajaradi va xatolardagi diagnostikani 7 kun saqlaydi.
Faqat API tekshiruvlari: `pnpm test:e2e --project=api` (brauzer binary'si talab qilinmaydi).
API testlari alohida demo serverdagi ommaga ma'lum **test** credential'laridan foydalanadi;
`PLAYWRIGHT_BASE_URL` berilsa, mutatsion API testlari xavfsizlik uchun o'tkazib yuboriladi.

### API shartlari va production xavfsizligi

- `/api/setup`, `/api/ingest`, `/api/revalidate` uchun `Authorization: Bearer <token>` majburiy;
  `Bearer` prefiksisiz yalang'och token qabul qilinmaydi. Token sozlanmagan bo'lsa endpoint 404.
- `/api/setup`, `/api/ingest`, `/api/subscribe` faqat `Content-Type: application/json` qabul qiladi
  (`charset=utf-8` mumkin). Noto'g'ri format — 400, boshqa media type — 415, limitdan katta body — 413.
- Body limitlari **baytlarda**, stream o'qilayotganida tekshiriladi: setup — 4 KiB,
  subscribe — 20 000 bayt, ingest — 8 MiB. Ingest batch soni limitlari ham saqlanadi.
- Admin HTTP Basic autentifikatsiyasi UTF-8 belgili login/parollarni qo'llaydi. Production'da
  `ADMIN_USER` / `ADMIN_PASSWORD` berilmasa admin ochilmaydi.
- Production Telegram obunalariga maxfiy `ALERTS_SECRET` kerak (`CRON_SECRET` zaxira).
  Kamida 32 belgili tasodifiy qiymat tavsiya etiladi. Ikkalasi ham yo'q bo'lsa yangi user/alert
  yaratilmaydi va 503 qaytadi; development kaliti production'da ishlatilmaydi.

Admin: `.env.local` ga `ADMIN_USER` / `ADMIN_PASSWORD` qo'ying (developmentda ularsiz ham ochiladi, productionda ularsiz `/admin` — 404).

## Buyruqlar

| Buyruq | Vazifasi |
|---|---|
| `pnpm dev` / `pnpm build` / `pnpm start` | Next.js |
| `pnpm lint` · `pnpm typecheck` · `pnpm test` | Tekshiruvlar (ESLint, tsc, Vitest) |
| `pnpm test:e2e` · `pnpm test:app` | Brauzer testlari (sayt; ilovaning web build'i) |
| `pnpm smoke -- --base=<url> [--demo]` | Istalgan deploy'ga qarshi HTTP smoke |
| `python3 scripts/seo-audit.py <url> [--sitemap]` | SEO probe (H1, title/description, canonical, hreflang, JSON-LD, OG, alt) |
| `pnpm db:migrate` · `pnpm db:seed` | Lokal D1 migratsiyalari va namuna ma'lumot |
| `pnpm selfhost:refresh` | Production (konteyner): TR crawl → metadata → availability → qayta tekshiruvlar → kesh → alertlar |
| `pnpm selfhost:refresh:shared` | Xuddi shu, kamroq so'rov (US bilan bepul kvotada) |
| `pnpm selfhost:refresh:us` | US yangilash |
| `pnpm selfhost:backup` · `pnpm selfhost:backup:verify <fayl>` | SQLite zaxira |
| `pnpm ingest:catalog` · `ingest:metadata` · `ingest:availability` · `ingest:push` | Ingest bosqichlari (`--region=tr\|us`) |
| `pnpm pd:build` | US public domain ro'yxati (Wikidata + Internet Archive) |
| `pnpm app:store-shots` | Do'kon skrinshotlari |
| `pnpm seo:sync-pages` · `pnpm alerts:dispatch` · `pnpm search:bench` | Sahifa inventari, alert dispetcheri, qidiruv benchmark |

## Muhit o'zgaruvchilari

To'liq ro'yxat — [`.env.example`](.env.example); production uchun jadval — [`docs/instructions/01-deploy.md`](docs/instructions/01-deploy.md) §3. Sirlar **faqat** `.env.local` yoki Coolify env'da; repo'ga commit qilinmaydi.

## Loyiha tuzilishi

```
app/                 marshrutlar: (editions)/ → "/", [lang]/ → TR edition, us/ → US edition, admin/, api/, og/, story/
components/          UI: ui/, title/, catalog/, home/, live/, us/, search/, value/, retention/, admin/
lib/                 domen: catalog, editions, short-answer, quality-gate, search, alerts/, ingest/, sources/, seo/, mcp/, app-api/, pd/, us/
prisma/, migrations/ schema.prisma, SQL migratsiyalar
scripts/             ingest/, selfhost/, seo/, pd/, alerts/, e2e/ (smoke), app/
tests/               e2e/ (sayt), app-e2e/ (ilova)
mobile/              Expo ilova (alohida npm loyiha)
data/                titles.csv, titles-us.csv, public-domain/
docs/                instructions/ (founder), STATUS, LAUNCH, PRD, data model, ADR, research, design system
```

Loyiha qoidalari va qarorlar jurnali: **[`CLAUDE.md`](CLAUDE.md)** — yagona bilim manbai.

## Holat

Kod yakunlangan; testlar yashil (sayt unit 420, E2E 112/112, smoke demo 98/98 va indexed 112/112, SEO probe 59 sahifa 0 xato; ilova unit 28, E2E 23/23). Qolgani — deploy, kalitlar, domen, do'kon hisoblari va yuridik tasdiq: [`docs/instructions/`](docs/instructions/README.md). Batafsil: [`docs/STATUS.md`](docs/STATUS.md).

## SQLite backup va tiklash (self-host)

`pnpm selfhost:backup` — online, tekshirilgan nusxa; default 7 ta saqlanadi. `pnpm selfhost:backup:verify <fayl>` — nusxani buzmasdan tekshirish. Sozlash, kunlik task, off-server saqlash va yozuvchilarni to'xtatib tiklash tartibi: [runbook](docs/selfhost-backup.md). Ishlayotgan SQLite bazasini oddiy fayl nusxasi bilan backup qilmang.
