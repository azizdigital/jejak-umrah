/* ============ TRAVELOG UMRAH — DATA TETAP (bukan khusus trip) ============
   Jadual trip (TRIP, DAYS, CONTACTS) TIDAK ada di sini: ia dimuat semasa app berjalan daripada
   trip.enc.json (disulitkan dengan kod rombongan) — lihat trip_load.js.
   Fail ini: zon waktu, bandar, iklim, lapangan terbang, jenis aktiviti, koordinat tempat,
   set misi/kuiz anak generik dan jenama lalai. */

/* ---------- zon waktu (jam dari UTC) — boleh ditambah ---------- */
const TZ = {KSA:3, KL:8, UAE:4, OMN:4, QAT:3, BHR:3, KWT:3, TUR:3, JOR:3, EGY:2, IDN:7, SGP:8, IND:5.5, PAK:5};
const TZNAME = {KSA:'Asia/Riyadh', KL:'Asia/Kuala_Lumpur', UAE:'Asia/Dubai', OMN:'Asia/Muscat', QAT:'Asia/Qatar', BHR:'Asia/Bahrain', KWT:'Asia/Kuwait',
  TUR:'Europe/Istanbul', JOR:'Asia/Amman', EGY:'Africa/Cairo', IDN:'Asia/Jakarta', SGP:'Asia/Singapore', IND:'Asia/Kolkata', PAK:'Asia/Karachi'};
const TZABBR = {KSA:'KSA', KL:'MYT', UAE:'GST', OMN:'GST', QAT:'AST', BHR:'AST', KWT:'AST', TUR:'TRT', JOR:'EET', EGY:'EET', IDN:'WIB', SGP:'SGT', IND:'IST', PAK:'PKT'};
const tzAbbr = z => TZABBR[z] || z || '';

/* ---------- bandar (cuaca & waktu solat) ---------- */
const CITY = {
 kl:     {t:L('Kuala Lumpur','Kuala Lumpur'), lat:3.139, lon:101.687, tz:'KL', m:'jakim'},
 jeddah: {t:L('Jeddah','Jeddah'), lat:21.5433, lon:39.1728, tz:'KSA', m:'uqura'},
 makkah: {t:L('Makkah','Makkah'), lat:21.4225, lon:39.8262, tz:'KSA', m:'uqura'},
 madinah:{t:L('Madinah','Madinah'), lat:24.4672, lon:39.6111, tz:'KSA', m:'uqura'},
 taif:   {t:L('Taif','Taif'), lat:21.2703, lon:40.4158, tz:'KSA', m:'uqura'},
 badar:  {t:L('Badar','Badr'), lat:23.78, lon:38.79, tz:'KSA', m:'uqura'}
};
const CITY_EXTRA = {transit:L('Transit','Transit')};
const cityName = k => (CITY[k] && CITY[k].t) || CITY_EXTRA[k] || L(String(k||'').replace(/^./,c=>c.toUpperCase()));
const CITY_AR = {makkah:'مكة المكرمة', madinah:'المدينة المنورة', taif:'الطائف', jeddah:'جدة', badar:'بدر', kl:'كوالا لمبور'};

/* purata iklim bulanan [tinggi, rendah] °C (anggaran normal iklim) — dipakai bila tiada internet */
const CLIMATE = {
 makkah: {1:[29,18],2:[31,19],3:[35,21],4:[38,24],5:[42,28],6:[44,29],7:[43,29],8:[43,29],9:[43,29],10:[40,25],11:[35,23],12:[31,19]},
 madinah:{1:[24,11],2:[27,13],3:[31,16],4:[35,20],5:[40,25],6:[43,28],7:[43,29],8:[44,29],9:[42,27],10:[37,22],11:[30,16],12:[26,14]},
 taif:   {1:[22,10],2:[25,11],3:[28,14],4:[30,16],5:[33,19],6:[35,21],7:[34,21],8:[34,21],9:[33,19],10:[30,16],11:[26,13],12:[23,11]},
 jeddah: {1:[29,19],2:[29,18],3:[31,20],4:[33,22],5:[35,24],6:[37,25],7:[38,27],8:[38,28],9:[37,26],10:[35,24],11:[32,22],12:[30,20]},
 badar:  {1:[27,15],2:[29,16],3:[32,19],4:[35,22],5:[39,26],6:[41,28],7:[41,29],8:[41,29],9:[40,27],10:[37,24],11:[32,20],12:[28,16]},
 kl:     {1:[32,24],2:[33,24],3:[33,24],4:[33,25],5:[33,25],6:[33,25],7:[32,24],8:[32,24],9:[32,24],10:[32,24],11:[32,24],12:[31,24]}
};

