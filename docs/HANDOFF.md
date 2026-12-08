# Sofo — topshirish ro'yxati (founder tomonidan qilinadigan ishlar)

> **2026-12-08: amaldagi yo'riqnomalar — [`docs/instructions/`](instructions/README.md)** (bosqichma-bosqich, yangilangan). Qisqa ro'yxat: `docs/LAUNCH.md`. Holat va topilmalar: `docs/STATUS.md`. Bu fayl tarixiy batafsil tavsif sifatida qoladi; farq bo'lsa `instructions/` to'g'ri.

Kod va UI tayyor holatga keltirildi (DS3, `docs/design-system.md`). Quyidagilar **faqat sizning tomoningizdan** bog'lanadi — har biri uchun: nima kerak, qayerga qo'yiladi, nimani ochadi.

## 0. Production — Coolify (o'z serveringiz, ADR 0003, 2026-11-25)

2026-11-25 dagi tarixiy Docker sinovi: build → konteyner → migratsiya → 314 nom yuklandi → restart'dan keyin saqlangan. 2026-12-04 QA lokal Node/SQLite'da o'tkazildi; hozirgi Docker image qayta sinalmagan (natijalar: [QA](qa-2026-12-04.md)).

1. **Coolify → Projects → + New → Resource → Public Repository:** `https://github.com/Elmun-Technologies/sofo`, branch `main` (avval `claude/laughing-planck-n1fm5o` ni `main` ga birlashtiring), build pack **Dockerfile**, port **3000**.
2. **Persistent Storage:** volume, destination path `/data` (baza `sofo.db` shu yerda — o'chirsangiz ma'lumot yo'qoladi).
3. **Environment variables** (tokenlar 32+ belgi, tasodifiy):
   - `SOFO_DEMO_DATA=0` — build va runtime;
   - `NEXT_PUBLIC_SITE_URL=https://<domen>` — build vaqtida (canonical, hreflang, sitemap);
   - `INGEST_TOKEN`, `SETUP_TOKEN`, `ADMIN_USER`, `ADMIN_PASSWORD` — runtime.
4. **Domain:** Coolify bergan `*.sslip.io` yoki o'z domeningiz (DNS A → server IP), HTTPS — Coolify avtomatik.
5. **Deploy.** Log oxirida `[selfhost] … applied 0001_init.sql, 0002_base_services.sql` va `Ready`.
6. **Bazani to'ldirish (asosiy yo'l — server ichida):** Coolify → sofo-web → Environment Variables: `TMDB_API_KEY`, `STREAMING_AVAILABILITY_API_KEY` (runtime) → Redeploy → Terminal: `pnpm selfhost:refresh` (~5–10 daq.). Kunlik: Scheduled Tasks → `pnpm selfhost:refresh`, `17 3 * * *`. Bu buyruq oxirida ochiq "Something wrong?" xabarlarini qayta tekshiradi (kuniga ≤ 3 so'rov, faqat xabar bo'lsa; crawl o'sha nomni allaqachon tekshirgan bo'lsa — 0 so'rov) va `pnpm alerts:dispatch` bilan Telegram alertlarini yuboradi (`TELEGRAM_BOT_TOKEN` bo'lmasa — faqat log).
   **Muqobil (GitHub Actions yoqilgan bo'lsa):** GitHub → Settings → Secrets → Actions: `STREAMING_AVAILABILITY_API_KEY`, `TMDB_API_KEY` (uzun `eyJ…`), `INGEST_TOKEN` (3-qadamdagi bilan bir xil), `INGEST_URL=https://<domen>` → Actions → **ingest** → Run workflow (~18 so'rov, ~360 nom). Keyin har kuni 03:17 UTC (Türkiye 06:17) o'zi yangilaydi.
7. **Tekshiruv:** Terminal → `pnpm smoke -- --base=http://localhost:3000` (konteyner ichidan) — barcha belgilar ✓ bo'lishi kerak.
8. **Google Search Console:** domen tasdiqlang, `https://<domen>/sitemap.xml` yuboring (faqat haqiqiy domen bilan, sslip.io bilan emas). Tasdiqlash usuli: "Domain" property → DNS TXT (env kerak emas), yoki "URL prefix" → HTML tag: tokenni Coolify env `GOOGLE_SITE_VERIFICATION` ga qo'ying (build + runtime) va redeploy — `<meta name="google-site-verification">` barcha root layoutlarda chiqadi. Bing Webmaster (`BING_SITE_VERIFICATION` → `msvalidate.01`) va Yandex Webmaster (`YANDEX_SITE_VERIFICATION`) xuddi shunday; Bing Google Search Console'dan import ham qila oladi.

