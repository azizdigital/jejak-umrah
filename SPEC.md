# Jejak Umrah — spec (v2)

Jejak Umrah v2 is ONE PWA (repo `azizdigital/jejak-umrah`, https://azizdigital.github.io/jejak-umrah/) that serves MANY umrah groups at the same time, possibly from different agencies (the owner may sell it to agencies). Every trip-specific thing is data that the owner edits in **Jejak Umrah Admin** (Windows Electron app) and publishes to GitHub Pages. v2 absorbed the "Travelog Umrah" engine; there is no separate Travelog app.

Owner's decisions:
- **Many groups at once**, each with its own **group code**. Pilgrims must enter the code; the app then shows only that group (schedule, hotels, contacts, agency name/logo/colour). Codes are unique across groups.
- **Every group needs a code**, including the first (27 Dis 2026) group: phones upgraded from v1.x ask for the code once and keep all personal data.
- **Admin**: the owner only (one PC). Agency branding is per group, data-driven.
- **Admin can change**: days and dates (any length, Makkah-first or Madinah-first, transit legs), flights/hotels/contacts, agency branding, places (custom places with photo), checklists, kids missions/quiz, and the **feature switches** below. Groups can be created, copied (code not copied), archived (unpublished) or deleted (moved to `admin-data/trash/`).
- **Feature switches per group** (`features`, missing = ON): `til` Tracker Tilawah · `route` journey route map · `cd` countdown · `lesson` today's lesson · `jurnal` journal/gratitude/summary · `tasbih` · `card` share card · `qr` share-app QR · `fx` animations & sounds. A switched-off feature is hidden only; the pilgrim's data stays. Default for new groups: all ON (the Admin form); the 27 Dis group has lesson/card/qr/fx OFF.
- Personal data (pilgrim names, journal, money, stamps, Tilawah) stays only on the phone (localStorage `jejakUmrah.*`).

## 1. Data model — `trip.json` (source of truth, edited by the admin, NEVER published in plain)
Location: `admin-data/groups/<slug>/trip.json` (one folder per group, with `secret.json` {"code"} and `media/`). `admin-data/` is in `.gitignore` and is never pushed; Jejak Umrah Admin keeps backups in `backup/` per group.

```jsonc
{
  "schema": 1,
  "status": "active",              // "archived" = not built/published
  "features": { "til":true, "route":true, "cd":true, "lesson":false, "jurnal":true, "tasbih":true, "card":false, "qr":false, "fx":false },  // missing key = ON
  "agency": { "name": "Contoh Travel & Tours", "short": "Contoh", "logo": "logo.png",   // file in the group media/ folder
              "color": "#1F4D3A", "hotline": "+60 3-4131 6044", "whatsapp": "+60 16-610 6826", "email": "", "web": "" },
  "trip": {
    "title": {"bm":"Umrah Disember 2026","en":"Umrah December 2026"},
    "start": "2026-12-27", "end": "2027-01-07",            // must match days[0].date / days[last].date
    "homeTz": "KL",                                       // KL (+8) only for now; keep TZ table extensible
    "mutawwif": {"name":"Ustaz Contoh","phone":""},
    "rep": {"name":"","phone":""},                       // Saudi representative
    "flights": [ { "id":"out", "no":"XX123", "airline":"Airline", "from":"KUL", "to":"JED", "date":"2026-12-27",
                   "dep":"17:35", "depTz":"KL", "arr":"21:45", "arrTz":"KSA", "cls":"G", "pnr":"", "note":{"bm":"","en":""} } ],
    "hotels":  [ { "id":"mk", "city":"makkah", "name":"Hotel Contoh Makkah", "ar":"فندق", "area":"Ajyad",
                   "dist":{"bm":"±400 m ke Masjidil Haram","en":"~400 m to Masjid al-Haram"}, "ll":[39.82,21.41],
                   "phone":"", "in":"2026-12-28", "out":"2027-01-01", "taxiAr":"…", "semak":false } ],
    "contacts": [ { "n":{"bm":"…","en":"…"}, "tel":"…", "wa":true, "k":"agency|emb|emerg|other" } ],
    "meetDefault": {"bm":"","en":""}
  },
  "days": [  // any length >= 1, consecutive dates
    { "n":1, "date":"2026-12-27", "city":"kl|jeddah|makkah|madinah|taif|badar|transit", "pray":"kl|makkah|madinah|taif",
      "route":{"bm":"KL → Jeddah → Makkah","en":"…"}, "note":{"bm":"","en":""},
      "acts":[ { "id":"d1a", "t":"14:30", "tz":"KL|KSA", "ap":1, "d":0, "opt":0, "k":"gather|flight|bus|ibadah|ziarah|makan|rehat|free|other",
                 "fl":"out", "title":{"bm":"…","en":"…"}, "note":{"bm":"","en":""}, "places":["haram","kaabah"] } ],
      "todo":{"b":[{bm,en}],"d":[…],"a":[…]},
      "kid":{"mission":[{bm,en}×3], "quiz":[{"q":{bm,en},"o":[{bm,en}…],"a":0}]} }
  ],
  "places": {                       // overrides on top of the built-in library (data_ziarah1-3 + data_places)
    "custom": [ { "id":"jeddah-corniche", "grp":"lain|mk-haram|…", "e":"🌊", "f":"custom-jeddah.jpg",   // photo in the group media/ folder
                  "t":{bm,en}, "ar":"", "ll":[lon,lat], "lead":{bm,en}, "see":[{bm,en}], "lesson":[{bm,en}], "tip":{bm,en}, "kid":{bm,en} } ],
    "titleOvr": {"abi-qubais":{"bm":"Jabal Abi Qubais","en":"Mount Abu Qubays"}},
    "fotoOvr":  {"abi-qubais":""}
  },
  "checklist": null,                // null = built-in data_check.js; or full replacement object in the same shape as data_check.js
  "kidsDefault": true               // when a day has no kid content, use a generic set
}
```
The PWA's internal shapes (TRIP, DAYS, CONTACTS, ZIARAH, L(bm,en) objects) are produced from this at runtime: `L()` objects are just `{bm,en}`, so the JSON maps 1:1. Existing JS consumers of TRIP.flights/hotels etc. must be adapted, not the JSON bent to old quirks.
Sample conventions (tools/build/convert-jejak.js, accepted by `validate()`): days also carry `"t":{bm,en}` (day title) and optional `"wx"` (weather city); acts keep the Jejak kinds (`gather flight land bus hotel ibadah umrah miqat ziarah hike free`, plus `makan rehat other`), optional keys are omitted when unset (`d` = date override YYYY-MM-DD, `ap`/`opt` = 1, `t` may be null = no time); flights add `fromT`/`toT` {bm,en}; hotels keep `q` (maps query) and `area` as {bm,en}; contacts have `{id,n,r,tel,wa,k[,mail]}` and hold ONLY the extra numbers (k `emb`/`emerg`/`other`): the runtime derives the agency group from `agency` + `trip.mutawwif` + `trip.rep`, and the hotel group from `trip.hotels[].phone`.
The Jejak Umrah v1.1 trip (27 Dis 2026) is group `muqmeen-2712` in this format.

## 2. Encryption / group code
Reference implementation: tools/build/crypto-ref.js (`normCode(code)`, `decryptTrip(encObj, code)` → trip object; errors carry `err.code` = `BAD_CODE` | `BAD_FORMAT` | `NO_CRYPTO`). normCode = NFKC + uppercase + strip whitespace and dashes.
- One file per **active** group: `docs/g/<gid>.json`, `gid = sha256("jejak-umrah/g\0" + normCode(code)).hex[0:16]`. The site therefore lists no group or agency names; a wrong code simply finds no file (404 → "kod salah").
- File: `{ "v":1, "kdf":"PBKDF2-SHA256", "iter":150000, "salt":b64(16), "iv":b64(12), "ct":b64(AES-256-GCM(JSON) || tag16), "id":"<sha256(ct)[:12]>" }`. No plain agency block. The agency logo is a 192 px PNG data URL inside the encrypted trip (`agency.logoData`).
- Salt/IV are deterministic (HMAC of code + plaintext): an unchanged group gives the same file and id.
- PWA: code screen (app logo, input, help, BM/EN) → fetch `g/<gid>.json` (SW network-first into cache `ju-trip`) → decrypt → store trip + code in localStorage so it opens offline. When online and the id changes, re-decrypt silently with the stored code. If the file is gone (group archived), keep the cached trip. Switching to another code offers to clear the previous group's ticks/stamps.
- `--single` build embeds `window.TRIP_ENC_MAP = {gid: file}`; still needs the code.
- WebCrypto needs a secure context (GitHub Pages, or the Admin's LAN HTTPS server).

## 3. Build (Node) — `tools/build/`
- `tools/build/index.js` exports `async build(repoDir, { sharp, single, out, random, log })` using only Node built-ins + the injected `sharp` (the Admin passes its own copy). It validates every active group, requires a unique code (≥ 4 chars) for each, copies the union of photos used, encrypts each group, and refuses to write if any group's private strings (hotel names, flight numbers, PNRs, mutawwif/rep names, codes) appear in plain output. Details: `tools/build/README.md`.
- `npm run build` / `build:single` / `check` / `test`. Python build retired.

## 4. App identity
- Name: "Jejak Umrah"; storage keys `jejakUmrah.*` (same as v1, so data survives the upgrade); SW caches `ju-core-<build>` / `ju-media` / `ju-trip`. Must not collide with Teman Umrah (`temanUmrah`) on the same azizdigital.github.io origin.
- App icon: always `media/icon/logo.png` (green-gold). The agency logo (from the encrypted data) shows in the header and share card after the code.
- Primary colour from `agency.color` sets CSS var `--green` (and a derived dark shade); keep gold/parchment.
- No personal names in code (no "Umar", no family); the kids mode says "Mod Anak".
- Anything that assumed 12 days (strings like `/12`, day strip 1–12, 3*12 swiper pages, DAYS[1], DAYS[11], TRIP.start/end, Jumaat detection, route map legs) must derive from data. Route map legs derive from the days' `city` sequence + flights.
