'use strict';
/* Jejak Umrah v3 (DIRECT): the trip comes from trip/trip.json (+ trip/media/) in this repo and is embedded in plain
   in index.html as window.TRIP_PLAIN — no group codes, no encryption, no Admin. The multi-group/encrypted engine
   with the Admin lives on in the travelog-umrah repository.
   (Original notes below.)
   Jejak Umrah — canonical build. Node built-ins + an INJECTED `sharp` only, so Jejak Umrah Admin can
     const { build } = require(path.join(repoDir, 'tools/build/index.js'));
     await build(repoDir, { sharp, single, log });
   MANY GROUPS can be live at once. Source: <repo>/admin-data/groups/<slug>/  trip.json · secret.json {"code"} · media/
     trip.json "status":"archived" = not published. Each group's code must be unique.
   Output (default):  <repo>/docs/   index.html (no trip data) · g/<gid>.json per active group (AES-256-GCM, key from the code;
                                      gid = sha256("jejak-umrah/g\0"+code)[0:16], so the public site lists no groups or agencies)
                                      sw.js · manifest.webmanifest · assets.json · version.json · foto/ · icons/ · fonts/ · .nojekyll
   --single:           <repo>/dist/Jejak_Umrah.html (photos/fonts embedded, window.TRIP_ENC_MAP = {gid: encrypted group})
   The agency logo of a group is embedded (data URL) INSIDE its encrypted data — no public logo file.
   Ported from jejak-admin/lib/build.js / build_pwa.py (same image pipeline, BUILD id scheme, assets/version semantics). */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { validate, libraryIndex } = require('./validate');

const APP_NAME = 'Jejak Umrah';
const CORE_PREFIX = 'ju-core-', MEDIA_CACHE = 'ju-media', TRIP_CACHE = 'ju-trip', OCR_CACHE = 'ju-ocr', OCR_VER = '5.1.1';   // same names as Jejak Umrah v1 (phones already have these caches)
const GID_SALT = 'jejak-umrah/g\0';
const KDF_ITER = 150000;
const FONTS = [['Fraunces', 'normal', 500, 'fraunces-latin-500-normal.woff2'], ['Fraunces', 'normal', 700, 'fraunces-latin-700-normal.woff2'], ['Fraunces', 'italic', 500, 'fraunces-latin-500-italic.woff2'],
  ['Source Sans 3', 'normal', 400, 'source-sans-3-latin-400-normal.woff2'], ['Source Sans 3', 'italic', 400, 'source-sans-3-latin-400-italic.woff2'], ['Source Sans 3', 'normal', 600, 'source-sans-3-latin-600-normal.woff2'], ['Source Sans 3', 'normal', 700, 'source-sans-3-latin-700-normal.woff2'],
  ['IBM Plex Mono', 'normal', 500, 'ibm-plex-mono-latin-500-normal.woff2'], ['IBM Plex Mono', 'normal', 600, 'ibm-plex-mono-latin-600-normal.woff2'],
  ['Amiri', 'normal', 400, 'amiri-arabic-400-normal.woff2'], ['Amiri', 'normal', 700, 'amiri-arabic-700-normal.woff2']];
const AMIRI_RANGE = ';unicode-range:U+0600-06FF,U+0750-077F,U+08A0-08FF,U+FB50-FDFF,U+FE70-FEFF';
const ICONS = [['icon-192.png', 192, false], ['icon-512.png', 512, false], ['maskable-512.png', 512, true], ['apple-touch-icon.png', 180, true], ['favicon-32.png', 32, false]];
const THUMB = 160;

/* ---- helpers (Python-compatible text ops, as in the original build) ---- */
const all = (s, a, b) => s.split(a).join(b);
const first = (s, a, b) => { const i = s.indexOf(a); return i < 0 ? s : s.slice(0, i) + b + s.slice(i + a.length); };
const pyRound = x => { const f = Math.floor(x), d = x - f; return d > 0.5 ? f + 1 : d < 0.5 ? f : (f % 2 === 0 ? f : f + 1); };
const h8 = buf => crypto.createHash('sha1').update(buf).digest('hex').slice(0, 10);
function pyDumps(v) {   // json.dumps defaults: ', ' / ': ' separators, ensure_ascii
  if (v === null || v === undefined) return 'null';
  if (typeof v === 'string') return JSON.stringify(v).replace(/[\u007f-￿]/g, c => '\\u' + c.charCodeAt(0).toString(16).padStart(4, '0'));
  if (typeof v === 'number' || typeof v === 'boolean') return JSON.stringify(v);
  if (Array.isArray(v)) return '[' + v.map(pyDumps).join(', ') + ']';
  return '{' + Object.keys(v).filter(k => v[k] !== undefined).map(k => pyDumps(k) + ': ' + pyDumps(v[k])).join(', ') + '}';
}

