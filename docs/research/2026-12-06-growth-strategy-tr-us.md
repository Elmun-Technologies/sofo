# Sofo — tez o'sish strategiyasi: TR + US, minimal xarajat, exit (2026-12-06)

Holat: founder javoblari asosida (2026-12-06). Oldingi hujjat: `2026-12-06-global-aggregator-strategy.md` (global vizyon va tadqiqot). Bu hujjat undan **nima qilamiz va nima qilmaymiz** degan qarorlarni ajratib oladi.

## 0. Founder qarorlari (2026-12-06)

| # | Savol | Qaror |
| --- | --- | --- |
| 1 | UZ mahalliy servislar (Allplay, iTV, Kinopoisk) | **Hozir yo'q.** Avval natija (trafik, ma'lumot) ko'rsatamiz, keyin hamkorlik so'raymiz. Uzmovi — hech qachon (legal emas). |
| 2 | JustWatch'ga qaramlik | **Yo'q, o'z yo'limiz.** Raqobatchilarning kamchiliklarini agentik shaklda qurib qaytaramiz. |
| 3 | Byudjet | **Minimal.** Daromad yo'q, shuning uchun faqat bepul tariflar va mavjud server. |
| 4 | Bozor | **Turkiya + AQSh.** Keyword Planner: TR 784 so'z / 276 570 qidiruv oyiga; US 1 012 so'z / 7,29 mln oyiga. |
| 5 | Maqsad | **Tez o'sish → exit (sotish).** Strategiya shunga moslanadi. |

## 1. Xaridor nimani sotib oladi (exit mantiqi)

Bu sohadagi bitimlar uch narsani sotib olishini ko'rsatadi:

1. **Auditoriya** — Letterboxd'ning 60% ulushi ~$50 mln baholash bilan sotildi (Tiny, 2023): sotib olingani — sodiq jamoa va trafik.
2. **Noyob ma'lumot** — Reelgood ma'lumot provayderi Guidebox'ni "multi-million" ga sotib oldi (2018); JustWatch GoWatchIt'ni sotib oldi (2019). JustWatch asosiy daromadini sayt reklamasidan emas, studiyalar uchun reklama kampaniyalaridan (JustWatch Media) oladi — ya'ni auditoriya + ma'lumot.
3. **Tarqatish kanali** — 2026'da qidiruv AI'ga ko'chmoqda (Google'da AI Overviews ~48% so'rovda; "nima ko'raman" savoli ChatGPT/Perplexity'ga ketmoqda). AI assistentlar ichida o'z o'rni bor gid — yangi aktiv.

**Bizning exit aktivlarimiz (har biri o'lchanadi):**

| Aktiv | Nega noyob | KPI |
| --- | --- | --- |
| Til ma'lumotlar bazasi: nom × davlat × servis × audio/subtitr (sezon darajasida) | JustWatch, Reelgood, Google bu ma'lumotni bermaydi | Tasdiqlangan til yozuvlari soni |
| Mavjudlik tarixi (`availability_event`, birinchi kundan) | Kim qachon qo'shdi/olib tashladi — studiya va servislar uchun qimmat | Hodisalar soni, davr uzunligi |
| AI tarqatish (MCP) | Neytral, til-bilimli "qayerda ko'rish" gidi AI ichida hali yo'q (Tubi ChatGPT'da faqat o'z katalogini ko'rsatadi) | Oylik MCP chaqiruvlari, "javob topildi" ulushi |
| TR + US organik trafik | "türkçe dublaj" va "in Spanish" klasterlari | Indekslangan sahifalar, organik sessiyalar, outbound click |

