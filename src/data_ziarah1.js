/* ============ ZIARAH & SIRAH — DATA (Bahagian 1: kawasan, kumpulan, Makkah) ============ */
const ZREG = [
  {id:'makkah', t:L('Makkah','Makkah'), e:'🕋', c:'c-mk', f:'hero-3-makkah-malam.jpg', d:L('Kota kelahiran Nabi ﷺ & tempat turunnya wahyu','Birthplace of the Prophet ﷺ & first revelation')},
  {id:'taif',   t:L('Taif','Taif'), e:'🌹', c:'c-tf', f:'z-taif.jpg', d:L('Kota mawar — kisah kesabaran dakwah','City of roses — a story of patience in da\'wah')},
  {id:'hijrah', t:L('Peta & Hijrah','Maps & Hijrah'), e:'🗺️', c:'c-hj', f:'z-gua-thur.jpg', d:L('Peta Arab Saudi, Kota Makkah & Madinah, dan jalan Hijrah 622M','Maps of Saudi Arabia, Makkah & Madinah, and the Hijrah route of 622 CE')},
  {id:'madinah',t:L('Madinah','Madinah'), e:'🌴', c:'c-md', f:'hero-2-nabawi.jpg', d:L('Kota Nabi ﷺ — masjid, perang & telaga','City of the Prophet ﷺ — mosques, battles & wells')},
  {id:'lain',   t:L("Badar & Al-'Ula","Badr & Al-'Ula"), e:'⚔️', c:'c-bd', f:'z-badar.jpg', d:L('Medan Badar & tinggalan kaum Thamud','Badr battlefield & the land of Thamud')}
];
const ZGRP = [
  {id:'mk-haram', reg:'makkah', t:L('Sekitar Masjidil Haram','Around Masjid al-Haram'), e:'🕋'},
  {id:'mk-luar1', reg:'makkah', t:L('Ziarah Luar 1','Outer Ziarah 1'), e:'🚌'},
  {id:'mk-luar2', reg:'makkah', t:L('Ziarah Luar 2','Outer Ziarah 2'), e:'🏛️'},
  {id:'tf',       reg:'taif',   t:L('Taif','Taif'), e:'🌹'},
  {id:'md-dalam1',reg:'madinah',t:L('Ziarah Dalam 1 — sekitar Masjid Nabawi','Inner Ziarah 1 — around the Prophet\'s Mosque'), e:'🕌'},
  {id:'md-dalam2',reg:'madinah',t:L('Ziarah Dalam 2 — di dalam Masjid Nabawi','Inner Ziarah 2 — inside the Prophet\'s Mosque'), e:'🌿'},
  {id:'md-luar',  reg:'madinah',t:L('Ziarah Luar','Outer Ziarah'), e:'🚌'},
  {id:'md-perang',reg:'madinah',t:L('27 Perang Rasulullah ﷺ','The 27 Campaigns of the Prophet ﷺ'), e:'🛡️'},
  {id:'md-tambah',reg:'madinah',t:L('Ziarah Tambahan Madinah','Extra Madinah Ziarah'), e:'➕'},
  {id:'lain',     reg:'lain',   t:L("Badar & Al-'Ula","Badr & Al-'Ula"), e:'⚔️'}
];
const ZIARAH = [];
function Z(o){ ZIARAH.push(o); }

/* ---------------- MAKKAH: SEKITAR MASJIDIL HARAM ---------------- */
Z({id:'makkah-intro', grp:'mk-haram', e:'🕋', f:'hero-3-makkah-malam.jpg', t:L('Kota Makkah — sejarah ringkas & lokasi','The City of Makkah — brief history & location'), q:'Masjid al-Haram Makkah', go:'ziarah/peta/makkah',
 lead:L('Kota paling mulia di muka bumi, terletak di lembah berbukit-bukau di wilayah Hijaz, barat Arab Saudi. Di sinilah Kaabah, kiblat umat Islam.','The noblest city on earth, set in a rocky valley in the Hijaz, western Saudi Arabia — home of the Kaaba, the qiblah of Muslims.'),
 quick:[['📍',L('Lokasi','Location'),L('±80 km ke timur Jeddah; ±450 km ke selatan Madinah','~80 km east of Jeddah; ~450 km south of Madinah')],['⛰️',L('Altitud','Altitude'),L('±280 m dari aras laut','~280 m above sea level')],['🏷️',L('Nama lain','Other names'),L('Bakkah, Ummul Qura, al-Balad al-Amin','Bakkah, Umm al-Qura, al-Balad al-Amin')]],
 story:[L('Atas perintah Allah, Nabi Ibrahim AS meninggalkan isterinya Hajar dan anaknya Ismail di lembah yang tiada tanaman. Air Zamzam kemudian terpancar untuk mereka.','By Allah\'s command, Ibrahim AS left his wife Hajar and son Isma\'il in a barren valley, where the water of Zamzam then sprang forth.'),
  L('Kabilah Jurhum datang menetap kerana adanya air. Nabi Ibrahim dan Nabi Ismail AS kemudian meninggikan binaan Kaabah (Surah al-Baqarah 127).','The Jurhum tribe settled there because of the water. Ibrahim and Isma\'il AS then raised the foundations of the Kaaba (al-Baqarah 127).'),
  L('Qusai bin Kilab, moyang Rasulullah ﷺ, menyatukan Quraisy di Makkah dan menyusun urusan Kaabah serta melayan jemaah haji.','Qusayy ibn Kilab, an ancestor of the Prophet ﷺ, united Quraysh in Makkah and organised the care of the Kaaba and the pilgrims.'),
  L('Pada Tahun Gajah (±571M), tentera Abrahah yang mahu meruntuhkan Kaabah dibinasakan Allah (Surah al-Fil). Pada tahun itu juga Rasulullah ﷺ lahir di Makkah.','In the Year of the Elephant (~571 CE) Abrahah\'s army, sent to destroy the Kaaba, was destroyed by Allah (Surah al-Fil). The Prophet ﷺ was born in Makkah that same year.'),
  L('Wahyu pertama turun di Gua Hira\' (610M). Selepas 13 tahun berdakwah, baginda berhijrah ke Madinah (622M), lalu kembali membuka Kota Makkah pada tahun 8H (630M).','The first revelation came in the Cave of Hira\' (610 CE). After 13 years of da\'wah he migrated to Madinah (622 CE), returning to open Makkah in 8 AH (630 CE).'),
  L('Masjidil Haram diperluas berkali-kali sepanjang zaman. Kini ia menampung jutaan jemaah, terutamanya pada musim haji dan bulan Ramadan.','Masjid al-Haram has been expanded many times; today it holds millions of worshippers, especially during Hajj and Ramadan.')],
 ayah:{ar:'رَّبَّنَا إِنِّي أَسْكَنتُ مِن ذُرِّيَّتِي بِوَادٍ غَيْرِ ذِي زَرْعٍ عِندَ بَيْتِكَ الْمُحَرَّمِ', m:L('"Wahai Tuhan kami, sesungguhnya aku telah menempatkan sebahagian zuriatku di lembah yang tiada tanaman, di sisi rumah-Mu yang dihormati."','"Our Lord, I have settled some of my descendants in a valley without cultivation, near Your Sacred House."'), ref:'Ibrahim 14:37'},
 fact:L('Tanah Haram Makkah ditandai dengan papan sempadan. Di dalamnya haram memburu, menebang pokok dan mengutip barang tercicir kecuali untuk diumumkan.','The Haram of Makkah is marked by boundary signs; inside it hunting, cutting trees and picking up lost items (except to announce them) are forbidden.'),
 lesson:[L('Doa Nabi Ibrahim AS dimakbulkan: lembah gersang menjadi kota yang dikunjungi manusia dari seluruh dunia.','Ibrahim\'s prayer was answered: a barren valley became a city visited by people from all over the world.')],
 tip:L('Lihat Peta Kota Makkah dalam bab Peta & Hijrah untuk kedudukan setiap tempat ziarah, dan Garis Masa Kehidupan Rasulullah ﷺ untuk urutan peristiwanya.','See the Makkah City Map in the Maps & Hijrah chapter for where each site is, and the Timeline of the Prophet\'s ﷺ Life for the order of events.')});

