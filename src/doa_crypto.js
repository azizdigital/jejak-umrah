/* ============ KIRIMAN DOA: kripto (dikongsi oleh app dan docs/doa.html) ============
   Rahsia induk M (32 bait, dalam telefon jemaah sahaja; dikongsi ke telefon keluarga melalui QR) → HKDF-SHA256:
     r   'read' : kunci baca/urus peti (dihantar ke pelayan; pelayan menyemak peti = H(r), tidak menyimpannya)
     sub 'sub'  : kunci AES-GCM kiriman — ada dalam pautan borang (#s=…), tidak pernah sampai ke pelayan
     fam 'fam'  : kunci AES-GCM tanda "sudah didoakan" — keluarga sahaja
   peti b = base64url(SHA-256("jejak-doa/box\0" + r))[0:22]. Pelayan (Google Sheet) hanya melihat b dan teks tersulit. */
const DOA_ENC = new TextEncoder(), DOA_DEC = new TextDecoder();
const doaB64 = bytes => btoa(String.fromCharCode(...new Uint8Array(bytes))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const doaUnb64 = s => Uint8Array.from(atob(String(s).replace(/-/g,'+').replace(/_/g,'/') + '==='.slice((String(s).length+3)%4)), c=>c.charCodeAt(0));
async function doaBoxOf(r){ return doaB64(await crypto.subtle.digest('SHA-256', DOA_ENC.encode('jejak-doa/box\0'+r))).slice(0,22); }
async function doaHkdf(m, info){ const k=await crypto.subtle.importKey('raw', doaUnb64(m), 'HKDF', false, ['deriveBits']);
  return new Uint8Array(await crypto.subtle.deriveBits({name:'HKDF', hash:'SHA-256', salt:DOA_ENC.encode('jejak-doa/v1'), info:DOA_ENC.encode(info)}, k, 256)); }
const doaAesKey = raw => crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['encrypt','decrypt']);
async function doaKeys(m){ const r=doaB64(await doaHkdf(m,'read')), subRaw=await doaHkdf(m,'sub'), famRaw=await doaHkdf(m,'fam');
  return { r, b:await doaBoxOf(r), s:doaB64(subRaw), sub:await doaAesKey(subRaw), fam:await doaAesKey(famRaw) }; }
async function doaEnc(key, obj, aad){ const iv=crypto.getRandomValues(new Uint8Array(12));
  const ct=await crypto.subtle.encrypt({name:'AES-GCM', iv, additionalData:DOA_ENC.encode(aad)}, key, DOA_ENC.encode(JSON.stringify(obj)));
  const o=new Uint8Array(12+ct.byteLength); o.set(iv); o.set(new Uint8Array(ct),12); return doaB64(o); }
async function doaDec(key, s, aad){ const u=doaUnb64(s);
  return JSON.parse(DOA_DEC.decode(await crypto.subtle.decrypt({name:'AES-GCM', iv:u.slice(0,12), additionalData:DOA_ENC.encode(aad)}, key, u.slice(12)))); }
/* Apps Script: badan text/plain supaya tiada preflight CORS */
async function doaPost(api, body, ms){ const c=new AbortController(), t=setTimeout(()=>c.abort(), ms||20000);
  try{ const r=await fetch(api, {method:'POST', body:JSON.stringify(body), headers:{'Content-Type':'text/plain;charset=utf-8'}, redirect:'follow', signal:c.signal});
    if(!r.ok) throw new Error('http '+r.status); const j=await r.json(); if(!j.ok) throw new Error(j.e||'server'); return j; }
  finally{ clearTimeout(t); } }
