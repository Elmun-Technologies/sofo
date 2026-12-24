# Sofo — topshirish ro'yxati (founder tomonidan qilinadigan ishlar)

Kod va UI tayyor holatga keltirildi (DS3, `docs/design-system.md`). Quyidagilar **faqat sizning tomoningizdan** bog'lanadi — har biri uchun: nima kerak, qayerga qo'yiladi, nimani ochadi.

## 0. Production — Coolify (o'z serveringiz, ADR 0003, 2026-11-25)

2026-11-25 dagi tarixiy Docker sinovi: build → konteyner → migratsiya → 314 nom yuklandi → restart'dan keyin saqlangan. 2026-12-04 QA lokal Node/SQLite'da o'tkazildi; hozirgi Docker image qayta sinalmagan (natijalar: [QA](qa-2026-12-04.md)).

1. **Coolify → Projects → + New → Resource → Public Repository:** `https://github.com/Elmun-Technologies/sofo`, branch `main`, build pack **Dockerfile**, port **3000**.
2. **Persistent Storage:** volume, destination path `/data` (baza `sofo.db` shu yerda — o'chirsangiz ma'lumot yo'qoladi).
3. **Environment variables** (tokenlar 32+ belgi, tasodifiy):
   - `SOFO_DEMO_DATA=0` — build va runtime;
   - `NEXT_PUBLIC_SITE_URL=https://<domen>` — build vaqtida (canonical, hreflang, sitemap);
   - `INGEST_TOKEN`, `SETUP_TOKEN`, `ADMIN_USER`, `ADMIN_PASSWORD` — runtime.
4. **Domain:** Coolify bergan `*.sslip.io` yoki o'z domeningiz (DNS A → server IP), HTTPS — Coolify avtomatik.
5. **Deploy.** Log oxirida `[selfhost] … applied 0001_init.sql, 0002_base_services.sql` va `Ready`.
6. **Bazani to'ldirish (asosiy yo'l — server ichida):** Coolify → sofo-web → Environment Variables: `TMDB_API_KEY`, `STREAMING_AVAILABILITY_API_KEY` (runtime) → Redeploy → Terminal: `pnpm selfhost:refresh` (~5–10 daq.). Kunlik: Scheduled Tasks → `pnpm selfhost:refresh`, `17 3 * * *`.
   **Muqobil (GitHub Actions yoqilgan bo'lsa):** GitHub → Settings → Secrets → Actions: `STREAMING_AVAILABILITY_API_KEY`, `TMDB_API_KEY` (uzun `eyJ…`), `INGEST_TOKEN` (3-qadamdagi bilan bir xil), `INGEST_URL=https://<domen>` → Actions → **ingest** → Run workflow (~18 so'rov, ~360 nom). Keyin har kuni 03:17 UTC (Türkiye 06:17) o'zi yangilaydi.
7. **Tekshiruv:** Terminal → `pnpm smoke -- --base=http://localhost:3000` (konteyner ichidan) — barcha belgilar ✓ bo'lishi kerak.
8. **Google Search Console:** domen tasdiqlang, `https://<domen>/sitemap.xml` yuboring (faqat haqiqiy domen bilan, sslip.io bilan emas).