Z({id:'rumah-abubakar', grp:'mk-haram', e:'🏠', f:'z-abubakar.jpg', t:L('Tapak Rumah Abu Bakar Al-Siddiq RA','Site of the House of Abu Bakr al-Siddiq RA'),
 lead:L('Rumah sahabat paling rapat Rasulullah ﷺ di Makkah — dari sinilah baginda dan Abu Bakar RA bertolak untuk berhijrah.','Home of the Prophet\'s closest companion in Makkah — the starting point of the Hijrah journey.'),
 story:[L('Abu Bakar RA lelaki dewasa pertama memeluk Islam, dan rumahnya menjadi tempat Rasulullah ﷺ kerap berkunjung setiap hari.','Abu Bakr RA was the first adult man to accept Islam; the Prophet ﷺ visited his house almost daily.'),
  L('Pada hari hijrah, Rasulullah ﷺ datang pada waktu tengah hari yang luar biasa, memberitahu bahawa Allah telah mengizinkan hijrah. Abu Bakar RA menangis gembira kerana terpilih menemani baginda (Sahih al-Bukhari).','On the day of Hijrah the Prophet ﷺ came at an unusual midday hour to say Allah had permitted migration. Abu Bakr RA wept with joy at being chosen as his companion (Sahih al-Bukhari).'),
  L('Asma\' binti Abu Bakar RA menyediakan bekalan dan mengikatnya dengan tali pinggangnya yang dibelah dua — lalu digelar "Zat an-Nitaqain".','Asma\' bint Abi Bakr RA prepared provisions and tied them with her belt torn in two — earning the title "Dhat an-Nitaqayn".')],
 fact:L('Tapak asal rumah ini kini berada dalam kawasan pembangunan sekitar Masjidil Haram — tiada binaan khas yang menandakannya hari ini.','The original site is now within the development around Masjid al-Haram — no special marker stands today.'),
 lesson:[L('Persahabatan yang tulus diuji pada saat paling getir.','True friendship is proven in the hardest moments.'),L('Seluruh keluarga Abu Bakar RA berkorban untuk Islam.','Abu Bakr\'s whole family sacrificed for Islam.')],
 ayah:{ar:'إِلَّا تَنصُرُوهُ فَقَدْ نَصَرَهُ اللَّهُ إِذْ أَخْرَجَهُ الَّذِينَ كَفَرُوا ثَانِيَ اثْنَيْنِ', m:L('"Jika kamu tidak menolongnya, sesungguhnya Allah telah menolongnya ketika orang kafir mengusirnya, sedang dia salah seorang daripada dua orang..."','"If you do not aid him — Allah has already aided him when the disbelievers drove him out as one of two..."'), ref:'At-Taubah 9:40'}});

Z({id:'dar-arqam', grp:'mk-haram', e:'📚', f:'z-dar-arqam.jpg', t:L('Dar Al-Arqam','Dar al-Arqam'),
 lead:L('"Sekolah" rahsia pertama Islam — rumah sahabat Al-Arqam bin Abi Al-Arqam berhampiran Bukit Safa.','The first secret "school" of Islam — the house of al-Arqam ibn Abi al-Arqam near Mount Safa.'),
 story:[L('Pada peringkat dakwah secara sembunyi, Rasulullah ﷺ mengumpulkan para sahabat di rumah Al-Arqam untuk membaca al-Quran dan mendidik iman mereka, jauh dari pandangan Quraisy.','During the secret phase of da\'wah, the Prophet ﷺ gathered the companions in al-Arqam\'s house to recite the Quran and nurture their faith, away from Quraysh\'s eyes.'),
  L('Ramai sahabat besar memeluk Islam di sini, termasuk Mus\'ab bin Umair RA — yang kemudiannya menjadi duta pertama Islam ke Madinah.','Many great companions embraced Islam here, including Mus\'ab ibn Umayr RA — later the first envoy of Islam to Madinah.'),
  L('Menurut riwayat sirah, Saidina Umar al-Khattab RA juga datang ke Dar al-Arqam dan menyatakan keislamannya, lalu umat Islam mula solat secara terbuka di sisi Kaabah.','According to sirah narrations, Umar ibn al-Khattab RA also came to Dar al-Arqam to declare his Islam, after which Muslims began praying openly at the Kaabah.')],
 fact:L('Tapak Dar al-Arqam terletak berhampiran Bukit Safa dan kini termasuk dalam kawasan perluasan Masjidil Haram.','The site of Dar al-Arqam was near Mount Safa and now lies within the Masjid al-Haram expansion.'),
 lesson:[L('Ilmu dan tarbiah ialah asas sebelum dakwah terbuka.','Knowledge and nurturing come before open da\'wah.'),L('Sebuah rumah kecil boleh melahirkan generasi besar.','A small house can raise a great generation.')]});

Z({id:'dar-khadijah', grp:'mk-haram', e:'💐', f:'z-khadijah.jpg', t:L('Dar Siti Khadijah RA','House of Khadijah RA'),
 lead:L('Rumah Ummul Mukminin Khadijah RA — tempat Rasulullah ﷺ tinggal bersama keluarga baginda selama lebih kurang 28 tahun.','Home of Khadijah RA, Mother of the Believers — where the Prophet ﷺ lived with his family for about 28 years.'),
 story:[L('Di rumah inilah anak-anak baginda dibesarkan, termasuk Saidatina Fatimah az-Zahra\' RA.','Here the Prophet\'s children were raised, including Fatimah az-Zahra\' RA.'),
  L('Selepas menerima wahyu pertama di Gua Hira\', Rasulullah ﷺ pulang ke rumah ini dalam keadaan gementar. Khadijah RA menyelimuti dan menenangkan baginda: "Demi Allah, Allah tidak akan menghinamu selama-lamanya..." (Sahih al-Bukhari).','After the first revelation at Hira\', the Prophet ﷺ returned here trembling. Khadijah RA covered and comforted him: "By Allah, Allah will never disgrace you..." (Sahih al-Bukhari).'),
  L('Khadijah RA wafat pada tahun ke-10 kenabian — tahun yang dikenali sebagai "\'Am al-Huzn" (Tahun Kesedihan). Baginda dimakamkan di Perkuburan Ma\'la.','Khadijah RA passed away in the 10th year of prophethood — the "Year of Sorrow". She is buried in al-Ma\'la cemetery.')],
 fact:L('Tapak rumah ini dikatakan berhampiran Bukit Marwah dan kini berada dalam kawasan dataran Masjidil Haram.','The house is said to have stood near Mount Marwah, now within the plaza of Masjid al-Haram.'),
 lesson:[L('Isteri yang menyokong ialah kekuatan besar dalam perjuangan.','A supportive spouse is a great strength in any struggle.'),L('Kenali Khadijah RA — wanita pertama yang beriman.','Know Khadijah RA — the first person to believe.')]});

Z({id:'rumah-lahir', grp:'mk-haram', e:'🌟', f:'z-maktabah-makkah.jpg', t:L('Tapak Rumah Kelahiran Nabi Muhammad ﷺ','Birthplace of the Prophet Muhammad ﷺ'),
 lead:L('Tempat Rasulullah ﷺ dilahirkan pada Tahun Gajah (±570M) — kini berdiri bangunan Maktabah Makkah al-Mukarramah (perpustakaan).','Where the Prophet ﷺ was born in the Year of the Elephant (~570 CE) — now the site of the Makkah al-Mukarramah Library.'),
 story:[L('Baginda lahir di kawasan Syi\'b Bani Hasyim, di sebelah timur Masjidil Haram, dalam keadaan yatim — bapanya Abdullah telah wafat sebelum baginda lahir.','He was born in the Shi\'b Bani Hashim area east of the Haram, already an orphan — his father Abdullah had died before his birth.'),
  L('Baginda kemudian disusukan oleh Halimah as-Sa\'diyah di perkampungan Bani Sa\'ad (kawasan Taif) seperti adat keluarga Quraisy ketika itu.','He was then nursed by Halimah as-Sa\'diyah among Bani Sa\'d (Taif area), as was the custom of Quraysh families.')],
 fact:L('Bangunan perpustakaan ini terletak di dataran timur Masjidil Haram, berhampiran pintu masuk ke arah Safa. Ia biasanya ditutup kepada orang ramai.','The library stands on the eastern plaza of Masjid al-Haram, near the Safa side. It is usually closed to the public.'),
 lesson:[L('Rasul pilihan lahir sebagai anak yatim — Allah sendiri yang mendidiknya.','The chosen Messenger was born an orphan — Allah Himself nurtured him.')],
 tip:L('Tiada amalan khusus di tapak ini. Elak berebut menyentuh dinding atau mengambil "berkat" — cukup mengingati sirah dan berselawat.','There is no special ritual here. Avoid crowding to touch walls — simply remember the sirah and send salawat.')});