/* ---------- lapangan terbang: nama, zon & nod pada peta laluan ----------
   node: kl/jed/mak/taif/mad/badr (peta Saudi) · tanpa node = transit (dilukis sebagai hab) */
const AIRPORT = {
 KUL:{t:L('Kuala Lumpur (KLIA)','Kuala Lumpur (KLIA)'), c:L('KLIA','KLIA'), tz:'KL', node:'kl', geo:[2.745,101.71]},
 PEN:{t:L('Pulau Pinang','Penang'), c:L('Lapangan Terbang Pulau Pinang','Penang Airport'), tz:'KL', node:'kl', geo:[5.297,100.277]},
 BKI:{t:L('Kota Kinabalu','Kota Kinabalu'), c:L('Lapangan Terbang Kota Kinabalu','Kota Kinabalu Airport'), tz:'KL', node:'kl', geo:[5.937,116.051]},
 KCH:{t:L('Kuching','Kuching'), c:L('Lapangan Terbang Kuching','Kuching Airport'), tz:'KL', node:'kl', geo:[1.485,110.347]},
 JHB:{t:L('Johor Bahru (Senai)','Johor Bahru (Senai)'), c:L('Lapangan Terbang Senai','Senai Airport'), tz:'KL', node:'kl', geo:[1.641,103.67]},
 KBR:{t:L('Kota Bharu','Kota Bharu'), c:L('Lapangan Terbang Kota Bharu','Kota Bharu Airport'), tz:'KL', node:'kl', geo:[6.167,102.293]},
 JED:{t:L('Jeddah (KAIA)','Jeddah (KAIA)'), c:L('Lapangan Terbang Jeddah','Jeddah Airport'), tz:'KSA', node:'jed', geo:[21.68,39.157]},
 MED:{t:L('Madinah (MED)','Madinah (MED)'), c:L('Lapangan Terbang Madinah','Madinah Airport'), tz:'KSA', node:'mad', geo:[24.553,39.705]},
 TIF:{t:L('Taif (TIF)','Taif (TIF)'), c:L('Lapangan Terbang Taif','Taif Airport'), tz:'KSA', node:'taif', geo:[21.483,40.544]},
 RUH:{t:L('Riyadh (RUH)','Riyadh (RUH)'), tz:'KSA', geo:[24.957,46.698]},
 DXB:{t:L('Dubai (DXB)','Dubai (DXB)'), tz:'UAE', geo:[25.253,55.364]},
 AUH:{t:L('Abu Dhabi (AUH)','Abu Dhabi (AUH)'), tz:'UAE', geo:[24.433,54.651]},
 DOH:{t:L('Doha (DOH)','Doha (DOH)'), tz:'QAT', geo:[25.273,51.608]},
 MCT:{t:L('Muscat (MCT)','Muscat (MCT)'), tz:'OMN', geo:[23.593,58.284]},
 BAH:{t:L('Bahrain (BAH)','Bahrain (BAH)'), tz:'BHR', geo:[26.271,50.634]},
 KWI:{t:L('Kuwait (KWI)','Kuwait (KWI)'), tz:'KWT', geo:[29.241,47.969]},
 IST:{t:L('Istanbul (IST)','Istanbul (IST)'), tz:'TUR', geo:[41.262,28.742]},
 AMM:{t:L('Amman (AMM)','Amman (AMM)'), tz:'JOR', geo:[31.722,35.993]},
 CAI:{t:L('Kaherah (CAI)','Cairo (CAI)'), tz:'EGY', geo:[30.122,31.406]},
 CGK:{t:L('Jakarta (CGK)','Jakarta (CGK)'), tz:'IDN', geo:[-6.126,106.656]},
 SIN:{t:L('Singapura (SIN)','Singapore (SIN)'), tz:'SGP', geo:[1.364,103.991]},
 DEL:{t:L('New Delhi (DEL)','New Delhi (DEL)'), tz:'IND', geo:[28.556,77.1]},
 BOM:{t:L('Mumbai (BOM)','Mumbai (BOM)'), tz:'IND', geo:[19.089,72.868]},
 CMB:{t:L('Colombo (CMB)','Colombo (CMB)'), tz:'IND', geo:[7.18,79.884]},
 KHI:{t:L('Karachi (KHI)','Karachi (KHI)'), tz:'PAK', geo:[24.906,67.161]}
};
const airportT = code => (AIRPORT[code] && AIRPORT[code].t) || L(code||'—');
const airportTz = code => (AIRPORT[code] && AIRPORT[code].tz) || 'KSA';

