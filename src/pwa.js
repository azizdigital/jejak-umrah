/* ============================================================
   PWA: service worker, muat turun offline (dengan bar kemajuan),
   kemas kini versi baru, pasang ke skrin utama.
   Aktif hanya bila dibuka melalui http(s) (bukan fail tempatan).
   ============================================================ */
const PWA = {
  on: !window.NO_PWA && /^https?:$/.test(location.protocol) && 'serviceWorker' in navigator && 'caches' in window,
  build: window.APP_BUILD || '',
  reg: null, waiting: null, dl: null, deferredInstall: null,
  MEDIA_CACHE: 'ju-media'
};
const PL = (bm,en) => S.lang==='en' ? en : bm;
function fmtMB(b){ return (b/1048576).toFixed(b>10485760?0:1)+' MB'; }

/* Muat turun automatik hanya bila app DIPASANG (dibuka dari skrin utama),
   atau pengguna pernah mula muat turun sendiri. */
function pwaAutoOK(){ return isStandalone() || localStorage.getItem(LSP+'dlOptIn')==='1'; }

/* ---- bar status (atas skrin) ---- */
function pwaBar(html, pct, cls=''){
  let b=document.getElementById('pwabar');
  if(!html){ if(b) b.remove(); return; }
  if(!b){ b=document.createElement('div'); b.id='pwabar'; document.body.appendChild(b); }
  b.className=cls; b.innerHTML=`<div class="pwt">${html}</div>${pct!=null?`<div class="pwp"><i style="width:${Math.max(2,pct)}%"></i></div>`:''}`;
}

/* ---- senarai aset & status ---- */
async function pwaManifest(){
  try{ const r=await fetch('assets.json',{cache:'no-store'}); if(r.ok) return await r.json(); }catch(e){}
  const c=await caches.match('assets.json'); return c ? c.json() : null;
}
function pwaHave(){ try{ return JSON.parse(localStorage.getItem(LSP+'assets')||'{}'); }catch(e){ return {}; } }
function pwaSetHave(m){ localStorage.setItem(LSP+'assets', JSON.stringify(m)); }
async function pwaStatus(){
  const man=await pwaManifest(); if(!man) return null;
  const have=pwaHave(); const need=man.files.filter(f=>have[f.p]!==f.h);
  const total=man.files.reduce((a,f)=>a+f.s,0), left=need.reduce((a,f)=>a+f.s,0);
  return {man, need, total, left, done: man.files.length-need.length, n: man.files.length};
}

/* ---- muat turun semua untuk offline ---- */
async function pwaDownload(force=false){
  if(!PWA.on || PWA.dl) return;
  if(!navigator.onLine){ pwaBar('📴 '+PL('Tiada internet — muat turun akan disambung bila talian ada.','Offline — download will resume when online.'),null,'warn'); return; }
  const st=await pwaStatus(); if(!st) return;
  const have = force ? {} : pwaHave();
  const need = force ? st.man.files : st.need;
  if(!need.length){ pwaBar(null); return; }
  try{ navigator.storage?.persist?.(); }catch(e){}
  const cache=await caches.open(PWA.MEDIA_CACHE);
  const bytesTotal=st.man.files.reduce((a,f)=>a+f.s,0);
  let bytesDone=st.man.files.filter(f=>!need.includes(f)).reduce((a,f)=>a+f.s,0), nDone=st.man.files.length-need.length, fail=0;
  PWA.dl={stop:false};
  const show=()=>{ const pct=bytesDone/bytesTotal*100;
    pwaBar(`⬇️ <b>${PL('Menyimpan app untuk guna tanpa internet','Saving the app for offline use')}</b> · ${Math.floor(pct)}% <small>${nDone}/${st.man.files.length} ${PL('fail','files')} · ${fmtMB(bytesDone)} / ${fmtMB(bytesTotal)}</small>`, pct);
    if(route().v==='settings') pwaRefreshPanel(); };
  show();
  const q=[...need]; const workers=Array.from({length:4},async()=>{
    while(q.length && !PWA.dl.stop){
      const f=q.shift();
      try{
        const r=await fetch(f.p,{cache:'reload'}); if(!r.ok) throw r.status;
        await cache.put(new Request(f.p), r.clone()); await r.arrayBuffer();
        have[f.p]=f.h; bytesDone+=f.s; nDone++;
        if(nDone%5===0) pwaSetHave(have);
      }catch(e){ fail++; if(!navigator.onLine) PWA.dl.stop=true; }
      show();
    }
  });
  await Promise.all(workers);
  pwaSetHave(have);
  // buang fail lama yang tiada lagi dalam senarai
  const keep=new Set(st.man.files.map(f=>new URL(f.p,location.href).href));
  for(const req of await cache.keys()) if(!keep.has(req.url)) await cache.delete(req);
  const stopped=PWA.dl.stop; PWA.dl=null;
  if(fail || stopped){ pwaBar(`⚠️ ${PL(`${fail} fail belum disimpan. Akan dicuba lagi bila ada internet.`,`${fail} files not saved yet. Will retry when online.`)} <button class="mini" id="pwaRetry">${PL('Cuba lagi','Retry')}</button>`,null,'warn');
    const b=document.getElementById('pwaRetry'); if(b) b.onclick=()=>pwaDownload(); }
  else { pwaBar(`✅ <b>${PL('Siap! App boleh digunakan tanpa internet.','Done! The app now works offline.')}</b>`,100,'ok'); setTimeout(()=>pwaBar(null),4000); if(typeof probeMedia==='function'){ probeMedia(); } }
  if(route().v==='settings' && !typingNow()) render();
}
window.addEventListener('online',()=>{ if(!pwaAutoOK()) return; pwaStatus().then(s=>{ if(s && s.need.length) pwaDownload(); }); });

