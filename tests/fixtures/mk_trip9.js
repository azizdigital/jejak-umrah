/* Synthetic test trip: 9 days, Madinah first, 3 flights (KUL→DOH→MED transit, JED→KUL), Jeddah last day,
   Badr & Taif day trips, a custom place, some days without kid content (kidsDefault). Writes trip9.json. */
const fs = require('fs'), path = require('path');
const L = (bm, en) => ({ bm, en: en ?? bm });
const act = (id, t, k, title, o = {}) => Object.assign({ id, t, tz: 'KSA', k, title: L(...title) }, o);
const todo = { b: [L('Semak dokumen', 'Check documents')], d: [L('Ikut kumpulan', 'Stay with the group')], a: [L('Rehat', 'Rest')] };
const day = (n, date, city, pray, t, route, acts, extra = {}) => Object.assign({ n, date, city, pray, t: L(...t), route: L(...route), note: L('', ''), acts, todo }, extra);
const trip = {
  schema: 1,
  agency: { name: 'Contoh Kembara Sdn Bhd', short: 'Contoh', logo: '', color: '#7A2E4D', hotline: '+60 3-0000 0000', whatsapp: '+60 12-000 0000', email: 'info@contoh.example', web: '' },
  trip: {
    title: L('Umrah Ujian 9 Hari', 'Test Umrah 9 Days'), start: '2027-03-10', end: '2027-03-18', homeTz: 'KL',
    mutawwif: { name: 'Ustaz Ujian', phone: '+966 50 000 0000' }, rep: { name: '', phone: '' },
    flights: [
      { id: 'f1', no: 'QR 845', airline: 'Qatar Airways', from: 'KUL', to: 'DOH', date: '2027-03-10', dep: '20:45', depTz: 'KL', arr: '23:55', arrTz: 'KSA', cls: 'Y', pnr: 'TST1', note: L('', '') },
      { id: 'f2', no: 'QR 1188', airline: 'Qatar Airways', from: 'DOH', to: 'MED', date: '2027-03-11', dep: '02:10', depTz: 'KSA', arr: '04:20', arrTz: 'KSA', cls: 'Y', pnr: 'TST1', note: L('Transit Doha', 'Doha transit') },
      { id: 'f3', no: 'SV 9832', airline: 'Saudia', from: 'JED', to: 'KUL', date: '2027-03-18', dep: '01:30', depTz: 'KSA', arr: '15:00', arrTz: 'KL', cls: 'Y', pnr: 'TST2', note: L('', '') }
    ],
    hotels: [
      { id: 'md', city: 'madinah', name: 'Hotel Ujian Madinah', ar: 'فندق التجربة', area: L('Markaziah utara', 'Central north'), dist: L('±200 m ke Masjid Nabawi', '~200 m to the Prophet\'s Mosque'), ll: null, phone: '', in: '2027-03-11', out: '2027-03-14', taxiAr: '', q: '', semak: true },
      { id: 'mk', city: 'makkah', name: 'Hotel Ujian Makkah', ar: '', area: L('', ''), dist: L('', ''), ll: [39.8255, 21.4189], phone: '+966 12 000 0000', in: '2027-03-14', out: '2027-03-17', taxiAr: '', q: '', semak: false }
    ],
    contacts: [], meetDefault: L('Pintu 25 Masjid Nabawi', 'Gate 25, Prophet\'s Mosque')
  },
  days: [
    day(1, '2027-03-10', 'transit', 'kl', ['Berlepas', 'Departure'], ['KLIA → Doha', 'KLIA → Doha'], [
      act('t1a', '17:45', 'gather', ['Berkumpul di KLIA', 'Meet at KLIA'], { tz: 'KL' }),
      act('t1b', '20:45', 'flight', ['Penerbangan QR 845', 'Flight QR 845'], { tz: 'KL', fl: 'f1' })]),
    day(2, '2027-03-11', 'madinah', 'madinah', ['Tiba di Madinah', 'Arrive in Madinah'], ['Doha → Madinah', 'Doha → Madinah'], [
      act('t2a', '02:10', 'flight', ['Penerbangan QR 1188', 'Flight QR 1188'], { fl: 'f2' }),
      act('t2b', '04:20', 'land', ['Tiba di Madinah', 'Arrive in Madinah']),
      act('t2c', '06:00', 'hotel', ['Daftar masuk hotel', 'Hotel check-in'], { ap: 1 }),
      act('t2d', '16:00', 'ziarah', ['Ziarah Masjid Nabawi', 'Prophet\'s Mosque visit'], { ap: 1, places: ['nabawi', 'raudhah', 'baqi'] })]),
    day(3, '2027-03-12', 'madinah', 'madinah', ['Ziarah Luar Madinah', 'Outer Madinah'], ['Madinah', 'Madinah'], [
      act('t3a', '08:00', 'ziarah', ['Ziarah luar', 'City tour'], { ap: 1, places: ['quba', 'qiblatain', 'uhud', 'kurma'] })],
      { kid: { mission: [L('Solat di Quba\'', 'Pray at Quba\'')], quiz: [{ q: L('Masjid pertama?', 'First mosque?'), o: [L('Quba\'', 'Quba\''), L('Nabawi', 'Nabawi')], a: 0 }] } }),
    day(4, '2027-03-13', 'madinah', 'madinah', ['Badar (pilihan)', 'Badr (optional)'], ['Madinah · Badar', 'Madinah · Badr'], [
      act('t4a', '08:00', 'ziarah', ['Ziarah Badar', 'Badr visit'], { opt: 1, places: ['badar'] }),
      act('t4b', '', 'free', ['Bebas', 'Free time'])]),
    day(5, '2027-03-14', 'makkah', 'madinah', ['Ke Makkah', 'To Makkah'], ['Madinah → Makkah', 'Madinah → Makkah'], [
      act('t5a', '09:00', 'bus', ['Bas ke Makkah (miqat Bir Ali)', 'Coach to Makkah (Bir Ali miqat)'], { ap: 1 }),
      act('t5b', '15:00', 'hotel', ['Daftar masuk Makkah', 'Makkah check-in'], { ap: 1 }),
      act('t5c', '21:00', 'umrah', ['Umrah', 'Umrah'], { ap: 1, places: ['kaabah', 'safa-marwah'] })]),
    day(6, '2027-03-15', 'makkah', 'makkah', ['Ziarah Makkah', 'Makkah tour'], ['Makkah', 'Makkah'], [
      act('t6a', '08:00', 'ziarah', ['Ziarah', 'Tour'], { ap: 1, places: ['thur', 'arafah', 'jabal-rahmah', 'mina'] })]),
    day(7, '2027-03-16', 'makkah', 'makkah', ['Taif', 'Taif'], ['Makkah → Taif → Makkah', 'Makkah → Taif → Makkah'], [
      act('t7a', '07:30', 'bus', ['Ke Taif', 'To Taif'], { ap: 1 }),
      act('t7b', '09:30', 'ziarah', ['Lawatan Taif', 'Taif tour'], { ap: 1, places: ['taif-intro', 'ros-taif'] }),
      act('t7c', '18:00', 'umrah', ['Umrah', 'Umrah'], { ap: 1, places: ['kaabah'] })], { wx: 'taif' }),
    day(8, '2027-03-17', 'jeddah', 'makkah', ['Ke Jeddah', 'To Jeddah'], ['Makkah → Jeddah', 'Makkah → Jeddah'], [
      act('t8a', '10:00', 'umrah', ['Tawaf Wada\'', 'Farewell tawaf'], { ap: 1, places: ['kaabah'] }),
      act('t8b', '14:00', 'bus', ['Bas ke Jeddah', 'Coach to Jeddah'], { ap: 1 }),
      act('t8c', '17:00', 'ziarah', ['Corniche Jeddah', 'Jeddah Corniche'], { ap: 1, places: ['ujian-corniche'] }),
      act('t8d', '22:00', 'bus', ['Ke lapangan terbang', 'To the airport'], { ap: 1 })]),
    day(9, '2027-03-18', 'kl', 'kl', ['Pulang', 'Home'], ['Jeddah → KL', 'Jeddah → KL'], [
      act('t9a', '01:30', 'flight', ['Penerbangan SV 9832', 'Flight SV 9832'], { fl: 'f3' }),
      act('t9b', '15:00', 'land', ['Tiba di KLIA', 'Arrive at KLIA'], { tz: 'KL' })])
  ],
  places: {
    custom: [{ id: 'ujian-corniche', grp: 'jd', e: '🌊', f: '', t: L('Corniche Jeddah', 'Jeddah Corniche'), ar: 'كورنيش جدة', ll: [39.105, 21.6],
      lead: L('Pesisir Laut Merah di Jeddah.', 'The Red Sea waterfront in Jeddah.'), see: [L('Masjid Terapung', 'The Floating Mosque')], lesson: [L('Syukuri nikmat laut.', 'Be grateful for the sea.')],
      tip: L('Bawa air.', 'Bring water.'), kid: L('Cari kapal!', 'Spot a ship!') }],
    titleOvr: {}, fotoOvr: {}
  },
  checklist: null,
  kidsDefault: true
};
fs.writeFileSync(path.join(__dirname, 'trip9.json'), JSON.stringify(trip, null, 1));
console.log('trip9.json written');
