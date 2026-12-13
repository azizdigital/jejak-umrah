# Jejak Umrah

Aplikasi telefon (PWA) peneman perjalanan umrah rombongan. Satu app melayan **banyak rombongan serentak**, termasuk dari agensi berlainan. Setiap rombongan ada **kod sendiri**: jemaah masukkan kod, dan app tunjuk jadual, hotel, logo dan warna agensi rombongan itu sahaja. Data rombongan diterbitkan **disulitkan** (AES-256-GCM, kunci daripada kod), jadi laman awam tidak mengandungi jadual, nama hotel atau nama agensi dalam teks biasa.

**Buka:** https://azizdigital.github.io/jejak-umrah/

Kandungan:
- jadual harian (sebarang bilangan hari, Makkah atau Madinah dahulu, penerbangan transit), dengan waktu Saudi & Malaysia
- info tempat ziarah, dengan peta, Google Maps dan 360°
- senarai semak persiapan, barang & hari bertolak
- Mod Anak (pasport cop, misi, kuiz, lencana)
- hubungan kecemasan, kad hotel bahasa Arab, titik berkumpul, belanja
- **Tracker Tilawah** (Mushaf Madinah 604 muka surat: bacaan ikut muka surat/juz/surah, ahli keluarga, sasaran khatam)
- jurnal, syukur, tasbih, rumusan, kad kongsi, kiraan detik, peta laluan
- waktu solat dan cuaca

Ciri tertentu boleh dihidup/matikan **setiap rombongan** oleh admin (Ciri app): Tilawah, peta laluan, kiraan detik, pengajaran hari ini, jurnal & rumusan, tasbih, kad kongsi, QR kongsi app, animasi & bunyi.

Selepas dibuka sekali, app boleh digunakan tanpa internet. Data peribadi (nama, senarai, cop, jurnal, belanja, Tilawah) kekal dalam telefon sahaja. Untuk rukun, doa dan fiqh umrah, rujuk [Teman Umrah](https://azizdigital.github.io/teman-umrah/).

## Urus rombongan

Guna **Jejak Umrah Admin** (app Windows, repo/zip berasingan). Ia menyunting `admin-data/groups/<rombongan>/` dalam folder repo ini, kemudian Build & Publish. `admin-data/` **tidak pernah** dimuat naik ke GitHub.

## Bina semula (tanpa Admin)

```
npm install
npm run check          # semak semua rombongan
npm run build          # docs/ — setiap rombongan aktif → docs/g/<id>.json (tersulit)
npm run build:single   # dist/Jejak_Umrah.html satu fail (masih perlu kod)
npm test               # ujian binaan & penyulitan (Node)
npm run test:browser   # ujian pelayar (Python + Playwright)
```

Kod sumber app dalam `src/` (susunan fail JS: `tools/build/order.json`), foto dan fon dalam `media/`. Butiran format dan binaan: `SPEC.md` dan `tools/build/README.md`.

Ujian pelayar: `node tests/build_fixtures.js` bina `tests/out/site` (rombongan sebenar + rombongan sintetik 9 hari `ujian-9`, kod `TEST-0903`), kemudian `tests/smoke.py`, `swipe.py`, `gate.py`, `offline.py`, `tilawah.py`, `features.py`. `tests/migrate_v1.py` menguji telefon yang masih guna v1.x (laman tanpa kod) dinaik taraf tanpa kehilangan data; tetapkan `JU_OLD_DOCS` ke folder `docs/` v1.1.

Kredit foto (Wikimedia Commons), data Al-Quran (quran-meta, KFGQPC) dan lesen fon (OFL) ada dalam app: Tetapan → Kredit.
