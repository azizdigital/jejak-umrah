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

Selepas dibuka sekali, app boleh digunakan tanpa internet. Untuk rukun, doa dan fiqh umrah, rujuk [Teman Umrah](https://azizdigital.github.io/teman-umrah/).

## Bina semula

```
python3 build_pwa.py            # hasilkan docs/ (GitHub Pages)
python3 build_pwa.py --single   # dist/Jejak_Umrah.html satu fail
```

Kod sumber dalam `src/`, foto dan fon dalam `media/`. Kredit foto (Wikimedia Commons) dan lesen fon (OFL) ada dalam app: Tetapan → Kredit.
