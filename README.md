# Jejak Umrah

Aplikasi telefon (PWA) peneman perjalanan umrah rombongan Muqmeen, 27 Dis 2026 – 7 Jan 2027 (12 hari 10 malam).

**Buka:** https://azizdigital.github.io/jejak-umrah/

Kandungan:
- jadual 12 hari dan penerbangan (waktu Saudi & Malaysia)
- info tempat ziarah, dengan peta, Google Maps dan 360°
- senarai semak persiapan
- mod anak (pasport cop, misi, kuiz)
- hubungan kecemasan, kad hotel bahasa Arab, titik berkumpul
- waktu solat dan cuaca
- **Tilawah** (v1.1): tracker bacaan Al-Quran ikut muka surat, juz atau surah & ayat (Mushaf Madinah 604 ms), sasaran & pelan pulih, progres keluarga melalui WhatsApp/QR, mod anak Juz 'Amma, kad khatam

Selepas dibuka sekali, app boleh digunakan tanpa internet. Untuk rukun, doa dan fiqh umrah, rujuk [Teman Umrah](https://azizdigital.github.io/teman-umrah/).

## Bina semula

```
python3 build_pwa.py            # hasilkan docs/ (GitHub Pages)
python3 build_pwa.py --single   # dist/Jejak_Umrah.html satu fail
```

Kod sumber dalam `src/`, foto dan fon dalam `media/`.

Ujian (perlu `pip install playwright pillow` dan `python3 -m playwright install chromium`):

```
python3 tests/smoke.py      # buka semua skrin BM & EN, cari ralat
python3 tests/tilawah.py    # ujian fungsi Tilawah
python3 tests/swipe.py
python3 tests/offline.py
```

Data mushaf `src/data_quran.js` dijana oleh `tools/gen_quran.mjs` (pakej npm `quran-meta`, MIT). Pustaka QR dalam `src/vendor_qr.js` (qrcode-generator MIT, jsQR Apache-2.0). Kredit foto (Wikimedia Commons) dan lesen fon (OFL) ada dalam app: Tetapan → Kredit.