/* jenis aktiviti → ikon (SVG dalam app) */
const ACT_KIND = {gather:'users', flight:'plane', land:'land', bus:'bus', hotel:'bed', ibadah:'moon', umrah:'kaabah', miqat:'flag', ziarah:'pin', hike:'mountain', free:'sun', makan:'food', rehat:'bed', other:'pin'};

/* koordinat tempat (lon, lat) dari peta Teman Umrah — untuk peta, jarak & Street View */
const PLACE_LL = {"kaabah":[39.826,21.4225],"masjid-jin":[39.8282,21.4318],"hira":[39.8592,21.4575],"thur":[39.8497,21.377],"jamrah":[39.872,21.422],"mina":[39.889,21.4148],"muzdalifah":[39.936,21.383],"jabal-rahmah":[39.9842,21.3549],"arafah":[39.9842,21.3549],"jiranah":[39.9553,21.5622],"hudaibiah":[39.615,21.443],"muzium-makkah":[39.745,21.455],"kiswah":[39.745,21.455],"raudhah":[39.6112,24.4672],"makam":[39.6112,24.4672],"baqi":[39.6165,24.4665],"ghamamah":[39.6085,24.4652],"m-abubakar":[39.6085,24.4652],"m-ali":[39.6085,24.4652],"saqifah":[39.6096,24.4694],"quba":[39.6173,24.4393],"qiblatain":[39.5791,24.4842],"jabal-fath":[39.5962,24.478],"khandak":[39.5962,24.478],"uhud":[39.6127,24.503],"badar":[38.78,23.78],"qarnul-manazil":[40.427,21.632],"taif-intro":[40.415,21.27]};

/* ---------- jenama lalai (diganti oleh blok agency dalam trip) ---------- */
const APP_NAME = 'Jejak Umrah';
const DEF_AGENCY = {name:'', short:'', logo:'', color:'#1F4D3A', hotline:'', whatsapp:'', email:'', web:''};

/* ---------- misi & kuiz anak generik (bila hari tiada kandungan anak & kidsDefault) ----------
   Dipilih ikut jenis hari: travel (penerbangan/transit), makkah, madinah, taif, badar; berputar jika banyak hari. */
