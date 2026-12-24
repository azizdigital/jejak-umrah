/* ============ PROFIL TELEFON ============
   Setiap telefon tahu siapa pemiliknya (S.me + S.meSet — milik peranti ini, tidak disync).
   • Buka kali pertama (atau selepas kemas kini, jika belum pilih): skrin "Siapa anda di telefon ini?"
   • Tetapan › Profil saya: tukar profil, perlu sahkan 2 kali.
   • Ikut profil: Senarai mula 'Untuk: saya', mod kanak-kanak untuk anak, nama pada semua mesej
     (Saya di sini, Kiriman doa, WhatsApp amanah), salam Hari Ini & kad yang berkaitan. */

const profIsKid = () => !!(S.family[S.me] && S.family[S.me].kid);
function profName(){ return famName(S.me) || ''; }
function profSet(i){ PROF_SKIP=false; S.meName=((S.family[i]||{}).n||'').trim(); if(S.doa && S.doa.nm && S.family.some((f,k)=>k!==i && (f.n||'').trim()===S.doa.nm.trim())) S.doa.nm='';
  S.me=i; S.meSet=true; const f=S.family[i]||{}; S.kidView=!!f.kid; S.ckFor=undefined; if(S.ck2) S.ck2.open='';
  if(typeof ckApplyProfile==='function') ckApplyProfile(); save(); }

/* skrin pilih profil */
function profSetupHtml(){ return `<div class="profin">
    <img class="proflogo" src="${EMB.logo||'icons/icon-192.png'}" alt="">
    <h2>${T(L('Siapa dalam keluarga anda?','Who is in your family?'))}</h2>
    <p class="small muted">${T(L('Isi nama ahli yang pergi umrah bersama. Boleh diubah kemudian di Tetapan › Keluarga.','Enter the members travelling with you. You can change this later in Settings › Family.'))}</p>
    <div class="profsetup">${S.family.map((f,i)=>`<div class="profrow"><input data-psn="${i}" placeholder="${esc(T(L('Nama','Name')))} ${i+1}" value="${esc(f.n||'')}" maxlength="40">
      <select data-psg="${i}"><option value="m" ${f.g==='m'?'selected':''}>${T(L('Lelaki','Male'))}</option><option value="f" ${f.g==='f'?'selected':''}>${T(L('Perempuan','Female'))}</option></select>
      <label class="kidck"><input type="checkbox" data-psk="${i}" ${f.kid?'checked':''}> ${T(L('Anak','Child'))}</label>${S.family.length>1?`<button class="mini" data-psdel="${i}" aria-label="${T(L('Buang','Remove'))}">✕</button>`:''}</div>`).join('')}</div>
    <button class="mini" data-psadd="1">${ic('plus',13)} ${T(L('Tambah ahli','Add member'))}</button>
    <button class="btn block" data-psgo="1" style="margin-top:8px">${T(L('Teruskan','Continue'))} ›</button>
    <p class="small muted">${T(L('Atau terima data keluarga dari telefon lain: Lagi › Sync peranti.','Or receive family data from another phone: More › Sync devices.'))} <button class="mini" data-pssync="1">${T(L('Buka Sync','Open Sync'))}</button></p></div>`; }
function profReadSetup(){ document.querySelectorAll('[data-psn]').forEach(el=>{ const i=+el.dataset.psn; if(S.family[i]) S.family[i].n=el.value.trim(); });
  document.querySelectorAll('[data-psg]').forEach(el=>{ const i=+el.dataset.psg; if(S.family[i]) S.family[i].g=el.value; });
  document.querySelectorAll('[data-psk]').forEach(el=>{ const i=+el.dataset.psk; if(S.family[i]) S.family[i].kid=el.checked; }); }
