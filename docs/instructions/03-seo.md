# 03 — SEO: domen, Search Console, indeksatsiya, nazorat

**Kerak:** 01 va 02 bajarilgan (sayt haqiqiy ma'lumot bilan, `SOFO_DEMO_DATA=0`). **Vaqt:** 1 soat, keyin haftasiga 15 daqiqa.

## 0. Texnik holat (kod tomoni — tayyor, 2026-12-08 tekshirilgan)

Indekslanadigan rejimda 59 sahifa avtomatik tekshirildi (`python3 scripts/seo-audit.py <url> --sitemap`) — **0 xato**; smoke 112/112; Lighthouse mobil SEO 100.

| Talab | Holat |
| --- | --- |
| Bitta H1, sarlavha tartibi | ✓ |
| `<title>` + meta description, takrorlanmaydi | ✓ |
| canonical = sahifaning o'zi | ✓ |
| hreflang (`tr` ↔ `en-US`, `x-default`) | ✓ (faqat ikkala sahifa sifat darvozasidan o'tsa) |
| `<html lang>` (tr / en-US / en) | ✓ |
| JSON-LD: Movie / TVSeries + WatchAction, FAQPage, BreadcrumbList, ItemList, WebSite + SearchAction | ✓ xatosiz |
| OG + Twitter kartochka | ✓ (har sahifada) |
| robots.txt: `/admin`, `/api/`, qidiruv, My list yopiq; `Sitemap:` qatori | ✓ |
| sitemap: faqat sifat darvozasidan o'tgan sahifalar | ✓ |
| `noindex`: qidiruv, sezon, shaxs, filtrlangan katalog, `/tr/gizlilik` (yurist tekshirguncha) | ✓ |
| 404 status | ✓ |
| Tezlik: mobil perf 88–96, CLS 0, a11y 100 | ✓ (lokal o'lchov) |

**Sifat darvozasi** (sahifa sitemap'ga kiradi va `index` bo'ladi): kamida 1 ta tasdiqlangan legal taklif, poster, tavsif, yil, oxirgi tekshiruv ≤ 7 kun. O'tmasa — `noindex` va sitemap'da yo'q. Bu Google'ning "scaled content" jazosidan himoya.

## 1. Domen va HTTPS

1. `sofo.tv` ni ro'yxatdan o'tkazing (RDAP 2026-11-03 da bo'sh edi). Ixtiyoriy sub-brend domenlar: sofocinema.com, sofoserial.com, sofotoons.com, sofokids.com, sofoanime.com, sofowatch.com, sofodub.com.
2. DNS: `A sofo.tv → <server IP>`, `A www.sofo.tv → <server IP>`.
3. Coolify → sofo-web → **Domains**: `https://sofo.tv,https://www.sofo.tv`. HTTPS sertifikatini Coolify o'zi oladi.
4. **www → asosiy domen 301:** Coolify → sofo-web → Configuration → "Direction" (Redirect to non-www) yoki Traefik label. Bitta asosiy manzil bo'lishi shart (aks holda takror kontent).
5. Sub-brend domenlar: registrator panelida **301 forward** → `https://sofo.tv/tr` (yoki tegishli bo'lim, masalan sofokids.com → `https://sofo.tv/tr/cocuk`).
6. Env: `NEXT_PUBLIC_SITE_URL=https://sofo.tv` (build + runtime) → **Redeploy**.
7. Tekshiring: `https://sofo.tv/robots.txt` oxirida `Sitemap: https://sofo.tv/sitemap.xml`; `http://` va `www` → `https://sofo.tv` ga o'tadi.

## 2. Google Search Console

1. search.google.com/search-console → **Add property**.
2. **Domain** property (tavsiya) → `sofo.tv` → Google bergan **TXT** yozuvini DNS'ga qo'shing → Verify. (Barcha sub-domen va http/https bitta property'da.)
   - Muqobil: **URL prefix** → `https://sofo.tv/` → **HTML tag** → `content="…"` ichidagi qiymatni Coolify env `GOOGLE_SITE_VERIFICATION` ga qo'ying (build + runtime) → Redeploy → Verify.
3. **Sitemaps** → `sitemap.xml` → Submit. Status "Success" bo'lishi kerak.
4. **URL inspection** → quyidagilarni birma-bir tekshirib **Request indexing** bosing (kuniga ~10 ta limit):
   - `https://sofo.tv/tr`
   - `https://sofo.tv/tr/turkce-dublaj`
   - `https://sofo.tv/tr/filmler`, `/tr/diziler`, `/tr/anime`, `/tr/cocuk`
   - `https://sofo.tv/tr/netflix` (va boshqa servislar)
   - `https://sofo.tv/us`, `/us/spanish-audio`, `/us/turkish-series`, `/us/free`, `/us/public-domain`
   - 3–5 ta mashhur film/serial sahifasi.
5. **Settings → International targeting** shart emas (hreflang yetarli).

## 3. Bing va Yandex

- **Bing Webmaster Tools** (bing.com/webmasters): "Import from Google Search Console" — bir bosishda tasdiqlanadi va sitemap o'tadi. Bing ChatGPT/Copilot qidiruvini ham ta'minlaydi — muhim.
  - Muqobil: HTML tag → `BING_SITE_VERIFICATION` env.
- **IndexNow** (Bing, Yandex): hozir kerak emas, sitemap yetarli.
- **Yandex Webmaster** (webmaster.yandex.com) — ixtiyoriy (Turkiya va AQShda ulushi kichik). Tasdiqlash: DNS yoki `YANDEX_SITE_VERIFICATION` env. Sitemap qo'shing.

## 4. Strukturali ma'lumot va tezlikni real domenda tekshirish (bir marta)

- **Rich Results Test** (search.google.com/test/rich-results): bitta film (`/tr/film/…`), bitta serial, `/tr/turkce-dublaj`, `/us/spanish-audio` (FAQ) → xatosiz bo'lishi kerak.
- **PageSpeed Insights** (pagespeed.web.dev): `/tr`, bitta film, `/tr/filmler` — mobil. Lokal o'lchov 88–96; real natijani yozib qo'ying.
- Bizning probe: repo klon qilingan kompyuterda `python3 scripts/seo-audit.py https://sofo.tv --sitemap` → `SUMMARY: 0 failed checks`.

## 5. Sahifalar soni — nima kutish kerak

| Bosqich | Indekslanadigan sahifalar (taxmin) |
| --- | --- |
| Birinchi real import (TR) | ≈ 400 (2026-11-25 sinovida 343 nom → 394 URL) |
| + US crawl | + bir necha yuz (har kuni o'sadi) |
| + public domain metadata | + ~1 000 gacha (poster va tavsifi borlari) |
| 90 kunlik maqsad (CLAUDE.md) | 4 000+ |

Har kunlik rotatsiya yangi nomlarni qo'shadi; sitemap o'zi yangilanadi (qayta yuborish shart emas).
Google odatda bosqichma-bosqich indekslaydi (100 → 250 → 500 …). Yangi domen uchun birinchi oylarda "Discovered – currently not indexed" ko'p bo'lishi normal.

## 6. Qaysi qidiruvlarda chiqamiz (realistik)

**Yo'q:** "film izle", "Netflix", "dizi" kabi umumiy so'zlar — ularni yillar davomida yirik saytlar egallagan.

**Ha (bizning maqsad — aniq, uzun so'rovlar):**
- TR: "Vahşi Robot türkçe dublaj hangi platformda", "Arcane türkçe dublaj var mı", "Pixar filmleri hangi platformda", "Netflix türkçe dublaj animeler".
- US: "Arcane in Spanish", "Inside Out 2 Spanish audio", "Turkish series with English subtitles", "series turcas en español dónde ver", "watch Dracula 1931 free legally".
- AI assistentlar: MCP server orqali (07-fayl) va `/llms.txt`.

Kutiladigan vaqt: yangi domen 3–6 oyda ko'rina boshlaydi. Tezlashtiradigan narsalar — pastdagi 7-band.

## 7. O'sish ishlari (sizning qo'lingizda)

1. **Muharrir to'plamlari** (`/admin/lists`): har biri uchun noyob kirish matni (2–4 jumla, o'zingiz yozasiz). Masalan: "Netflix'te Türkçe dublajlı en iyi animasyonlar", "Aile ile izlenecek Disney+ filmleri". AI yozgan matn — yo'q.
2. **Public Domain Day 2027 (1 yanvar):** dekabr oxirida Public Domain Review, Internet Archive blog, kino bloglari, Reddit (tegishli subredditlar qoidalariga rioya qilib) — `sofo.tv/us/public-domain` haqida xabar. Bu tabiiy backlink beradi.
3. **Turk seriallari (US):** ispan tilidagi turk seriallari muxlislari guruhlari — `/us/turkish-series` havolasi.
4. **Hech qachon:** havola sotib olish, PBN, avtomatik AI matn, pirat saytlarga havola, kalit so'z bilan to'ldirish.

## 8. Haftalik nazorat (15 daqiqa)

Search Console:
- **Pages** (Indexing): indekslangan soni o'syaptimi; "Not indexed" sabablari. `Duplicate without user-selected canonical` yoki `Alternate page with proper canonical` ko'p bo'lsa — Claude'ga ko'rsating.
- **Sitemaps**: oxirgi o'qilgan sana, "Discovered URLs".
- **Performance**: qaysi so'rovlar va sahifalar ko'rinyapti (impressions, CTR).
- **Enhancements**: Breadcrumbs, FAQ — xato yo'qligi.
- **Core Web Vitals**: "Poor" URL'lar bo'lmasligi kerak.

Bing Webmaster: Site Explorer, SEO Reports.

KPI (90 kun): indekslangan sahifalar, organik sessiyalar (50 000+/oy maqsad), outbound click 10%+ (GA4 → 04-fayl), MCP chaqiruvlari (`/admin`).

## 9. Ma'lum cheklovlar

- `/tr/gizlilik` yurist tekshirguncha `noindex` (06-fayl). Tasdiqlangach kodda `REASON.legalDraft` olib tashlanadi — Claude'ga ayting.
- Mavjud bo'lmagan film manzilida status 404 to'g'ri, lekin sahifa matni Next.js'ning bo'sh shell'i (upstream xato, next.js #98583 kutilmoqda). SEO'ga ta'sir qilmaydi.
- Sitemap bitta fayl — 50 000 URL'gacha muammo yo'q. Undan oshsa sitemap index kerak bo'ladi (Claude qiladi).
- Bosh `/` (edition tanlash) — `en` tilida; `/tr` va `/us` asosiy kirish sahifalari.
