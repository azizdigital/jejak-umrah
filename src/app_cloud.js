/* ============ SYNC ONLINE KELUARGA (v3.9) ============
   Satu keluarga sahaja (pemilik Apps Script Kiriman doa). Ketua menekan "Hidupkan sync online" sekali → pelayan
   menuntut peti; keluarga lain ditolak ('closed') dan tidak nampak apa-apa.
   Kunci keluarga ck: S.cloud.k (disync), atau diterbitkan dari rahsia Kiriman doa S.doa.m yang sudah dikongsi
   melalui Sync peranti — jadi telefon isteri & anak bersambung sendiri tanpa langkah tambahan.
     r   = HKDF(ck,'cloud-read')  → dihantar ke pelayan (peti = H(r))
     enc = HKDF(ck,'cloud-enc')   → AES-GCM, tidak pernah keluar dari telefon
   Data: sama seperti fail .jejak (semua kecuali tetapan peranti), TANPA Simpanan dokumen. */
const CL = { busy:false, again:false, timer:0, key:null, keyOf:'', merging:false, delay:6000, iv:90000 };
SY.cloud = SY.cloud || {};
/* asal: sync hanya bila ditekan (pilihan pengguna). SY.clAuto (peranti ini) = sync sendiri. */
const clAuto = () => !!SY.clAuto;
async function clKey(){ const k0=S.cloud && S.cloud.k, src = k0 ? 'k:'+k0 : (S.doa && S.doa.m ? 'd:'+S.doa.m : ''); if(!src) return null;
  if(CL.keyOf===src) return CL.key;
  const ck = k0 || doaB64(await doaHkdf(S.doa.m, 'cloud'));
  CL.key = { ck, r: doaB64(await doaHkdf(ck, 'cloud-read')), enc: await doaAesKey(await doaHkdf(ck, 'cloud-enc')) }; CL.keyOf=src; return CL.key; }
const clIsLocal = p => syIsLocal(p.split(SEP));
function clPack(){ syncTrack(); const st=syFlat(S), state={}, mt={};
  for(const p in st) if(!clIsLocal(p)) state[p]=st[p];
  for(const p in SY.mt) if(!clIsLocal(p)) mt[p]=SY.mt[p];
  return {v:1, dev:SY.dev, name:syDevName(), at:new Date().toISOString(), state, mt}; }
async function clGz(u8, de){ const cs = de ? new DecompressionStream('gzip') : new CompressionStream('gzip');
  return new Uint8Array(await new Response(new Blob([u8]).stream().pipeThrough(cs)).arrayBuffer()); }
async function clSeal(K, obj){ let u=DOA_ENC.encode(JSON.stringify(obj)), z='p';
  if(typeof CompressionStream==='function'){ try{ u=await clGz(u); z='g'; }catch(e){} }
  const iv=crypto.getRandomValues(new Uint8Array(12)), ct=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM', iv, additionalData:DOA_ENC.encode('jejak-cloud/'+z)}, K.enc, u));
  const o=new Uint8Array(12+ct.length); o.set(iv); o.set(ct,12); return z+vtB64(o); }
async function clOpen(K, d){ const z=d[0], u=vtUnb64(d.slice(1)); let p;
  try{ p=new Uint8Array(await crypto.subtle.decrypt({name:'AES-GCM', iv:u.slice(0,12), additionalData:DOA_ENC.encode('jejak-cloud/'+z)}, K.enc, u.slice(12))); }catch(e){ throw new Error('key'); }
  if(z==='g') p=await clGz(p, true); return JSON.parse(DOA_DEC.decode(p)); }
/* ada apa-apa di telefon ini yang belum ada di pelayan? (perubahan lebih baru, atau item yang pelayan tiada) */
function clNeedPush(R){ const Rs=R?R.state:{}, Rm=R?R.mt:{}, st=syFlat(S);
  for(const p in st) if(!clIsLocal(p) && !(p in Rs) && st[p]!==SY_DEFFLAT[p]) return true;
  for(const p in SY.mt) if(!clIsLocal(p) && (SY.mt[p]||0)>(Rm[p]||0)) return true;
  return false; }
