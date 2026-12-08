# Sofo — founder yo'riqnomalari (2026-12-08)

Kod tomoni yakunlangan. Bu papkada **faqat siz (yoki deploy agenti) bajaradigan** ishlar bor: server, kalitlar, domen, qidiruv tizimlari, hisoblar, yuridik masalalar, telefonda sinov. Har bir fayl bosqichma-bosqich yozilgan: nima qilinadi, qayerda bosiladi, natija qanday tekshiriladi.

Nima qurilgani, nima tekshirilgani va nima topilgani: **[`../STATUS.md`](../STATUS.md)**.

## Tartib

Fayllarni shu tartibda bajaring. Har birining boshida "kerak" (oldindan nima tayyor bo'lishi) va "vaqt" yozilgan.

| # | Fayl | Nima | Vaqt | Kim |
| --- | --- | --- | --- | --- |
| 1 | [01-deploy.md](01-deploy.md) | Kodni `main`ga birlashtirish, Coolify'da sayt, env, birinchi deploy, tekshiruv | 1–2 soat | siz / deploy agenti |
| 2 | [02-data.md](02-data.md) | API kalitlari, bazani haqiqiy ma'lumot bilan to'ldirish, kunlik vazifalar, kvota, zaxira | 1 soat + kunlik avtomatik | siz / deploy agenti |
| 3 | [03-seo.md](03-seo.md) | Domen, Search Console, Bing, Yandex, sitemap, indeksatsiya, haftalik nazorat | 1 soat + haftada 15 daq. | siz |
| 4 | [04-analytics-alerts.md](04-analytics-alerts.md) | GA4, Telegram bot, pochta qutilari | 30 daq. | siz |
| 5 | [05-mobile-app.md](05-mobile-app.md) | Expo/Apple/Google hisoblari, build, do'kon, telefonda sinov | 1–2 kun (do'kon tekshiruvi bilan) | siz |
| 6 | [06-legal-brand.md](06-legal-brand.md) | Yurist, TMDB litsenziyasi, tovar belgisi, logolar | founder ritmida | siz |
| 7 | [07-ai-mcp.md](07-ai-mcp.md) | MCP serverni AI kataloglariga qo'shish | 30 daq. | siz |
| 8 | [08-operations.md](08-operations.md) | Kundalik / haftalik / oylik / yillik ishlar, muammo bo'lsa nima qilish | doimiy | siz |
| 9 | [09-decisions.md](09-decisions.md) | Sizning qaroringizni kutayotgan savollar | — | siz |

## Bir qarashda: minimal ishga tushirish

Agar vaqt kam bo'lsa, faqat shular saytni jonli va indekslanadigan qiladi:

1. `claude/laughing-planck-n1fm5o` → `main` birlashtirish (01 §1).
2. Coolify: volume `/data`, 6 ta env, Deploy (01 §2–4).
3. `TMDB_API_KEY` + `STREAMING_AVAILABILITY_API_KEY` → Terminal: `pnpm selfhost:refresh` (02 §2).
4. Scheduled Tasks: refresh + backup (02 §4).
5. `sofo.tv` domeni + `NEXT_PUBLIC_SITE_URL` → Redeploy (03 §1).
6. Search Console → sitemap yuborish (03 §2–3).
7. `pnpm smoke -- --base=https://sofo.tv` → hammasi ✓ (01 §5).

## Qoidalar (o'zgarmaydi)

- Faqat legal servislar. Pirat, torrent, "izle" ko'zgu saytlariga havola — hech qachon.
- Til ma'lumoti faqat servis tasdiqlasa ko'rsatiladi; aks holda "Not confirmed by the service" (hech qachon "yo'q" emas).
- Har faktda `checked_at`.
- Saytda katalog sonlari ko'rsatilmaydi.
- Sirlar (tokenlar, kalitlar, parollar) faqat Coolify env / parol menejerida. GitHub'ga, chatga, issue'ga — hech qachon.
