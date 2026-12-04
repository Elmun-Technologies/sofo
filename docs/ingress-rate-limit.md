# Ingress darajasidagi rate-limit va header qo‘llanmasi

Bu yo‘riqnoma ko‘p replikali yoki CDN ortidagi deploylar uchun (Coolify/Docker/Nginx/Cloudflare). Cloudflare D1 rejimi uchun umumiy tamoyillar, SQL alohida.

## Nima uchun kerak

Ilovada unauthenticated mutatsiyalar (subscribe, “Xato haqida xabar berish”, “Request this title”) `lib/http/rate-limit.ts` bilan **per-instance** cheklanadi: sliding window faqat RAM’da (restartda tozalanadi) va ko‘p replikada har bir instans o‘z hisobini yuritadi — 3 replika = 3× limit. Global limit ingress darajasida qo‘yilishi kerak. Admin va token’li API route’lar (`/api/setup`, `/api/ingest`, `/api/revalidate`) alohida secret bilan himoyalangan; admin Basic auth’ga ham ingress limit foydali (brute force’ni sekinlashtiradi).

## Ilova kutayotgan header‘lar (shart)

`lib/http/action-origin.ts` va `lib/http/rate-limit.ts` shunga tayanadi — ingress bularni **bitta ishonchli qiymatga** yozishi shart:

- **`X-Forwarded-Host`** — bitta public host. Bir nechta qiymat yoki ishonchsiz host origin guard tomonidan rad etiladi (fail-closed). Nginx: `proxy_set_header X-Forwarded-Host $host;`
- **`X-Forwarded-For`** — bitta mijoz IP. Limiter kaliti birinchi qiymatni oladi; zararli mijoz bu qiymatni soxtalashtira olsa limit aylanib o‘tiladi. Eng tashqi (ishonchli) proxy: `proxy_set_header X-Forwarded-For $remote_addr;` — ichki qatlamlar qiymat qo‘shmasin.
- **`X-Forwarded-Proto https`** — origin guard `http/https` origin’larni qabul qiladi, lekin redirect/canonical to‘g‘ri ishlashi uchun kerak.
- **`NEXT_PUBLIC_SITE_URL`** subscribe route uchun ixtiyoriy fallback (aniq to‘liq-origin tenglik; host sifatida emas).

## Cloudflare

1. **Rate limiting** (Rules → Rate limiting): `http.request.method eq "POST" and starts_with(http.request.uri.path, "/api/")` — masalan 30 so‘rov/daqiqa/IP, action: Block yoki Managed Challenge. Admin yo‘li uchun alohida qat’iyroq qoida qo‘ying.
2. **WAF Managed Rules** yoqilgan bo‘lsin; Bot Fight Mode bepul planlarda yetarli boshlang‘ich qatlam.
3. **Caching**: `/api/*` javoblari Next’da `no-store` — Cloudflare’da ham ular cache qilinmasligi kerak (default shunday, lekin Cache Rule qo‘shgan bo‘lsangiz tekshiring).
4. Cloudflare o‘zidan `X-Forwarded-For`’ni mijoz IP bilan yozadi va `X-Forwarded-Host`’ni origin hostname bilan normallashtiradi — origin guard shu holatda ishlaydi.

## Nginx (Coolify oldinda yoki alohida)

```nginx
limit_req_zone $binary_remote_addr zone=perip:10m rate=30r/m;
limit_req_status 429;

server {
  listen 443 ssl;
  server_name sofo.tv;

  location / {
    limit_req zone=perip burst=20 nodelay;
    proxy_pass http://127.0.0.1:3000;
    proxy_set_header Host $host;
    proxy_set_header X-Forwarded-Host $host;      # bitta ishonchli qiymat
    proxy_set_header X-Forwarded-For $remote_addr; # bitta qiymat
    proxy_set_header X-Forwarded-Proto $scheme;
  }
}
```

Traefik ishlatsangiz: `rateLimit` middleware (burst bilan) + standart forwarded header‘lar. Coolify’dagi „Proxy“ default’lari forwarded header‘larni to‘g‘ri yozadi, lekin `X-Forwarded-For`’ga ko‘p qatlamli qiymatlar qo‘shilayotgan-borligini log’dan tekshiring.

## Admin va token route‘lar

- `/admin` Basic auth brute force: Cloudflare’dagi alohida rate rule yoki Nginx’da `limit_req` qo‘llanadigan `location /admin` bloki. Yangi secret bilan qayta yuklash uchun `ADMIN_PASSWORD` env’ini o‘zgartirish kifoya.
- `/api/setup`, `/api/ingest`, `/api/revalidate` **Bearer token** bilan himoyalangan; brauzer cross-site so‘rovda `Authorization` o‘rnatolmaydi (CORS preflight’siz), shuning uchun CSRF origin tekshiruvi talab etilmaydi. Ilova CORS e‘lon qilmaydi (E2E test tasdiqlagan). Ingress’da bu yo‘llarni GitHub Actions/VPN IP’lariga cheklash qo‘shimcha qatlam bo‘ladi.
- `SETUP_TOKEN` migration tugagach o‘chirib qo‘ying (`/api/setup` faqat migratsiya/seed uchun).

## Monitoring

- Ingress log’larida `429` va origin guard rad etishlarini kuzating (`Invalid request.` javoblarining ko‘paytishi soxta so‘rovlar/alarm bo‘lishi mumkin).
- Cheklovlar: RAM limiter restartda ariza holatini yo‘qotadi (bu muammo emas); muhim narsa ingress’ning doimiy limiti. HAProxy/Caddy uchun ham xuddi tamoyillar: bitta `X-Forwarded-Host`, bitta IP’li `X-Forwarded-For`, doimiy rate limit.

## Lokal drill tekshiruvi (2026-12-04, 21-bosqich)

Namunalar real so‘rovlar bilan tekshirildi: `scripts/ingress-drill/proxy.js` (drill harness — Node http, `node scripts/ingress-drill/proxy.js`; Nginx tarmoqda mavjud emas, lekin header konvertatsiyasi va 429 xatti-harakati aynan hujjatdagi `proxy_set_header` qatorlari bilan takrorlangan; app `127.0.0.1:3112`, proxy `127.0.0.1:3200`, 30 r/m + burst 20):

- **Host/XFH konvertatsiyasi:** proxy orqali sahifa 200; action POST `Origin: http://127.0.0.1:3200` (mijoz ko‘radigan public host) → **200 + qator bazada** (origin guard `X-Forwarded-Host` bilan tenglikni tasdiqladi).
- **XFF spoof samarasiz:** har so‘rovda boshqa `X-Forwarded-For: 10.9.9.*` yuborilsa ham app 10-14 so‘rovda 429 berdi (proxy `x-forwarded-for = $remote_addr` bilan yozadi — kalit soxtalanmadi), keyingi 26 ham 429.
- **Proxy 429 app’ni himoyalaydi:** 55 rapid GET → 53×429 (2×200); bevosita app’ga parallel so‘rov hamon 200. `Retry-After` sarlavhasi bor. Oyna tugagach (60s+) so‘rovlar yana o‘tadi (400 = app validatsiyasi — tiklanish ✓).
- **Ilova limiteri ingress ortida toza:** boshqa mijoz (boshqa XFF) proxy’ning 429 ‘lari paytida ham o‘z limitini yuritadi.
- **Admin brute force sekinlashuvi:** 40 rapid xato-parol `/admin/qa` urinishi → 15×401 (app rad etdi) + 25×429 (ingress qolganlarini uzdi); to‘g‘ri parol oynadan keyin 200.
