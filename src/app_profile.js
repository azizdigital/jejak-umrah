/* ============ PROFIL TELEFON ============
   Setiap telefon tahu siapa pemiliknya (S.me + S.meSet — milik peranti ini, tidak disync).
   • Buka kali pertama (atau selepas kemas kini, jika belum pilih): skrin "Siapa anda di telefon ini?"
   • Tetapan › Profil saya: tukar profil, perlu sahkan 2 kali.
   • Ikut profil: Senarai mula 'Untuk: saya', mod kanak-kanak untuk anak, nama pada semua mesej
     (Saya di sini, Kiriman doa, WhatsApp amanah), salam Hari Ini & kad yang berkaitan. */

const profIsKid = () => !!(S.family[S.me] && S.family[S.me].kid);
function profName(){ return famName(S.me) || ''; }
function profSet(i){ if(S.doa && S.doa.nm && S.family.some((f,k)=>k!==i && (f.n||'').trim()===S.doa.nm.trim())) S.doa.nm='';
  S.me=i; S.meSet=true; const f=S.family[i]||{}; S.kidView=!!f.kid; S.ckFor=undefined; if(S.ck2) S.ck2.open='';
  if(typeof ckApplyProfile==='function') ckApplyProfile(); save(); }

/* skrin pilih profil */
function profPrompt(force){ if($('#profView')) return; const ov=document.createElement('div'); ov.id='profView'; ov.setAttribute('role','dialog'); ov.setAttribute('aria-modal','true');
  const named=S.family.some(f=>f.n);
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
function profCheck(){ if(S.meSet || $('#profView') || !TRIP || !S.family.length) return; if(['final'].includes(route().a)) return; profPrompt(false); }

/* kad di Tetapan */
function profCard(){ const f=S.family[S.me]||{}, set=!!S.meSet;
  return `<div class="card profcard"><div class="row"><span class="profav big">${f.kid?'🧒':f.g==='f'?'🧕':'👳'}</span><div style="flex:1"><div class="small muted">${T(L('Telefon ini milik','This phone belongs to'))}</div><b class="profnm">${set?esc(profName()):T(L('Belum dipilih','Not chosen yet'))}</b>${set&&famRel(S.me)?` <span class="reltag">${esc(famRel(S.me))}</span>`:''}
     <div class="small muted">${set?(f.kid?T(L('Mod kanak-kanak · Senarai mula dengan tugas sendiri','Child mode · Lists start with own tasks')):T(L('Senarai mula dengan tugas sendiri · nama ini pada semua mesej','Lists start with own tasks · this name on all messages'))):''}</div></div></div>
   <button class="btn ${set?'ghost':''} block sm" data-profchange="1" style="margin-top:8px">${ic('users',15)} ${set?T(L('Tukar profil','Change profile')):T(L('Pilih profil','Choose profile'))}</button></div>`; }
function profConfirm(i){ openSheet(`<div class="h2" style="margin-top:0">${T(L('Tukar profil?','Change profile?'))}</div>
   <p>${T(L(`Telefon ini akan ditetapkan sebagai milik <b>${esc(famName(i))}</b>. Senarai, mesej WhatsApp & paparan akan ikut ${esc(famName(i))}.`,`This phone will be set as <b>${esc(famName(i))}</b>'s. Lists, WhatsApp messages & screens will follow ${esc(famName(i))}.`))}</p>
   <div class="row" style="gap:8px"><button class="btn" data-profyes="${i}">${T(L('Ya, tukar','Yes, change'))}</button><button class="btn ghost" data-profno="1">${T(L('Batal','Cancel'))}</button></div>`); }

document.addEventListener('click', e=>{ if(!e.target.closest) return; const q=s=>e.target.closest(s);
  const pk=q('[data-profpick]'); if(pk){ const i=+pk.dataset.profpick;
    if(S.meSet && i!==S.me){ profClose(); return profConfirm(i); }   // tukar profil: sahkan kali ke-2
    profClose(); profSet(i); toast(T(L(`Selamat datang, ${famName(i)}`,`Welcome, ${famName(i)}`))); render(); return; }
  if(q('[data-proffam]')){ profClose(); S.meSet=S.meSet||false; go('settings'); setTimeout(()=>{ const f=$('.fam'); if(f) f.scrollIntoView({block:'center'}); }, 250); return; }
  if(q('[data-profclose]')){ profClose(); return; }
  if(q('[data-profchange]')){ profPrompt(true); return; }   // sahkan kali pertama: pilih nama
  const y=q('[data-profyes]'); if(y){ profSet(+y.dataset.profyes); closeSheet(); toast(T(L('Profil ditukar','Profile changed'))); render(); return; }
  if(q('[data-profno]')){ closeSheet(); return; }
});
/* papar skrin profil selepas render pertama */
(function(){ const _render=render; render=function(){ const r=_render.apply(this, arguments); setTimeout(profCheck, 0); return r; }; })();
