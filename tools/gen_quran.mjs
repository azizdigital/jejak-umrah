// Jana src/data_quran.js daripada pakej npm quran-meta (riwayat Hafs, Mushaf Madinah 604 muka surat, data KFGQPC).
// Guna: npm i quran-meta && node tools/gen_quran.mjs   (hanya perlu bila mahu jana semula data)
import { PageList, JuzList, HizbQuarterList, SurahList } from 'quran-meta/hafs';
import { surahNamesEn } from 'quran-meta';
import { writeFileSync } from 'node:fs';
const MS = ["Al-Fatihah","Al-Baqarah","Ali 'Imran","An-Nisa'","Al-Ma'idah","Al-An'am","Al-A'raf","Al-Anfal","At-Taubah","Yunus","Hud","Yusuf","Ar-Ra'd","Ibrahim","Al-Hijr","An-Nahl","Al-Isra'","Al-Kahf","Maryam","Taha","Al-Anbiya'","Al-Hajj","Al-Mu'minun","An-Nur","Al-Furqan","Asy-Syu'ara'","An-Naml","Al-Qasas","Al-'Ankabut","Ar-Rum","Luqman","As-Sajdah","Al-Ahzab","Saba'","Fatir","Yasin","As-Saffat","Sad","Az-Zumar","Ghafir","Fussilat","Asy-Syura","Az-Zukhruf","Ad-Dukhan","Al-Jathiyah","Al-Ahqaf","Muhammad","Al-Fath","Al-Hujurat","Qaf","Az-Zariyat","At-Tur","An-Najm","Al-Qamar","Ar-Rahman","Al-Waqi'ah","Al-Hadid","Al-Mujadalah","Al-Hasyr","Al-Mumtahanah","As-Saff","Al-Jumu'ah","Al-Munafiqun","At-Taghabun","At-Talaq","At-Tahrim","Al-Mulk","Al-Qalam","Al-Haqqah","Al-Ma'arij","Nuh","Al-Jinn","Al-Muzzammil","Al-Muddaththir","Al-Qiyamah","Al-Insan","Al-Mursalat","An-Naba'","An-Nazi'at","'Abasa","At-Takwir","Al-Infitar","Al-Mutaffifin","Al-Insyiqaq","Al-Buruj","At-Tariq","Al-A'la","Al-Ghasyiyah","Al-Fajr","Al-Balad","Asy-Syams","Al-Lail","Ad-Dhuha","Asy-Syarh","At-Tin","Al-'Alaq","Al-Qadr","Al-Bayyinah","Az-Zalzalah","Al-'Adiyat","Al-Qari'ah","At-Takathur","Al-'Asr","Al-Humazah","Al-Fil","Quraisy","Al-Ma'un","Al-Kauthar","Al-Kafirun","An-Nasr","Al-Masad","Al-Ikhlas","Al-Falaq","An-Nas"];
if (MS.length !== 114) throw new Error('MS ' + MS.length);
const pg = PageList.slice(1, 606);            // 605: ayat pertama setiap ms 1..604, + 6237 penutup
const jz = JuzList.slice(1, 32);              // 31
const rb = HizbQuarterList.slice(1, 242);     // 241: 240 rub' al-hizb + penutup (suku juz = 2 rub')
const su = SurahList.slice(1, 115).map((s, i) => [s[0], s[1], s[4], MS[i], surahNamesEn[i + 1][0]]); // [ayat pertama, bil ayat, arab, rumi BM, rumi EN]
const out = `/* ============ DATA AL-QURAN (Mushaf Madinah, riwayat Hafs, 604 muka surat) ============
   Dijana oleh tools/gen_quran.mjs daripada pakej quran-meta (MIT; disemak dengan data KFGQPC & Tanzil). Jangan edit dengan tangan.
   Semua kedudukan disimpan sebagai nombor ayat global 1..6236 (1:1 = 1, 114:6 = 6236). */
const QPAGE = ${JSON.stringify(pg)};
const QJUZ = ${JSON.stringify(jz)};
const QRUB = ${JSON.stringify(rb)};
const QSURAH = ${JSON.stringify(su)};
`;
writeFileSync(new URL('../src/data_quran.js', import.meta.url), out);
console.log('src/data_quran.js', out.length, 'bait');