Ehtimoliy xaridorlar (gipoteza, tekshirilmagan): JustWatch, Reelgood, Fandango/Rotten Tomatoes, Roku, Fox/Tubi, Plex, Gracenote/Nielsen (ma'lumot), turk media guruhlari.

## 2. Bozor bo'shliqlari

### 2.1 Turkiya — "türkçe dublaj" (bizning asosiy klin, saqlanadi)

- Bozor: Netflix 23%, Prime Video 18%, Disney+ 17%, HBO Max 13%, YouTube Premium 9%, MUBI 7% (JustWatch, 2026 Q2). Bularning hammasi bizning ma'lumot manbamizda bor.
- Bo'shliq: Google'da "… türkçe dublaj izle" so'rovlarini pirat "izle" saytlari egallagan. Qaysi legal servisda turkcha dublaj borligini ko'rsatadigan gid yo'q.
- Qilamiz: hozirgi TR edition (tayyor) + indeksatsiya. Yangi xarajat yo'q.

### 2.2 AQSh — uchta bo'shliq

1. **Ispancha audio.** AQSh ispanzabon tomoshabinlarining 72% ispan tilidagi kontentni ko'radi. Ularning TV vaqtining 55,8% strimingda (o'rtacha amerikalikda 46%). "X in Spanish", "Spanish dubbed" so'rovlariga hech bir gid servis × til bo'yicha javob bermaydi. Bu bizning TR'dagi klinimizning aynan o'zi, faqat boshqa til bilan. Kod tayyor (til ma'lumoti, qisqa javob); kerakligi — US edition va US crawl.
2. **Bepul legal kontent (FAST).** FAST tomosha 2025'da 55% o'sdi, lekin "discovery and metadata haven't kept up" (NewscastStudio, 2026-07). Roku Channel, Tubi va Pluto TV har biri AQSh TV vaqtining ~2–3% ini oladi. "X free legally" savoliga to'liq gid yo'q.
3. **Jamoat mulki kuni — 2027-yil 1-yanvar.** 1931-yilgi filmlar AQSh'da jamoat mulkiga o'tadi: Universal'ning "Dracula" va "Frankenstein"i, Chaplin'ning "City Lights"i, Lang'ning "M"i va 1931-yil multfilmlari. Har yili yangi PR/SEO voqeasi. Qonuniy, bepul va bizda **o'z saytimizda ko'rish** imkoniyati: Internet Archive embed, hosting xarajatisiz. Ehtiyot: tovar belgilari (masalan, Chaplin'ning Tramp obrazi) va keyingi versiyalar jamoat mulki emas; film nusxasi aynan 1931-yilgi asl nusxa bo'lishi kerak.

### 2.3 TR ↔ US ko'prigi — turk seriallari ispan va ingliz tilida

- Turk seriallari xalqaro qamrovda ingliz tilidagi kontentdan keyin 2-o'rinda turadi: eksport $0,5–1 mlrd, 150+ davlat. Eng katta o'sish — Lotin Amerikasi va AQSh ispanzabon bozori (2026'da yangi litsenziyalar; "Fatmagül" Netflix LatAm'da ispan va portugal tillarida).
- Bo'shliq: "series turcas en español dónde ver", "Turkish series with English subtitles" so'rovlarini pirat saytlar egallagan. Legal javob — servis va **til** bilan — faqat bizda bo'ladi.
- Qilamiz: US edition'da "Turkish series" hubi: original tili `tr` bo'lgan nomlar × ispan/ingliz audio va subtitr. Ikki bozorni bitta ma'lumot bilan bog'laydi.

### 2.4 Agentik bo'shliq — eng arzon va eng tez

- ChatGPT'da striming bo'yicha faqat Tubi ilovasi bor, u ham faqat o'z katalogini ko'rsatadi. Gemini'ning "Where to Watch"i faqat US/Canada'da va Google TV'ga bog'langan. Neytral, ko'p servisli, tilni biladigan gid AI ichida yo'q.
- **MCP server — bizga $0 LLM xarajati:** modelni foydalanuvchining assistenti (ChatGPT, Claude) ishlatadi va to'laydi, biz faqat ma'lumot beramiz.
- **Qurildi (2026-12-06):** `POST /api/mcp`, uchta asbob — `search_titles`, `where_to_watch`, `new_and_leaving`. Har javobda `checked_at`, legal havolalar va "til ro'yxatda yo'q = tasdiqlanmagan" qoidasi. Demo bazada `sample_data` ogohlantirishi beriladi. Har chaqiruv kunlik sanaladi (`agent_stat`, /admin'da). Shuningdek `/llms.txt` qo'shildi.

## 3. Minimal xarajat — nima bepul, nima chegaralangan

| Resurs | Narx | Cheklov va yechim |
| --- | --- | --- |
| Streaming Availability API | Bepul, 1 000 so'rov/oy | Hozir TR kuniga ~28 ta (~840/oy) sarflaydi. US uchun kvotani bo'lish kerak: TR rotatsiyasini qisqartirib, US'ga ~12–15 so'rov/kun. Bu Coolify vazifasi — deploy agenti yoki founder o'zgartiradi. |
| TMDB API | Bepul (notijorat) | Daromad paydo bo'lishidan oldin tijoriy litsenziya masalasi (TASK-005) hal qilinadi. |
| Wikidata, Internet Archive | Bepul (CC0 / jamoat mulki) | PD qatlami: video bizda saqlanmaydi, faqat IA embed. |
| LLM | MCP = $0 | Saytdagi "Ask Sofo" avval LLM'siz (qoidaga asoslangan so'rov tahlili), keyin eng arzon model, kunlik limit bilan. |
| Hosting | Mavjud Coolify server | O'zgarmaydi. |
| MCP kataloglar (official MCP Registry, Smithery, Glama, mcp.so) | Bepul | Founder ro'yxatdan o'tkazadi (domen ulangandan keyin). |

