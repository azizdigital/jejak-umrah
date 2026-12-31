/* ============ KIRIMAN DOA ============
   Saudara-mara isi borang docs/doa.html (pautan dari jemaah) → kiriman tersulit disimpan dalam Google Sheet
   (Apps Script, tools/doa/Code.gs) → app ini menarik, menyahsulit dan menyimpan dalam telefon untuk dibaca tanpa internet.
   Tanda "sudah didoakan" (tempat & masa) disulitkan dengan kunci keluarga dan diselaraskan antara telefon keluarga.
   Suis Ciri app: "doa" (tiada = ON). Laluan: #doa · #doa/baca (mod baca) · #doa/sambung (imbas QR keluarga). */
const DOA_API = (()=>{ const o=/^(127\.0\.0\.1|localhost)$/.test(location.hostname) && new URLSearchParams(location.search).get('doaapi'); return o==='none' ? '' : (o || DOA_API_URL); })();   // ujian tempatan: ?doaapi=<url>|none
const DOA_PL = [['multazam',L('Multazam','Multazam')],['hijr',L('Hijr Ismail','Hijr Ismail')],['kaabah',L('Depan Kaabah','Facing the Kaabah')],['maqam',L('Belakang Maqam Ibrahim','Behind Maqam Ibrahim')],
  ['safa',L('Safa & Marwah','Safa & Marwah')],['haram',L('Masjidil Haram','Masjidil Haram')],['raudhah',L('Raudhah','Raudhah')],['nabawi',L('Masjid Nabawi','Masjid Nabawi')],['arafah',L('Arafah','Arafah')],['lain',L('Tempat lain','Elsewhere')]];
