/* ===== 3 CHECKLIST: PERSIAPAN · BARANG · HARI BERTOLAK =====
   who: a=semua, m=lelaki, f=wanita, k=bawa anak, o=warga emas
*/

/* ---------- 1. PERSIAPAN (tugasan ikut masa) ---------- */
const PREP_GROUPS = [
 {id:'m3', t:L("3 bulan sebelum","3 months before")},
 {id:'m1', t:L("1–2 bulan sebelum","1–2 months before")},
 {id:'w4', t:L("2–4 minggu sebelum","2–4 weeks before")},
 {id:'w1', t:L("Minggu terakhir","Final week")}
];
const PREP = [
 // 3 bulan
 ['p-motac','m3','a',L("Semak lesen agensi (MOTAC) & senarai syarikat diiktiraf Tabung Haji","Check the agency licence (MOTAC) & Tabung Haji approved list")],
 ['p-pasport','m3','a',L("Pastikan pasport sah ≥ 6 bulan; perbaharui jika perlu","Make sure your passport is valid ≥ 6 months; renew if needed")],
 ['p-medcheck','m3','a',L("Pemeriksaan kesihatan menyeluruh","Full medical check-up"),L("Penting bagi pesakit kencing manis, darah tinggi atau jantung.","Important for diabetes, high blood pressure or heart patients.")],
 ['p-jalan','m3','a',L("Mula latihan jalan kaki 30–60 min sehari","Start walking 30–60 min a day"),L("Tawaf + saie boleh mencecah 6–7 km.","Tawaf + sa'i can reach 6–7 km.")],
 ['p-amalan','m3','a',L("Mula amalan: solat taubat, solat hajat, tahajud","Start regular worship: tawbah, hajat & tahajjud prayers")],
 ['p-puasa','m3','a',L("Puasa sunat (contoh Isnin & Khamis)","Voluntary fasting (e.g. Mondays & Thursdays)")],
 // 1–2 bulan
 ['p-vaksin','m1','a',L("Vaksin meningococcal ACWY + dapatkan sijil","Meningococcal ACWY vaccine + get the certificate"),L("WAJIB, ≥ 10 hari sebelum tiba, umur 1 tahun ke atas.","MANDATORY, ≥ 10 days before arrival, age 1+.")],
 ['p-flu','m1','a',L("Pertimbang vaksin influenza & pneumococcal (bincang dengan doktor)","Consider flu & pneumococcal vaccines (ask your doctor)")],
 ['p-vitc','m1','a',L("Mula ambil vitamin C secara konsisten","Start taking vitamin C regularly")],
 ['p-haid','m1','f',L("Rancang pil tahan haid dengan doktor (jika perlu)","Plan period-delay pills with a doctor (if needed)")],
 ['p-memo','m1','o',L("Memo doktor (sakit kronik) & senarai ubat","Doctor's memo (chronic illness) & medication list")],
 ['p-dokubat','m1','a',L("Maklumkan doktor tentang perjalanan; dapatkan preskripsi / surat doktor untuk ubat & alat perubatan","Tell your doctor about the trip; get prescriptions / a letter for medicines & devices"),L("Jika ada penyakit kronik. Termasuk insulin, CPAP, auto-injector.","If you have a chronic illness. Includes insulin, CPAP, auto-injector.")],
 ['p-insurans','m1','a',L("Insurans perjalanan / perubatan","Travel / medical insurance")],
 ['p-insanak','m1','k',L("Insurans untuk anak / bayi","Insurance for children / babies")],
 ['p-kursus','m1','a',L("Hadiri kursus umrah (fizikal / online)","Attend an Umrah course (in person / online)")],
 ['p-rukun','m1','a',L("Faham rukun, wajib, sunat & larangan ihram","Understand the pillars, obligations, Sunnah & ihram rules"),null,'guide'],
 ['p-belajar','m1','a',L("Belajar jamak, qasar, solat dalam pesawat, solat jenazah & sujud tilawah","Learn jama', qasr, in-flight prayer, funeral prayer & sujud tilawah"),null,'learn'],
 ['p-sirah','m1','a',L("Baca sirah Nabi ﷺ & sejarah tempat ziarah","Read the Prophet's ﷺ seerah & history of the sites"),null,'ziarah'],
 ['p-doa','m1','a',L("Tulis senarai doa peribadi & kiriman kawan","Write your personal dua list & friends' requests")],
 // 2–4 minggu
 ['p-nusuk','w4','a',L("Pasang app Nusuk, login, lengkapkan profil, set lokasi “Always”","Install Nusuk, log in, complete your profile, set location to “Always”"),L("Wajib untuk permit umrah & Raudhah.","Required for Umrah & Rawdah permits.")],
 ['p-apps','w4','a',L("Pasang app Careem/Uber, HHR Train (jika DIY), Telegram","Install Careem/Uber, HHR Train (if DIY), Telegram")],
 ['p-kad','w4','a',L("Aktifkan kad debit/kredit untuk luar negara","Enable your debit/credit card for overseas use"),L("Perlu untuk tempahan buggy online.","Needed for online buggy booking.")],
 ['p-riyal','w4','a',L("Tukar sebahagian riyal + sediakan duit kecil 1–5 riyal","Change some riyal + prepare small 1–5 riyal notes")],
 ['p-roaming','w4','a',L("Langgan roaming ATAU rancang beli SIM/eSIM Saudi","Get a roaming plan OR plan to buy a Saudi SIM/eSIM")],
 ['p-roamortu','w4','o',L("Hidupkan & uji data roaming pada telefon ibu bapa","Switch on & test data roaming on parents' phones")],
 ['p-bajet','w4','a',L("Sediakan bajet: makan, dobi, pengangkutan, sedekah, kecemasan, dam","Prepare a budget: food, laundry, transport, charity, emergency, dam")],
 ['p-salinan','w4','a',L("Buat salinan dokumen (fotokopi + telefon/cloud); beri satu set kepada keluarga","Copy your documents (paper + phone/cloud); leave a set with family")],
 ['p-digitalkes','w4','a',L("Simpan salinan digital preskripsi & maklumat kesihatan dalam telefon","Keep digital copies of prescriptions & health info on your phone")],
 ['p-kerusi','w4','o',L("Tempah kerusi roda di airport melalui syarikat penerbangan / agensi","Book an airport wheelchair through the airline / agency")],
 ['p-kerusiharam','w4','o',L("Rancang kerusi roda di Masjidil Haram / Masjid Nabawi (sewa di sana atau bawa sendiri)","Plan a wheelchair at Masjidil Haram / Masjid Nabawi (rent there or bring your own)")],
 ['p-beli','w4','a',L("Beli barang yang belum ada (ikut tab Barang)","Buy what you don't have yet (see the Packing tab)")],
 ['p-kitubat','w4','a',L("Beli kit ubat ikut tab Barang (Kesihatan & ubat)","Buy your medicine kit (Packing tab → Health & medicine)"),L("Tanya ahli farmasi jika ada penyakit kronik atau alahan.","Ask a pharmacist if you have a chronic illness or allergy.")],
 ['p-alatmed','w4','a',L("Maklumkan syarikat penerbangan jika membawa alat perubatan (CPAP, insulin)","Tell the airline if you carry medical devices (CPAP, insulin)")],
 ['p-kasut','w4','a',L("Pakai kasut yang akan dibawa supaya biasa","Break in the shoes you will take"),L("Jangan bawa kasut baru.","Don't bring brand-new shoes.")],
 ['p-cubaihram','w4','m',L("Cuba cara pakai kain ihram di rumah","Practise wearing the ihram at home")],
 // minggu terakhir
 ['p-cuaca','w1','a',L("Semak ramalan cuaca Makkah & Madinah; susun pakaian ikut musim","Check the Makkah & Madinah forecast; pack for the season"),L("Nov–Feb sejuk.","Nov–Feb is cold.")],
 ['p-peta','w1','a',L("Muat turun peta offline ~5 km sekitar Masjidil Haram & Masjid Nabawi","Download offline maps ~5 km around both Harams")],
 ['p-nombor','w1','a',L("Simpan nombor mutawwif, agensi & hotel (telefon + kertas)","Save mutawwif, agency & hotel numbers (phone + paper)")],
 ['p-kemas','w1','a',L("Kemas beg ikut tab Barang","Pack using the Packing tab")],
 ['p-luput','w1','a',L("Semak tarikh luput semua ubat","Check the expiry dates of all medicines")],
 ['p-alarmubat','w1','a',L("Set peringatan telefon untuk waktu makan ubat (ikut waktu Saudi)","Set phone reminders for medicine times (Saudi time)"),L("Saudi 5 jam lewat dari Malaysia.","Saudi is 5 hours behind Malaysia.")],
 ['p-mutawwif','w1','a',L("Maklumkan mutawwif jika ada keadaan kesihatan yang perlu perhatian","Tell your mutawwif about any health condition needing attention")],
 ['p-maaf','w1','a',L("Minta maaf kepada keluarga, selesaikan hutang, betulkan niat","Seek forgiveness from family, settle debts, renew your intention")],
 ['p-tidur','w1','a',L("Tidur cukup; jangan berjaga malam untuk siapkan beg","Sleep well; don't stay up late packing")]
].map(r=>({id:r[0], g:r[1], who:r[2], t:r[3], tip:r[4]||null, go:r[5]||null}));