const clOk = () => SY.cloud.st==='ok' || (SY.cloud.st==='err' && SY.cloud.was);
async function clSync(why){
  if(!DOA_API) return; if(CL.busy){ CL.again=true; return; } CL.busy=true; const out=()=>{ CL.busy=false; };
  const c=SY.cloud, quiet = why!=='manual' && why!=='claim';
  let K; try{ K=await clKey(); }catch(e){ K=null; } if(!K) return out();
  const ks=syHash(CL.keyOf); if(c.ks && c.ks!==ks){ for(const k of Object.keys(c)) delete c[k]; }   // kunci baru (diterima dari keluarga) → mula semula
  c.ks=ks;
  if(quiet && c.st==='closed' && why!=='boot') return out();                            // keluarga lain: jangan ganggu pelayan
  if(quiet && c.st==='closed' && Date.now()-(c.tried||0)<12*3600e3) return out();
  if(quiet && c.st==='free' && why!=='boot') return out();
  if(!navigator.onLine){ if(!quiet) toast(T(L('Tiada internet','No internet'))); return out(); }
  clPaint(); let changed=false, got=0; const t0=Date.now();
  try{
    for(let tries=0; tries<3; tries++){
      const g=await doaPost(DOA_API, {a:'sget', r:K.r}, 30000); let R=null;
      if(g.d){ R=await clOpen(K, g.d); CL.merging=true; try{ const n=syMerge(R); got=n.got+n.del; if(got) changed=true; } finally{ CL.merging=false; } }
      if(!clNeedPush(R)){ c.ver=g.ver; break; }
      try{ const p=await doaPost(DOA_API, {a:'sput', r:K.r, base:g.ver, d:await clSeal(K, clPack())}, 60000); c.ver=p.ver; break; }
      catch(e){ if(e.message!=='stale' || tries===2) throw e; } }
    if(!(S.cloud && S.cloud.k)){ CL.merging=true; S.cloud=Object.assign({}, S.cloud, {k:K.ck}); save(); CL.merging=false; }
    c.ks=syHash(clSrc());   // sumber kunci kini S.cloud.k (kunci sama)
    Object.assign(c, {st:'ok', was:true, at:new Date().toISOString(), err:''}); if((SY.dirtyAt||0)<=t0) SY.cleanAt=Date.now(); else SY.cleanAt=t0;
    if(why==='manual') toast(got ? T(L(`Sync siap · ${got} perubahan diterima`,`Synced · ${got} change(s) received`)) : T(L('Sync siap · semua terkini','Synced · all up to date')));
  }catch(e){ const m=String(e && e.message || e);
    if(m==='free' || m==='closed'){ c.st=m; c.tried=Date.now(); } else { c.st='err'; c.err=m; if(!quiet) toast(T(L('Sync online gagal — cuba lagi nanti','Online sync failed — try again later'))); } }
  finally{ CL.busy=false; sySave(); if(changed) clRender(); else clPaint();
    if(CL.again){ CL.again=false; clSchedule(1500); } } }
function clSchedule(ms){ clearTimeout(CL.timer); CL.pend=true; CL.timer=setTimeout(()=>{ CL.pend=false; clSync('edit'); }, ms==null?CL.delay:ms); }
/* data baru diterima: lukis semula, tetapi jangan ganggu orang yang sedang menaip / sheet terbuka */
function clRender(){ const a=document.activeElement, typing=a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName) && a.type!=='checkbox' && a.type!=='radio';
  if(typing || document.querySelector('#modal.on') || document.querySelector('#profView')){ CL.pending=true; return; } CL.pending=false; render(); }
document.addEventListener('focusout', ()=>{ if(CL.pending) setTimeout(()=>{ if(CL.pending) clRender(); }, 300); });
/* semak sama ada pelayan masih terbuka (untuk butang Hidupkan pada telefon ketua) */
/* kunci semasa (tanpa async): berubah bila telefon menerima kunci keluarga dari fail sync / QR */
const clSrc = () => { const k0=S.cloud && S.cloud.k; return k0 ? 'k:'+k0 : (S.doa && S.doa.m ? 'd:'+S.doa.m : ''); };
async function clProbe(){ if(!DOA_API || CL.busy || CL.probing || (clOk() && SY.cloud.ks===syHash(clSrc()))) return;
  const pk=syHash(clSrc()); if(pk===CL.probeKs && Date.now()-(CL.probedAt||0)<10000) return; CL.probing=true; CL.probedAt=Date.now(); CL.probeKs=pk;
  try{ await clProbe2(); } finally{ CL.probing=false; } }