**v3 release (2026-12-06):** v3 "Cinema bento" dizayni `main` ga birlashtirildi. Agar Coolify'da auto-deploy (webhook) yoqilmagan bo'lsa: Coolify → sofo-web → **Redeploy**. Deploy'dan keyin: (1) Terminal → `pnpm smoke -- --base=http://localhost:3000` (`--demo`siz — 66 tekshiruv; production headerlari ham tekshiriladi); (2) brauzerda `/tr`, bitta film, `/tr/filmler`, `/tr/ara?q=...` ochib ko'ring; (3) PageSpeed Insights'da real domen bilan mobil o'lchang (lokal demo o'lchovlari `/sample` rasmlari sabab past va shovqinli). Agar baza hali bo'sh bo'lsa — 6-qadam (`pnpm selfhost:refresh`).

Zaxira: `pnpm selfhost:backup` (online, tekshirilgan, default 7 nusxa); kunlik task va off-server nusxa sozlang. Ishlayotgan SQLite faylini oddiy ko'chirmang — WAL yozuvlari tushib qolishi mumkin. Tekshirish va xavfsiz tiklash: [backup runbook](selfhost-backup.md). Limit: Streaming Availability oyiga 1 000 so'rov; kunlik ishga tushirish ~540/oy.

## 0b. Zaxira yo'l — Freebuff Sites (ADR 0002)

1. `SETUP_TOKEN`, `INGEST_TOKEN` — Sites sirlari; deploy (CLAUDE.md → Deploy, fallback).
2. `POST https://<sayt>/api/setup` `{"action":"migrate"}`, so'ng `{"action":"clear-demo"}` (header `Authorization: Bearer <SETUP_TOKEN>`).
3. GitHub secrets va workflow — yuqoridagi 6-qadam; `SOFO_DEMO_DATA=0` va qayta deploy.

## 1. Haqiqiy ma'lumot (eng muhim — hozir hamma narsa namuna/SAMPLE)

| Nima | Qayerga | Natija |
| --- | --- | --- |
| `TMDB_API_KEY` — v4 "API Read Access Token" (tavsiya, `Authorization: Bearer`) yoki v3 kalit + tijoriy litsenziya (TASK-005) | `.env.local` / GitHub Actions secret / Sites secret | Metadata, posterlar, treylerlar (`pnpm ingest:metadata`) |
| `STREAMING_AVAILABILITY_API_KEY` (Movie of the Night; RapidAPI bo'lsa `STREAMING_AVAILABILITY_API_URL` ham) | xuddi shunday | Servis × til × narx (`pnpm ingest:availability`); TR qamrovi tekshirildi — `docs/research/2026-11-25-streaming-availability-tr.md` (TOD/tabii/Exxen/Gain yo'q) |
| `data/titles.csv` ro'yxati (`tmdb_id,type`) | repo | Qaysi nomlar ingest bo'ladi |
| Production DB'ga haqiqiy ingest tushgach `SOFO_DEMO_DATA=0` | Sites o'zgaruvchisi | Demo banner o'chadi, `noindex` olinadi, sitemap to'ladi |
| Streaming Availability tarifi: hozir oyiga 1 000 so'rov | movieofthenight.com | Kunlik katalog yangilash ~540/oy; 500+ nom uchun pullik tarif kerak bo'ladi |

## 2. Domen va hosting

- `sofo.tv` (+ sub-domenlar 301 → `sofo.tv/{bo'lim}`, CLAUDE.md ro'yxati) — ro'yxatdan o'tkazish va Freebuff Sites'ga ulash.
- `NEXT_PUBLIC_SITE_URL=https://sofo.tv` (canonical, hreflang, sitemap, OG uchun).
- Sites secretlari: `SETUP_TOKEN`, `ADMIN_USER`, `ADMIN_PASSWORD` (aks holda `/admin` production'da 404), `CRON_SECRET`, `ALERTS_SECRET`.
- Deploy tartibi — CLAUDE.md "Deploy" bo'limi; sxema o'zgarsa `POST /api/setup {"action":"migrate"}`.
- Google Search Console: domenni tasdiqlash, `sitemap.xml` yuborish, indeksatsiya bosqichlari 100 → 250 → 500.

## 3. Analytics va alertlar

- `NEXT_PUBLIC_GA_ID` (GA4) — faqat cookie roziligidan keyin yuklanadi (KVKK).
- Telegram bot: `TELEGRAM_BOT_TOKEN`, `TELEGRAM_BOT_USERNAME` (BotFather). **Production'da `ALERTS_SECRET`** ham qo'ying (32+ belgili tasodifiy maxfiy qiymat; `CRON_SECRET` — zaxira). Ikkalasi ham bo'lmasa Telegram obunasi user/alert yaratmaydi va 503 qaytaradi; development kaliti bilan ishlash taqiqlangan. Eski development kalitida imzolangan browser ref'lari yangi maxfiy kalit bilan tasdiqlanmaydi. Email provayderi hali tanlanmagan (hozir dry-run) — tanlab, `lib/alerts/*` ga ulash kerak.
- `.github/workflows/ingest.yml` uchun GitHub secrets: TMDB, Streaming Availability, `CRON_SECRET`.

## 3b. Tayyor, lekin sizdan bir qadam kutayotganlar (2026-12-24)

| Nima | Sizdan | Natija |
| --- | --- | --- |
| Telegram bot darhol javob berishi | BotFather tokeni; Coolify'da `TELEGRAM_BOT_TOKEN`, `TELEGRAM_BOT_USERNAME`, `ALERTS_SECRET`, `TELEGRAM_WEBHOOK_SECRET` (32+ belgi: harf, raqam, `_`, `-`) → redeploy → Terminal: `pnpm telegram:webhook` | Odam film nomini yozadi, bot qayerda borligini aytadi |
| Bing va Yandex'ga tez tushish | `INDEXNOW_KEY` (8–128 ta harf/raqam) | Har kungi yangilanishdan keyin o'zgargan sahifalar yuboriladi |
| Fasl va shaxs sahifalarini Google'ga ochish | Qaror; keyin `SOFO_INDEX_SEASONS=1` / `SOFO_INDEX_PERSONS=1` | Faqat to'liq ma'lumotli sahifalar ochiladi. Tavsiya: nom sahifalari indekslanib bo'lgandan keyin |
| gain va tabii | Qaror: API ularni TR'da qaytarmoqda | `coreServices` ga qo'shish kerak bo'ladi |

**Yangi davlat (Fransiya, Germaniya, Ispaniya):**
1. Streaming Availability tarifini kattalashtiring (hozirgi 1 000 so'rov TR bilan band).
2. Shu tilda so'zlashuvchi odam `lib/seo/edition-copy.ts` matnlarini o'qib chiqsin.
3. Server terminalida, masalan Fransiya uchun: `NEXT_PUBLIC_EDITIONS=fr pnpm ingest:catalog -- --edition=fr`, `NEXT_PUBLIC_EDITIONS=fr pnpm ingest:metadata`, `NEXT_PUBLIC_EDITIONS=fr pnpm ingest:availability -- --edition=fr --from-cache=latest`.
4. Coolify'da `NEXT_PUBLIC_EDITIONS=fr` (build va runtime) → redeploy.

## 4. Huquqiy va brend (hujjatlarni siz tasdiqlaysiz)

- Pochta qutilari ishlashi kerak: `hello@sofo.tv`, `partners@sofo.tv`, `privacy@sofo.tv` (sahifalarda ko'rsatilgan).
- `/tr/gizlilik` (KVKK/GDPR) va shartlar matnini yurist ko'rib chiqishi kerak.
- Tovar belgisi: TÜRKPATENT / EUIPO rasmiy qidiruvi (9/38/41/42 sinflar).
- Servis logotiplari: hozir faqat 3 ta namuna fayl (`public/sample/lg-*.png`), qolganlari rangli matn belgisi. Rasmiy brend-kit'lar (Netflix, Prime Video, Disney+, HBO Max, TOD, tabii, Exxen, Gain) — ularning press sahifalaridan, foydalanish shartlariga rioya qilib.
- TMDB atributsiyasi (footer'da bor) — litsenziya shartlariga moslash.

## 5. Kontent va tasvirlar

- Muharrir to'plamlari (`/admin/lists`) — hozir namuna. Haqiqiy to'plamlarni yozish (har biri noyob kirish matni, avtomatik AI matn yo'q).
- Brend tasvirlari: edition tanlash sahifasi, About sahifasi uchun stok foto/illyustratsiya kerak bo'lsa — litsenziyali manba (Pexels/Unsplash) va API kaliti sizdan; hozir UI faqat poster/backdrop va tipografiyaga tayanadi, stok rasm shart emas.
- Favicon / PWA ikonkalar to'plami (hozir logo komponenti; `app/icon` fayllari yo'q) va `og` default rasm — brend fayllaringiz bo'lsa qo'shiladi.

## 6. Server actionlar va reverse proxy

- Production domainni proksi orqali xizmatlantirsangiz, proxy bitta public hostni `X-Forwarded-Host` sarlavhasiga yozishi kerak (bir nechta qiymat yoki ishonchsiz host rad etiladi). Shuningdek `X-Forwarded-For` ni bitta mijoz IP'siga sanitize qiling (rate-limit kaliti shunga tayanadi). Server actionlar, admin formalar va `/api/subscribe` `lib/http/action-origin.ts` bilan origin yo'q/buzilgan/cross-site so'rovlarni fail-closed rad etadi; `NEXT_PUBLIC_SITE_URL` to'g'ri bo'lsa u ham qabul qilinadi (aniq to'liq-origin tenglik).
- Admin Basic auth'dan tashqari har bir admin mutatsiyasi origin guardidan o'tadi (`lib/admin/guard.ts`); Next'ning o'z Origin/Host CSRF aborti fetch-POST'lar uchun saqlanadi.
- Ko'p replikali deploy'da global rate-limit ingress'da bo'lishi kerak (ilovalik limit per-instance): qo'llanma `docs/ingress-rate-limit.md`.

## 7. Tekshirib chiqish

- Haqiqiy ma'lumot kirgach: `pnpm seo:sync-pages`, so'ng sifat darvozasi (`lib/quality-gate.ts`) natijalarini ko'rib chiqish.
- Lighthouse / Core Web Vitals — production domenda.
- 90-kun gate: 4 000+ indekslangan sahifa, 50 000+ oylik organik tashrif, 10%+ outbound click.