function profPrompt(force){ if($('#profView')) return; const ov=document.createElement('div'); ov.id='profView'; ov.setAttribute('role','dialog'); ov.setAttribute('aria-modal','true');
  const named=S.family.some(f=>f.n);
  if(!named && !force){ ov.innerHTML=profSetupHtml(); document.body.appendChild(ov); document.body.classList.add('vtviewing'); return; }
  ov.innerHTML=`<div class="profin">
    <img class="proflogo" src="${EMB.logo||'icons/icon-192.png'}" alt="">
    <h2>${T(L('Siapa anda di telefon ini?','Who are you on this phone?'))}</h2>
    <p class="small muted">${T(L('Supaya senarai, mesej & paparan ikut anda. Boleh ditukar di Tetapan.','So your lists, messages & screens fit you. You can change it in Settings.'))}</p>
    <div class="profpick">${S.family.map((f,i)=>`<button class="profbtn" data-profpick="${i}"><span class="profav">${f.kid?'🧒':f.g==='f'?'🧕':'👳'}</span><b>${esc(famName(i))}</b><span class="small muted">${f.kid?T(L('Kanak-kanak','Child')):f.g==='f'?T(L('Wanita','Female')):T(L('Lelaki','Male'))}</span></button>`).join('')}</div>
    ${!named?`<p class="small muted">${T(L('Nama keluarga belum diisi — isi di Tetapan › Keluarga, atau terima dari telefon lain melalui Lagi › Sync peranti.','Family names are not filled in yet — add them in Settings › Family, or receive them from another phone via More › Sync devices.'))}</p>`:''}
    <button class="mini" data-proffam="1">${ic('edit',13)} ${T(L('Nama tiada / perlu ubah? Buka Tetapan › Keluarga','Name missing / needs changes? Open Settings › Family'))}</button>
    ${force?`<button class="mini" data-profclose="1" style="margin-top:6px">${T(L('Batal','Cancel'))}</button>`:''}</div>`;
  document.body.appendChild(ov); document.body.classList.add('vtviewing'); }
function profClose(){ const ov=$('#profView'); if(ov) ov.remove(); document.body.classList.remove('vtviewing'); }
let PROF_SKIP=false;   // pengguna pilih Buka Sync / Tetapan dari skrin profil — jangan tunjuk semula sehingga profil dipilih
function profCheck(){ if(S.meSet || $('#profView') || !TRIP || !S.family.length) return; if(PROF_SKIP || ['sync','keluarga','settings'].includes(route().v)) return; if(['final'].includes(route().a)) return; profPrompt(false); }

/* kad di Tetapan */
function profCard(){ const f=S.family[S.me]||{}, set=!!S.meSet;
  return `<div class="card profcard"><div class="row"><span class="profav big">${f.kid?'🧒':f.g==='f'?'🧕':'👳'}</span><div style="flex:1"><div class="small muted">${T(L('Telefon ini milik','This phone belongs to'))}</div><b class="profnm">${set?esc(profName()):T(L('Belum dipilih','Not chosen yet'))}</b>${set&&famRel(S.me)?` <span class="reltag">${esc(famRel(S.me))}</span>`:''}
     <div class="small muted">${set?(f.kid?T(L('Mod kanak-kanak · Senarai mula dengan tugas sendiri','Child mode · Lists start with own tasks')):T(L('Senarai mula dengan tugas sendiri · nama ini pada semua mesej','Lists start with own tasks · this name on all messages'))):''}</div></div></div>
   <button class="btn ${set?'ghost':''} block sm" data-profchange="1" style="margin-top:8px">${ic('users',15)} ${set?T(L('Tukar profil','Change profile')):T(L('Pilih profil','Choose profile'))}</button></div>`; }