Z({id:'kaabah', grp:'mk-haram', e:'🕋', f:'hero-1-kaabah.jpg', t:L('Kaabah','The Kaabah'), q:'Kaaba Makkah',
 lead:L('Baitullah al-Haram — kiblat umat Islam dan rumah ibadat pertama yang dibina di muka bumi.','Baitullah al-Haram — the qiblah of Muslims and the first house of worship built on earth.'),
 story:[L('Terdapat riwayat bahawa Kaabah mula dibina oleh Nabi Adam AS.','There are narrations that the Kaabah was first built by Prophet Adam AS.'),
  L('Kemudian ia dibina semula oleh Nabi Ibrahim AS bersama anaknya Nabi Ismail AS atas perintah Allah SWT.','It was later rebuilt by Prophet Ibrahim AS with his son Ismail AS by Allah\'s command.'),
  L('Sepanjang sejarah, Kaabah telah dibaiki dan dibina semula beberapa kali akibat banjir dan serangan luar.','Throughout history the Kaabah was repaired and rebuilt several times after floods and attacks.')],
 ayah:{ar:'إِنَّ أَوَّلَ بَيْتٍ وُضِعَ لِلنَّاسِ لَلَّذِي بِبَكَّةَ مُبَارَكًا وَهُدًى لِّلْعَالَمِينَ', m:L('"Sesungguhnya rumah ibadat yang mula-mula dibina untuk manusia ialah yang di Bakkah (Makkah), yang diberkati dan menjadi petunjuk bagi seluruh alam."','"Indeed the first House established for mankind is that at Bakkah — blessed and a guidance for the worlds."'), ref:'Ali \'Imran 3:96'},
 fact:L('Pada peringkat awal pembinaannya oleh Nabi Adam dan Nabi Ibrahim, Kaabah tidak berbumbung.','In its earliest form under Adam and Ibrahim, the Kaabah had no roof.'),
 lesson:[L('Seluruh umat Islam di dunia menghadap satu arah — lambang perpaduan.','All Muslims face one direction — a symbol of unity.')],
 tip:L('Memandang Kaabah juga satu ibadah — banyakkan berdoa sambil menghadapnya.','Looking at the Kaabah is itself worship — make plenty of dua facing it.')});

Z({id:'multazam', grp:'mk-haram', e:'🤲', f:'tempat-multazam.jpg', t:L('Multazam','Multazam'),
 lead:L('Dinding Kaabah di antara Hajar Aswad dan pintu Kaabah — antara tempat paling mustajab untuk berdoa.','The wall of the Kaabah between the Black Stone and its door — among the best places to make dua.'),
 story:[L('Diriwayatkan bahawa Ibnu Abbas RA berdiri di Multazam dengan dada dan muka menghadap Kaabah, tangannya dihulur ke atas kepala menekap Kaabah, lalu berkata: "Aku melihat Rasulullah ﷺ melakukannya." (Riwayat Abu Daud)','Ibn Abbas RA is reported to have stood at the Multazam with chest and face against the Kaabah and arms stretched above, saying: "I saw the Messenger of Allah ﷺ do this." (Abu Dawud)')],
 fact:L('Ramai tersilap menyangka pintu Kaabah itu Multazam. Kedudukan tepat Multazam ialah di antara penjuru Hajar Aswad dengan pintu Kaabah.','Many mistake the Kaabah door for the Multazam. Its exact position is between the Black Stone corner and the door.'),
 lesson:[L('Doa dengan penuh rendah diri — dada dan hati "melekat" kepada Allah.','Make dua with humility — heart and chest "clinging" to Allah.')],
 tip:L('Jika sesak, berdoalah dari jauh sambil menghadap Multazam — jangan menolak orang lain atau menyakiti wanita dan warga emas.','If crowded, make dua from a distance facing the Multazam — never push others or hurt women and the elderly.')});

Z({id:'hajar-aswad', grp:'mk-haram', e:'⚫', f:'tempat-hajar-aswad.jpg', t:L('Hajarul Aswad','The Black Stone (Hajar al-Aswad)'),
 lead:L('Batu dari syurga di penjuru Kaabah, di sebelah kiri pintu — titik mula dan tamat setiap pusingan tawaf.','A stone from Paradise at the corner of the Kaabah, left of the door — the start and end point of each tawaf circuit.'),
 story:[L('Daripada Ibnu Abbas RA, Nabi ﷺ bersabda: "Hajar Aswad diturunkan dari syurga. Warnanya lebih putih daripada susu, tetapi ia dihitamkan oleh dosa-dosa anak Adam." (Riwayat at-Tirmizi, 877)','Ibn Abbas RA reported the Prophet ﷺ said: "The Black Stone came down from Paradise whiter than milk, but the sins of the children of Adam turned it black." (at-Tirmidhi, 877)'),
  L('Sebelum kenabian, ketika Quraisy membina semula Kaabah, mereka bertelagah siapa layak meletakkan Hajar Aswad. Rasulullah ﷺ menyelesaikannya dengan meletakkan batu itu di atas kain dan meminta setiap ketua kabilah memegang hujungnya.','Before prophethood, when Quraysh rebuilt the Kaabah they quarrelled over who would place the Stone. The Prophet ﷺ solved it by placing it on a cloth held by every clan leader.')],
 fact:L('Waktu paling sesuai untuk cuba mendekati Hajar Aswad ialah 1–2 jam sebelum Subuh. Mencium Hajar Aswad sunat — menyakiti orang lain haram.','The best time to approach the Stone is 1–2 hours before Fajr. Kissing it is sunnah — hurting others is haram.'),
 lesson:[L('Kebijaksanaan Rasulullah ﷺ menyatukan kabilah yang bertelagah.','The Prophet\'s wisdom united quarrelling clans.')],
 tip:L('jangan masuk dari arah bertentangan; bergerak perlahan dari Rukun Yamani sambil berzikir. Jika tidak dapat, cukup isyarat dari jauh dengan tangan kanan.','don\'t enter from the opposite side; move slowly from the Yemeni Corner with dhikr. If you can\'t reach it, simply gesture from afar.')});

Z({id:'maqam-ibrahim', grp:'mk-haram', e:'👣', f:'tempat-maqam-ibrahim.jpg', t:L('Maqam Ibrahim','Maqam Ibrahim'),
 lead:L('Batu tempat Nabi Ibrahim AS berdiri ketika membina Kaabah — kesan kedua-dua tapak kaki baginda masih jelas kelihatan.','The stone Prophet Ibrahim AS stood on while building the Kaabah — both his footprints are still visible.'),
 story:[L('Maqam Ibrahim bukanlah makam (kubur) Nabi Ibrahim AS, tetapi sebiji batu yang dipijak baginda ketika meninggikan binaan Kaabah bersama Nabi Ismail AS.','Maqam Ibrahim is not a grave but the stone Ibrahim AS stood on while raising the Kaabah with Ismail AS.'),
  L('Pada asalnya ia bersambung dengan Kaabah; Khalifah Umar al-Khattab RA memindahkannya ke tempat sekarang supaya tidak menyempitkan kawasan tawaf dan solat.','It was originally next to the Kaabah; Caliph Umar RA moved it to its current position so it would not narrow the tawaf and prayer area.')],
 ayah:{ar:'وَاتَّخِذُوا مِن مَّقَامِ إِبْرَاهِيمَ مُصَلًّى', m:L('"Dan jadikanlah Maqam Ibrahim itu tempat solat."','"And take the station of Ibrahim as a place of prayer."'), ref:'Al-Baqarah 2:125'},
 fact:L('Maqam Ibrahim terletak di sebelah timur Kaabah, di dalam bekas kaca berbingkai emas.','It lies east of the Kaabah inside a gold-framed glass casing.'),
 lesson:[L('Amalan yang ikhlas kekal dikenang ribuan tahun.','Sincere deeds are remembered for thousands of years.')],
 tip:L('Solat sunat tawaf di belakang Maqam Ibrahim jika mudah; jika sesak, solat di mana-mana dalam masjid sudah memadai.','Pray the tawaf sunnah behind the Maqam if easy; if crowded, anywhere in the mosque is fine.')});

