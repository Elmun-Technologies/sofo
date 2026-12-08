# 06 — Yuridik, litsenziyalar, brend

**Kerak:** yurist (KVKK/GDPR tajribali), TMDB hisobi. **Vaqt:** founder ritmida; daromad yoki exit'dan **oldin** albatta.

## 1. Maxfiylik siyosati (`/tr/gizlilik`)

- Matn yozilgan (EN): cookie va analytics, Telegram/email alertlar, mobil ilova bo'limi (`#app`), ma'lumot qayta ishlovchilar (self-host), KVKK 11-modda huquqlari.
- **Yurist tekshirishi kerak.** Hozir sahifa `noindex` va sitemap'da yo'q (`REASON.legalDraft`).
- Yurist tasdiqlagach: o'zgartirishlarni Claude'ga bering → matn yangilanadi va `noindex` olinadi.
- Shartlar (terms) shu sahifada; alohida kerak bo'lsa yurist bilan hal qiling.

## 2. TMDB tijoriy litsenziyasi (TASK-005)

- Hozir TMDB bepul (notijorat) shartlarda: metadata, posterlar, treyler kalitlari, aktyorlar.
- Daromad (reklama, affiliate) yoki sotishdan **oldin**: themoviedb.org → "Commercial use" → so'rov yuboring.
- Footer'da TMDB atributsiyasi bor; litsenziya shartlari boshqacha talab qilsa — Claude moslaydi.

## 3. Streaming Availability API shartlari

- Bepul tarif shartlarini o'qing (atributsiya, keshlash). Ma'lumot bazamizda saqlanadi va sahifada `checked_at` bilan ko'rsatiladi.
- Pullik tarifga o'tish — 02 §4 C varianti.

## 4. Tovar belgisi "Sofo"

- USPTO'da 9/38/41/42 sinflarda to'qnashuv topilmadi (2026-11-03, norasmiy qidiruv).
- Qilish kerak: **TÜRKPATENT** va **EUIPO** rasmiy qidiruv → ro'yxatdan o'tkazish (sinflar 9, 38, 41, 42).

## 5. Servis logolari

- Hozir: servis nomlari rangli matn belgisi sifatida (va 3 ta namuna fayl).
- Rasmiy logo kerak bo'lsa: har servisning press/brand sahifasidan, ularning foydalanish shartlariga rioya qilib (Netflix, Prime Video, Disney+, HBO Max, Crunchyroll; US — Hulu, Peacock, Paramount+, Tubi, Pluto TV va h.k.). Fayllarni Claude'ga bering — ulab beradi.

## 6. Public domain (US)

- Qoida: AQShda birinchi nashr yili Y → Y+96 yil 1-yanvardan jamoat mulki. Biz faqat sana qoidasini qo'llaymiz.
- Video bizda saqlanmaydi — Internet Archive embed.
- Ehtiyot: keyingi restavratsiyalar, qo'shilgan musiqa, tovar belgilari (masalan Chaplin'ning Tramp obrazi) jamoat mulki emas.
- Shikoyat kelsa: Wikidata ID yoki IA identifikatorini `data/public-domain/exclude.txt` ga qo'shing → `pnpm pd:build` → commit → deploy (yoki Claude'ga ayting).

## 7. Qonuniylik qoidasi (o'zgarmaydi)

- Faqat litsenziyali servislarga havola. Uzmovi kabi ko'zgu/pirat saytlar — hech qachon (tadqiqot: `docs/research/2026-12-06-global-aggregator-strategy.md` §4).
- "Something wrong?" xabarlari 24 soat ichida ko'rib chiqiladi (`/admin/qa`).
- Huquq egasidan so'rov kelsa (`hello@` / `privacy@`): javob bering va Claude'ga yuboring — tegishli havola yoki nom olib tashlanadi.