**v3 release (2026-12-06):** v3 "Cinema bento" dizayni `main` ga birlashtirildi. Agar Coolify'da auto-deploy (webhook) yoqilmagan bo'lsa: Coolify → sofo-web → **Redeploy**. Deploy'dan keyin: (1) Terminal → `pnpm smoke -- --base=http://localhost:3000` (`--demo`siz — 66 tekshiruv; production headerlari ham tekshiriladi); (2) brauzerda `/tr`, bitta film, `/tr/filmler`, `/tr/ara?q=...` ochib ko'ring; (3) PageSpeed Insights'da real domen bilan mobil o'lchang (lokal demo o'lchovlari `/sample` rasmlari sabab past va shovqinli). Agar baza hali bo'sh bo'lsa — 6-qadam (`pnpm selfhost:refresh`).

Zaxira: `pnpm selfhost:backup` (online, tekshirilgan, default 7 nusxa); kunlik task va off-server nusxa sozlang. Ishlayotgan SQLite faylini oddiy ko'chirmang — WAL yozuvlari tushib qolishi mumkin. Tekshirish va xavfsiz tiklash: [backup runbook](selfhost-backup.md). Limit: Streaming Availability oyiga 1 000 so'rov; TR kunlik `selfhost:refresh` ≈ 840–930/oy, US bilan birga limitdan oshadi → TR uchun `selfhost:refresh:shared` (instructions/02 §4).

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
| Streaming Availability tarifi: hozir oyiga 1 000 so'rov | movieofthenight.com | TR kunlik ≈ 840–930/oy; TR + US birga — `selfhost:refresh:shared` yoki pullik tarif (instructions/02 §4) |

## 2. Domen va hosting

- `sofo.tv` (+ sub-domenlar 301 → `sofo.tv/{bo'lim}`, CLAUDE.md ro'yxati) — ro'yxatdan o'tkazish va Coolify'ga ulash (instructions/03 §1; Freebuff Sites — faqat zaxira yo'l).
- `NEXT_PUBLIC_SITE_URL=https://sofo.tv` (canonical, hreflang, sitemap, OG uchun).
- Coolify env (Freebuff'da Sites secretlari): `SETUP_TOKEN`, `ADMIN_USER`, `ADMIN_PASSWORD` (aks holda `/admin` production'da 404), `ALERTS_SECRET` (`CRON_SECRET` — eski zaxira).
- Deploy tartibi — CLAUDE.md "Deploy" bo'limi; sxema o'zgarsa `POST /api/setup {"action":"migrate"}`.
- Google Search Console: domenni tasdiqlash, `sitemap.xml` yuborish, indeksatsiya bosqichlari 100 → 250 → 500.

## 3. Analytics va alertlar

- `NEXT_PUBLIC_GA_ID` (GA4) — faqat cookie roziligidan keyin yuklanadi (KVKK).
- Telegram bot: `TELEGRAM_BOT_TOKEN`, `TELEGRAM_BOT_USERNAME` (BotFather). **Production'da `ALERTS_SECRET`** ham qo'ying (32+ belgili tasodifiy maxfiy qiymat; `CRON_SECRET` — zaxira). Ikkalasi ham bo'lmasa Telegram obunasi user/alert yaratmaydi va 503 qaytaradi; development kaliti bilan ishlash taqiqlangan. Eski development kalitida imzolangan browser ref'lari yangi maxfiy kalit bilan tasdiqlanmaydi. Email provayderi hali tanlanmagan (hozir dry-run) — tanlab, `lib/alerts/*` ga ulash kerak.
- `.github/workflows/ingest.yml` uchun GitHub secrets: TMDB, Streaming Availability, `CRON_SECRET`.

## 4. Huquqiy va brend (hujjatlarni siz tasdiqlaysiz)

- Pochta qutilari ishlashi kerak: `hello@sofo.tv`, `partners@sofo.tv`, `privacy@sofo.tv` (sahifalarda ko'rsatilgan).
- `/tr/gizlilik` (KVKK/GDPR) va shartlar matnini yurist ko'rib chiqishi kerak.
- Tovar belgisi: TÜRKPATENT / EUIPO rasmiy qidiruvi (9/38/41/42 sinflar).
- Servis logotiplari: hozir faqat 3 ta namuna fayl (`public/sample/lg-*.png`), qolganlari rangli matn belgisi. Rasmiy brend-kit'lar (TR: Netflix, Prime Video, Disney+, HBO Max, Crunchyroll; US: Hulu, Peacock, Paramount+, Tubi, Pluto TV va boshqalar) — ularning press sahifalaridan, foydalanish shartlariga rioya qilib.
- TMDB atributsiyasi (footer'da bor) — litsenziya shartlariga moslash.

## 5. Kontent va tasvirlar

- Muharrir to'plamlari (`/admin/lists`) — hozir namuna. Haqiqiy to'plamlarni yozish (har biri noyob kirish matni, avtomatik AI matn yo'q).
- Brend tasvirlari: edition tanlash sahifasi, About sahifasi uchun stok foto/illyustratsiya kerak bo'lsa — litsenziyali manba (Pexels/Unsplash) va API kaliti sizdan; hozir UI faqat poster/backdrop va tipografiyaga tayanadi, stok rasm shart emas.
- Favicon: `app/icon.svg` (logo) va default OG rasm `public/og-default.png` bor. Dizayner varianti bo'lsa almashtiriladi.

## 6. Server actionlar va reverse proxy

- Production domainni proksi orqali xizmatlantirsangiz, proxy bitta public hostni `X-Forwarded-Host` sarlavhasiga yozishi kerak (bir nechta qiymat yoki ishonchsiz host rad etiladi). Shuningdek `X-Forwarded-For` ni bitta mijoz IP'siga sanitize qiling (rate-limit kaliti shunga tayanadi). Server actionlar, admin formalar va `/api/subscribe` `lib/http/action-origin.ts` bilan origin yo'q/buzilgan/cross-site so'rovlarni fail-closed rad etadi; `NEXT_PUBLIC_SITE_URL` to'g'ri bo'lsa u ham qabul qilinadi (aniq to'liq-origin tenglik).
- Admin Basic auth'dan tashqari har bir admin mutatsiyasi origin guardidan o'tadi (`lib/admin/guard.ts`); Next'ning o'z Origin/Host CSRF aborti fetch-POST'lar uchun saqlanadi.
- Ko'p replikali deploy'da global rate-limit ingress'da bo'lishi kerak (ilovalik limit per-instance): qo'llanma `docs/ingress-rate-limit.md`.

## 7. Tekshirib chiqish

- Haqiqiy ma'lumot kirgach: `pnpm seo:sync-pages`, so'ng sifat darvozasi (`lib/quality-gate.ts`) natijalarini ko'rib chiqish.
- Lighthouse / Core Web Vitals — production domenda.
- 90-kun gate: 4 000+ indekslangan sahifa, 50 000+ oylik organik tashrif, 10%+ outbound click.

## 8. AI assistentlar (MCP) va o'sish rejasi (2026-12-06)

Strategiya: `docs/research/2026-12-06-growth-strategy-tr-us.md`.

- MCP server `https://<domen>/api/mcp` deploy bilan birga ishlaydi (kalit kerak emas). Domen ulangach uni bepul kataloglarga qo'shing: official MCP Registry, Smithery, Glama, mcp.so. ChatGPT ilovasi katalogi — kompaniya tasdig'idan keyin.
- Foydalanish statistikasi: `/admin` → "AI assistant calls (MCP) · 30 days".
- AQSh ma'lumoti uchun Streaming Availability kvotasini (1 000/oy) TR va US orasida bo'lish kerak — §10.

## 9. Public Domain Day 2027 — US jamoat mulki bo'limi (muddat: 1-yanvar)

`/us/public-domain` (hub) va `/us/movie/{slug}` (film sahifasi, Internet Archive pleyeri). Ro'yxat build bilan birga keladi (`lib/generated/pd-us.ts`); nomlar, posterlar va tavsiflar bazadagi TMDB metadata'dan olinadi. Metadata'si yo'q film ko'rinmaydi.

1. Deploy'dan keyin metadata'ni bir marta yuklang (TMDB kaliti bor mashinada yoki Coolify terminalida): `pnpm ingest:push -- --target=https://<domen> --source=pd` (kerak: `INGEST_TOKEN`, `TMDB_API_KEY`). Streaming Availability kvotasini sarflamaydi. Qayta ishga tushirsa, faqat yangi filmlarni oladi.
2. 1-yanvar 2027 da qayta build yoki deploy **kerak emas**: 1931-yil filmlari sahifada o'z-o'zidan "free" bo'ladi (sana qoidasi render paytida hisoblanadi). ISR keshi yo'q (`force-dynamic`).
3. Ro'yxatni yangilash (yiliga bir marta, dekabrda): `pnpm pd:build` (Wikidata + Internet Archive tekshiruvi; `query.wikidata.org` va `archive.org` tarmog'i kerak) → `data/public-domain/us.csv` + `lib/generated/pd-us.ts` → commit → deploy → 1-qadam.
4. Muharrir istisnolari: `data/public-domain/exclude.txt` — bir qatorga bitta Wikidata ID yoki IA identifikatori (`#` izoh). Shikoyat yoki shubhali nusxa (masalan, keyingi yillar musiqasi qo'shilgan restavratsiya) bo'lsa shu yerga qo'shing va `pnpm pd:build` qiling.

## 10. AQSh streaming ma'lumoti (data-only, MCP uchun) — kvotani bo'lish (2026-12-06)

AQSh uchun ingest kodi tayyor (`lib/ingest/regions.ts`, `--region=us`). U 24 ta AQSh servisini o'z ichiga oladi: Netflix, Prime Video, Disney+, HBO Max, Hulu, Apple TV, Peacock, Paramount+, Tubi, Pluto TV, Roku Channel va boshqalar.

Bu ma'lumot ikki xil ishlatiladi:
- **Saytda (2026-12-06, US edition v0):** `/us` bosh sahifa, `/us/spanish-audio` hubi, `/us/free` hubi (Tubi, Pluto TV, Roku Channel kabi bepul/reklamali servislar + public domain klassikalari), `/us/turkish-series` hubi (AQSh servislaridagi turk seriallari: ispancha audio, inglizcha subtitr va h.k.; US rotatsiyasining "originals" bo'lagi aynan turk originallarini olib keladi), `/us/movie|tv/{slug}` title sahifalari. Sahifa faqat nom AQShda tekshirilgan bo'lsa bor (aks holda 404); indeksatsiya — sifat darvozasi (inglizcha tavsif + poster + yil + 7 kun ichida tekshirilgan taklif). AQShda yangi chiqqan nomlar faqat inglizcha metadata bilan saqlanadi, shuning uchun TR editionga kirmaydi.
- **Inglizcha posterlar:** `0006_localization_poster.sql` har tilga o'z posterini saqlaydi (US sahifalarida en-US key art). Mavjud nomlar `--refresh-days=7` aylanishida bir hafta ichida to'ladi; darhol kerak bo'lsa bir marta `pnpm ingest:metadata` (refresh-days'siz). Ungacha title posteri (TR) ko'rinadi.
- **MCP'da:** `country: "US"` so'rovida AI assistentlar AQSh servislari va tasdiqlangan audio tillarini oladi, ispancha dublaj ham shunga kiradi.

1. **Migratsiya.** Deploy'dan keyin migratsiya o'zi ishlaydi: `0005_us_services.sql` (Coolify start'dagi `scripts/selfhost/migrate.ts` yoki Freebuff'da `/api/setup migrate`).
2. **Kvota.** Hozirgi TR yangilanishi kuniga taxminan 28 so'rov, oyiga taxminan 840 so'rov sarflaydi (1 000 lik limitdan). AQSh crawl'i uchun ikki yo'l bor (qarorni deploy egasi yoki founder qabul qiladi):
   - **Kvota ichida qolish.** TR rotatsiyasini 8 dan 4 ga, kids sahifalarini 3 dan 2 ga tushirish: `--pages=12 --kids-pages=2 --rotate=4`, kuniga taxminan 23 so'rov. Bo'shagan joyga AQSh uchun `pnpm selfhost:refresh:us` (6 sahifa) qo'shiladi. Jami kuniga taxminan 29, oyiga taxminan 870 so'rov.
   - **Kattaroq SA tarifi.** AQSh katalogi katta. 6 sahifa (120 ta mashhur nom) faqat boshlanish uchun yetadi.
3. **Scheduled task.** Coolify'da `pnpm selfhost:refresh:us` ni TR'dan keyin qo'ying, masalan `47 3 * * *`. Bu buyruq faqat ichki bazaga yozadi. Tashqi deploy'ga `pnpm ingest:push -- --region=us --target=<domen>` bilan yuboriladi.
4. **Tekshirish.** `/api/mcp` ga `where_to_watch` so'rovini `country: "US"` bilan yuboring. Javobda AQSh servislari va `checked_at` bo'lishi kerak. Saytda: `/us/spanish-audio` ro'yxati to'ladi, `sitemap.xml` da `/us/movie/…` URL'lari chiqadi, `pnpm smoke -- --base=<domen>` US tekshiruvlari yashil.

## 11. Mobil ilova (Expo) — do'konga chiqarish (2026-12-07)

Kod tayyor: `mobile/` (qarang `mobile/README.md`). Sizdan kerak:
- Expo hisobi (expo.dev) va `npx eas-cli@latest login`; Apple Developer (99 $/yil) va Google Play Console (25 $ bir marta).
- Bundle id: `tv.sofo.app` (iOS va Android) — boshqasini xohlasangiz `mobile/app.json`.
- Ilova ikonkasi va splash logodan yasalgan (`mobile/scripts/make-icons.py`); dizayner varianti bo'lsa `mobile/assets/` dagi fayllarni almashtiring.
- EAS env: `EXPO_PUBLIC_SOFO_API=https://<production domen>` (saytning `/api/app/v1/*` ishlashi kerak).
- Build profillari `mobile/eas.json` da: `preview` (ichki, Android APK) va `production` (build raqami avtomatik, `EXPO_PUBLIC_SOFO_API=https://sofo.tv` — domen boshqa bo'lsa shu yerda almashtiring). Build: `cd mobile && npx eas-cli@latest build --platform all --profile production` → TestFlight / Play internal testing; `npx eas-cli@latest submit`.
- Do'kon formasi uchun tayyor matn (EN/TR tavsif, kalit so'zlar, privacy javoblari — "Data Not Collected", yosh reytingi, review izohi): `mobile/STORE.md`. Privacy policy URL: `https://sofo.tv/tr/gizlilik#app` (sahifada "The sofo app" bo'limi). Skrinshotlar: `pnpm app:store-shots` (production saytga qarshi, buyruqlar `mobile/STORE.md` da).
- Home-screen widget "Tonight on Sofo" (iPhone/iPad va Android): EAS birinchi build'da iOS widget extension (`tv.sofo.app.widgets`) va App Group (`group.tv.sofo.app`) ni Apple Developer'da o'zi yaratadi — so'rasa "yes" deng. Boshqa narsa kerak emas.
- Bildirishnomalar push xizmatisiz ishlaydi: tekshiruvni telefonning o'zi bajaradi (fon vazifasi, OS taxminan har 12 soatda ishga tushiradi), ro'yxat serverga saqlanmaydi. Sizdan hech narsa kerak emas; Expo Go'da emas, faqat EAS build'da sinab ko'riladi.
- Sayt havolalari ilovada ochilishi (universal / app links, faqat title sahifalar): build'dan keyin sayt env'iga qo'shing —
  `APP_APPLE_TEAM_ID` (Apple Developer → Membership, 10 belgi) va `APP_ANDROID_SHA256` (Play Console → App integrity → App signing: SHA-256; upload kaliti ham bo'lsa vergul bilan). Shunda `/.well-known/apple-app-site-association` va `/.well-known/assetlinks.json` javob beradi (o'rnatilmaguncha 404). Domen `EXPO_PUBLIC_SOFO_API` dan olinadi (`mobile/app.config.ts`).