Z({id:'hijr-ismail', grp:'mk-haram', e:'🌙', f:'tempat-hijr-ismail.jpg', t:L('Hijr Ismail','Hijr Ismail'),
 lead:L('Binaan separuh bulatan berbentuk "U" di sebelah utara Kaabah — sebahagiannya termasuk dalam Baitullah.','The semicircular "U"-shaped wall on the north side of the Kaabah — part of it belongs to the House.'),
 story:[L('Menurut sejarah, tempat ini pernah menjadi tempat berteduh Nabi Ibrahim AS semasa pembinaan Kaabah, dan kandang kambing Nabi Ismail AS.','Historically it was a shelter for Ibrahim AS during construction and a pen for Ismail\'s sheep.'),
  L('Ketika Quraisy membina semula Kaabah, belanja yang halal tidak mencukupi, lalu sebahagian kawasan asal Kaabah ditinggalkan di luar binaan — itulah Hijr Ismail.','When Quraysh rebuilt the Kaabah their lawful funds ran short, so part of the original area was left outside — that is the Hijr.'),
  L('Aisyah RA ingin solat di dalam Kaabah; Rasulullah ﷺ memimpin tangannya ke Hijr dan bersabda: "Solatlah di Hijr jika engkau mahu memasuki Baitullah, kerana ia sebahagian daripada Baitullah." (Riwayat Abu Daud & at-Tirmizi)','Aishah RA wished to pray inside the Kaabah; the Prophet ﷺ led her to the Hijr saying: "Pray in the Hijr if you wish to enter the House, for it is part of the House." (Abu Dawud & at-Tirmidhi)')],
 fact:L('Jemaah yang bertawaf tidak boleh memasuki Hijr Ismail — tawaf mesti di luar Hijr, jika tidak pusingan itu tidak sah.','Tawaf must go around the outside of the Hijr — walking through it invalidates that circuit.'),
 lesson:[L('Harta yang halal sangat dijaga — walaupun untuk membina rumah Allah.','Lawful wealth matters — even for building the House of Allah.')]});

Z({id:'mizab', grp:'mk-haram', e:'✨', f:'tempat-mizab.jpg', t:L('Pancuran Emas (Mizab)','The Golden Spout (Mizab)'),
 lead:L('Saluran air di bumbung Kaabah yang menghala ke Hijr Ismail — diperbuat daripada emas.','The rain spout on the Kaabah roof pointing into the Hijr — made of gold.'),
 story:[L('Mizab wujud sejak pembinaan semula Kaabah oleh kaum Quraisy, dan kini menjadi sebahagian daripada binaan Kaabah.','The Mizab dates from Quraysh\'s rebuilding of the Kaabah and is now part of its structure.')],
 fact:L('Di bahagian depan Mizab tertulis "Bismillahirrahmanirrahim — Ya Allah", dan di sisinya tercatat ia diperbaharui oleh Raja Fahd bin Abdul Aziz.','The front of the Mizab reads "Bismillahirrahmanirrahim — Ya Allah"; its side records renewal by King Fahd.'),
 lesson:[L('Setiap bahagian Baitullah dijaga dengan penuh hormat oleh umat Islam sepanjang zaman.','Every part of the House has been honoured and cared for by Muslims through the ages.')],
 tip:L('Mizab terletak di atas Hijr Ismail — berdoalah di kawasan ini jika ada ruang, tanpa bersesak.','The Mizab is above the Hijr — make dua there if there is space, without crowding.')});

Z({id:'kunci-kaabah', grp:'mk-haram', e:'🗝️', f:'z-kunci-kaabah.jpg', t:L('Kunci Kaabah','The Key of the Kaabah'),
 lead:L('Amanah kunci Kaabah dipegang oleh keluarga Bani Syaibah sejak zaman Rasulullah ﷺ hingga hari ini.','The key of the Kaabah has been entrusted to the Banu Shaybah family since the Prophet\'s time until today.'),
 story:[L('Ketika Pembukaan Makkah (8H), Rasulullah ﷺ mengambil kunci Kaabah daripada Uthman bin Talhah dan masuk ke dalamnya.','At the Conquest of Makkah (8 AH), the Prophet ﷺ took the key from Uthman ibn Talhah and entered the Kaabah.'),
  L('Selepas itu baginda memulangkan kunci tersebut kepada Uthman bin Talhah, dan menurut ahli tafsir, turunlah ayat tentang menunaikan amanah. Sejak itu kunci kekal dalam keluarga Bani Syaibah.','He then returned the key to Uthman ibn Talhah, and according to the exegetes the verse on fulfilling trusts was revealed. The key has remained with Banu Shaybah since.')],
 ayah:{ar:'إِنَّ اللَّهَ يَأْمُرُكُمْ أَن تُؤَدُّوا الْأَمَانَاتِ إِلَىٰ أَهْلِهَا', m:L('"Sesungguhnya Allah menyuruh kamu menyerahkan amanah kepada yang berhak menerimanya."','"Indeed Allah commands you to render trusts to whom they are due."'), ref:'An-Nisa\' 4:58'},
 fact:L('Kaabah dibuka untuk dibasuh beberapa kali setahun; penjaga kuncinya dikenali sebagai "Sadin".','The Kaabah is opened for washing a few times a year; its key keeper is called the "Sadin".'),
 lesson:[L('Walaupun berkuasa, Rasulullah ﷺ tetap memulangkan amanah kepada pemiliknya.','Even at the height of power, the Prophet ﷺ returned a trust to its owner.')]});

Z({id:'zamzam', grp:'mk-haram', e:'💧', f:'step-6-maqam-zamzam.jpg', t:L('Telaga Zam-Zam','The Well of Zamzam'),
 lead:L('Mata air yang memancar dengan izin Allah untuk Siti Hajar dan bayinya Nabi Ismail AS — masih mengalir hingga hari ini.','The spring that gushed by Allah\'s will for Hajar and baby Ismail AS — still flowing today.'),
 story:[L('Nabi Ibrahim AS meninggalkan Siti Hajar dan Ismail di lembah yang kering atas perintah Allah. Apabila bekalan air habis, Siti Hajar berlari antara Safa dan Marwah mencari air.','Ibrahim AS left Hajar and Ismail in a barren valley by Allah\'s command. When the water ran out, Hajar ran between Safa and Marwah searching for water.'),
  L('Dengan izin Allah, air memancar di tempat Nabi Ismail AS menghentak-hentak kaki. Siti Hajar mengepung air itu sambil menyebut "zam-zam" (berkumpullah).','By Allah\'s will, water burst forth where Ismail AS struck the ground. Hajar enclosed it saying "zam-zam" (gather).')],
 fact:L('Kini air Zamzam disediakan di dalam tong dan paip di seluruh Masjidil Haram dan dataran sekitarnya. Telaga asal tidak lagi boleh dilihat oleh jemaah.','Zamzam is now served from coolers and taps throughout the mosque and plazas; the original well is no longer visible to pilgrims.'),
 lesson:[L('Usaha (berlari 7 kali) + tawakal = pertolongan Allah datang dari arah tak disangka.','Effort (7 runs) + trust = Allah\'s help from where one least expects.')],
 tip:L('Sunat minum sambil menghadap kiblat dan berdoa dengan hajat masing-masing. Lihat "Doa minum zamzam" dalam tab Doa.','It is sunnah to drink facing the qiblah and pray for your needs. See "Zamzam dua" in the Duas tab.')});

Z({id:'safa-marwah', grp:'mk-haram', e:'⛰️', f:'tempat-safa.jpg', t:L('Bukit Safa & Marwah','Mounts Safa & Marwah'),
 lead:L('Dua bukit di sebelah selatan dan utara Masjidil Haram — tempat ibadah saie, mengenang Siti Hajar.','Two hills south and north of Masjid al-Haram — site of the sa\'i, remembering Hajar.'),
 story:[L('Siti Hajar berlari mendaki Safa, kemudian turun menuju Marwah sebanyak 7 kali mencari air untuk anaknya, sehingga air Zamzam keluar.','Hajar climbed Safa then hurried to Marwah seven times seeking water for her son, until Zamzam appeared.'),
  L('Ketika dakwah mula dibuat secara terang-terangan, Rasulullah ﷺ naik ke Bukit Safa dan menyeru kabilah-kabilah Quraisy kepada Islam (Sahih al-Bukhari).','When open da\'wah began, the Prophet ﷺ climbed Safa and called the clans of Quraysh to Islam (Sahih al-Bukhari).')],
 ayah:{ar:'إِنَّ الصَّفَا وَالْمَرْوَةَ مِن شَعَائِرِ اللَّهِ', m:L('"Sesungguhnya Safa dan Marwah itu sebahagian daripada syiar Allah."','"Indeed Safa and Marwah are among the symbols of Allah."'), ref:'Al-Baqarah 2:158'},
 fact:L('Kini kedua-dua bukit berada di dalam bangunan berhawa dingin, dan tinggalan batu asal bukit masih boleh dilihat.','Both hills are now inside an air-conditioned building, and the original rock remains are still visible.'),
 lesson:[L('Ibadah saie mengabadikan usaha seorang ibu — Islam memuliakan wanita.','Sa\'i immortalises a mother\'s effort — Islam honours women.')]});

