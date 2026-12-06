# Global AI qidiruv agregatori — tadqiqot va reja

Sana: 2026-12-06 · Muallif: Claude (founder so'rovi bilan) · Holat: **qaror kutilmoqda** (founder).

Founder vizyoni (2026-12-06):
- butun dunyo (200+ davlat) bo'yicha film va serial qidiruv agregatori;
- foydalanuvchi nomni yozadi, qisqa ma'lumot oladi va havola orqali platformaga o'tadi (pullik yoki bepul);
- mahalliy platformalar ham kiradi;
- ochiq litsenziyali kinolarni saytning o'zida ko'rish mumkin;
- hammasi **AI agent** ko'rinishida.

Bu hujjat vizyonni bozor, ma'lumot manbalari va huquq bilan solishtiradi: nima ishlaydi, nima ishlamaydi, nima xavfli. Oxirida bosqichli reja bor.

---

## 1. Xulosa (bir sahifada)

1. **Vizyon to'g'ri, bo'shliq bor.**
   - JustWatch 140 ta bozorda ishlaydi, lekin AI agenti yo'q. 2026-yil oktabrda u o'zi ham striming servisiga aylandi (JustWatch TV).
   - Google (Gemini, Google TV) va ChatGPT (Tubi ilovasi, kino seanslari) faqat AQSh va bir necha bozor bilan, bitta katalog yoki bitta qurilma doirasida ishlaydi.
   - **Hech kim "istalgan davlat × istalgan til × istalgan legal platforma" savoliga agent sifatida javob bermaydi.** Ayniqsa audio va subtitr tili bo'yicha — bu bizning wedge'imiz.
2. **"200+ davlatning mahalliy platformalari" — eng katta va eng qimmat qism.**
   - Bitta API buni qamramaydi: JustWatch ~1 500 provayder / 140 bozor, Watchmode 436 servis / 54 davlat, Streaming Availability ~60 davlat va faqat yirik servislar.
   - Mahalliy long-tail (Allplay, iTV, tabii, TOD...) uchun o'z konnektorlarimiz va hamkorliklar kerak, davlatma-davlat.
3. **Uzmovi'ga havola bermaymiz.** Tekshiruv natijasi:
   - bir nechta ko'zgu domen (uzmovi.com, .tv, .net, uzmoov.org);
   - "yuklab olish / skachat";
   - xorijiy filmlarning havaskor tarjimalari;
   - "huquqlar mualliflarga tegishli, so'rov bo'yicha o'chiriladi" degan disklaymer;
   - Kinopoisk shikoyati haqida xabar.

   Bular litsenziyasiz kontentning tipik belgilari. EI sudi (CJEU, *GS Media*, C-160/15) bo'yicha **foyda uchun** ishlaydigan sayt noqonuniy kontentga havola bersa, "bilgan" deb hisoblanadi. Agregator uchun bu to'g'ridan-to'g'ri javobgarlik. Bundan tashqari, "faqat legal" — brendimizning asosi ("Sof"). O'zbek tomoshabini uchun legal yo'llar bor: Allplay (2025-yil dekabrda Yandex sotib oldi, bozorda ustun operator), iTV, Kinopoisk, Kinoman, Beeline TV va tasdiqlangan rasmiy kanallar.
4. **Bepul legal kontent butun dunyoda bor — undan foydalanish kerak.**
   - FAST/AVOD servislari: Plex (~200 davlatda bepul katalog), Pluto TV (30+), Tubi (AQSh, Kanada, Lotin Amerikasi, Buyuk Britaniya, Avstraliya, Yangi Zelandiya), YouTube'dagi rasmiy bepul filmlar.
   - Jamoat mulki (public domain): WikiFlix 4 500+ film to'plagan — Wikidata (CC0) + Internet Archive + Wikimedia Commons. Biz ham xuddi shu ochiq ma'lumotdan **o'z pleyerimizda** ko'rsata olamiz, lekin davlatga qarab: bir davlatda PD bo'lgan film boshqasida bo'lmasligi mumkin.
5. **SEO yagona kanal bo'lib qolmasligi kerak.**
   - Google'da qidiruvlarning ~60–68% bosishsiz (zero-click) tugaydi.
   - AI Overview chiqqan so'rovlarda organik CTR ~61% tushgan.
   - "Where to watch X" so'rovlariga Google o'zi panel bilan javob beradi.

   Shuning uchun agentik yo'nalish strategik zarurat: Sofo'ni **AI assistentlar ichidan chaqiriladigan manba** qilish (MCP server, ChatGPT ilovasi, Claude konnektori) va "Ask Sofo"ni saytda ishga tushirish.

---

## 2. Raqobatchilar — nima ishlaydi, nima ishlamaydi

| O'yinchi | Nima qiladi | Kuchli tomoni | Bo'shliq (biz uchun imkoniyat) |
| --- | --- | --- | --- |
| **JustWatch** | Striming gid: 140 bozor, 1 500+ provayder, 500K+ nom, ~50M MAU. 2026-yil oktabrdan o'zining bepul servisi (JustWatch TV, ~10–12 bozor) | Qamrov, brend, provayderlar bilan data hamkorligi (EI Lumiere VOD ham JustWatch ma'lumotidan foydalanadi) | AI agent yo'q. Audio/dublaj tili bo'yicha qidiruv yo'q. Endi o'zi striming servisi — neytral gid emas |
| **Google** (Search, Gemini on Google TV) | "Where to watch" paneli; Gemini mart 2026 dan AQSh/Kanadada | Taqsimot (har bir qidiruv), zero-click | Faqat katalog ma'lumotini Google'ga beradigan rasmiy ilovalar. Mahalliy long-tail va til ma'lumoti zaif |
| **ChatGPT** | Tubi ilovasi (aprel 2026, faqat Tubi katalogi); kino seanslari qidiruvi (dekabr 2026, AQSh) | Foydalanuvchi qayerda bo'lsa, o'sha yerda javob beradi | Servislar arasi va davlatlar arasi legal mavjudlik bazasi yo'q. AI'lar ko'pincha "mashhur" servisni tavsiya qiladi, foydalanuvchining davlatida bor-yo'qligini emas |
| **Reelgood, TV Time, Plex Discover** | Gid va trekerlar | Shaxsiy ro'yxat, kuzatish | Asosan AQSh/G'arb; mahalliy bozorlar zaif |
| **Mahalliy pirat saytlar** (Uzmovi va boshqalar) | Mahalliy tilda hamma narsa, bepul | Ona tili, katalog | Noqonuniy, beqaror domenlar. Legal alternativaga yo'naltirish — bizning ijtimoiy qiymatimiz |