/* ---------- 2. BARANG (kemas beg) ---------- */
const BAGS = [
 {id:'K', t:L("Kabin","Cabin"), icon:'🎒'},
 {id:'B', t:L("Bagasi","Checked bag"), icon:'🧳'},
 {id:'M', t:L("Masjid","Mosque bag"), icon:'👜'},
 {id:'P', t:L("Pakai","Wear"), icon:'👟'}
];
const PACK_CATS = [
 {id:'dok', icon:'📄', t:L("Dokumen & wang","Documents & money")},
 {id:'lelaki', icon:'👳', t:L("Pakaian lelaki","Men's clothing"), who:'m'},
 {id:'wanita', icon:'🧕', t:L("Pakaian wanita","Women's clothing"), who:'f'},
 {id:'baju', icon:'👕', t:L("Pakaian semua","Clothing (all)")},
 {id:'kasut', icon:'👟', t:L("Kasut","Footwear")},
 {id:'bersih', icon:'🧼', t:L("Kebersihan","Hygiene")},
 {id:'ubat', icon:'💊', t:L("Kesihatan & ubat","Health & medicine")},
 {id:'elek', icon:'🔌', t:L("Elektronik","Electronics")},
 {id:'ibadah', icon:'📿', t:L("Ibadah","Worship")},
 {id:'guna', icon:'🎒', t:L("Barang berguna","Useful items")},
 {id:'makan', icon:'🍪', t:L("Makanan","Food")},
 {id:'anak', icon:'👶', t:L("Anak","Kids"), who:'k'},
 {id:'emas', icon:'👴', t:L("Warga emas","Elderly"), who:'o'}
];
const UBAT_SUBS = [
 {id:'harian', t:L("Ubat harian & alat perubatan","Daily medicines & devices")},
 {id:'asas', t:L("Kit ubat asas","Basic medicine kit")},
 {id:'cemas', t:L("Pertolongan cemas","First aid")},
 {id:'otot', t:L("Otot & sendi","Muscles & joints")},
 {id:'kulit', t:L("Mata, hidung & kulit","Eyes, nose & skin")},
 {id:'lain', t:L("Lain-lain","Others")}
];
/* kuantiti (q):
   'N'            = tetap
   'day'          = 1 sehari (maks 7 jika guna dobi)
   'd2:N','d3:N'  = 1 setiap 2/3 hari, min N (maks 4/3 jika guna dobi)
   'n3'           = 1 setiap 3 hari (tiada had dobi)
   'nd'           = 1 sehari (tiada had dobi)
   'p3'           = bilangan hari + 3
   'opt'          = pilihan, '-' = tiada kuantiti
   [rule, unit]   = dengan unit; L(...) = teks */