/* ---- group code + encryption (format: SPEC §2; browser decryptor: tools/build/crypto-ref.js) ---- */
function normCode(code) { return String(code == null ? '' : code).normalize('NFKC').toUpperCase().replace(/[\s\-‐-―−]+/g, ''); }
/* Deterministic by default: salt and IV are HMACs of (normalised code, plaintext), so an unchanged trip gives a
   byte-identical file and the same id (no needless "new trip" on phones). A different plaintext gives a different IV,
   so (key, IV) never repeats with different data. Pass {random:true} for fresh random salt/IV.              */
function encryptTrip(trip, code, { iter = KDF_ITER, random = false, agency } = {}) {
  const c = normCode(code);
  if (c.length < 4) throw new Error('Group code must have at least 4 characters (after removing spaces/dashes)');
  const plain = Buffer.from(JSON.stringify(trip), 'utf8');
  let salt, iv;
  if (random) { salt = crypto.randomBytes(16); iv = crypto.randomBytes(12); }
  else {
    const seed = crypto.createHash('sha256').update('jejak-umrah/v1\0' + c + '\0').update(plain).digest();
    salt = crypto.createHmac('sha256', seed).update('salt').digest().subarray(0, 16);
    iv = crypto.createHmac('sha256', seed).update('iv').digest().subarray(0, 12);
  }
  const key = crypto.pbkdf2Sync(Buffer.from(c, 'utf8'), salt, iter, 32, 'sha256');
  const cip = crypto.createCipheriv('aes-256-gcm', key, iv);
  const ct = Buffer.concat([cip.update(plain), cip.final(), cip.getAuthTag()]);   // WebCrypto layout: ciphertext || 16-byte tag
  const id = crypto.createHash('sha256').update(ct).digest('hex').slice(0, 12);
  const out = { v: 1, kdf: 'PBKDF2-SHA256', iter, salt: salt.toString('base64'), iv: iv.toString('base64'), ct: ct.toString('base64'), id };
  if (agency) out.agency = agency;
  return out;
}
function decryptTripNode(enc, code) {   // Node twin of crypto-ref.js decryptTrip (sync; used by tools)
  const ct = Buffer.from(enc.ct, 'base64');
  const key = crypto.pbkdf2Sync(Buffer.from(normCode(code), 'utf8'), Buffer.from(enc.salt, 'base64'), enc.iter, 32, 'sha256');
  const d = crypto.createDecipheriv('aes-256-gcm', key, Buffer.from(enc.iv, 'base64'));
  d.setAuthTag(ct.subarray(ct.length - 16));
  return JSON.parse(Buffer.concat([d.update(ct.subarray(0, ct.length - 16)), d.final()]).toString('utf8'));
}

