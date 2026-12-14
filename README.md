# Jejak Umrah

Aplikasi telefon (PWA) peneman perjalanan umrah rombongan **Muqmeen, 27 Dis 2026 – 7 Jan 2027**. Terus dibuka tanpa kod rombongan.

**Buka:** https://azizdigital.github.io/jejak-umrah/

Kandungan:
- jadual harian 12 hari, dengan waktu Saudi & Malaysia
- info tempat ziarah, dengan peta, Google Maps dan 360°
- senarai semak persiapan, barang & hari bertolak
- Mod Anak (pasport cop, misi, kuiz, lencana)
- hubungan kecemasan, kad hotel bahasa Arab, titik berkumpul, belanja
- **Saya di sini**: hantar lokasi semasa kepada keluarga melalui WhatsApp/SMS
- **Kiriman doa**: saudara-mara hantar hajat doa melalui pautan (`doa.html`), dibaca dalam app di Tanah Suci
- **Tracker Tilawah** (Mushaf Madinah 604 muka surat: bacaan ikut muka surat/juz/surah, ahli keluarga, sasaran khatam)
- jurnal, syukur, tasbih, rumusan, kad kongsi, kiraan detik, peta laluan, QR kongsi app
- waktu solat dan cuaca

Semua ciri sentiasa ON. Selepas dibuka sekali, app boleh digunakan tanpa internet. Data peribadi (nama, senarai, cop, jurnal, belanja, Tilawah) kekal dalam telefon sahaja. Untuk rukun, doa dan fiqh umrah, rujuk [Teman Umrah](https://azizdigital.github.io/teman-umrah/).

> Versi untuk banyak rombongan dengan kod dan app Admin kini dalam repo berasingan: [travelog-umrah](https://github.com/azizdigital/travelog-umrah).

## Naik taraf dari versi lama (v3.0)

Telefon yang pernah guna Jejak Umrah v1.x/v2.x direset **sekali** bila dibuka dengan v3.0. Semua data app dipadam kecuali **peti Kiriman doa** (kunci peti dan doa yang sudah masuk), supaya pautan doa yang sudah dikongsi terus berfungsi.

## Ubah jadual

Sunting `trip/trip.json` (logo agensi & foto tempat tambahan dalam `trip/media/`), kemudian bina semula:

```
npm install
npm run check          # semak trip/trip.json
npm run build          # docs/ (data trip dibenam dalam index.html)
npm run build:single   # dist/Jejak_Umrah.html satu fail
npm run test:browser   # ujian pelayar (Python + Playwright)
```

Kod sumber app dalam `src/` (susunan fail JS: `tools/build/order.json`), foto dan fon dalam `media/`.

**Kiriman doa:** pelayan Google Apps Script atas akaun pemilik (`tools/doa/Code.gs`), URL dalam `src/data_doa_cfg.js`. Jika Code.gs dikemas kini: Deploy › *Manage deployments* › ✏ › Version: *New version* › Deploy (jangan *New deployment*, URL akan bertukar).

Kredit foto (Wikimedia Commons), data Al-Quran (quran-meta, KFGQPC) dan lesen fon (OFL) ada dalam app: Tetapan → Kredit.
