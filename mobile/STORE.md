# Sofo app — store listing (App Store + Google Play)

Ready-to-paste text and answers for the store forms. Founder steps: docs/HANDOFF.md §11, order: docs/LAUNCH.md.

## Identity

| Field | Value |
| --- | --- |
| App name | Sofo — where to watch |
| Bundle id / package | `tv.sofo.app` |
| Category | Entertainment (secondary: Reference) |
| Price | Free, no in-app purchases, no ads |
| Privacy policy URL | `https://sofo.tv/tr/gizlilik#app` (draft until legal review — HANDOFF §4) |
| Support URL / email | `https://sofo.tv/tr/hakkinda#contact` · `hello@sofo.tv` |
| Version | `1.0.0` (`app.json`); build numbers are set by EAS (`eas.json`, `appVersionSource: remote`, `autoIncrement`) |

## Subtitle (App Store, ≤ 30) / short description (Play, ≤ 80)

- EN subtitle: `Legal streaming, your language`
- TR subtitle: `Türkçe dublaj nerede izlenir`
- EN short: `Where a film or series streams legally — and whether it has your audio language.`
- TR short: `Film ve diziler hangi platformda, Türkçe dublaj veya altyazı ile var mı?`

## Description (EN)

Sofo tells you where a film or series streams legally — and whether it plays in your language.

• One short answer per title: which service has it, how (subscription, free, rent or buy) and the cheapest way.
• Audio and subtitles the service confirms: Türkçe dublaj in Türkiye, Spanish audio in the US. If a service doesn't list a language, we say "not confirmed" — we never guess.
• Every fact carries the date we checked it.
• Tonight on your services, just dubbed, new this week and leaving soon.
• Ask in plain words: "Arcane türkçe dublaj var mı?" or "Spanish audio comedies on Netflix".
• Save titles and get alerts when they arrive, get a dub, or are about to leave.
• Share a story card of any title.
• Home-screen widget: tonight's picks, with the dub the service confirms.

Legal services only — Sofo never links to pirate sites. No account, no ads, no tracking: your list and settings stay on your phone.

Data: titles and images from TMDB; availability from the services' own catalogues. Sofo is not endorsed by TMDB or by the services it lists.

## Description (TR)

Sofo, bir film ya da dizinin hangi yasal platformda olduğunu ve Türkçe dublaj veya altyazı ile izlenip izlenemeyeceğini söyler.

• Her yapım için tek cümlelik cevap: hangi platform, nasıl (abonelik, ücretsiz, kiralama, satın alma) ve en ucuz yol.
• Platformun onayladığı dublaj ve altyazı. Platform bir dili listelemiyorsa "onaylanmadı" deriz — asla tahmin etmeyiz.
• Her bilginin yanında kontrol tarihi.
• Bu akşam platformlarında, yeni dublajlananlar, bu hafta yeni gelenler ve yakında ayrılanlar.
• Kendi cümlenle sor: "Arcane türkçe dublaj var mı?"
• Yapımları kaydet; geldiğinde, dublaj eklendiğinde ya da ayrılmadan önce haber al.
• Her yapım için hikâye kartı paylaş.
• Ana ekran widget'ı: bu akşamın önerileri, platformun onayladığı dublajla.

Yalnızca yasal platformlar — korsan sitelere bağlantı yok. Hesap yok, reklam yok, takip yok: listen ve ayarların telefonunda kalır.

## Keywords (App Store, ≤ 100 chars)

- EN: `where to watch,streaming,dubbed,spanish audio,netflix,subtitles,series,movies,free movies,tv guide`
- TR: `türkçe dublaj,altyazı,dizi,film,nerede izlenir,netflix,disney,prime video,hbo max,platform`

## Privacy answers

**App Store — App Privacy:** "Data Not Collected".
Why: no account, no analytics or ads SDK, no push token. Saved title ids go with the `list?ids=` request only to answer it and are not stored (`lib/app-api`; site privacy page, section "The sofo app"). Privacy manifest: `app.json` → `ios.privacyManifests` (no tracking, no collected data types; UserDefaults reasons CA92.1 for on-device storage and 1C8F.1 for the widget snapshot shared through the App Group).

**Google Play — Data safety:** "No data collected", "No data shared". Data is encrypted in transit (HTTPS). Users can delete data: "Reset app" in Me (all data is on the device).

**Export compliance:** `ITSAppUsesNonExemptEncryption = false` (HTTPS only), set in `app.json`.

## Age rating

No objectionable content of its own; it shows posters and descriptions of films and series, including titles for adults (age labels come from the services and TMDB). Suggested answers: violence/mature themes "Infrequent/Mild" (posters and descriptions), no gambling, no user-generated content, no chat, unrestricted web access "No" (links open the service's own app or site). Expected rating: 12+ (App Store), Teen (IARC).

## Screenshots

From the web export, against the production site (real data; a demo site shows the "Sample data" note):

```bash
cd mobile && EXPO_PUBLIC_SOFO_API=https://sofo.tv npx expo export --platform web --output-dir dist && cd ..
node scripts/e2e/serve-spa.mjs mobile/dist 3301 &
pnpm app:store-shots -- --app=http://127.0.0.1:3301 --api=https://sofo.tv --edition=tr
pnpm app:store-shots -- --app=http://127.0.0.1:3301 --api=https://sofo.tv --edition=us
```

Writes `artifacts/store-shots/{tr,us}/{iphone,ipad,android}/1-tonight … 5-share.png` (iPhone 6.9" 1290×2796, iPad 13" 2064×2752, Android 1080×1920). Web rendering is close to native but not identical (status bar, fonts' hinting); replace with simulator captures if a reviewer asks.

## Review notes (paste into "Notes for review")

Sofo is a guide: it does not stream or host video. "Watch on …" buttons open the official service (Netflix, Prime Video, Disney+, HBO Max, …). No login is needed. Notifications are local (computed on the device) and only for titles the user saved.