**Xulosa:** bizning farqimiz — (a) **mahalliy til** (dublaj/subtitr tasdiqlangan), (b) **mahalliy legal platformalar**, (c) **agent** ko'rinishida, (d) **neytral** (o'zimiz striming servisi emasmiz).

---

## 3. Ma'lumot manbalari — 200+ davlatni qanday qamrash mumkin

| Manba | Qamrov | Til ma'lumoti | Narx/huquq | Baho |
| --- | --- | --- | --- | --- |
| Streaming Availability API (hozirgi) | ~60 davlat, yirik servislar | **Bor** (audio/subtitr) | Bizning reja: oyiga 1 000 so'rov | Til uchun eng yaxshisi, lekin long-tail yo'q, kvota juda kichik |
| Watchmode | 436 servis, 54 davlat | Cheklangan | Pullik reja | Zaxira / tekshiruv manbai |
| JustWatch Partner API | 140 bozor, ~1 500 provayder | Cheklangan | Tijoriy shartnoma; atributsiya | Yagona haqiqiy global manba. Qaramlik xavfi (CLAUDE.md qarori) — qayta ko'rib chiqish kerak |
| TMDB watch providers | JustWatch ma'lumoti | Yo'q | JustWatch atributsiyasi majburiy, tijoriy foydalanish TMDB shartnomasi bilan | Ishlatmaymiz (oldingi qaror o'z kuchida) |
| TMDB (metadata) | Dunyo bo'yicha nomlar, posterlar, mahalliy nomlar | — | **Tijoriy litsenziya kerak (TASK-005)** | "Istalgan nomni topish" uchun asos |
| Wikidata (CC0) | Global nomlar, ID'lar, mualliflik huquqi holati, PD video havolalari | — | Bepul, CC0 | Metadata zaxirasi va PD qatlami uchun ideal |
| O'z konnektorlarimiz | Davlatma-davlat (sitemap, schema.org, ochiq katalog sahifalari, hamkor feed'lari) | Platformaga bog'liq | Har platforma shartlarini tekshirish shart | Long-tail uchun yagona yo'l |