const U_PASANG=L("pasang","sets"), U_PEK=L("pek","packs"), U_HARI=L("hari","days");
const PACK = [
 // Dokumen & wang
 ['b-pasport','dok','K','1','a',L("Pasport + salinan","Passport + copies")],
 ['b-visa','dok','K',L("1 set","1 set"),'a',L("Visa & tiket (cetak + dalam telefon)","Visa & tickets (printed + on phone)")],
 ['b-vaksin','dok','K','1','a',L("Sijil vaksin ACWY","ACWY vaccine certificate")],
 ['b-insurans','dok','K','1','a',L("Salinan polisi insurans","Insurance policy copy")],
 ['b-mykad','dok','K','1','a',L("MyKad","MyKad (IC)")],
 ['b-gambar','dok','K','4','a',L("Gambar saiz pasport","Passport-size photos"),L("Untuk SIM tempatan atau ganti pasport hilang.","For a local SIM or a lost-passport replacement.")],
 ['b-nikah','dok','K','1','a',L("Salinan sijil nikah","Marriage certificate copy"),L("Pasangan suami isteri, jika agensi minta.","For couples, if the agency asks.")],
 ['b-sijillahir','dok','K','1','k',L("Sijil lahir anak / dokumen penjagaan","Child's birth certificate / guardianship papers"),L("Jika nama dalam pasport anak berbeza dengan ibu bapa — semak dengan agensi.","If the child's passport name differs from the parents' — check with your agency.")],
 ['b-hotel','dok','K','1','a',L("Maklumat hotel, itinerari & nombor mutawwif (kertas)","Hotel details, itinerary & mutawwif numbers (paper)")],
 ['b-kadhotel','dok','M','1','a',L("Kad / alamat hotel dalam bahasa Arab","Hotel card / address in Arabic"),L("Tunjuk kepada pemandu jika sesat.","Show a driver if you get lost.")],
 ['b-memo','dok','K','1','a',L("Kad maklumat kesihatan: alahan, penyakit, ubat utama (+ memo doktor jika ada)","Health info card: allergies, conditions, main medicines (+ doctor's memo if any)")],
 ['b-riyal','dok','K','-','a',L("Riyal tunai + duit kecil 1–5 riyal (pouch berasingan)","Riyal cash + small 1–5 riyal notes (separate pouch)")],
 ['b-kecemasan','dok','M','-','a',L("Wang kecemasan disimpan berasingan dari dompet utama","Emergency cash kept apart from your main wallet"),L("Cth. dalam beg lain / poket dalam.","E.g. in another bag / inner pocket.")],
 ['b-kalisair','dok','M','1','a',L("Beg kalis air untuk pasport & dokumen","Waterproof pouch for passport & documents")],
 ['b-tagjemaah','dok','P','1','a',L("Kad / tag jemaah agensi (lanyard), jika dibekalkan","Agency pilgrim card / lanyard, if provided")],
 ['b-kadwaris','dok','M','1','a',L("Kad kecemasan: nombor waris di Malaysia (dalam dompet / poket)","Emergency card: next-of-kin numbers in Malaysia (in wallet / pocket)")],
 ['b-kad','dok','K',L("1–2","1–2"),'a',L("Kad debit / kredit","Debit / credit card")],
 // Pakaian lelaki
 ['b-ihram','lelaki','KB',['2',U_PASANG],'m',L("Kain ihram","Ihram cloth"),L("1 pasang dalam kabin, 1 dalam bagasi.","1 set in cabin, 1 in checked bag.")],
 ['b-talipinggang','lelaki','K','1','m',L("Tali pinggang ihram","Ihram belt")],
 ['b-seliparihram','lelaki','K','1','m',L("Selipar ihram (tumit & jari terbuka)","Ihram sandals (heel & toes exposed)")],
 ['b-pelikat','lelaki','B','2','m',L("Kain pelikat tidak berjahit","Unstitched sarong"),L("Ke tandas semasa ihram.","For the toilet while in ihram.")],
 ['b-jubah','lelaki','B','d3:2','m',L("Jubah / kurta","Jubah / kurta")],
 ['b-tshirt','lelaki','B','d3:2','m',L("T-shirt berzip depan","Front-zip T-shirt")],
 ['b-seluar','lelaki','B','d3:2','m',L("Seluar panjang","Long trousers")],
 ['b-kopiah','lelaki','B','2','m',L("Kopiah","Kopiah (cap)"),L("Di luar ihram sahaja.","Outside ihram only.")],
 ['b-cawat','lelaki','B','2','m',L("Cawat tak berjahit","Unstitched loincloth"),L("Pilihan (tambahan).","Optional (extra).")],
 // Pakaian wanita
 ['b-jubahw','wanita','B','d3:2','f',L("Jubah seluar ironless / suit umrah / abaya","Ironless abaya-pants set / Umrah suit / abaya")],
 ['b-inner','wanita','B','d3:2','f',L("Baju inner + seluar panjang inner","Inner top + inner long pants")],
 ['b-telekung','wanita','KB','2','f',L("Mini telekung berpoket","Pocketed mini telekung"),L("Cukup 1–2; jubah yang menutup aurat sah untuk solat.","1–2 is enough; a modest abaya is valid for prayer.")],
 ['b-tudung','wanita','B','d3:2','f',L("Tudung sarung bidang besar / tudung labuh","Large slip-on / long hijab")],
 ['b-anaktudung','wanita','B','d2:2','f',L("Anak tudung","Under-scarves")],
 ['b-handsock','wanita','B','d3:2','f',L("Handsock","Arm sleeves")],
 ['b-stokintawaf','wanita','B','3','f',L("Stokin tebal anti-slip (tawaf & saie)","Thick non-slip socks (tawaf & sa'i)")],
 ['b-batik','wanita','B','2','f',L("Kain batik","Batik sarong"),L("Untuk bilik & bilik air hotel.","For the hotel room & bathroom.")],
 // Pakaian semua
 ['b-dalam','baju','B','day','a',L("Pakaian dalam","Underwear"),L("Simpan 1 dalam kabin.","Keep 1 in the cabin bag.")],
 ['b-pakaibuang','baju','K','3','a',L("Seluar dalam pakai buang","Disposable underwear")],
 ['b-stokin','baju','B','d2:3','a',L("Stokin biasa","Regular socks"),L("Lelaki: di luar ihram.","Men: outside ihram.")],
 ['b-tidur','baju','B','2','a',L("Pakaian tidur","Sleepwear")],
 ['b-salin','baju','K','1','a',L("1 set baju salin","1 change of clothes"),L("Jika bagasi lewat.","In case your bag is delayed.")],
 ['b-jaket','baju','PK','1','a',L("Sweater / jaket (jaket tebal Nov–Feb)","Sweater / jacket (thick jacket Nov–Feb)"),L("Pesawat sejuk.","Planes are cold.")],
 ['b-thermal','baju','B','2','a',L("Baju thermal (Nov–Feb)","Thermal wear (Nov–Feb)"),L("Lelaki: di luar ihram sahaja.","Men: outside ihram only.")],
 ['b-beanie','baju','B','1','a',L("Sarung tangan & beanie (Nov–Feb)","Gloves & beanie (Nov–Feb)"),L("Di luar ihram sahaja.","Outside ihram only.")],
 ['b-tuala','baju','B','1','a',L("Tuala mandi nipis / quick-dry","Thin / quick-dry towel")],
 ['b-tualakecil','baju','B','2','a',L("Tuala kecil / tuala muka","Small / face towel")],
 // Kasut
 ['b-kasut','kasut','P','1','a',L("Kasut selesa yang sudah biasa dipakai","Comfortable, broken-in shoes")],
 ['b-kasuttutup','kasut','B','1','a',L("Kasut bertutup untuk ziarah berbatu (Jabal Nur, Uhud)","Closed shoes for rocky sites (Jabal Nur, Uhud)"),L("Boleh sama dengan kasut di atas.","Can be the same pair as above.")],
 ['b-seliparbilik','kasut','B','1','a',L("Selipar bilik air","Bathroom slippers")],
 // Kebersihan
 ['b-gigi','bersih','B','1','a',L("Berus gigi & ubat gigi","Toothbrush & toothpaste")],
 ['b-sabun','bersih','B','1','a',L("Sabun & syampu tanpa wangian","Fragrance-free soap & shampoo"),L("Cecair > 100 ml dalam bagasi.","Liquids > 100 ml in checked bag.")],
 ['b-deodoran','bersih','B','1','a',L("Deodoran tanpa wangian","Fragrance-free deodorant"),L("Semak hukum semasa ihram dengan mutawwif.","Ask your mutawwif about use during ihram.")],
 ['b-sikat','bersih','B','1','a',L("Sikat & cermin kecil","Comb & small mirror")],
 ['b-cukur','bersih','B','1','m',L("Alat cukur","Razor")],
 ['b-kuku','bersih','B','1','a',L("Pengetip kuku","Nail clipper")],
 ['b-tisubasah','bersih','M',['n3',U_PEK],'a',L("Tisu basah tanpa wangian","Fragrance-free wet wipes")],
 ['b-tisu','bersih','M',['n3',U_PEK],'a',L("Tisu kering poket","Pocket tissues")],
 ['b-sanitizer','bersih','M','1','a',L("Hand sanitizer tanpa wangian (≤ 100 ml)","Fragrance-free hand sanitiser (≤ 100 ml)")],
 ['b-pad','bersih','B',L("1 kitaran + lebih","1 cycle + extra"),'f',L("Pad & pantyliner","Pads & pantyliners"),L("Jenama di sana berbeza.","Brands there are different.")],
 ['b-pelupusan','bersih','B',L("1 pek","1 pack"),'f',L("Beg pelupusan kecil bertutup (tuala wanita)","Small sealable disposal bags (sanitary pads)")],
 ['b-sabunbasuh','bersih','B','1','a',L("Sabun basuh","Laundry detergent")],
 ['b-hanger','bersih','B','10','a',L("Hanger lipat","Folding hangers")],
 ['b-ampaian','bersih','B',L("1 set","1 set"),'a',L("Penyangkut S & tali ampaian","S-hooks & clothesline")],
 ['b-penyepit','bersih','B','10','a',L("Penyepit baju (peg)","Clothes pegs")],
 ['b-jahit','bersih','B','1','a',L("Kit jahitan kecil + pin baju","Small sewing kit + safety pins"),L("Untuk kain ihram / jubah terkoyak.","For a torn ihram / robe.")],
 ['b-begkotor','bersih','B','1','a',L("Beg pakaian kotor","Laundry bag")],
 ['b-kitkabin','bersih','K',L("1 set","1 set"),'a',L("Kit mandian saiz kembara dalam kabin (≤ 100 ml): sabun, ubat gigi, berus gigi","Travel-size toiletries in the cabin (≤ 100 ml): soap, toothpaste, toothbrush")],
 ['b-baldi','bersih','B','1','a',L("Baldi lipat","Folding bucket"),L("Basuh pakaian di bilik.","To wash clothes in the room.")],
 ['b-ziplock','bersih','B','10','a',L("Beg plastik / ziplock","Plastic / ziplock bags"),L("Pakaian kotor & cecair.","Dirty clothes & liquids.")],
 // Kesihatan & ubat — harian
 ['b-ubatpreskripsi','ubat','KB','p3','a',L("Ubat preskripsi: darah tinggi, kencing manis, jantung, kolesterol, tiroid, dll.","Prescription medicines: blood pressure, diabetes, heart, cholesterol, thyroid, etc."),L("Jika ada. Bekas asal berlabel; jangan berhenti tanpa nasihat doktor. Sebahagian dalam kabin.","If any. Original labelled packs; don't stop without your doctor's advice. Keep some in the cabin."),'harian'],
 ['b-inhaler','ubat','K','p3','a',L("Inhaler / ubat asma","Inhaler / asthma medicine"),L("Jika ada.","If any."),'harian'],
 ['b-suratdoktor','ubat','K','1','a',L("Salinan preskripsi / surat doktor","Prescription copy / doctor's letter"),L("Jika ambil ubat preskripsi, insulin atau suntikan.","If you take prescription medicine, insulin or injections."),'harian'],
 ['b-epipen','ubat','K',L("1–2","1–2"),'a',L("Auto-injector epinefrin","Epinephrine auto-injector"),L("Jika ada alahan serius. Sentiasa dibawa.","If you have a serious allergy. Always carry it."),'harian'],
 ['b-alatmed','ubat','K',L("1 set","1 set"),'a',L("Glukometer + jalur, pen insulin, CPAP + aksesori","Glucometer + strips, insulin pen, CPAP + accessories"),L("Jika guna. Maklumkan syarikat penerbangan awal.","If used. Tell the airline early."),'harian'],
 ['b-pillbox','ubat','K','1','a',L("Bekas ubat berlabel / pill organizer","Labelled pill box / organiser"),L("Asingkan ubat harian & kecemasan.","Keep daily & emergency medicines apart."),'harian'],
 // asas
 ['b-paracetamol','ubat','K',L("1–2 papan","1–2 strips"),'a',L("Ubat demam & sakit (paracetamol)","Fever & pain relief (paracetamol)"),L("Contoh: Panadol, Uphamol.","E.g. Panadol, Uphamol."),'asas'],
 ['b-nsaid','ubat','B',L("1 papan","1 strip"),'a',L("Ubat tahan sakit anti-radang (ibuprofen / NSAID)","Anti-inflammatory pain relief (ibuprofen / NSAID)"),L("Contoh: Voltaren, Ponstan. Elak jika ada gastrik, ulser atau sakit buah pinggang.","E.g. Voltaren, Ponstan. Avoid with gastritis, ulcers or kidney disease."),'asas'],
 ['b-batuk','ubat','B',L("1 setiap jenis","1 of each type"),'a',L("Ubat batuk kering & berkahak (pil + air)","Dry & chesty cough medicine (tablets + syrup)"),L("Contoh: Woods', Hurix's. Pilih ikut jenis batuk.","E.g. Woods', Hurix's. Choose by cough type."),'asas'],
 ['b-lozenge','ubat','M',['n3',U_PEK],'a',L("Lozenge & semburan tekak","Lozenges & throat spray"),L("Contoh: Strepsils, Difflam, Fisherman's Friend, Vicks. Ramai jemaah kata paling banyak digunakan; mahal di sana.","E.g. Strepsils, Difflam, Fisherman's Friend, Vicks. Pilgrims say these get used most; pricey there."),'asas'],
 ['b-antihistamin','ubat','B',L("1 papan","1 strip"),'a',L("Antihistamin (selesema & alahan)","Antihistamine (colds & allergies)"),L("Contoh: cetirizine, loratadine (Zyrtec, Clarityne).","E.g. cetirizine, loratadine (Zyrtec, Clarityne)."),'asas'],
 ['b-saline','ubat','M','1','a',L("Semburan saline hidung","Saline nasal spray"),L("Lembapkan hidung & buang habuk.","Moisturises the nose & clears dust."),'asas'],
 ['b-dekongestan','ubat','B','1','a',L("Semburan dekongestan hidung","Decongestant nasal spray"),L("Contoh: Iliadin, Otrivin. Maksimum 5 hari berturut-turut.","E.g. Iliadin, Otrivin. No more than 5 days in a row."),'asas'],
 ['b-ors','ubat','B','nd','a',L("Garam rehidrasi (ORS)","Oral rehydration salts (ORS)"),L("Contoh: Rehidrat, Pedialyte.","E.g. Rehidrat, Pedialyte."),'asas'],
 ['b-ciritbirit','ubat','K',L("1 papan","1 strip"),'a',L("Ubat cirit-birit (loperamide)","Diarrhoea medicine (loperamide)"),L("Contoh: Imodium.","E.g. Imodium."),'asas'],
 ['b-probiotik','ubat','B','nd','a',L("Probiotik","Probiotics"),L("Pilihan.","Optional."),'asas'],
 ['b-julap','ubat','B','1','a',L("Julap ringan / serat (sembelit)","Mild laxative / fibre (constipation)"),L("Contoh: lactulose (Duphalac).","E.g. lactulose (Duphalac)."),'asas'],
 ['b-antasid','ubat','K','1','a',L("Antasid / ubat gastrik","Antacid / gastric medicine"),L("Contoh: Gaviscon, MMT, Actal.","E.g. Gaviscon, MMT, Actal."),'asas'],
 ['b-mabuk','ubat','K',L("1 papan","1 strip"),'a',L("Ubat tahan muntah & mabuk perjalanan","Anti-nausea & motion sickness tablets"),L("Contoh: dimenhydrinate, meclizine. Bas jauh & jalan ke Taif.","E.g. dimenhydrinate, meclizine. Long bus rides & the Taif road."),'asas'],
 ['b-vitamin','ubat','B','nd','a',L("Vitamin C / multivitamin / supplement biasa","Vitamin C / multivitamin / usual supplements"),L("Contoh: Appeton, Cebion.","E.g. Appeton, Cebion."),'asas'],
 ['b-madu','ubat','B','opt','a',L("Madu / habbatus sauda","Honey / black seed"),L("Jika memang biasa amalkan.","If you already take them."),'asas'],
 ['b-antibiotik','ubat','K','-','a',L("Antibiotik","Antibiotics"),L("Hanya jika dipreskripsi doktor.","Only if prescribed by a doctor."),'asas'],
 // pertolongan cemas
 ['b-plaster','ubat','B',L("1 kotak","1 box"),'a',L("Plaster luka & blister plaster","Plasters & blister plasters"),L("Contoh: Hansaplast, Nexcare.","E.g. Hansaplast, Nexcare."),'cemas'],
 ['b-antiseptik','ubat','B',L("1 set","1 set"),'a',L("Kain kasa kecil, antiseptik, kapas alkohol","Small gauze, antiseptic, alcohol swabs"),L("Contoh: Betadine (povidone-iodine).","E.g. Betadine (povidone-iodine)."),'cemas'],
 ['b-bandage','ubat','B','1','a',L("Pembalut elastik","Elastic bandage"),null,'cemas'],
 ['b-melecet','ubat','B','1','a',L("Krim melecet / antikulat (celah peha, kaki)","Anti-chafing / antifungal cream (thighs, feet)"),L("Contoh: Canesten, Daktarin.","E.g. Canesten, Daktarin."),'cemas'],
 ['b-termometer','ubat','B','1','a',L("Termometer digital & cool fever","Digital thermometer & fever patches"),null,'cemas'],
 // otot & sendi
 ['b-krimotot','ubat','B','1','a',L("Minyak panas / krim otot","Muscle rub / cream"),L("Contoh: Counterpain, Tiger Balm. Pilih tanpa wangian kuat jika guna semasa ihram.","E.g. Counterpain, Tiger Balm. Choose one without strong scent for ihram."),'otot'],
 ['b-koyok','ubat','B',['1',U_PEK],'a',L("Koyok / heat patch","Heat patches"),L("Contoh: Salonpas.","E.g. Salonpas."),'otot'],
 ['b-minyakangin','ubat','M','1','a',L("Minyak angin / ubat kembung","Medicated oil / anti-bloating"),L("Contoh: Cap Kapak.","E.g. Cap Kapak."),'otot'],
 // mata, hidung & kulit
 ['b-titisanmata','ubat','M','1','a',L("Titisan mata pelembap","Lubricating eye drops"),L("Habuk & penghawa dingin.","Dust & air-conditioning."),'kulit'],
 ['b-krimgatal','ubat','B','1','a',L("Krim gatal / ruam","Itch / rash cream"),L("Contoh: hydrocortisone, calamine, Mopiko.","E.g. hydrocortisone, calamine, Mopiko."),'kulit'],
 ['b-sunburn','ubat','B','1','a',L("Krim / gel sunburn (contoh aloe vera)","Sunburn cream / gel (e.g. aloe vera)"),null,'kulit'],
 ['b-lipbalm','ubat','M','1','a',L("Lip balm tanpa wangian","Fragrance-free lip balm"),null,'kulit'],
 ['b-vaseline','ubat','B','1','a',L("Vaseline tanpa wangian","Fragrance-free Vaseline"),L("Juga untuk hidung kering & elak melecet.","Also for a dry nose & chafing."),'kulit'],
 ['b-losyen','ubat','B','1','a',L("Losyen, krim tangan & tumit tanpa wangian","Fragrance-free lotion, hand & heel cream"),L("Udara Tanah Suci sangat kering.","The air there is very dry."),'kulit'],
 ['b-sunscreen','ubat','B','1','a',L("Sunscreen tanpa wangian","Fragrance-free sunscreen"),null,'kulit'],
 // lain-lain
 ['b-mask','ubat','M','nd','a',L("Mask N95 / FFP2","N95 / FFP2 masks"),L("Wanita dalam ihram: lihat nota pelitup muka dalam Belajar.","Women in ihram: see the face-mask note in Learn."),'lain'],
 ['b-nosk','ubat','M','1','a',L("Penapis hidung (contoh Nosk)","Nasal filter (e.g. Nosk)"),L("Semak dengan mutawwif untuk guna semasa ihram.","Ask your mutawwif about use in ihram."),'lain'],
 ['b-glukos','ubat','M',['1',U_PEK],'a',L("Gula-gula glukos","Glucose sweets"),L("Terutama pesakit kencing manis.","Especially for diabetics."),'lain'],
 ['b-spek','ubat','K','1','a',L("Cermin mata spare","Spare glasses"),L("Jika berkaca mata.","If you wear glasses."),'lain'],
 ['b-kanta','ubat','K','1','a',L("Kanta lekap + cecair (≤ 100 ml dalam kabin)","Contact lenses + solution (≤ 100 ml in cabin)"),L("Jika memakai kanta.","If you wear lenses."),'lain'],
 ['b-alatdengar','ubat','K','1','o',L("Bateri / pengecas alat bantu dengar","Hearing-aid batteries / charger"),null,'lain'],
 // Elektronik
 ['b-telefon','elek','K','1','a',L("Telefon & pengecas","Phone & charger")],
 ['b-kabel','elek','K','1','a',L("Kabel panjang / spare","Long / spare cable")],
 ['b-powerbank','elek','K','1','a',L("Power bank","Power bank"),L("Maksimum 2; dilarang dalam bagasi; tidak boleh dicas atau digunakan dalam pesawat (Saudia & MAS).","Max 2; banned in checked bags; no charging or use on board (Saudia & MAS).")],
 ['b-extension','elek','B','1','a',L("Extension plug","Extension plug"),L("Soket hotel jarang cukup untuk sebilik.","Hotel sockets are rarely enough for a shared room.")],
 ['b-adapter','elek','B','1','a',L("Adapter universal","Universal adapter")],
 ['b-earbuds','elek','M','1','a',L("Earbuds","Earbuds"),L("Dengar penerangan mutawwif.","To hear the mutawwif.")],
 ['b-jam','elek','P','1','a',L("Jam tangan dengan alarm","Watch with alarm")],
 // Ibadah
 ['b-sejadah','ibadah','M','1','a',L("Sejadah travel / mini","Travel / mini prayer mat")],
 ['b-bukudoa','ibadah','M','1','a',L("Buku doa / buku umrah mini + senarai doa peribadi","Dua book / mini Umrah guide + personal dua list")],
 ['b-quran','ibadah','M','1','a',L("Al-Quran poket","Pocket Quran")],
 ['b-tasbih','ibadah','M','1','a',L("Tasbih digital / kaunter tawaf 7 biji / gelang getah","Digital counter / 7-bead tawaf ring / rubber bands")],
 ['b-spray','ibadah','M','1','a',L("Spray wuduk (≤ 100 ml)","Wudu spray (≤ 100 ml)")],
 ['b-gunting','ibadah','B','1','a',L("Gunting kecil lipat (tahallul)","Small folding scissors (tahallul)"),L("Tidak boleh dalam kabin.","Not allowed in the cabin.")],
 // Barang berguna
 ['b-begsilang','guna','P','1','a',L("Beg silang kecil (pakai di depan)","Small cross-body bag (worn in front)")],
 ['b-begpinggang','guna','M','1','a',L("Beg pinggang / beg serut","Waist bag / drawstring bag")],
 ['b-begkasut','guna','M','1','a',L("Beg kasut / uncang jaring","Shoe bag / mesh pouch")],
 ['b-botol','guna','M','1','a',L("Botol air lipat","Collapsible water bottle"),L("Isi zamzam.","For Zamzam.")],
 ['b-payung','guna','M','1','a',L("Payung lipat warna cerah","Light-coloured folding umbrella")],
 ['b-cerminhitam','guna','M','1','a',L("Cermin mata hitam UV, topi, kipas tangan / kipas mudah alih (cas USB)","UV sunglasses, hat, hand fan / portable USB fan"),L("Topi: lelaki di luar ihram.","Hat: men outside ihram.")],
 ['b-nota','guna','M','1','a',L("Buku nota + pen","Notebook + pen")],
 ['b-penimbang','guna','B','1','a',L("Penimbang bagasi digital","Digital luggage scale")],
 ['b-mangga','guna','B','2','a',L("Mangga TSA + kunci pendua","TSA locks + spare keys")],
 ['b-tag','guna','B',L("1 setiap beg","1 per bag"),'a',L("Tag nama + reben warna (beg mudah dicam)","Name tag + coloured ribbon (easy to spot)")],
 ['b-bantal','guna','K','1','a',L("Bantal leher + penutup mata","Neck pillow + eye mask")],
 ['b-vakum','guna','B','opt','a',L("Beg vakum","Vacuum bags")],
 ['b-beglipat','guna','B','1','a',L("Beg lipat tambahan (untuk barang pulang)","Extra foldable bag (for the trip home)")],
 ['b-cube','guna','B','opt','a',L("Packing cube / beg pengasing pakaian (pilihan)","Packing cubes / clothing organisers (optional)")],
 // Makanan
 ['b-snek','makan','K',['1',U_PEK],'a',L("Makanan ringan: energy bar, kurma","Snacks: energy bars, dates")],
 ['b-sambal','makan','B','n3','a',L("Sambal, serunding, makanan RTE","Sambal, floss, ready-to-eat meals")],
 ['b-3in1','makan','B','nd','a',L("Minuman 3-in-1","3-in-1 drinks"),L("Bilik hotel biasanya ada cerek.","Hotel rooms usually have a kettle.")],
 ['b-mi','makan','B','n3','a',L("Mi segera cawan","Cup noodles")],
 ['b-bekas','makan','B','opt','a',L("Bekas makanan bertutup + sudu","Food container + spoon")],
 // Anak
 ['b-stroller','anak','K','1','k',L("Stroller lipat ringan (saiz kabin) + baby carrier","Light folding stroller (cabin size) + baby carrier"),L("Stroller tidak dibenarkan di dataran mataf.","Strollers aren't allowed in the mataf courtyard.")],
 ['b-susu','anak','KB','p3','k',L("Susu formula LEBIH","EXTRA formula"),L("Bekalan untuk semua hari + lebih. Tidak semua jenama ada di Saudi.","Enough days + extra. Not every brand is sold in Saudi.")],
 ['b-lampin','anak','KB',['n3',U_PEK],'k',L("Lampin & wet wipes","Diapers & wipes"),L("Anggaran — ikut kebiasaan anak.","Estimate — adjust to your child.")],
 ['b-termos','anak','K','1','k',L("Termos air panas","Hot-water flask")],
 ['b-harness','anak','P','1','k',L("Harness / tracker / kad nama & nombor telefon","Harness / tracker / name & phone card")],
 ['b-bajuanak','anak','B','d2:2','k',L("Baju sejuk & kasut mudah dipakai","Warm clothes & easy-on shoes")],
 // Warga emas
 ['b-kerusilipat','emas','B','1','o',L("Kerusi lipat kecil untuk rehat","Small folding stool to rest")],
 ['b-tongkat','emas','P','1','o',L("Tongkat / alat bantuan berjalan","Walking stick / walking aid")],
 ['b-lampindewasa','emas','B',L("ikut keperluan","as needed"),'o',L("Lampin dewasa (jika perlu)","Adult diapers (if needed)")],
].map(r=>({id:r[0], cat:r[1], bags:r[2], q:r[3], who:r[4], t:r[5], tip:r[6]||null, sub:r[7]||null}));

