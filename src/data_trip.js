/* ============ JEJAK UMRAH — DATA PERJALANAN ============
   Sumber: tentatif MUQMEEN Travel & Tours (Umrah 12 Hari 10 Malam, 27 Dis 2026 – 7 Jan 2027).
   Masa aktiviti (t) dalam zon tz: 'KSA' (UTC+3) atau 'KL' (UTC+8). ap:true = masa anggaran (boleh diedit dalam app).
   d = tarikh aktiviti jika berbeza daripada tarikh hari (cth selepas tengah malam).
   Tiada data peribadi di sini — nama keluarga & nombor telefon diisi dalam app (disimpan dalam telefon sahaja).
*/
const TZ = {KSA:3, KL:8};
const TZNAME = {KSA:'Asia/Riyadh', KL:'Asia/Kuala_Lumpur'};

const CITY = {
 kl:     {t:L('Kuala Lumpur','Kuala Lumpur'), lat:3.139, lon:101.687, tz:'KL', m:'jakim'},
 makkah: {t:L('Makkah','Makkah'), lat:21.4225, lon:39.8262, tz:'KSA', m:'uqura'},
 madinah:{t:L('Madinah','Madinah'), lat:24.4672, lon:39.6111, tz:'KSA', m:'uqura'},
 taif:   {t:L('Taif','Taif'), lat:21.2703, lon:40.4158, tz:'KSA', m:'uqura'}
};
/* purata iklim (anggaran dari data cuaca bulanan) — dipakai bila tiada internet */
const CLIMATE = {
 makkah: {12:[31,19], 1:[29,18]},
 madinah:{12:[26,14], 1:[24,11]},
 taif:   {12:[23,11], 1:[22,10]},
 kl:     {12:[31,24], 1:[32,24]}
};

const TRIP = {
 title:L('Umrah 12 Hari 10 Malam','Umrah · 12 Days 10 Nights'),
 agency:'MUQMEEN Travel & Tours Sdn Bhd',
 guide:'Ustaz Ahmed Zamri',
 start:'2026-12-27', end:'2027-01-07',
 flights:[
  {id:'out', no:'SV 835', air:'Saudia', from:'KUL', to:'JED', fromT:L('Kuala Lumpur (KLIA)','Kuala Lumpur (KLIA)'), toT:L('Jeddah (KAIA)','Jeddah (KAIA)'), date:'2026-12-27', dep:'17:35', depTz:'KL', arr:'21:45', arrTz:'KSA', cls:'G', pnr:'HK48'},
  {id:'ret', no:'SV 834', air:'Saudia', from:'MED', to:'KUL', fromT:L('Madinah (MED)','Madinah (MED)'), toT:L('Kuala Lumpur (KLIA)','Kuala Lumpur (KLIA)'), date:'2027-01-07', dep:'02:25', depTz:'KSA', arr:'15:55', arrTz:'KL', cls:'G', pnr:'HK48'}
 ],
 hotels:[
  {id:'mk', city:'makkah', name:'Retaj Al Bayt Suites', ar:'أجنحة رتاج البيت', nights:5, in:'2026-12-27', out:'2027-01-01',
   area:L('Ajyad — King Abdul Aziz Complex, berhampiran Menara Jam','Ajyad — King Abdul Aziz Complex, by the Clock Tower'),
   dist:L('±400 m ke Masjidil Haram; dekat pintu masuk Menara Jam, bertentangan Pintu King Abdul Aziz','~400 m to Masjid al-Haram; by the Clock Tower entrance, opposite King Abdul Aziz Gate'),
   taxiAr:'من فضلك خذني إلى: أجنحة رتاج البيت — مجمع الملك عبدالعزيز، أجياد، بجوار برج الساعة، مكة المكرمة',
   q:'Retaj Al Bayt Suites Makkah', ll:[39.8255,21.4189]},
  {id:'md', city:'madinah', name:'Sanabel Al Madinah', ar:'فندق سنابل المدينة', nights:5, in:'2027-01-01', out:'2027-01-06',
   area:L('Pusat bandar Madinah (sahkan alamat dengan agensi)','Central Madinah (confirm address with the agency)'),
   dist:L('±10 minit berjalan kaki ke Masjid Nabawi (anggaran — sahkan)','~10 min walk to the Prophet\'s Mosque (estimate — confirm)'),
   taxiAr:'من فضلك خذني إلى: فندق سنابل المدينة — المدينة المنورة',
   q:'Sanabel Al Madina hotel Madinah', ll:null, semak:true}
 ]
};

