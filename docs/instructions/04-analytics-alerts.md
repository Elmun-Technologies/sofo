# 04 — Analytics (GA4), Telegram alertlar, pochta

**Kerak:** 01 bajarilgan. **Vaqt:** 30 daqiqa.

## 1. Google Analytics 4

1. analytics.google.com → Admin → **Create property** "sofo" → Web stream → `https://sofo.tv` → **Measurement ID** (`G-XXXXXXX`).
2. Coolify env: `NEXT_PUBLIC_GA_ID=G-XXXXXXX` (**build + runtime**) → Redeploy.
3. GA4 faqat foydalanuvchi cookie bannerida rozilik bergandan keyin yuklanadi (KVKK). Shuning uchun raqamlar haqiqiy tashrifdan kamroq ko'rinadi — bu normal.
4. Servisga o'tish GA4'ga `outbound_click` hodisasi bo'lib boradi (boshqalar: `search`, `list_add`, `alert_add`, `alert_subscribe`, `share`, `trailer_play`, `pd_play`, `onboarding_complete`). GA4 → Admin → Events → `outbound_click` → **Mark as key event**. KPI: sessiyalarning 10%+ ida.
5. Search Console bilan bog'lang: GA4 → Admin → Product links → Search Console.

## 2. Telegram alertlar (ixtiyoriy, lekin tavsiya)

1. Telegram → **@BotFather** → `/newbot` → nom "Sofo alerts", username masalan `sofo_alerts_bot` → token.
2. Coolify env (runtime):
   - `TELEGRAM_BOT_TOKEN` = BotFather tokeni
   - `TELEGRAM_BOT_USERNAME` = bot username (`@`siz)
   - `ALERTS_SECRET` = yangi tasodifiy token (32+ belgi, 01 §3 usuli). **Production'da majburiy** — yo'q bo'lsa obuna 503 qaytaradi.
3. Redeploy. Tekshirish: film sahifasida "Alert" → Telegram → botga `/start` → tasdiq.
4. Alertlar har kunlik refresh oxirida yuboriladi (kuniga ≤ 3 ta, juma kuni dayjest). Soatlik `pnpm alerts:dispatch` vazifasi ixtiyoriy (02 §4).
5. Email alertlar: provayder tanlanmagan (hozir dry-run). Tanlasangiz (Resend, Postmark, SES) — Claude ulaydi (09-fayl).

## 3. Pochta qutilari

Saytda ko'rsatilgan manzillar ishlashi kerak: `hello@sofo.tv`, `partners@sofo.tv`, `privacy@sofo.tv`.
Eng oson: domen registratori yoki Cloudflare Email Routing / ImprovMX orqali bepul forward → o'z pochtangizga. DNS'da MX va SPF yozuvlari.

## 4. Admin panel

- `https://sofo.tv/admin` (Basic auth: `ADMIN_USER` / `ADMIN_PASSWORD`).
- KPI, sahifa inventari, to'plam muharriri (`/admin/lists`), xabarlar navbati (`/admin/qa`), AI assistent chaqiruvlari.
- Parolni faqat parol menejerida saqlang.
