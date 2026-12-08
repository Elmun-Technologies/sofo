# 02 — Haqiqiy ma'lumot, kunlik yangilash, kvota, zaxira

**Kerak:** 01 bajarilgan (sayt ishlayapti). **Vaqt:** 1 soat, keyin hammasi avtomatik.

## 1. API kalitlari

| Kalit | Qayerdan | Izoh |
| --- | --- | --- |
| `TMDB_API_KEY` | themoviedb.org → Settings → API → **API Read Access Token** (uzun, `eyJ…` bilan boshlanadi) | v4 token tavsiya etiladi: kalit URL'ga tushmaydi. Tijoriy foydalanish uchun litsenziya — 06-fayl |
| `STREAMING_AVAILABILITY_API_KEY` | movieofthenight.com (Streaming Availability API) | Bepul tarif: **1 000 so'rov/oy**. RapidAPI orqali bo'lsa `STREAMING_AVAILABILITY_API_URL` ham kerak |

Coolify → sofo-web → Environment Variables → ikkalasini **runtime** sifatida qo'shing → **Redeploy**.

## 2. Bazani birinchi marta to'ldirish

Coolify → Terminal:

```bash
pnpm selfhost:refresh
```

5–10 daqiqa. Bu buyruq: katalog crawl (mashhur + bolalar + kunlik rotatsiya) → TMDB metadata → availability → eskirgan nomlarni qayta tekshirish → "Something wrong?" xabarlarini qayta tekshirish → sahifa keshini yangilash → Telegram alertlar.

Natija: `/tr` da posterli haqiqiy nomlar, `/sitemap.xml` da `/tr/film/…` va `/tr/dizi/…` URL'lari. Oldingi real sinovda: 343 nom → 394 indekslanadigan sahifa.

Yosh reytingi va epizodlar to'liq tushishi uchun birinchi marta (bir martalik):

```bash
pnpm ingest:metadata
```

## 3. AQSh va public domain

**AQSh (US edition `/us`):**

```bash
pnpm selfhost:refresh:us
```

**Public domain (US, 1 yanvar 2027 uchun, kvota sarflamaydi):**

```bash
pnpm ingest:push -- --source=pd --target=http://localhost:3000
```

(`INGEST_TOKEN` va `TMDB_API_KEY` konteyner env'ida bor.) Natija: `/us/public-domain` da posterli filmlar (~998 tasi tomosha qilinadigan, 65 tasi 1931-yil — 1 yanvar 2027 da o'zi ochiladi; qayta deploy kerak emas).

## 4. Kunlik avtomatik vazifalar (Coolify → sofo-web → Scheduled Tasks)

**Kvota hisobi (muhim):** Streaming Availability bepul tarifi oyiga 1 000 so'rov.
- `selfhost:refresh` (to'liq TR): kuniga ≈ 28–31 so'rov → oyiga ≈ 840–930.
- `selfhost:refresh:us`: kuniga ≈ 6–8 → oyiga ≈ 180–240.
- **Ikkalasi birga 1 000 dan oshadi.** Shuning uchun ikki variantdan birini tanlang:

| Variant | TR vazifasi | US vazifasi | Oyiga |
| --- | --- | --- | --- |
| **A. Bepul tarif, TR + US** (tavsiya, hozir) | `pnpm selfhost:refresh:shared` | `pnpm selfhost:refresh:us` | ≈ 840–930 |
| B. Faqat TR | `pnpm selfhost:refresh` | — | ≈ 840–930 |
| C. Pullik SA tarifi | `pnpm selfhost:refresh` | `pnpm selfhost:refresh:us` | ≈ 1 100+ |

`selfhost:refresh:shared` = to'liq TR bilan bir xil, faqat kamroq sahifa (10 mashhur + 2 bolalar + 4 rotatsiya, 4 eskirgan, ≤ 2 xabar): kuniga ≤ 22 so'rov.

| Vazifa | Buyruq | Cron (UTC) |
| --- | --- | --- |
| TR yangilash | jadvaldagi variant | `17 3 * * *` |
| US yangilash | `pnpm selfhost:refresh:us` | `47 3 * * *` |
| Zaxira | `pnpm selfhost:backup` | `47 2 * * *` |
| Telegram (ixtiyoriy) | `pnpm alerts:dispatch` | `5 * * * *` |

Telegram alertlari baribir har refresh oxirida yuboriladi; soatlik vazifa faqat yangi obunani tezroq tasdiqlaydi.

Kvotani kuzatish: movieofthenight.com dashboard yoki API javobidagi `X-Quota-Used` header. Oyning 20-sanasida 800 dan oshgan bo'lsa — vaqtincha US vazifasini o'chiring.

## 5. Zaxira (backup)

- `pnpm selfhost:backup` — ishlayotgan bazadan xavfsiz nusxa (`/data/backups/`, oxirgi 7 tasi saqlanadi, `SOFO_BACKUP_KEEP` bilan o'zgaradi).
- **Server tashqarisiga nusxa:** haftasiga bir marta `/data/backups/` dagi eng yangi faylni boshqa joyga (o'z kompyuteringiz, S3, Google Drive) ko'chiring. Server diski buzilsa faqat shu nusxa qoladi.
- Nusxani tekshirish: `pnpm selfhost:backup:verify /data/backups/<fayl>`.
- **Ishlayotgan `sofo.db` faylini oddiy `cp` bilan ko'chirmang** (WAL yozuvlari tushib qoladi). Tiklash tartibi: `docs/selfhost-backup.md`.

## 6. Tekshiruv

- `/tr` va `/us` da posterli nomlar, film sahifasida "Checked …" sanasi.
- `/admin` → KPI paneli, `/admin/qa` → xabarlar navbati.
- `pnpm smoke -- --base=http://localhost:3000` → hammasi ✓.

## Muammolar

| Belgi | Yechim |
| --- | --- |
| "config" xabari bilan to'xtadi | Kalit env'da yo'q yoki Redeploy qilinmagan |
| 429 / quota exceeded | Oy kvotasi tugagan — 1-sanagacha kuting yoki tarifni oshiring; sayt eski ma'lumot bilan ishlashda davom etadi |
| Sahifalarda yangi nomlar ko'rinmaydi | `tsx scripts/selfhost/revalidate.ts` (kesh) — refresh buni o'zi qiladi |
| Anime'da til "Not confirmed" | Crunchyroll API til ro'yxatini bermaydi — bu to'g'ri xatti-harakat (taxmin qilmaymiz) |