Z({id:'abi-qubais', grp:'mk-haram', e:'🏔️', f:'z-abi-qubais.jpg', t:L('Bukit Abi Qubais','Mount Abu Qubays'),
 lead:L('Bukit yang paling hampir dengan Masjidil Haram, di sebelah timur berhadapan Bukit Safa.','The mountain closest to Masjid al-Haram, on the east side facing Safa.'),
 story:[L('Abu Qubais dan bukit di seberangnya dikenali sebagai "al-Akhsyabain" — dua bukit besar yang mengapit Makkah.','Abu Qubays and the hill opposite are known as "al-Akhshabayn" — the two great hills enclosing Makkah.'),
  L('Selepas peristiwa Taif, malaikat penjaga gunung menawarkan untuk menghimpit penduduk Makkah dengan al-Akhsyabain. Rasulullah ﷺ menolak dan berharap keturunan mereka akan menyembah Allah (Sahih al-Bukhari & Muslim).','After Taif, the angel of the mountains offered to crush Makkah between al-Akhshabayn. The Prophet ﷺ refused, hoping their descendants would worship Allah (Bukhari & Muslim).')],
 fact:L('Salah satu pintu Masjidil Haram dinamakan "Pintu Abi Qubais". Di puncaknya kini terdapat istana diraja.','One gate of the Haram is named "Bab Abi Qubays". A royal palace now stands on its summit.'),
 lesson:[L('Rahmat mengatasi dendam — walaupun selepas disakiti.','Mercy over revenge — even after being harmed.')]});

/* ---------------- MAKKAH: ZIARAH LUAR 1 ---------------- */
Z({id:'thur', grp:'mk-luar1', e:'🕸️', f:'z-gua-thur.jpg', t:L('Jabal Thur & Gua Thur','Mount Thawr & the Cave of Thawr'), q:'Jabal Thawr Makkah',
 lead:L('Gunung di selatan Makkah — Rasulullah ﷺ dan Abu Bakar RA bersembunyi di guanya selama 3 malam ketika berhijrah.','Mountain south of Makkah — the Prophet ﷺ and Abu Bakr RA hid in its cave for 3 nights during the Hijrah.'),
 quick:[['📍',L('Lokasi','Location'),L('±4 km di selatan Masjidil Haram','~4 km south of the Haram')],['⏱️',L('Masa daki','Climb'),L('±1.5 jam ke puncak','~1.5 hours to the top')]],
 story:[L('Rasulullah ﷺ dan Abu Bakar RA keluar dari Makkah pada waktu malam dan menuju ke selatan — arah yang berlawanan dengan Madinah — untuk mengelirukan pemburu Quraisy.','They left Makkah at night heading south — opposite to Madinah — to mislead the Quraysh hunters.'),
  L('Pemburu sampai ke mulut gua. Abu Bakar RA berkata, "Jika salah seorang mereka melihat ke bawah kakinya, pasti dia nampak kita." Baginda menjawab: "Apa sangkaanmu terhadap dua orang, yang Allah ketiganya?" (Sahih al-Bukhari)','The trackers reached the cave mouth. Abu Bakr RA said, "If one of them looks below his feet he will see us." The Prophet ﷺ replied: "What do you think of two, of whom Allah is the third?" (Sahih al-Bukhari)'),
  L('Abdullah bin Abu Bakar membawa berita Makkah setiap malam, dan Amir bin Fuhairah menggembala kambing untuk menghapuskan jejak dan memberi susu.','Abdullah son of Abu Bakr brought news each night, and Amir ibn Fuhayrah grazed sheep to erase tracks and provide milk.')],
 ayah:{ar:'لَا تَحْزَنْ إِنَّ اللَّهَ مَعَنَا', m:L('"Janganlah engkau berdukacita, sesungguhnya Allah bersama kita."','"Do not grieve; indeed Allah is with us."'), ref:'At-Taubah 9:40'},
 lesson:[L('Rancang dengan teliti, kemudian bertawakal sepenuhnya.','Plan carefully, then trust Allah completely.'),L('Seluruh keluarga Abu Bakar RA memainkan peranan dalam hijrah.','Abu Bakr\'s whole family played a role in the Hijrah.')],
 tip:L('Pendakian lebih sukar daripada Jabal Nur — sesuai untuk yang sihat sahaja. Mulakan awal pagi dan bawa air.','Harder than Jabal Nur — only for the fit. Start early and carry water.')});

Z({id:'hira', grp:'mk-luar1', e:'📖', f:'tempat-jabal-nur.jpg', t:L("Jabal Nur & Gua Hira'","Jabal an-Nur & the Cave of Hira'"), q:'Jabal al-Nour Makkah',
 lead:L('"Gunung Cahaya" — di puncaknya terletak Gua Hira\', tempat turunnya wahyu pertama al-Quran.','"Mountain of Light" — at its top lies the Cave of Hira\', where the first revelation came.'),
 quick:[['📍',L('Lokasi','Location'),L('±5 km di utara Masjidil Haram','~5 km north of the Haram')],['⛰️',L('Ketinggian','Height'),L('±642 m, ±1,200 anak tangga','~642 m, ~1,200 steps')],['⏱️',L('Masa daki','Climb'),L('40–60 minit','40–60 minutes')],['🕳️',L('Saiz gua','Cave size'),L('±1.5 m × 3.5 m','~1.5 m × 3.5 m')]],
 story:[L('Sebelum diangkat menjadi Rasul, baginda sering beruzlah di Gua Hira\' — beribadah dan merenung jauh daripada penduduk Makkah.','Before prophethood he often secluded himself in Hira\' to worship and reflect, away from Makkah\'s people.'),
  L('Pada bulan Ramadan, ketika baginda berusia 40 tahun, Malaikat Jibril datang dan memeluk baginda lalu menurunkan Surah al-\'Alaq ayat 1–5.','In Ramadan, at the age of 40, Jibril came, embraced him and revealed Surah al-\'Alaq verses 1–5.'),
  L('Baginda pulang dalam keadaan gementar kepada Khadijah RA, yang menyelimuti dan menenangkan baginda.','He returned trembling to Khadijah RA, who covered and comforted him.')],
 ayah:{ar:'اقْرَأْ بِاسْمِ رَبِّكَ الَّذِي خَلَقَ', m:L('"Bacalah dengan nama Tuhanmu yang menciptakan."','"Read in the name of your Lord who created."'), ref:"Al-'Alaq 96:1"},
 fact:L('Gua Hira\' hanya muat untuk kira-kira 4 orang sahaja.','The Cave of Hira\' fits only about 4 people.'),
 lesson:[L('Islam bermula dengan perintah membaca — ilmu ialah asas.','Islam began with the command to read — knowledge is the foundation.')],
 tip:L('Tiada kewajipan solat di dalam gua — elak berebut. Bawa air, makanan ringan, dan pergi bersama rombongan atau orang yang boleh berbahasa Arab.','There is no requirement to pray in the cave — avoid jostling. Bring water and snacks, and go with a group or an Arabic speaker.')});