const doaPlName = k => { const p=DOA_PL.find(x=>x[0]===k); return p?T(p[1]):String(k||'').replace(/[<>&"]/g,''); };
let DOA_K = null, DOA_KM = '', DOA_BUSY = false, DOA_ERR = '', DOA_LAST = 0, DOA_OPEN = {}, DOA_READ = null, DOA_CAM = null, DOA_DELARM = '';
async function doaK(){ if(!S.doa.m) return null; if(DOA_KM!==S.doa.m){ DOA_K=await doaKeys(S.doa.m); DOA_KM=S.doa.m; } return DOA_K; }
const doaOn = () => F('doa');
/* senarai kiriman (tidak dibuang), terbaru dahulu */
/* siapa boleh baca: penerima (pemilik pautan) + ketua keluarga. Doa lama tanpa penerima: ketua tetapkan (S.doa.as). */
const doaTo = x => (x && (x.to || (S.doa.as||{})[x.id] || (x.bx && (S.doa.bx||{})[x.bx]))) || '';   // keutamaan: pautan baharu (?u=) › ketua tetapkan satu doa › ketua padankan pautan lama (peti)
function doaIsMe(name){ if(!name || !S.meSet) return false; const i = typeof vtWhoByName==='function' ? vtWhoByName(name) : S.family.findIndex(f=>(f.n||'').trim().toLowerCase()===name.trim().toLowerCase()); return i>=0 && i===S.me; }
/* ketua boleh minta ahli lain bacakan (S.doa.rd {id:[nama]}): pembaca nampak & boleh baca doa itu, termasuk rahsia */
const doaReaders = id => ((S.doa.rd||{})[id]||[]).filter(Boolean);
const doaIsReader = id => doaReaders(id).some(doaIsMe);
function doaCanSee(x){ if(typeof isHead!=='function' || isHead()) return true; const to=doaTo(x); return to==='*' || doaIsMe(to) || doaIsReader(x.id); }
const doaTasks = () => doaList().filter(x=>doaIsReader(x.id));
function doaTaskMsg(name){ const xs=doaListAll().filter(x=>!doaDone(x.id) && doaReaders(x.id).includes(name)), first=String(name).split(' ')[0];
  return [`Assalamualaikum ${first}. Mohon bacakan doa-doa ini di Tanah Suci (Jejak Umrah › Kiriman doa › Tugasan saya):`, '',
    ...xs.map((x,i)=>{ const to=doaTo(x); return `${i+1}. ${x.n||'Tanpa nama'}${to&&to!==name?` (untuk ${doaToName(to)})`:''}: ${x.p?'[doa rahsia — buka dalam app]':x.h}`; }), '', `— ${famName(S.me)||''}`].join('\n'); }
function doaWaTo(name, text){ const f=(S.family||[]).find(f=>(f.n||'').trim()===name), n=f&&f.tel ? locNum(f.tel).replace(/\D/g,'') : '';
  return `https://wa.me/${n}?text=${encodeURIComponent(text)}`; }
function doaTaskCard(){ const xs=doaTasks(), b=xs.filter(x=>!doaDone(x.id)).length; if(!b) return '';
  return `<div class="card row doahome doatask" data-doatask="1"><span class="ti">${ic('hands',22)}</span><div style="flex:1"><b>${T(L(`${b} doa ditugaskan kepada anda`,`${b} prayer requests assigned to you`))}</b><div class="small muted">${T(L('Ketua keluarga minta anda bacakan','The family head asked you to read them'))}</div></div><span class="doanum">${b}</span>${ic('chev',18)}</div>`; }
function doaTaskHead(){ if(typeof isHead==='function' && !isHead()) return ''; const per={};
  for(const x of doaListAll()) if(!doaDone(x.id)) for(const n of doaReaders(x.id)) per[n]=(per[n]||0)+1;
  const ns=Object.keys(per); if(!ns.length) return '';
  return `<div class="card doatk"><b>${T(L('Tugasan bacaan','Reading assignments'))}</b>${ns.map(n=>`<div class="row" style="gap:8px;margin-top:8px"><span style="flex:1">${esc(n)} · ${per[n]} ${T(L('belum','to read'))}</span><a class="btn ghost sm" href="${doaWaTo(n, doaTaskMsg(n))}" target="_blank" rel="noopener">${ic('chat',15)} WhatsApp</a></div>`).join('')}</div>`; }
const doaToName = to => to==='*' ? T(L('Keluarga','Family')) : to;
function doaFilterChips(){ if(typeof isHead==='function' && !isHead()) return ''; const all=doaListAll(), f=S.doa.f||'';
  const names=[...new Set(all.map(doaTo).filter(Boolean))], none=all.filter(x=>!doaTo(x)).length; if(!names.length && !none) return '';
  const c=(k,t)=>`<button class="chip ${f===k?'on':''}" data-doaf="${esc(k)}">${esc(t)}</button>`;
  return `<div class="chips doaf"><span class="small muted">${T(L('Untuk:','For:'))}</span>${c('',T(L('Semua','All')))}${names.map(n=>c(n,doaToName(n))).join('')}${none?c('?',T(L(`Belum ditetapkan · ${none}`,`Not set · ${none}`))):''}</div>`; }
function doaToRow(id){ const x=Object.assign({}, S.doa.it[id], {id}), to=doaTo(x);
  if(x.to || (typeof isHead==='function' && !isHead())) return to?`<div class="small muted" style="margin:6px 0">${T(L('Dihantar untuk','Sent for'))}: <b>${esc(doaToName(to))}</b></div>`:'';
  const opts=[...S.family.map(f=>(f.n||'').trim()).filter(Boolean), '*'];
  return `<div class="small muted" style="margin-top:10px">${T(L('Doa ini untuk siapa? (doa lama tiada rekod — ketua tetapkan)','Who is this request for? (older request, no record — head decides)'))}</div>
   <div class="chips doaas">${opts.map(n=>`<button class="chip ${to===n?'on':''}" data-doaas="${esc(n)}" data-id="${id}">${esc(doaToName(n))}</button>`).join('')}</div>`; }
/* pautan lama yang sudah dikongsi (tanpa ?u=): setiap pautan ada peti (b) sendiri → ketua padankan sekali, semua doa melaluinya ikut */
let DOA_BXHI='';
function doaBoxCard(){ if(typeof isHead==='function' && !isHead()) return ''; const bx=S.doa.bx||{}, bn=S.doa.bn||{}, g={};
  for(const x of doaListAll()) if(x.bx && !x.to) (g[x.bx]=g[x.bx]||[]).push(x);
  const ks=Object.keys(g); if(!ks.length) return ''; const opts=[...S.family.map(f=>(f.n||'').trim()).filter(Boolean), '*'];
  const open=ks.some(k=>!bx[k]) || DOA_BXHI;
  return `<details class="card doabx" ${open?'open':''}><summary><b>${T(L('Pautan yang sudah dikongsi','Links already shared'))}</b> <span class="small muted">· ${ks.filter(k=>bx[k]).length}/${ks.length} ${T(L('dipadankan','matched'))}</span></summary>
   <div class="small muted" style="margin:6px 0">${T(L('Tampal pautan doa yang pernah dihantar (contoh pautan isteri) — app kenal pautan itu dan semua doa melaluinya akan berlabel penerima. Tidak perlu hantar pautan baharu.','Paste a prayer link you sent before (e.g. your spouse\'s) — the app recognises it and every request through it gets the right recipient. No need to send a new link.'))}</div>
   <div class="row" style="gap:6px"><input id="doaBxPaste" placeholder="https://…/doa.html?b=…" style="flex:1"><button class="btn sm" id="doaBxGo">${T(L('Kenal pasti','Identify'))}</button></div>
   ${ks.map(k=>{ const who=[...new Set(g[k].map(x=>x.n).filter(Boolean))].slice(0,3).join(', ');
     return `<div class="doabxrow ${DOA_BXHI===k?'hi':''}" style="margin-top:10px"><div class="small"><b>${bn[k]?`${T(L('Pautan','Link'))} “${esc(bn[k])}”`:`${T(L('Pautan','Link'))} ${esc(k.slice(0,4))}…`}</b> · ${g[k].length} ${T(L('doa','requests'))}${who?` · ${T(L('cth.','e.g.'))} ${esc(who)}`:''}</div>
      <div class="chips">${opts.map(n=>`<button class="chip ${bx[k]===n?'on':''}" data-doabx="${esc(n)}" data-b="${esc(k)}">${esc(doaToName(n))}</button>`).join('')}</div></div>`; }).join('')}</details>`; }
function doaBxPaste(txt){ let u; try{ u=new URL(String(txt||'').trim()); }catch(e){ toast(T(L('Itu bukan pautan doa','That is not a prayer link'))); return; }
  const P=Object.assign({}, Object.fromEntries(u.searchParams), Object.fromEntries(new URLSearchParams(u.hash.slice(1)))), b=P.b||'', n=(P.n||'').trim();
  if(!/^[A-Za-z0-9_-]{10,30}$/.test(b)){ toast(T(L('Itu bukan pautan doa','That is not a prayer link'))); return; }
  if(!Object.values(S.doa.it).some(x=>x && x.bx===b)){ toast(T(L('Belum ada doa melalui pautan ini (atau peti ini tiada dalam app). Tekan muat semula dahulu.','No requests through this link yet (or this box is not in the app). Refresh first.'))); return; }
  S.doa.bn=S.doa.bn||{}; if(n) S.doa.bn[b]=n.slice(0,60);
  const i = typeof vtMatchName==='function' ? vtMatchName(n) : -1, nm=i>=0 ? (S.family[i].n||'').trim() : '';
  if(nm){ S.doa.bx=S.doa.bx||{}; S.doa.bx[b]=nm; DOA_BXHI=''; save(); render(); toast(T(L(`Pautan “${n}” → ${nm}`,`Link “${n}” → ${nm}`))); return; }
  DOA_BXHI=b; save(); render(); toast(T(L(`Pautan “${n||b.slice(0,4)}” dijumpai — pilih penerimanya`,`Link “${n||b.slice(0,4)}” found — pick its recipient`))); }
function doaReadRow(id){ const rd=doaReaders(id);
  if(typeof isHead==='function' && !isHead()) return rd.length?`<div class="small muted" style="margin:6px 0">${T(L('Ketua minta bacakan','Head asked to read'))}: <b>${esc(rd.join(', '))}</b></div>`:'';
  const opts=S.family.map(f=>(f.n||'').trim()).filter(Boolean);
  return `<div class="small muted" style="margin-top:10px">${T(L('Minta ahli bacakan doa ini (boleh lebih dari seorang)','Ask members to read this (more than one is fine)'))}</div>
   <div class="chips doard">${opts.map(n=>`<button class="chip ${rd.includes(n)?'on':''}" data-doard="${esc(n)}" data-id="${id}">${esc(n)}</button>`).join('')}</div>
   ${rd.length?`<div class="row" style="gap:6px;flex-wrap:wrap;margin-top:6px">${rd.map(n=>`<a class="btn ghost sm" href="${doaWaTo(n, doaTaskMsg(n))}" target="_blank" rel="noopener">${ic('chat',14)} ${esc(T(L(`Beritahu ${n.split(' ')[0]}`,`Tell ${n.split(' ')[0]}`)))}</a>`).join('')}</div>`:''}`; }
/* rekod pengirim sudah dimaklumkan (S.doa.nt {id:{at,by}}), ikut sync supaya telefon lain tak hantar dua kali */
let DOA_NTASK='', DOA_EDT='';
const doaNt = id => (S.doa.nt||{})[id];
const doaNeedNt = id => doaDone(id) && !(doaNt(id)&&doaNt(id).at);
function doaNotifyRow(id, x, reply){ const nt=doaNt(id);
  if(nt && nt.at) return `<div class="doamk nt">${ic('chat',15)} ${T(L('Pengirim sudah dimaklumkan','Sender informed'))}: ${esc(doaWhen(nt.at))}${nt.by?' · '+esc(nt.by):''}</div>
    ${reply?`<a class="btn ghost sm block" href="${reply}" target="_blank" rel="noopener">${ic('chat',15)} ${T(L('Hantar sekali lagi','Send again'))}</a>`:''}
    <button class="btn ghost sm block" data-doantx="${id}" style="margin-top:6px">${T(L('Batal rekod maklum','Undo informed'))}</button>`;
  if(DOA_NTASK===id) return `<div class="card doantask"><b>${esc(T(L(`Dah hantar mesej kepada ${x.n}?`,`Did you send the message to ${x.n}?`)))}</b>
    <div class="row" style="gap:8px;margin-top:8px"><button class="btn sm" data-doant="${id}">${ic('check',15)} ${T(L('Ya, sudah','Yes, sent'))}</button><button class="btn ghost sm" data-doantno="${id}">${T(L('Belum','Not yet'))}</button></div></div>`;
  return `${reply?`<a class="btn block" href="${reply}" target="_blank" rel="noopener" data-doawa="${id}">${ic('chat',17)} ${esc(T(L(`Maklumkan ${x.n} di WhatsApp`,`Tell ${x.n} on WhatsApp`)))}</a>`:`<div class="small muted">${T(L('Pengirim tidak memberi nombor WhatsApp.','The sender gave no WhatsApp number.'))}</div>`}
    <button class="btn ghost sm block" data-doant="${id}" style="margin-top:6px">${T(L('Tandakan sudah dimaklumkan (cara lain)','Mark as informed (another way)'))}</button>`; }
function doaWhenEdit(id){ const m=S.doa.mk[id]; if(!m || !m.d) return '';
  if(DOA_EDT!==id) return `<button class="btn ghost sm" data-doaedt="${id}" style="margin:6px 0">${ic('clock',14)} ${T(L('Ubah tarikh/masa didoakan','Change date/time prayed'))}</button>`;
  const k=parts(new Date(m.at), TZNAME.KSA), v=`${k.iso}T${String(k.h).padStart(2,'0')}:${String(k.mi).padStart(2,'0')}`;
  return `<div class="card" style="margin:8px 0"><div class="small muted">${T(L('Masa sebenar dibacakan (waktu Saudi)','Actual time prayed (Saudi time)'))}</div>
    <input type="datetime-local" id="doaEdtIn" value="${v}" style="width:100%;margin:6px 0">
    <div class="row" style="gap:8px"><button class="btn sm" data-doaedtsave="${id}">${ic('check',15)} ${T(L('Simpan','Save'))}</button><button class="btn ghost sm" data-doaedtx="${id}">${T(L('Batal','Cancel'))}</button></div></div>`; }
/* pilih banyak doa sekali gus untuk ditugaskan (ketua sahaja) */
let DOA_SEL=null, DOA_SHOWN=[];
function doaSelBar(show){ if(typeof isHead==='function' && !isHead()) return ''; DOA_SHOWN=show.map(x=>x.id);
  if(!DOA_SEL) return show.length>1?`<button class="btn ghost sm" data-doasel="on" style="margin:4px 0 8px">${ic('check',14)} ${T(L('Pilih banyak untuk ditugaskan','Select several to assign'))}</button>`:'';
  const ids=[...DOA_SEL], n=ids.length, opts=S.family.map(f=>(f.n||'').trim()).filter(Boolean), allHas=nm=>n && ids.every(id=>doaReaders(id).includes(nm));
  return `<div class="doaselbar card"><div class="row" style="gap:8px;align-items:center"><b style="flex:1">${T(L(`${n} doa dipilih`,`${n} selected`))}</b>
     <button class="btn ghost sm" data-doasel="all">${T(L('Pilih semua','Select all'))}</button><button class="btn sm" data-doasel="off">${T(L('Siap','Done'))}</button></div>
   <div class="small muted" style="margin-top:6px">${n?T(L('Minta bacakan (tekan nama sekali lagi untuk buang):','Ask to read (tap a name again to remove):')):T(L('Tekan kad doa untuk pilih','Tap request cards to select'))}</div>
   ${n?`<div class="chips">${opts.map(nm=>`<button class="chip ${allHas(nm)?'on':''}" data-doaselrd="${esc(nm)}">${esc(nm)}</button>`).join('')}<button class="chip" data-doaselrd="">${T(L('Kosongkan tugasan','Clear assignments'))}</button></div>`:''}</div>`; }
function doaListAll(){ return Object.entries(S.doa.it).filter(([id,x])=>!S.doa.dl[id] && (x.h || !x.s)).map(([id,x])=>Object.assign({id}, x)).sort((a,b)=>b.at<a.at?-1:1); }
function doaList(){ const f=S.doa.f||''; return doaListAll().filter(x=>doaCanSee(Object.assign({}, S.doa.it[x.id], {id:x.id}))).filter(x=>!f || (f==='?' ? !doaTo(x) : doaTo(x)===f)); }
const doaDone = id => !!(S.doa.mk[id] && S.doa.mk[id].d);
function doaWhen(iso){ if(!iso) return ''; const k=parts(new Date(iso), TZNAME.KSA); return `${fmtDs(k.iso)} · ${hm12(k.h,k.mi)}`; }
function doaOwner(){ return (S.doa.nm||'').trim() || famName(S.me) || ''; }
function doaLink(){ if(!DOA_K) return ''; const base = /^(127\.0\.0\.1|localhost)$/.test(location.hostname) ? location.href.replace(/[#?].*$/,'').replace(/[^/]*$/,'') : APP_URL;
  const q=new URLSearchParams({b:DOA_K.b, s:DOA_K.s}); const n=doaOwner(); if(n) q.set('n', n.slice(0,60));
  if(S.meSet && famName(S.me)) q.set('u', famName(S.me).slice(0,60));   // penerima: doa melalui pautan ini untuk ahli ini
  // kunci dalam ?query (bukan #): sesetengah telefon/pelayar (cth. Android yang memasang app) membuang bahagian # semasa membuka pautan
  if(/^(127\.0\.0\.1|localhost)$/.test(location.hostname)&&DOA_API!==DOA_API_URL) q.set('doaapi', DOA_API);
  return `${base}doa.html?${q.toString()}`; }
/* mesej jemputan: templat (boleh diubah dalam Tetapan) — {nama} {tarikh} {pautan} diisi sendiri */
const DOA_TPL_DEF = L(`Assalamualaikum w.b.t. Insya-Allah, saya dan keluarga akan berangkat ke Tanah Suci untuk menunaikan Umrah. Saya mohon ampun dan maaf atas segala salah dan silap, dan halalkan makan minum. Mohon doakan perjalanan kami dipermudahkan dan Umrah kami mabrur.

Jika ada hajat yang ingin didoakan di Tanah Suci, tulislah di pautan ini (hanya kami yang dapat membacanya):
{pautan}`,
`Assalamualaikum. Insha'Allah, my family and I will be travelling to the Holy Land to perform Umrah. Please forgive us for any wrong we have done, and forgive anything of yours we have eaten or drunk. Please pray that our journey is easy and our Umrah accepted.

If you have a prayer you would like us to make in the Holy Land, write it at this link (only we can read it):
{pautan}`);
function doaTplRaw(){ return (S.doaTpl && S.doaTpl.trim()) ? S.doaTpl : T(DOA_TPL_DEF); }
function doaInvite(){ const n=doaOwner(), d=TRIP.start?fmtD(TRIP.start,false):'', link=doaLink();
  const nama = n || T(L('saya sekeluarga','my family and I'));
  let s=doaTplRaw().replace(/\{(nama|name)\}/gi, nama).replace(/\{(tarikh|date)\}/gi, d);
  return /\{(pautan|link)\}/i.test(s) ? s.replace(/\{(pautan|link)\}/gi, link) : s.trim()+'\n\n'+link; }
function doaTplCard(){ const custom=!!(S.doaTpl && S.doaTpl.trim());
  return `<div class="card doatpl" id="doatpl"><textarea id="doaTpl" rows="11" aria-label="${T(L('Templat mesej Kiriman doa','Prayer-request message template'))}">${esc(doaTplRaw())}</textarea>
   <div class="small muted">${T(L('App isi sendiri: {nama} = nama pada borang, {tarikh} = tarikh berangkat, {pautan} = pautan doa. Jika {pautan} dibuang, pautan diletak di hujung.','Filled in automatically: {nama} = name on the form, {tarikh} = departure date, {pautan} = prayer link. If {pautan} is removed, the link goes at the end.'))}</div>
   <div class="row" style="gap:8px;margin-top:10px;flex-wrap:wrap"><button class="btn sm" id="doaTplSave">${ic('check',15)} ${T(L('Simpan','Save'))}</button>${custom?`<button class="btn ghost sm" id="doaTplReset">${ic('refresh',15)} ${T(L('Guna templat asal','Use the original'))}</button>`:''}<button class="btn ghost sm" id="doaTplView">${T(L('Lihat mesej','Preview'))}</button></div></div>`; }

/* ---------- penyelarasan ---------- */
const doaClean = (o, at, bx) => ({bx:String(bx||'').slice(0,30), to:String(o.to||'').slice(0,60), n:String(o.n||'').slice(0,80), h:String(o.h||'').slice(0,1500), w:String(o.w||'').replace(/[^\d+]/g,'').slice(0,16), p:!!o.p, s:!!o.s, l:o.l==='en'?'en':'bm', at:String(at||'')});
const doaOldBoxes = () => [...new Set((S.doaOld||[]).map(o=>o&&o.m).filter(m=>m && m!==S.doa.m && /^[A-Za-z0-9_-]{43}$/.test(m)))].slice(-3);
let DOA_SAVED = '';
async function doaSync(force, gap){
  if(!doaOn() || !S.doa.m || !DOA_API || DOA_BUSY) return; if(!force && Date.now()-DOA_LAST<(gap||30000)) return;
  if(navigator.onLine===false){ DOA_ERR='off'; return; }
  DOA_BUSY=true; DOA_LAST=Date.now(); const before=JSON.stringify([S.doa.it,S.doa.mk,S.doa.dl].map(o=>Object.keys(o).length))+JSON.stringify(S.doa.mk);
  try{ const K=await doaK();
    while(S.doa.q.length){ const op=S.doa.q[0];
      if(op.o==='mark') await doaPost(DOA_API, {a:'mark', r:K.r, id:op.id, ct:await doaEnc(K.fam, op.v, K.b+'|'+op.id)});
      else if(op.o==='del') await doaPost(DOA_API, {a:'del', r:K.r, id:op.id});
      S.doa.q.shift(); save(); }
    const noBx=Object.values(S.doa.it).some(x=>x && !x.bx);   // kiriman lama tanpa rekod peti → ambil semula sekali untuk tandakan
    const j=await doaPost(DOA_API, {a:'list', r:K.r, since: (Object.keys(S.doa.it).length && S.doa.at && !noBx) ? S.doa.at : ''});   // ambil yang baru sahaja
    for(const [at,kind,id,data] of j.rows){
      if(kind==='m' && !S.doa.it[id]){ try{ const o=await doaDec(K.sub, data, K.b); S.doa.it[id]=doaClean(o, at, K.b); }catch(e){} }
      else if(kind==='m' && !S.doa.it[id].bx) S.doa.it[id]=Object.assign({}, S.doa.it[id], {bx:K.b});
      else if(kind==='k'){ try{ const o=await doaDec(K.fam, data, K.b+'|'+id); const cur=S.doa.mk[id]; if(!cur || (o.st||o.at||'')>=(cur.st||cur.at||'')) S.doa.mk[id]={d:!!o.d, pl:String(o.pl||''), at:String(o.at||''), st:String(o.st||o.at||''), by:String(o.by||'').slice(0,40)}; /* st: bila ditulis — masa didoakan boleh diubah ke belakang */ }catch(e){} }
      else if(kind==='x') S.doa.dl[id]=1; }
    // peti lama keluarga (bila dua telefon pernah cipta peti berbeza): terus ambil kiriman baru dari situ juga
    for(const o of doaOldBoxes()){ try{ const OK=await doaKeys(o); const jj=await doaPost(DOA_API, {a:'list', r:OK.r});
      for(const [at,kind,id,data] of jj.rows){ if(kind==='m' && !S.doa.it[id]){ try{ const x=await doaDec(OK.sub, data, OK.b); S.doa.it[id]=doaClean(x, at, OK.b); }catch(e){} }
        else if(kind==='m' && !S.doa.it[id].bx) S.doa.it[id]=Object.assign({}, S.doa.it[id], {bx:OK.b}); } }catch(e){} }
    S.doa.at=j.now||new Date().toISOString(); DOA_ERR='';
    const now2=JSON.stringify([S.doa.it,S.doa.mk,S.doa.dl]); if(now2!==DOA_SAVED){ DOA_SAVED=now2; save(); } else { try{ localStorage.setItem(KEY, JSON.stringify(S)); }catch(e){} }
  }catch(e){ DOA_ERR = navigator.onLine===false ? 'off' : 'net'; }
  finally{ DOA_BUSY=false; }
  const after=JSON.stringify([S.doa.it,S.doa.mk,S.doa.dl].map(o=>Object.keys(o).length))+JSON.stringify(S.doa.mk);
  const v=route().v; if(v==='doa' || (v==='home' && after!==before)) render(); }
function doaMark(id, d){ const ts=new Date(now().getTime()).toISOString(), v={d, pl:d?(S.doa.pl||'haram'):'', at:ts, st:ts, by:famName(S.me)||''};
  doaPutMark(id, v); }
/* ubah masa sebenar doa dibacakan (tanda lewat) */
function doaMarkAt(id, iso){ const cur=S.doa.mk[id]; if(!cur || !cur.d) return; doaPutMark(id, Object.assign({}, cur, {at:iso, st:new Date(now().getTime()).toISOString()})); }
function doaPutMark(id, v){
  S.doa.mk[id]=v; S.doa.q=S.doa.q.filter(o=>!(o.o==='mark'&&o.id===id)); S.doa.q.push({o:'mark', id, v}); save(); doaSync(true); }
function doaDel(id){ S.doa.dl[id]=1; S.doa.q.push({o:'del', id}); save(); doaSync(true); }

/* ---------- paparan ---------- */
function doaStatus(){ if(!DOA_API) return `<div class="doastat warn">${ic('alert',15)} ${T(L('Peti doa belum disambung ke pelayan (URL Apps Script belum ditetapkan).','The prayer box is not connected to a server yet (Apps Script URL not set).'))}</div>`;
  const t = DOA_BUSY ? T(L('Mengemas kini…','Updating…')) : DOA_ERR==='off' ? T(L('Tiada internet — memaparkan salinan dalam telefon','Offline — showing the copy on this phone')) : DOA_ERR ? T(L('Tidak dapat mengemas kini — cuba lagi nanti','Could not update — try again later'))
    : S.doa.at ? T(L(`Dikemas kini ${doaWhen(S.doa.at)}`,`Updated ${doaWhen(S.doa.at)}`)) : '';
  const pend = S.doa.q.length ? ` · ${S.doa.q.length} ${T(L('tanda menunggu internet','marks waiting for internet'))}` : '';
  return `<div class="doastat">${esc(t)}${pend}<button class="mini" id="doaSync" aria-label="${T(L('Kemas kini','Refresh'))}" ${DOA_BUSY?'disabled':''}>${ic('refresh',15)}</button></div>`; }
function doaItemHtml(x){ const done=doaDone(x.id), m=S.doa.mk[x.id], hide=x.p && !DOA_OPEN[x.id];
  const to=doaTo(x), sel=DOA_SEL && DOA_SEL.has(x.id);
  return `<div class="card doait ${done?'done':''} ${DOA_SEL?'selmode':''} ${sel?'sel':''}" data-doaid="${x.id}"><div class="row">${DOA_SEL?`<span class="doack">${sel?ic('check',14):''}</span>`:''}<b>${esc(x.n||T(L('Tanpa nama','No name')))}</b>${x.p?`<span class="tag">${ic('lock',12)} ${T(L('Rahsia','Private'))}</span>`:''}<span class="tag doato">${to?`${T(L('Untuk','For'))}: ${esc(doaToName(to))}`:T(L('Untuk siapa?','For whom?'))}</span>${doaReaders(x.id).length?`<span class="tag doard">${T(L('Bacakan','Read by'))}: ${esc(doaReaders(x.id).join(', '))}</span>`:''}<span class="small muted" style="margin-left:auto">${esc(doaWhen(x.at))}</span></div>
   <div class="doah ${hide?'muted':''}">${hide?T(L('Tekan untuk buka','Tap to open')):esc(x.h)}</div>
   ${done?`<div class="doamk">${ic('check',14)} ${esc(doaPlName(m.pl))} · ${esc(doaWhen(m.at))}${m.by?' · '+esc(m.by):''}</div>`:''}</div>`; }
VIEWS.doa = (r) => {
  if(!doaOn()) return VIEWS.more();
  if(r.a==='baca') return doaReadView();
  if(r.a==='sambung') return doaJoinView();
  if(!S.doa.m) return `${hdr(T(L('Kiriman doa','Prayer requests')), T(L('Saudara-mara menulis hajat doa melalui satu pautan; ia masuk ke app ini untuk dibacakan di Tanah Suci.','Family and friends write prayer requests through a link; they arrive in this app to be read in the Holy Land.')))}
   <div class="card doahero"><ol class="story"><li>${T(L('Cipta peti doa, kemudian kongsi pautan melalui WhatsApp.','Create a prayer box, then share the link on WhatsApp.'))}</li><li>${T(L('Pengirim isi nama & hajat — tidak perlu app atau akaun.','Senders fill in name & request — no app or account needed.'))}</li><li>${T(L('Doa disulitkan dalam telefon pengirim. Hanya telefon anda dan keluarga boleh membacanya.','Requests are encrypted on the sender\'s phone. Only your and your family\'s phones can read them.'))}</li><li>${T(L('Di Makkah/Madinah: buka Mod baca, tanda "sudah didoakan" dan maklumkan pengirim.','In Makkah/Madinah: open Reading mode, mark "prayed for" and let the sender know.'))}</li></ol>
    <button class="btn block" id="doaNew">${ic('plus',17)} ${T(L('Cipta peti doa saya','Create my prayer box'))}</button>
    <button class="btn ghost block" data-go="doa/sambung" style="margin-top:8px">${ic('qr',17)} ${T(L('Sambung dari telefon keluarga (imbas QR)','Join from a family phone (scan QR)'))}</button></div>${footer()}`;
  doaK().then(()=>{ const l=$('#doaLinkTxt'); if(l && !l.textContent) render(); }); doaSync();
  const all=doaList(), belum=all.filter(x=>!doaDone(x.id)), sudah=all.filter(x=>doaDone(x.id)), tasks=doaTasks(), tb=tasks.filter(x=>!doaDone(x.id)).length;
  const tab = (S.doa.tab==='tugas' && !tasks.length) ? 'belum' : (S.doa.tab||'belum');
  const blm=all.filter(x=>doaNeedNt(x.id));
  const show = tab==='sudah'?sudah : tab==='semua'?all : tab==='tugas'?tasks : tab==='maklum'?blm : belum;
  return `${hdr(T(L('Kiriman doa','Prayer requests')), T(L(`${all.length} kiriman · ${belum.length} belum didoakan`,`${all.length} requests · ${belum.length} not yet prayed for`)))}
   ${doaStatus()}
   ${tb && tab!=='tugas'?doaTaskCard():''}
   ${belum.length?`<button class="btn block doaread" data-go="doa/baca">${ic('book',18)} ${T(L(`Mod baca — ${belum.length} doa`,`Reading mode — ${belum.length} requests`))}</button>`:''}
   <div class="chips doatabs">${[['belum',L('Belum','To pray'),belum.length],['sudah',L('Sudah','Prayed'),sudah.length],['semua',L('Semua','All'),all.length], ...(blm.length||tab==='maklum'?[['maklum',L('Belum dimaklumkan','Not yet informed'),blm.length]]:[]), ...(tasks.length?[['tugas',L('Tugasan saya','My assignments'),tb]]:[])].map(([k,t,n])=>`<button class="chip ${tab===k?'on':''}" data-doatab="${k}">${T(t)} · ${n}</button>`).join('')}</div>
   ${doaFilterChips()}
   ${doaTaskHead()}
   ${doaSelBar(show)}
   ${doaBoxCard()}
   ${show.length?show.map(doaItemHtml).join(''):`<div class="card muted small">${tab==='maklum'?T(L('Semua pengirim yang sudah didoakan telah dimaklumkan.','Every sender whose request was prayed for has been informed.')):tab==='belum'&&all.length?T(L('Alhamdulillah — semua doa sudah dibacakan.','Alhamdulillah — every request has been prayed for.')):T(L('Belum ada kiriman. Kongsi pautan di bawah kepada saudara-mara.','No requests yet. Share the link below with family and friends.'))}</div>`}
   ${sec(T(L('Kongsi pautan','Share the link')))}
   <div class="card doashare"><div class="small muted">${T(L('Nama pada borang','Name on the form'))}</div><input id="doaNm" value="${esc(S.doa.nm||'')}" placeholder="${esc(famName(S.me)||T(L('contoh: Aziz & keluarga','e.g. Aziz & family')))}" maxlength="60">
    <div class="doalink" id="doaLinkTxt">${esc(doaLink())}</div>
    <details class="doamsg"><summary>${T(L('Lihat mesej yang akan dihantar','See the message that will be sent'))}</summary><div class="doamsgtx">${esc(doaInvite())}</div><button class="mini" data-go="settings" data-doatpl="1">${ic('edit',13)} ${T(L('Ubah templat dalam Tetapan','Edit the template in Settings'))}</button></details>
    <a class="btn block" id="doaWa" href="https://wa.me/?text=${encodeURIComponent(doaInvite())}" target="_blank" rel="noopener">${ic('chat',17)} ${T(L('Kongsi di WhatsApp','Share on WhatsApp'))}</a>
    <div class="row doamore"><button class="btn ghost sm" id="doaCopy">${ic('copy',15)} ${T(L('Salin pautan','Copy link'))}</button><button class="btn ghost sm" id="doaQr">${ic('qr',15)} QR</button></div></div>
   ${sec(T(L('Telefon keluarga','Family phones')))}
   <div class="card row doafam" id="doaFam"><span class="ti">${ic('users',20)}</span><div style="flex:1"><b>${T(L('Sambung telefon isteri / anak','Connect spouse / child phones'))}</b><div class="small muted">${T(L('Tunjuk QR ini; telefon lain imbas dari Kiriman doa › Sambung. Tanda "sudah didoakan" diselaraskan.','Show this QR; the other phone scans it from Prayer requests › Join. "Prayed for" marks stay in sync.'))}</div></div>${ic('chev',18)}</div>
   ${footer()}`; };

function doaReadView(){
  if(!DOA_READ) DOA_READ={ids:doaList().filter(x=>!doaDone(x.id)).reverse().map(x=>x.id), i:0};
  const ids=DOA_READ.ids, i=Math.min(DOA_READ.i, ids.length), x=S.doa.it[ids[i]];
  const pl=`<div class="chips doapl">${DOA_PL.map(([k,t])=>`<button class="chip ${S.doa.pl===k?'on':''}" data-doapl="${k}">${T(t)}</button>`).join('')}</div>`;
  if(!x) return `<div class="doabaca">${hdr(T(L('Mod baca','Reading mode')))}<div class="card doaend"><div class="ar">الْحَمْدُ لِلّٰهِ</div><b>${T(L(`Selesai — ${ids.length} doa telah dibacakan`,`Done — ${ids.length} requests prayed for`))}</b><div class="small muted">${T(L('Maklumkan pengirim dari senarai Sudah (butang WhatsApp).','Let senders know from the Prayed list (WhatsApp button).'))}</div><button class="btn block" id="doaReadEnd" style="margin-top:12px">${ic('check',17)} ${T(L('Kembali ke senarai','Back to the list'))}</button></div></div>`;
  return `<div class="doabaca">${hdr(T(L('Mod baca','Reading mode')), T(L(`${i+1} daripada ${ids.length} · tempat: pilih sekali`,`${i+1} of ${ids.length} · place: choose once`)))}${pl}
   <div class="card doacard"><div class="lbl">${T(L('HAJAT DARIPADA','REQUEST FROM'))}${x.p?` · ${T(L('RAHSIA','PRIVATE'))}`:''}</div><div class="doan">${esc(x.n||'')}</div><div class="doabig">${esc(x.h)}</div></div>
   <button class="btn block doanext" id="doaReadDone" ${S.doa.pl?'':'disabled'}>${ic('check',19)} ${S.doa.pl?T(L(`Sudah didoakan di ${doaPlName(S.doa.pl)}`,`Prayed for at ${doaPlName(S.doa.pl)}`)):T(L('Pilih tempat dahulu','Choose the place first'))}</button>
   <div class="row doamore"><button class="btn ghost sm" id="doaReadPrev" ${i?'':'disabled'}>${ic('back',15)} ${T(L('Sebelum','Previous'))}</button><button class="btn ghost sm" id="doaReadSkip">${T(L('Langkau','Skip'))} ${ic('chev',15)}</button></div></div>`; }

function doaJoinView(){ return `${hdr(T(L('Sambung peti doa keluarga','Join the family prayer box')), T(L('Di telefon yang sudah ada peti: Kiriman doa › Sambung telefon isteri / anak. Imbas QR yang dipaparkan.','On the phone that has the box: Prayer requests › Connect spouse / child phones. Scan the QR shown.')))}
   <div class="card"><button class="btn block" id="doaScan">${ic('qr',17)} ${T(L('Imbas QR','Scan QR'))}</button>
    <div id="doaCam" class="til-cam hide"><video id="doaVid" playsinline muted></video><button class="mini" id="doaCamX">${ic('x',14)}</button></div>
    <div class="small muted" style="margin-top:12px">${T(L('Atau tampal kod (bermula "jejakdoa1."):','Or paste the code (starts with "jejakdoa1."):'))}</div>
    <div class="row" style="gap:8px;margin-top:6px"><input id="doaPaste" placeholder="jejakdoa1.…" style="flex:1"><button class="btn sm" id="doaPasteGo">${T(L('Sambung','Join'))}</button></div></div>${footer()}`; }
const doaParse = t => { const m=/jejakdoa1\.([A-Za-z0-9_-]{43})/.exec(String(t||'')); return m?m[1]:''; };
function doaJoin(m){ if(!m){ toast(T(L('Kod tidak sah','Invalid code'))); return; } setTimeout(()=>{ if(typeof clSync==='function' && typeof clAuto==='function' && clAuto()) clSync('boot'); }, 1500);
  if(S.doa.m && S.doa.m!==m && doaList().length && !S.doa._ok){ S.doa._ok=1; toast(T(L('Telefon ini sudah ada peti lain. Tekan Sambung sekali lagi — kiriman sedia ada dikekalkan.','This phone already has another box. Tap Join again — existing requests are kept.'))); return; }
  doaStopCam(); const o=S.doa; if(o.m && o.m!==m){ S.doaOld=S.doaOld||[]; if(!S.doaOld.some(x=>x&&x.m===o.m)) S.doaOld.push({m:o.m}); }
  S.doa=Object.assign(structuredClone(DEF.doa), {m, nm:o.nm, pl:o.pl, it:o.it||{}, mk:o.mk||{}, dl:o.dl||{}, as:o.as||{}, bx:o.bx||{}, bn:o.bn||{}, rd:o.rd||{}, nt:o.nt||{}}); save(); /* peti lama: kiriman dikekalkan & terus diambil */ vib(20); toast(T(L('Peti doa keluarga disambung','Family prayer box connected'))); go('doa'); doaSync(true); }
function doaStopCam(){ try{ DOA_CAM&&DOA_CAM.getTracks().forEach(t=>t.stop()); }catch(e){} DOA_CAM=null; const c=$('#doaCam'); if(c) c.classList.add('hide'); }
async function doaScan(){ const box=$('#doaCam'), v=$('#doaVid'); if(!box||!v) return;
  if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){ toast(T(L('Kamera tidak tersedia — guna tampal kod','Camera unavailable — paste the code'))); return; }
  try{ DOA_CAM=await navigator.mediaDevices.getUserMedia({video:{facingMode:'environment'}}); }catch(e){ toast(T(L('Kebenaran kamera ditolak','Camera permission denied'))); return; }
  box.classList.remove('hide'); v.srcObject=DOA_CAM; await v.play().catch(()=>{});
  const det=('BarcodeDetector' in window)?new BarcodeDetector({formats:['qr_code']}):null, cv=document.createElement('canvas'), cx=cv.getContext('2d',{willReadFrequently:true});
  const loop=async()=>{ if(!DOA_CAM) return; let txt=null;
    try{ if(det){ const r=await det.detect(v); if(r[0]) txt=r[0].rawValue; }
      else if(v.videoWidth && window.jsQR){ const w=Math.min(640,v.videoWidth), h=Math.round(v.videoHeight*w/v.videoWidth); cv.width=w; cv.height=h; cx.drawImage(v,0,0,w,h); const r=jsQR(cx.getImageData(0,0,w,h).data,w,h,{inversionAttempts:'dontInvert'}); if(r) txt=r.data; } }catch(e){}
    if(txt && doaParse(txt)){ doaJoin(doaParse(txt)); return; } setTimeout(loop,220); };
  loop(); }

function doaSheet(id){ const x=S.doa.it[id]; if(!x || !doaCanSee(Object.assign({}, x, {id}))) return; DOA_OPEN[id]=1; const m=S.doa.mk[id], done=doaDone(id), me=famName(S.me)||'';
  const reply = x.w && done ? `https://wa.me/${locNum(x.w).replace(/\D/g,'')}?text=${encodeURIComponent(x.l==='en'
     ? `Waalaikumussalam ${x.n}. Alhamdulillah, your prayer request was read and prayed for at ${doaPlName(m.pl)}, ${doaWhen(m.at)} (Saudi time). May Allah grant it. — ${me}`
     : `Waalaikumussalam ${x.n}. Alhamdulillah, hajat doa anda telah dibacakan dan didoakan di ${doaPlName(m.pl)}, ${doaWhen(m.at)} waktu Saudi. Semoga Allah makbulkan. — ${me}`)}` : '';
  DOA_DELARM='';
  openSheet(`<div class="sheet-h"><div class="lbl">${T(L('HAJAT DARIPADA','REQUEST FROM'))} · ${esc(doaWhen(x.at))}</div><div class="h2" style="margin:4px 0 0"><span>${esc(x.n)}</span></div></div>
   <div class="doabig sm">${esc(x.h)}</div>
   ${doaToRow(id)}
   ${doaReadRow(id)}
   ${done?`<div class="doamk big">${ic('check',16)} ${T(L('Sudah didoakan','Prayed for'))}: ${esc(doaPlName(m.pl))} · ${esc(doaWhen(m.at))}${m.by?' · '+esc(m.by):''}</div>
     ${doaWhenEdit(id)}
     ${doaNotifyRow(id, x, reply)}
     <button class="btn ghost sm block" data-doaundo="${id}" style="margin-top:8px">${T(L('Batal tanda','Undo mark'))}</button>`
   :`<div class="small muted" style="margin-top:10px">${T(L('Di mana anda mendoakannya?','Where are you praying for it?'))}</div><div class="chips doapl">${DOA_PL.map(([k,t])=>`<button class="chip ${S.doa.pl===k?'on':''}" data-doapl="${k}">${T(t)}</button>`).join('')}</div>
     <button class="btn block" data-doadone="${id}">${ic('check',17)} ${T(L('Sudah didoakan','Prayed for'))}</button>`}
   <button class="btn ghost sm block doadel" data-doadel="${id}" style="margin-top:14px">${ic('x',14)} ${T(L('Buang (spam)','Remove (spam)'))}</button>`);
  const el=$(`[data-doaid="${id}"] .doah`); if(el && x.p) el.textContent=x.h, el.classList.remove('muted'); }
function doaFamSheet(){ openSheet(`<div class="sheet-h"><div class="h2" style="margin:0">${ic('users',18)}<span>${T(L('Sambung telefon keluarga','Connect family phones'))}</span></div></div>
  <div class="doaqr">${qrSvg('jejakdoa1.'+S.doa.m, 220)}</div>
  <div class="small">${T(L('Di telefon isteri / anak: Lagi › Kiriman doa › Sambung dari telefon keluarga › Imbas QR.','On the spouse / child phone: More › Prayer requests › Join from a family phone › Scan QR.'))}</div>
  <div class="doastat warn" style="margin-top:10px">${ic('alert',15)} ${T(L('Sesiapa yang ada QR ini boleh membaca semua doa dalam peti dan menyambung ke sync online keluarga. Tunjuk kepada keluarga sahaja; jangan hantar gambarnya.','Anyone with this QR can read every request in the box and join the family online sync. Show it to family only; do not send a photo of it.'))}</div>`, {center:true}); }
function doaQrSheet(){ openSheet(`<div class="sheet-h"><div class="h2" style="margin:0">${ic('qr',18)}<span>${T(L('QR borang doa','Prayer form QR'))}</span></div></div><div class="doaqr">${qrSvg(doaLink(), 240)}</div><div class="small muted">${T(L('Imbas dengan kamera telefon untuk membuka borang.','Scan with a phone camera to open the form.'))}</div>`, {center:true}); }

/* kad Hari Ini (sebelum & semasa perjalanan; selepas — hanya jika masih ada yang belum) */
function doaHomeCard(){ if(!doaOn()) return ''; const tc=S.doa.m?doaTaskCard():''; if(typeof profIsKid==='function' && profIsKid()) return tc; return tc+doaHomeCard0(); }
function doaHomeCard0(){ const st=tripDayNow();
  if(!S.doa.m){ if(st.post) return ''; return `<div class="card row doahome" data-go="doa"><span class="ti">${ic('hands',22)}</span><div style="flex:1"><b>${T(L('Kumpul kiriman doa','Collect prayer requests'))}</b><div class="small muted">${T(L('Cipta pautan untuk saudara-mara menulis hajat doa','Create a link for family & friends to send prayer requests'))}</div></div>${ic('chev',18)}</div>`; }
  doaSync(false, 10*60e3); const all=doaList(), b=all.filter(x=>!doaDone(x.id)).length; if(st.post && !b) return '';
  return `<div class="card row doahome" data-go="${b&&!st.pre?'doa/baca':'doa'}"><span class="ti">${ic('hands',22)}</span><div style="flex:1"><b>${T(L('Kiriman doa','Prayer requests'))}</b><div class="small muted">${b?T(L(`${b} belum didoakan · ${all.length} kiriman`,`${b} to pray for · ${all.length} requests`)):all.length?T(L(`Semua ${all.length} sudah didoakan`,`All ${all.length} prayed for`)):T(L('Belum ada kiriman — kongsi pautan','No requests yet — share the link'))}</div></div>${b?`<span class="doanum">${b}</span>`:''}${ic('chev',18)}</div>`; }

document.addEventListener('click', async e=>{ const t=e.target;
  if(t.closest('#doaNew')){ S.doa.m=doaB64(crypto.getRandomValues(new Uint8Array(32))); S.doa.c=new Date().toISOString(); if(!S.doa.nm && S.family[S.me] && S.family[S.me].n) S.doa.nm=S.family[S.me].n; save(); await doaK(); render(); doaSync(true); return; }
  if(t.closest('#doaSync')){ doaSync(true); render(); return; }
  const tb=t.closest('[data-doatab]'); if(tb){ S.doa.tab=tb.dataset.doatab; save(); render(); return; }
  const sb=t.closest('[data-doasel]'); if(sb){ const v=sb.dataset.doasel; DOA_SEL = v==='off' ? null : v==='all' ? new Set(DOA_SHOWN) : new Set(); render(); return; }
  const sr=t.closest('[data-doaselrd]'); if(sr && DOA_SEL && DOA_SEL.size){ const nm=sr.dataset.doaselrd, ids=[...DOA_SEL]; S.doa.rd=S.doa.rd||{};
    const allHas = nm && ids.every(id=>doaReaders(id).includes(nm));
    for(const id of ids){ const cur=doaReaders(id); S.doa.rd[id] = !nm ? [] : allHas ? cur.filter(v=>v!==nm) : (cur.includes(nm)?cur:[...cur, nm]); }
    save(); render(); toast(!nm ? T(L(`Tugasan dikosongkan · ${ids.length} doa`,`Cleared · ${ids.length}`)) : allHas ? T(L(`${nm} dibuang dari ${ids.length} doa`,`${nm} removed from ${ids.length}`)) : T(L(`${ids.length} doa ditugaskan kepada ${nm}`,`${ids.length} assigned to ${nm}`))); return; }
  const it=t.closest('[data-doaid]'); if(it){ if(DOA_SEL){ const id=it.dataset.doaid; DOA_SEL.has(id)?DOA_SEL.delete(id):DOA_SEL.add(id); render(); return; } doaSheet(it.dataset.doaid); return; }
  const pl=t.closest('[data-doapl]'); if(pl){ S.doa.pl=pl.dataset.doapl; save(); if(route().a==='baca') render(); else pl.parentNode.querySelectorAll('.chip').forEach(c=>c.classList.toggle('on', c===pl)); return; }
  const dn=t.closest('[data-doadone]'); if(dn){ if(!S.doa.pl){ toast(T(L('Pilih tempat dahulu','Choose the place first'))); return; } doaMark(dn.dataset.doadone, true); vib(20); doaSheet(dn.dataset.doadone); render(); return; }
  const un=t.closest('[data-doaundo]'); if(un){ doaMark(un.dataset.doaundo, false); doaSheet(un.dataset.doaundo); render(); return; }
  const wa=t.closest('[data-doawa]'); if(wa){ DOA_NTASK=wa.dataset.doawa; setTimeout(()=>doaSheet(DOA_NTASK), 400); return; }   // biar pautan WhatsApp dibuka, kemudian tanya
  const ntb=t.closest('[data-doant]'); if(ntb){ const id=ntb.dataset.doant; S.doa.nt=S.doa.nt||{}; S.doa.nt[id]={at:new Date(now().getTime()).toISOString(), by:famName(S.me)||''}; DOA_NTASK=''; save(); doaSheet(id); render(); return; }
  const ntn=t.closest('[data-doantno]'); if(ntn){ DOA_NTASK=''; doaSheet(ntn.dataset.doantno); return; }
  const ntx=t.closest('[data-doantx]'); if(ntx){ const id=ntx.dataset.doantx; S.doa.nt=S.doa.nt||{}; S.doa.nt[id]={at:'', by:''}; save(); doaSheet(id); render(); return; }
  const ed=t.closest('[data-doaedt]'); if(ed){ DOA_EDT=ed.dataset.doaedt; doaSheet(DOA_EDT); return; }
  const edx=t.closest('[data-doaedtx]'); if(edx){ DOA_EDT=''; doaSheet(edx.dataset.doaedtx); return; }
  const eds=t.closest('[data-doaedtsave]'); if(eds){ const id=eds.dataset.doaedtsave, v=($('#doaEdtIn')||{}).value||'';
    const d=new Date(v+':00+03:00'); if(!v || isNaN(d)){ toast(T(L('Tarikh tidak sah','Invalid date'))); return; }
    if(d.getTime()>now().getTime()+5*60e3){ toast(T(L('Masa itu belum berlaku','That time is in the future'))); return; }
    doaMarkAt(id, d.toISOString()); DOA_EDT=''; doaSheet(id); render(); toast(T(L('Masa didoakan dikemas kini','Time prayed updated'))); return; }
  const rdc=t.closest('[data-doard]'); if(rdc){ const id=rdc.dataset.id, n=rdc.dataset.doard; S.doa.rd=S.doa.rd||{}; const cur=doaReaders(id);
    const nx=cur.includes(n)?cur.filter(v=>v!==n):[...cur, n]; S.doa.rd[id]=nx; save(); doaSheet(id); render(); return; }
  if(t.closest('[data-doatask]')){ S.doa.tab='tugas'; save(); if((location.hash||'').startsWith('#doa')) render(); else go('doa'); return; }
  const bxc=t.closest('[data-doabx]'); if(bxc){ S.doa.bx=S.doa.bx||{}; S.doa.bx[bxc.dataset.b]=bxc.dataset.doabx; DOA_BXHI=''; save(); render(); return; }
  if(t.closest('#doaBxGo')){ const v=($('#doaBxPaste')||{}).value; doaBxPaste(v); return; }
  const fa=t.closest('[data-doaf]'); if(fa){ S.doa.f=fa.dataset.doaf; save(); render(); return; }
  const as=t.closest('[data-doaas]'); if(as){ const id=as.dataset.id, n=as.dataset.doaas; S.doa.as=S.doa.as||{}; S.doa.as[id]=n; save(); toast(T(L(`Ditetapkan: ${doaToName(n)}`,`Set: ${doaToName(n)}`))); closeSheet(); render(); return; }
  const dl=t.closest('[data-doadel]'); if(dl){ const id=dl.dataset.doadel; if(DOA_DELARM!==id){ DOA_DELARM=id; dl.textContent=T(L('Tekan sekali lagi untuk buang','Tap again to remove')); return; } doaDel(id); closeSheet(); render(); return; }
  if(t.closest('#doaCopy')){ (navigator.clipboard?navigator.clipboard.writeText(doaLink()):Promise.reject()).then(()=>toast(T(L('Pautan disalin','Link copied'))),()=>toast(T(L('Tidak dapat salin','Could not copy')))); return; }
  if(t.closest('#doaQr')){ doaQrSheet(); return; }
  if(t.closest('#doaFam')){ doaFamSheet(); return; }
  if(t.closest('#doaScan')){ doaScan(); return; }
  if(t.closest('#doaCamX')){ doaStopCam(); return; }
  if(t.closest('#doaPasteGo')){ doaJoin(doaParse(($('#doaPaste')||{}).value)); return; }
  if(t.closest('#doaReadDone')){ const id=DOA_READ.ids[DOA_READ.i]; if(id){ doaMark(id, true); vib(25); } DOA_READ.i++; render(); window.scrollTo(0,0); return; }
  if(t.closest('#doaReadSkip')){ DOA_READ.i++; render(); window.scrollTo(0,0); return; }
  if(t.closest('#doaReadPrev')){ DOA_READ.i=Math.max(0,DOA_READ.i-1); render(); return; }
  if(t.closest('#doaReadEnd')){ DOA_READ=null; go('doa'); return; }
});
document.addEventListener('click', e=>{
  if(e.target.closest('#doaTplSave')){ const v=$('#doaTpl').value; S.doaTpl = v.trim()===T(DOA_TPL_DEF).trim() ? '' : v; save(); toast(T(L('Templat disimpan','Template saved'))); render(); return; }
  if(e.target.closest('#doaTplReset')){ S.doaTpl=''; save(); toast(T(L('Templat asal digunakan','Original template restored'))); render(); return; }
  if(e.target.closest('#doaTplView')){ const keep=S.doaTpl; S.doaTpl=$('#doaTpl').value; const m=doaInvite(); S.doaTpl=keep; openSheet(`<div class="h2" style="margin-top:0">${T(L('Contoh mesej','Message preview'))}</div><div class="doamsgtx">${esc(m)}</div>`); return; }
  if(e.target.closest('[data-doatpl]')){ setTimeout(()=>{ const c=$('#doatpl'); if(c) c.scrollIntoView({block:'center'}); }, 250); }
});
document.addEventListener('change', e=>{ if(e.target.id==='doaNm'){ S.doa.nm=e.target.value.trim().slice(0,60); save(); render(); } });
window.addEventListener('hashchange', ()=>{ if(route().v!=='doa' || route().a!=='baca') DOA_READ=null; if(route().a!=='sambung') doaStopCam(); });
window.addEventListener('online', ()=>{ if(S.doa && S.doa.m) doaSync(true); });
document.addEventListener('visibilitychange', ()=>{ if(document.visibilityState==='visible' && S.doa && S.doa.m) doaSync(); });
