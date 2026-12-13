#!/usr/bin/env node
'use strict';
/* Jejak Umrah build CLI
     node tools/build/cli.js [--single] [--out dir] [--random] [-v]   build every active group in admin-data/groups/
     node tools/build/cli.js --check                                   validate every group only
   Each group: admin-data/groups/<slug>/trip.json + secret.json {"code":"..."} + media/.  */
const path = require('path');
const { build, validate, loadGroups } = require('./index');

const REPO = path.resolve(__dirname, '..', '..');
const a = process.argv.slice(2);
const opt = k => { const i = a.indexOf('--' + k); return i >= 0 ? a[i + 1] : undefined; };

(async () => {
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
  for (const g of r.groups || []) console.log(`  · ${g.slug}: ${g.title} (${g.start}) → g/${g.gid}.json`);
})().catch(e => { console.error(e.message || e); process.exit(1); });