/* ---- kemas kini versi ---- */
function pwaShowUpdate(){
  // FORCE UPDATE: semua pengguna (termasuk app di skrin utama) terus dikemas kini
  if(PWA.reg && PWA.reg.waiting){ pwaApplyUpdate(false); return; }   // automatik: muat semula bila terbiar
  if(pwaForceOnce()) return;
  pwaBar(`🆕 <b>${PL('Versi baru Jejak Umrah tersedia.','A new version of Jejak Umrah is available.')}</b> <button class="mini" id="pwaUpd">${PL('Kemas kini sekarang','Update now')}</button>`,null,'upd');
  const b=document.getElementById('pwaUpd'); if(b) b.onclick=pwaApplyUpdate;
  if(route().v==='settings' && !typingNow()) render();
}
function pwaApplyUpdate(manual){
  const w=PWA.reg && PWA.reg.waiting;
  if(manual===false && w){ pwaActivateWhenIdle(); return; }
  if(manual!==false) PWA.manual=true; if(w){ pwaBar('⏳ '+PL('Mengemas kini…','Updating…')); w.postMessage('SKIP_WAITING'); }
  else if(manual!==false) location.reload(); else pwaReloadWhenIdle();
}
/* automatik: tunggu app terbiar, baru aktifkan versi baru (controllerchange → muat semula bila terbiar) */
function pwaActivateWhenIdle(){ if(PWA.actT) return; const go=()=>{ const w=PWA.reg && PWA.reg.waiting; if(!w){ clearInterval(PWA.actT); PWA.actT=0; return true; } if(document.visibilityState==='visible' && Date.now()-(window.LAST_TAP||0)>8000 && pwaIdle()){ clearInterval(PWA.actT); PWA.actT=0; w.postMessage('SKIP_WAITING'); return true; } return false; };
  if(!go()) PWA.actT=setInterval(go, 4000); }