## 4. Nima QILMAYMIZ (fokus)

- 200+ davlat, UZ va boshqa yangi bozorlar — keyinroq.
- Pullik API'lar va JustWatch API.
- O'z video hostingimiz (PD faqat Internet Archive embed orqali).
- Sahifalarga AI yozgan matn (scaled content xavfi).
- Monetizatsiya (founder qarori: 5–10 ming oylik tashrifdan keyin).

## 5. 90 kunlik reja (tez o'sish)

| Hafta | Ish | Natija / KPI |
| --- | --- | --- |
| 0 (bugun) | MCP server + `/llms.txt` + `agent_stat` | ✅ qurildi. KPI: oylik MCP chaqiruvlari |
| 0–1 | Founder: domen (sofo.tv), Search Console, MCP kataloglariga ro'yxatdan o'tish | Indeksatsiya boshlanadi |
| 1–4 | **US edition v0** (`/us`): yo'llar, slug'lar, hreflang; "Public Domain Day 2027" hubi va 1931-yil filmlari sahifalari (IA embed, Wikidata P6216 tekshiruvi) — **muddat: 1-yanvar** | PR + backlink, birinchi US sahifalar |
| 2–6 | US crawl (kvota bo'linadi) → title sahifalarda "Spanish audio" + `/us/spanish-audio` hubi — **kod ✅ (2026-12-06)**, crawl kutilmoqda | US long-tail klasteri |
| 4–8 | "Turkish series in Spanish / with English subtitles" hubi (US) — **kod ✅ (2026-12-06, `/us/turkish-series`)**, US crawl kutilmoqda | TR↔US ko'prigi |
| 6–10 | FAST qatlami: "Free" filtri US'da (SA ma'lumotidagi free/ads takliflari) — **kod ✅ (2026-12-06, `/us/free`)**, US crawl kutilmoqda | "watch free legally" klasteri |
| 8–12 | Saytda "Ask Sofo" (LLM'siz v1) — **kod ✅ (2026-12-06, `/us/search`, US)**; oylik data-PR hisobot ("Dub report": qaysi servis qancha turkcha/ispancha dublaj beradi) — **founder qarori kerak**: servis bo'yicha sonlar "No counts in the UI" qoidasiga zid | Backlink, brend |

**90-kun darvozasi (exit narrativi uchun):**
- TR + US'da indekslangan sahifalar soni;
- organik sessiyalar;
- outbound click darajasi (10%+);
- oylik MCP chaqiruvlari va "javob topildi" ulushi;
- tasdiqlangan til yozuvlari va mavjudlik hodisalari soni.

## 6. Xavflar

- **SA kvotasi:** ikki davlatga 1 000 so'rov/oy yetmasligi mumkin. Yechim: rotatsiya va eskirgan nomlarni qayta tekshirishni qisqartirish. US crawl birinchi navbatda til ma'lumoti eng qimmatli bo'lgan nomlarni oladi (ispan audio, turk original).
- **TMDB litsenziyasi:** exit/daromad oldidan hal qilinishi shart.
- **PD xatosi:** noto'g'ri nusxa yoki tovar belgisi. Yechim: faqat Wikidata P6216 + 1931-yil yoki undan oldingi AQSh nashri + IA'dagi aynan o'sha nusxa; shubhali nom chiqarilmaydi.
- **Google AI Overviews:** klik kamayadi. Yechim: MCP va AI iqtiboslari (schema.org, `checked_at`, `llms.txt`).

## Manbalar

- Exit misollari: [Letterboxd — Tiny (Hollywood Reporter)](https://www.hollywoodreporter.com/business/digital/film-discussion-review-platform-letterboxd-sells-investment-firm-1235604433/), [Gizmodo](https://gizmodo.com/letterboxd-majority-acquired-by-tiny-for-50-million-1850887306), [Reelgood — Guidebox (TechCrunch)](https://techcrunch.com/2018/10/26/reelgood-acquires-guidebox-to-bring-streaming-tv-data-to-more-places), [JustWatch — GoWatchIt (TechCrunch)](https://techcrunch.com/2019/12/09/berlin-based-streaming-guide-justwatch-acquires-new-york-rival-gowatchit/), [JustWatch — Audience as a Service](https://www.justwatch.com/blog/post/justwatch-audience-as-a-service), [JustWatch TV (TechCrunch)](https://techcrunch.com/2026/10/20/streaming-guide-justwatch-becomes-a-streamer-itself/)
- TR bozori: [Evrensel — 2026 Q2](https://www.evrensel.net/haber/5992657/2026-ikinci-ceyrek-raporu-turkiyede-en-cok-kullanilan-dijital-yayin-platformlari-aciklandi), [Daily Sabah](https://www.dailysabah.com/arts/turkiye-emerges-as-key-launch-market-for-next-gen-streaming-platforms/news)
- US ispanzabon tomoshabin: [Nielsen](https://www.nielsen.com/news-center/2025/hispanic-consumers-overindex-on-streaming-consumption-versus-rest-of-u-s-new-nielsen-report-finds/), [NewscastStudio](https://www.newscaststudio.com/2025/09/12/streaming-accounts-for-55-8-of-hispanic-tv-viewing-outpacing-u-s-average), [TV Technology — Horowitz](https://www.tvtechnology.com/news/horowitz-latinx-viewers-heavy-svod-subscribers)
- FAST: [NewscastStudio — FAST +55%](https://www.newscaststudio.com/2026/07/24/fast-viewing-surged-55-last-year-but-discovery-and-metadata-havent-kept-up/), [Cord Cutters News — Roku Channel 3%](https://cordcuttersnews.com/the-roku-channel-is-the-most-watched-free-streaming-service-beating-tubi-pluto-tv-according-to-nielsen/), [MediaPost — Tubi](https://www.mediapost.com/publications/article/412569/)
- Jamoat mulki 2027: [Public Domain Review](https://publicdomainreview.org/features/entering-the-public-domain/2027/), [Mental Floss](https://www.mentalfloss.com/entertainment/books-movies-music-entering-public-domain-2027), [Internet Archive — PD Day 2026](https://blog.archive.org/public-domain-day-2026/)
- Turk seriallari xorijda: [Hürriyet Daily News](https://www.hurriyetdailynews.com/turkish-dramas-reach-1-billion-people-boost-interest-in-turkish-language-228108), [Señal News — OGM, US Hispanic](https://senalnews.com/en/content/ogm-universe-drives-major-latin-american-expansion-with-new-drama-sales), [Señal News — Fatmagül Netflix LatAm](https://senalnews.com/en/content/kanal-ds-fatmagul-joins-netflix-in-latin-america-and-brazil/amp), [Parrot Analytics](https://www.parrotanalytics.com/insights/demand-for-turkish-content-is-booming-in-latin-america/)
- AI qidiruv: [Tubi in ChatGPT (TechCrunch)](https://techcrunch.com/2026/04/08/tubi-is-the-first-streamer-to-launch-a-native-app-within-chatgpt/), [Brainlabs — keywords losing volume](https://www.brainlabsdigital.com/?p=21270), [SERoundtable — AI Overviews](https://seroundtable.com/half-google-searches-ai-overviews-41780.html)