Z({id:'masjid-jin', grp:'mk-luar1', e:'🕌', f:'z-masjid-jin.jpg', t:L('Masjid Jin (Masjid al-Bai\'ah)','Mosque of the Jinn (Masjid al-Bay\'ah)'), q:'Masjid al-Jinn Makkah',
 lead:L('Masjid di kawasan al-Hajun, berhampiran Perkuburan Ma\'la, ±1 km di utara Masjidil Haram. Ia dikaitkan dengan peristiwa sekumpulan jin mendengar al-Quran dan berbai\'ah kepada Rasulullah ﷺ.','A mosque in al-Hajun near al-Ma\'la Cemetery, ~1 km north of the Haram, linked to the jinn who listened to the Qur\'an and pledged allegiance to the Prophet ﷺ.'),
 quick:[['📍',L('Lokasi','Location'),L('Al-Hajun, berhampiran Perkuburan Ma\'la','Al-Hajun, near al-Ma\'la Cemetery')],['🏷️',L('Nama lain','Other names'),L('Masjid al-Bai\'ah, Masjid al-Haras','Masjid al-Bay\'ah, Masjid al-Haras')]],
 story:[L('Allah menurunkan Surah al-Jinn yang menceritakan sekumpulan jin mendengar bacaan al-Quran, lalu beriman dan kembali menyeru kaum mereka.','Allah revealed Surah al-Jinn, telling of jinn who heard the Qur\'an, believed, and returned to call their people.'),
  L('Abdullah bin Mas\'ud RA meriwayatkan bahawa pada suatu malam Rasulullah ﷺ pergi menemui jin dan membacakan al-Quran kepada mereka. Esoknya baginda menunjukkan kesan unggun api mereka kepada para sahabat (Sahih Muslim).','Abdullah ibn Mas\'ud RA narrated that one night the Prophet ﷺ went to the jinn and recited the Qur\'an to them, and next morning showed the companions traces of their fires (Sahih Muslim).'),
  L('Masjid ini dibina di tempat yang dipercayai berlakunya pertemuan itu, lalu dinamakan Masjid al-Bai\'ah (janji setia) atau Masjid Jin.','The mosque was built where the meeting is believed to have taken place, hence "Mosque of the Pledge" or "Mosque of the Jinn".')],
 ayah:{ar:'قُلْ أُوحِيَ إِلَيَّ أَنَّهُ اسْتَمَعَ نَفَرٌ مِّنَ الْجِنِّ فَقَالُوا إِنَّا سَمِعْنَا قُرْآنًا عَجَبًا', m:L('"Katakanlah: Telah diwahyukan kepadaku bahawa sekumpulan jin telah mendengar (al-Quran), lalu mereka berkata: Sesungguhnya kami telah mendengar al-Quran yang menakjubkan."','"Say: It has been revealed to me that a group of jinn listened and said: We have heard an amazing Qur\'an."'), ref:'Al-Jinn 72:1'},
 fact:L('⚠️ Jangan keliru dengan Masjid Bai\'ah \'Aqabah di Mina, tempat bai\'ah kaum Ansar. Ulama juga berbeza pendapat tentang lokasi tepat setiap peristiwa jin mendengar al-Quran; ada yang menyebut Nakhlah, dalam perjalanan pulang dari Taif.','⚠️ Not to be confused with the Mosque of the \'Aqabah Pledge in Mina. Scholars also differ on where each jinn episode took place; some mention Nakhlah, on the way back from Taif.'),
 lesson:[L('Al-Quran diturunkan untuk manusia dan jin. Jin pun tunduk apabila mendengarnya, apatah lagi kita.','The Qur\'an was sent to humans and jinn alike; even the jinn submitted on hearing it — how much more should we.')],
 tip:L('Boleh digabungkan dengan ziarah Perkuburan Ma\'la, tempat Saidatina Khadijah RA dimakamkan. Masjid ini dibuka untuk solat; elak waktu puncak lalu lintas.','Combine with a visit to al-Ma\'la Cemetery, where Khadijah RA is buried. The mosque is open for prayer; avoid peak traffic times.')});


Z({id:'arafah', grp:'mk-luar1', e:'🌄', f:'z-arafah.jpg', t:L('Padang Arafah','The Plain of Arafah'), q:'Arafat',
 lead:L('Padang luas ±25 km di timur Masjidil Haram — tempat wukuf, puncak ibadah haji pada 9 Zulhijjah.','A vast plain ~25 km east of the Haram — site of wuquf, the peak of Hajj on 9 Dhul Hijjah.'),
 story:[L('Menurut satu riwayat, Nabi Adam AS dan Hawa dipertemukan semula di sini setelah terpisah — dan di sini mereka memohon keampunan.','According to one narration, Adam AS and Hawa were reunited here after separation — and here they sought forgiveness.'),
  L('Rasulullah ﷺ berwukuf di Arafah ketika Haji Wada\' (10H) dan bersabda: "Haji itu ialah Arafah."','The Prophet ﷺ stood at Arafah during the Farewell Hajj (10 AH) and said: "Hajj is Arafah."')],
 fact:L('Bahang matahari di Arafah memberi gambaran awal tentang Padang Mahsyar.','The heat of Arafah gives a foretaste of the Plain of Gathering.'),
 lesson:[L('Setinggi mana pangkat, kita tetap hamba yang perlu memohon ampun.','However high our rank, we remain servants in need of forgiveness.')]});

Z({id:'namirah', grp:'mk-luar1', e:'🕌', f:'z-namirah.jpg', t:L('Wadi Uranah & Masjid Namirah','Wadi Uranah & Namirah Mosque'), q:'Masjid Namirah',
 lead:L('Lembah di sempadan barat Arafah, tempat Rasulullah ﷺ menyampaikan Khutbah Wada\'.','The valley on the western edge of Arafah where the Prophet ﷺ delivered the Farewell Sermon.'),
 story:[L('Pada 9 Zulhijjah 10H, Rasulullah ﷺ berkhutbah di Wadi Uranah, kemudian solat Zuhur dan Asar secara jamak taqdim, sebelum bergerak ke tempat wukuf (Sahih Muslim, hadis Jabir).','On 9 Dhul Hijjah 10 AH, the Prophet ﷺ gave his sermon in Wadi Uranah, then prayed Zuhr and Asr combined, before moving to the standing place (Sahih Muslim, hadith of Jabir).'),
  L('Khutbah itu menegaskan kehormatan darah, harta dan maruah, hak wanita, serta berpegang kepada al-Quran.','The sermon affirmed the sanctity of life, wealth and honour, the rights of women, and holding to the Quran.')],
 fact:L('Bahagian hadapan Masjid Namirah terletak di Wadi Uranah, iaitu di luar sempadan Arafah. Jemaah haji perlu memastikan mereka berwukuf di dalam sempadan Arafah.','The front part of Namirah Mosque lies in Wadi Uranah, outside Arafah. Pilgrims must ensure they stand within Arafah\'s boundary.'),
 lesson:[L('Pesan terakhir baginda: jaga hak sesama manusia.','His final message: guard the rights of others.')]});

Z({id:'jabal-rahmah', grp:'mk-luar1', e:'🤍', f:'tempat-jabal-rahmah.jpg', t:L('Jabal Rahmah','Jabal ar-Rahmah'), q:'Jabal al-Rahmah',
 lead:L('"Bukit Kasih Sayang" di tengah Padang Arafah, ditandai tiang putih di puncaknya.','The "Mount of Mercy" in the middle of Arafah, marked by a white pillar at its top.'),
 story:[L('Menurut riwayat, tempat pertemuan Nabi Adam AS dan Hawa setelah 40 tahun terpisah dinamakan Jabal Rahmah — di sinilah mereka memohon keampunan sehingga Allah mengampuni mereka.','According to narrations, the meeting place of Adam AS and Hawa after 40 years apart is called Jabal Rahmah — where they sought forgiveness until Allah forgave them.'),
  L('Ketika Haji Wada\', Rasulullah ﷺ berwukuf di kaki bukit ini, berhampiran batu-batu besar (Sahih Muslim).','During the Farewell Hajj the Prophet ﷺ stood at its foot near the large rocks (Sahih Muslim).')],
 fact:L('Tiada amalan khusus untuk mendaki atau menyentuh tiang di puncaknya.','There is no special ritual of climbing it or touching the pillar.'),
 lesson:[L('Jangan putus asa daripada rahmat Allah.','Never despair of Allah\'s mercy.')]});

Z({id:'muzdalifah', grp:'mk-luar1', e:'🌌', f:'z-muzdalifah.jpg', t:L('Muzdalifah','Muzdalifah'), q:'Muzdalifah',
 lead:L('Kawasan antara Arafah dan Mina — jemaah haji bermalam di sini selepas wukuf dan mengutip batu untuk melontar.','The area between Arafah and Mina — pilgrims spend the night here after wuquf and gather pebbles.'),
 story:[L('Muzdalifah juga dikenali sebagai al-Masy\'ar al-Haram, disebut dalam al-Quran.','Muzdalifah is also called al-Mash\'ar al-Haram, mentioned in the Quran.'),
  L('Rasulullah ﷺ solat Maghrib dan Isyak secara jamak di sini, bermalam, kemudian berdoa lama selepas Subuh sebelum bergerak ke Mina (Sahih Muslim).','The Prophet ﷺ combined Maghrib and Isha here, spent the night, then made long dua after Fajr before leaving for Mina (Sahih Muslim).')],
 ayah:{ar:'فَإِذَا أَفَضْتُم مِّنْ عَرَفَاتٍ فَاذْكُرُوا اللَّهَ عِندَ الْمَشْعَرِ الْحَرَامِ', m:L('"Apabila kamu bertolak dari Arafah, maka sebutlah nama Allah di al-Masy\'ar al-Haram."','"When you depart from Arafat, remember Allah at al-Mash\'ar al-Haram."'), ref:'Al-Baqarah 2:198'},
 fact:L('Muzdalifah termasuk dalam Tanah Haram, manakala Arafah berada di luarnya.','Muzdalifah is inside the Haram boundary, while Arafah is outside it.'),
 lesson:[L('Tidur di bawah langit terbuka — semua sama, tiada beza kaya dan miskin.','Sleeping under the open sky — rich and poor alike.')]});