async function pwaCheckUpdate(manual){
  if(!PWA.on || !PWA.reg) return;
  if(manual){ PWA.manual=true; toast('🔎 '+PL('Menyemak versi baru…','Checking for updates…')); }
  try{ await PWA.reg.update(); }catch(e){ if(manual) toast('📴 '+PL('Tiada internet','No internet')); return; }
  await new Promise(r=>setTimeout(r,1500));
  if(PWA.reg.waiting || PWA.reg.installing){ if(PWA.reg.installing) await new Promise(r=>PWA.reg.installing.addEventListener('statechange',e=>{ if(e.target.state==='installed'||e.target.state==='redundant') r(); })); pwaShowUpdate(); return; }
  if(!manual) pwaVersionCheck();
  if(manual){
    try{ const v=await (await fetch('version.json',{cache:'no-store'})).json();
      if(v.build && v.build!==PWA.build){ pwaShowUpdate(); return; } }catch(e){}
    toast('✓ '+PL('Anda sudah guna versi terkini','You have the latest version'));
  }
  if(pwaAutoOK()){ const st=await pwaStatus(); if(st && st.need.length) pwaDownload(); }
}
/* versi.json lain daripada versi yang sedang berjalan tetapi tiada SW baru menunggu:
   paksa muat semula SEKALI sahaja bagi setiap versi (elak gelung). */
function pwaForceOnce(build){
  const k=LSP+'forced';
  try{ if(build && sessionStorage.getItem(k)===build) return false; sessionStorage.setItem(k, build||'1'); }catch(e){}
  pwaHardRefresh(); return true;
}
async function pwaVersionCheck(){
  try{ const v=await (await fetch('version.json',{cache:'no-store'})).json();
    if(v.build && PWA.build && v.build!==PWA.build){ if(PWA.reg && (PWA.reg.waiting||PWA.reg.installing)) return; pwaForceOnce(v.build); } }catch(e){}
}
async function pwaHardRefresh(){
  // paksa: buang cache teras & daftar semula, kekalkan data pengguna & foto/audio
  pwaBar('⏳ '+PL('Memuat semula versi terkini…','Reloading the latest version…'));
  // selamat offline: minta SW baru dulu; buang cache lama hanya jika versi baru berjaya dimuat
  if(!navigator.onLine){ return; }
  try{ if(PWA.reg){ await PWA.reg.update(); const w=PWA.reg.waiting||PWA.reg.installing; if(w){ if(PWA.manual) w.postMessage&&w.postMessage('SKIP_WAITING'); else pwaActivateWhenIdle(); return; } } }catch(e){ return; }
  try{ const r=await fetch('index.html',{cache:'reload'}); if(!r.ok) return; }catch(e){ return; }
  for(const k of await caches.keys()) if(k.startsWith('ju-core')) await caches.delete(k);
  if(PWA.manual) location.reload(); else pwaReloadWhenIdle();
}

/* ---- pasang ke skrin utama ---- */
const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform==='MacIntel' && navigator.maxTouchPoints>1);
const isStandalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone===true;
window.addEventListener('beforeinstallprompt',e=>{ e.preventDefault(); PWA.deferredInstall=e; if(['home','settings'].includes(route().v)) render(); });
window.addEventListener('appinstalled',()=>{ PWA.deferredInstall=null; localStorage.setItem(LSP+'dlOptIn','1'); toast('✅ '+PL('App dipasang — foto sedang disimpan','App installed — saving photos')); render(); pwaDownload(); });
function pwaInstall(){
  if(PWA.deferredInstall){ PWA.deferredInstall.prompt(); PWA.deferredInstall.userChoice.finally(()=>{ PWA.deferredInstall=null; render(); }); return; }
  openSheet(`<div class="h2" style="margin-top:0">📲 ${PL('Pasang ke skrin utama','Add to Home Screen')}</div>
   ${isIOS?`<ol class="steps-ios"><li>${PL('Buka laman ini dalam <b>Safari</b>.','Open this page in <b>Safari</b>.')}</li><li>${PL('Tekan butang <b>Kongsi</b> <span class="kbd">⬆︎</span> di bawah skrin.','Tap the <b>Share</b> button <span class="kbd">⬆︎</span> at the bottom.')}</li><li>${PL('Pilih <b>Add to Home Screen</b> (Tambah ke Skrin Utama).','Choose <b>Add to Home Screen</b>.')}</li><li>${PL('Tekan <b>Add</b>. Ikon Jejak Umrah akan muncul di skrin utama.','Tap <b>Add</b>. The Jejak Umrah icon appears on your home screen.')}</li></ol>`
   :`<ol class="steps-ios"><li>${PL('Buka laman ini dalam <b>Chrome</b>.','Open this page in <b>Chrome</b>.')}</li><li>${PL('Tekan menu <b>⋮</b> di penjuru atas.','Tap the <b>⋮</b> menu at the top.')}</li><li>${PL('Pilih <b>Install app</b> / <b>Add to Home screen</b>.','Choose <b>Install app</b> / <b>Add to Home screen</b>.')}</li></ol>`}
   <div class="tipbox small">${PL('Selepas dipasang, app dibuka seperti app biasa dan data anda lebih selamat daripada dipadam oleh pelayar.','Once installed, it opens like a normal app and your data is safer from browser clean-up.')}</div>`);
}
function pwaInstallCard(){
  if(!PWA.on || isStandalone() || S.pwaHideInstall) return '';
  return `<div class="card pwainst"><span class="pi">📲</span><div style="flex:1"><b>${PL('Pasang Jejak Umrah di telefon','Install Jejak Umrah on your phone')}</b><div class="small muted">${PL('Selepas dipasang, semua foto (~5 MB) disimpan supaya app boleh digunakan tanpa internet.','Once installed, all photos (~5 MB) are saved so the app works without internet.')}</div></div>
   <button class="btn sm" id="pwaInst">${PL('Pasang','Install')}</button><button class="mini" id="pwaInstX" aria-label="Tutup">✕</button></div>`;
}