/* ---------- 3. HARI BERTOLAK (5 perjalanan) ---------- */
const FINAL = '__final';   // baris "Semakan akhir beg"
const LEGS = [
 {id:'A', code:'3A', t:L("Rumah → KLIA","Home → KLIA"), long:L("Bertolak ke KLIA","Leaving for KLIA"),
  lead:L("Hari berlepas dari Malaysia. Ikut arahan agensi jika berbeza (masa berkumpul, ihram dari rumah atau dalam pesawat).","Departure day from Malaysia. Follow your agency if it differs (meeting time, ihram from home or on the plane)."),
  groups:[
   {id:'d3', t:L("2–3 hari sebelum","2–3 days before"), items:[
    ['A1','a',L("Pasport ada dan sah ≥ 6 bulan","Passport at hand, valid ≥ 6 months")],
    ['A2','a',L("Visa, tiket dan itinerari dicetak + disimpan dalam telefon","Visa, tickets & itinerary printed + saved on phone")],
    ['A3','a',L("Sijil vaksin ACWY dibawa (fizikal + gambar)","ACWY certificate packed (paper + photo)")],
    ['A4','a',L("Daftar masuk online jika syarikat penerbangan benarkan","Online check-in if the airline allows"),L("Agensi biasanya uruskan.","Agencies usually handle this.")],
    ['A5','a',L("Login app Nusuk berjaya; QR permit (jika sudah ada) di-screenshot","Nusuk login works; permit QR (if any) screenshotted")],
    ['A6','a',L("Pakej roaming dilanggan / eSIM dipasang","Roaming plan active / eSIM installed"),L("Sesetengah pakej aktif bila sampai.","Some plans activate on arrival.")],
    ['A7','a',L("Kad bank untuk luar negara diaktifkan","Bank card enabled for overseas use")],
    ['A8','a',L("Riyal ditukar (sebahagian) + duit kecil 1–5 riyal","Some riyal changed + small 1–5 riyal notes")],
    ['A9','a',L("Ubat peribadi cukup untuk seluruh trip + 3 hari lebih","Personal medicine for the whole trip + 3 extra days")],
    ['A10','o',L("Kerusi roda di airport ditempah","Airport wheelchair booked"),L("Perlu tempah awal.","Book early.")],
    ['A11','m',L("Kain ihram dicuba cara pakai di rumah","Ihram practised at home")]]},
   {id:'n', t:L("Malam sebelum","The night before"), items:[
    ['A12','a',L("Bagasi ditimbang; tidak melebihi had","Bags weighed; within the limit")],
    ['A13','a',L("Label nama + nombor telefon pada setiap beg","Name + phone label on every bag")],
    ['A14','a',L("Gunting kecil, cecair > 100 ml dan benda tajam dalam bagasi check-in","Scissors, liquids > 100 ml & sharp items in checked bag")],
    ['A15','a',L("Power bank (maksimum 2) dalam hand carry, BUKAN bagasi check-in","Power banks (max 2) in hand carry, NOT checked bag"),L("Tidak boleh dicas atau digunakan dalam pesawat.","No charging or use on board.")],
    ['A16','a',L("Hand carry: pasport, ubat, baju salin, kain ihram, pengecas, makanan ringan","Hand carry: passport, medicine, change of clothes, ihram, charger, snacks")],
    ['A17','a',L("Pouch dokumen disusun: pasport, tiket, vaksin, duit","Document pouch sorted: passport, tickets, vaccine, money")],
    ['A18','a',L("Telefon, power bank dan earbuds dicas penuh","Phone, power bank & earbuds fully charged")],
    ['A19','a',L("Peta offline Makkah & Madinah dimuat turun","Offline maps of Makkah & Madinah downloaded")],
    ['A20','a',L("Nombor mutawwif, ketua rombongan dan hotel disimpan + ditulis atas kertas","Mutawwif, group leader & hotel numbers saved + on paper")],
    ['A21','k',L("Susu, lampin, wet wipes dan termos dalam hand carry","Formula, diapers, wipes & flask in hand carry")],
    ['A22','k',L("Kad nama + nombor telefon dalam poket anak","Name + phone card in your child's pocket")],
    ['A23','o',L("Senarai ubat & memo doktor dalam hand carry","Medication list & doctor's memo in hand carry")],
    ['A24','a',L("Tidur awal","Sleep early")],
    FINAL]},
   {id:'h', t:L("Sebelum keluar rumah","Before leaving home"), items:[
    ['A25','a',L("Potong kuku, kemas rambut dan mandi sunat ihram","Trim nails, tidy hair & take the ihram bath"),L("Jika berihram dari Malaysia / dalam pesawat.","If entering ihram from Malaysia / on the plane.")],
    ['A26','m',L("Pakai kain ihram dari rumah atau bawa dalam hand carry","Wear the ihram from home or carry it in hand luggage"),L("Ikut arahan agensi.","Follow your agency.")],
    ['A27','f',L("Pakaian menutup aurat yang selesa (tidak semestinya putih)","Comfortable modest clothing (not necessarily white)")],
    ['A28','a',L("Suis utama, gas, paip air dimatikan; tingkap dan pintu dikunci","Mains, gas & water off; windows & doors locked")],
    ['A29','a',L("Sampah dibuang; tanaman / haiwan peliharaan ada yang jaga","Rubbish out; someone looking after plants / pets")],
    ['A30','a',L("Kunci rumah pendua diberi kepada keluarga / jiran","Spare house key left with family / neighbour")],
    ['A31','a',L("Doa keluar rumah","Dua for leaving home"),null,'keluar-rumah'],
    ['A32','a',L("Pasport, telefon, dompet: semak sekali lagi","Passport, phone, wallet: check once more")],
    FINAL]},
   {id:'k', t:L("Di KLIA","At KLIA"), items:[
    ['A33','a',L("Sampai mengikut masa berkumpul agensi (biasanya ≥ 3 jam sebelum)","Arrive at the agency's meeting time (usually ≥ 3 hours before)")],
    ['A34','a',L("Daftar masuk & hantar bagasi; simpan tag bagasi","Check in & drop bags; keep the baggage tags")],
    ['A35','a',L("Tukar jam ke waktu Saudi (5 jam lewat)","Set your watch to Saudi time (5 hours behind)")],
    ['A36','a',L("Doa naik kenderaan","Dua for travelling"),null,'naik-kenderaan'],
    ['A37','a',L("Faham bila niat ihram: dalam pesawat sebelum Qarnul Manazil (pengumuman ~1 jam sebelum mendarat)","Know when to make ihram: on the plane before Qarn al-Manazil (announced ~1 hour before landing)"),L("Jeddah bukan miqat.","Jeddah is not a miqat."),'niat-umrah']]}
  ]},
 {id:'B', code:'3B', t:L("Makkah → Pulang","Makkah → Home"), long:L("Keluar Makkah, pulang ke Malaysia","Leaving Makkah for home"),
  lead:L("Biasanya melalui lapangan terbang Jeddah. Bas dari Makkah ke Jeddah biasanya 1–1.5 jam; boleh mencecah 2 jam atau lebih waktu sesak (contoh petang Jumaat).","Usually via Jeddah airport. The bus from Makkah usually takes 1–1.5 hours; 2+ hours at peak times (e.g. Friday afternoon)."),
  groups:[
   {id:'d2', t:L("1–2 hari sebelum","1–2 days before"), items:[
    ['B1','a',L("Sahkan masa bas ke airport dan masa bagasi perlu dikeluarkan dari bilik","Confirm the airport bus time & when bags must be out of the room"),L("Agensi biasanya kutip bagasi malam sebelum.","Agencies usually collect bags the night before.")],
    ['B2','a',L("Ambil semua pakaian dari dobi","Collect all laundry")],
    ['B3','a',L("Selesaikan belian buah tangan; jangan beli saat akhir","Finish souvenir shopping; don't leave it to the last minute")],
    ['B4','a',L("Timbang bagasi; agih barang berat (kurma, coklat) antara beg","Weigh bags; spread heavy items (dates, chocolate) between bags")],
    ['B5','a',L("Batalkan permit Nusuk yang tidak akan digunakan","Cancel Nusuk permits you won't use")],
    ['B6','a',L("Simpan baki riyal untuk airport (makan, troli, kecemasan)","Keep some riyal for the airport (food, trolley, emergency)")]]},
   {id:'n', t:L("Malam sebelum","The night before"), items:[
    ['B7','a',L("Bagasi dikunci, dilabel dan diletak di tempat kutipan pada masa yang ditetapkan","Bags locked, labelled & put out for collection on time")],
    ['B8','a',L("Cecair > 100 ml, gunting dan benda tajam dalam bagasi check-in","Liquids > 100 ml, scissors & sharp items in checked bag")],
    ['B9','a',L("Power bank (maksimum 2) dalam hand carry","Power banks (max 2) in hand carry"),L("Tidak boleh dicas atau digunakan dalam pesawat.","No charging or use on board.")],
    ['B10','a',L("Hand carry: pasport, tiket, ubat, baju salin, pengecas, makanan ringan","Hand carry: passport, tickets, medicine, change of clothes, charger, snacks")],
    ['B11','a',L("Telefon dan power bank dicas penuh","Phone & power bank fully charged")],
    FINAL]},
   {id:'h', t:L("Sebelum keluar hotel","Before leaving the hotel"), items:[
    ['B12','a',L("Tawaf wada' sebagai urusan terakhir di Makkah (ikut nasihat mutawwif)","Farewell tawaf as your last act in Makkah (follow your mutawwif)"),L("Wanita haid dikecualikan.","Menstruating women are exempt."),null,'guide/repeat'],
    ['B13','a',L("Periksa bilik: peti keselamatan, laci, bawah katil, bilik air, ampaian, soket","Check the room: safe, drawers, under the bed, bathroom, line, sockets")],
    ['B14','a',L("Pengecas dan kabel dicabut dari dinding","Chargers & cables unplugged")],
    ['B15','a',L("Kad kunci bilik dipulangkan; bil tambahan dijelaskan (minibar, dobi hotel)","Key card returned; extra bills settled (minibar, hotel laundry)")],
    ['B16','a',L("Pasport ada di tangan sendiri (bukan dalam bagasi)","Passport in your own hands (not in the bag)")],
    ['B17','a',L("Doa naik kenderaan","Dua for travelling"),null,'naik-kenderaan']]},
   {id:'a', t:L("Di airport","At the airport"), items:[
    ['B18','a',L("Sampai sekurang-kurangnya 4 jam sebelum penerbangan","Arrive at least 4 hours before the flight")],
    ['B19','a',L("Tag bagasi disimpan selepas daftar masuk","Keep the baggage tags after check-in")],
    ['B20','o',L("Kerusi roda ditempah di kaunter","Wheelchair requested at the counter")],
    ['B21','k',L("Ahli keluarga dan anak dikira sebelum melepasi imigresen","Count family & children before immigration")],
    ['B22','a',L("Tukar jam ke waktu Malaysia","Set your watch to Malaysian time")]]}
  ]},
 {id:'C', code:'3C', t:L("Makkah → Madinah","Makkah → Madinah"), long:L("Keluar Makkah ke Madinah","Leaving Makkah for Madinah"),
  lead:L("Perjalanan bas ~5–6 jam, atau kereta api Haramain ~2 jam 20 minit.","About 5–6 hours by bus, or ~2h20 on the Haramain train."),
  groups:[
   {id:'d1', t:L("Sehari sebelum","The day before"), items:[
    ['C1','a',L("Sahkan masa bertolak dan masa bagasi dikeluarkan dari bilik","Confirm the departure time & when bags must be out")],
    ['C2','a',L("Ambil semua pakaian dari dobi","Collect all laundry")],
    ['C3','a',L("Tiket kereta api disimpan dalam telefon (jika naik kereta api)","Train ticket saved on your phone (if taking the train)"),L("Naik dibuka 60 min, ditutup 10 min sebelum bertolak.","Boarding opens 60 min and closes 10 min before.")],
    ['C4','a',L("Tempah permit Raudhah dalam Nusuk untuk hari-hari di Madinah","Book Rawdah permits in Nusuk for your Madinah days"),L("Slot cepat habis.","Slots go fast.")],
    ['C5','a',L("Isi botol zamzam untuk perjalanan","Fill a Zamzam bottle for the journey")]]},
   {id:'n', t:L("Malam sebelum","The night before"), items:[
    ['C6','a',L("Bagasi dikunci, dilabel dan diletak di tempat kutipan","Bags locked, labelled & put out for collection")],
    ['C7','a',L("Beg kecil untuk dalam bas: air, makanan ringan, ubat, pengecas, baju sejuk","Small bag for the bus: water, snacks, medicine, charger, warm layer"),L("Bas berhawa dingin kuat.","Buses are very cold.")],
    ['C8','a',L("Telefon dan power bank dicas penuh","Phone & power bank fully charged")],
    FINAL]},
   {id:'h', t:L("Sebelum keluar hotel","Before leaving the hotel"), items:[
    ['C9','a',L("Tawaf wada' sebagai urusan terakhir di Makkah (ikut nasihat mutawwif)","Farewell tawaf as your last act in Makkah (follow your mutawwif)"),L("Wanita haid dikecualikan.","Menstruating women are exempt."),null,'guide/repeat'],
    ['C10','a',L("Periksa bilik: peti keselamatan, laci, bawah katil, bilik air, ampaian, soket","Check the room: safe, drawers, under the bed, bathroom, line, sockets")],
    ['C11','a',L("Kad kunci bilik dipulangkan; bil tambahan dijelaskan","Key card returned; extra bills settled")],
    ['C12','a',L("Pasport ada di tangan sendiri","Passport in your own hands")],
    ['C13','a',L("Doa naik kenderaan","Dua for travelling"),null,'naik-kenderaan']]},
   {id:'j', t:L("Dalam perjalanan","On the way"), items:[
    ['C14','a',L("Rancang solat jamak & qasar mengikut hentian bas","Plan jama' & qasr prayers around bus stops"),null,null,'learn/jq'],
    ['C15','k',L("Kira ahli keluarga setiap kali turun dan naik bas di hentian","Count family at every bus stop")],
    ['C16','o',L("Bangun dan regangkan kaki di hentian","Stand & stretch your legs at stops"),L("Elak kaki bengkak.","Prevents swollen feet.")]]}
  ]},
 {id:'D', code:'3D', t:L("Madinah → Pulang","Madinah → Home"), long:L("Keluar Madinah, pulang ke Malaysia","Leaving Madinah for home"),
  lead:L("Terbang dari lapangan terbang Madinah, atau ke Jeddah (bas / kereta api). Tiada tawaf wada' kerana bertolak dari Madinah.","Flying from Madinah airport, or via Jeddah (bus / train). No farewell tawaf when leaving from Madinah."),
  groups:[
   {id:'d2', t:L("1–2 hari sebelum","1–2 days before"), items:[
    ['D1','a',L("Sahkan masa bas / kereta api ke airport dan masa bagasi dikeluarkan","Confirm the bus / train time to the airport & bag collection")],
    ['D2','a',L("Ambil semua pakaian dari dobi","Collect all laundry")],
    ['D3','a',L("Selesaikan belian kurma & buah tangan","Finish buying dates & souvenirs")],
    ['D4','a',L("Timbang bagasi; agih barang berat antara beg","Weigh bags; spread heavy items between bags")],
    ['D5','a',L("Batalkan permit Raudhah yang tidak akan digunakan","Cancel Rawdah permits you won't use"),L("Tidak hadir tanpa batal = tidak boleh tempah setahun.","No-show without cancelling = no booking for a year.")],
    ['D6','a',L("Simpan baki riyal untuk airport","Keep some riyal for the airport")]]},
   {id:'n', t:L("Malam sebelum","The night before"), items:[
    ['D7','a',L("Bagasi dikunci, dilabel dan diletak di tempat kutipan","Bags locked, labelled & put out for collection")],
    ['D8','a',L("Cecair > 100 ml, gunting dan benda tajam dalam bagasi check-in","Liquids > 100 ml, scissors & sharp items in checked bag")],
    ['D9','a',L("Power bank (maksimum 2) dalam hand carry","Power banks (max 2) in hand carry"),L("Tidak boleh dicas atau digunakan dalam pesawat.","No charging or use on board.")],
    ['D10','a',L("Hand carry: pasport, tiket, ubat, baju salin, pengecas, makanan ringan","Hand carry: passport, tickets, medicine, change of clothes, charger, snacks")],
    ['D11','a',L("Telefon dan power bank dicas penuh","Phone & power bank fully charged")],
    FINAL]},
   {id:'h', t:L("Sebelum keluar hotel","Before leaving the hotel"), items:[
    ['D12','a',L("Ziarah wada': solat di Masjid Nabawi dan beri salam kepada Rasulullah ﷺ","Farewell visit: pray at the Prophet's Mosque & send salam to the Prophet ﷺ"),null,'wada-madinah'],
    ['D13','a',L("Periksa bilik: peti keselamatan, laci, bawah katil, bilik air, ampaian, soket","Check the room: safe, drawers, under the bed, bathroom, line, sockets")],
    ['D14','a',L("Kad kunci bilik dipulangkan; bil tambahan dijelaskan","Key card returned; extra bills settled")],
    ['D15','a',L("Pasport ada di tangan sendiri","Passport in your own hands")],
    ['D16','a',L("Doa naik kenderaan","Dua for travelling"),null,'naik-kenderaan']]},
   {id:'a', t:L("Di airport","At the airport"), items:[
    ['D17','a',L("Sampai sekurang-kurangnya 4 jam sebelum penerbangan","Arrive at least 4 hours before the flight")],
    ['D18','a',L("Tag bagasi disimpan selepas daftar masuk","Keep the baggage tags after check-in")],
    ['D19','o',L("Kerusi roda ditempah di kaunter","Wheelchair requested at the counter")],
    ['D20','k',L("Ahli keluarga dan anak dikira sebelum melepasi imigresen","Count family & children before immigration")],
    ['D21','a',L("Tukar jam ke waktu Malaysia","Set your watch to Malaysian time")]]}
  ]},
 {id:'E', code:'3E', t:L("Madinah → Makkah","Madinah → Makkah"), long:L("Keluar Madinah untuk umrah di Makkah","Leaving Madinah for Umrah in Makkah"),
  lead:L("Miqat ialah Bir Ali (Zul Hulaifah), ~10 minit dari Madinah. Bas biasanya berhenti di Bir Ali; perjalanan bas ke Makkah kira-kira 6–8 jam termasuk hentian.","The miqat is Bir Ali (Dhul Hulaifah), ~10 min from Madinah. Buses usually stop there; the ride to Makkah takes about 6–8 hours with stops."),
  groups:[
   {id:'d1', t:L("Sehari sebelum","The day before"), items:[
    ['E1','a',L("Sahkan masa bertolak dan masa bagasi dikeluarkan","Confirm the departure time & bag collection")],
    ['E2','a',L("Permit umrah Nusuk ditempah untuk anggaran masa sampai di Makkah","Nusuk Umrah permit booked for your expected arrival time"),L("Screenshot QR.","Screenshot the QR.")],
    ['E3','a',L("Batalkan permit Raudhah yang tidak akan digunakan","Cancel Rawdah permits you won't use")],
    ['E4','a',L("Ambil semua pakaian dari dobi","Collect all laundry")]]},
   {id:'n', t:L("Malam sebelum","The night before"), items:[
    ['E5','a',L("Bagasi dikunci, dilabel dan diletak di tempat kutipan","Bags locked, labelled & put out for collection")],
    ['E6','m',L("Kain ihram, tali pinggang ihram dan selipar ihram TIDAK dimasukkan dalam bagasi","Ihram, belt & sandals NOT packed in the checked bag")],
    ['E7','a',L("Beg kecil: air, makanan ringan, ubat, pengecas, gunting kecil (tahallul)","Small bag: water, snacks, medicine, charger, small scissors (tahallul)")],
    ['E8','a',L("Produk tanpa wangian disediakan (sabun, losyen, lip balm)","Fragrance-free products ready (soap, lotion, lip balm)")],
    ['E9','a',L("Telefon dan power bank dicas penuh","Phone & power bank fully charged")],
    FINAL]},
   {id:'h', t:L("Sebelum keluar hotel","Before leaving the hotel"), items:[
    ['E10','a',L("Ziarah wada' di Masjid Nabawi","Farewell visit at the Prophet's Mosque"),null,'wada-madinah'],
    ['E11','a',L("Potong kuku, kemas rambut dan misai, mandi sunat ihram","Trim nails, tidy hair & moustache, take the ihram bath")],
    ['E12','m',L("Pakai kain ihram di hotel (ihram belum bermula sehingga niat)","Put on the ihram at the hotel (ihram starts only with the intention)"),L("Wangian pada badan sahaja sebelum niat, bukan pada kain ihram.","Perfume on the body only before the intention, not on the ihram.")],
    ['E13','f',L("Pakaian menutup aurat; tanpa niqab dan sarung tangan selepas niat","Modest clothing; no niqab or gloves after the intention")],
    ['E14','a',L("Periksa bilik; kad kunci dipulangkan; bil dijelaskan","Check the room; return the key card; settle bills")],
    ['E15','a',L("Pasport dan telefon ada di tangan sendiri","Passport & phone in your own hands")]]},
   {id:'b', t:L("Di Bir Ali / dalam perjalanan","At Bir Ali / on the way"), items:[
    ['E16','a',L("Solat sunat ihram 2 rakaat di Masjid Bir Ali (jika sempat)","2 rakaat ihram prayer at Bir Ali mosque (if time allows)")],
    ['E17','a',L("Niat ihram umrah di miqat; boleh niat bersyarat","Make the Umrah intention at the miqat; a conditional intention is allowed"),null,'niat-umrah','guide/women'],
    ['E18','a',L("Talbiah dibaca sepanjang perjalanan sehingga nampak Kaabah","Recite the talbiyah until you see the Kaabah"),null,'talbiah'],
    ['E19','a',L("Jaga larangan ihram sepanjang perjalanan","Keep the ihram rules throughout the journey"),null,null,'guide/ihram']]},
   {id:'m', t:L("Sampai di Makkah","Arriving in Makkah"), items:[
    ['E20','a',L("Daftar masuk hotel, rehat, ambil wuduk","Check in, rest, take wudu")],
    ['E21','a',L("Semak masa permit umrah Nusuk; buka QR","Check your Nusuk permit time; open the QR")],
    ['E22','a',L("Tetapkan titik jumpa kumpulan sebelum masuk Masjidil Haram","Agree a group meeting point before entering the Haram")]]}
  ]}
].map(l=>({...l, groups:l.groups.map(g=>({...g, items:g.items.map(x=>x===FINAL?FINAL:{id:'l'+x[0], who:x[1], t:x[2], tip:x[3]||null, doa:x[4]||null, go:x[5]||null})}))}));
/* susunan pakej */
const TRIP_ORDERS = {
 mk:{t:L("Makkah dulu","Makkah first"), legs:['A','C','D']},
 md:{t:L("Madinah dulu","Madinah first"), legs:['A','E','B']}
};

