# 05 — Mobil ilova (iPhone, iPad, Android): build, do'kon, telefonda sinov

**Kerak:** sayt production domenda ishlaydi (01–03), `https://sofo.tv/api/app/v1/home?edition=tr` JSON qaytaradi. **Vaqt:** 1–2 kun (do'kon tekshiruvi bilan).
Kod: `mobile/` (Expo SDK 58). Tafsilot: `mobile/README.md`, do'kon matnlari: `mobile/STORE.md`.

## 1. Hisoblar

| Hisob | Narx | Nima uchun |
| --- | --- | --- |
| expo.dev | bepul | EAS build (bulutda yig'iladi — Mac shart emas) |
| Apple Developer Program | 99 $/yil | App Store, TestFlight |
| Google Play Console | 25 $ bir marta | Google Play |

Bundle id: `tv.sofo.app` (iOS va Android). Boshqasi kerak bo'lsa — `mobile/app.json` (build'dan **oldin**, keyin o'zgartirib bo'lmaydi).

## 2. Domen

`mobile/eas.json` da `EXPO_PUBLIC_SOFO_API=https://sofo.tv` (preview va production). Domen boshqa bo'lsa — shu ikki qatorni o'zgartiring (yoki Claude'ga ayting).

## 3. Build

Kompyuterda (Node 20+):

```bash
git clone https://github.com/Elmun-Technologies/sofo && cd sofo/mobile
npm ci
npx eas-cli@latest login
npx eas-cli@latest build --platform all --profile production
```

- Birinchi build'da EAS Apple hisobingizga kiradi va sertifikat, provisioning, **widget extension** (`tv.sofo.app.widgets`) hamda **App Group** (`group.tv.sofo.app`) ni o'zi yaratadi — so'rasa "yes".
- Android uchun imzo kalitini EAS yaratadi va saqlaydi.
- Faqat Android'ni tez sinash: `npx eas-cli@latest build --platform android --profile preview` → APK havolasi → telefonga o'rnating.

## 4. Do'konga yuborish

```bash
npx eas-cli@latest submit --platform ios
npx eas-cli@latest submit --platform android
```

- iOS → TestFlight → o'zingiz sinaysiz → App Store Connect → "Submit for Review".
- Android → Play Console → Internal testing → keyin Production.
- Formalar uchun hamma matn tayyor: `mobile/STORE.md` (EN/TR tavsif, kalit so'zlar, privacy javoblari "Data Not Collected", yosh reytingi, review izohi).
- Privacy policy URL: `https://sofo.tv/tr/gizlilik#app`.

**Skrinshotlar** (production saytga qarshi, repo ildizida):

```bash
cd mobile && EXPO_PUBLIC_SOFO_API=https://sofo.tv npx expo export --platform web --output-dir dist && cd ..
node scripts/e2e/serve-spa.mjs mobile/dist 3301 &
pnpm app:store-shots -- --app=http://127.0.0.1:3301 --api=https://sofo.tv --edition=tr
pnpm app:store-shots -- --app=http://127.0.0.1:3301 --api=https://sofo.tv --edition=us
```

Natija: `artifacts/store-shots/{tr,us}/{iphone,ipad,android}/*.png` (iPhone 6.9", iPad 13", Android).

## 5. Sayt havolalari ilovada ochilishi (build'dan keyin)

1. Apple Developer → Membership → **Team ID** (10 belgi).
2. Play Console → ilova → Setup → **App integrity → App signing** → SHA-256 (upload key ham bo'lsa — ikkalasi, vergul bilan).
3. Coolify env (runtime): `APP_APPLE_TEAM_ID=…`, `APP_ANDROID_SHA256=…` → Redeploy.
4. Tekshiring: `https://sofo.tv/.well-known/apple-app-site-association` va `https://sofo.tv/.well-known/assetlinks.json` JSON qaytaradi (oldin 404 edi).
5. Ilovani qayta o'rnating (iOS havola fayllarini o'rnatishda oladi).

## 6. Telefonda sinov ro'yxati

Web va JS bundle darajasida tekshirilgan, lekin haqiqiy telefonda sinalmagan. TestFlight / internal build bilan:

- [ ] Onboarding: mamlakat → audio → servislar → alert ruxsati.
- [ ] Tonight → film → qisqa javob, "Checked …", "Watch on …" servis ilovasini/saytini ochadi.
- [ ] Saqlash → My list → Alerts.
- [ ] Ask (TR va US), Browse dub filtri, Türkçe dublaj hub.
- [ ] Offline: samolyot rejimi → oldin ochilgan ekranlar nusxa bilan, "You're offline" yozuvi.
- [ ] Share rasm → share sheet (Instagram Stories, WhatsApp).
- [ ] Bildirishnoma: 1–2 kun kuting (OS fon tekshiruvini ~12 soatda ishga tushiradi; birinchi tekshiruv faqat baseline). Bosish → film ekrani.
- [ ] Widget (iOS: uzun bosish → "+" → Sofo; Android: Widgets → Sofo): qatorlar ko'rinadi, bosish → film, bir kundan keyin yangilangan.
- [ ] `https://sofo.tv/tr/film/…` havolasi (Notes/Telegram'dan) ilovada ochiladi (5-banddan keyin).
- [ ] iPad: markazlashgan ustun, 4 ustunli grid.

Xato topsangiz: ekran rasmi + qadamlar → Claude'ga.

## 7. Keyingi versiyalar

- Kod o'zgarsa: `npx eas-cli@latest build --platform all --profile production` (build raqami avtomatik oshadi) → submit.
- Faqat JS o'zgarishlari uchun keyinchalik EAS Update qo'shish mumkin (hozir sozlanmagan).