/* ---- panel dalam Tetapan ---- */
let PWA_ST=null;
async function pwaRefreshPanel(){
  const el=document.getElementById('pwapanel'); if(!el) return;
  if(!PWA.dl) PWA_ST=await pwaStatus();
  const st=PWA_ST; let est=null; try{ est=await navigator.storage?.estimate?.(); }catch(e){}
  const ok=st && !st.need.length;
  el.innerHTML = !PWA.on ? `<div class="small muted">${PL('Ciri ini aktif bila app dibuka melalui laman web (https).','These features work when the app is opened from the website (https).')}</div>` : `
   <div class="numrow"><span>📦</span><span>${PL('Versi','Version')}: <b>${esc(PWA.build||APP_VER)}</b></span></div>
   <div class="numrow"><span>${ok?'✅':'⬇️'}</span><span>${st?(ok?PL(`Sedia tanpa internet · ${st.n} fail · ${fmtMB(st.total)}`,`Ready offline · ${st.n} files · ${fmtMB(st.total)}`):PL(`Disimpan ${st.done}/${st.n} fail · baki ${fmtMB(st.left)}`,`Saved ${st.done}/${st.n} files · ${fmtMB(st.left)} left`)):PL('Status tidak diketahui','Status unknown')}</span></div>
   ${est?`<div class="numrow"><span>💾</span><span class="muted">${PL('Ruang digunakan','Storage used')}: ${fmtMB(est.usage||0)}</span></div>`:''}
   <div class="row" style="flex-wrap:wrap;gap:8px;margin-top:8px">
    <button class="btn sm" id="pwaChk">🔄 ${PL('Semak versi baru','Check for update')}</button>
    ${PWA.reg&&PWA.reg.waiting?`<button class="btn sm" id="pwaUpd2">🆕 ${PL('Kemas kini sekarang','Update now')}</button>`:''}
    <button class="btn sm ghost" id="pwaDl">⬇️ ${ok?PL('Muat turun semula semua','Re-download all'):PL('Muat turun untuk offline','Download for offline')}</button>
    <button class="btn sm ghost" id="pwaHard">♻️ ${PL('Paksa kemas kini','Force update')}</button>
    ${!isStandalone()?`<button class="btn sm ghost" id="pwaInst2">📲 ${PL('Pasang ke skrin utama','Install')}</button>`:''}
   </div>
   <div class="small muted" style="margin-top:6px">${PL('"Paksa kemas kini" memuat semula app dari internet. Senarai, cop pasport dan tetapan anda tidak terjejas.','"Force update" reloads the app from the internet. Your checklist, stamps and settings are kept.')}</div>`;
  const on=(id,f)=>{ const b=document.getElementById(id); if(b) b.onclick=f; };
  on('pwaChk',()=>pwaCheckUpdate(true)); on('pwaUpd2',pwaApplyUpdate); on('pwaDl',()=>{ localStorage.setItem(LSP+'dlOptIn','1'); pwaDownload(ok); }); on('pwaHard',pwaHardRefresh); on('pwaInst2',pwaInstall);
}