/* ---------- MIGRASI dari senarai lama (c0–c69) ---------- */
const CHECK_MIGRATE = {
 c0:['b-pasport','p-salinan'], c1:['b-visa'], c2:['p-vaksin','b-vaksin'], c3:['p-insurans','b-insurans'], c4:['p-nusuk'], c5:['b-hotel','p-nombor'], c6:['p-peta'],
 c7:['p-apps'], c8:['p-motac'], c9:['p-memo','b-memo'], c10:['p-insanak'],
 c11:['b-ubatpreskripsi'], c12:['b-paracetamol','b-batuk','b-lozenge','b-ciritbirit','b-antasid'], c13:['b-termometer','b-plaster','b-melecet'], c14:['b-mask'],
 c15:['b-ors','b-vitamin'], c16:['b-lipbalm','b-vaseline','b-losyen','b-sunscreen'], c17:['b-krimotot'], c18:['p-jalan'], c19:['p-flu'], c20:['b-pad','p-haid'], c21:['b-inhaler'],
 c22:['p-riyal'], c23:['p-kad'], c24:['b-riyal'], c25:['p-roaming'], c26:['p-roamortu'], c27:['p-bajet'],
 c28:['b-ihram','b-talipinggang'], c29:['b-seliparihram'], c30:['b-pelikat'], c31:['b-jubah'], c32:['b-jubahw'], c33:['b-telekung','b-tudung'], c34:['b-anaktudung','b-handsock','b-stokintawaf'],
 c35:['b-kasut'], c36:['b-jaket'], c37:['b-pakaibuang'], c38:['b-bajuanak'],
 c39:['b-begsilang'], c40:['b-begkasut'], c41:['b-powerbank','b-kabel'], c42:['b-extension','b-adapter'], c43:['b-botol'], c44:['b-sejadah'], c45:['b-gunting'], c46:['b-earbuds'],
 c47:['b-tasbih'], c48:['b-hanger','b-ampaian','b-sabunbasuh'], c49:['b-penimbang'], c50:['b-spray'], c51:['b-cerminhitam'], c52:['b-bukudoa'], c53:['b-snek','b-sambal'],
 c54:['b-stroller'], c55:['b-susu','b-lampin','b-termos'], c56:['b-harness'], c57:['b-kerusilipat'],
 c58:['p-kursus'], c59:['p-rukun'], c60:['p-belajar'], c61:['p-sirah'], c62:['p-doa'], c63:['p-maaf'],
 c64:['lA25'], c65:['lA16'], c66:['lA14'], c67:['lA12','lA13'], c68:['lA31','lA36'], c69:['lA35']
};
const CUSTOM_MIGRATE = {hari:{list:'leg', leg:'A', g:'n'}, baju:{list:'pack', cat:'baju', bag:'B'}, barang:{list:'pack', cat:'guna', bag:'B'}};