**Muhim arxitektura xulosasi:** hozir biz faqat crawl qilingan nomlarni ko'rsatamiz (~343 ta). Vizyon uchun:
1. **Nomlar olami** butun bo'lishi kerak: TMDB/Wikidata bo'yicha millionga yaqin nom, har biri qidiriladi.
2. **Mavjudlik** so'rov bo'yicha (on-demand) olinadi va keshlanadi. Hamma narsani oldindan crawl qilish kvotaga sig'maydi.
3. "Sizning davlatingizda legal yo'l yo'q" — bu ham to'g'ri javob, va bu javobda alert taklif qilinadi.

---

## 4. Mahalliy platformalar va qonuniylik

### 4.1 Qoida: faqat tasdiqlangan legal manba
Har bir manba ro'yxatga kiritilishidan oldin bir toifaga ajratiladi:
- **A — litsenziyalangan servis:** shartnomaviy katalog, kompaniya ma'lum. Masalan: Netflix, Allplay, iTV, tabii.
- **B — huquq egasining rasmiy kanali:** studiya yoki prodyuserning tasdiqlangan YouTube kanali, davlat telekanalining onlayn arxivi.
- **C — jamoat mulki / ochiq litsenziya:** Wikidata'da `P6216 copyright status` qiymati va yurisdiksiya qualifier'i bor.
- **X — rad etiladi:** ko'zgu domenlar, "skachat", havaskor tarjimalar, "so'rov bo'yicha o'chiramiz" disklaymeri.

Bu register `docs/` va admin panelda yuritiladi. Har bir manbada tekshiruv sanasi va dalil bo'ladi.

### 4.2 O'zbekiston (birinchi mahalliy namuna)
- **Legal (tekshirish kerak, A toifa nomzodlari):**
  - Allplay — 2025-yil dekabrda Yandex 100% sotib oldi, Raqobatni rivojlantirish qo'mitasi uni onlayn-kinoteatrlar bozorida ustun operator deb tan olgan;
  - iTV (itv.uz) — jahon kinosining o'zbekcha dublaji bor;
  - Kinopoisk / Yandex Plus;
  - Kinoman;
  - Beeline TV.
- **B toifa:** rasmiy studiya kanallari. "UzbekFilmsHD" (8M obunachi) rasmiyligi tasdiqlanmagan. Kinematografiya agentligi (sobiq Uzbekkino) va Uzbekfilm saytlari orqali tasdiqlash kerak.
- **X:** Uzmovi va uning ko'zgulari (yuqoridagi sabablar).

### 4.3 Türkiye
Data manbasi topilmagani uchun MVP'dan olib turilgan legal servislar:
- **tabii** — TRT'ning bepul, legal servisi;
- **TOD**, **Exxen**, **Gain**.

Mahalliy konnektor bilan birinchi bo'lib qaytariladiganlar shular.

---

## 5. Bepul va ochiq kinolar — "saytning o'zida ko'rish"