async function clProbe2(){ const K=await clKey();
  if(K){ try{ await doaPost(DOA_API, {a:'sget', r:K.r}, 20000); Object.assign(SY.cloud, {st:'ok', was:true, ks:syHash(clSrc())}); }   // semak sahaja — tiada gabung/hantar
    catch(e){ const m=String(e.message); if(m==='closed'||m==='free') Object.assign(SY.cloud, {st:m, tried:Date.now(), ks:syHash(clSrc())}); else if(m==='op'){ SY.cloud.st='err'; SY.cloud.err='op'; } }
    sySave(); return clPaint(); }
  /* tiada kunci lagi: tanya pelayan sama ada masih terbuka — keputusan TIDAK disimpan (telefon ini mungkin menerima kunci keluarga kemudian) */
  try{ await doaPost(DOA_API, {a:'sget', r:doaB64(crypto.getRandomValues(new Uint8Array(32)))}, 20000); }
  catch(e){ CL.probe=String(e.message); }
  clPaint(); }
async function clClaim(){ if(!(S.cloud && S.cloud.k) && !(S.doa && S.doa.m)){ S.cloud={k:doaB64(crypto.getRandomValues(new Uint8Array(32)))}; save(); }
  const K=await clKey(); SY.cloud.ks=syHash(clSrc());
  try{ await doaPost(DOA_API, {a:'sclaim', r:K.r}, 30000); }
  catch(e){ const m=String(e.message); if(m==='closed'){ SY.cloud.st='closed'; sySave(); toast(T(L('Sync online ini milik keluarga lain','This online sync belongs to another family'))); render(); return; }
    toast(T(L('Tidak dapat sambung — semak internet','Could not connect — check internet'))); return; }
  SY.cloud.st='ok'; SY.cloud.was=true; sySave(); await clSync('claim'); toast(T(L('Sync online dihidupkan','Online sync turned on'))); render(); }

