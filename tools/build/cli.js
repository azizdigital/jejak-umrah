#!/usr/bin/env node
'use strict';
/* Jejak Umrah build CLI (direct)
     node tools/build/cli.js [--single] [--out dir] [-v]   build docs/ from src/ + trip/trip.json
     node tools/build/cli.js --check                       validate trip/trip.json only
   Trip: trip/trip.json + trip/media/ (agency logo, custom place photos).  */
const path = require('path');
const { build, validate, loadGroups } = require('./index');

const REPO = path.resolve(__dirname, '..', '..');
const a = process.argv.slice(2);
const opt = k => { const i = a.indexOf('--' + k); return i >= 0 ? a[i + 1] : undefined; };

(async () => {
  { // semak sintaks setiap fail JS dalam src/ — elak app gagal dimuat (skrin kosong) kerana satu ralat kecil
    const fs = require('fs'), bad = [];
    for (const f of fs.readdirSync(path.join(REPO, 'src')).filter(f => f.endsWith('.js'))) {
      try { new Function(fs.readFileSync(path.join(REPO, 'src', f), 'utf8')); } catch (e) { bad.push(`${f}: ${e.message}`); } }
    if (bad.length) { console.error('Ralat sintaks:\n  ' + bad.join('\n  ')); process.exit(1); } }
  if (a.includes('-h') || a.includes('--help')) { console.log(require('fs').readFileSync(__filename, 'utf8').split('\n').slice(2, 6).join('\n')); return; }
  if (a.includes('--check')) {
    let n = 0;
    for (const g of loadGroups(REPO)) {
      const errs = validate(g.trip, { repoDir: REPO, mediaDir: g.media });
      errs.forEach(e => console.log(`ERROR [${g.slug}] ${e.path}: ${e.msg}`)); n += errs.length;
      console.log(`${g.slug}${g.active ? '' : ' (arkib)'}: ${errs.length ? errs.length + ' error(s)' : 'OK'}`);
    }
    process.exit(n ? 1 : 0);
  }
  let sharp;
  try { sharp = require('sharp'); } catch (e) { console.error('sharp is not installed — run `npm install` in ' + REPO); process.exit(1); }
  const r = await build(REPO, { sharp, single: a.includes('--single'), out: opt('out'), random: a.includes('--random'), log: a.includes('-v') ? console.log : undefined });
  console.log(r.message);
  for (const g of r.groups || []) console.log(`  · ${g.title} (${g.start}) — dibenam dalam index.html`);
})().catch(e => { console.error(e.message || e); process.exit(1); });