Z({id:'muhassir', grp:'mk-luar1', e:'🐘', f:'z-muhassir.jpg', t:L('Wadi Muhassir','Wadi Muhassir'), q:'Wadi Muhassir',
 lead:L('Lembah kecil di antara Muzdalifah dan Mina — Rasulullah ﷺ mempercepatkan perjalanan ketika melaluinya.','A small valley between Muzdalifah and Mina — the Prophet ﷺ hastened when passing through it.'),
 story:[L('Dalam hadis Jabir RA tentang Haji Wada\', apabila sampai di Wadi Muhassir, Rasulullah ﷺ menggerakkan untanya sedikit laju (Sahih Muslim).','In Jabir\'s hadith of the Farewell Hajj, on reaching Muhassir the Prophet ﷺ urged his camel a little faster (Sahih Muslim).'),
  L('Sebahagian ulama mengaitkan kawasan ini dengan tempat Allah membinasakan tentera bergajah Abrahah — kisah dalam Surah al-Fil.','Some scholars associate this area with where Allah destroyed Abraha\'s elephant army — the story of Surah al-Fil.')],
 ayah:{ar:'أَلَمْ تَرَ كَيْفَ فَعَلَ رَبُّكَ بِأَصْحَابِ الْفِيلِ', m:L('"Tidakkah engkau perhatikan bagaimana Tuhanmu bertindak terhadap tentera bergajah?"','"Have you not seen how your Lord dealt with the companions of the elephant?"'), ref:'Al-Fil 105:1'},
 fact:L('Wadi Muhassir bukan sebahagian daripada Muzdalifah atau Mina — jemaah tidak bermalam di sini.','Wadi Muhassir is part of neither Muzdalifah nor Mina — pilgrims do not stay here.'),
 lesson:[L('Bersegera meninggalkan tempat kemurkaan Allah.','Hasten away from places of Allah\'s wrath.')]});

Z({id:'mina', grp:'mk-luar1', e:'⛺', f:'z-mina.jpg', t:L('Mina','Mina'), q:'Mina Makkah',
 lead:L('"Bandar khemah" — lembah ±5 km dari Masjidil Haram, seluas ±20 km², tempat jemaah haji bermalam dan melontar.','The "tent city" — a valley ~5 km from the Haram, ~20 km², where pilgrims stay and stone the Jamarat.'),
 story:[L('Di Mina, Nabi Ibrahim AS diuji untuk menyembelih anaknya Ismail AS. Ketika syaitan cuba menghalang, baginda melontarnya — diabadikan dalam ibadah melontar jamrah.','In Mina, Ibrahim AS was tested to sacrifice Ismail AS. When Satan tried to dissuade him, he stoned him — commemorated in the stoning ritual.'),
  L('Jemaah haji wajib bermalam di Mina pada hari-hari Tasyriq.','Pilgrims must spend the nights of Tashriq in Mina.')],
 fact:L('Batu-batu yang dilontar terkumpul di bawah kompleks Jamrat, dikumpul jentera dan dibersihkan.','The thrown pebbles collect beneath the Jamarat complex, gathered by machines and cleaned.'),
 lesson:[L('Ketaatan Nabi Ibrahim AS dan Ismail AS — kemuncak penyerahan diri kepada Allah.','The obedience of Ibrahim and Ismail — the peak of submission to Allah.')]});

Z({id:'khaif', grp:'mk-luar1', e:'🕌', f:'z-khaif.jpg', t:L('Masjid Al-Khaif','Al-Khayf Mosque'), q:'Masjid Al Khaif Mina',
 lead:L('Masjid utama di Mina, berhampiran Jamrah Sughra — Rasulullah ﷺ solat di sini ketika Haji Wada\'.','The main mosque of Mina near the small Jamrah — the Prophet ﷺ prayed here during the Farewell Hajj.'),
 story:[L('"Khaif" bermaksud kawasan yang sedikit tinggi di kaki bukit. Rasulullah ﷺ dan para sahabat solat di sini sepanjang hari-hari di Mina.','"Khayf" means the slightly raised ground at the foot of a mountain. The Prophet ﷺ and the companions prayed here during the days of Mina.'),
  L('Terdapat riwayat bahawa ramai nabi terdahulu pernah solat di tempat ini.','There are narrations that many earlier prophets prayed here.')],
 fact:L('Masjid ini dibuka terutamanya pada musim haji.','The mosque is mainly open during the Hajj season.'),
 lesson:[L('Menyambung jejak ibadah para nabi.','Following the footsteps of the prophets\' worship.')]});

Z({id:'baiah-aqabah', grp:'mk-luar1', e:'🤝', f:'z-baiah.jpg', t:L("Masjid Bai'ah Al-'Aqabah","Mosque of the Pledge of al-'Aqabah"), q:'Masjid Al Bayah Mina',
 lead:L('Tanda tempat perjanjian setia kaum Ansar Madinah kepada Rasulullah ﷺ — pembuka jalan hijrah.','Marks where the Ansar of Madinah pledged allegiance to the Prophet ﷺ — opening the way to Hijrah.'),
 story:[L('Bai\'ah Aqabah Pertama (tahun ke-12 kenabian): 12 lelaki dari Madinah berjanji tidak menyekutukan Allah, tidak mencuri, tidak berzina dan taat kepada Rasul. Mus\'ab bin Umair RA dihantar bersama mereka.','First Pledge (12th year): 12 men from Madinah pledged not to associate partners with Allah, steal or commit adultery, and to obey the Messenger. Mus\'ab ibn Umayr RA went back with them.'),
  L('Bai\'ah Aqabah Kedua (tahun ke-13): ±73 lelaki dan 2 wanita berjanji untuk melindungi Rasulullah ﷺ seperti melindungi keluarga sendiri — lalu hijrah ke Madinah bermula.','Second Pledge (13th year): ~73 men and 2 women pledged to protect the Prophet ﷺ as their own families — and the Hijrah began.')],
 fact:L('Masjid ini dibina oleh Khalifah Abu Ja\'far al-Mansur pada tahun 144H, berhampiran Jamrah Aqabah.','The mosque was built by Caliph Abu Ja\'far al-Mansur in 144 AH near Jamrat al-Aqabah.'),
 lesson:[L('Janji setia yang ikhlas mengubah sejarah dunia.','A sincere pledge changed world history.')]});

Z({id:'jamrah', grp:'mk-luar1', e:'🪨', f:'z-jamarat.jpg', t:L('Kawasan Melontar Jamrah','The Jamarat'), q:'Jamarat Bridge Mina',
 lead:L('Tiga tugu — Jamrah Ula (Sughra), Wusta dan Aqabah (Kubra) — tempat jemaah haji melontar 7 biji batu.','Three pillars — Jamrat al-Ula, al-Wusta and al-Aqabah — where pilgrims throw 7 pebbles.'),
 story:[L('Melontar mengingati Nabi Ibrahim AS yang menolak godaan syaitan untuk taat kepada perintah Allah.','Stoning recalls Ibrahim AS rejecting Satan\'s temptation to obey Allah.'),
  L('Rasulullah ﷺ bertakbir setiap kali melontar sebiji batu (Hisn al-Muslim).','The Prophet ﷺ said takbir with each pebble (Hisn al-Muslim).')],
 fact:L('Kini Jamrat ialah jambatan berbilang tingkat yang dibina untuk keselamatan jutaan jemaah.','The Jamarat is now a multi-storey bridge built for the safety of millions of pilgrims.'),
 lesson:[L('"Lontarlah" syaitan dalam diri — hawa nafsu dan sifat buruk.','"Stone" the inner devil — desires and bad traits.')]});

Z({id:'jiranah', grp:'mk-luar1', e:'🕌', f:'z-jiranah.jpg', t:L("Masjid Ji'ranah","Ji'ranah Mosque"), q:"Masjid Ji'ranah",
 lead:L('Masjid di Wadi Sarif — Rasulullah ﷺ berihram umrah dari sini selepas Perang Hunain (8H).','Mosque in Wadi Sarif — the Prophet ﷺ entered ihram for umrah here after the Battle of Hunayn (8 AH).'),
 story:[L('Selepas Perang Hunain, Rasulullah ﷺ berhenti di Ji\'ranah untuk membahagikan tawanan dan harta rampasan perang Hawazin.','After Hunayn, the Prophet ﷺ stopped at Ji\'ranah to distribute the captives and spoils of Hawazin.'),
  L('Setelah selesai, baginda berihram di sini dan menuju ke Makkah untuk menunaikan umrah.','He then entered ihram here and went to Makkah to perform umrah.')],
 fact:L('Ji\'ranah ialah salah satu miqat bagi jemaah yang berada di Makkah, ±22 km.','Ji\'ranah is one of the miqats for those in Makkah, ~22 km away.'),
 lesson:[L('Selepas kemenangan, baginda kembali beribadah — bukan berbangga.','After victory he turned to worship — not pride.')],
 tip:L('Jika mahu umrah kali kedua, ikut nasihat mutawwif tentang miqat (Tan\'im, Ji\'ranah atau Hudaibiah).','For a second umrah, follow your mutawwif\'s advice on the miqat (Tan\'im, Ji\'ranah or Hudaybiyah).')});