/* ---------- kad dalam Sync peranti ---------- */
function clCard(){ const c=SY.cloud;
  if(!DOA_API) return '';
  if(clOk()) return `<div class="card clcard" id="clCard">
     <div class="row" style="gap:10px;align-items:center"><span class="ti cl-ti ${c.st==='ok'?'on':'off'}">${ic('wifi',20)}</span><div style="flex:1"><b>${T(L('Sync online keluarga','Family online sync'))}</b>
       <div class="small muted" id="clStat">${clStatTxt()}</div></div></div>
     <button class="btn block" id="clNow" style="margin-top:10px" ${CL.busy?'disabled':''}>${ic('refresh',16)} ${CL.busy?T(L('Sedang sync…','Syncing…')):T(L('Sync sekarang','Sync now'))}</button>
     ${clPending()?`<div class="small clpend">${ic('alert',13)} ${T(L('Ada perubahan di telefon ini yang belum di-sync','This phone has changes not yet synced'))}</div>`:''}
     <div class="small muted" style="margin-top:8px">${clAuto()?T(L('Sync sendiri bila app dibuka dan selepas ada perubahan (perlu internet).','Syncs automatically when the app opens and after changes (needs internet).')):T(L('Tekan <b>Sync sekarang</b> untuk hantar perubahan telefon ini dan terima perubahan keluarga (perlu internet).','Tap <b>Sync now</b> to send this phone\'s changes and receive the family\'s (needs internet).'))}</div>
     <label class="sychk"><input type="checkbox" id="clAuto" ${clAuto()?'checked':''}> ${T(L('Sync auto di telefon ini','Auto-sync on this phone'))}</label>
     <div class="small muted vtnote" style="margin-top:6px">${ic('lock',13)} <span>${T(L('Disulitkan di telefon sebelum dihantar. Simpanan dokumen <b>tidak</b> disync online — guna <b>Hantar ke peranti lain</b> di bawah.','Encrypted on the phone before sending. Documents are <b>not</b> synced online — use <b>Send to another device</b> below.'))}</span></div></div>`;
  if(((c.st==='err' && c.err==='op') || (!c.st && CL.probe==='op')) && isHead()) return `<div class="card clcard" id="clCard"><b>${T(L('Sync online keluarga','Family online sync'))}</b>
     <div class="small muted" style="margin-top:4px">${T(L('Apps Script Kiriman doa masih versi lama. Tampal Code.gs baharu, kemudian Deploy › Manage deployments › Edit › Version: New version › Deploy. Buka semula skrin ini.','The Kiriman doa Apps Script is still the old version. Paste the new Code.gs, then Deploy › Manage deployments › Edit › Version: New version › Deploy. Reopen this screen.'))}</div>
     <button class="btn ghost block sm" id="clRetry" style="margin-top:8px">${ic('refresh',15)} ${T(L('Cuba lagi','Try again'))}</button></div>`;
  if((c.st==='free' || (!c.st && CL.probe==='free')) && isHead()) return `<div class="card clcard" id="clCard"><div class="row" style="gap:10px;align-items:center"><span class="ti cl-ti off">${ic('wifi',20)}</span><div style="flex:1"><b>${T(L('Sync online keluarga','Family online sync'))}</b>
     <div class="small muted">${T(L('Semua telefon keluarga sync sendiri melalui internet — tak perlu AirDrop lagi. Dokumen kekal manual.','All family phones sync on their own over the internet — no more AirDrop. Documents stay manual.'))}</div></div></div>
     <button class="btn block" id="clOn" style="margin-top:10px">${ic('wifi',16)} ${T(L('Hidupkan sync online','Turn on online sync'))}</button>
     ${!(S.doa && S.doa.m) && !(S.cloud && S.cloud.k) ? `<div class="small muted" style="margin-top:6px">${T(L('Selepas hidupkan, hantar sekali fail sync ke telefon isteri & anak (butang di bawah). Lepas itu semuanya auto.','After turning on, send one sync file to your family\'s phones (button below). After that it is automatic.'))}</div>`:''}</div>`;
  if((c.st==='closed' || (!clSrc() && !isHead() && CL.probe)) && Object.keys(SY.last||{}).length) return `<div class="card clcard" id="clCard"><div class="row" style="gap:10px;align-items:center"><span class="ti cl-ti off">${ic('wifi',20)}</span><div style="flex:1"><b>${T(L('Belum bersambung ke sync keluarga','Not connected to family sync yet'))}</b>
     <div class="small muted">${T(L('Telefon ini belum ada kunci sync keluarga yang betul. Di telefon ketua (yang tekan Hidupkan sync online): <b>Hantar ke peranti lain</b> → terima fail itu di sini dengan <b>Terima dari peranti lain</b>. Lepas itu butang Sync sekarang akan muncul.','This phone does not have the right family sync key yet. On the head\'s phone (the one that turned on online sync): <b>Send to another device</b> → receive it here with <b>Receive from another device</b>. Then the Sync now button appears.'))}</div></div></div>
     <button class="btn ghost block sm" id="clRetry" style="margin-top:8px">${ic('refresh',15)} ${T(L('Semak semula','Check again'))}</button></div>`;
  return ''; }
/* ada perubahan tempatan selepas sync terakhir? */
function clPending(){ return (SY.dirtyAt||0) > (SY.cleanAt||0); }   // jam telefon ini sahaja — tidak terjejas oleh jam telefon lain
function clStatTxt(){ const c=SY.cloud;
  if(CL.busy) return T(L('Sedang sync…','Syncing…'));
  if(c.st==='err') return `${T(L('Tiada sambungan · terakhir berjaya','Offline · last success'))} ${esc(syAgo(c.at))}`;
  return `${T(L('Bersambung · terakhir sync','Connected · last sync'))} ${esc(syAgo(c.at))}`; }
