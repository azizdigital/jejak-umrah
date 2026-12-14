'use strict';
/* Jejak Umrah — trip.json validator (SPEC §1).  Node built-ins only.
     validate(trip, ctx?) -> [{path, msg}]   ([] = valid)
   ctx (all optional):
     repoDir   repo root (default: two levels above this file) — used to read the built-in place library
     mediaDir  admin media folder (default <repoDir>/admin-data/media) — custom photos + agency logo must exist here
     library   Set of built-in place ids (default: parsed from src/data_ziarah1-3.js + src/data_places.js)
     checkFiles false to skip all file-existence checks (e.g. validating in a renderer without fs paths)   */
const fs = require('fs');
const path = require('path');

/* Lists come from the PWA's own src/data_static.js so the validator, admin and runtime never drift. */
const vm = require('vm');
const DEF = { TZ: { KSA: 3, KL: 8 }, CITIES: ['kl', 'jeddah', 'makkah', 'madinah', 'taif', 'badar', 'transit'],
  PRAY: ['kl', 'jeddah', 'makkah', 'madinah', 'taif', 'badar'],
  ACT_KINDS: ['gather', 'flight', 'land', 'bus', 'hotel', 'ibadah', 'umrah', 'miqat', 'ziarah', 'hike', 'free', 'makan', 'rehat', 'other'] };
function staticLists(repoDir) {
  try {
    const src = fs.readFileSync(path.join(repoDir || path.join(__dirname, '..', '..'), 'src', 'data_static.js'), 'utf8').replace(/^(const|let) /gm, 'var ');
    const ctx = { L: (bm, en) => ({ bm, en }), console }; vm.createContext(ctx); vm.runInContext(src, ctx, { timeout: 2000 });
    const TZ = ctx.TZ && typeof ctx.TZ === 'object' ? { ...ctx.TZ } : DEF.TZ;
    const cityKeys = ctx.CITY ? Object.keys(ctx.CITY) : DEF.PRAY;
    const CITIES = [...new Set([...cityKeys, ...Object.keys(ctx.CITY_EXTRA || {}), 'transit'])];
    const ACT_KINDS = ctx.ACT_KIND ? Object.keys(ctx.ACT_KIND) : DEF.ACT_KINDS;
    return { TZ, CITIES, PRAY: cityKeys, ACT_KINDS };
  } catch (e) { return { ...DEF }; }
}
let { TZ, CITIES, PRAY, ACT_KINDS } = staticLists();
const CONTACT_KINDS = ['agency', 'emb', 'emerg', 'other'];
/* app features the admin can switch per group (src/core.js FEAT_KEYS must match) */
const FEAT_KEYS = ['til', 'route', 'cd', 'lesson', 'jurnal', 'tasbih', 'card', 'qr', 'fx', 'loc', 'doa'];
const LIB_FILES = ['data_ziarah1.js', 'data_ziarah2.js', 'data_ziarah3.js', 'data_places.js'];