/* ---------------- MAKKAH: ZIARAH LUAR 2 ---------------- */
Z({id:'ladang-unta', grp:'mk-luar2', e:'🐫', f:'z-unta.jpg', t:L('Ladang Unta','Camel Farm'),
 lead:L('Lawatan santai melihat unta — haiwan tunggangan para nabi dan sahabat. Boleh merasa susu unta segar.','A relaxing visit to see camels — the mounts of the prophets and companions. You can taste fresh camel milk.'),
 story:[L('Unta tunggangan Rasulullah ﷺ bernama al-Qaswa\'. Ketika hijrah, unta inilah yang berhenti sendiri di tapak Masjid Nabawi kerana "ia diperintahkan".','The Prophet\'s camel was named al-Qaswa\'. During the Hijrah it knelt by itself at the site of the Prophet\'s Mosque "because it was commanded".')],
 fact:L('Unta boleh bertahan berhari-hari tanpa air dan dipanggil "kapal padang pasir".','Camels can go days without water — the "ships of the desert".'),
 lesson:[L('Renungi ciptaan Allah: "Tidakkah mereka memerhati unta, bagaimana ia diciptakan?" (al-Ghasyiyah 88:17)','Reflect on creation: "Do they not look at the camels, how they are created?" (al-Ghashiyah 88:17)')],
 tip:L('Jaga kebersihan: elak menyentuh unta tanpa perlu dan cuci tangan selepas itu. Minum susu yang telah dimasak sahaja — risiko jangkitan MERS-CoV daripada unta.','Hygiene: avoid unnecessary contact with camels and wash hands. Only drink boiled milk — MERS-CoV can spread from camels.')});

Z({id:'muzium-makkah', grp:'mk-luar2', e:'🏺', f:'z-muzium.jpg', t:L('Muzium di Makkah','Museums in Makkah'),
 lead:L('Lihat sendiri pintu lama Kaabah, kiswah, tiang kayu dan barangan bersejarah Dua Tanah Suci.','See the old Kaabah door, kiswah, wooden pillars and historic items of the Two Holy Mosques.'),
 story:[L('Muzium Seni Bina Dua Masjid Suci (Umm al-Jud) mempamerkan antara lain pintu Kaabah lama, bahagian penutup Maqam Ibrahim dan peralatan telaga Zamzam lama.','The Exhibition of the Two Holy Mosques Architecture (Umm al-Jud) displays the old Kaabah door, parts of the Maqam Ibrahim cover and old Zamzam well equipment.'),
  L('Di kawasan Jabal Nur kini terdapat Daerah Budaya Hira\' dengan pameran tentang wahyu dan al-Quran.','Near Jabal an-Nur is the Hira\' Cultural District with an exhibition on revelation and the Quran.')],
 fact:L('Waktu buka dan tiket berubah-ubah — semak dengan mutawwif atau aplikasi Nusuk sebelum pergi.','Opening hours and tickets change — check with your mutawwif or the Nusuk app.'),
 lesson:[L('Sejarah menjadikan ibadah lebih bermakna.','History makes worship more meaningful.')]});

Z({id:'kiswah', grp:'mk-luar2', e:'🧵', f:'z-kiswah.jpg', t:L('Kompleks Kiswah Kaabah','The Kaaba Kiswah Complex'), q:'King Abdulaziz Complex for Holy Kaaba Kiswa',
 lead:L('Tempat kiswah, iaitu kain hitam bersulam benang emas dan perak yang menutupi Kaabah, ditenun dan disulam. Terletak di Umm al-Jud, Makkah, bersebelahan Muzium Seni Bina Dua Masjid Suci.','Where the kiswah — the black cloth embroidered in gold and silver that covers the Kaaba — is woven and embroidered; in Umm al-Jud, Makkah, beside the Two Holy Mosques Architecture Exhibition.'),
 quick:[['📍',L('Lokasi','Location'),L('Umm al-Jud, Makkah','Umm al-Jud, Makkah')],['🔁',L('Ditukar','Replaced'),L('Setiap tahun; kini pada malam 1 Muharram','Every year; now on the night of 1 Muharram')]],
 story:[L('Kaabah telah ditutup dengan kain sejak sebelum Islam. Selepas Fathu Makkah, Rasulullah ﷺ mengekalkan amalan ini.','The Kaaba was covered with cloth even before Islam; after the Conquest of Makkah the Prophet ﷺ kept the practice.'),
  L('Selama berabad-abad kiswah dihantar dari Mesir. Kini ia dihasilkan sepenuhnya di Makkah oleh kompleks khas ini.','For centuries the kiswah was sent from Egypt; today it is made entirely in Makkah at this dedicated complex.'),
  L('Proses pembuatannya termasuk mewarna sutera, menenun dengan mesin dan tangan, mencetak ayat al-Quran, lalu menyulamnya dengan benang bersalut emas dan perak. Ratusan pekerja terlibat sepanjang tahun.','The process includes dyeing silk, machine and hand weaving, printing Qur\'anic verses, then embroidering them with gold- and silver-plated thread; hundreds of craftsmen work on it year-round.')],
 fact:L('Gambar menunjukkan sitarah (tirai pintu Kaabah) daripada kiswah terakhir yang dibuat di Mesir, sebagai contoh sulaman kiswah. Kompleks ini tidak selalu dibuka kepada orang awam; lawatan biasanya melalui permit atau rombongan tertentu.','The photo shows the sitarah (door curtain) from the last Egyptian-made kiswah, as an example of kiswah embroidery. The complex is not always open to the public; visits are usually by permit or organised group.'),
 lesson:[L('Kemuliaan Rumah Allah dijaga dengan kerja tangan yang teliti dan ikhlas.','The honour of Allah\'s House is upheld by careful, sincere craftsmanship.')],
 tip:L('Tanya mutawwif sama ada lawatan dibuka semasa anda di Makkah. Ia boleh digabungkan dengan Muzium Seni Bina Dua Masjid Suci yang bersebelahan.','Ask your mutawwif whether visits are open while you are in Makkah; it pairs well with the adjacent Two Holy Mosques museum.')});


Z({id:'hudaibiah', grp:'mk-luar2', e:'📜', f:'z-hudaibiah.jpg', t:L('Masjid Hudaibiah','Hudaybiyah Mosque'), q:'Masjid Hudaibiyah Shumaisi',
 lead:L('Tempat Bai\'ah ar-Ridwan dan Perjanjian Hudaibiah (6H) — ±24 km dari Masjidil Haram, 2 km di luar sempadan Tanah Haram.','Site of the Pledge of Ridwan and the Treaty of Hudaybiyah (6 AH) — ~24 km from the Haram, 2 km outside its boundary.'),
 story:[L('Pada tahun 6H, Rasulullah ﷺ dan ±1,400 sahabat datang untuk umrah tetapi dihalang Quraisy di Hudaibiah.','In 6 AH the Prophet ﷺ and ~1,400 companions came for umrah but were stopped by Quraysh at Hudaybiyah.'),
  L('Apabila tersebar khabar Uthman RA dibunuh, para sahabat berbai\'ah di bawah sebatang pohon untuk mempertahankan Islam — Bai\'ah ar-Ridwan.','When a rumour spread that Uthman RA was killed, the companions pledged under a tree to defend Islam — the Pledge of Ridwan.'),
  L('Akhirnya Perjanjian Hudaibiah dimeterai. Walaupun syaratnya kelihatan merugikan, Allah menamakannya "kemenangan yang nyata".','Finally the Treaty was signed. Though its terms seemed unfavourable, Allah called it "a clear victory".')],
 ayah:{ar:'لَّقَدْ رَضِيَ اللَّهُ عَنِ الْمُؤْمِنِينَ إِذْ يُبَايِعُونَكَ تَحْتَ الشَّجَرَةِ', m:L('"Sesungguhnya Allah reda terhadap orang beriman ketika mereka berjanji setia kepadamu di bawah pohon itu."','"Allah was pleased with the believers when they pledged to you under the tree."'), ref:'Al-Fath 48:18'},
 fact:L('Hudaibiah juga salah satu miqat bagi jemaah di Makkah (±29 km).','Hudaybiyah is also a miqat for those in Makkah (~29 km).'),
 lesson:[L('Kesabaran dan diplomasi kadangkala lebih besar daripada kemenangan perang.','Patience and diplomacy can be greater than a battlefield victory.')]});
