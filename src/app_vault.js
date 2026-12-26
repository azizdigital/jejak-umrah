/* ============ SIMPANAN DOKUMEN (IC, pasport, surat beranak, surat pengangkatan…) ============
   • Disimpan dalam telefon sahaja (IndexedDB 'jejakVault'), TIDAK dihantar ke mana-mana pelayan.
   • Semua fail & senarai disulitkan AES-GCM-256 dengan kunci induk rawak; kunci induk dibalut oleh PBKDF2(PIN 6 digit).
   • Kunci semula sendiri bila app ke latar belakang > 60 saat atau tiada sentuhan 5 minit.
   • Kongsi ke isteri / sandaran: fail .jejak disulitkan dengan KATA LALUAN berasingan (≥ 8 aksara), dihantar melalui WhatsApp/AirDrop.
   • Lupa PIN = dokumen tidak boleh dibuka (tiada salinan di pelayan) — sebab itu ada sandaran. */

const VT_TYPES = [
  {k:'ic',      t:L('Kad pengenalan (MyKad / MyKid)','Identity card (MyKad / MyKid)'), pages:[L('Depan','Front'),L('Belakang','Back')], card:true},
  {k:'passport',t:L('Pasport','Passport'), exp:true, pages:[L('Muka data','Data page')], pp:true},
  {k:'visa',    t:L('Visa / e-Visa Nusuk','Visa / Nusuk e-Visa'), exp:true},
  {k:'birth',   t:L('Surat beranak','Birth certificate')},
  {k:'adopt',   t:L('Surat pengangkatan','Adoption certificate')},
  {k:'marriage',t:L('Sijil nikah','Marriage certificate')},
  {k:'vaccine', t:L('Kad vaksin meningitis','Meningitis vaccine card'), exp:true},
  {k:'ticket',  t:L('Tiket penerbangan','Flight ticket')},
  {k:'insure',  t:L('Insurans perjalanan','Travel insurance'), exp:true},
  {k:'other',   t:L('Lain-lain','Other'), custom:true}];
const vtType = k => VT_TYPES.find(x=>x.k===k) || VT_TYPES[VT_TYPES.length-1];
const VT_SHARED = 'fam';   // dokumen bersama (cth. sijil nikah)
/* ---- cari pemilik dokumen ikut nama (nama dalam app mungkin pendek / penuh / ditukar di telefon lain) ---- */
const VT_PERSONAL = new Set(['ic','passport','visa','birth','adopt','vaccine','ticket','insure']);
const vtTok = s => String(s||'').toLowerCase().replace(/[^a-z0-9\s]/g,' ').split(/\s+/).filter(w=>w && !['bin','binti','bt','bte','al','ap'].includes(w));
function vtMatchName(nm){ const dt=' '+vtTok(nm).join(' ')+' ', dj=vtTok(nm).join(''); if(dt.trim()==='') return -1; let best=-1, sc=0, tie=false;
  (S.family||[]).forEach((f,i)=>{ const ft=vtTok(f.n); if(!ft.length) return; const hit=ft.filter(w=>dt.includes(' '+w+' ') || (w.length>=4 && dj.includes(w))).length;
    if(hit===ft.length){ if(hit>sc){ sc=hit; best=i; tie=false; } else if(hit===sc) tie=true; } });
  return tie ? -1 : best; }
function vtWhoByName(name){ const n=String(name||'').trim().toLowerCase(); if(!n) return -1; const F=S.family||[];
  let i=F.findIndex(f=>(f.n||'').trim().toLowerCase()===n); if(i>=0) return i;
  let x=n, k=0; while(S.famGone && S.famGone[x] && S.famGone[x].to && k++<6){ x=S.famGone[x].to.trim().toLowerCase(); i=F.findIndex(f=>(f.n||'').trim().toLowerCase()===x); if(i>=0) return i; }
  i=vtMatchName(name); if(i>=0) return i;
  const wt=vtTok(name); if(wt.length<2) return -1; const c=F.map((f,k)=>{ const ft=' '+vtTok(f.n).join(' ')+' '; return wt.every(w=>ft.includes(' '+w+' ')) ? k : -1; }).filter(k=>k>=0);
  return c.length===1 ? c[0] : -1; }   // nama pendek ⊂ nama penuh (cth. "Nor Zulaikha" ↔ "Nor Zulaikha Che Mohamad")
const vtDocName = d => ((d.data||[]).find(q=>q.k==='name')||{}).v || '';
/* dokumen peribadi yang tersasar ke "Bersama" (nama berubah / ahli digabung): kembalikan kepada pemiliknya ikut nama pada dokumen */
function vtRepairOwners(){ let ch=0; (VT.idx&&VT.idx.docs||[]).forEach(d=>{ if(d.who!==VT_SHARED || d.ownFix || !VT_PERSONAL.has(d.type)) return; const nm=vtDocName(d); if(!nm) return; const i=vtMatchName(nm); if(i>=0){ d.who=String(i); d.ownFix=1; ch++; } }); return ch; }
const VT_ITER = 310000, VT_DB = 'jejakVault', VT_LOCK_IDLE = 5*60000, VT_LOCK_BG = 60000;
const VT = { key:null, idx:null, urls:{}, sel:new Set(), selMode:false, idleT:0, hiddenAt:0, add:null, view:null, wake:null };

/* base64 url-safe berketul (fail besar — elak 'Maximum call stack') */
function vtB64(bytes){ let s=''; const C=0x8000; for(let i=0;i<bytes.length;i+=C) s+=String.fromCharCode.apply(null, bytes.subarray(i,i+C)); return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,''); }
const vtUnb64 = s => { const b=atob(String(s).replace(/-/g,'+').replace(/_/g,'/') + '==='.slice((String(s).length+3)%4)); const u=new Uint8Array(b.length); for(let i=0;i<b.length;i++) u[i]=b.charCodeAt(i); return u; };   // gelung biasa: jauh lebih laju untuk gambar besar

/* ---------- IndexedDB kecil ---------- */
let VT_DBP=null;   // satu sambungan sahaja (iPhone: banyak sambungan terbuka = memori)
function vtDb(){ if(VT_DBP) return VT_DBP; VT_DBP=new Promise((res,rej)=>{ const r=indexedDB.open(VT_DB,1); r.onupgradeneeded=()=>r.result.createObjectStore('kv'); r.onsuccess=()=>{ const db=r.result; db.onclose=()=>{ VT_DBP=null; }; db.onversionchange=()=>{ db.close(); VT_DBP=null; }; res(db); }; r.onerror=()=>{ VT_DBP=null; rej(r.error); }; }); return VT_DBP; }
async function vtGet(k){ const db=await vtDb(); return new Promise((res,rej)=>{ const q=db.transaction('kv').objectStore('kv').get(k); q.onsuccess=()=>res(q.result); q.onerror=()=>rej(q.error); }); }
async function vtPut(k,v){ const db=await vtDb(); return new Promise((res,rej)=>{ const t=db.transaction('kv','readwrite'); t.objectStore('kv').put(v,k); t.oncomplete=()=>res(); t.onerror=()=>rej(t.error); }); }
async function vtDel(k){ const db=await vtDb(); return new Promise((res,rej)=>{ const t=db.transaction('kv','readwrite'); t.objectStore('kv').delete(k); t.oncomplete=()=>res(); t.onerror=()=>rej(t.error); }); }
async function vtClearAll(){ const db=await vtDb(); return new Promise((res,rej)=>{ const t=db.transaction('kv','readwrite'); t.objectStore('kv').clear(); t.oncomplete=()=>res(); t.onerror=()=>rej(t.error); }); }

