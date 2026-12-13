#!/usr/bin/env node
/* Build the browser-test site with the canonical Node build (tools/build/index.js):
     tests/out/site/docs/   <- every group in admin-data/groups/ (your real groups, local only)
                              + "ujian-9" from tests/fixtures/trip9.json (9 days, Madinah first, transit), code TEST-0903
   tests/out/site is a throwaway repo copy (symlinks to src/, media/, tools/). */
const fs = require('fs'), path = require('path');
const R = path.resolve(__dirname, '..');
const sharp = require(path.join(R, 'node_modules', 'sharp'));
const { build } = require(path.join(R, 'tools/build/index.js'));
require('./fixtures/mk_trip9.js');
(async () => {
  const F = path.join(__dirname, 'out', 'site');
  fs.rmSync(F, { recursive: true, force: true }); fs.mkdirSync(path.join(F, 'admin-data', 'groups'), { recursive: true });
  for (const d of ['src', 'media', 'tools']) fs.symlinkSync(path.join(R, d), path.join(F, d), 'dir');
  const G = path.join(R, 'admin-data', 'groups');
  if (fs.existsSync(G)) fs.cpSync(G, path.join(F, 'admin-data', 'groups'), { recursive: true });
  const t9 = path.join(F, 'admin-data', 'groups', 'ujian-9'); fs.mkdirSync(path.join(t9, 'media'), { recursive: true });
  fs.copyFileSync(path.join(__dirname, 'fixtures', 'trip9.json'), path.join(t9, 'trip.json'));
  fs.writeFileSync(path.join(t9, 'secret.json'), JSON.stringify({ code: 'TEST-0903' }));
  const b = await build(F, { sharp }); console.log('site:', b.message);
  for (const g of b.groups) console.log('  ·', g.slug, g.gid);
})().catch(e => { console.error(e); process.exit(1); });