function profConfirm(i){ openSheet(`<div class="h2" style="margin-top:0">${T(L('Tukar profil?','Change profile?'))}</div>
   <p>${T(L(`Telefon ini akan ditetapkan sebagai milik <b>${esc(famName(i))}</b>. Senarai, mesej WhatsApp & paparan akan ikut ${esc(famName(i))}.`,`This phone will be set as <b>${esc(famName(i))}</b>'s. Lists, WhatsApp messages & screens will follow ${esc(famName(i))}.`))}</p>
   <div class="row" style="gap:8px"><button class="btn" data-profyes="${i}">${T(L('Ya, tukar','Yes, change'))}</button><button class="btn ghost" data-profno="1">${T(L('Batal','Cancel'))}</button></div>`); }

document.addEventListener('click', e=>{ if(!e.target.closest) return; const q=s=>e.target.closest(s);
  if(q('[data-psadd]')){ profReadSetup(); S.family.push({n:'',g:'m',kid:true}); $('#profView').innerHTML=profSetupHtml(); return; }
  const pd=q('[data-psdel]'); if(pd){ profReadSetup(); S.family.splice(+pd.dataset.psdel,1); $('#profView').innerHTML=profSetupHtml(); return; }
  if(q('[data-psgo]')){ profReadSetup(); if(!S.family.some(f=>f.n)) return toast(T(L('Isi sekurang-kurangnya satu nama','Enter at least one name'))); S.family=S.family.filter((f,i)=>f.n || i===0); save(); if(typeof syLowStamp==='function') syLowStamp('family'); profClose(); profPrompt(true); const c=$('[data-profclose]'); if(c) c.remove(); return; }
  if(q('[data-pssync]')){ PROF_SKIP=true; profClose(); S.meSet=false; go('sync'); return; }
  const pk=q('[data-profpick]'); if(pk){ const i=+pk.dataset.profpick;
    if(S.meSet && i!==S.me){ profClose(); return profConfirm(i); }   // tukar profil: sahkan kali ke-2
    profClose(); profSet(i); toast(T(L(`Selamat datang, ${famName(i)}`,`Welcome, ${famName(i)}`))); render(); return; }
  if(q('[data-proffam]')){ PROF_SKIP=true; profClose(); S.meSet=S.meSet||false; go('settings'); setTimeout(()=>{ const f=$('.fam'); if(f) f.scrollIntoView({block:'center'}); }, 250); return; }
  if(q('[data-profclose]')){ profClose(); return; }
  if(q('[data-profchange]')){ profPrompt(true); return; }   // sahkan kali pertama: pilih nama
  const y=q('[data-profyes]'); if(y){ profSet(+y.dataset.profyes); closeSheet(); toast(T(L('Profil ditukar','Profile changed'))); render(); return; }
  if(q('[data-profno]')){ closeSheet(); return; }
});
/* papar skrin profil selepas render pertama */
(function(){ const _render=render; render=function(){ const r=_render.apply(this, arguments); setTimeout(profCheck, 0); return r; }; })();

/* ============ KETUA KELUARGA & PAPARAN AHLI ============
   Ketua (S.head, disync; asal: ahli pertama) nampak semua. Ahli lain nampak milik sendiri sahaja dalam
   Senarai, Simpanan dokumen, Amanah (duit & salam ditaip), Belanja & Budget, Tilawah & Hari Ini.
   Tetapan › "Lihat semua ahli" (sahkan 2 kali) membuka paparan semua sehingga app ditutup. */
let VIEWALL = false;
/* ketua ikut NAMA (sama di semua telefon walaupun susunan keluarga berbeza); asal: lelaki dewasa pertama, kemudian dewasa pertama */
const famKey = f => ((f && f.n) || '').trim().toLowerCase();
function headIdx(){ const F=S.family||[];
  if(S.headName){ const k=F.findIndex(f=>famKey(f)===S.headName.trim().toLowerCase()); if(k>=0) return k; }
  if(S.head!=null && F[S.head] && !S.headName) return S.head;
  let k=F.findIndex(f=>f && !f.kid && f.g==='m'); if(k<0) k=F.findIndex(f=>f && !f.kid); return k<0 ? 0 : k; }
const isHead = () => !S.meSet || S.me===headIdx();
const restricted = () => !isHead() && !VIEWALL;
const mine = w => String(w)===String(S.me);

/* Belanja / Budget / Amanah: hanya rekod saya. masked() menukar S.* sementara dan menangguhkan save() supaya salinan bertapis tidak pernah disimpan. */
const myMoney = () => (S.money||[]).filter(m=>m.who===S.me || (m.by!=null && mine(m.by)));
const myDuit = () => (S.duit||[]).filter(d=>d.by!=null && mine(d.by));
const mySalam = () => (S.salam||[]).filter(x=>x.src==='doa' || (x.by0!=null && mine(x.by0)));
function afterHdr(html, ins){ const i=html.indexOf('<div class="h1">'); if(i<0) return ins+html; let j=html.indexOf('</div>', i)+6; if(html.startsWith('<div class="sub1">', j)) j=html.indexOf('</div>', j)+6; return html.slice(0,j)+ins+html.slice(j); }
const restNote = () => `<div class="restnote small">${ic('users',13)} ${T(L('Paparan milik saya sahaja — Tetapan › Lihat semua ahli','Showing mine only — Settings › View all members'))}</div>`;
(function(){ const _m=VIEWS.money; VIEWS.money = (r) => restricted() ? masked({money:myMoney()}, ()=>afterHdr(_m(r), restNote())) : _m(r); })();
(function(){ const _b=VIEWS.budget; VIEWS.budget = (r) => restricted() ? masked({money:myMoney(), duit:myDuit()}, ()=>afterHdr(_b(r), restNote())) : _b(r); })();
(function(){ const _a=VIEWS.amanah; VIEWS.amanah = (r) => { if(!restricted()) return _a(r); amInit(); amSyncDoaSalam();
  return masked({duit:myDuit(), salam:mySalam()}, ()=>_a(r).replace('<div class="seg amseg">', restNote()+'<div class="seg amseg">')); }; })();
/* Hari Ini: kad amanah kira milik saya sahaja (tilawah Hari Ini memang milik saya) */
const amMineWrap = fn => function(){ if(!restricted()) return fn.apply(this, arguments); amInit(); amSyncDoaSalam(); const a=arguments, t=this;
  return masked({duit:myDuit(), salam:mySalam()}, ()=>fn.apply(t, a)); };
amanahHomeCard = amMineWrap(amanahHomeCard);
/* rekod baru: siapa yang masukkan — hanya rekod yang BARU dicipta oleh tekanan ini (bukan rekod lama / dari telefon lain) */
window.addEventListener('click', e=>{ if(!e.target.closest) return;   // window + capture: sebelum pengendali lain (sesetengahnya capture di document)
  const spec = e.target.closest('#mSave') ? ['money','by'] : e.target.closest('#dSave') ? ['duit','by'] : e.target.closest('#salAdd') ? ['salam','by0'] : null;
  if(!spec) return; const [k,f]=spec, before=new Set(S[k]||[]);
  setTimeout(()=>{ let ch=false; (S[k]||[]).forEach(x=>{ if(!before.has(x) && x[f]==null && x.src!=='doa'){ x[f]=S.me; ch=true; } }); if(ch){ save(); if(k==='money') render(); } }, 0);
}, true);

/* kad di Tetapan: ketua / lihat semua */
function headCard(){ const h=headIdx();
  if(!S.meSet) return '';
  if(isHead()) return `<div class="card"><div class="small muted">${T(L('Ketua keluarga','Head of family'))}</div><b>${esc(famName(h))}</b> <span class="reltag">${T(L('nampak semua ahli','sees everyone'))}</span>
     <div class="small muted" style="margin-top:4px">${T(L('Ahli lain nampak milik sendiri dalam Senarai, Dokumen, Amanah, Belanja & Tilawah.','Other members see only their own Lists, Documents, Trusts, Spending & Tilawah.'))}</div>
     <button class="mini" data-headchange="1" style="margin-top:8px">${ic('users',13)} ${T(L('Tukar ketua keluarga','Change head of family'))}</button></div>`;
  return `<div class="card"><div class="small muted">${T(L('Paparan','View'))}</div><b>${VIEWALL?T(L('Semua ahli keluarga','All family members')):T(L('Milik saya sahaja','Mine only'))}</b>
     <div class="small muted">${VIEWALL?T(L('Terbuka sehingga app ditutup.','Open until the app is closed.')):T(L(`Ketua keluarga: ${esc(famName(h))}.`,`Head of family: ${esc(famName(h))}.`))}</div>
     <button class="btn ghost block sm" data-viewall="${VIEWALL?0:1}" style="margin-top:8px">${ic('users',15)} ${VIEWALL?T(L('Kembali ke milik saya','Back to mine only')):T(L('Lihat semua ahli','View all members'))}</button></div>`; }
document.addEventListener('click', e=>{ if(!e.target.closest) return; const q=s=>e.target.closest(s);
  const va=q('[data-viewall]'); if(va){ if(va.dataset.viewall==='0'){ VIEWALL=false; render(); return; }
    openSheet(`<div class="h2" style="margin-top:0">${T(L('Lihat semua ahli?','View all members?'))}</div><p>${T(L('Senarai, dokumen, amanah, belanja & tilawah semua ahli keluarga akan dipapar sehingga app ditutup.','Everyone\'s lists, documents, trusts, spending & tilawah will be shown until the app is closed.'))}</p>
      <div class="row" style="gap:8px"><button class="btn" data-viewallyes="1">${T(L('Ya, lihat semua','Yes, view all'))}</button><button class="btn ghost" data-profno="1">${T(L('Batal','Cancel'))}</button></div>`); return; }
  if(q('[data-viewallyes]')){ VIEWALL=true; closeSheet(); toast(T(L('Paparan semua ahli dibuka','Viewing all members'))); render(); return; }
  if(q('[data-headchange]')){ openSheet(`<div class="h2" style="margin-top:0">${T(L('Tukar ketua keluarga','Change head of family'))}</div><div class="chips">${S.family.map((f,i)=>f.kid?'':`<button class="chip ${i===headIdx()?'on':''}" data-headpick="${i}">${esc(famName(i))}</button>`).join('')}</div>`); return; }
  const hp=q('[data-headpick]'); if(hp){ const i=+hp.dataset.headpick; if(i===headIdx()){ closeSheet(); return; }
    openSheet(`<div class="h2" style="margin-top:0">${T(L('Pasti?','Are you sure?'))}</div><p>${T(L(`${esc(famName(i))} akan jadi ketua dan nampak semua ahli. Telefon ini akan nampak milik sendiri sahaja.`,`${esc(famName(i))} will become head and see everyone. This phone will see only its own items.`))}</p>
      <div class="row" style="gap:8px"><button class="btn" data-headyes="${i}">${T(L('Ya, tukar','Yes, change'))}</button><button class="btn ghost" data-profno="1">${T(L('Batal','Cancel'))}</button></div>`); return; }
  const hy=q('[data-headyes]'); if(hy){ S.head=+hy.dataset.headyes; S.headName=((S.family[S.head]||{}).n||'').trim(); save(); closeSheet(); toast(T(L('Ketua keluarga ditukar','Head of family changed'))); render(); return; }
});

/* keluarga berubah melalui sync (cth. telefon baru menerima keluarga penuh): kekalkan "siapa saya" ikut nama, bukan kedudukan */
(function(){ const _m=syMerge; syMerge = function(R){ const n=_m(R);
  if(S.meSet && S.meName){ const cur=((S.family[S.me]||{}).n||'').trim();
    if(cur!==S.meName){ const k=S.family.findIndex(f=>(f.n||'').trim().toLowerCase()===S.meName.toLowerCase());
      let kk=k; if(kk<0 && S.famGone){ let x=S.meName.toLowerCase(), n=0; while(S.famGone[x] && S.famGone[x].to && n++<6) x=S.famGone[x].to.trim().toLowerCase(); kk=S.family.findIndex(f=>(f.n||'').trim().toLowerCase()===x); if(kk>=0) S.meName=S.family[kk].n; }
      if(kk>=0){ S.me=kk; S.kidView=!!S.family[kk].kid; } else { S.meSet=false; } save(); } }
  return n; }; })();
if(S.meSet && !S.meName && S.family[S.me] && S.family[S.me].n) S.meName=S.family[S.me].n.trim();