/* ---------- 12 hari ---------- */
const DAYS = [
 {n:1, date:'2026-12-27', city:'makkah', pray:'kl', route:L('KLIA → Jeddah → Makkah','KLIA → Jeddah → Makkah'),
  t:L('Berlepas ke Tanah Suci','Departing for the Holy Land'),
  note:L("Tentatif tidak menyebut ihram. Penerbangan dari KL melintasi miqat di udara — dengar taklimat: biasanya lelaki memakai ihram di KLIA atau dalam pesawat, dan semua berniat sebelum pesawat melintasi miqat.","The tentative does not mention ihram. Flights from KL cross the miqat in the air — follow the briefing: men usually wear ihram at KLIA or on board, and everyone makes intention before the miqat."),
  acts:[
   {id:'d1a', t:'13:35', tz:'KL', k:'gather', title:L('Berkumpul di KLIA','Meet at KLIA'), note:L('4 jam sebelum penerbangan — bagasi, tiket & taklimat. Sahkan terminal & kaunter dengan agensi.','4 hours before the flight — bags, tickets & briefing. Confirm terminal & counter with the agency.')},
   {id:'d1b', t:'17:35', tz:'KL', k:'flight', fl:'out', title:L('Penerbangan SV 835 berlepas','Flight SV 835 departs'), note:L('KUL → JED · ±9 jam 10 minit','KUL → JED · ~9 h 10 min')},
   {id:'d1c', t:'21:45', tz:'KSA', k:'land', title:L('Tiba di Jeddah','Arrive in Jeddah'), note:L('Imigresen, ambil bagasi, berkumpul dengan kumpulan.','Immigration, baggage, regroup.')},
   {id:'d1d', t:'23:30', tz:'KSA', ap:1, k:'bus', title:L('Bas ke Makkah','Coach to Makkah'), note:L('±1–1.5 jam. Teruskan talbiah.','~1–1.5 h. Keep reciting the talbiyah.')},
   {id:'d1e', d:'2026-12-28', t:'01:00', tz:'KSA', ap:1, k:'hotel', title:L('Daftar masuk Retaj Al Bayt','Check in at Retaj Al Bayt'), note:L('Simpan beg, rehat sebentar, berkumpul di lobi.','Drop bags, rest briefly, meet in the lobby.')},
   {id:'d1f', d:'2026-12-28', t:'02:00', tz:'KSA', ap:1, k:'umrah', title:L('Umrah Pertama','First Umrah'), note:L('Tawaf, saie & tahallul bersama ustaz.','Tawaf, sa\'i & tahallul with the ustaz.'), places:['haram','kaabah','safa-marwah','zamzam']}
  ],
  todo:{b:[L('Pasport, visa, tiket & salinan itinerari dalam beg galas','Passport, visa, ticket & itinerary in your carry-on'),L('Lelaki: kain ihram dalam beg kabin (atau sudah dipakai)','Men: ihram cloths in cabin bag (or already worn)'),L('Makan sebelum ke airport; caj telefon & powerbank (powerbank dalam beg kabin)','Eat before the airport; charge phone & powerbank (powerbank in cabin bag)')],
        d:[L('Berniat ihram sebelum melintasi miqat (ikut pengumuman)','Make ihram intention before crossing the miqat (follow the announcement)'),L('Perbanyak talbiah; elak pantang larang ihram','Recite the talbiyah often; avoid ihram prohibitions'),L('Tukar jam telefon ke waktu Saudi selepas mendarat (auto)','Phone switches to Saudi time after landing (auto)')],
        a:[L('Ambil gambar nombor bilik & kad hotel','Photograph your room number & hotel card'),L('Tetapkan titik berkumpul keluarga sebelum masuk Masjidil Haram','Agree a family meeting point before entering the Haram'),L('Jangan terpisah daripada kumpulan semasa umrah','Stay with the group during the umrah')]},
  kid:{mission:[L('Cari pesawat Saudia yang kita naiki dan ambil gambar ekornya','Find our Saudia plane and photograph its tail'),L('Hafal talbiah: "Labbaikallahumma labbaik"','Memorise the talbiyah: "Labbaikallahumma labbaik"'),L('Kira berapa jam perjalanan dari KL ke Jeddah','Work out how many hours the flight takes')],
       quiz:[{q:L('Apakah yang dibaca berulang-ulang selepas berniat ihram?','What is recited again and again after making ihram?'),o:[L('Talbiah','Talbiyah'),L('Azan','Adhan'),L('Surah al-Fatihah sahaja','Only al-Fatihah')],a:0},
             {q:L('Lapangan terbang manakah kita mendarat di Arab Saudi?','Which airport do we land at in Saudi Arabia?'),o:[L('Riyadh','Riyadh'),L('Jeddah','Jeddah'),L('Madinah','Madinah')],a:1},
             {q:L('Waktu Saudi lebih lewat berapa jam daripada Malaysia?','How many hours is Saudi time behind Malaysia?'),o:[L('3 jam','3 hours'),L('5 jam','5 hours'),L('8 jam','8 hours')],a:1}]}},

 {n:2, date:'2026-12-28', city:'makkah', pray:'makkah', route:L('Makkah','Makkah'),
  t:L('Ziarah Dalaman Makkah','Inner Makkah Ziyarah'),
  acts:[
   {id:'d2a', t:'04:45', tz:'KSA', ap:1, k:'ibadah', title:L('Ke Masjidil Haram — Subuh & iktikaf','To the Haram — Fajr & i\'tikaf'), note:L('Solat Dhuha & tasbih berjemaah selepas Syuruk.','Dhuha prayer & tasbih together after sunrise.'), places:['haram','kaabah']},
   {id:'d2b', t:'16:00', tz:'KSA', ap:1, k:'ziarah', title:L('Ziarah sekitar Masjidil Haram','Ziyarah around the Haram'), note:L('Sesi petang bersama ustaz.','Afternoon session with the ustaz.'), places:['rumah-lahir','mala','syajarah','masjid-jin','rayah','abi-qubais']},
   {id:'d2c', t:'20:30', tz:'KSA', ap:1, opt:1, k:'umrah', title:L("Umrah — miqat di Tan'im","Umrah — miqat at Tan'im"), note:L('Pilihan.','Optional.'), places:['tanim','kaabah']}
  ],
  todo:{b:[L('Bangun ±4:15 pagi; bawa beg kasut & botol air','Wake ~4:15 am; take a shoe bag & water bottle'),L('Topi/payung untuk ziarah petang','Hat/umbrella for the afternoon tour')],
        d:[L('Ma\'la & Masjid Jin berdekatan — ikut kumpulan, jangan merayau sendiri','Ma\'la & Masjid al-Jinn are close together — stay with the group'),L('Doa ziarah kubur di Ma\'la','Grave-visit prayer at al-Ma\'la')],
        a:[L("Jika ke Tan'im: pakai ihram dari hotel, niat di Tan'im","If going to Tan'im: wear ihram from the hotel, intend at Tan'im"),L('Tidur awal — esok ziarah luar bermula pagi','Sleep early — tomorrow\'s tour starts in the morning')]},
  kid:{mission:[L('Cari papan tanda "Maktabah Makkah al-Mukarramah" — tempat Nabi lahir','Find the "Makkah Library" sign — where the Prophet was born'),L('Minum air zamzam sambil berdoa','Drink zamzam while making a prayer'),L('Cop pasport di 3 tempat hari ini','Stamp your passport at 3 places today')],
       quiz:[{q:L('Siapakah isteri Nabi yang dikebumikan di Ma\'la?','Which wife of the Prophet is buried at al-Ma\'la?'),o:[L('Aisyah RA','Aishah RA'),L('Khadijah RA','Khadijah RA'),L('Hafsah RA','Hafsah RA')],a:1},
             {q:L('Apa yang datang kepada Nabi di tempat Masjid Syajarah?','What came to the Prophet at the site of Masjid ash-Shajarah?'),o:[L('Seekor unta','A camel'),L('Sebatang pokok','A tree'),L('Seekor burung','A bird')],a:1},
             {q:L('Tempat kelahiran Nabi kini menjadi...','The Prophet\'s birthplace is now a...'),o:[L('Perpustakaan','Library'),L('Hotel','Hotel'),L('Pasar','Market')],a:0}]}},

 {n:3, date:'2026-12-29', city:'makkah', pray:'makkah', route:L("Makkah → Ja'ranah","Makkah → Ji'ranah"),
  t:L("Ziarah Ja'ranah & Umrah Kedua","Ji'ranah Ziyarah & Second Umrah"),
  acts:[
   {id:'d3a', t:'08:00', tz:'KSA', ap:1, k:'ziarah', title:L('Ziarah Kota Makkah (1)','Makkah city tour (1)'), note:L('Selepas sarapan, bas dari hotel.','After breakfast, coach from the hotel.'), places:['thur','jabal-rahmah','arafah','mina','muzdalifah','jamrah']},
   {id:'d3b', t:'10:30', tz:'KSA', ap:1, k:'ziarah', title:L('Muzium Wahyu','Revelation Exhibition'), places:['wahyu']},
   {id:'d3c', t:'11:30', tz:'KSA', ap:1, k:'miqat', title:L("Masjid Ja'ranah — niat ihram","Ji'ranah Mosque — ihram intention"), places:['jiranah']},
   {id:'d3d', t:'14:00', tz:'KSA', ap:1, k:'umrah', title:L('Umrah Kedua bersama ustaz','Second Umrah with the ustaz'), places:['haram','kaabah','safa-marwah']},
   {id:'d3e', t:null, tz:'KSA', opt:1, k:'hike', title:L("Mendaki Gua Hira'","Climb to the Cave of Hira'"), note:L('Pilihan — masa diumumkan ustaz.','Optional — time announced by the ustaz.'), places:['hira']}
  ],
  todo:{b:[L("Lelaki: pakai ihram dari hotel atau bawa — niat di Ja'ranah","Men: wear ihram from the hotel or bring it — intend at Ji'ranah"),L('Kasut selesa, topi, air & makanan ringan','Comfortable shoes, hat, water & snacks')],
        d:[L('Jabal Rahmah: jangan menconteng atau mengambil batu','Jabal ar-Rahmah: do not write on or take stones'),L('Muzium Wahyu: pilih sesi bahasa Inggeris jika tiada BM','Revelation Exhibition: pick English if no Malay session')],
        a:[L('Tahallul selepas saie','Tahallul after sa\'i'),L("Gua Hira' (pilihan): lebih 1,000 anak tangga — bawa lampu suluh & air",'Hira\' (optional): over 1,000 steps — bring a torch & water')]},
  kid:{mission:[L('Ambil gambar Jabal Rahmah dari bas','Photograph Jabal ar-Rahmah from the coach'),L("Masuk replika Gua Hira' di Muzium Wahyu",'Enter the Hira\' replica at the Revelation Exhibition'),L('Kira khemah putih di Mina (anggaran!)','Estimate how many white tents are in Mina')],
       quiz:[{q:L('Apakah perkataan pertama wahyu yang diturunkan?','What was the first word revealed?'),o:[L('Iqra\' (Bacalah)','Iqra\' (Read)'),L('Solat','Pray'),L('Sabar','Be patient')],a:0},
             {q:L('Di gunung manakah Nabi dan Abu Bakar bersembunyi ketika Hijrah?','On which mountain did the Prophet and Abu Bakr hide during the Hijrah?'),o:[L('Jabal Nur','Jabal an-Nur'),L('Jabal Thur','Jabal Thawr'),L('Jabal Uhud','Mount Uhud')],a:1},
             {q:L("Nabi berihram dari Ja'ranah selepas perang apa?","After which battle did the Prophet enter ihram at Ji'ranah?"),o:[L('Badar','Badr'),L('Hunain','Hunayn'),L('Khandak','the Trench')],a:1}]}},

 {n:4, date:'2026-12-30', city:'makkah', pray:'makkah', route:L('Makkah → Hudaibiyah','Makkah → Hudaybiyah'),
  t:L('Ziarah Hudaibiyah & Umrah Ketiga','Hudaybiyah Ziyarah & Third Umrah'),
  acts:[
   {id:'d4a', t:'08:00', tz:'KSA', ap:1, k:'ziarah', title:L('Ziarah Kota Makkah (2) — muzium','Makkah city tour (2) — museums'), places:['amoudi','muzium-makkah']},
   {id:'d4b', t:'11:00', tz:'KSA', ap:1, k:'miqat', title:L('Masjid Hudaibiyah — miqat & niat','Hudaybiyah Mosque — miqat & intention'), places:['hudaibiah']},
   {id:'d4c', t:'14:00', tz:'KSA', ap:1, k:'umrah', title:L('Umrah Ketiga bersama ustaz','Third Umrah with the ustaz'), places:['haram','kaabah','safa-marwah']},
   {id:'d4d', t:'19:30', tz:'KSA', ap:1, opt:1, k:'ziarah', title:L('Majlis Tahlil di Jabal Khandamah','Tahlil gathering at Jabal Khandamah'), note:L('Pilihan.','Optional.'), places:['khandamah']},
   {id:'d4e', t:'21:30', tz:'KSA', ap:1, opt:1, k:'umrah', title:L("Umrah — miqat di Tan'im","Umrah — miqat at Tan'im"), note:L('Pilihan.','Optional.'), places:['tanim']}
  ],
  todo:{b:[L('Bawa ihram — niat di Hudaibiyah','Bring ihram — intend at Hudaybiyah'),L('Duit kecil untuk tiket muzium (beberapa riyal)','Small change for museum tickets (a few riyal)')],
        d:[L('Muzium: jangan sentuh barang pameran','Museums: don\'t touch the exhibits')],
        a:[L('Khandamah (pilihan): bawa baju sejuk nipis','Khandamah (optional): bring a light jacket'),L('Rehat cukup — esok perjalanan ke Taif','Rest well — Taif tomorrow')]},
  kid:{mission:[L('Cari pintu Kaabah lama di muzium','Find the old Kaabah door at the museum'),L('Cari gambar lama Kaabah di Muzium Al-Amoudi','Find an old photo of the Kaabah at Al-Amoudi'),L('Lihat Menara Jam dari atas bukit (jika ke Khandamah)','See the Clock Tower from the hill (if going to Khandamah)')],
       quiz:[{q:L('Kain hitam yang menutupi Kaabah dipanggil...','The black cloth covering the Kaabah is called...'),o:[L('Kiswah','Kiswah'),L('Ihram','Ihram'),L('Sejadah','Prayer mat')],a:0},
             {q:L('Apakah yang berlaku di Hudaibiyah?','What happened at Hudaybiyah?'),o:[L('Perjanjian damai','A peace treaty'),L('Perang besar','A great battle'),L('Nabi dilahirkan','The Prophet was born')],a:0},
             {q:L('Berapa kalikah kiswah Kaabah ditukar?','How often is the Kaabah\'s kiswah replaced?'),o:[L('Setiap tahun','Every year'),L('Setiap 10 tahun','Every 10 years'),L('Tidak pernah','Never')],a:0}]}},

 {n:5, date:'2026-12-31', city:'makkah', pray:'makkah', wx:'taif', route:L('Makkah → Taif → Makkah','Makkah → Taif → Makkah'),
  t:L('Ziarah Taif & Umrah Keempat','Taif Ziyarah & Fourth Umrah'),
  acts:[
   {id:'d5a', t:'07:30', tz:'KSA', ap:1, k:'bus', title:L('Bertolak ke Taif','Depart for Taif'), note:L('±1.5–2 jam melalui jalan gunung al-Hada.','~1.5–2 h via the al-Hada mountain road.')},
   {id:'d5b', t:'09:30', tz:'KSA', ap:1, k:'ziarah', title:L('Lawatan Taif','Taif tour'), note:L('Tempat sebenar ikut program agensi.','Exact stops follow the agency program.'), places:['taif-intro','addas','ibn-abbas','pasar-hada','kereta-kabel','ros-taif']},
   {id:'d5c', t:'15:00', tz:'KSA', ap:1, k:'miqat', title:L('Miqat di Qarnul Manazil','Miqat at Qarn al-Manazil'), note:L('Tentatif tandakan "pilihan".','Marked "optional" in the tentative.'), places:['qarnul-manazil']},
   {id:'d5d', t:'18:30', tz:'KSA', ap:1, k:'umrah', title:L('Umrah Keempat bersama ustaz','Fourth Umrah with the ustaz'), places:['haram','kaabah','safa-marwah']}
  ],
  todo:{b:[L('Baju sejuk — Taif lebih sejuk (tanah tinggi)','A jacket — Taif is cooler (highlands)'),L('Ubat loya perjalanan — jalan gunung berliku','Travel-sickness pills — winding road'),L('Bawa ihram — niat di Qarnul Manazil','Bring ihram — intend at Qarn al-Manazil'),L('Duit untuk buah, madu atau minyak mawar','Cash for fruit, honey or rose oil')],
        d:[L('Kereta kabel: ikut had berat & arahan petugas','Cable car: follow staff instructions')],
        a:[L('Umrah malam — tidur sebentar dalam bas jika boleh','Night umrah — nap on the coach if you can')]},
  kid:{mission:[L('Hidu minyak mawar Taif','Smell Taif rose oil'),L('Rasa satu buah atau madu tempatan','Taste a local fruit or honey'),L('Kira selekoh tajam jalan al-Hada (sebanyak boleh!)','Count the hairpin bends on the al-Hada road')],
       quiz:[{q:L('Apakah yang Addas berikan kepada Nabi?','What did Addas give the Prophet?'),o:[L('Anggur','Grapes'),L('Kurma','Dates'),L('Susu','Milk')],a:0},
             {q:L('Taif terkenal dengan bunga apa?','Taif is famous for which flower?'),o:[L('Mawar','Roses'),L('Orkid','Orchids'),L('Teratai','Lotus')],a:0},
             {q:L('Bagaimana Nabi membalas penduduk Taif yang menyakiti baginda?','How did the Prophet respond to the people of Taif who hurt him?'),o:[L('Mendoakan kebaikan untuk mereka','Prayed for good for them'),L('Membalas dendam','Took revenge'),L('Tidak pernah kembali','Never went back')],a:0}]}},

 {n:6, date:'2027-01-01', city:'madinah', pray:'makkah', route:L('Makkah → Madinah','Makkah → Madinah'),
  t:L('Tawaf Wada\' & ke Madinah','Farewell Tawaf & on to Madinah'),
  note:L('Hari Jumaat — tanya ustaz sama ada bas bertolak selepas solat Jumaat.','It is Friday — ask the ustaz whether the coach leaves after Jumu\'ah.'),
  acts:[
   {id:'d6a', t:'04:45', tz:'KSA', ap:1, k:'ibadah', title:L('Ibadah & iktikaf di Masjidil Haram','Worship & i\'tikaf at the Haram'), note:L('Dhuha, tasbih & qiyamullail berjemaah; taklimat ke Madinah.','Dhuha, tasbih & group night prayer; Madinah briefing.'), places:['haram','kaabah']},
   {id:'d6b', t:'12:30', tz:'KSA', ap:1, k:'ibadah', title:L('Solat Jumaat','Jumu\'ah prayer'), note:L('Ikut arahan ustaz.','Follow the ustaz.'), places:['haram']},
   {id:'d6c', t:'14:00', tz:'KSA', ap:1, k:'umrah', title:L("Tawaf Wada'","Farewell Tawaf"), note:L('Urusan terakhir di Makkah.','Your last act in Makkah.'), places:['kaabah']},
   {id:'d6d', t:'15:30', tz:'KSA', ap:1, k:'bus', title:L('Bas persiaran ke Madinah','Coach to Madinah'), note:L('±450 km, ±5–6 jam.','~450 km, ~5–6 h.')},
   {id:'d6e', t:'21:30', tz:'KSA', ap:1, k:'hotel', title:L('Daftar masuk Sanabel Al Madinah','Check in at Sanabel Al Madinah'), note:L('Rehat.','Rest.')}
  ],
  todo:{b:[L('Bagasi keluar bilik ikut masa agensi','Bags out of the room at the agency\'s time'),L("Tawaf Wada' sebagai urusan terakhir — jangan berlama di Makkah selepasnya","Make the farewell tawaf your last act — don't linger after"),L('Makanan ringan & air untuk bas','Snacks & water for the coach')],
        d:[L('Solat jamak/qasar dalam perjalanan — ikut ustaz','Combine/shorten prayers on the road — follow the ustaz'),L('Berehat & berzikir dalam bas','Rest & make dhikr on the coach')],
        a:[L('Doa masuk Madinah','Prayer on entering Madinah'),L('Tidur awal — esok Raudhah ikut slot','Sleep early — Rawdah tomorrow by slot')]},
  kid:{mission:[L('Ucap selamat tinggal kepada Kaabah dan doakan dapat kembali','Say goodbye to the Kaabah and pray to return'),L('Cari papan tanda "Madinah" di lebuh raya','Spot the "Madinah" road sign'),L('Tulis satu perkara yang paling kamu suka di Makkah','Write down your favourite thing in Makkah')],
       quiz:[{q:L('Tawaf terakhir sebelum meninggalkan Makkah dipanggil...','The last tawaf before leaving Makkah is called...'),o:[L("Tawaf Wada'","Tawaf al-Wada'"),L('Tawaf Qudum','Tawaf al-Qudum'),L('Tawaf Ifadah','Tawaf al-Ifadah')],a:0},
             {q:L('Berapa jauh Makkah ke Madinah?','How far is Makkah from Madinah?'),o:[L('±45 km','~45 km'),L('±450 km','~450 km'),L('±4,500 km','~4,500 km')],a:1},
             {q:L('Nama lama Madinah ialah...','Madinah\'s old name was...'),o:[L('Yathrib','Yathrib'),L('Bakkah','Bakkah'),L('Taif','Taif')],a:0}]}},

 {n:7, date:'2027-01-02', city:'madinah', pray:'madinah', route:L('Madinah','Madinah'),
  t:L('Raudhah & Ziarah Dalaman Madinah','Rawdah & Inner Madinah Ziyarah'),
  acts:[
   {id:'d7a', t:null, tz:'KSA', k:'ibadah', title:L('Ziarah & solat di Raudhah','Visit & pray in the Rawdah'), note:L('Ikut slot yang ditetapkan muassasah/Nusuk — masukkan masa slot di sini.','By the slot set by the muassasah/Nusuk — enter your slot time here.'), places:['nabawi','raudhah']},
   {id:'d7b', t:'16:00', tz:'KSA', ap:1, k:'ziarah', title:L('Ziarah sekitar Masjid Nabawi','Ziyarah around the Prophet\'s Mosque'), note:L('Selepas solat Asar. Bermula di Bab al-Salam.','After Asr. Starts at Bab as-Salam.'), places:['makam','baqi','ghamamah','m-abubakar','m-ali','saqifah']}
  ],
  todo:{b:[L('Semak slot Raudhah (Nusuk) — lelaki & wanita slot berasingan','Check the Rawdah slot (Nusuk) — men & women have separate slots'),L('Pakaian kemas & bersih; wuduk dari hotel','Neat clothes; wudu from the hotel')],
        d:[L('Raudhah: tenang, jangan bertolak-tolak; masa terhad','Rawdah: be calm, no pushing; time is limited'),L('Salam kepada Rasulullah ﷺ dengan suara perlahan','Send salam to the Prophet ﷺ softly')],
        a:[L("Baqi': lelaki biasanya boleh masuk pada waktu tertentu; wanita melihat dari luar","Al-Baqi': men may enter at set times; women view from outside")]},
  kid:{mission:[L('Cari Kubah Hijau dan ambil gambar dari dataran','Find the Green Dome and photograph it from the plaza'),L('Cari payung gergasi di dataran Masjid Nabawi — tengok ia terbuka/tutup','Find the giant umbrellas on the plaza — watch them open/close'),L('Ucap salam kepada Nabi dengan sopan','Say salam to the Prophet politely')],
       quiz:[{q:L('Raudhah ialah kawasan antara rumah Nabi dan...','The Rawdah lies between the Prophet\'s house and his...'),o:[L('Mimbar','Pulpit'),L('Pintu masuk','Entrance'),L('Telaga','Well')],a:0},
             {q:L('Siapakah dikebumikan bersama Nabi di bawah Kubah Hijau?','Who is buried with the Prophet under the Green Dome?'),o:[L('Abu Bakar & Umar','Abu Bakr & Umar'),L('Ali & Uthman','Ali & Uthman'),L('Hamzah & Bilal','Hamzah & Bilal')],a:0},
             {q:L("'Ghamamah' bermaksud...","'Ghamamah' means..."),o:[L('Awan','Cloud'),L('Hujan','Rain'),L('Bintang','Star')],a:0}]}},

 {n:8, date:'2027-01-03', city:'madinah', pray:'madinah', route:L('Madinah','Madinah'),
  t:L('Ziarah Luar Madinah','Outer Madinah Ziyarah'),
  acts:[
   {id:'d8a', t:'08:00', tz:'KSA', ap:1, k:'ziarah', title:L('Ziarah sekitar Kota Madinah','Madinah city tour'), note:L('Berwuduk dari hotel untuk solat di Quba\'.','Take wudu at the hotel for the prayer at Quba\'.'), places:['quba','azaq','kurma','qiblatain','khandak','jabal-fath','uhud']}
  ],
  todo:{b:[L("Berwuduk di hotel — solat 2 rakaat di Quba' (pahala seperti umrah)","Make wudu at the hotel — pray 2 rak'ahs at Quba' (reward like an umrah)"),L('Air, topi & duit untuk kurma','Water, hat & cash for dates')],
        d:[L('Uhud: doa & salam kepada syuhada Uhud','Uhud: pray for and greet the martyrs of Uhud'),L('Ladang kurma: rasa dahulu sebelum beli','Date farm: taste before you buy')],
        a:[L('Simpan kurma dalam beg berasingan (had berat bagasi)','Pack dates separately (baggage limits)')]},
  kid:{mission:[L("Solat 2 rakaat di Masjid Quba'","Pray 2 rak'ahs at Quba' Mosque"),L('Rasa 3 jenis kurma dan pilih yang paling sedap','Taste 3 kinds of dates and choose a favourite'),L('Cari Bukit Rumat (bukit pemanah) di Uhud','Find Mount Rumat (the archers\' hill) at Uhud')],
       quiz:[{q:L('Masjid pertama dalam Islam ialah...','The first mosque in Islam is...'),o:[L("Masjid Quba'","Quba' Mosque"),L('Masjid Nabawi','The Prophet\'s Mosque'),L('Masjid Qiblatain','Qiblatayn Mosque')],a:0},
             {q:L('Di Masjid Qiblatain, kiblat ditukar dari Baitul Maqdis ke...','At Qiblatayn the qiblah changed from Jerusalem to...'),o:[L('Kaabah','the Kaabah'),L('Madinah','Madinah'),L('Taif','Taif')],a:0},
             {q:L('Siapa yang mencadangkan parit dalam Perang Khandak?','Who suggested the trench in the Battle of the Trench?'),o:[L('Salman al-Farisi','Salman al-Farisi'),L('Khalid al-Walid','Khalid ibn al-Walid'),L('Bilal','Bilal')],a:0}]}},

 {n:9, date:'2027-01-04', city:'madinah', pray:'madinah', route:L('Madinah · Badar (pilihan)','Madinah · Badr (optional)'),
  t:L('Bebas & Ziarah Badar (pilihan)','Free day & Badr (optional)'),
  note:L('Tentatif menyebut "solat Jumaat" pada hari ini, tetapi 4 Jan 2027 ialah hari Isnin — kemungkinan tersalin. Sahkan dengan agensi.','The tentative mentions "Jumu\'ah" today, but 4 Jan 2027 is a Monday — likely a copy error. Confirm with the agency.'),
  acts:[
   {id:'d9a', t:'04:45', tz:'KSA', ap:1, k:'ibadah', title:L('Ibadah di Masjid Nabawi','Worship at the Prophet\'s Mosque'), note:L('Dhuha, tasbih & tadarus Surah al-Kahfi.','Dhuha, tasbih & group reading of Surah al-Kahf.'), places:['nabawi']},
   {id:'d9b', t:'08:00', tz:'KSA', ap:1, opt:1, k:'ziarah', title:L('Ziarah Badar & Jabal Malaikat','Badr & Jabal al-Mala\'ikah'), note:L('Pilihan · ±2–2.5 jam sehala.','Optional · ~2–2.5 h each way.'), places:['badar','malaikat']},
   {id:'d9c', t:null, tz:'KSA', k:'free', title:L('Aktiviti bebas','Free time'), note:L('Belanja, rehat atau ibadah.','Shopping, rest or worship.')}
  ],
  todo:{b:[L('Badar: perjalanan jauh — bekal makanan & air','Badr: long trip — pack food & water')],
        d:[L('Doa untuk syuhada Badar','Pray for the martyrs of Badr')],
        a:[L('Mula senaraikan ole-ole yang belum dibeli','List the souvenirs still to buy')]},
  kid:{mission:[L('Cari tugu nama 14 syuhada Badar','Find the memorial with the 14 Badr martyrs\' names'),L('Baca 10 ayat pertama Surah al-Kahfi','Read the first 10 verses of Surah al-Kahf'),L('Bantu ibu bapa semak senarai ole-ole','Help your parents check the souvenir list')],
       quiz:[{q:L('Berapa orang tentera Islam dalam Perang Badar?','How many Muslims fought at Badr?'),o:[L('±313','~313'),L('±3,000','~3,000'),L('±10,000','~10,000')],a:0},
             {q:L('Siapa yang Allah turunkan untuk membantu di Badar?','Whom did Allah send to help at Badr?'),o:[L('Malaikat','Angels'),L('Jin','Jinn'),L('Burung','Birds')],a:0},
             {q:L('Perang Badar berlaku pada bulan...','The Battle of Badr took place in...'),o:[L('Ramadan','Ramadan'),L('Syawal','Shawwal'),L('Muharram','Muharram')],a:0}]}},

 {n:10, date:'2027-01-05', city:'madinah', pray:'madinah', route:L('Madinah · Quba\' (pilihan)','Madinah · Quba\' (optional)'),
  t:L("Ziarah Quba' Kedua (pilihan)","Second Quba' Visit (optional)"),
  acts:[
   {id:'d10a', t:'04:45', tz:'KSA', ap:1, k:'ibadah', title:L('Ibadah & iktikaf di Masjid Nabawi','Worship & i\'tikaf at the Prophet\'s Mosque'), note:L('Dhuha & tasbih.','Dhuha & tasbih.'), places:['nabawi']},
   {id:'d10b', t:'08:00', tz:'KSA', ap:1, opt:1, k:'ziarah', title:L("Ziarah Quba' & sekitar",'Quba\' & nearby'), note:L('Pilihan. Termasuk Masjid Bani Hursaf.','Optional. Includes Bani Hursaf Mosque.'), places:['quba','ghars','salman']}
  ],
  todo:{b:[L("Berwuduk dari hotel untuk solat di Quba'","Make wudu at the hotel for Quba'")],
        d:[L('Kebun kurma: beli kurma tambahan jika perlu','Date groves: buy extra dates if needed')],
        a:[L('Timbang beg — semak had bagasi Saudia','Weigh bags — check Saudia baggage limits')]},
  kid:{mission:[L("Solat di Quba' sekali lagi","Pray at Quba' again"),L('Cari pokok kurma tertua yang kamu nampak','Find the oldest-looking date palm'),L('Ceritakan kisah Salman al-Farisi kepada keluarga','Tell the family the story of Salman al-Farisi')],
       quiz:[{q:L('Berapa pokok kurma ditanam untuk membebaskan Salman?','How many palms were planted to free Salman?'),o:[L('30','30'),L('300','300'),L('3,000','3,000')],a:1},
             {q:L('Salman al-Farisi berasal dari...','Salman al-Farisi came from...'),o:[L('Parsi','Persia'),L('Mesir','Egypt'),L('Yaman','Yemen')],a:0},
             {q:L('Nabi berpesan agar jenazah baginda dimandikan dengan air telaga...','The Prophet asked to be washed with water from the well of...'),o:[L('Ghars','Ghars'),L('Zamzam','Zamzam'),L('Uthman','Uthman')],a:0}]}},

 {n:11, date:'2027-01-06', city:'madinah', pray:'madinah', route:L('Madinah → Lapangan Terbang','Madinah → Airport'),
  t:L("Ziarah Wada' & ke Lapangan Terbang","Farewell Visit & to the Airport"),
  acts:[
   {id:'d11a', t:'04:45', tz:'KSA', ap:1, k:'ibadah', title:L('Ibadah & iktikaf di Masjid Nabawi','Worship & i\'tikaf at the Prophet\'s Mosque'), note:L('Dhuha & tasbih.','Dhuha & tasbih.'), places:['nabawi']},
   {id:'d11b', t:'10:00', tz:'KSA', ap:1, k:'ibadah', title:L("Ziarah Wada'","Farewell visit"), note:L('Salam terakhir kepada Rasulullah ﷺ.','Final salam to the Prophet ﷺ.'), places:['makam']},
   {id:'d11c', t:'12:00', tz:'KSA', ap:1, k:'hotel', title:L('Daftar keluar hotel','Hotel check-out')},
   {id:'d11d', t:'16:00', tz:'KSA', ap:1, k:'ziarah', title:L('Jabal Magnet','Magnetic Hill'), places:['magnet']},
   {id:'d11e', t:'21:30', tz:'KSA', ap:1, k:'bus', title:L('Bertolak ke Lapangan Terbang Madinah','Depart for Madinah Airport'), note:L('Sampai ±3 jam sebelum penerbangan.','Arrive ~3 h before the flight.')}
  ],
  todo:{b:[L('Kemas beg malam sebelumnya','Pack the night before'),L('Zamzam: ikut peraturan syarikat penerbangan/agensi','Zamzam: follow airline/agency rules'),L('Semak pasport & dokumen dalam beg galas','Check passport & documents in your carry-on')],
        d:[L("Ziarah Wada' — tenang, beri salam & doa","Farewell visit — calm, salam & prayers"),L('Makan malam sebelum ke airport','Have dinner before the airport')],
        a:[L('Caj telefon untuk perjalanan pulang','Charge your phone for the trip home')]},
  kid:{mission:[L('Ucap salam terakhir di Masjid Nabawi','Say a final salam at the Prophet\'s Mosque'),L('Rasa sendiri kereta bergerak di Jabal Magnet','Feel the vehicle roll at the Magnetic Hill'),L('Pastikan barang kamu sendiri sudah dikemas','Make sure your own things are packed')],
       quiz:[{q:L('Kenapa kenderaan nampak bergerak sendiri di Jabal Magnet?','Why do vehicles seem to move by themselves at the Magnetic Hill?'),o:[L('Ilusi optik — jalan sebenarnya menurun sedikit','Optical illusion — the road slopes slightly down'),L('Magnet gergasi','A giant magnet'),L('Angin kuat','Strong wind')],a:0},
             {q:L('Ziarah terakhir di Madinah dipanggil...','The last visit in Madinah is called...'),o:[L("Ziarah Wada'","Ziyarat al-Wada'"),L('Ziarah Luar','Outer ziyarah'),L('Ziarah Badar','Badr ziyarah')],a:0},
             {q:L('Penerbangan pulang berlepas dari lapangan terbang mana?','Our flight home leaves from which airport?'),o:[L('Jeddah','Jeddah'),L('Madinah','Madinah'),L('Riyadh','Riyadh')],a:1}]}},

 {n:12, date:'2027-01-07', city:'kl', pray:'kl', route:L('Madinah → Kuala Lumpur','Madinah → Kuala Lumpur'),
  t:L('Pulang ke Tanah Air','Home to Malaysia'),
  acts:[
   {id:'d12a', t:'02:25', tz:'KSA', k:'flight', fl:'ret', title:L('Penerbangan SV 834 berlepas','Flight SV 834 departs'), note:L('MED → KUL · ±8 jam 30 minit','MED → KUL · ~8 h 30 min')},
   {id:'d12b', t:'15:55', tz:'KL', k:'land', title:L('Tiba di KLIA','Arrive at KLIA'), note:L('Alhamdulillah. Semoga umrah mabrur.','Alhamdulillah. May your umrah be accepted.')}
  ],
  todo:{b:[L('Solat Subuh dalam pesawat (ikut arahan ustaz)','Pray Fajr on board (follow the ustaz)')],
        d:[L('Berehat & minum air secukupnya','Rest & drink enough water')],
        a:[L('Tuntut bagasi & zamzam','Collect bags & zamzam'),L('Hubungi keluarga yang menjemput','Call whoever is picking you up')]},
  kid:{mission:[L('Tulis 3 perkara paling bermakna sepanjang umrah','Write 3 most meaningful moments of the umrah'),L('Kira berapa cop pasport yang kamu kumpul','Count how many passport stamps you collected'),L('Kongsi satu kisah sirah dengan kawan','Share one Sirah story with a friend')],
       quiz:[{q:L('Berapa kali kita menunaikan umrah dalam jadual (tanpa pilihan)?','How many umrahs are in the schedule (excluding optional)?'),o:[L('2','2'),L('4','4'),L('6','6')],a:1},
             {q:L('Di kota manakah Nabi dilahirkan?','In which city was the Prophet born?'),o:[L('Makkah','Makkah'),L('Madinah','Madinah'),L('Taif','Taif')],a:0},
             {q:L('Doa untuk umrah yang diterima Allah dipanggil umrah...','An umrah accepted by Allah is called...'),o:[L('Mabrur','Mabrur'),L('Wada\'','Wada\''),L('Qudum','Qudum')],a:0}]}}
];