- **FAST/AVOD (havola beramiz, ko'rish ularda):** Plex (deyarli butun dunyo), Pluto TV, Tubi, YouTube'dagi rasmiy bepul filmlar, JustWatch TV. Filtr: "Free" — butun dunyo bo'yicha eng kuchli trafik magnitlaridan biri.
- **Jamoat mulki (o'z pleyerimizda):**
  - Wikidata'dan PD filmlar: mualliflik huquqi holati va yurisdiksiyasi bilan;
  - video fayllar Wikimedia Commons / Internet Archive'dan;
  - har nom uchun "qaysi davlatda PD" tekshiriladi, mos kelmasa — faqat havola.

  WikiFlix modeli (4 500+ film) bu ishlashini ko'rsatadi.
- **Ko'rmaymiz:** "bepul" deb yozilgan, lekin litsenziyasi noma'lum yuklamalar (ok.ru, havaskor YouTube).

---

## 6. AI agent — qanday bo'lishi kerak

1. **"Ask Sofo" (saytda).** Foydalanuvchi oddiy tilda yozadi: "Interstellar'ni o'zbekcha qayerda ko'raman?", "Bolalar uchun bepul multfilm, ruscha".
   - Agent faqat bizning ma'lumotimiz bo'yicha ishlaydi: qidiruv, davlat, til, narx, PD holati.
   - Javob: qisqa javob + havolalar + `checked_at`.
   - **Hech qachon taxmin yo'q:** ma'lumot bo'lmasa, "tasdiqlanmagan" deydi (CLAUDE.md qoidasi).
2. **Tarqatish (strategik).**
   - Sofo MCP serveri: ChatGPT Apps SDK (MCP asosida, ilovalar katalogi ochiq), Claude konnektori va boshqa assistentlar uchun.
   - Shunda AI assistentlar "qayerda ko'rish" savoliga **bizning tasdiqlangan ma'lumotimiz** bilan javob beradi va havola bizning outbound tracking orqali o'tadi.
   - Bu zero-click davrida SEO'ning o'rnini to'ldiradi.
3. **Sayt tezligi.** Qidiruv natijasi 1 soniyadan tez chiqishi kerak (hozir p95 ≈ 67 ms lokal, trigram). Agent javobi esa stream qilinadi.

---

## 7. Hozirgi Sofo va vizyon — solishtirma

| Soha | Hozir | Vizyon | Qayta ishlatamiz |
| --- | --- | --- | --- |
| Davlatlar | Faqat `/tr` | 200+ | ✅ Edition arxitekturasi, hreflang, mahalliy atamalar |
| Servislar | 5 ta (SA API) | Global + mahalliy long-tail | ✅ `lib/sources/*`, ingest diff/event, idempotentlik |
| Nomlar olami | ~343 (crawl) | Har qanday nom | ⚠️ Qidiruv bor; nomlar indeksi va on-demand mavjudlik kerak |
| Til (dublaj/subtitr) | Bor, tasdiqlangan | Har davlat tili | ✅ Wedge, ma'lumot modeli tayyor |
| Bepul / PD | Yo'q | FAST + o'z pleyerimizda PD | ❌ Yangi qatlam |
| AI agent | Yo'q (qasddan) | Asosiy interfeys | ❌ Yangi (Ask Sofo + MCP) |
| Legal qoida | Qat'iy | Qat'iy | ✅ O'zgarmaydi (Uzmovi rad etiladi) |
| Litsenziyalar | TMDB tijoriy — kutilmoqda | Shart | ⚠️ Global masshtabdan oldin hal qilinishi kerak |

---

## 8. Bosqichli reja (tavsiya)

**0-bosqich — qarorlar (founder, 1–2 hafta):**
- TMDB tijoriy litsenziyasi (TASK-005).
- Global mavjudlik manbai:
  - (a) JustWatch Partner API bo'yicha muzokara (140 bozor) yoki
  - (b) Streaming Availability + Watchmode reja yangilash (~60 davlat, til ma'lumoti bilan).

  Tavsiya: (b) bilan boshlash (til wedge'i saqlanadi) va (a) ni parallel so'rash.
- Legal manba registri (4.1) — qabul qilish.

**1-bosqich — "Istalgan nomni topish" (men quraman, ~2–3 hafta):**
- Global nomlar indeksi (TMDB/Wikidata eksportlari), har nom uchun sahifa skeleti (noindex, ma'lumot bo'lmaguncha).
- On-demand mavjudlik: so'rov → API → kesh (TTL) → sahifa. Kvota himoyasi.
- Ko'p davlatli edition: navbatdagi 5 bozor (US, GB, DE, FR va UZ/RU), mahalliy atamalar bilan.

**2-bosqich — Bepul qatlam (~2 hafta):**
- FAST servislari (Plex, Pluto, Tubi, YouTube rasmiy) — "Free" filtri global.
- PD pleyer: Wikidata → Commons/IA, davlatga qarab, "Watch on Sofo".

**3-bosqich — "Ask Sofo" + MCP (~2–3 hafta):**
- Saytda agent (faqat o'z ma'lumotimizdan, manba va `checked_at` bilan).
- Sofo MCP serveri → ChatGPT ilovasi va Claude konnektori.

**4-bosqich — mahalliy konnektorlar (doimiy):**
- Konnektor freymvorki (sitemap/schema.org/feed) + registr.
- Birinchi: UZ (Allplay, iTV, Kinopoisk) va TR (tabii, TOD, Exxen, Gain).
- Keyin trafik bo'yicha davlatma-davlat; imkon bo'lgan joyda platformalar bilan rasmiy feed hamkorligi.

**KPI qayta ko'rib chiqiladi:**
- indekslangan sahifalar + organik trafik;
- MCP/assistent chaqiruvlari;
- outbound click;
- "topildi" ulushi (so'rovlarning qanchasiga legal yo'l topildi).

---

## 9. Ochiq savollar (founder)

> **Javob berildi (2026-12-06):** `2026-12-06-growth-strategy-tr-us.md` §0 — UZ hozir yo'q, JustWatch API yo'q, byudjet minimal, bozor TR + US, maqsad exit.

1. Uzmovi o'rniga O'zbekiston uchun Allplay/iTV/Kinopoisk bilan ishlaymizmi? Rasmiy feed so'rash kerak.
2. JustWatch'ga qaramlikdan qochish qarori (TASK-004) global vizyon uchun qayta ko'rib chiqiladimi?
3. API'lar uchun oylik byudjet qancha? Bu davlatlar va yangilanish chastotasini belgilaydi.
4. PD pleyer uchun yurisdiksiya: avval faqat AQSh PD'mi (eng aniq ma'lumot) yoki har davlat alohida?

---

## Manbalar

- JustWatch qamrovi va JustWatch TV: [TechCrunch](https://techcrunch.com/2026/10/20/streaming-guide-justwatch-becomes-a-streamer-itself/), [Wikipedia](https://en.wikipedia.org/wiki/JustWatch), [PPC Land](https://ppc.land/streaming-guide-justwatch-to-run-its-own-service-in-12-markets/), [Cloudwards](https://www.cloudwards.net/how-to-use-justwatch/)
- ChatGPT va striming: [9to5Mac — Tubi in ChatGPT](https://9to5mac.com/2026/04/08/chatgpt-just-added-its-first-streaming-video-app-heres-what-it-can-do/), [TestingCatalog — showtimes](https://www.testingcatalog.com/chatgpt-adds-live-event-search-movie-showtimes-and-gift-cards/), [AppTweak](https://www.apptweak.com/en/reports/the-most-visible-movie-and-tv-streaming-apps-in-chatgpt)
- Google Gemini "Where to Watch": [Google blog](https://blog.google/products-and-platforms/platforms/google-tv/new-gemini-features-march-2026/), [Forbes](https://www.forbes.com/sites/ronschmelzer/2026/01/05/google-tvs-gemini-push-aims-to-own-the-living-room/)
- Zero-click: [Similarweb](https://www.similarweb.com/blog/marketing/seo/zero-click-searches/), [Wikipedia](https://en.wikipedia.org/wiki/Zero-click_result)
- Data API'lar: [Streaming Availability API](https://github.com/movieofthenight/streaming-availability-api), [Watchmode](https://api.watchmode.com/), [JustWatch Partner API](https://apis.justwatch.com/docs/api), [TMDB API terms](https://themoviedb.org:443/api-terms-of-use), [TMDB watch providers](https://developer.themoviedb.org/reference/tv-season-watch-providers)
- Lumiere VOD (EI): [European Audiovisual Observatory](https://www.obs.coe.int/en/web/observatoire/home/-/asset_publisher/wy5m8bRgOygg/content/44-000-european-films-and-12-650-european-tv-seasons-are-currently-available-on-462-vod-services-in-europe)
- Havola va javobgarlik: [CMS — GS Media](https://cms.law/en/gbr/legal-updates/critical-cjeu-judgment-decides-whether-hyper-linking-amounts-to-copyright-infringement), [Kluwer — "for profit"](https://legalblogs.wolterskluwer.com/copyright-blog/gs-media-in-the-national-courts-fresh-issues-on-the-meaning-of-for-profit/), [Stanford WILMAP](https://wilmap.stanford.edu/node/29780)
- Uzmovi: [uzmovi.net](https://uzmovi.net/), [uzmovi.tv](https://uzmovi.tv/tarjima-kinolari/), [uzmoov.org](https://uzmoov.org/), [Telemetr — kanal](https://telemetr.io/en/channels/1483803562-uzmovi_tarjima_kinolar/posts)
- O'zbekiston legal servislari: [Gazeta.uz — Yandex Allplay](https://www.gazeta.uz/en/2025/12/10/yandex-allplay/), [iTV](https://play.google.com/store/apps/details?id=uz.i_tv.player&hl=en), [magg.uz](https://magg.uz/en/tashkent/movie-streaming), [Kinematografiya agentligi](https://gov.uz/en/uzbekkino/pages/about)
- Bepul/PD: [WikiFlix (Meta-Wiki)](https://meta.wikimedia.org/wiki/WikiFlix), [Open Culture](https://www.openculture.com/2026/01/stream-4000-public-domain-movies-on-wikiflix.html), [Internet Archive — help](https://help.archive.org/?p=1283), [FAST (Wikipedia)](https://en.wikipedia.org/wiki/Free_ad-supported_streaming_television), [Targetoo — FAST global](https://www.targetoo.com/all-blog/2026/11/3/the-global-fast-amp-avod-streaming-landscape-a-worldwide-guide-to-free-ad-supported-streaming-platforms-and-publishers)
- ChatGPT ilovalari (MCP): [OpenAI — apps in ChatGPT](https://openai.com/index/introducing-apps-in-chatgpt/), [OpenAI — submissions](https://openai.com/blog/developers-can-now-submit-apps-to-chatgpt)