function clPaint(){ const cc=document.getElementById('clCard'); if(/^#sync/.test(location.hash) && !document.querySelector('#modal.on') && (!!clCard() !== !!cc || (cc && !CL.busy && !!cc.querySelector('.clpend') !== clPending()))){ render(); return; }
  const s=document.getElementById('clStat'), b=document.getElementById('clNow');
  if(s) s.textContent=clStatTxt().replace(/<[^>]+>/g,''); if(b){ b.disabled=CL.busy; b.innerHTML=`${ic('refresh',16)} ${CL.busy?T(L('Sedang sync…','Syncing…')):T(L('Sync sekarang','Sync now'))}`; } }
(function(){ const _v=VIEWS.sync; VIEWS.sync = (r) => {
  const ks=clSrc() ? syHash(clSrc()) : ''; if(SY.cloud.st && SY.cloud.ks!==ks && !CL.busy){ SY.cloud={}; sySave(); }   // kunci baru diterima → lupakan status lama ("tidak bersambung")
  if(!clOk()) setTimeout(clProbe, 50);
  let h=_v(r); if(clOk()) h=h.replace(T(L('melalui AirDrop / WhatsApp · tanpa pelayan','via AirDrop / WhatsApp · no server')), (clAuto()?T(L('online (auto) · AirDrop / WhatsApp untuk dokumen','online (auto) · AirDrop / WhatsApp for documents')):T(L('online (tekan Sync sekarang) · AirDrop / WhatsApp untuk dokumen','online (tap Sync now) · AirDrop / WhatsApp for documents'))));
  // kad online diletak SELEPAS kad manual: bila ia muncul (selepas semakan rangkaian) butang Hantar / Terima tidak teranjak
  const c=clCard(), mark=sec(T(L('Cara guna','How to use'))), k=h.indexOf(mark);
  const blk=`<div id="clSlot">${c?sec(T(L('Sync online keluarga','Family online sync')))+c:''}</div>`;
  return k<0 ? h+blk : h.slice(0,k)+blk+h.slice(k); }; })();
document.addEventListener('click', e=>{ if(!e.target.closest) return;
  if(e.target.closest('#clNow')){ clSync('manual'); return; }
  const au=e.target.closest('#clAuto'); if(au){ SY.clAuto=au.checked; sySave(); toast(au.checked?T(L('Sync auto dihidupkan','Auto-sync on')):T(L('Sync hanya bila ditekan','Sync only when tapped'))); if(au.checked) clSync('manual'); render(); return; }
  if(e.target.closest('#clRetry')){ SY.cloud={}; sySave(); CL.probedAt=0; CL.probe=''; clProbe(); return; }
  const on=e.target.closest('#clOn'); if(on){ if(on.dataset.arm!=='1'){ on.dataset.arm='1'; on.textContent=T(L('Tekan sekali lagi untuk sahkan','Tap again to confirm')); setTimeout(()=>{ if(on.isConnected && on.dataset.arm==='1'){ on.dataset.arm=''; on.innerHTML=`${ic('wifi',16)} ${T(L('Hidupkan sync online','Turn on online sync'))}`; } }, 4000); return; }
    on.disabled=true; on.textContent=T(L('Menyambung…','Connecting…')); clClaim(); return; } });

/* ---------- bila sync ---------- */
(function(){ const _save=save; save = function(){ _save.apply(this, arguments); if(clAuto() && SY_USER && !CL.merging && clOk() && !(document.activeElement && document.activeElement.matches && document.activeElement.matches('[data-fn],[data-psn]'))) clSchedule(); }; })();
document.addEventListener('visibilitychange', ()=>{ if(clAuto() && document.visibilityState==='visible') clSync('show'); });
window.addEventListener('online', ()=>{ if(clAuto()) clSync('online'); });
setInterval(()=>{ if(clAuto() && document.visibilityState==='visible' && clOk()) clSync('tick'); }, CL.iv);
setTimeout(()=>{ if(clAuto()) clSync('boot'); }, 1200);
/* minta storan kekal (Safari tidak memadam data app yang dipasang di Skrin Utama) */
try{ navigator.storage && navigator.storage.persist && navigator.storage.persist().catch(()=>{}); }catch(e){}