/* jenis aktiviti → ikon (SVG dalam app) */
const ACT_KIND = {gather:'users', flight:'plane', land:'land', bus:'bus', hotel:'bed', ibadah:'moon', umrah:'kaabah', miqat:'flag', ziarah:'pin', hike:'mountain', free:'sun'};

/* koordinat tempat (lon, lat) dari peta Teman Umrah — untuk peta, jarak & Street View */
const PLACE_LL = {"kaabah":[39.826,21.4225],"masjid-jin":[39.8282,21.4318],"hira":[39.8592,21.4575],"thur":[39.8497,21.377],"jamrah":[39.872,21.422],"mina":[39.889,21.4148],"muzdalifah":[39.936,21.383],"jabal-rahmah":[39.9842,21.3549],"arafah":[39.9842,21.3549],"jiranah":[39.9553,21.5622],"hudaibiah":[39.615,21.443],"muzium-makkah":[39.745,21.455],"kiswah":[39.745,21.455],"raudhah":[39.6112,24.4672],"makam":[39.6112,24.4672],"baqi":[39.6165,24.4665],"ghamamah":[39.6085,24.4652],"m-abubakar":[39.6085,24.4652],"m-ali":[39.6085,24.4652],"saqifah":[39.6096,24.4694],"quba":[39.6173,24.4393],"qiblatain":[39.5791,24.4842],"jabal-fath":[39.5962,24.478],"khandak":[39.5962,24.478],"uhud":[39.6127,24.503],"badar":[38.78,23.78],"qarnul-manazil":[40.427,21.632],"taif-intro":[40.415,21.27]};