const KID_GENERIC = {
 travel:[
  {mission:[L('Cari nombor pintu (gate) penerbangan kita di skrin lapangan terbang','Find our flight\'s gate number on the airport screen'),L('Hafal talbiah: "Labbaikallahumma labbaik"','Memorise the talbiyah: "Labbaikallahumma labbaik"'),L('Kira berapa jam perjalanan hari ini','Work out how many hours we travel today')],
   quiz:[{q:L('Apakah yang dibaca berulang-ulang selepas berniat ihram?','What is recited again and again after making ihram?'),o:[L('Talbiah','Talbiyah'),L('Azan','Adhan'),L('Surah al-Fatihah sahaja','Only al-Fatihah')],a:0},
         {q:L('Waktu Saudi lebih lewat berapa jam daripada Malaysia?','How many hours is Saudi time behind Malaysia?'),o:[L('3 jam','3 hours'),L('5 jam','5 hours'),L('8 jam','8 hours')],a:1},
         {q:L('Miqat ialah...','The miqat is...'),o:[L('Sempadan untuk berniat ihram','The boundary for entering ihram'),L('Nama sebuah hotel','The name of a hotel'),L('Sejenis makanan','A kind of food')],a:0}]},
  {mission:[L('Tulis 3 perkara paling bermakna sepanjang perjalanan','Write the 3 most meaningful moments of the trip'),L('Kira berapa cop pasport yang kamu kumpul','Count how many passport stamps you collected'),L('Pastikan beg kamu sendiri lengkap','Make sure your own bag is complete')],
   quiz:[{q:L('Umrah yang diterima Allah dipanggil umrah...','An umrah accepted by Allah is called...'),o:[L('Mabrur','Mabrur'),L('Wada\'','Wada\''),L('Qudum','Qudum')],a:0},
         {q:L('Di kota manakah Nabi ﷺ dilahirkan?','In which city was the Prophet ﷺ born?'),o:[L('Makkah','Makkah'),L('Madinah','Madinah'),L('Taif','Taif')],a:0},
         {q:L('Kota manakah digelar "Kota Nabi"?','Which city is called "the City of the Prophet"?'),o:[L('Madinah','Madinah'),L('Jeddah','Jeddah'),L('Riyadh','Riyadh')],a:0}]}],
 makkah:[
  {mission:[L('Minum air zamzam sambil berdoa','Drink zamzam while making a prayer'),L('Cari Menara Jam dan kira berapa sisi jamnya','Find the Clock Tower and count its clock faces'),L('Cop pasport di sekurang-kurangnya 1 tempat hari ini','Stamp your passport at at least 1 place today')],
   quiz:[{q:L('Kain hitam yang menutupi Kaabah dipanggil...','The black cloth covering the Kaabah is called...'),o:[L('Kiswah','Kiswah'),L('Ihram','Ihram'),L('Sejadah','Prayer mat')],a:0},
         {q:L('Berapa pusingan tawaf mengelilingi Kaabah?','How many circuits are there in tawaf?'),o:[L('3','3'),L('7','7'),L('10','10')],a:1},
         {q:L('Saie dilakukan antara bukit...','Sa\'i is done between the hills of...'),o:[L('Safa & Marwah','Safa & Marwah'),L('Uhud & Thur','Uhud & Thawr'),L('Nur & Rahmah','Nur & Rahmah')],a:0}]},
  {mission:[L('Cari papan tanda Hijr Ismail dari jauh','Spot Hijr Ismail from a distance'),L('Ucap salam kepada 3 jemaah dari negara lain','Say salam to 3 pilgrims from other countries'),L('Tulis doa yang kamu baca di depan Kaabah','Write down the prayer you made before the Kaabah')],
   quiz:[{q:L('Siapakah yang membina Kaabah bersama anaknya?','Who built the Kaabah with his son?'),o:[L('Nabi Ibrahim AS','Prophet Ibrahim AS'),L('Nabi Musa AS','Prophet Musa AS'),L('Nabi Nuh AS','Prophet Nuh AS')],a:0},
         {q:L('Air zamzam mula memancar untuk bayi...','The zamzam water first gushed for the baby...'),o:[L('Ismail','Ismail'),L('Yusuf','Yusuf'),L('Isa','Isa')],a:0},
         {q:L('Batu hitam di penjuru Kaabah dipanggil...','The black stone in the corner of the Kaabah is called...'),o:[L('Hajarul Aswad','Hajar al-Aswad'),L('Maqam Ibrahim','Maqam Ibrahim'),L('Rukun Yamani','Rukn al-Yamani')],a:0}]},
  {mission:[L('Solat sunat 2 rakaat di Masjidil Haram','Pray 2 voluntary rak\'ahs at the Haram'),L('Kutip sampah yang kamu nampak di hotel atau jalan','Pick up litter you see at the hotel or on the street'),L('Bantu ibu bapa bawa barang','Help your parents carry things')],
   quiz:[{q:L('Wahyu pertama turun di gua...','The first revelation came in the cave of...'),o:[L('Hira\'','Hira\''),L('Thur','Thawr'),L('Uhud','Uhud')],a:0},
         {q:L('Apakah perkataan pertama wahyu yang diturunkan?','What was the first word revealed?'),o:[L('Iqra\' (Bacalah)','Iqra\' (Read)'),L('Solat','Pray'),L('Sabar','Be patient')],a:0},
         {q:L('Solat di Masjidil Haram lebih baik daripada berapa solat di masjid lain?','A prayer at the Haram is better than how many prayers elsewhere?'),o:[L('100','100'),L('1,000','1,000'),L('100,000','100,000')],a:2}]}],
 madinah:[
  {mission:[L('Cari Kubah Hijau dan ambil gambar dari dataran','Find the Green Dome and photograph it from the plaza'),L('Cari payung gergasi di dataran Masjid Nabawi','Find the giant umbrellas on the Prophet\'s Mosque plaza'),L('Ucap salam kepada Nabi ﷺ dengan sopan','Say salam to the Prophet ﷺ politely')],
   quiz:[{q:L('Raudhah ialah kawasan antara rumah Nabi dan...','The Rawdah lies between the Prophet\'s house and his...'),o:[L('Mimbar','Pulpit'),L('Pintu masuk','Entrance'),L('Telaga','Well')],a:0},
         {q:L('Nama lama Madinah ialah...','Madinah\'s old name was...'),o:[L('Yathrib','Yathrib'),L('Bakkah','Bakkah'),L('Taif','Taif')],a:0},
         {q:L('Siapakah dikebumikan bersama Nabi di bawah Kubah Hijau?','Who is buried with the Prophet under the Green Dome?'),o:[L('Abu Bakar & Umar','Abu Bakr & Umar'),L('Ali & Uthman','Ali & Uthman'),L('Hamzah & Bilal','Hamzah & Bilal')],a:0}]},
  {mission:[L("Solat 2 rakaat di Masjid Quba' (jika ke sana)","Pray 2 rak'ahs at Quba' Mosque (if you go)"),L('Rasa 3 jenis kurma dan pilih yang paling sedap','Taste 3 kinds of dates and choose a favourite'),L('Baca 10 ayat pertama Surah al-Kahfi','Read the first 10 verses of Surah al-Kahf')],
   quiz:[{q:L('Masjid pertama dalam Islam ialah...','The first mosque in Islam is...'),o:[L("Masjid Quba'","Quba' Mosque"),L('Masjid Nabawi','The Prophet\'s Mosque'),L('Masjid Qiblatain','Qiblatayn Mosque')],a:0},
         {q:L('Di Masjid Qiblatain, kiblat ditukar dari Baitul Maqdis ke...','At Qiblatayn the qiblah changed from Jerusalem to...'),o:[L('Kaabah','the Kaabah'),L('Madinah','Madinah'),L('Taif','Taif')],a:0},
         {q:L('Siapa yang mencadangkan parit dalam Perang Khandak?','Who suggested the trench in the Battle of the Trench?'),o:[L('Salman al-Farisi','Salman al-Farisi'),L('Khalid al-Walid','Khalid ibn al-Walid'),L('Bilal','Bilal')],a:0}]},
  {mission:[L('Tulis satu perkara yang paling kamu suka di Madinah','Write down your favourite thing in Madinah'),L('Senyum dan beri salam kepada petugas masjid','Smile and greet the mosque staff'),L('Bantu ibu bapa semak senarai ole-ole','Help your parents check the souvenir list')],
   quiz:[{q:L('Bukit tempat Perang Uhud dipanggil...','The mountain of the Battle of Uhud is called...'),o:[L('Jabal Uhud','Mount Uhud'),L('Jabal Nur','Jabal an-Nur'),L('Jabal Rahmah','Jabal ar-Rahmah')],a:0},
         {q:L("Tanah perkuburan di sebelah Masjid Nabawi dipanggil...","The cemetery beside the Prophet's Mosque is called..."),o:[L("Baqi'","Al-Baqi'"),L("Ma'la","Al-Ma'la"),L('Uhud','Uhud')],a:0},
         {q:L('Nabi ﷺ berhijrah dari Makkah ke...','The Prophet ﷺ migrated from Makkah to...'),o:[L('Madinah','Madinah'),L('Taif','Taif'),L('Jeddah','Jeddah')],a:0}]}],
 taif:[
  {mission:[L('Hidu minyak mawar Taif','Smell Taif rose oil'),L('Rasa satu buah atau madu tempatan','Taste a local fruit or honey'),L('Kira selekoh tajam jalan gunung (sebanyak boleh!)','Count the hairpin bends on the mountain road')],
   quiz:[{q:L('Taif terkenal dengan bunga apa?','Taif is famous for which flower?'),o:[L('Mawar','Roses'),L('Orkid','Orchids'),L('Teratai','Lotus')],a:0},
         {q:L('Apakah yang Addas berikan kepada Nabi?','What did Addas give the Prophet?'),o:[L('Anggur','Grapes'),L('Kurma','Dates'),L('Susu','Milk')],a:0},
         {q:L('Bagaimana Nabi membalas penduduk Taif yang menyakiti baginda?','How did the Prophet respond to the people of Taif who hurt him?'),o:[L('Mendoakan kebaikan untuk mereka','Prayed for good for them'),L('Membalas dendam','Took revenge'),L('Tidak pernah kembali','Never went back')],a:0}]}],
 badar:[
  {mission:[L('Cari tugu nama 14 syuhada Badar','Find the memorial with the 14 Badr martyrs\' names'),L('Doakan syuhada Badar','Pray for the martyrs of Badr'),L('Ceritakan kisah Badar kepada keluarga','Tell the family the story of Badr')],
   quiz:[{q:L('Berapa orang tentera Islam dalam Perang Badar?','How many Muslims fought at Badr?'),o:[L('±313','~313'),L('±3,000','~3,000'),L('±10,000','~10,000')],a:0},
         {q:L('Siapa yang Allah turunkan untuk membantu di Badar?','Whom did Allah send to help at Badr?'),o:[L('Malaikat','Angels'),L('Jin','Jinn'),L('Burung','Birds')],a:0},
         {q:L('Perang Badar berlaku pada bulan...','The Battle of Badr took place in...'),o:[L('Ramadan','Ramadan'),L('Syawal','Shawwal'),L('Muharram','Muharram')],a:0}]}]
};