const isObj = v => v && typeof v === 'object' && !Array.isArray(v);
const isDate = s => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) && !isNaN(Date.parse(s + 'T00:00:00Z')) && new Date(s + 'T00:00:00Z').toISOString().slice(0, 10) === s;
const isHM = s => typeof s === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(s);
const isHex = s => typeof s === 'string' && /^#([0-9a-fA-F]{6}|[0-9a-fA-F]{3})$/.test(s);
const addDays = (iso, n) => { const d = new Date(iso + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const isFile = name => typeof name === 'string' && name.length > 0 && !/[\\/]|^\.\.?$/.test(name);

/* Built-in place library: id -> photo file (as written in the source, before fotoOvr). Regex, same as the build. */
function libraryIndex(repoDir) {
  const S = path.join(repoDir, 'src');
  const src = LIB_FILES.map(f => { try { return fs.readFileSync(path.join(S, f), 'utf8'); } catch (e) { return ''; } }).join('\n');
  const map = new Map();
  for (const m of src.matchAll(/Z\(\{\s*id:\s*['"]([^'"]+)['"]/g)) map.set(m[1], '');
  for (const m of src.matchAll(/Z\(\{\s*id:\s*['"]([^'"]+)['"][^\n]*?\bf:\s*['"]([^'"]*)['"]/g)) map.set(m[1], m[2]);
  return map;
}

function validate(trip, ctx = {}) {
  const E = [];
  const err = (p, msg) => E.push({ path: p, msg });
  const repoDir = path.resolve(ctx.repoDir || path.join(__dirname, '..', '..'));
  ({ TZ, CITIES, PRAY, ACT_KINDS } = staticLists(repoDir));
  const mediaDir = ctx.mediaDir || path.join(repoDir, 'admin-data', 'media');
  const checkFiles = ctx.checkFiles !== false;
  const lib = ctx.library ? new Set(ctx.library) : new Set(libraryIndex(repoDir).keys());
  const mediaHas = f => !checkFiles || fs.existsSync(path.join(mediaDir, f));
  const text = (v, p, required = true) => {   // {bm,en}; bm required, en optional (falls back to bm)
    if (typeof v === 'string') { if (required && !v.trim()) err(p, 'required text is empty'); return; }
    if (!isObj(v)) { if (required || v != null) err(p, 'expected {bm,en} text'); return; }
    if (typeof v.bm !== 'string' || (required && !v.bm.trim())) err(p + '.bm', required ? 'Malay (BM) text is required' : 'expected a string');
    if (v.en != null && typeof v.en !== 'string') err(p + '.en', 'expected a string');
  };
  const optText = (v, p) => { if (v != null) text(v, p, false); };
  const ll = (v, p) => {
    if (v == null) return;
    if (!Array.isArray(v) || v.length !== 2 || !v.every(x => typeof x === 'number' && isFinite(x))) return err(p, 'expected [lon, lat] numbers');
    if (v[0] < -180 || v[0] > 180) err(p + '[0]', 'longitude out of range (-180..180)');
    if (v[1] < -90 || v[1] > 90) err(p + '[1]', 'latitude out of range (-90..90)');
  };
  const tz = (v, p) => { if (!(typeof v === 'string' && v in TZ)) err(p, `unknown time zone "${v}" (known: ${Object.keys(TZ).join(', ')})`); };
  const uniq = (arr, p, what) => { const seen = new Set(); (arr || []).forEach((x, i) => { const id = x && x.id; if (typeof id !== 'string' || !id.trim()) err(`${p}[${i}].id`, `${what} id is required`); else if (seen.has(id)) err(`${p}[${i}].id`, `duplicate ${what} id "${id}"`); else seen.add(id); }); return seen; };

  if (!isObj(trip)) { err('', 'trip.json must be an object'); return E; }
  if (trip.schema !== 1) err('schema', 'schema must be 1');

  /* agency */
  const ag = trip.agency;
  if (!isObj(ag)) err('agency', 'agency block is required');
  else {
    if (typeof ag.name !== 'string' || !ag.name.trim()) err('agency.name', 'agency name is required');
    if (ag.color != null && ag.color !== '' && !isHex(ag.color)) err('agency.color', 'colour must be hex like #1F4D3A');
    if (ag.logo) { if (!isFile(ag.logo)) err('agency.logo', 'logo must be a file name in the group media folder'); else if (!mediaHas(ag.logo)) err('agency.logo', `logo file "${ag.logo}" not found in the group's media folder`); }
  }

  /* trip header */
  const T = trip.trip;
  let flightIds = new Set();
  if (!isObj(T)) err('trip', 'trip block is required');
  else {
    text(T.title, 'trip.title');
    if (!isDate(T.start)) err('trip.start', 'start must be a date YYYY-MM-DD');
    if (!isDate(T.end)) err('trip.end', 'end must be a date YYYY-MM-DD');
    if (isDate(T.start) && isDate(T.end) && T.end < T.start) err('trip.end', 'end is before start');
    if (T.homeTz != null) tz(T.homeTz, 'trip.homeTz');
    for (const k of ['mutawwif', 'rep']) if (T[k] != null && !isObj(T[k])) err('trip.' + k, 'expected {name, phone}');
    if (!Array.isArray(T.flights)) err('trip.flights', 'flights must be a list');
    else {
      flightIds = uniq(T.flights, 'trip.flights', 'flight');
      T.flights.forEach((f, i) => {
        const p = `trip.flights[${i}]`;
        if (!f || typeof f.no !== 'string' || !f.no.trim()) err(p + '.no', 'flight number is required');
        if (!isDate(f && f.date)) err(p + '.date', 'date must be YYYY-MM-DD');
        if (!isHM(f && f.dep)) err(p + '.dep', 'departure time must be HH:MM');
        if (!isHM(f && f.arr)) err(p + '.arr', 'arrival time must be HH:MM');
        tz(f && f.depTz, p + '.depTz'); tz(f && f.arrTz, p + '.arrTz');
        if (f) { optText(f.note, p + '.note'); optText(f.fromT, p + '.fromT'); optText(f.toT, p + '.toT'); }
      });
    }
    if (!Array.isArray(T.hotels)) err('trip.hotels', 'hotels must be a list');
    else {
      uniq(T.hotels, 'trip.hotels', 'hotel');
      T.hotels.forEach((h, i) => {
        const p = `trip.hotels[${i}]`;
        if (!h || typeof h.name !== 'string' || !h.name.trim()) err(p + '.name', 'hotel name is required');
        if (!h || !CITIES.includes(h.city)) err(p + '.city', `unknown city "${h && h.city}"`);
        if (!isDate(h && h.in)) err(p + '.in', 'check-in must be YYYY-MM-DD');
        if (!isDate(h && h.out)) err(p + '.out', 'check-out must be YYYY-MM-DD');
        if (h && isDate(h.in) && isDate(h.out) && h.out < h.in) err(p + '.out', 'check-out is before check-in');
        if (h) { ll(h.ll, p + '.ll'); if (h.area != null && typeof h.area !== 'string') optText(h.area, p + '.area'); optText(h.dist, p + '.dist'); }
      });
    }
    if (T.contacts != null && !Array.isArray(T.contacts)) err('trip.contacts', 'contacts must be a list');
    else (T.contacts || []).forEach((c, i) => {
      const p = `trip.contacts[${i}]`;
      if (!isObj(c)) return err(p, 'expected an object');
      text(c.n, p + '.n');
      if (c.k != null && !CONTACT_KINDS.includes(c.k)) err(p + '.k', `kind must be one of ${CONTACT_KINDS.join('|')}`);
      if (c.tel != null && typeof c.tel !== 'string') err(p + '.tel', 'expected a string');
      optText(c.r, p + '.r');
    });
    optText(T.meetDefault, 'trip.meetDefault');
  }

  /* places (validated before days so custom ids count as known) */
  const P = trip.places == null ? {} : trip.places;
  const known = new Set(lib);
  if (!isObj(P)) err('places', 'places must be an object');
  else {
    if (P.custom != null && !Array.isArray(P.custom)) err('places.custom', 'custom must be a list');
    const ids = uniq(P.custom || [], 'places.custom', 'place');
    let libPhotos = null;
    (P.custom || []).forEach((c, i) => {
      const p = `places.custom[${i}]`;
      if (!isObj(c)) return err(p, 'expected an object');
      if (typeof c.id === 'string' && !/^[a-z0-9-]+$/.test(c.id)) err(p + '.id', 'id may use only a-z, 0-9 and -');
      if (typeof c.id === 'string' && lib.has(c.id)) err(p + '.id', `id "${c.id}" already exists in the built-in library`);
      if (typeof c.grp !== 'string' || !c.grp.trim()) err(p + '.grp', 'group is required');
      text(c.t, p + '.t');
      ll(c.ll, p + '.ll');
      optText(c.lead, p + '.lead'); optText(c.tip, p + '.tip'); optText(c.kid, p + '.kid');
      for (const k of ['see', 'lesson']) if (c[k] != null) { if (!Array.isArray(c[k])) err(`${p}.${k}`, 'expected a list'); else c[k].forEach((x, j) => text(x, `${p}.${k}[${j}]`)); }
      if (c.f) {
        if (!isFile(c.f)) err(p + '.f', 'photo must be a file name in admin-data/media');
        else if (!mediaHas(c.f)) err(p + '.f', `photo "${c.f}" not found in the group's media folder`);
        else if (checkFiles) {
          libPhotos = libPhotos || new Set(fs.existsSync(path.join(repoDir, 'media/foto')) ? fs.readdirSync(path.join(repoDir, 'media/foto')) : []);
          if (libPhotos.has(c.f)) err(p + '.f', `photo name "${c.f}" clashes with a built-in photo — rename it`);
        }
      }
    });
    ids.forEach(i => known.add(i));
    for (const k of ['titleOvr', 'fotoOvr']) {
      const o = P[k]; if (o == null) continue;
      if (!isObj(o)) { err('places.' + k, 'expected an object'); continue; }
      for (const id of Object.keys(o)) {
        if (!known.has(id)) err(`places.${k}.${id}`, `unknown place id "${id}"`);
        if (k === 'titleOvr') text(o[id], `places.titleOvr.${id}`);
        else if (typeof o[id] !== 'string') err(`places.fotoOvr.${id}`, 'expected a photo file name or ""');
        else if (o[id] && checkFiles && !fs.existsSync(path.join(repoDir, 'media/foto', o[id])) && !mediaHas(o[id])) err(`places.fotoOvr.${id}`, `photo "${o[id]}" not found in media/foto or admin-data/media`);
      }
    }
  }

  /* days */
  const D = trip.days;
  if (!Array.isArray(D) || !D.length) { err('days', 'at least one day is required'); return E; }
  const start = T && isDate(T.start) ? T.start : null;
  const actIds = new Set();
  D.forEach((d, i) => {
    const p = `days[${i}]`;
    if (!isObj(d)) return err(p, 'expected an object');
    if (d.n !== i + 1) err(p + '.n', `day number must be ${i + 1}`);
    if (!isDate(d.date)) err(p + '.date', 'date must be YYYY-MM-DD');
    else if (start && d.date !== addDays(start, i)) err(p + '.date', `expected ${addDays(start, i)} (days must be consecutive from trip.start)`);
    if (!CITIES.includes(d.city)) err(p + '.city', `unknown city "${d.city}" (${CITIES.join('|')})`);
    if (!PRAY.includes(d.pray)) err(p + '.pray', `prayer city must be one of ${PRAY.join('|')}`);
    if (d.wx != null && !PRAY.includes(d.wx)) err(p + '.wx', `weather city must be one of ${PRAY.join('|')}`);
    text(d.route, p + '.route');
    optText(d.t, p + '.t'); optText(d.note, p + '.note');
    if (!Array.isArray(d.acts)) err(p + '.acts', 'acts must be a list');
    else d.acts.forEach((a, j) => {
      const q = `${p}.acts[${j}]`;
      if (!isObj(a)) return err(q, 'expected an object');
      if (typeof a.id !== 'string' || !a.id.trim()) err(q + '.id', 'activity id is required');
      else if (actIds.has(a.id)) err(q + '.id', `duplicate activity id "${a.id}"`);
      else actIds.add(a.id);
      if (a.t != null && a.t !== '' && !isHM(a.t)) err(q + '.t', 'time must be HH:MM (or empty)');
      tz(a.tz, q + '.tz');
      if (a.d != null && a.d !== 0 && a.d !== '' && !isDate(a.d)) err(q + '.d', 'date override must be YYYY-MM-DD');
      if (!ACT_KINDS.includes(a.k)) err(q + '.k', `unknown kind "${a.k}"`);
      if (a.fl != null && a.fl !== '' && !flightIds.has(a.fl)) err(q + '.fl', `flight "${a.fl}" does not exist in trip.flights`);
      text(a.title, q + '.title'); optText(a.note, q + '.note');
      if (a.places != null) {
        if (!Array.isArray(a.places)) err(q + '.places', 'expected a list of place ids');
        else a.places.forEach((id, k) => { if (!known.has(id)) err(`${q}.places[${k}]`, `unknown place id "${id}"`); });
      }
    });
    if (d.todo != null) {
      if (!isObj(d.todo)) err(p + '.todo', 'expected {b,d,a}');
      else for (const k of ['b', 'd', 'a']) if (d.todo[k] != null) {
        if (!Array.isArray(d.todo[k])) err(`${p}.todo.${k}`, 'expected a list'); else d.todo[k].forEach((x, j) => text(x, `${p}.todo.${k}[${j}]`));
      }
    }
    if (d.kid != null) {
      if (!isObj(d.kid)) err(p + '.kid', 'expected {mission, quiz}');
      else {
        if (d.kid.mission != null) { if (!Array.isArray(d.kid.mission)) err(p + '.kid.mission', 'expected a list'); else d.kid.mission.forEach((x, j) => text(x, `${p}.kid.mission[${j}]`)); }
        if (d.kid.quiz != null) {
          if (!Array.isArray(d.kid.quiz)) err(p + '.kid.quiz', 'expected a list');
          else d.kid.quiz.forEach((z, j) => {
            const q = `${p}.kid.quiz[${j}]`;
            if (!isObj(z)) return err(q, 'expected an object');
            text(z.q, q + '.q');
            if (!Array.isArray(z.o) || z.o.length < 2) err(q + '.o', 'at least two options are required');
            else z.o.forEach((x, k) => text(x, `${q}.o[${k}]`));
            const n = Array.isArray(z.o) ? z.o.length : 0;
            if (!Number.isInteger(z.a) || z.a < 0 || z.a >= n) err(q + '.a', `answer index must be 0..${Math.max(0, n - 1)}`);
          });
        }
      }
    }
  });
  if (T && isDate(T.end) && isDate(D[D.length - 1].date) && D[D.length - 1].date !== T.end) err(`days[${D.length - 1}].date`, `last day must equal trip.end (${T.end})`);
  if (T && isDate(T.start) && isDate(D[0].date) && D[0].date !== T.start) err('days[0].date', `first day must equal trip.start (${T.start})`);

  if (trip.checklist != null && !isObj(trip.checklist)) err('checklist', 'checklist must be null or an object');
  if (trip.kidsDefault != null && typeof trip.kidsDefault !== 'boolean') err('kidsDefault', 'expected true/false');
  if (trip.status != null && !['active', 'archived'].includes(trip.status)) err('status', 'status must be "active" or "archived"');
  if (trip.features != null) {
    if (!isObj(trip.features)) err('features', 'features must be an object of true/false switches');
    else for (const [k, v] of Object.entries(trip.features)) { if (!FEAT_KEYS.includes(k)) err('features.' + k, `unknown feature (known: ${FEAT_KEYS.join(', ')})`); else if (typeof v !== 'boolean') err('features.' + k, 'expected true/false'); }
  }
  return E;
}

module.exports = { validate, libraryIndex, staticLists, TZ, CITIES, PRAY, ACT_KINDS, CONTACT_KINDS, FEAT_KEYS };
