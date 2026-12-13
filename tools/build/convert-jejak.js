#!/usr/bin/env node
'use strict';
/* One-off, reproducible converter: Jejak Umrah v1.1 JS data  ->  Travelog Umrah trip.json (SPEC §1).
     node tools/build/convert-jejak.js [jejakSrcDir] [outFile]
   defaults: ../jejak-umrah/src (sibling of this repo)  ->  admin-data/trip.json
   Reads data_trip.js (TRIP, DAYS), app_more.js (CONTACTS block only) and data_places.js (TITLE_OVR, FOTO_OVR)
   by evaluating them in a vm sandbox (L() = {bm,en}).
   Conventions chosen for the sample (the runtime derives the rest):
   - contacts[] holds only the "extra" numbers (embassy k:'emb', Saudi emergency k:'emerg', others k:'other').
     The agency group is derived from agency{} + trip.mutawwif + trip.rep, the hotel group from trip.hotels[].
   - acts keep the Jejak kinds (gather, flight, land, bus, hotel, ibadah, umrah, miqat, ziarah, hike, free).
   - each day keeps its title "t":{bm,en} and optional "wx" (weather city when different from pray).       */
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const REPO = path.resolve(__dirname, '../..');
const SRC = path.resolve(process.argv[2] || path.join(REPO, '..', 'jejak-umrah', 'src'));
const OUT = path.resolve(process.argv[3] || path.join(REPO, 'admin-data', 'trip.json'));

const rd = f => fs.readFileSync(path.join(SRC, f), 'utf8');
const L = (bm, en) => ({ bm, en: en ?? bm });
function run(code, expr) {
  const ctx = vm.createContext({ L });
  return vm.runInContext(code + '\n;(' + expr + ')', ctx, { filename: 'jejak-data.js' });
}
function block(src, start, end) {
  const i = src.indexOf(start); if (i < 0) throw new Error('not found: ' + start);
  const j = src.indexOf(end, i); if (j < 0) throw new Error('unterminated: ' + start);
  return src.slice(i, j + end.length);
}

const { TRIP, DAYS } = run(rd('data_trip.js'), '{TRIP, DAYS}');
const CONTACTS = run(block(rd('app_more.js'), 'const CONTACTS = [', '\n];'), 'CONTACTS');
const pl = rd('data_places.js');
const { TITLE_OVR, FOTO_OVR } = run(pl.match(/^const TITLE_OVR = .*$/m)[0] + '\n' + pl.match(/^const FOTO_OVR = .*$/m)[0], '{TITLE_OVR, FOTO_OVR}');

const lo = v => v == null ? { bm: '', en: '' } : typeof v === 'string' ? { bm: v, en: v } : { bm: v.bm ?? '', en: v.en ?? v.bm ?? '' };
const intl = tel => { const t = String(tel || '').trim(); if (!t) return ''; if (t.startsWith('+')) return t; return t.startsWith('0') ? '+60 ' + t.slice(1) : t; };
const all = CONTACTS.flatMap(g => g.items.map(c => ({ ...c, g: g.g })));
const byId = id => all.find(c => c.id === id) || {};

const office = byId('mqkl'), ustaz = byId('ustaz');
const agency = {
  name: 'MUQMEEN Travel & Tours Sdn Bhd', short: 'Muqmeen', logo: 'logo.png', color: '#1F4D3A',
  hotline: intl(office.tel), whatsapp: intl(office.tel2), email: office.mail || '', web: ''
};

const flights = TRIP.flights.map(f => ({
  id: f.id, no: f.no, airline: f.air, from: f.from, to: f.to, fromT: lo(f.fromT), toT: lo(f.toT),
  date: f.date, dep: f.dep, depTz: f.depTz, arr: f.arr, arrTz: f.arrTz, cls: f.cls || '', pnr: f.pnr || '', note: lo(f.note)
}));
const hotelPhone = { mk: byId('htmk').tel, md: byId('htmd').tel };
const hotels = TRIP.hotels.map(h => ({
  id: h.id, city: h.city, name: h.name, ar: h.ar || '', area: lo(h.area), dist: lo(h.dist), ll: h.ll || null,
  phone: hotelPhone[h.id] || '', in: h.in, out: h.out, taxiAr: h.taxiAr || '', q: h.q || '', semak: !!h.semak
}));
const kOf = c => /Konsulat|Kedutaan|KJM/i.test(JSON.stringify(c.g)) ? 'emb' : /Kecemasan/i.test(JSON.stringify(c.g)) ? 'emerg' : 'other';
const contacts = all.filter(c => !['ustaz', 'mqsa', 'mqkl', 'htmk', 'htmd'].includes(c.id)).map(c => {
  const o = { id: c.id, n: lo(c.n), r: lo(c.r), tel: c.tel || '', wa: !!c.wa, k: kOf(c) };
  if (c.mail) o.mail = c.mail;
  return o;
});

const days = DAYS.map(d => {
  const o = { n: d.n, date: d.date, city: d.city, pray: d.pray };
  if (d.wx) o.wx = d.wx;
  Object.assign(o, { t: lo(d.t), route: lo(d.route), note: lo(d.note) });
  o.acts = d.acts.map(a => {
    const x = { id: a.id, t: a.t ?? null, tz: a.tz };
    if (a.d) x.d = a.d;
    if (a.ap) x.ap = 1;
    if (a.opt) x.opt = 1;
    x.k = a.k;
    if (a.fl) x.fl = a.fl;
    x.title = lo(a.title);
    if (a.note) x.note = lo(a.note);
    if (a.places && a.places.length) x.places = [...a.places];
    return x;
  });
  const td = d.todo || {};
  o.todo = { b: (td.b || []).map(lo), d: (td.d || []).map(lo), a: (td.a || []).map(lo) };
  const k = d.kid || {};
  o.kid = { mission: (k.mission || []).map(lo), quiz: (k.quiz || []).map(q => ({ q: lo(q.q), o: q.o.map(lo), a: q.a })) };
  return o;
});

const trip = {
  schema: 1,
  agency,
  trip: {
    title: lo(TRIP.title), start: TRIP.start, end: TRIP.end, homeTz: 'KL',
    mutawwif: { name: TRIP.guide || (typeof ustaz.n === 'string' ? ustaz.n : ''), phone: ustaz.tel || '' },
    rep: { name: '', phone: byId('mqsa').tel || '' },
    flights, hotels, contacts, meetDefault: { bm: '', en: '' }
  },
  days,
  places: {
    custom: [],
    titleOvr: Object.fromEntries(Object.entries(TITLE_OVR).map(([k, v]) => [k, lo(v)])),
    fotoOvr: { ...FOTO_OVR }
  },
  checklist: null,
  kidsDefault: true
};

fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, JSON.stringify(trip, null, 1) + '\n', 'utf8');
console.log(`${OUT}: ${days.length} days, ${flights.length} flights, ${hotels.length} hotels, ${contacts.length} contacts`);
