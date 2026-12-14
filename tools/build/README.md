# tools/build — Jejak Umrah build (v3 direct: trip/trip.json dibenam dalam index.html; bahagian tentang kumpulan, kod dan penyulitan di bawah hanya sejarah — enjin itu kini dalam repo travelog-umrah)

Builds the PWA into `docs/` (GitHub Pages) from `src/` + the admin's private `admin-data/groups/`.
Node built-ins + `sharp` only. `sharp` is injected, so Jejak Umrah Admin can load this module and pass its own copy.

```
npm install
npm run check          # validate every group
npm run build          # docs/ (all active groups)
npm run build:single   # dist/Jejak_Umrah.html (one file, photos embedded, window.TRIP_ENC_MAP)
npm test               # two-group build + decrypt + leak checks + validator cases
node tools/build/cli.js [--single] [--out dir] [--random] [-v]
```

## Inputs
| Path | What |
|---|---|
| `admin-data/groups/<slug>/trip.json` | one group (SPEC §1), incl. `status` and `features`. git-ignored, never published in plain |
| `admin-data/groups/<slug>/secret.json` | `{"code":"MQ2712"}` group code, unique across groups. git-ignored |
| `admin-data/groups/<slug>/media/` | agency logo (`agency.logo`) + custom place photos (`places.custom[].f`) |
| `admin-data/trip.json` (+ secret.json, media/) | legacy single-group layout; read as group `default` (the Admin moves it into `groups/`) |
| `tools/build/order.json` | `{"js":[...]}`: order of `src/*.js` concatenated into index.html |
| `media/foto`, `media/font`, `media/icon/logo.png` | built-in photo library, fonts, app logo |

## API (`require('<repo>/tools/build/index.js')`)
- `await build(repoDir, { sharp, single?, out?, random?, allowLeak?, groups?, log? })` returns `{ out, build, app, groups:[{slug,gid,id,title,start,agency}], fotos, thumbs, bytes, missing, leaks, message, ms }`.
  It throws if a group is invalid (`err.errors`, `err.group`), if an active group has no code or two groups share a code, if `order.json` lists missing files, or if plain trip data is found in the output.
- `validate(trip, { repoDir?, mediaDir?, library?, checkFiles? })` returns `[{path, msg}]`; `[]` = valid.
- `loadGroups(repoDir)` → `[{slug, trip, code, media, active}]`; `groupId(code)`; `groupPaths(repoDir, slug)`; `listGroups(repoDir)`.
- `encryptTrip(trip, code, { iter?, random? })`, `decryptTripNode(enc, code)`, `normCode(code)`, `usedFotos(repoDir, trip, mediaDir)`, `secretNeedles(trip)`, `libraryIndex(repoDir)`.
- `tools/build/crypto-ref.js`: browser `decryptTrip(enc, code)`, `normCode(code)` (WebCrypto only; the PWA has the same code in `src/trip_load.js`).

## Group file (SPEC §2)
```
docs/g/<gid>.json   gid = sha256("jejak-umrah/g\0" + normCode(code)).hex[0:16]
{ v:1, kdf:"PBKDF2-SHA256", iter:150000, salt:b64(16), iv:b64(12), ct:b64(ciphertext||tag16), id:hex12 }
key  = PBKDF2-HMAC-SHA256(UTF-8(normCode(code)), salt, 150000) -> 32 bytes, AES-256-GCM, no AAD
id   = sha256(raw ct bytes).hex[0:12]
normCode = NFKC, uppercase, remove whitespace and - and unicode dashes
```
Salt and IV are deterministic (HMAC of code and plaintext), so an unchanged group gives the same file and id; any change gives a new IV. `--random` for fresh values. The agency logo is inside the plaintext as `agency.logoData` (192 px PNG data URL).

## Output (docs/)
`index.html` (no trip data; `window.APP_BUILD`), `g/<gid>.json` per active group, `sw.js` (caches `ju-core-<build>`, `ju-media`, `ju-trip`; `g/*` is network-first into `ju-trip`, and a 404 removes the cached copy), `manifest.webmanifest` (name "Jejak Umrah", colour #1F4D3A), `assets.json` `{build, files:[{p,s,h}]}` (photos), `version.json` `{build, app}`, `foto/` (800px; peta-* 1200px) + `foto/t/` (160px), `icons/` (from `media/icon/logo.png`), `fonts/`, `.nojekyll`.
BUILD = `APP_VER.` + 6 hex of sha1(index html + logo + photo list). Group data changes do not change BUILD: phones pick them up through the `g/` file id.

Photos copied: the union over active groups of built-in photos of places used in `days[].acts[].places` (with `places.fotoOvr`), every custom place photo from each group's media, and the atlas maps (`peta-*`).

## Leak guard
`secretNeedles(trip)` = flight numbers (with and without spaces), PNRs, hotel names/phones, and mutawwif/rep names/phones.
The build aborts **before touching docs/** if any of these appear in `src/` (index.html, style.css, JS in order.json). It checks again on every generated text file (all groups' needles against every output, including agency names and codes).

## Other
- `convert-jejak.js <jejakV1Src> [out]`: converts the Jejak Umrah v1.1 hard-coded trip (`src/data_trip.js`) into trip.json (vm sandbox). Used once for group `muqmeen-2712`.
- `../gen_quran.mjs`: regenerates `src/data_quran.js` (`npm i quran-meta` first).
- `../atlas.js`: regenerates `src/data_atlas.js` from `../tu_app_peta.js`.
