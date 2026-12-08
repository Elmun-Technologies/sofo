# 09 — Sizning qaroringizni kutayotgan savollar

Kod hammasiga tayyor yoki kichik o'zgarish bilan tayyor bo'ladi. Javobni Claude'ga ayting — u amalga oshiradi va `CLAUDE.md` ga yozadi.

| # | Savol | Variantlar | Tavsiya | Qayerda |
| --- | --- | --- | --- | --- |
| 1 | SA kvotasi TR va US orasida | A: bepul, `refresh:shared` + US · B: faqat TR · C: pullik tarif | A (hozir), trafik o'sgach C | 02 §4 |
| 2 | Email alert provayderi | Resend / Postmark / Amazon SES / hozircha yo'q | Resend (bepul 3 000/oy) — trafik paydo bo'lgach | 04 §2 |
| 3 | HSTS preload | Ha (brauzerlar ro'yxatiga, qaytarish qiyin) / yo'q | Domen va HTTPS 1–2 oy barqaror ishlagach | `lib/http/security-headers.ts` |
| 4 | Oylik "Dub report" (qaysi servisda qancha turkcha/ispancha dublaj) — PR va backlink uchun | Ha (faqat shu hisobotda sonlar) / yo'q ("No counts in the UI" qoidasi) | Ha, saytdan tashqari (blog/PR) — saytda son ko'rsatmay | strategiya §5 |
| 5 | TOD, tabii, Exxen, Gain | Manba topilguncha yo'q / qo'lda tekshirilgan nomlar / Watchmode | Hozircha yo'q; trafik paydo bo'lgach hamkorlik so'rash | `lib/editions.ts` coreServices |
| 6 | Keyingi edition | ES (Lotin Amerikasi) / FR / UZ | ES — US Spanish audio ma'lumoti qayta ishlatiladi | strategiya |
| 7 | Monetizatsiya | Affiliate / reklama / hamkorlik | 5–10 ming oylik tashrifdan keyin (oldingi qaror) | CLAUDE.md Business rules 5 |
| 8 | Mobil ilova bundle id | `tv.sofo.app` / boshqa | `tv.sofo.app` | 05 §1 (build'dan oldin) |
| 9 | `/tr/gizlilik` yurist tasdig'i | — | Ishga tushishdan oldin | 06 §1 |
