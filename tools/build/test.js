#!/usr/bin/env node
'use strict';
/* Self-test for the Jejak Umrah build (npm test). Uses the FIRST group in admin-data/groups/ as the sample.
   1. validate(): sample is clean; deliberately broken trips give the expected errors
   2. crypto: Node encryptTrip <-> WebCrypto decryptTrip (tools/build/crypto-ref.js, the browser code) both ways
   3. build (to a temp dir) with TWO groups -> each g/<gid>.json decrypts with its own code to its trip.json (+ embedded logo);
      gid = sha256("jejak-umrah/g\0"+code); no plain trip data or agency names anywhere; SW/cache names; assets.json
   4. --single build -> window.TRIP_ENC_MAP has both groups; no plain trip data
   Env TU_REPO=<dir> runs against another checkout (default: this repo).                                          */
const fs = require('fs');
const os = require('os');
const path = require('path');
const assert = require('assert/strict');
const vm = require('vm');

const REPO = path.resolve(process.env.TU_REPO || path.join(__dirname, '..', '..'));
const B = require(path.join(REPO, 'tools/build/index.js'));
const { validate } = require(path.join(REPO, 'tools/build/validate.js'));
const ref = require(path.join(REPO, 'tools/build/crypto-ref.js'));

let pass = 0, fail = 0;
async function t(name, fn) {
  try { await fn(); pass++; console.log('  ok  ' + name); }
  catch (e) { fail++; console.log('  FAIL ' + name + '\n       ' + String(e && e.message || e).split('\n').join('\n       ')); }
}
const clone = o => JSON.parse(JSON.stringify(o));
const hasErr = (errs, p, re) => errs.some(e => e.path === p && (!re || re.test(e.msg)));
function expectErr(mut, p, re) {
  const x = clone(TRIP); mut(x);
  const errs = validate(x, { repoDir: REPO, mediaDir: MEDIA });
  assert.ok(hasErr(errs, p, re), `expected error at "${p}"${re ? ' ~ ' + re : ''}, got:\n${errs.map(e => e.path + ': ' + e.msg).join('\n') || '(none)'}`);
}
function walk(dir) { return fs.readdirSync(dir, { withFileTypes: true }).flatMap(d => d.isDirectory() ? walk(path.join(dir, d.name)) : [path.join(dir, d.name)]); }

const G0 = B.loadGroups(REPO)[0]; if (!G0) { console.log('No group in admin-data/groups — nothing to test against.'); process.exit(1); }
const TRIP = G0.trip, CODE = G0.code, MEDIA = G0.media;
const NEEDLES = B.secretNeedles(TRIP);

