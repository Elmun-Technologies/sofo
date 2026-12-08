# 08 — Muntazam ishlar va muammo bo'lsa nima qilish

## Avtomatik (Coolify Scheduled Tasks, 02 §4)

| Qachon (UTC) | Nima |
| --- | --- |
| 02:47 | `selfhost:backup` — bazadan xavfsiz nusxa |
| 03:17 | TR yangilash: crawl → metadata → availability → eskirgan nomlar → xabarlarni qayta tekshirish → kesh → Telegram alertlar |
| 03:47 | US yangilash |

## Har deploy'dan keyin (5 daqiqa)

```bash
pnpm smoke -- --base=http://localhost:3000
```

Coolify Terminal'da. Hammasi ✓. Brauzerda `/tr`, bitta film, `/us` ni ochib ko'ring.

## Har kuni (2 daqiqa, ixtiyoriy)

- `/admin/qa`: yangi "Something wrong?" xabarlari. Avtomatik qayta tekshirilganlari `rechecking` holatida → sahifani ko'rib **fixed** yoki **rejected** deb belgilang. Maqsad: 24 soat ichida.

## Har hafta (15–20 daqiqa)

- Search Console va Bing (03 §8).
- `/admin`: KPI, AI chaqiruvlari.
- Streaming Availability kvotasi (movieofthenight.com dashboard yoki `X-Quota-Used`).
- Eng yangi backup faylini server tashqarisiga nusxalang (02 §5).
- Coolify → Scheduled Tasks → oxirgi ishga tushishlar "success".

## Har oy

- 1-sanada SA kvotasi yangilanadi. O'tgan oy limitga yaqin bo'lgan bo'lsa — 02 §4 variantini o'zgartiring.
- Backup tiklash mashqi (3 oyda bir marta yetarli): `docs/selfhost-backup.md`.
- Yangi muharrir to'plami (`/admin/lists`) — SEO uchun foydali (03 §7).

## Har yili (dekabr)

- **Public domain yangilash:** `pnpm pd:build` (Wikidata + Internet Archive tarmog'i kerak) → `data/public-domain/us.csv` va `lib/generated/pd-us.ts` → commit → deploy → `pnpm ingest:push -- --source=pd --target=http://localhost:3000`. Yoki Claude'ga "PD yangila" deng.
- 1-yanvarda yangi yil filmlari o'zi ochiladi — hech narsa qilish shart emas.
- Apple Developer obunasi (99 $/yil) yangilanishi.

## Muammo bo'lsa

| Belgi | Tekshiring | Yechim |
| --- | --- | --- |
| Sayt ochilmaydi | Coolify status, log | Redeploy; log oxirini Claude'ga |
| Yangi nomlar kelmayapti | Scheduled Tasks log | Kalitlar env'da; kvota tugaganmi; qo'lda `pnpm selfhost:refresh` |
| "Checked" sanalari eski (> 7 kun) | Refresh ishlamayapti | Yuqoridagi; 7 kundan eski sahifalar avtomatik `noindex` bo'ladi (sifat darvozasi) |
| Search Console'da xatolar ko'paydi | Pages → sababi | Ro'yxatni Claude'ga ko'rsating |
| Telegram alert kelmaydi | `TELEGRAM_BOT_TOKEN`, `ALERTS_SECRET` | 04 §2 |
| Disk to'ldi | Coolify server disk | Eski backup'lar (`SOFO_BACKUP_KEEP`), Docker image'larni tozalash |
| Baza buzildi | — | Oxirgi backup'dan tiklash: `docs/selfhost-backup.md` |
| Kod o'zgarishi kerak | — | Claude sessiyasini oching, `CLAUDE.md` loyiha bilimini o'qiydi |