/* ---- repo inputs ---- */
function paths(repoDir) {
  const R = path.resolve(repoDir);
  return { R, S: path.join(R, 'src'), A: path.join(R, 'admin-data'), M: path.join(R, 'admin-data', 'media'), F: path.join(R, 'media', 'foto') };
}
function readOrder(R) {
  const o = JSON.parse(fs.readFileSync(path.join(R, 'tools/build/order.json'), 'utf8'));
  const js = Array.isArray(o) ? o : o.js;
  if (!Array.isArray(js) || !js.length) throw new Error('tools/build/order.json: "js" list is empty');
  return js;
}
const groupId = code => crypto.createHash('sha256').update(GID_SALT + normCode(code)).digest('hex').slice(0, 16);
function groupPaths(repoDir, slug) {
  const g = path.join(paths(repoDir).A, 'groups', slug);
  return { dir: g, trip: path.join(g, 'trip.json'), secret: path.join(g, 'secret.json'), media: path.join(g, 'media') };
}
function listGroups(repoDir) {
  const G = path.join(paths(repoDir).A, 'groups');
  if (!fs.existsSync(G)) return [];
  return fs.readdirSync(G, { withFileTypes: true }).filter(d => d.isDirectory() && fs.existsSync(path.join(G, d.name, 'trip.json'))).map(d => d.name).sort();
}
function readJSON(f) { return JSON.parse(fs.readFileSync(f, 'utf8').replace(/^\uFEFF/, '')); }
/* [{slug, trip, code, media, active}] — admin-data/groups/*; an old single admin-data/trip.json counts as group "default" */
function loadGroups(repoDir) {
  const { A, M, R } = paths(repoDir);
  const DT = path.join(R, 'trip', 'trip.json');
  if (fs.existsSync(DT)) return [{ slug: 'jejak', trip: readJSON(DT), code: 'DIRECT', media: path.join(R, 'trip', 'media'), active: true }];
  const out = listGroups(repoDir).map(slug => { const P = groupPaths(repoDir, slug); const trip = readJSON(P.trip);
    return { slug, trip, code: fs.existsSync(P.secret) ? readJSON(P.secret).code || null : null, media: P.media, active: trip.status !== 'archived' }; });
  if (!out.length && fs.existsSync(path.join(A, 'trip.json'))) {
    const trip = readJSON(path.join(A, 'trip.json')); const sf = path.join(A, 'secret.json');
    out.push({ slug: 'default', trip, code: fs.existsSync(sf) ? readJSON(sf).code || null : null, media: M, active: trip.status !== 'archived' });
  }
  return out;
}
function readTrip(repoDir, slug) { const g = loadGroups(repoDir); const x = slug ? g.find(z => z.slug === slug) : g[0]; if (!x) throw new Error('No group found in admin-data/groups'); return x.trip; }
function readCode(repoDir, slug) { const g = loadGroups(repoDir); const x = slug ? g.find(z => z.slug === slug) : g[0]; return x ? x.code : null; }

/* Photos the published site needs: built-in photos of places referenced by any activity (fotoOvr applied),
   every custom place photo (from admin-data/media), and the atlas maps (peta-*.jpg).
   Returns [{f, src}] sorted by f.                                                                         */
function usedFotos(repoDir, trip, mediaDir) {
  const { R, S, F } = paths(repoDir); const M = mediaDir || paths(repoDir).M;
  const lib = libraryIndex(R);
  const ovr = (trip.places && trip.places.fotoOvr) || {};
  const custom = (trip.places && trip.places.custom) || [];
  const ids = new Set();
  for (const d of trip.days || []) for (const a of d.acts || []) for (const p of a.places || []) ids.add(p);
  const want = new Map();
  const srcOf = f => fs.existsSync(path.join(F, f)) ? path.join(F, f) : path.join(M, f);
  for (const id of ids) {
    if (!lib.has(id)) continue;
    const f = id in ovr ? ovr[id] : lib.get(id);
    if (f) want.set(f, srcOf(f));
  }
  for (const c of custom) if (c && c.f) want.set(c.f, path.join(M, c.f));
  const atlas = fs.existsSync(path.join(S, 'data_atlas.js')) ? fs.readFileSync(path.join(S, 'data_atlas.js'), 'utf8') : '';
  for (const a of atlas.matchAll(/"img":"([^"]+)"/g)) want.set(a[1], path.join(F, a[1]));
  return [...want.keys()].sort().map(f => ({ f, src: want.get(f) }));
}

/* Strings that identify THIS group and must never appear in plain in the published output. */
function secretNeedles(trip) {
  const T = trip.trip || {}, n = new Set();
  const add = s => { s = String(s || '').trim(); if (s.length >= 4) n.add(s); };
  for (const f of T.flights || []) { add(f.no); add(String(f.no || '').replace(/\s+/g, '')); add(f.pnr); }
  for (const h of T.hotels || []) { add(h.name); add(h.phone); }
  for (const k of ['mutawwif', 'rep']) if (T[k]) { add(T[k].name); add(T[k].phone); }
  return [...n];
}
function findLeaks(text, needles) { return needles.filter(s => text.includes(s)); }