(async () => {
  console.log('validate()');
  await t('sample trip.json is valid', () => assert.deepEqual(validate(TRIP, { repoDir: REPO, mediaDir: MEDIA }), []));
  await t('schema must be 1', () => expectErr(x => { x.schema = 2; }, 'schema'));
  await t('dates must be consecutive', () => expectErr(x => { x.days[3].date = '2026-12-31'; }, 'days[3].date', /consecutive/));
  await t('first day = trip.start', () => expectErr(x => { x.trip.start = '2026-12-26'; }, 'days[0].date'));
  await t('last day = trip.end', () => expectErr(x => { x.trip.end = '2027-01-08'; }, 'days[11].date', /trip\.end/));
  await t('n = index+1', () => expectErr(x => { x.days[2].n = 7; }, 'days[2].n'));
  await t('time HH:MM', () => expectErr(x => { x.days[0].acts[0].t = '25:10'; }, 'days[0].acts[0].t'));
  await t('flight time HH:MM', () => expectErr(x => { x.trip.flights[0].dep = '5pm'; }, 'trip.flights[0].dep'));
  await t('tz in TZ table', () => expectErr(x => { x.days[1].acts[0].tz = 'UTC'; }, 'days[1].acts[0].tz', /time zone/));
  await t('unknown place id', () => expectErr(x => { x.days[1].acts[1].places.push('no-such-place'); }, 'days[1].acts[1].places[6]', /unknown place/));
  await t('custom place id is accepted', () => {
    const x = clone(TRIP); x.places.custom.push({ id: 'my-spot', grp: 'lain', e: '📍', f: '', t: { bm: 'Tempat saya', en: 'My spot' }, ll: [39.1, 21.5] });
    x.days[0].acts[0].places = ['my-spot']; assert.deepEqual(validate(x, { repoDir: REPO, mediaDir: MEDIA }), []);
  });
  await t('custom photo must exist in admin-data/media', () => expectErr(x => { x.places.custom.push({ id: 'my-spot', grp: 'lain', f: 'nope.jpg', t: { bm: 'X' } }); }, 'places.custom[0].f', /not found/));
  await t('flight referenced by act exists', () => expectErr(x => { x.days[0].acts[1].fl = 'zz'; }, 'days[0].acts[1].fl'));
  await t('BM text required', () => expectErr(x => { x.days[4].acts[0].title.bm = ' '; }, 'days[4].acts[0].title.bm'));
  await t('quiz answer index in range', () => expectErr(x => { x.days[0].kid.quiz[0].a = 3; }, 'days[0].kid.quiz[0].a'));
  await t('hex colour', () => expectErr(x => { x.agency.color = 'green'; }, 'agency.color'));
  await t('lat/lon ranges', () => expectErr(x => { x.trip.hotels[0].ll = [39.8, 121.4]; }, 'trip.hotels[0].ll[1]'));
  await t('duplicate act id', () => expectErr(x => { x.days[1].acts[0].id = 'd1a'; }, 'days[1].acts[0].id', /duplicate/));
  await t('agency logo must exist', () => expectErr(x => { x.agency.logo = 'missing.png'; }, 'agency.logo'));
  await t('variable length (3-day trip) is valid', () => {
    const x = clone(TRIP); x.days = x.days.slice(0, 3); x.trip.end = x.days[2].date;
    x.days.forEach(d => d.acts.forEach(a => { if (a.fl === 'ret') delete a.fl; }));
    assert.deepEqual(validate(x, { repoDir: REPO, mediaDir: MEDIA }), []);
  });

  console.log('crypto');
  await t('normCode strips spaces/dashes, uppercases', () => { assert.equal(ref.normCode(' ab-12 3c '), 'AB123C'); assert.equal(B.normCode('ab–123c'), 'AB123C'); });
  const enc = B.encryptTrip(TRIP, CODE);
  await t('format: v/kdf/iter/salt16/iv12/ct=pt+16', () => {
    assert.equal(enc.v, 1); assert.equal(enc.kdf, 'PBKDF2-SHA256'); assert.equal(enc.iter, 150000);
    assert.equal(Buffer.from(enc.salt, 'base64').length, 16); assert.equal(Buffer.from(enc.iv, 'base64').length, 12);
    assert.equal(Buffer.from(enc.ct, 'base64').length, Buffer.byteLength(JSON.stringify(TRIP)) + 16);
  });
  await t('id = first 12 hex of SHA-256(ct bytes) (WebCrypto digest)', async () => {
    const h = Buffer.from(await crypto.subtle.digest('SHA-256', ref.b64ToBytes(enc.ct))).toString('hex');
    assert.equal(enc.id, h.slice(0, 12));
  });
  await t('WebCrypto decryptTrip(Node ciphertext) == trip (code typed loosely)', async () => assert.deepEqual(await ref.decryptTrip(enc, 'mq 27-12'), TRIP));
  await t('wrong code -> BAD_CODE', async () => { await assert.rejects(ref.decryptTrip(enc, 'MQ2713'), e => e.code === 'BAD_CODE'); });
  await t('tampered ct -> BAD_CODE', async () => { const b = ref.b64ToBytes(enc.ct); b[5] ^= 1; await assert.rejects(ref.decryptTrip({ ...enc, ct: ref.bytesToB64(b) }, CODE), e => e.code === 'BAD_CODE'); });
  await t('Node decrypt(WebCrypto ciphertext) == trip', async () => assert.deepEqual(B.decryptTripNode(await ref.encryptTripWeb(TRIP, CODE), CODE), TRIP));
  await t('deterministic: same trip+code -> same id; change -> new id; random option', () => {
    assert.equal(B.encryptTrip(TRIP, CODE).ct, enc.ct);
    const x = clone(TRIP); x.trip.meetDefault.bm = 'Lobi';
    assert.notEqual(B.encryptTrip(x, CODE).id, enc.id);
    assert.notEqual(B.encryptTrip(TRIP, CODE, { random: true }).iv, enc.iv);
  });
  await t('crypto-ref PASTE block runs in a browser-like sandbox', async () => {
    const src = fs.readFileSync(path.join(REPO, 'tools/build/crypto-ref.js'), 'utf8');
    const block = src.slice(src.indexOf('/* ---- PASTE START ---- */'), src.indexOf('/* ---- PASTE END ---- */'));
    const ctx = vm.createContext({ crypto: globalThis.crypto, TextEncoder, TextDecoder, atob, btoa, Uint8Array, JSON, String, Object, Error });
    ctx.globalThis = ctx;
    vm.runInContext(block + ';globalThis.decryptTrip=decryptTrip;', ctx);
    assert.deepEqual(JSON.parse(JSON.stringify(await ctx.decryptTrip(enc, CODE))), TRIP);
  });

  let sharp;
  try { sharp = require(require.resolve('sharp', { paths: [REPO] })); } catch (e) { console.log('  FAIL sharp not installed (npm install)'); fail++; }
  if (sharp) {
    console.log('build (two groups, temp dir)');
    const D = fs.mkdtempSync(path.join(os.tmpdir(), 'ju-docs-'));
    const CODE2 = 'TEST-2222', TRIP2 = clone(TRIP); TRIP2.trip.title = { bm: 'Rombongan ujian', en: 'Test group' };
    const groups = [{ ...G0, active: true }, { slug: 'ujian', trip: TRIP2, code: CODE2, media: MEDIA, active: true }, { slug: 'lama', trip: TRIP2, code: 'OLD-1111', media: MEDIA, active: false }];
    let r;
    await t('build() succeeds', async () => { r = await B.build(REPO, { sharp, out: D, groups }); });
    if (r) {
      const gid1 = B.groupId(CODE), gid2 = B.groupId(CODE2);
      await t('gid = first 16 hex of SHA-256("jejak-umrah/g\\0"+normCode) — same in WebCrypto', async () => {
        const h = Buffer.from(await crypto.subtle.digest('SHA-256', new TextEncoder().encode('jejak-umrah/g\0' + ref.normCode(' ' + CODE.toLowerCase() + ' ')))).toString('hex');
        assert.equal(gid1, h.slice(0, 16));
      });
      await t('one file per ACTIVE group (archived group not published)', () => assert.deepEqual(fs.readdirSync(path.join(D, 'g')).sort(), [gid1 + '.json', gid2 + '.json'].sort()));
      const e1 = JSON.parse(fs.readFileSync(path.join(D, 'g', gid1 + '.json'), 'utf8')), e2 = JSON.parse(fs.readFileSync(path.join(D, 'g', gid2 + '.json'), 'utf8'));
      await t('each group decrypts with its own code only', async () => {
        const a = await ref.decryptTrip(e1, CODE); delete a.agency.logoData; assert.deepEqual(a, TRIP);
        const b = await ref.decryptTrip(e2, CODE2); delete b.agency.logoData; assert.deepEqual(b, TRIP2);
        await assert.rejects(ref.decryptTrip(e1, CODE2), e => e.code === 'BAD_CODE');
      });
      await t('agency logo embedded (data URL) inside the encrypted data; nothing in plain', async () => {
        const a = await ref.decryptTrip(e1, CODE); if (TRIP.agency.logo) assert.ok(/^data:image\/png;base64,/.test(a.agency.logoData));
        assert.equal(e1.agency, undefined); assert.ok(!fs.existsSync(path.join(D, 'icons/agency.png')));
      });
      await t('version.json has build + app only', () => { const v = JSON.parse(fs.readFileSync(path.join(D, 'version.json'), 'utf8')); assert.deepEqual(Object.keys(v).sort(), ['app', 'build']); assert.equal(v.build, r.build); });
      await t('no plain trip data or agency name anywhere in the output', () => {
        const needles = [...new Set(NEEDLES.concat([TRIP.agency.name]))]; const hits = [];
        for (const f of walk(D)) { const b = fs.readFileSync(f); for (const s of needles) if (b.includes(Buffer.from(s, 'utf8'))) hits.push(path.relative(D, f) + ': ' + s); }
        assert.deepEqual(hits, []);
      });
      await t('duplicate code across groups is refused', async () => { await assert.rejects(B.build(REPO, { sharp, out: fs.mkdtempSync(path.join(os.tmpdir(), 'ju-dup-')), groups: [groups[0], { ...groups[1], code: CODE.toLowerCase() }] }), /same code/); });
      await t('sw.js: ju-* caches, g/<gid>.json network-first in its own cache', () => {
        const sw = fs.readFileSync(path.join(D, 'sw.js'), 'utf8');
        assert.ok(sw.includes("CORE_CACHE='ju-core-'+BUILD") && sw.includes("MEDIA_CACHE='ju-media'") && sw.includes("TRIP_CACHE='ju-trip'"));
        assert.ok(!/tu2-|trip\.enc/.test(sw));
      });
      await t('sw.js runtime: group file network-first, cached copy offline, 404 drops it', async () => {
        const sw = fs.readFileSync(path.join(D, 'sw.js'), 'utf8');
        const H = {}, store = new Map();
        const key = u => new URL(typeof u === 'string' ? u : u.url, 'https://x.test/app/').pathname;
        const cache = { put: async (k, r) => { store.set(key(k), await r.text()); }, match: async k => store.has(key(k)) ? new Response(store.get(key(k))) : undefined, delete: async k => store.delete(key(k)) };
        let online = true, n = 0, status = 200;
        const ctx = vm.createContext({ URL, Request, Response, console, location: { origin: 'https://x.test' },
          self: { addEventListener: (ev, f) => { H[ev] = f; } },
          caches: { open: async () => cache, match: async k => cache.match(k), keys: async () => [] },
          fetch: async () => { if (!online) throw new TypeError('offline'); return new Response('v' + (++n), { status }); } });
        vm.runInContext(sw, ctx);
        const get = async () => { let p; H.fetch({ request: new Request('https://x.test/app/g/' + gid1 + '.json'), respondWith: x => { p = x; } }); const res = await p; return res.status === 200 ? res.text() : res.status; };
        assert.equal(await get(), 'v1'); assert.equal(await get(), 'v2');
        online = false; assert.equal(await get(), 'v2');
        online = true; status = 404; assert.equal(await get(), 404); online = false; assert.equal(await get(), 504);
      });
      await t('manifest: Jejak Umrah', () => { const m = JSON.parse(fs.readFileSync(path.join(D, 'manifest.webmanifest'), 'utf8')); assert.equal(m.name, 'Jejak Umrah'); });
      await t('assets.json lists existing files with matching size/hash', () => {
        const a = JSON.parse(fs.readFileSync(path.join(D, 'assets.json'), 'utf8')); assert.equal(a.build, r.build); assert.ok(a.files.length > 0);
        for (const f of a.files) { const b = fs.readFileSync(path.join(D, f.p)); assert.equal(b.length, f.s, f.p); assert.equal(require('crypto').createHash('sha1').update(b).digest('hex').slice(0, 10), f.h, f.p); }
      });
      await t('photos: atlas maps + every trip place photo present', () => {
        for (const { f } of B.usedFotos(REPO, TRIP, MEDIA)) assert.ok(fs.existsSync(path.join(D, 'foto', f)), f);
        assert.ok(fs.readdirSync(path.join(D, 'foto')).some(f => f.startsWith('peta-')));
      });
    }
    fs.rmSync(D, { recursive: true, force: true });
    console.log('build --single');
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ju-single-'));
    await t('single html: TRIP_ENC_MAP has both groups, no plain trip data, NO_PWA', async () => {
      const s = await B.build(REPO, { sharp, single: true, out: tmp, groups });
      const h = fs.readFileSync(s.out, 'utf8');
      const m = h.match(/window\.TRIP_ENC_MAP=(\{.*?\});/); assert.ok(m, 'window.TRIP_ENC_MAP present');
      const map = JSON.parse(m[1]); assert.deepEqual(Object.keys(map).sort(), [B.groupId(CODE), B.groupId(CODE2)].sort());
      const a = await ref.decryptTrip(map[B.groupId(CODE)], CODE); delete a.agency.logoData; assert.deepEqual(a, TRIP);
      assert.ok(h.includes('window.NO_PWA=1'));
      for (const n of NEEDLES) assert.ok(!h.includes(n), 'leak: ' + n);
    });
    fs.rmSync(tmp, { recursive: true, force: true });
  }

  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
