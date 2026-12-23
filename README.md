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

## Simpanan dokumen (v3.2)
Lagi › Simpanan dokumen. IC, pasport, surat beranak, surat pengangkatan dan lain-lain disimpan **dalam telefon sahaja** (IndexedDB), disulitkan AES-GCM dengan kunci yang dibalut oleh PIN 6 digit (PBKDF2 310k). Tiada dokumen dalam repo atau pelayan.
- Kongsi ke pasangan / sandaran: fail `.jejak` bersulit kata laluan (≥ 8 aksara) melalui WhatsApp/AirDrop.
- PDF cetak A4 (IC saiz sebenar 85.6 mm), mod tunjuk pegawai, amaran tarikh luput + `.ics`.
- OCR: Tesseract.js 5.1.1 (Apache-2.0) dalam `vendor/ocr/` → `docs/ocr/5.1.1/`, dimuat turun sekali oleh telefon bila mula digunakan, kemudian offline. Pasport: baca MRZ (digit semakan) → no. pasport, nama, tarikh lahir, tarikh luput, no. IC. Teks disimpan tersulit; carian & salin nombor.
- Lupa PIN = dokumen tidak boleh dibuka (simpan sandaran `.jejak`).

## Sync peranti (v3.2)
Lagi › Sync peranti. Manual melalui AirDrop / WhatsApp / Files — tiada pelayan. Satu fail `.jejak` (bersulit kata laluan keluarga ≥ 8 aksara, boleh diingat di peranti) membawa semua data app + Simpanan dokumen.
- Gabung ikut item: setiap laluan data (`check.x`, item belanja, `budget.ov.x` …) ada masa ubah (`jejakUmrah.sync`); yang terbaru menang, padam diselaraskan dengan tanda padam.
- Perubahan automatik semasa app dibuka tidak diberi masa; data sebelum v3.2 ditanda masa 1 supaya menang ke atas peranti baru.
- Tidak disync: bahasa, tema, "siapa saya" (`me`), cuaca, baris gilir doa. Peti Kiriman doa: jika berbeza, peti yang dibuat dahulu digunakan (peti lain disimpan dalam `doaOld`).

## Imbas dokumen — isi auto (v3.3)
Simpanan dokumen › Imbas dokumen / Pilih banyak gambar. Setiap gambar: potong tepi kad auto (latar rata), OCR, kenal jenis (IC depan/belakang, pasport/visa MRZ, surat beranak, pengangkatan, nikah, vaksin, insurans, tiket), keluarkan butiran (nama, no. IC, alamat, tarikh/negeri lahir dari no. IC, jantina, ibu bapa, no. daftar, tarikh luput…), gambar wajah (IC & pasport), padan pemilik (no. IC → nama → profil kosong ikut jantina/umur). Senarai semakan sebelum simpan. Profil keluarga diisi jika kosong; jika bercanggah, ditanya. Borang sunting ada "Isi auto dari gambar". Cip MyKad/pasport tidak boleh dibaca oleh app web di iPhone.

## Sync online keluarga (v3.9)

- Untuk **satu keluarga sahaja** (pemilik Apps Script Kiriman doa). Ketua keluarga: Lagi › Sync peranti › **Hidupkan sync online** (sekali).
  Pelayan menuntut peti itu; keluarga lain ditolak dan tidak nampak butang. Buka semula: Apps Script › Project Settings › Script properties › padam `SYNC_BOX`.
- Kunci keluarga diterbitkan dari rahsia Kiriman doa (sudah dikongsi melalui Sync peranti) atau `S.cloud.k` — telefon isteri & anak bersambung sendiri.
- Sync auto: bila app dibuka / kembali ke depan, ~6 s selepas perubahan, setiap 90 s, bila internet kembali. Butang **Sync sekarang**.
- Data disulitkan (AES-GCM, gzip) di telefon. Pelayan simpan teks tersulit dalam helaian `sync`. Simpanan dokumen **tidak** disync online.
- Pasang: tampal `tools/doa/Code.gs` (v2) ke projek Apps Script yang sama › Deploy › Manage deployments › Edit › Version: New version › Deploy (URL kekal).

## Audit v3.10 (24 Dis 2026)

- Keluarga disync sebagai satu unit; log tilawah digabung ikut item; data dari versi lama dinormalkan (`syNormalize`).
- Padam semua / import ganti mengosongkan rekod masa sync (`syResetMeta`) — tiada tanda padam yang merebak ke keluarga.
- Skrin keluarga baru diberi masa -1 (`syLowStamp`) — kalah kepada data keluarga sebenar; "siapa saya" dikekalkan ikut nama (`S.meName`).
- Peti Kiriman doa: tarikh cipta `doa.c` (tetap); `doa.at` kini tempatan; peti lain disimpan dalam `doaOld` dan terus diambil kiriman barunya.
- Paparan ahli guna `masked()` — `save()` ditangguh semasa S.* ditapis.
- Kemas kini app: muat semula automatik hanya bila app terbiar (bukan semasa menaip / dokumen dibuka / sync).
- Keluarga dari telefon berbeza digabung **ikut nama** (`syFamUnion`): susunan bersama (senarai yang meletakkan ketua di atas diutamakan), rekod ikut indeks (belanja, amanah, salam, tugasan, N/A, ketua, dokumen) dipetakan semula, progres tilawah orang sama disatukan.
- Ketua keluarga ikut nama (`S.headName`); asal: lelaki dewasa pertama, kemudian dewasa pertama — bukan orang pertama dalam senarai.
