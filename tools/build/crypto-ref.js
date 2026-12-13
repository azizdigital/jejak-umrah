/* Travelog Umrah — group-code crypto, REFERENCE implementation (SPEC §2).
   The functions below use ONLY WebCrypto (crypto.subtle / crypto.getRandomValues), TextEncoder/TextDecoder,
   atob/btoa — so the block between the two "PASTE" markers can be copied verbatim into the browser bundle.
   Node >= 19 has the same globals (globalThis.crypto.subtle), so tools/build/test.js runs this exact code.

   Format of docs/trip.enc.json:
     { "v":1, "kdf":"PBKDF2-SHA256", "iter":150000,
       "salt": base64(16 random bytes),
       "iv":   base64(12 random bytes),
       "ct":   base64( AES-256-GCM ciphertext || 16-byte auth tag )   <- WebCrypto layout (tag appended)
       "id":   first 12 hex chars of SHA-256 over the raw ct bytes (ciphertext||tag),
       "agency": { name, short, color, logo:"icons/agency.png" }   (plain, for the code screen) }
   Key   = PBKDF2(SHA-256, password = UTF-8(normCode(code)), salt, iter) -> 256-bit AES-GCM key
   Plain = UTF-8 JSON.stringify(trip)   (no AAD)
   normCode: trim, NFKC, uppercase, remove all whitespace and dashes (- ‐ ‑ ‒ – — ― −).                     */

/* ---- PASTE START ---- */
function normCode(code) {
  return String(code == null ? '' : code).normalize('NFKC').toUpperCase().replace(/[\s\-‐-―−]+/g, '');
}
function b64ToBytes(s) {
  const bin = atob(s); const u = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
  return u;
}
function bytesToB64(u) {
  let s = ''; for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000));
  return btoa(s);
}
async function deriveTripKey(code, salt, iter, usages) {
  if (!(globalThis.crypto && crypto.subtle)) throw Object.assign(new Error('WebCrypto unavailable (needs HTTPS / secure context)'), { code: 'NO_CRYPTO' });
  const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(normCode(code)), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: iter }, base, { name: 'AES-GCM', length: 256 }, false, usages);
}
/* Returns the trip object. Throws err.code==='BAD_CODE' on wrong code / tampered data,
   'BAD_FORMAT' on an unknown file, 'NO_CRYPTO' when crypto.subtle is missing (http:// on a LAN IP). */
async function decryptTrip(enc, code) {
  if (!enc || enc.v !== 1 || enc.kdf !== 'PBKDF2-SHA256' || !enc.salt || !enc.iv || !enc.ct)
    throw Object.assign(new Error('Unknown trip.enc.json format'), { code: 'BAD_FORMAT' });
  const key = await deriveTripKey(code, b64ToBytes(enc.salt), enc.iter || 150000, ['decrypt']);
  let plain;
  try { plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b64ToBytes(enc.iv) }, key, b64ToBytes(enc.ct)); }
  catch (e) { throw Object.assign(new Error('Wrong group code'), { code: 'BAD_CODE' }); }
  return JSON.parse(new TextDecoder().decode(plain));
}
/* ---- PASTE END ---- */

/* Browser-side encryption is not needed by the PWA; kept here so the format has a WebCrypto writer too
   (the build uses Node's crypto module in index.js — byte-identical layout, verified by test.js). */
async function encryptTripWeb(trip, code, iter = 150000) {
  const salt = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await deriveTripKey(code, salt, iter, ['encrypt']);
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, new TextEncoder().encode(JSON.stringify(trip))));
  const h = new Uint8Array(await crypto.subtle.digest('SHA-256', ct));
  const id = Array.from(h.slice(0, 6), b => b.toString(16).padStart(2, '0')).join('');
  return { v: 1, kdf: 'PBKDF2-SHA256', iter, salt: bytesToB64(salt), iv: bytesToB64(iv), ct: bytesToB64(ct), id };
}

if (typeof module !== 'undefined' && module.exports) module.exports = { normCode, decryptTrip, encryptTripWeb, b64ToBytes, bytesToB64 };
