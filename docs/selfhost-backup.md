# Self-hosted SQLite: backup va tiklash

Bu yo'riqnoma Node/Docker/Coolify rejimi uchun (`SOFO_SQLITE_PATH`). Cloudflare D1 uchun emas.

## Backup olish

Konteyner ichida, ilova bilan bir xil foydalanuvchi va volume bilan:

```sh
pnpm selfhost:backup
```

- `SOFO_SQLITE_PATH` — mavjud SQLite fayli; yo'q bo'lsa yangi bo'sh baza yaratilmaydi.
- `SOFO_BACKUP_DIR` — berilmasa `<baza katalogi>/backups`. **Bo'sh qiymat bermang**: default uchun o'zgaruvchini umuman o'rnatmang.
- `SOFO_BACKUP_KEEP` — default **7**, kamida **1** bo'lgan xavfsiz butun son. `0`, manfiy/kasr, `NaN`, `Infinity` va bo'sh qiymatlar fayllarga tegishdan oldin rad etiladi; exit code `1`.
- Nomi: `sofo-YYYY-MM-DD-HHmmssSSS-<UUID>.db`, vaqt UTC. Bir xil millisekunddagi ishlar ham bir-birini almashtirmaydi.
- `better-sqlite3` online backup API ishlatiladi: sayt ishlayotganida, WAL'dagi committed yozuvlar bilan izchil snapshot olinadi. **Ishlayotgan bazaning faqat `.db` faylini oddiy `cp` qilish backup emas**: so'nggi yozuvlar WAL'da bo'lishi mumkin.
- Nusxa private `.partial` faylda yaratiladi, DELETE journal rejimiga o'tkaziladi, `integrity_check`, `foreign_key_check` va `title` soni tekshiriladi. Shundan keyin bir katalog ichida atomic, overwrite qilmaydigan hard link bilan e'lon qilinadi; so'ng eski nusxalar tozalanadi. Backup katalogi hard link'larni qo'llaydigan lokal filesystem'da bo'lishi kerak.
- Katalogda `.sofo-backup.lock` boshqa yangi backup jarayonlarini rad etadi (exit `1`). Lock ichida PID, host va vaqt bor; vaqt o'tdi deb avtomatik o'chirilmaydi. Eski versiyadagi parallel backup jarayonini ham to'xtating: u yangi lock'ni bilmaydi.
- Faqat dasturga tegishli yangi va eski `sofo-YYYY-MM-DD-HHmm.db` nomlaridagi regular fayllar rotatsiya qilinadi. Live baza, uning hard link'lari va symlink'lar o'chirilmaydi. Shu nom formatida boshqa kerakli fayllarni saqlamang. Eng so'nggi yaratilgan tekshirilgan nusxa soat orqaga surilganda ham saqlanadi; qolganlari nomdagi vaqt bo'yicha saralanadi.
- Xatoda eski nusxalar rotatsiya qilinmaydi (tekshiruv/e'lon qilish tugamaguncha). Oddiy xatolarda private fayl va lock tozalanadi. Rotatsiyaning o'zi xato qilsa buyruq exit `1` qaytaradi, yangi tekshirilgan nusxa qoladi. Log va fayllarni tekshiring.

Coolify Scheduled Task: `pnpm selfhost:backup`, masalan `47 2 * * *` (03:17 refresh'dan oldin; scheduler timezone'ini tekshiring). Xatolar va uzoq vaqt backup olinmagan holat uchun tashqi monitoring sozlang.

### Jarayon uzilib qolsa

SIGKILL, server o'chishi yoki disk xatosi `.sofo-backup.lock` va `.partial` fayllarni qoldirishi mumkin. Avval barcha host/konteynerlarda shu volume'ga backup yozayotgan jarayon yo'qligini tekshiring. **Ishlayotgan backupning lock'ini o'chirmang.** Jarayon yo'qligi tasdiqlangach lock va qolgan private `.partial*` fayllarni operator olib tashlashi, backupni qayta ishga tushirishi mumkin. Tugallanmagan fayllarni tayyor backup deb ishlatmang.

## Nusxani tekshirish (buzmaydi)

```sh
pnpm selfhost:backup:verify /data/backups/<tanlangan-nusxa>.db
```

Read-only ochadi; integrity, foreign key va `title` jadvalini tekshiradi. Muvaffaqiyat `0`; buzilgan/yo'q fayl yoki noto'g'ri argument `1`. Yetishmayotgan faylni yaratmaydi. Bu semantik jihatdan to'g'ri kontent yoki barcha biznes invariantlarini kafolatlamaydi: tiklangan ilova ham tekshirilishi kerak. Eski WAL-mode nusxani tekshirsangiz unga tegishli sidecar'lar talab qilinishi/yasalishi mumkin; yangi nusxalar mustaqil DELETE-mode fayllardir.

## Xavfsiz tiklash — qo'lda, maintenance vaqtida

Avval alohida lokal/test katalogida mashq qiling. Production uchun avtomatik destructive restore buyrug'i ataylab qo'shilmagan.

1. Kerakli vaqt/mazmundagi backupni tanlang, yuqoridagi verify bilan tekshiring. Alohida **yangi yo'lga** nusxalang va shu nusxani ham tekshiring. Arxiv backupning o'zida ilovani ishga tushirmang.
2. **Barcha yozuvchilarni to'xtating**: web/container, cron refresh, ingest runner, alert dispatcher, admin va backup task'lar. Avtomatik restart yoki redeploy qayta ishga tushirmasligini ham ta'minlang. Faqat traffic'ni to'xtatish yetmaydi.
3. Qaytish imkoniyati uchun mavjud baza va yonidagi `-wal`, `-shm`, `-journal` fayllarini birgalikda alohida xavfsiz joyga saqlang. O'chirmang; stopped holatda saqlang. Bu to'plamni keyin boshqa bazaning WAL'i bilan aralashtirmang.
4. Tekshirilgan nusxani live baza bilan **bir filesystem'dagi vaqtinchalik yo'lga** qo'ying; owner va ruxsatlarni ilovaga moslang (backup fayli default `0600`). Barcha ulanishlar yopiq ekanini tekshirgandan keyingina eski live sidecar'larni live yo'ldan ajrating va tayyor nusxani `SOFO_SQLITE_PATH` joyiga atomic rename bilan joylashtiring. Eski WAL yangi backupga qo'llanib ketmasligi kerak.
5. Live yo'lni yana `pnpm selfhost:backup:verify <live-path>` bilan tekshiring. Kutilgan title/qatorlar sonini tekshiring. Ilovani ishga tushiring: startup migratsiyalari versiyaga mos bo'lsin; tekshirmasdan eski dastur versiyasiga downgrade qilmang.
6. `pnpm smoke -- --base=<sayt>` bilan sahifalar, qidiruv, film/serial va SEO'ni tekshiring. Demo tiklashda `--demo` qo'shing. Kerakli foydalanuvchi/obuna ma'lumotlarini ham tekshiring. Hammasi yaxshi bo'lgach cron/task'larni qayta yoqing va **yangi backup oling**.

## Saqlash va chegaralar

Bir diskdagi backup noto'g'ri ingest yoki baza buzilishidan tiklashga yordam beradi, **disk/server yo'qolishidan emas**. Faqat yakuniy `.db` nusxalarni alohida server/storage'ga yuboring; unda mustaqil retention va kirish nazorati bo'lsin. Email/obuna ma'lumotlari ham backupga kiradi: transport/storage shifrlash va cheklangan ruxsat zarur. Off-server nusxadan ham davriy restore drill bajaring.

2026-12-04 lokal mashq: 36 nomli demo baza → backup → yangi faylga restore; **26 jadvaldagi barcha qatorlar bir xil**, qayta migratsiya o'zgarishsiz, tiklangan sayt **49/49 smoke**. Avtomatlashtirilgan testlar WAL yozuvlari, restore'dan keyingi yozish, buzilgan nusxa, FK xatosi, parallel ishlar, retention va CLI exit code'larini qamraydi. Bu production/off-server restore, disk to'lishi/power-loss fault injection yoki hozirgi Docker image tekshiruvi emas.