async function build(repoDir, opts = {}) {
  const sharp = opts.sharp;
  if (!sharp) throw new Error('build(): pass { sharp } (the image library is injected by the caller)');
  if (typeof sharp.cache === 'function') sharp.cache(false);
  const log = opts.log || (() => {});
  const t0 = Date.now();
  const { R, S } = paths(repoDir);
  const rd = f => fs.readFileSync(path.join(S, f), 'utf8').replace(/\r\n?/g, '\n');

  /* groups: validate every ACTIVE group, codes present + unique */
  const groups = (opts.groups || loadGroups(R)).filter(g => g.active !== false);
  const seen = new Map();
  for (const g of groups) {
    if (!g.code || normCode(g.code).length < 4) throw Object.assign(new Error(`Group "${g.slug}" has no group code (at least 4 characters) — set it in the Group tab, or archive the group`), { group: g.slug });
    const errors = validate(g.trip, { repoDir: R, mediaDir: g.media });
    if (errors.length) { const e = new Error(`Group "${g.slug}": trip.json has ${errors.length} error(s):\n` + errors.slice(0, 20).map(x => `  ${x.path}: ${x.msg}`).join('\n')); e.errors = errors; e.group = g.slug; throw e; }
    const k = normCode(g.code); if (seen.has(k)) throw Object.assign(new Error(`Groups "${seen.get(k)}" and "${g.slug}" have the same code — every group needs its own code`), { group: g.slug });
    seen.set(k, g.slug);
  }

  const APP_VER = (rd('core.js').match(/const APP_VER\s*=\s*['"]([^'"]+)['"]/) || [])[1];
  if (!APP_VER) throw new Error('APP_VER not found in src/core.js');
  const JS = readOrder(R);
  const missingJs = JS.filter(f => !fs.existsSync(path.join(S, f)));
  if (missingJs.length) throw new Error('tools/build/order.json lists missing src files: ' + missingJs.join(', '));
  const js = JS.map(rd).join('\n');

  /* app icon: always the Jejak Umrah logo (agency logos live inside each group's encrypted data) */
  const DEF_LOGO = path.join(R, 'media/icon/logo.png');
  const LOGO = fs.existsSync(DEF_LOGO) ? DEF_LOGO : null;
  const logoBytes = LOGO ? fs.readFileSync(LOGO) : Buffer.alloc(0);
  const tuned = !!LOGO;   // default logo: frame-aware crop
  const color = '#1F4D3A';
  const rgb = { r: parseInt(color.slice(1, 3), 16), g: parseInt(color.slice(3, 5), 16), b: parseInt(color.slice(5, 7), 16) };

  /* ---- images ---- */
  const LZ = { kernel: 'lanczos3', fastShrinkOnLoad: false };
  async function jpg(p, mw, q = 72) {
    return sharp(p, { failOn: 'none' }).rotate().removeAlpha()   // rotate(): honour EXIF orientation (phone photos)
      .resize({ width: mw, withoutEnlargement: true, ...LZ }).jpeg({ quality: q, progressive: true, optimiseCoding: true }).toBuffer();
  }
  const full = (p, f, single) => f.startsWith('peta-') ? jpg(p, single ? 1100 : 1200) : jpg(p, 800, 70);
  async function thumb(p) {
    return sharp(p, { failOn: 'none' }).rotate().removeAlpha().resize(THUMB, THUMB, { ...LZ, fit: 'cover', position: 'centre' })
      .jpeg({ quality: 70, optimiseCoding: true }).toBuffer();
  }
  const rrect = (W, H, r) => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><rect x="0" y="0" width="${W}" height="${H}" rx="${r}" ry="${r}" fill="#fff"/></svg>`);
  async function iconBuf(size, maskable) {
    if (!LOGO) return drawnIcon(size, maskable);
    if (tuned) {   // the default green-gold logo: crop inside the gold frame / round off the white corners
      const N = (await sharp(LOGO).metadata()).width;
      let buf;
      if (maskable) {
        const k = pyRound(N * 36 / 1254), Mm = N - 2 * k;
        buf = await sharp(LOGO).ensureAlpha().extract({ left: k, top: k, width: Mm, height: Mm })
          .composite([{ input: rrect(Mm, Mm, pyRound(N * 300 / 1254)), blend: 'dest-in' }]).png().toBuffer();
        buf = await sharp(buf).flatten({ background: { r: 2, g: 30, b: 33 } }).png().toBuffer();
      } else {
        buf = await sharp(LOGO).ensureAlpha().composite([{ input: rrect(N, N, pyRound(N * 350 / 1254)), blend: 'dest-in' }]).png().toBuffer();
      }
      return sharp(buf).resize(size, size, LZ).png().toBuffer();
    }
    if (!maskable) return sharp(LOGO).ensureAlpha().resize(size, size, { ...LZ, fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toBuffer();
    const inner = Math.round(size * 0.72);   // maskable safe zone (inner 80% circle)
    const logo = await sharp(LOGO).ensureAlpha().resize(inner, inner, { ...LZ, fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toBuffer();
    return sharp({ create: { width: size, height: size, channels: 4, background: { ...rgb, alpha: 1 } } })
      .composite([{ input: logo, gravity: 'centre' }]).png().toBuffer();
  }
  function drawnIcon(size, maskable) {   // fallback when there is no logo at all
    const W = 1024, cx = W / 2, R1 = W * (maskable ? .34 : .40), R2 = R1 * .72;
    const pts = Array.from({ length: 16 }, (_, i) => { const a = Math.PI / 8 * i - Math.PI / 2, r = i % 2 ? R2 : R1; return [cx + r * Math.cos(a), cx + r * Math.sin(a)]; });
    const poly = pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${W}"><rect width="${W}" height="${W}" rx="${maskable ? 0 : W * .22}" fill="${color}"/>
<polygon points="${poly}" fill="rgb(217,180,91)"/><circle cx="${cx}" cy="${cx}" r="${R1 * .36}" fill="${color}"/><circle cx="${cx}" cy="${cx}" r="${R1 * .17}" fill="rgb(244,236,221)"/></svg>`;
    return sharp(Buffer.from(svg)).resize(size, size, LZ).png().toBuffer();
  }
  async function iconFile(name, size, mk) {
    let im = sharp(await iconBuf(size, mk));
    if (name === 'apple-touch-icon.png') return im.flatten({ background: '#ffffff' }).png({ compressionLevel: 9 }).toBuffer();
    if (size >= 192) return im.png({ palette: true, quality: 100, dither: 1, compressionLevel: 9 }).toBuffer();
    return im.png({ compressionLevel: 9 }).toBuffer();
  }

  const fm = new Map(); for (const g of groups) for (const x of usedFotos(R, g.trip, g.media)) if (!fm.has(x.f)) fm.set(x.f, x.src);
  if (!groups.length) for (const x of usedFotos(R, { days: [] })) fm.set(x.f, x.src);   // atlas maps only
  const fotos = [...fm.keys()].sort().map(f => ({ f, src: fm.get(f) }));
  const fontCss = prefix => FONTS.map(([f, s, w, fn]) => `@font-face{font-family:'${f}';font-style:${s};font-weight:${w};src:url(${prefix(fn)}) format('woff2');font-display:swap${f === 'Amiri' ? AMIRI_RANGE : ''}}`).join('');
  const setTheme = html => html.replace(/(<meta name="theme-color" content=")[^"]*(")/, `$1${color}$2`);
  /* encrypt each group; agency logo → small PNG data URL inside the encrypted trip */
  const encs = []; let tripPlain = null;
  for (const g of groups) {
    const t = JSON.parse(JSON.stringify(g.trip)); const ag = t.agency || (t.agency = {});
    const lf = ag.logo && fs.existsSync(path.join(g.media, ag.logo)) ? path.join(g.media, ag.logo) : null;
    if (lf) ag.logoData = 'data:image/png;base64,' + (await sharp(lf).ensureAlpha().resize(192, 192, { ...LZ, fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } }).png({ compressionLevel: 9 }).toBuffer()).toString('base64');
    tripPlain = t;
    const enc = { id: crypto.createHash('sha256').update(JSON.stringify(t)).digest('hex').slice(0, 12) };
    encs.push({ slug: g.slug, gid: groupId(g.code), enc, title: (g.trip.trip && g.trip.trip.title && g.trip.trip.title.bm) || g.slug, start: g.trip.trip && g.trip.trip.start, agency: ag.short || ag.name || '' });
  }
  if (groups.length !== 1) throw new Error('Jejak Umrah (direct) needs exactly one trip: trip/trip.json');
  const plainJs = 'window.TRIP_PLAIN=' + JSON.stringify(tripPlain).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029') + ';';
  const needles = [];   // direct: trip data is public by design (no leak guard)
  const leakCheck = (label, text) => {
    const l = findLeaks(text, needles);
    if (l.length && !opts.allowLeak) throw new Error(`Plain trip data found in ${label}: ${l.map(s => JSON.stringify(s)).join(', ')} — remove it from src/ (trip data must come only from trip.enc.json)`);
    return l;
  };
  const leaks = [];
  leakCheck('src/ (index.html, style.css or a JS file in order.json)', js + rd('index.html') + rd('style.css'));   // abort before docs/ is touched

  /* ---------- single file ---------- */
  if (opts.single) {
    const emb = { foto: {}, thumb: {} };
    const b64 = (b, t = 'image/jpeg') => `data:${t};base64,` + b.toString('base64');
    const agencyIcon = await sharp(await iconBuf(256, false)).png().toBuffer();
    emb.logo = b64(agencyIcon, 'image/png');
    for (const { f, src } of fotos) {
      if (!fs.existsSync(src)) continue;
      emb.foto[f] = b64(await full(src, f, true));
      if (!f.startsWith('peta-')) emb.thumb[f] = b64(await thumb(src));
      log('foto ' + f);
    }
    const css = all(rd('style.css'), '/*__FONTFACE__*/', fontCss(fn => 'data:font/woff2;base64,' + fs.readFileSync(path.join(R, 'media/font', fn)).toString('base64')));
    const html = setTheme(all(all(all(rd('index.html'), '/*__CSS__*/', css), '/*__EMBED__*/', 'window.NO_PWA=1;window.EMBED=' + pyDumps(emb) + ';' + plainJs), '/*__JS__*/', js));
    leaks.push(...leakCheck('dist html', html));
    const outDir = opts.out ? path.resolve(opts.out) : path.join(R, 'dist'); fs.mkdirSync(outDir, { recursive: true });
    const out = path.join(outDir, 'Jejak_Umrah.html'); fs.writeFileSync(out, html, 'utf8');
    const message = `${out} ${Math.round(Buffer.byteLength(html) / 1024)} KB · ${Object.keys(emb.foto).length} foto + ${Object.keys(emb.thumb).length} lakaran · ${encs.length} rombongan`;
    log(message);
    return { single: true, out, groups: encs.map(({ enc, ...x }) => ({ ...x, id: enc.id })), message, leaks, ms: Date.now() - t0 };
  }

  /* ---------- docs/ (GitHub Pages) ---------- */
  const D = opts.out ? path.resolve(opts.out) : path.join(R, 'docs');
  if (!opts.out && path.basename(D) !== 'docs') throw new Error('Refusing to clear ' + D);
  if (fs.existsSync(D)) fs.rmSync(D, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
  for (const d of ['foto', 'foto/t', 'icons', 'fonts']) fs.mkdirSync(path.join(D, d), { recursive: true });
  const assets = [];
  const add = (rel, data) => { fs.writeFileSync(path.join(D, rel), data); assets.push({ p: rel, s: data.length, h: h8(data) }); };
  const missing = [];
  let n = 0;
  for (const { f, src } of fotos) {
    if (!fs.existsSync(src)) { missing.push(f); continue; }
    add('foto/' + f, await full(src, f, false));
    if (!f.startsWith('peta-')) add('foto/t/' + f, await thumb(src));
    log(`foto ${++n}/${fotos.length} ${f}`);
  }
  for (const [name, sz, mk] of ICONS) fs.writeFileSync(path.join(D, 'icons', name), await iconFile(name, sz, mk));
  for (const f of FONTS.map(x => x[3]).concat(['OFL.txt'])) fs.copyFileSync(path.join(R, 'media/font', f), path.join(D, 'fonts', f));
  // enjin OCR (Tesseract.js) — dimuat turun oleh telefon sekali sahaja bila mula guna Simpanan dokumen; gambar tidak keluar dari telefon
  const OCR_DIR = path.join(D, 'ocr', OCR_VER); fs.mkdirSync(OCR_DIR, { recursive: true });
  for (const f of fs.readdirSync(path.join(R, 'vendor/ocr'))) fs.copyFileSync(path.join(R, 'vendor/ocr', f), path.join(OCR_DIR, f));

  const encTexts = [];

  const css = all(rd('style.css'), '/*__FONTFACE__*/', fontCss(fn => 'fonts/' + fn));
  const tmp = setTheme(all(all(rd('index.html'), '/*__CSS__*/', css), '/*__JS__*/', js));
  /* BUILD changes with the app code, the icon source and the trip (so phones pick up new photos/icons via the SW update). */
  const BUILD = `${APP_VER}.${h8(Buffer.concat([Buffer.from(tmp, 'utf8'), Buffer.from(plainJs, 'utf8'), logoBytes, Buffer.from(fotos.map(x => x.f).join('|'))])).slice(0, 6)}`;   // trip edits reach phones via g/*.json, not a new build
  const head = `<link rel="manifest" href="manifest.webmanifest">
<link rel="apple-touch-icon" href="icons/apple-touch-icon.png">
<link rel="icon" type="image/png" sizes="32x32" href="icons/favicon-32.png">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="default">
<meta name="apple-mobile-web-app-title" content="${APP_NAME}">
</head>`;
  const html = first(all(tmp, '/*__EMBED__*/', `window.APP_BUILD="${BUILD}";` + plainJs), '</head>', head);
  fs.writeFileSync(path.join(D, 'index.html'), html, 'utf8');
  const man = { name: APP_NAME, short_name: APP_NAME, description: 'Teman perjalanan umrah — jadual, tempat ziarah, senarai semak & mod anak. Boleh digunakan tanpa internet.',
    lang: 'ms', start_url: './', scope: './', id: './', display: 'standalone', orientation: 'portrait', background_color: '#F4ECDD', theme_color: color,
    icons: [{ src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' }, { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' }, { src: 'icons/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }],
    categories: ['travel', 'lifestyle'] };
  const manText = JSON.stringify(man, null, 1);
  fs.writeFileSync(path.join(D, 'manifest.webmanifest'), manText, 'utf8');
  const assetsText = pyDumps({ build: BUILD, files: assets });
  fs.writeFileSync(path.join(D, 'assets.json'), assetsText);
  const versionText = pyDumps({ build: BUILD, app: APP_VER });
  fs.writeFileSync(path.join(D, 'version.json'), versionText);
  fs.writeFileSync(path.join(D, '.nojekyll'), '');
  // borang Kiriman doa (halaman berasingan; kripto sama dengan app; URL Apps Script dari src/data_doa_cfg.js)
  const doaApi = (/DOA_API_URL\s*=\s*'([^']*)'/.exec(rd('data_doa_cfg.js')) || [])[1] || '';
  fs.writeFileSync(path.join(D, 'doa.html'), rd('doa_page.html').replace('/*__DOA_CRYPTO__*/', () => rd('doa_crypto.js')).replace('__DOA_API__', () => doaApi), 'utf8');
  const CORE = ['./', 'index.html', 'manifest.webmanifest', 'assets.json', 'version.json']
    .concat(FONTS.map(x => 'fonts/' + x[3]), ICONS.map(x => 'icons/' + x[0]), fotos.filter(x => x.f.startsWith('peta-') && !missing.includes(x.f)).map(x => 'foto/' + x.f));
  const sw = `/* ${APP_NAME} service worker — generated by tools/build/index.js */
const BUILD='${BUILD}';
const CORE_CACHE='${CORE_PREFIX}'+BUILD, MEDIA_CACHE='${MEDIA_CACHE}', TRIP_CACHE='${TRIP_CACHE}', OCR_CACHE='${OCR_CACHE}';
const CORE=${pyDumps(CORE)};
self.addEventListener('install',e=>{ e.waitUntil(caches.open(CORE_CACHE).then(c=>c.addAll(CORE.map(u=>new Request(u,{cache:'reload'}))))); });   // tiada skipWaiting: app hantar SKIP_WAITING bila terbiar
self.addEventListener('activate',e=>{ e.waitUntil((async()=>{ for(const k of await caches.keys()) if(k.startsWith('${CORE_PREFIX}') && k!==CORE_CACHE) await caches.delete(k); await self.clients.claim(); })()); });
self.addEventListener('message',e=>{ if(e.data==='SKIP_WAITING') self.skipWaiting(); });
self.addEventListener('notificationclick',e=>{ e.notification.close(); e.waitUntil(self.clients.matchAll({type:'window'}).then(l=>l.length?l[0].focus():self.clients.openWindow('./'))); });
self.addEventListener('fetch',e=>{
  const req=e.request; if(req.method!=='GET') return;
  const url=new URL(req.url); if(url.origin!==location.origin) return;
  const p=url.pathname;
  if(/\\/(assets|version)\\.json$/.test(p)){ e.respondWith(fetch(req,{cache:'no-store'}).catch(()=>caches.match(req,{ignoreSearch:true}))); return; }
  if(/\\/g\\/[0-9a-f]{16}\\.json$/.test(p)){   // group data: network-first; the fresh copy is kept (own cache, survives app updates) for offline use
    e.respondWith((async()=>{ const c=await caches.open(TRIP_CACHE), key=new Request(url.origin+p);
      try{ const r=await fetch(req,{cache:'no-store'}); if(r.ok && r.status===200) await c.put(key,r.clone()); else if(r.status===404) await c.delete(key); return r; }
      catch(x){ return (await c.match(key)) || new Response('',{status:504}); } })()); return;
  }
  if(/\\/ocr\\//.test(p)){   // enjin OCR: simpan sekali, guna offline (cache sendiri, kekal walaupun app dikemas kini)
    e.respondWith((async()=>{ const c=await caches.open(OCR_CACHE); const hit=await c.match(url.pathname); if(hit) return hit;
      const r=await fetch(req); if(r.ok && r.status===200) await c.put(url.pathname, r.clone()); return r; })()); return;
  }
  if(/\\/foto\\//.test(p)){
    e.respondWith((async()=>{ const c=await caches.open(MEDIA_CACHE); const hit=await c.match(req,{ignoreSearch:true,ignoreVary:true}); if(hit) return hit;
      try{ const r=await fetch(req); if(r.ok && r.status===200) c.put(new Request(url.pathname),r.clone()); return r; }catch(x){ return new Response('',{status:504}); } })()); return;
  }
  // borang Kiriman doa (doa.html) ialah halaman lain — JANGAN ganti dengan app (dulu pautan doa terbuka sebagai app di telefon yang pernah buka Jejak Umrah)
  if(req.mode==='navigate' && /\\/doa\\.html$/.test(url.pathname)){ e.respondWith(fetch(req).catch(()=>caches.match(req,{ignoreSearch:true}).then(r=>r||new Response('<meta charset=utf-8><p style="font:16px sans-serif;padding:24px">Tiada internet — borang doa perlukan internet. / No internet — the prayer form needs a connection.</p>',{headers:{'Content-Type':'text/html; charset=utf-8'}})))); return; }
  if(req.mode==='navigate'){ e.respondWith(caches.match('index.html',{cacheName:CORE_CACHE}).then(r=>r||fetch(req)).catch(()=>caches.match('./'))); return; }
  e.respondWith(caches.match(req,{ignoreSearch:true}).then(r=>r||fetch(req)));
});
`;
  try { new Function(sw); } catch (e) { throw new Error('sw.js syntax error: ' + e.message); }   // jangan terbitkan service worker yang rosak
  fs.writeFileSync(path.join(D, 'sw.js'), sw, 'utf8');
  for (const [label, text] of [['docs/index.html', html], ['docs/sw.js', sw], ['docs/manifest.webmanifest', manText], ['docs/assets.json', assetsText], ['docs/version.json', versionText], ...encTexts])
    leaks.push(...leakCheck(label, text));

  const tot = assets.reduce((a, x) => a + x.s, 0), nt = assets.filter(a => a.p.startsWith('foto/t/')).length;
  const message = `docs/ siap · build ${BUILD} · ${encs.length} rombongan aktif · index ${Math.round(Buffer.byteLength(html) / 1024)} KB · ${assets.length - nt} foto + ${nt} lakaran ${(tot / 1e6).toFixed(1)} MB · tiada fail: [${missing.join(', ')}]`;
  log(message);
  return { out: D, build: BUILD, app: APP_VER, groups: encs.map(({ enc, ...x }) => ({ ...x, id: enc.id })), fotos: assets.length - nt, thumbs: nt, bytes: tot, missing, leaks, message, ms: Date.now() - t0 };
}

module.exports = { build, validate, staticLists: (r)=>require('./validate').staticLists(r), encryptTrip, decryptTripNode, normCode, groupId, groupPaths, listGroups, loadGroups, readTrip, readCode, readOrder, usedFotos, secretNeedles, libraryIndex,
  pyDumps, FONTS, APP_NAME, CORE_PREFIX, MEDIA_CACHE, TRIP_CACHE, KDF_ITER, FEAT_KEYS: require('./validate').FEAT_KEYS };
