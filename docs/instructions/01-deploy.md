# 01 — Deploy (Coolify, o'z serveringiz)

**Kerak:** GitHub'ga kirish, Coolify paneli (server), parol menejeri. **Vaqt:** 1–2 soat.
Arxitektura qarori: `docs/adr/0003-self-host-coolify.md`. Deploy agentiga tayyor matn: `docs/coolify-deploy-prompt.md`.

## 1. Kodni `main`ga birlashtirish

Barcha ish `claude/laughing-planck-n1fm5o` branch'ida. `main`da hali eski versiya (v3 polish, PR #24).

1. GitHub → `Elmun-Technologies/sofo` → **Pull requests → New pull request**.
2. base: `main` ← compare: `claude/laughing-planck-n1fm5o` → **Create pull request**. (Yoki Claude'ga "PR och" deng — men ochib beraman.)
3. **Checks** tugashini kuting: `quality` (lint, typecheck, unit, build, E2E), `mobile`, `app-e2e`. Hammasi yashil bo'lishi kerak.
4. **Merge pull request** (birlashtirishni faqat siz qilasiz).

Coolify `main` branch'ini kuzatadi. Auto-deploy (webhook) yoqilmagan bo'lsa — 4-bandda **Redeploy**.

## 2. Coolify'da resurs (birinchi marta)

Allaqachon `sofo-web` resursi bo'lsa — 3-bandga o'ting, faqat branch `main` ekanini tekshiring.

1. Coolify → **Projects → + New → Resource → Public Repository**.
2. Repository: `https://github.com/Elmun-Technologies/sofo`, branch **`main`**.
3. Build pack: **Dockerfile** (Nixpacks emas). Port: **3000**. Nom: `sofo-web`.
4. **Persistent Storage → + Add → Volume Mount:** nom `sofo-data`, destination **`/data`**. Baza (`/data/sofo.db`) shu yerda. Volume'ni o'chirsangiz ma'lumot yo'qoladi.

## 3. Environment variables

Tokenlarni o'zingiz yarating (brauzer konsolida, har biri uchun alohida):

```js
[...crypto.getRandomValues(new Uint8Array(32))].map(b=>b.toString(16).padStart(2,"0")).join("")
```

| Kalit | Qiymat | Build | Runtime | Nima uchun |
| --- | --- | --- | --- | --- |
| `SOFO_DEMO_DATA` | `0` | ✓ | ✓ | Demo banner, `noindex` va bo'sh sitemap o'chadi |
| `NEXT_PUBLIC_SITE_URL` | `https://sofo.tv` (oxirida `/` yo'q) | ✓ | ✓ | canonical, hreflang, sitemap, OG — build'ga yoziladi |
| `INGEST_TOKEN` | token A | | ✓ | `/api/ingest` (aks holda 404) |
| `SETUP_TOKEN` | token B | | ✓ | `/api/setup` |
| `ADMIN_USER` | masalan `admin` | | ✓ | `/admin` (aks holda 404) |
| `ADMIN_PASSWORD` | token C | | ✓ | `/admin` |
| `TMDB_API_KEY` | 02-faylda | | ✓ | metadata |
| `STREAMING_AVAILABILITY_API_KEY` | 02-faylda | | ✓ | availability |
| `GOOGLE_SITE_VERIFICATION` | 03-faylda (ixtiyoriy) | ✓ | ✓ | Search Console HTML-tag |
| `BING_SITE_VERIFICATION`, `YANDEX_SITE_VERIFICATION` | 03-faylda (ixtiyoriy) | ✓ | ✓ | Bing / Yandex Webmaster |
| `NEXT_PUBLIC_GA_ID` | 04-faylda (ixtiyoriy) | ✓ | ✓ | GA4 |
| `TELEGRAM_BOT_TOKEN`, `TELEGRAM_BOT_USERNAME`, `ALERTS_SECRET` | 04-faylda (ixtiyoriy) | | ✓ | Telegram alertlar |
| `APP_APPLE_TEAM_ID`, `APP_ANDROID_SHA256` | 05-faylda (ilova build'idan keyin) | | ✓ | Sayt havolalari ilovada ochiladi |

`SOFO_SQLITE_PATH=/data/sofo.db` image'da default — qo'shish shart emas.
Domen hali bo'lmasa `NEXT_PUBLIC_SITE_URL` ga Coolify bergan `https://….sslip.io` ni qo'ying; domen ulanganda almashtirib **Redeploy** qiling (03 §1). sslip.io bilan Search Console'ga kirmang.

## 4. Deploy

1. **Deploy** (yoki **Redeploy**). Build 3–6 daqiqa.
2. Log oxirida: `[selfhost] /data/sofo.db: applied …` (birinchi marta) yoki `nothing to apply`, keyin `Ready`. Status: **Running (healthy)**.
3. Brauzerda: `https://<domen>/tr` (bosh sahifa), `/robots.txt`, `/admin` (login/parol bilan).
4. Build xato bersa: log'ning oxirgi ~40 qatorini Claude'ga ko'rsating. Dockerfile'ni o'zgartirmang.

## 5. Tekshiruv (har deploy'dan keyin)

Coolify → sofo-web → **Terminal**:

```bash
pnpm smoke -- --base=http://localhost:3000
```

Hammasi `✓` bo'lishi kerak (sahifalar 200, 404, robots → sitemap, bitta H1, canonical, hreflang, JSON-LD, outbound havola `noopener nofollow`, `checked` sana, pirat havola yo'q, sitemap URL'lari 200 va indekslanadigan, xavfsizlik headerlari, MCP, `/llms.txt`).
Baza hali bo'sh bo'lsa sitemap tekshiruvlari qizil bo'lishi mumkin — 02-faylni bajaring va qayta ishga tushiring.

Tashqaridan (istalgan kompyuterda, repo klon qilingan bo'lsa):

```bash
pnpm smoke -- --base=https://sofo.tv
```

`--demo` bayrog'ini production'da **bermang** (u demo holatini tekshiradi).

## 6. Reverse proxy (Coolify/Traefik standart sozlamasida hech narsa qilish shart emas)

- Proxy `X-Forwarded-Host` ga **bitta** host yozishi kerak, `X-Forwarded-For` ga **bitta** mijoz IP. Aks holda formalar (report, admin) rad etiladi va rate-limit ishlamaydi.
- Bir nechta replika ishga tushirsangiz: global rate-limit ingress'da kerak — `docs/ingress-rate-limit.md`.

## 7. Zaxira yo'l (Coolify ishlamay qolsa)

Freebuff Sites (Workers + D1): `deploy/freebuff-site.json`, tartib — `CLAUDE.md` → "Deploy (Freebuff Sites)". `POST /api/setup {"action":"migrate"}` → `{"action":"clear-demo"}` → `pnpm ingest:push -- --target=<sayt>` → `SOFO_DEMO_DATA=0`.

## Muammolar

| Belgi | Sabab | Yechim |
| --- | --- | --- |
| `/admin` 404 | `ADMIN_USER`/`ADMIN_PASSWORD` yo'q | env qo'shib Redeploy |
| Hamma sahifa `noindex`, sitemap bo'sh | `SOFO_DEMO_DATA` build vaqtida `0` emas | build+runtime belgilang, Redeploy |
| canonical/sitemap'da noto'g'ri domen | `NEXT_PUBLIC_SITE_URL` build'da eski | almashtirib Redeploy |
| Restart'dan keyin baza bo'sh | `/data` volume yo'q | Persistent Storage qo'shing (2.4), 02-faylni qayta bajaring |
| Report forma "origin" xatosi | proxy bir nechta `X-Forwarded-Host` yozmoqda | proxy sozlamasi (6-band) |