/* ---------- kripto ---------- */
const vtRand = n => crypto.getRandomValues(new Uint8Array(n));
const vtEncTxt = new TextEncoder(), vtDecTxt = new TextDecoder();
async function vtPassKey(pass, salt, iter){ const base=await crypto.subtle.importKey('raw', vtEncTxt.encode(pass), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey({name:'PBKDF2', salt, iterations:iter, hash:'SHA-256'}, base, {name:'AES-GCM', length:256}, false, ['encrypt','decrypt']); }
async function vtSeal(key, bytes, aad){ const iv=vtRand(12); const ct=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM', iv, additionalData:vtEncTxt.encode(aad||'')}, key, bytes)); return {iv, ct}; }
async function vtOpen(key, box, aad){ return new Uint8Array(await crypto.subtle.decrypt({name:'AES-GCM', iv:box.iv, additionalData:vtEncTxt.encode(aad||'')}, key, box.ct)); }
async function vtMasterFrom(raw){ return crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['encrypt','decrypt']); }

async function vtSetup(pin){ const raw=vtRand(32), salt=vtRand(16), pk=await vtPassKey(pin, salt, VT_ITER);
  const wrap=await vtSeal(pk, raw, 'jejak-vault/master'); raw.fill(0);
  await vtPut('meta', {v:1, salt, iter:VT_ITER, wrap, fail:0, until:0, at:Date.now()});
  VT.key = await crypto.subtle.importKey('raw', await vtOpen(pk, wrap, 'jejak-vault/master'), 'AES-GCM', false, ['encrypt','decrypt']);
  VT.idx = {docs:[]}; await vtSaveIdx(); try{ navigator.storage && navigator.storage.persist && navigator.storage.persist(); }catch(e){} vtTouch(); }
async function vtUnlock(pin){ const m=await vtGet('meta'); if(!m) return 'none';
  if(m.until && Date.now()<m.until) return 'wait';
  try{ const pk=await vtPassKey(pin, m.salt, m.iter); const raw=await vtOpen(pk, m.wrap, 'jejak-vault/master');
    VT.key=await vtMasterFrom(raw); raw.fill(0); m.fail=0; m.until=0; await vtPut('meta', m); await vtLoadIdx(); vtTouch(); vtGc().catch(()=>{}); return 'ok'; }
  catch(e){ m.fail=(m.fail||0)+1; if(m.fail>=5) m.until=Date.now()+30000*Math.pow(2, Math.min(6, m.fail-5)); await vtPut('meta', m); return 'bad'; } }
async function vtChangePin(oldPin, newPin){ const m=await vtGet('meta'); const pk=await vtPassKey(oldPin, m.salt, m.iter);
  const raw=await vtOpen(pk, m.wrap, 'jejak-vault/master'); const salt=vtRand(16), nk=await vtPassKey(newPin, salt, VT_ITER);
  m.salt=salt; m.iter=VT_ITER; m.wrap=await vtSeal(nk, raw, 'jejak-vault/master'); raw.fill(0); await vtPut('meta', m); }
async function vtSaveIdx(){ await vtPut('idx', await vtSeal(VT.key, vtEncTxt.encode(JSON.stringify(VT.idx)), 'jejak-vault/idx')); vtExpSummary(); }
async function vtLoadIdx(){ const b=await vtGet('idx'); VT.idx = b ? JSON.parse(vtDecTxt.decode(await vtOpen(VT.key, b, 'jejak-vault/idx'))) : {docs:[]}; if(!VT.idx.docs) VT.idx.docs=[];
  if(S.vtMap && S.vtMap.length){ for(const mp of S.vtMap) VT.idx.docs.forEach(d=>{ if(d.who===VT_SHARED || d.who==null) return; const v=mp[+d.who]; if(v!=null) d.who=String(v); }); S.vtMap=[]; await vtSaveIdx(); }
  if(S.vtShift && S.vtShift.length){ for(const i of S.vtShift) VT.idx.docs.forEach(d=>{ if(d.who===VT_SHARED || d.who==null) return; const w=+d.who; if(w>i) d.who=String(w-1); else if(w===i) d.who=VT_SHARED; }); S.vtShift=[]; await vtSaveIdx(); }
  if(vtRepairOwners()) await vtSaveIdx();   // selepas peta semula indeks
  vtExpSummary(); }
async function vtPutBlob(bytes){ const id='p'+Array.from(vtRand(9)).map(x=>x.toString(16).padStart(2,'0')).join(''); await vtPut('b:'+id, await vtSeal(VT.key, bytes, 'jejak-vault/b:'+id)); return id; }
async function vtGetBlob(id){ const b=await vtGet('b:'+id); if(!b) throw new Error('missing'); return vtOpen(VT.key, b, 'jejak-vault/b:'+id); }
function vtLock(){ if(typeof ocrStop==='function' && typeof OCR!=='undefined' && OCR.worker) ocrStop(); VT.key=null; VT.idx=null; VT.add=null; VT.sel.clear(); VT.selMode=false; Object.values(VT.urls).forEach(u=>URL.revokeObjectURL(u)); VT.urls={}; vtViewClose(); clearTimeout(VT.idleT); }
const vtBusy = () => !!(VT.add || (typeof SCAN!=='undefined' && SCAN && SCAN.busy) || Date.now()-(VT.pickAt||0)<10*60e3);
function vtTouch(){ clearTimeout(VT.idleT); if(VT.key) VT.idleT=setTimeout(()=>{ if(vtBusy()){ vtTouch(); return; } vtLock(); if(route().v==='vault') render(); }, VT_LOCK_IDLE); }
document.addEventListener('visibilitychange', ()=>{ if(document.hidden) VT.hiddenAt=Date.now(); else if(VT.key && VT.hiddenAt && Date.now()-VT.hiddenAt>VT_LOCK_BG && !vtBusy()){ vtLock(); if(route().v==='vault') render(); } });
/* pemilih fail / kamera membuat app 'tersembunyi' — jangan kunci semasa memilih gambar */
document.addEventListener('click', e=>{ if(e.target && e.target.closest && (e.target.closest('input[type=file]') || (e.target.closest('label') && e.target.closest('label').querySelector('input[type=file]')))) VT.pickAt=Date.now(); }, true);
document.addEventListener('change', e=>{ if(e.target && e.target.type==='file') VT.pickAt=0; }, true);
['pointerdown','keydown'].forEach(ev=>document.addEventListener(ev, ()=>{ if(VT.key) vtTouch(); }, {passive:true}));

/* ringkasan tarikh luput (tanpa nombor dokumen) supaya amaran boleh tunjuk walaupun terkunci */
function vtExpSummary(){ if(!VT.idx) return; S.vaultExp = VT.idx.docs.filter(d=>d.exp).map(d=>({l:vtDocTitle(d), e:d.exp, k:d.type})); save(); }
function vtExpState(exp, type){ if(!exp) return null; const e=new Date(exp+'T00:00:00'), nowT=now(), endTrip=new Date((TRIP.end||TRIP.start||'2027-01-07')+'T00:00:00');
  const days=Math.floor((e-nowT)/864e5);
  if(days<0) return {c:'bad', t:L('Sudah luput','Expired')};
  if(type==='passport' && (e-endTrip)/864e5 < 183) return {c:'bad', t:L('Kurang 6 bulan selepas trip — pasport mesti sah ≥ 6 bulan','Less than 6 months after the trip — passport must be valid ≥ 6 months')};
  if(e<endTrip) return {c:'bad', t:L('Luput sebelum trip tamat','Expires before the trip ends')};
  if(days<90) return {c:'warn', t:L(`Luput dalam ${days} hari`,`Expires in ${days} days`)};
  return {c:'ok', t:L('Sah','Valid')}; }
function vtWarnCount(){ return (S.vaultExp||[]).filter(x=>{ const s=vtExpState(x.e, x.k); return s && s.c!=='ok'; }).length; }

/* ---------- gambar: kecilkan sebelum disimpan ---------- */
async function vtImgBytes(file){ const url=URL.createObjectURL(file);
  try{ const img=await new Promise((res,rej)=>{ const i=new Image(); i.onload=()=>res(i); i.onerror=rej; i.src=url; });
    const M=2200, s=Math.min(1, M/Math.max(img.naturalWidth, img.naturalHeight)), w=Math.round(img.naturalWidth*s), h=Math.round(img.naturalHeight*s);
    const c=document.createElement('canvas'); c.width=w; c.height=h; const g=c.getContext('2d'); g.fillStyle='#fff'; g.fillRect(0,0,w,h); g.drawImage(img,0,0,w,h);
    const blob=await new Promise(r=>c.toBlob(r,'image/jpeg',0.86)); return {bytes:new Uint8Array(await blob.arrayBuffer()), w, h, mime:'image/jpeg'}; }
  finally{ URL.revokeObjectURL(url); } }
async function vtUrl(pid, mime){ if(VT.urls[pid]) return VT.urls[pid]; const b=await vtGetBlob(pid); return (VT.urls[pid]=URL.createObjectURL(new Blob([b],{type:mime||'image/jpeg'}))); }

/* ---------- nama & susunan ---------- */
function vtWhoName(w){ return w===VT_SHARED ? T(L('Bersama (keluarga)','Shared (family)')) : famName(+w); }
function vtDocTitle(d){ const ty=vtType(d.type); return `${d.type==='other' && d.label ? d.label : T(ty.t)} · ${vtWhoName(d.who)}`; }
const vtVis = d => typeof restricted!=='function' || !restricted() || d.who===VT_SHARED || String(d.who)===String(S.me);
function vtPeople(){ return (typeof restricted==='function' && restricted()) ? [String(S.me), VT_SHARED] : [...S.family.map((f,i)=>String(i)), VT_SHARED]; }

/* ---------- skrin ---------- */
VIEWS.vault = () => {
  const head = hdr(T(L('Simpanan dokumen','Document vault')), T(L('IC, pasport, surat beranak & lain-lain · dalam telefon ini sahaja · tersulit','IC, passport, birth certificate & more · on this phone only · encrypted')));
  if(!('indexedDB' in window) || !(window.crypto && crypto.subtle)) return head + `<div class="warnbox">${ic('alert',16)}<div>${T(L('Pelayar ini tidak menyokong simpanan tersulit. Buka app dari pautan https (GitHub Pages).','This browser cannot do encrypted storage. Open the app from its https link.'))}</div></div>`;
  after(()=>{ if(!VT.key) return vtGateFill(); vtFillThumbs(); if(typeof vtApplySearch==='function'){ vtApplySearch(); ocrBadge(); if(!OCR.fail) vtOcrKick(); } });
  if(!VT.key) return head + `<div id="vtGate" class="card vtgate"><div class="vtlock">${ic('lock',34)}</div><div id="vtGateBody" class="small muted">${T(L('Memuatkan…','Loading…'))}</div></div>
    <div class="small muted vtnote">${ic('info',14)} ${T(L('Dokumen tidak dihantar ke mana-mana pelayan. PIN melindungi daripada orang lain yang memegang telefon anda; ia bukan perlindungan sempurna. Simpan juga satu sandaran.','Documents are never sent to any server. The PIN protects against other people holding your phone; it is not perfect protection. Keep a backup too.'))}</div>${footer()}`;
  const docs=VT.idx.docs.filter(vtVis), warn=docs.filter(d=>{ const s=vtExpState(d.exp,d.type); return s && s.c!=='ok'; });
  const people = vtControlsHtml(docs) + vtListHtml(docs);
  return head + `
   ${warn.length?`<div class="warnbox">${ic('alert',16)}<div><b>${T(L('Perlu perhatian','Needs attention'))}</b>${warn.map(d=>`<div>${esc(vtDocTitle(d))}: ${esc(T(vtExpState(d.exp,d.type).t))}</div>`).join('')}</div></div>`:''}
   <div class="vtbar">${VT.selMode
      ? `<span class="small"><b>${VT.sel.size}</b> ${T(L('dipilih','selected'))}</span><button class="btn sm" id="vtPdf" ${VT.sel.size?'':'disabled'}>${ic('dl',15)} ${T(L('Buat PDF untuk cetak','Make PDF to print'))}</button><button class="btn ghost sm" id="vtSelOff">${T(L('Batal','Cancel'))}</button>`
      : `<button class="btn sm" id="vtSelOn" ${docs.length?'':'disabled'}>${ic('dl',15)} ${T(L('Cetak / PDF','Print / PDF'))}</button><button class="btn ghost sm" id="vtShare" ${docs.length?'':'disabled'}>${ic('refresh',15)} ${T(L('Sync / kongsi','Sync / share'))}</button><button class="btn ghost sm" id="vtLockBtn" aria-label="${T(L('Kunci','Lock'))}">${ic('lock',15)}</button>`}</div>
   <div class="scrow"><label class="btn">${ic('target',16)} ${T(L('Imbas dokumen','Scan document'))}<input type="file" accept="image/*" capture="environment" data-scfiles="" hidden></label><label class="btn ghost">${ic('up',16)} ${T(L('Pilih banyak gambar','Pick many photos'))}<input type="file" accept="image/*" multiple data-scfiles="" hidden></label><label class="btn ghost">${ic('book',16)} PDF<input type="file" accept="application/pdf,.pdf" data-vtpdfin="0" hidden></label></div>
   <div class="small muted" style="margin:-2px 2px 6px">${T(L('App baca sendiri: jenis dokumen, milik siapa, nama, no. IC, alamat, tarikh lahir, tarikh luput & gambar wajah.','The app reads the document type, owner, name, IC no., address, date of birth, expiry & face photo by itself.'))}</div>
   ${docs.length?`<div class="vtsearch">${ic('target',16)}<input id="vtSearch" type="search" placeholder="${T(L('Cari nama, nombor atau teks dalam dokumen','Search names, numbers or text in documents'))}" value="${esc(VT.q||'')}" autocomplete="off"></div>`:''}
   <div id="ocrBadge" class="ocrbadge small" hidden></div>
   ${people}
   <div id="vtNoHit" class="small muted" hidden style="text-align:center;padding:14px">${T(L('Tiada dokumen yang sepadan.','No matching documents.'))}</div>
   ${sec(T(L('Terima & tetapan','Receive & settings')))}
   <div class="card clist">
     <label class="lrow" style="cursor:pointer">${ic('up',18)}<div style="flex:1"><b>${T(L('Terima fail .jejak','Receive a .jejak file'))}</b><div class="small muted">${T(L('Fail sync atau fail dokumen dari peranti lain / sandaran','Sync or documents file from another device / backup'))}</div></div><input type="file" id="vtImport" accept=".jejak,application/octet-stream" hidden></label>
     <button class="lrow" id="vtIcs" ${docs.some(d=>d.exp)?'':'disabled'}>${ic('cal',18)}<div style="flex:1;text-align:left"><b>${T(L('Peringatan tarikh luput ke kalendar','Expiry reminders to calendar'))}</b><div class="small muted">${T(L('90 & 30 hari sebelum luput','90 & 30 days before expiry'))}</div></div></button>
     <button class="lrow" id="vtPinChg">${ic('lock',18)}<div style="flex:1;text-align:left"><b>${T(L('Tukar PIN','Change PIN'))}</b></div></button>
     <button class="lrow danger" id="vtWipe">${ic('trash',18)}<div style="flex:1;text-align:left"><b>${T(L('Padam semua dokumen dalam telefon ini','Delete all documents on this phone'))}</b></div></button>
   </div>
   <div class="small muted vtnote">${ic('info',14)} ${T(L('Terkunci sendiri selepas 5 minit atau bila app ditutup. Lupa PIN = dokumen tidak boleh dibuka; simpan sandaran (.jejak) di tempat selamat.','Locks itself after 5 minutes or when the app is closed. Forgot the PIN = documents cannot be opened; keep a .jejak backup somewhere safe.'))}</div>
   ${footer()}`; };

function vtCard(d){ const ty=vtType(d.type), st=vtExpState(d.exp,d.type), on=VT.sel.has(d.id);
  return `<div class="vtcard ${on?'sel':''}" data-vtdoc="${d.id}" role="button" tabindex="0" aria-label="${esc(vtDocTitle(d))}">
    <div class="vtthumb" data-vtthumb="${d.pages[0]?d.pages[0].id:''}" data-mime="${d.pages[0]?d.pages[0].mime:''}">${d.pages[0]&&d.pages[0].mime==='application/pdf'?`<span class="vtpdf">PDF</span>`:''}</div>
    <div class="vtmeta"><b>${esc(d.type==='other'&&d.label?d.label:T(ty.t))}</b>${(d.data||[]).find(f=>f.k==='ic'||f.k==='pp')?`<span class="small vtno">${esc((d.data.find(f=>f.k==='ic')||d.data.find(f=>f.k==='pp')).v)}</span>`:''}<span class="small muted">${d.pages.length} ${T(L('halaman','page(s)'))}${d.exp?` · ${T(L('luput','exp.'))} ${fmtD(d.exp,false)}`:''}</span>${st&&st.c!=='ok'?`<span class="vtst ${st.c}">${esc(T(st.t))}</span>`:''}</div>
    ${VT.selMode?`<span class="vtcheck">${on?ic('check',16):''}</span>`:''}</div>`; }

/* gate: cipta PIN / masukkan PIN */
async function vtGateFill(){ const box=$('#vtGateBody'); if(!box) return; const m=await vtGet('meta').catch(()=>null);
  const wait = m && m.until && Date.now()<m.until ? Math.ceil((m.until-Date.now())/1000) : 0;
  box.innerHTML = m ? `<b>${T(L('Masukkan PIN','Enter PIN'))}</b>${vtPinPad('vtPinIn')}<div class="vterr" id="vtErr">${wait?T(L(`Terlalu banyak cubaan. Cuba lagi dalam ${wait} saat.`,`Too many attempts. Try again in ${wait} s.`)):''}</div>`
    : `<b>${T(L('Cipta PIN 6 digit','Create a 6-digit PIN'))}</b><div class="small muted">${T(L('PIN ini untuk telefon ini sahaja. Isteri cipta PIN sendiri di telefonnya.','This PIN is for this phone only. Your spouse sets her own on her phone.'))}</div>${vtPinPad('vtPinNew')}${vtPinPad('vtPinNew2', T(L('Ulang PIN','Repeat PIN')))}<button class="btn block" id="vtCreate">${ic('lock',16)} ${T(L('Cipta simpanan','Create vault'))}</button><div class="vterr" id="vtErr"></div>`;
  VT.gv=VT.gv||{}; box.querySelectorAll('#vtPinNew,#vtPinNew2').forEach(el=>{ if(VT.gv[el.id]) el.value=VT.gv[el.id]; el.addEventListener('input',()=>{ VT.gv[el.id]=el.value; }); });
  const f=box.querySelector('input'); if(f && !f.value) setTimeout(()=>f.focus(),50); }
function vtPinPad(id, ph){ return `<input id="${id}" class="vtpin" type="password" inputmode="numeric" pattern="[0-9]*" maxlength="6" autocomplete="off" placeholder="${ph||'••••••'}" aria-label="${ph||'PIN'}">`; }
const vtPinOk = p => /^\d{6}$/.test(p);

/* tambah / sunting dokumen */
function vtAddSheet(who, docId){ const d = docId ? VT.idx.docs.find(x=>x.id===docId) : null;
  VT.add = d ? {id:d.id, who:String(d.who), type:d.type, label:d.label||'', exp:d.exp||'', note:d.note||'', pages:d.pages.map(p=>Object.assign({},p)), data:(d.data||[]).map(x=>Object.assign({},x)), face:d.face||null, isNew:false}
             : {id:'d'+Date.now().toString(36)+Array.from(vtRand(3)).map(x=>x.toString(16)).join(''), who:String(who), type:'ic', label:'', exp:'', note:'', pages:[], data:[], face:null, isNew:true};
  vtAddRender(); vtGc().catch(()=>{}); }
function vtAddRender(){ const a=VT.add, ty=vtType(a.type);
  const slots = ty.pages ? ty.pages.map((p,i)=>({lbl:T(p), i})) : [];
  const pagesHtml = a.pages.map((p,i)=>`<div class="vtpg"><div class="vtthumb sm" data-vtthumb="${p.id}" data-mime="${p.mime}">${p.mime==='application/pdf'?'<span class="vtpdf">PDF</span>':''}</div><span class="small">${esc(p.lbl||`${T(L('Halaman','Page'))} ${i+1}`)}</span><button class="mini" data-vtpgdel="${i}" aria-label="${T(L('Buang halaman','Remove page'))}">${ic('x',13)}</button></div>`).join('');
  const nextLbl = slots[a.pages.length] ? slots[a.pages.length].lbl : '';
  openSheet(`<div class="h2" style="margin-top:0">${a.isNew?T(L('Tambah dokumen','Add document')):T(L('Sunting dokumen','Edit document'))}</div>
   <div class="small muted">${T(L('Milik','Belongs to'))}</div><div class="chips">${vtPeople().map(w=>`<button class="chip ${a.who===w?'on':''}" data-vtwho="${w}">${esc(vtWhoName(w))}</button>`).join('')}</div>
   <div class="small muted" style="margin-top:8px">${T(L('Jenis','Type'))}</div><div class="chips">${VT_TYPES.map(x=>`<button class="chip ${a.type===x.k?'on':''}" data-vttype="${x.k}">${esc(T(x.t))}</button>`).join('')}</div>
   ${ty.custom?`<input id="vtLbl" class="vtin" placeholder="${T(L('Nama dokumen (cth. Lesen memandu)','Document name (e.g. Driving licence)'))}" value="${esc(a.label)}">`:''}
   ${ty.exp?`<label class="small muted vtlbl">${T(L('Tarikh luput','Expiry date'))}<input id="vtExp" class="vtin" type="date" value="${esc(a.exp)}"></label>`:''}
   ${a.face?`<div class="small muted" style="margin-top:8px">${T(L('Gambar wajah','Face photo'))}</div><div class="vtthumb scface" data-vtthumb="${a.face}" data-mime="image/jpeg"></div>`:''}
   ${typeof scFormHtml==='function'?scFormHtml(a):''}
   <div class="small muted" style="margin-top:8px">${T(L('Halaman','Pages'))}${nextLbl?` · <b>${T(L('seterusnya:','next:'))} ${esc(nextLbl)}</b>`:''}</div>
   <div class="vtpgs">${pagesHtml||`<div class="small muted">${T(L('Belum ada. Ambil gambar atau pilih fail.','None yet. Take a photo or pick a file.'))}</div>`}</div>
   <div class="vtsrc">
     <label class="btn sm">${ic('target',15)} ${T(L('Kamera','Camera'))}<input type="file" accept="image/*" capture="environment" data-vtfile="cam" hidden></label>
     <label class="btn ghost sm">${ic('up',15)} ${T(L('Galeri','Gallery'))}<input type="file" accept="image/*" multiple data-vtfile="img" hidden></label>
     <label class="btn ghost sm">${ic('book',15)} PDF<input type="file" accept="application/pdf,.pdf" data-vtfile="pdf" hidden></label></div>
   <div class="small muted" id="vtBusy"></div>
   <div class="row" style="gap:8px;margin-top:12px"><button class="btn" id="vtSave" ${a.pages.length?'':'disabled'}>${ic('check',16)} ${T(L('Simpan','Save'))}</button>${a.isNew?'':`<button class="btn ghost" id="vtDelDoc">${ic('trash',16)} ${T(L('Padam','Delete'))}</button>`}</div>`);
  vtFillThumbs(); }

async function vtFillThumbs(){ for(const el of document.querySelectorAll('[data-vtthumb]')){ const id=el.dataset.vtthumb, mime=el.dataset.mime; if(!id || mime==='application/pdf' || el.style.backgroundImage) continue;
  try{ const u=await vtUrl(id, mime); el.style.backgroundImage=`url("${u}")`; }catch(e){} } }

/* paparan (Mod tunjuk pegawai): skrin penuh putih, skrin kekal hidup */
async function vtView(docId, pi=0){ const d=VT.idx.docs.find(x=>x.id===docId); if(!d) return; closeSheet();
  VT.view={id:docId, i:pi}; let ov=$('#vtView'); if(!ov){ ov=document.createElement('div'); ov.id='vtView'; ov.setAttribute('role','dialog'); ov.setAttribute('aria-modal','true'); document.body.appendChild(ov); }
  const vl=VT.vlist&&VT.vlist.length>1?VT.vlist:null, vk=VT.vk||0, det=!VT.vlist, last=d.pages.length-1+(det?1:0); if(pi>last) pi=last; VT.view.i=pi;
  const isDet=det && pi===d.pages.length, p=isDet?{lbl:T(L('Butiran','Details')), mime:'det'}:d.pages[pi];
  const multi=last>0||!!vl, canPrev=pi>0||(vl&&vk>0), canNext=pi<last||(vl&&vk<vl.length-1);
  const dots = last>0 ? `<span class="vtdots">${Array.from({length:last+1},(_,k)=>`<i class="${k===pi?'on':''} ${det&&k===d.pages.length?'det':''}"></i>`).join('')}</span>` : '';
  ov.innerHTML=`<div class="vtvtop"><button class="vtvbtn" id="vtvClose" aria-label="${T(L('Tutup','Close'))}">${ic('x',22)}</button><div class="vtvt"><b>${esc(vtDocTitle(d))}</b><span>${isDet?esc(p.lbl):`${esc(p.lbl||'')} ${d.pages.length>1?`(${pi+1}/${d.pages.length})`:''}`}${vl?` · ${vk+1} / ${vl.length}`:''}</span></div><button class="vtvbtn" id="vtvPdf" aria-label="PDF">${ic('dl',19)}</button>${isDet?'':`<button class="vtvbtn" id="vtvText" aria-label="${T(L('Teks & nombor','Text & numbers'))}">${ic('copy',19)}</button>`}${isDet?'':`<button class="vtvbtn" id="vtvEdit" aria-label="${T(L('Sunting','Edit'))}">${ic('edit',20)}</button>`}</div>
   <div class="vtvimg ${isDet?'det':''}">${isDet?vtDetHtml(d):p.mime==='application/pdf'?`<div class="vtvpdf">${ic('book',40)}<div>${T(L('Dokumen PDF','PDF document'))}</div><button class="btn" id="vtvOpenPdf">${ic('ext',16)} ${T(L('Buka / kongsi / cetak PDF','Open / share / print PDF'))}</button></div>`:`<img id="vtvI" alt="${esc(vtDocTitle(d))}">`}</div>
   <div class="vtvbot">${multi?`<button class="vtvbtn" id="vtvPrev" ${canPrev?'':'disabled'} aria-label="${T(L('Sebelum','Previous'))}">‹</button>`:''}<span class="small vtvmid">${dots}<span>${isDet?T(L('Tekan untuk salin','Tap to copy')):T(L('Tunjuk kepada pegawai · naikkan kecerahan skrin','Show to the officer · turn up screen brightness'))}</span></span>${multi?`<button class="vtvbtn" id="vtvNext" ${canNext?'':'disabled'} aria-label="${T(L('Seterusnya','Next'))}">›</button>`:''}</div>`;
  ov.classList.add('on'); document.body.classList.add('vtviewing');
  if(isDet){ vtFillThumbs(); }
  else if(p.mime!=='application/pdf'){ try{ $('#vtvI').src=await vtUrl(p.id, p.mime); }catch(e){ toast(T(L('Fail tidak dapat dibuka','File could not be opened'))); } }
  try{ if('wakeLock' in navigator && !VT.wake) VT.wake=await navigator.wakeLock.request('screen'); }catch(e){} }
function vtDetHtml(d){ const st=vtExpState(d.exp,d.type), det=(d.data||[]).filter(x=>x.v && x.k!=='exp');
  const row=(k,v)=>`<button class="vtnum" data-vtcopy="${esc(v)}"><span class="small muted">${esc(k)}</span><b>${esc(v)}</b>${ic('copy',15)}</button>`;
  return `<div class="vtdet">
    <div class="vtdethead" style="--c:${(typeof VT_COL!=='undefined'&&VT_COL[d.type])||'#5f6b73'}">${d.face?`<div class="scfacebig" data-vtthumb="${d.face}" data-mime="image/jpeg"></div>`:''}
      <div><div class="vtdettype">${esc(typeof vtTypeName==='function'?vtTypeName(d):T(vtType(d.type).t))}</div><b>${esc(vtWhoName(d.who))}</b>${d.exp?`<div class="small">${T(L('Luput','Expires'))} ${fmtD(d.exp,false)}</div>`:''}${st&&st.c!=='ok'?`<span class="vtst ${st.c}">${esc(T(st.t))}</span>`:''}</div></div>
    ${det.length?`<div class="vtnums">${det.map(x=>row(typeof fldLabel==='function'?fldLabel(x.k):x.k, typeof fldShow==='function'?fldShow(x):x.v)).join('')}</div>`
      :`<p class="small muted">${T(L('Tiada butiran lagi. Tekan Sunting › "Isi auto dari gambar", atau isi sendiri.','No details yet. Tap Edit › "Auto-fill from photo", or fill them in yourself.'))}</p>`}
    <div class="row" style="gap:8px;flex-wrap:wrap;margin-top:12px"><button class="btn ghost sm" id="vtvText">${ic('copy',15)} ${T(L('Teks penuh & nombor','Full text & numbers'))}</button><button class="btn ghost sm" id="vtvEdit">${ic('edit',15)} ${T(L('Sunting','Edit'))}</button></div></div>`; }
function vtViewClose(){ const ov=$('#vtView'); if(ov){ ov.classList.remove('on'); ov.innerHTML=''; } document.body.classList.remove('vtviewing'); VT.view=null; VT.vlist=null; VT.vk=0; try{ VT.wake && VT.wake.release(); }catch(e){} VT.wake=null; }

/* ---------- PDF A4 (tanpa pustaka luar): setiap gambar = JPEG terus (DCTDecode) ---------- */
function vtPdfBuild(items){ // items: [{bytes, w, h, title, sub, mmW?, mmH?}] → Uint8Array
  const mm = v => v*72/25.4, PW=595.28, PH=841.89, M=mm(15);
  const objs=[]; const add = s => { objs.push(s); return objs.length; };
  const enc = s => vtEncTxt.encode(s);
  const pdfStr = s => '('+String(s).replace(/[^\x20-\x7E]/g,'?').replace(/([\\()])/g,'\\$1')+')';
  const font = add(enc('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>'));
  const pageIds=[]; const pagesRef = objs.length+1+items.length*3+1; // placeholder computed later
  const parts=[]; // [{img, content, page}]
  // susun: kad (IC) dua sisi dalam satu halaman jika saiz sebenar
  const pages=[]; let cur=null;
  for(const it of items){ if(it.mmW){ if(cur && cur.card && cur.list.length<2 && cur.doc===it.doc){ cur.list.push(it); continue; } cur={card:true, doc:it.doc, list:[it]}; pages.push(cur); } else { cur=null; pages.push({card:false, list:[it]}); } }
  const imgRefs=[], contentRefs=[], pageRefs=[];
  pages.forEach(pg=>{ let content=`BT /F1 11 Tf ${M} ${PH-M} Td ${pdfStr(pg.list[0].title)} Tj ET\n`;
    let y = PH-M-24;
    pg.list.forEach((it, k)=>{ const imgObj = add(null); imgRefs.push([imgObj, it]);
      let dw, dh; if(it.mmW){ dw=mm(it.mmW); dh=mm(it.mmH); } else { const maxW=PW-2*M, maxH=PH-2*M-34; const s=Math.min(maxW/it.w, maxH/it.h); dw=it.w*s; dh=it.h*s; }
      const x=(PW-dw)/2; y -= dh; if(it.sub) content+=`BT /F1 9 Tf ${x} ${y+dh+4} Td ${pdfStr(it.sub)} Tj ET\n`;
      content+=`q ${dw.toFixed(2)} 0 0 ${dh.toFixed(2)} ${x.toFixed(2)} ${y.toFixed(2)} cm /Im${k} Do Q\n`; y -= 22; pg['im'+k]=imgObj; });
    content+=`BT /F1 7 Tf ${M} ${mm(8)} Td ${pdfStr('Salinan peribadi - '+APP_NAME+' - '+new Date().toISOString().slice(0,10))} Tj ET\n`;
    const c=enc(content); const cRef=add(null); contentRefs.push([cRef, c]); pg.cRef=cRef; pg.pRef=add(null); pageRefs.push(pg); });
  const pagesObj = add(null), catalog = add(null);
  // isi objek tertunda
  imgRefs.forEach(([ref,it])=>{ objs[ref-1] = {head:`<< /Type /XObject /Subtype /Image /Width ${it.w} /Height ${it.h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${it.bytes.length} >>`, data:it.bytes}; });
  contentRefs.forEach(([ref,c])=>{ objs[ref-1] = {head:`<< /Length ${c.length} >>`, data:c}; });
  pageRefs.forEach(pg=>{ const xo=pg.list.map((_,k)=>`/Im${k} ${pg['im'+k]} 0 R`).join(' ');
    objs[pg.pRef-1] = enc(`<< /Type /Page /Parent ${pagesObj} 0 R /MediaBox [0 0 ${PW} ${PH}] /Resources << /Font << /F1 ${font} 0 R >> /XObject << ${xo} >> >> /Contents ${pg.cRef} 0 R >>`); });
  objs[pagesObj-1] = enc(`<< /Type /Pages /Kids [${pageRefs.map(p=>p.pRef+' 0 R').join(' ')}] /Count ${pageRefs.length} >>`);
  objs[catalog-1] = enc(`<< /Type /Catalog /Pages ${pagesObj} 0 R >>`);
  const chunks=[enc('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n')]; let off=chunks[0].length; const xref=[];
  objs.forEach((o,i)=>{ xref.push(off); let b; if(o && o.head){ const h=enc(`${i+1} 0 obj\n${o.head}\nstream\n`), t=enc('\nendstream\nendobj\n'); b=[h,o.data,t]; } else { b=[enc(`${i+1} 0 obj\n`), o, enc('\nendobj\n')]; } b.forEach(x=>{ chunks.push(x); off+=x.length; }); });
  const xs=`xref\n0 ${objs.length+1}\n0000000000 65535 f \n`+xref.map(o=>String(o).padStart(10,'0')+' 00000 n \n').join('')+`trailer\n<< /Size ${objs.length+1} /Root ${catalog} 0 R >>\nstartxref\n${off}\n%%EOF\n`;
  chunks.push(enc(xs)); const out=new Uint8Array(chunks.reduce((a,c)=>a+c.length,0)); let p=0; chunks.forEach(c=>{ out.set(c,p); p+=c.length; }); return out; }
async function vtImgDims(bytes){ const u=URL.createObjectURL(new Blob([bytes],{type:'image/jpeg'})); try{ const i=await new Promise((r,j)=>{ const im=new Image(); im.onload=()=>r(im); im.onerror=j; im.src=u; }); return [i.naturalWidth, i.naturalHeight]; } finally{ URL.revokeObjectURL(u); } }
async function vtMakePdf(){ const docs=VT.idx.docs.filter(d=>VT.sel.has(d.id)).sort((a,b)=>vtWhoRank(String(a.who))-vtWhoRank(String(b.who)) || vtRank(a.type)-vtRank(b.type)); const items=[], extra=[];
  for(const d of docs){ const ty=vtType(d.type);
    for(const [k,p] of d.pages.entries()){ const bytes=await vtGetBlob(p.id);
      if(p.mime==='application/pdf'){ extra.push(new File([bytes], `${vtDocTitle(d).replace(/[^\w\- ]+/g,' ').trim()}.pdf`, {type:'application/pdf'})); continue; }
      const [w,h]=await vtImgDims(bytes); const it={bytes, w, h, doc:d.id, title:vtDocTitle(d), sub:p.lbl||''};
      if(ty.card){ it.mmW=85.6; it.mmH=85.6*h/w; } else if(ty.pp && w>h){ it.mmW=125; it.mmH=125*h/w; }
      items.push(it); } }
  const files=[...extra]; if(items.length) files.unshift(new File([vtPdfBuild(items)], `Dokumen ${new Date().toISOString().slice(0,10)}.pdf`, {type:'application/pdf'}));
  return files; }
async function vtShareFiles(files, title){ if(navigator.canShare && navigator.canShare({files})){ try{ await navigator.share({files, title}); return 'shared'; }catch(e){ if(e && e.name==='AbortError') return 'cancel'; } }
  files.forEach(f=>{ const a=document.createElement('a'); a.href=URL.createObjectURL(f); a.download=f.name; document.body.appendChild(a); a.click(); setTimeout(()=>{ URL.revokeObjectURL(a.href); a.remove(); }, 4000); }); return 'download'; }

/* ---------- fail .jejak (kongsi ke isteri / sandaran) ---------- */
const VT_FILE_MAGIC = 'JEJAKVAULT1';
async function vtExport(pass){ const docs=VT.idx.docs.map(d=>Object.assign({}, d, {whoName: d.who===VT_SHARED?'':famName(+d.who)}));
  const blobs={}; for(const d of docs){ for(const p of d.pages) blobs[p.id]=vtB64(await vtGetBlob(p.id)); if(d.face) try{ blobs[d.face]=vtB64(await vtGetBlob(d.face)); }catch(e){} }
  const salt=vtRand(16), k=await vtPassKey(pass, salt, VT_ITER); const box=await vtSeal(k, vtEncTxt.encode(JSON.stringify({v:1, at:new Date().toISOString(), docs, blobs})), VT_FILE_MAGIC);
  const head=vtEncTxt.encode(VT_FILE_MAGIC+'\n'+JSON.stringify({salt:vtB64(salt), iter:VT_ITER, iv:vtB64(box.iv)})+'\n');
  const out=new Uint8Array(head.length+box.ct.length); out.set(head,0); out.set(box.ct, head.length);
  return new File([out], `Dokumen Jejak Umrah ${new Date().toISOString().slice(0,10)}.jejak`, {type:'application/octet-stream'}); }
async function vtImport(file, pass){ const buf=new Uint8Array(await file.arrayBuffer()); const n1=buf.indexOf(10), n2=buf.indexOf(10, n1+1);
  if(n1<0 || n2<0 || vtDecTxt.decode(buf.slice(0,n1))!==VT_FILE_MAGIC) throw new Error('format');
  const h=JSON.parse(vtDecTxt.decode(buf.slice(n1+1,n2))); const k=await vtPassKey(pass, vtUnb64(h.salt), h.iter);
  let data; try{ data=JSON.parse(vtDecTxt.decode(await vtOpen(k, {iv:vtUnb64(h.iv), ct:buf.slice(n2+1)}, VT_FILE_MAGIC))); }catch(e){ throw new Error('pass'); }
  let added=0, updated=0;
  for(const d of data.docs||[]){ const mine=VT.idx.docs.find(x=>x.id===d.id);
    if(mine && (mine.at||0)>=(d.at||0)) continue;
    let who=d.who; if(d.whoName){ const i=vtWhoByName(d.whoName); if(i>=0) who=String(i); }
    if(who!==VT_SHARED && !S.family[+who]) who=VT_SHARED;
    const pages=[]; for(const p of d.pages){ const id=await vtPutBlob(vtUnb64(data.blobs[p.id])); pages.push({id, mime:p.mime, lbl:p.lbl}); }
    if(mine){ for(const p of mine.pages) await vtDel('b:'+p.id).catch(()=>{}); Object.assign(mine, {who, type:d.type, label:d.label, exp:d.exp, note:d.note, at:d.at, pages, ocr:d.ocr||null, data:d.data||[], face: d.face&&data.blobs[d.face] ? await vtPutBlob(vtUnb64(data.blobs[d.face])) : null}); updated++; }
    else { VT.idx.docs.push({id:d.id, who, type:d.type, label:d.label, exp:d.exp, note:d.note, at:d.at, pages, ocr:d.ocr||null, data:d.data||[], face: d.face&&data.blobs[d.face] ? await vtPutBlob(vtUnb64(data.blobs[d.face])) : null}); added++; } }
  await vtSaveIdx(); return {added, updated}; }

function vtIcs(){ const st=icsDT(new Date()); const L1=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Jejak Umrah//BM','CALSCALE:GREGORIAN','METHOD:PUBLISH',`X-WR-CALNAME:${icsEsc(APP_NAME+' · '+T(L('Dokumen','Documents')))}`];
  VT.idx.docs.filter(d=>d.exp).forEach(d=>{ const e=d.exp.replace(/-/g,''); const t=vtDocTitle(d);
    L1.push('BEGIN:VEVENT',`UID:vault-${d.id}@${APP_SLUG}`,`DTSTAMP:${st}`,`DTSTART;VALUE=DATE:${e}`, icsFold(`SUMMARY:${icsEsc(T(L('Luput: ','Expires: '))+t)}`),
      'BEGIN:VALARM','ACTION:DISPLAY','TRIGGER:-P90D', icsFold(`DESCRIPTION:${icsEsc(T(L('90 hari lagi luput: ','Expires in 90 days: '))+t)}`),'END:VALARM',
      'BEGIN:VALARM','ACTION:DISPLAY','TRIGGER:-P30D', icsFold(`DESCRIPTION:${icsEsc(T(L('30 hari lagi luput: ','Expires in 30 days: '))+t)}`),'END:VALARM','END:VEVENT'); });
  L1.push('END:VCALENDAR'); return L1.join('\r\n'); }

/* ---------- acara ---------- */
function vtErr(msg){ const e=$('#vtErr'); if(e) e.textContent=msg; }
async function vtRefresh(){ render(); }
document.addEventListener('click', async e=>{
  if(route().v!=='vault' && !e.target.closest('#modal') && !e.target.closest('#vtView')) return;
  const q = s => e.target.closest(s);
  if(q('#vtCreate')){ const a=$('#vtPinNew').value, b=$('#vtPinNew2').value; if(!vtPinOk(a)) return vtErr(T(L('PIN mesti 6 digit nombor.','PIN must be 6 digits.'))); if(a!==b) return vtErr(T(L('PIN tidak sama.','PINs do not match.')));
    q('#vtCreate').disabled=true; VT.gv={}; await vtSetup(a); toast(T(L('Simpanan dokumen dicipta','Vault created'))); return vtRefresh(); }
  if(q('#vtLockBtn')){ vtLock(); return render(); }
  if(q('#vtSelOn')){ VT.selMode=true; VT.sel.clear(); return vtRefresh(); }
  if(q('#vtSelOff')){ VT.selMode=false; VT.sel.clear(); return vtRefresh(); }
  const add=q('[data-vtadd]'); if(add){ const w=add.dataset.vtadd; openSheet(`<div class="h2" style="margin-top:0">${T(L('Tambah dokumen','Add document'))} · ${esc(vtWhoName(w))}</div>
     <div class="vtsrc" style="flex-direction:column;align-items:stretch"><label class="btn">${ic('target',16)} ${T(L('Kamera — isi auto','Camera — auto-fill'))}<input type="file" accept="image/*" capture="environment" data-scfiles="${w}" hidden></label>
     <label class="btn ghost">${ic('up',16)} ${T(L('Galeri (boleh pilih banyak) — isi auto','Gallery (pick many) — auto-fill'))}<input type="file" accept="image/*" multiple data-scfiles="${w}" hidden></label>
     <label class="btn ghost">${ic('book',16)} ${T(L('PDF (dari Files / e-mel)','PDF (from Files / e-mail)'))}<input type="file" accept="application/pdf,.pdf" data-vtpdfin="${w}" hidden></label>
     <button class="btn ghost" data-vtmanual="${w}">${ic('edit',16)} ${T(L('Isi sendiri','Fill in manually'))}</button></div>`); return; }
  const man=q('[data-vtmanual]'); if(man){ vtAddSheet(man.dataset.vtmanual); return; }
  const card=q('[data-vtdoc]'); if(card && !e.target.closest('#modal')){ const id=card.dataset.vtdoc;
    if(VT.selMode){ VT.sel.has(id)?VT.sel.delete(id):VT.sel.add(id); return vtRefresh(); } VT.vlist=null; return vtView(id, 0); }
  const w=q('[data-vtwho]'); if(w && VT.add){ scFormRead(VT.add); VT.add.who=w.dataset.vtwho; return vtAddRender(); }
  const t=q('[data-vttype]'); if(t && VT.add){ scFormRead(VT.add); const lb=$('#vtLbl'), ex=$('#vtExp'); if(lb) VT.add.label=lb.value; if(ex) VT.add.exp=ex.value; VT.add.type=t.dataset.vttype; return vtAddRender(); }
  const pd=q('[data-vtpgdel]'); if(pd && VT.add){ scFormRead(VT.add); const lb=$('#vtLbl'), ex=$('#vtExp'); if(lb) VT.add.label=lb.value; if(ex) VT.add.exp=ex.value; VT.add.pages.splice(+pd.dataset.vtpgdel,1); return vtAddRender(); }
  if(q('#vtSave') && VT.add){ const a=VT.add, lb=$('#vtLbl'), ex=$('#vtExp'); if(lb) a.label=lb.value.trim().slice(0,60); if(ex) a.exp=ex.value;
    if(a.type==='other' && !a.label) return toast(T(L('Isi nama dokumen','Enter a document name')));
    if(typeof scFormRead==='function') scFormRead(a);
    const ty=vtType(a.type), doc={id:a.id, who:a.who, type:a.type, label:ty.custom?a.label:'', exp:ty.exp?a.exp:'', note:a.note, at:Date.now(), pages:a.pages, data:a.data||[], face:a.face||null};
    const old=VT.idx.docs.find(x=>x.id===a.id);
    if(old){ for(const p of old.pages) if(!a.pages.find(x=>x.id===p.id)){ await vtDel('b:'+p.id).catch(()=>{}); if(VT.urls[p.id]){ URL.revokeObjectURL(VT.urls[p.id]); delete VT.urls[p.id]; } } Object.assign(old, doc); }
    else VT.idx.docs.push(doc);
    VT.add._saved=true; await vtSaveIdx(); VT.add=null; closeSheet(); toast(T(L('Disimpan (tersulit)','Saved (encrypted)'))); return vtRefresh(); }
  if(q('#vtDelDoc') && VT.add){ if(!confirmTwice(e.target.closest('#vtDelDoc'))) return; const d=VT.idx.docs.find(x=>x.id===VT.add.id);
    if(d){ for(const p of d.pages) await vtDel('b:'+p.id).catch(()=>{}); VT.idx.docs=VT.idx.docs.filter(x=>x.id!==d.id); (VT.idx.del=VT.idx.del||{})[d.id]=Date.now(); await vtSaveIdx(); }
    VT.add=null; closeSheet(); vtGc().catch(()=>{}); toast(T(L('Dokumen dipadam','Document deleted'))); return vtRefresh(); }
  if(q('#vtvClose')){ vtViewClose(); return; }
  if(q('#vtvEdit') && VT.view){ const id=VT.view.id; vtViewClose(); vtAddSheet(null, id); return; }
  if(q('#vtvPrev') && VT.view){ if(VT.view.i>0) return vtView(VT.view.id, VT.view.i-1); if(VT.vlist && VT.vk>0){ VT.vk--; return vtView(VT.vlist[VT.vk], 0); } return; }
  if(q('#vtvNext') && VT.view){ const d=VT.idx.docs.find(x=>x.id===VT.view.id); if(d && VT.view.i<d.pages.length-1+(VT.vlist?0:1)) return vtView(VT.view.id, VT.view.i+1); if(VT.vlist && VT.vk<VT.vlist.length-1){ VT.vk++; return vtView(VT.vlist[VT.vk], 0); } return; }
  if(q('#vtvOpenPdf') && VT.view){ const d=VT.idx.docs.find(x=>x.id===VT.view.id), p=d.pages[VT.view.i]; const f=new File([await vtGetBlob(p.id)], `${vtDocTitle(d).replace(/[^\w\- ]+/g,' ').trim()}.pdf`, {type:'application/pdf'}); await vtShareFiles([f], vtDocTitle(d)); return; }
  if(q('#vtPdf')){ const b=q('#vtPdf'); b.disabled=true; b.textContent=T(L('Menyediakan PDF…','Preparing PDF…'));
    try{ const files=await vtMakePdf(); VT.lastPdf=files; const r=await vtShareFiles(files, APP_NAME+' · '+T(L('Dokumen','Documents'))); if(r==='download') toast(T(L('PDF dimuat turun — buka untuk cetak','PDF downloaded — open it to print'))); }
    catch(err){ console.error(err); toast(T(L('PDF tidak dapat dibuat','Could not make the PDF'))); }
    VT.selMode=false; VT.sel.clear(); return vtRefresh(); }
  if(q('#vtShare')){ location.hash='#sync'; return; }
  if(q('#vtShareOld')){ openSheet(`<div class="h2" style="margin-top:0">${T(L('Kongsi ke isteri / sandaran','Share to spouse / backup'))}</div>
     <p class="small">${T(L(`Semua ${VT.idx.docs.length} dokumen dibungkus dalam satu fail .jejak yang disulitkan dengan kata laluan. Hantar fail melalui WhatsApp / AirDrop, dan beritahu kata laluan secara berasingan (cth. telefon atau bersemuka) — jangan dalam mesej yang sama.`,`All ${VT.idx.docs.length} documents go into one .jejak file encrypted with a password. Send the file by WhatsApp / AirDrop and tell the password separately (e.g. by phone or in person) — not in the same message.`))}</p>
     <input id="vtPass1" class="vtin" type="password" autocomplete="new-password" placeholder="${T(L('Kata laluan (sekurang-kurangnya 8 aksara)','Password (at least 8 characters)'))}">
     <input id="vtPass2" class="vtin" type="password" autocomplete="new-password" placeholder="${T(L('Ulang kata laluan','Repeat password'))}">
     <div class="vterr" id="vtErr"></div><button class="btn block" id="vtExpGo">${ic('dl',16)} ${T(L('Sediakan & kongsi fail','Prepare & share file'))}</button>
     <div class="small muted" style="margin-top:8px">${T(L('Di telefon isteri: Jejak Umrah › Lagi › Simpanan dokumen › Terima fail .jejak. Simpan juga satu salinan sebagai sandaran (cth. dalam Google Drive / iCloud) — ia tetap tersulit.','On your spouse\'s phone: Jejak Umrah › More › Document vault › Receive a .jejak file. Also keep a copy as a backup (e.g. in Google Drive / iCloud) — it stays encrypted.'))}</div>`); return; }
  if(q('#vtExpGo')){ const a=$('#vtPass1').value, b=$('#vtPass2').value; if(a.length<8) return vtErr(T(L('Kata laluan mesti sekurang-kurangnya 8 aksara.','Password must be at least 8 characters.'))); if(a!==b) return vtErr(T(L('Kata laluan tidak sama.','Passwords do not match.')));
    const btn=q('#vtExpGo'); btn.disabled=true; btn.textContent=T(L('Menyulitkan…','Encrypting…'));
    try{ const f=await vtExport(a); VT.lastExport=f; closeSheet(); const r=await vtShareFiles([f], APP_NAME); toast(r==='download'?T(L('Fail .jejak dimuat turun','.jejak file downloaded')):T(L('Fail .jejak sedia','.jejak file ready'))); }
    catch(err){ console.error(err); vtErr(T(L('Gagal menyediakan fail.','Could not prepare the file.'))); btn.disabled=false; } return; }
  if(q('#vtImpGo') && VT.impFile){ const pass=$('#vtImpPass').value; const btn=q('#vtImpGo'); btn.disabled=true;
    try{ const r=await vtImport(VT.impFile, pass); VT.impFile=null; closeSheet(); toast(T(L(`Diterima: ${r.added} baru, ${r.updated} dikemas kini`,`Received: ${r.added} new, ${r.updated} updated`))); return vtRefresh(); }
    catch(err){ btn.disabled=false; vtErr(err.message==='pass'?T(L('Kata laluan salah.','Wrong password.')):T(L('Fail ini bukan fail .jejak yang sah.','This is not a valid .jejak file.'))); } return; }
  if(q('#vtIcs')){ const f=new File([vtIcs()], 'Peringatan dokumen.ics', {type:'text/calendar'}); await vtShareFiles([f], APP_NAME); return; }
  if(q('#vtPinChg')){ openSheet(`<div class="h2" style="margin-top:0">${T(L('Tukar PIN','Change PIN'))}</div>${vtPinPad('vtPinOld',T(L('PIN sekarang','Current PIN')))}${vtPinPad('vtPinA',T(L('PIN baru','New PIN')))}${vtPinPad('vtPinB',T(L('Ulang PIN baru','Repeat new PIN')))}<div class="vterr" id="vtErr"></div><button class="btn block" id="vtPinGo">${T(L('Tukar','Change'))}</button>`); return; }
  if(q('#vtPinGo')){ const o=$('#vtPinOld').value, a=$('#vtPinA').value, b=$('#vtPinB').value; if(!vtPinOk(a)) return vtErr(T(L('PIN baru mesti 6 digit.','New PIN must be 6 digits.'))); if(a!==b) return vtErr(T(L('PIN baru tidak sama.','New PINs do not match.')));
    try{ await vtChangePin(o, a); closeSheet(); toast(T(L('PIN ditukar','PIN changed'))); }catch(err){ vtErr(T(L('PIN sekarang salah.','Current PIN is wrong.'))); } return; }
  if(q('#vtWipe')){ if(!confirmTwice(q('#vtWipe'))) return; vtLock(); await vtClearAll(); S.vaultExp=[]; save(); toast(T(L('Semua dokumen dipadam dari telefon ini','All documents deleted from this phone'))); return render(); }
});
/* tekan dua kali untuk tindakan yang tidak boleh diundur */
function confirmTwice(btn){ if(btn.dataset.arm==='1') return true; btn.dataset.arm='1'; const b=btn.querySelector('b'); const old=b?b.textContent:''; if(b) b.textContent=T(L('Tekan sekali lagi untuk sahkan','Tap again to confirm')); else btn.lastChild.textContent=' '+T(L('Tekan lagi untuk sahkan','Tap again to confirm'));
  setTimeout(()=>{ btn.dataset.arm=''; if(b) b.textContent=old; }, 4000); return false; }
document.addEventListener('keydown', e=>{ if(e.key==='Enter' && e.target.id==='vtPinIn') e.target.dispatchEvent(new Event('input', {bubbles:true})); if(e.key==='Escape' && VT.view) vtViewClose(); });
document.addEventListener('input', async e=>{
  if(e.target.id==='vtPinIn'){ const v=e.target.value.replace(/\D/g,''); e.target.value=v; if(v.length<6) return; e.target.disabled=true;
    const r=await vtUnlock(v); if(r==='ok'){ return vtRefresh(); } e.target.disabled=false; e.target.value=''; e.target.focus();
    const m=await vtGet('meta'); vtErr(r==='wait'||(m&&m.until>Date.now()) ? T(L(`Terlalu banyak cubaan. Cuba lagi dalam ${Math.ceil((m.until-Date.now())/1000)} saat.`,`Too many attempts. Try again in ${Math.ceil((m.until-Date.now())/1000)} s.`)) : T(L(`PIN salah (${m.fail}/5).`,`Wrong PIN (${m.fail}/5).`))); }
  if(e.target.classList && e.target.classList.contains('vtpin') && e.target.id!=='vtPinIn') e.target.value=e.target.value.replace(/\D/g,'');
});
document.addEventListener('change', async e=>{ const el=e.target;
  if(el.dataset && el.dataset.vtpdfin!=null){ const f=el.files && el.files[0]; const w=el.dataset.vtpdfin; el.value=''; if(!f) return;
    if(f.size>15e6){ toast(T(L('PDF terlalu besar (maks 15 MB)','PDF too large (max 15 MB)'))); return; }
    try{ const bytes=new Uint8Array(await f.arrayBuffer()); const id=await vtPutBlob(bytes); VT.keep=new Set([id]); vtAddSheet(w); VT.add.pages.push({id, mime:'application/pdf', lbl:''}); VT.keep=null;
      if(!VT.add.label) VT.add.label=f.name.replace(/\.pdf$/i,'').slice(0,60); vtAddRender(); }
    catch(err){ console.error(err); toast(T(L('Fail tidak dapat dibaca','File could not be read'))); }
    return; }
  if(el.dataset && el.dataset.vtfile && VT.add){ const files=[...(el.files||[])]; if(!files.length) return; scFormRead(VT.add); const busy=$('#vtBusy'); if(busy) busy.textContent=T(L('Memproses…','Processing…'));
    const lb=$('#vtLbl'), ex=$('#vtExp'); if(lb) VT.add.label=lb.value; if(ex) VT.add.exp=ex.value;
    const ty=vtType(VT.add.type);
    try{ for(const f of files){ let bytes, mime;
        if(el.dataset.vtfile==='pdf'){ if(f.size>15e6){ toast(T(L('PDF terlalu besar (maks 15 MB)','PDF too large (max 15 MB)'))); continue; } bytes=new Uint8Array(await f.arrayBuffer()); mime='application/pdf'; }
        else { const r=await vtImgBytes(f); bytes=r.bytes; mime=r.mime; }
        const id=await vtPutBlob(bytes); const lbl = ty.pages && ty.pages[VT.add.pages.length] ? T(ty.pages[VT.add.pages.length]) : '';
        VT.add.pages.push({id, mime, lbl}); } }
    catch(err){ console.error(err); toast(T(L('Fail tidak dapat dibaca','File could not be read'))); }
    el.value=''; return vtAddRender(); }
  if(el.id==='vtImport'){ const f=el.files && el.files[0]; el.value=''; if(!f) return;
    if(typeof syMagic==='function' && await syMagic(f)===SY_MAGIC){ SYX.file=f; return syRecvSheet(); }
    VT.impFile=f;
    openSheet(`<div class="h2" style="margin-top:0">${T(L('Terima fail .jejak','Receive a .jejak file'))}</div><p class="small">${esc(f.name)}</p><input id="vtImpPass" class="vtin" type="password" autocomplete="off" placeholder="${T(L('Kata laluan fail','File password'))}"><div class="vterr" id="vtErr"></div><button class="btn block" id="vtImpGo">${ic('up',16)} ${T(L('Buka & simpan','Open & save'))}</button>`); }
});
/* buang fail tersulit yang tiada dalam senarai (cth. gambar diambil tetapi borang ditutup tanpa Simpan) */
async function vtGc(){ if(!VT.idx) return; const keep=new Set(); VT.idx.docs.forEach(d=>{ d.pages.forEach(p=>keep.add('b:'+p.id)); if(d.face) keep.add('b:'+d.face); }); if(VT.add){ VT.add.pages.forEach(p=>keep.add('b:'+p.id)); if(VT.add.face) keep.add('b:'+VT.add.face); } (VT.keep||[]).forEach(id=>keep.add('b:'+id));   // fail yang baru disimpan, belum masuk borang
  if(typeof SCAN!=='undefined' && SCAN.groups) SCAN.groups.forEach(g=>{ g.pages.forEach(p=>keep.add('b:'+p.id)); if(g.face) keep.add('b:'+g.face); });
  const db=await vtDb(); const keys=await new Promise((res,rej)=>{ const q=db.transaction('kv').objectStore('kv').getAllKeys(); q.onsuccess=()=>res(q.result); q.onerror=()=>rej(q.error); });
  for(const k of keys) if(typeof k==='string' && k.startsWith('b:') && !keep.has(k)) await vtDel(k).catch(()=>{}); }