/* ---- sambung ke paparan sedia ada ---- */
(function(){
  const _settings=VIEWS.settings;
  VIEWS.settings=(r)=>{ let h=_settings(r); after(pwaRefreshPanel);
    if(PWA.on) h=h.replace(/<p style="margin-top:0">[^]*?<\/p>/g,'');
    const box=`<div class="h2">📲 ${PL('App & simpanan offline','App & offline storage')}</div><div class="card" id="pwapanel"><div class="small muted">…</div></div>`;
    const i=h.indexOf('<div class="warnbox small">'); return i>0 ? h.slice(0,i)+box+h.slice(i) : h+box; };
  const _home=VIEWS.home;
  VIEWS.home=(r)=>{ const c=pwaInstallCard(); if(c) after(()=>{ const b=document.getElementById('pwaInst'); if(b) b.onclick=pwaInstall; const x=document.getElementById('pwaInstX'); if(x) x.onclick=()=>{ S.pwaHideInstall=1; save(); render(); }; });
    const h=_home(r); if(!c) return h; const i=h.indexOf('<div class="h2">'); return i>0 ? h.slice(0,i)+c+h.slice(i) : c+h; };
})();

/* ---- daftar service worker ---- */
if(PWA.on){
  window.addEventListener('load', async ()=>{
    try{
      const lb=localStorage.getItem(LSP+'lastBuild');
      if(PWA.build){ if(lb && lb!==PWA.build) setTimeout(()=>toast('✅ '+PL('Jejak Umrah dikemas kini ke versi ','Jejak Umrah updated to version ')+APP_VER),900); localStorage.setItem(LSP+'lastBuild',PWA.build); }
      PWA.reg = await navigator.serviceWorker.register('sw.js');
      if(PWA.reg.waiting && navigator.serviceWorker.controller) pwaShowUpdate();
      PWA.reg.addEventListener('updatefound',()=>{ const nw=PWA.reg.installing; nw && nw.addEventListener('statechange',()=>{ if(nw.state==='installed' && navigator.serviceWorker.controller) pwaShowUpdate(); }); });
      let reloaded=false; const hadCtl=!!navigator.serviceWorker.controller;
      navigator.serviceWorker.addEventListener('controllerchange',()=>{ if(reloaded || !hadCtl) return; reloaded=true; pwaReloadWhenIdle(); });
      // muat turun automatik hanya bila app dibuka sebagai app yang dipasang
      if(pwaAutoOK()){ const st=await pwaStatus(); if(st && st.need.length) pwaDownload(); }
      // semak versi baru setiap kali app dibuka semula
      document.addEventListener('visibilitychange',()=>{ if(document.visibilityState==='visible') pwaCheckUpdate(false); });
      setTimeout(()=>pwaCheckUpdate(false), 3000);
    }catch(e){ console.warn('SW', e); }
  });
}

/* versi baru aktif: muat semula hanya bila selamat — bukan semasa menaip, sheet terbuka, dokumen dibuka atau sync berjalan */
function pwaIdle(){ const a=document.activeElement, rv=(typeof route==='function'?route().v:''); return !(a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)) && !document.querySelector('#modal.on, #profView, #salView') && rv!=='sync' && !(typeof SYX!=='undefined' && (SYX.file||SYX.data)) && Date.now()-((typeof VT!=='undefined' && VT.pickAt)||0)>60000
  && !(typeof VT!=='undefined' && VT.key) && !(typeof CL!=='undefined' && CL.busy) && !(typeof SCAN!=='undefined' && SCAN && SCAN.busy); }
function pwaReloadWhenIdle(){ if(PWA.manual){ location.reload(); return; }
  const go=()=>{ if(document.visibilityState==='visible' && Date.now()-(window.LAST_TAP||0)>8000 && !document.querySelector('#view input[type=file]:focus') && pwaIdle()){ location.reload(); return true; } return false; };
  if(go()) return; const t=setInterval(()=>{ if(go()) clearInterval(t); }, 4000); }   // tidak lagi muat semula bila app ke belakang (pemilih fail / AirDrop membuat app 'tersembunyi')
