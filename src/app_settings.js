/* ============ TETAPAN ============ */
/* kad keluarga: nama sendiri (ganti Ayah/Ibu/Anak), jantina, anak, saya, no. telefon — dipakai di Tetapan & #keluarga */
function famCard(){ return `<div class="card fam">${S.family.map((f,i)=>`<div class="famrow"><input data-fn="${i}" value="${esc(f.n)}" placeholder="${esc(famName(i))}" aria-label="${T(L('Nama','Name'))}"><input data-fp="${i}" type="tel" inputmode="tel" value="${esc(f.tel||'')}" placeholder="${T(L('No. telefon (WhatsApp/SMS)','Phone (WhatsApp/SMS)'))}" aria-label="${T(L('No. telefon','Phone'))}">
     <select data-fg="${i}" aria-label="${T(L('Jantina','Gender'))}"><option value="m" ${f.g==='m'?'selected':''}>${T(L('Lelaki','Male'))}</option><option value="f" ${f.g==='f'?'selected':''}>${T(L('Perempuan','Female'))}</option></select>
     <label class="kidck"><input type="checkbox" data-fk="${i}" ${f.kid?'checked':''}> ${T(L('Anak','Child'))}</label>
     ${S.meSet&&S.me===i?`<span class="reltag">${T(L('Telefon ini','This phone'))}</span>`:''}
     <select data-frel="${i}" class="frel" aria-label="${T(L('Hubungan','Relationship'))}"><option value="">${T(L('Auto','Auto'))}: ${esc((REL.find(x=>x[0]===famRelAuto(i))||[0,L('-','-')])[1] ? T((REL.find(x=>x[0]===famRelAuto(i))||[0,L('-','-')])[1]) : '-')}</option>${REL.map(([k,l])=>`<option value="${k}" ${(S.relOv||{})[i]===k?'selected':''}>${esc(T(l))}</option>`).join('')}</select>
     ${S.family.length>1?`<button class="mini" data-fopt="${i}" aria-label="${T(L('Buang / gabung','Remove / merge'))}">${ic('x',13)}</button>`:''}</div>`).join('')}
    <div class="row" style="gap:8px;flex-wrap:wrap"><button class="btn sm" id="famSave">${ic('check',15)} ${T(L('Simpan','Save'))}</button><button class="btn ghost sm" id="famAdd">${ic('plus',15)} ${T(L('Tambah ahli','Add member'))}</button><span class="small muted" id="famSaved"></span></div>
    <div class="small muted" style="margin-top:6px">${T(L('Tukar "Ayah", "Ibu", "Anak" kepada nama sendiri. Pemilik telefon ini dipilih di "Profil saya" di atas. Hubungan (Isteri, Suami, Anak…) diteka ikut profil telefon ini — tukar jika salah. Nombor telefon digunakan oleh butang "Saya di sini". Nama dan nombor disimpan dalam telefon ini sahaja.','Replace "Dad", "Mum", "Child" with real names. The owner of this phone is chosen in "My profile" above. Relationship (Wife, Husband, Child…) is guessed from this phone\'s profile — change it if wrong. Phone numbers are used by the "I\'m here" button. Names and numbers stay on this phone only.'))}</div></div>`; }
VIEWS.keluarga = () => `${hdr(T(L('Nama & nombor keluarga','Family names & numbers')), T(L('Untuk Tilawah, senarai semak, belanja dan butang "Saya di sini".','Used by Tilawah, checklists, spending and the "I\'m here" button.')))}${famCard()}<button class="btn block" style="margin-top:12px" data-go="home">${ic('check',17)} ${T(L('Siap','Done'))}</button>`;
function ckApplyProfile(){ const fam=S.family; const me=fam[S.me]||fam[0];
  S.profile = S.ckMode==='A' ? {m:me.g==='m', f:me.g==='f', k:!me.kid && fam.some(f=>f.kid), o:!!S.profile.o}
                             : {m:fam.some(f=>f.g==='m'), f:fam.some(f=>f.g==='f'), k:fam.some(f=>f.kid), o:!!S.profile.o}; }
if(!S.seen.prof){ ckApplyProfile(); S.seen.prof=1; save(); }

VIEWS.settings = () => {
  const seg=(k,opts)=>`<div class="seg">${opts.map(([v,l])=>`<button class="${S[k]===v?'on':''}" data-set="${k}|${v}">${esc(T(l))}</button>`).join('')}</div>`;
  return `${hdr(u('settings'))}
   ${sec(T(L('Profil saya','My profile')))}${profCard()}${headCard()}
   ${sec(T(L('Bahasa','Language')))}${seg('lang',[['bm',L('Bahasa Melayu','Bahasa Melayu')],['en',L('English','English')]])}
   ${sec(T(L('Tema','Theme')))}${seg('theme',[['manuskrip',L('Manuskrip','Manuscript')],['malam',L('Malam','Night')]])}
   ${sec(T(L('Paparan masa','Time display')))}${seg('tzMode',[['auto',L('Ikut telefon','Follow phone')],['KSA',L('Saudi','Saudi')],['KL',L('Malaysia','Malaysia')]])}
   <div class="small muted">${T(L('"Ikut telefon" — masa dipapar mengikut zon waktu telefon (automatik bertukar ke waktu Saudi bila tiba). Rujukan Saudi/Malaysia sentiasa ditunjuk di sebelah.','"Follow phone" shows times in your phone\'s time zone (switches to Saudi time on arrival). Saudi/Malaysia references are always shown alongside.'))}</div>
   ${sec(T(L('Keluarga','Family')))}
   ${famCard()}
   ${sec(T(L('Bunyi & animasi','Sound & motion')))}
   <div class="card"><label class="swrow"><span>${T(L('Bunyi kesan kecil (kuiz, cop, lencana, tasbih)','Small sound effects (quiz, stamps, badges, tasbih)'))}<br><span class="small muted">${T(L('Mati secara lalai. Tiada fail audio — dijana dalam telefon.','Off by default. No audio files — generated on the phone.'))}</span></span><input type="checkbox" id="sndOn" ${S.sound?'checked':''}></label>
    <div class="small muted" style="margin-top:6px">${T(L('Animasi mengikut tetapan telefon: jika "Kurangkan gerakan" dihidupkan, animasi & konfeti dimatikan.','Animations follow your phone: with "Reduce motion" on, animations & confetti are switched off.'))}</div></div>
   ${F('doa')?`${sec(T(L('Mesej Kiriman doa','Prayer-request message')))}${doaTplCard()}`:''}
   ${sec(T(L('Kongsi app','Share the app')))}
   ${F('qr')?'':'<!--'}<div class="card row qrrow" data-go="kongsi"><span class="ti">${ic('qr',22)}</span><div style="flex:1"><b>${T(L('Kod QR untuk jemaah lain','QR code for other pilgrims'))}</b><div class="small muted">${T(L(`Imbas untuk buka & pasang ${APP_NAME}`,`Scan to open & install ${APP_NAME}`))}</div></div>${ic('chev',18)}</div>${F('qr')?'':'-->'}
   ${sec(T(L('Rombongan','Group')))}
   <div class="card"><div class="row"><div style="flex:1"><b>${esc(T(TRIP.title))}</b><div class="small muted">${fmtD(TRIP.start,false)} – ${fmtD(TRIP.end,false)} · ${DAYS.length} ${u('days')}${AGENCY.name?` · ${esc(AGENCY.name)}`:''}</div></div></div>
    </div>
   ${sec(T(L('Data','Data')))}
   <div class="card"><div class="grid2"><button class="btn ghost sm" id="expBtn">${ic('dl',16)} ${T(L('Eksport data','Export data'))}</button><label class="btn ghost sm">${ic('up',16)} ${T(L('Import data','Import data'))}<input type="file" id="impF" accept="application/json,.json" hidden></label></div>
    <div class="small muted" style="margin-top:6px">${T(L('Simpan salinan (JSON) sebelum tukar telefon atau padam pelayar.','Keep a copy (JSON) before changing phones or clearing the browser.'))}</div></div>
   <div class="warnbox small">${ic('alert',16)}<div>${T(L('Data anda (senarai, cop, belanja, nama) hanya disimpan dalam telefon ini. Memadam data pelayar akan memadamnya.','Your data (lists, stamps, spending, names) lives only on this phone. Clearing browser data erases it.'))}<div style="margin-top:8px"><button class="mini" id="wipeBtn">${ic('trash',13)} ${T(L('Padam semua data app','Erase all app data'))}</button></div></div></div>
   ${sec(T(L('Kredit','Credits')))}
   <div class="card small credits">
    <p>${T(L('Kandungan tempat ziarah, senarai semak, foto dan peta atlas dikongsi dengan app Teman Umrah.','Ziyarah content, checklists, photos and atlas maps are shared with the Teman Umrah app.'))}</p>
    <p>${T(L('Foto: Wikimedia Commons & Unsplash — senarai penuh pengkarya & lesen:','Photos: Wikimedia Commons & Unsplash — full list of authors & licences:'))} <button class="mini" id="credBtn">${T(L('Lihat','View'))}</button></p>
    <p>${T(L('Fon: Fraunces, Source Sans 3, IBM Plex Mono, Amiri — SIL Open Font License 1.1.','Fonts: Fraunces, Source Sans 3, IBM Plex Mono, Amiri — SIL Open Font License 1.1.'))}</p>
    <p>${T(L('Penjana kod QR: qrcode-generator oleh Kazuhiko Arase — MIT License. "QR Code" ialah tanda dagangan berdaftar DENSO WAVE INCORPORATED.','QR code generator: qrcode-generator by Kazuhiko Arase — MIT License. "QR Code" is a registered trademark of DENSO WAVE INCORPORATED.'))}</p>
    <p>${T(L('Cuaca: Open-Meteo.com (CC BY 4.0). Waktu solat dikira dalam app (Umm al-Qura / JAKIM, anggaran).','Weather: Open-Meteo.com (CC BY 4.0). Prayer times calculated in-app (Umm al-Qura / JAKIM, approximate).'))}</p>
    <p>${T(L(`Jadual berdasarkan maklumat agensi pelancongan${AGENCY.name?` (${esc(AGENCY.name)})`:''}. Kandungan agama ialah ringkasan, bukan fatwa — rujuk ustaz/mutawwif.`,`Schedule based on information from the travel agency${AGENCY.name?` (${esc(AGENCY.name)})`:''}. Religious content is a summary, not a fatwa — ask your ustaz/mutawwif.`))}</p></div>
   ${footer()}`; };

document.addEventListener('click', e=>{
  const s=e.target.closest('[data-set]'); if(s){ const [k,v]=s.dataset.set.split('|'); S[k]=v; save(); applyPrefs(); if(k==='lang') $('#bnav').innerHTML=[['home','home'],['plan','cal'],['places','pin'],['check','check'],['kids','star'],['more','menu']].map(([a,i])=>`<a href="#${a}" data-go="${a}">${ic(i,21)}<span>${u(a)}</span></a>`).join(''); render(); return; }
  if(e.target.closest('#famAdd')){ S.family.push({n:'',g:'m',kid:false}); ckApplyProfile(); save(); render(); return; }
  const fd=e.target.closest('[data-fdel]'); if(fd){ closeSheet(); const i=+fd.dataset.fdel; { const nm=((S.family[i]||{}).n||'').trim().toLowerCase(); if(nm && !S.family.some((g,k)=>k!==i && (g.n||'').trim().toLowerCase()===nm)) famGoneSet(nm, ''); } S.family.splice(i,1); if(S.head!=null){ if(S.head===i) S.head=0; else if(S.head>i) S.head--; } if(S.relOv){ const o={}; Object.entries(S.relOv).forEach(([k,v])=>{ k=+k; if(k<i) o[k]=v; else if(k>i) o[k-1]=v; }); S.relOv=o; } if(S.me>i) S.me--; else if(S.me>=S.family.length) S.me=0; famShift(i); ckApplyProfile(); save(); render(); return; }
  if(e.target.closest('#expBtn')){ const o=Object.assign({}, S, {wx:{}, cloud:{}, doaOld:[], doa:Object.assign({}, S.doa, {m:'', q:[]})}); dl(`${APP_SLUG}-data-${new Date().toISOString().slice(0,10)}.json`, JSON.stringify({app:APP_SLUG, v:1, data:o}, null, 1), 'application/json'); return; }
  if(e.target.closest('#wipeBtn')){ if(confirm(T(L('Padam SEMUA data app dalam telefon ini? Tindakan ini tidak boleh dibatalkan.','Erase ALL app data on this phone? This cannot be undone.')))){ localStorage.removeItem(KEY); S=load(); ckApplyProfile(); S.tripId=groupKey(TRIP_KEY); legDefaults(); if(typeof syResetMeta==='function') syResetMeta(false); save(); go('home'); toast(T(L('Data dipadam','Data erased'))); } return; }
  if(e.target.closest('#credBtn')){ const used=new Set(ZIARAH.map(z=>z.f).concat(Object.values(ATLAS).map(a=>a.img)));
    openSheet(`<div class="h2" style="margin-top:0">${T(L('Kredit foto','Photo credits'))}</div><div class="small credits">${(typeof FOTO_CREDIT!=='undefined'?FOTO_CREDIT:[]).filter(c=>used.has(c[0])).map(c=>`<div class="crd"><b>${esc(c[0])}</b> — ${esc(c[1])} · ${esc(c[2])} · ${c[4]?`<a href="${esc(c[4])}" target="_blank" rel="noopener">${esc(c[3])}</a>`:esc(c[3])}</div>`).join('')}</div>`); return; }
});
document.addEventListener('change', e=>{ const t=e.target;
  if(t.id==='sndOn'){ S.sound=t.checked; save(); if(S.sound && typeof snd==='function') snd('ok'); return; }
  if(t.matches('[data-fn]')){ const f=S.family[+t.dataset.fn], old=(f.n||'').trim(); f.n=t.value.trim(); famFinal(t); if(S.headName && old && old.toLowerCase()===S.headName.trim().toLowerCase()) S.headName=f.n; if(S.meName && old && old.toLowerCase()===S.meName.trim().toLowerCase()) S.meName=f.n; save(); return; }
  if(t.matches('[data-fp]')){ S.family[+t.dataset.fp].tel=t.value.replace(/[^\d+]/g,''); save(); return; }
  if(t.matches('[data-fg]')){ S.family[+t.dataset.fg].g=t.value; ckApplyProfile(); save(); render(); return; }
  if(t.matches('[data-fk]')){ S.family[+t.dataset.fk].kid=t.checked; ckApplyProfile(); save(); render(); return; }
  if(t.matches('[data-me]')){ S.me=+t.dataset.me; ckApplyProfile(); save(); render(); return; }
  if(t.matches('[data-frel]')){ const i=+t.dataset.frel; S.relOv=S.relOv||{}; if(t.value) S.relOv[i]=t.value; else delete S.relOv[i]; save(); render(); return; }
  if(t.id==='impF' && t.files[0]){ const rd=new FileReader(); rd.onload=()=>{ try{ const j=JSON.parse(rd.result); const d=j.data||j;
      if(j.app==='travelog-umrah-lists' || j.app==='jejak-umrah-lists'){ ckMerge(d); toast(T(L('Senarai keluarga digabungkan','Family list merged'))); }
      else { if(!confirm(T(L('Ganti semua data dalam telefon ini dengan fail ini?','Replace all data on this phone with this file?')))) return; const keep=S.tripId, kd=S.doa||{}, kc=S.cloud||{}; S=Object.assign(structuredClone(DEF), d); S.tripId=keep; if(!(S.doa&&S.doa.m) && kd.m) S.doa=Object.assign({}, S.doa, {m:kd.m, c:kd.c||''}); if(!(S.cloud&&S.cloud.k) && kc.k) S.cloud=kc; if(typeof syResetMeta==='function') syResetMeta(true); save(); applyPrefs(); toast(T(L('Data diimport','Data imported'))); }
      render(); }catch(x){ toast(T(L('Fail tidak sah','Invalid file'))); } }; rd.readAsText(t.files[0]); t.value=''; }
});

/* buang ahli ke-i: anjak semua rujukan ikut indeks (belanja, amanah, salam, tugasan, N/A, dokumen) */
function famShift(i){ const sh=v=>{ v=+v; return v<i ? v : v>i ? v-1 : null; };
  (S.money||[]).forEach(m=>{ if(m.who!=null) m.who=sh(m.who); if(m.by!=null) m.by=sh(m.by); });
  (S.duit||[]).forEach(d=>{ if(d.by!=null) d.by=sh(d.by); });
  (S.salam||[]).forEach(x=>{ if(x.by0!=null) x.by0=sh(x.by0); });
  if(S.ckWho){ for(const k of Object.keys(S.ckWho)){ const v=sh(S.ckWho[k]); if(v==null) delete S.ckWho[k]; else S.ckWho[k]=v; } }
  if(S.ckNa){ for(const k of Object.keys(S.ckNa)){ const v=S.ckNa[k]; if(v && v.p){ v.p=v.p.map(sh).filter(x=>x!=null); if(!v.p.length) delete S.ckNa[k]; } } }
  (S.vtShift=S.vtShift||[]).push(i); }

/* ---- keluarga: simpan semasa menaip + butang Simpan; ✕ = buang ATAU gabung (orang sama ditulis dua kali) ---- */
let FAM_T=0;
function famCommit(show, fin){ if(fin) famFinal(); document.querySelectorAll('#view [data-fn][data-dirty]').forEach(el=>{ delete el.dataset.dirty; const f=S.family[+el.dataset.fn]; if(!f) return; const v=el.value.trim(), old=(f.n||'').trim(); if(v===old) return; f.n=v;
    if(S.headName && old && old.toLowerCase()===S.headName.trim().toLowerCase()) S.headName=v; if(S.meName && old && old.toLowerCase()===S.meName.trim().toLowerCase()) S.meName=v; });
  document.querySelectorAll('#view [data-fp][data-dirty]').forEach(el=>{ delete el.dataset.dirty; const f=S.family[+el.dataset.fp]; if(f) f.tel=el.value.replace(/[^\d+]/g,''); });   // hanya kotak yang disentuh — data dari sync tidak ditimpa
  save(); if(show){ const m=$('#famSaved'); if(m){ m.textContent='✓ '+T(L('Disimpan','Saved')); clearTimeout(m._t); m._t=setTimeout(()=>{ m.textContent=''; },2500); } } }
document.addEventListener('input', e=>{ if(e.target.matches && e.target.matches('[data-fn],[data-fp]')){ if(e.target.matches('[data-fn]') && e.target.dataset.orig==null){ const f=S.family[+e.target.dataset.fn]; e.target.dataset.orig=(f&&f.n)||''; } e.target.dataset.dirty='1'; clearTimeout(FAM_T); FAM_T=setTimeout(()=>famCommit(false), 500); } });
function famMerge(from, to){ if(from===to || !S.family[from] || !S.family[to]) return;
  const mp=S.family.map((f,i)=>i===from ? to : i); const re=v=>{ if(v==null||v==='') return v; const r=mp[+v]; return r==null?v:r; };
  (S.money||[]).forEach(x=>{ if(x.who!=null) x.who=re(x.who); if(x.by!=null) x.by=re(x.by); }); (S.duit||[]).forEach(x=>{ if(x.by!=null) x.by=re(x.by); }); (S.salam||[]).forEach(x=>{ if(x.by0!=null) x.by0=re(x.by0); });
  if(S.ckWho) for(const k in S.ckWho) S.ckWho[k]=re(S.ckWho[k]); if(S.ckNa) for(const k in S.ckNa){ const v=S.ckNa[k]; if(v&&v.p) v.p=[...new Set(v.p.map(re))]; }
  const a=S.family[from].id, b=S.family[to].id, P=(S.til&&S.til.p)||{};
  if(a && b && P[a]){ if(!P[b]) P[b]=P[a]; else { const x=P[a], y=P[b]; y.log=[...(y.log||[]), ...(x.log||[])]; y.pos=Math.max(y.pos||0,x.pos||0); y.kh=[...(y.kh||[]), ...(x.kh||[])]; } delete P[a]; }
  (S.vtMap=S.vtMap||[]).push(mp);
  if(S.me===from) S.me=to; if(S.head===from) S.head=to; const nm=(S.family[from].n||'').trim().toLowerCase();
  if(S.meName && S.meName.trim().toLowerCase()===nm) S.meName=S.family[to].n; if(S.headName && S.headName.trim().toLowerCase()===nm) S.headName=S.family[to].n;
  if(!S.family[to].tel && S.family[from].tel) S.family[to].tel=S.family[from].tel; if((S.family[from].n||'').trim().toLowerCase()!==(S.family[to].n||'').trim().toLowerCase()) famGoneSet(S.family[from].n, S.family[to].n);
  // buang baris 'from' — semua rujukan sudah dipindah ke 'to', jadi anjakan biasa selamat
  S.family.splice(from,1); if(S.head!=null && S.head>from) S.head--; if(S.me>from) S.me--; famShift(from);
  if(S.relOv){ const o={}; Object.entries(S.relOv).forEach(([k,v])=>{ k=+k; if(k<from) o[k]=v; else if(k>from) o[k-1]=v; }); S.relOv=o; } }
document.addEventListener('click', e=>{ if(!e.target.closest) return; const q=s=>e.target.closest(s);
  if(q('#famSave')){ famCommit(true, true); toast(T(L('Keluarga disimpan','Family saved'))); return; }
  const fo=q('[data-fopt]'); if(fo){ famCommit(false, true); const i=+fo.dataset.fopt, nm=esc(famName(i));
    openSheet(`<div class="h2" style="margin-top:0">${nm}</div>
      <p class="small">${T(L('Jika orang ini ditulis dua kali (cth. nama pendek & nama penuh), pilih nama yang betul — semua rekod dipindahkan, tiada yang hilang.','If this person is listed twice (e.g. short & full name), choose the correct entry — all records move across, nothing is lost.'))}</p>
      <div class="chips">${S.family.map((f,k)=>k===i?'':`<button class="chip" data-fmerge="${i}|${k}">${T(L('Sama dengan','Same as'))} ${esc(famName(k))}</button>`).join('')}</div>
      <div class="row" style="gap:8px;margin-top:14px"><button class="btn ghost sm" data-fdel="${i}">${ic('x',14)} ${T(L('Buang ahli ini','Remove this member'))}</button><button class="btn ghost sm" data-profno="1">${T(L('Batal','Cancel'))}</button></div>`); return; }
  const fm=q('[data-fmerge]'); if(fm){ const [a,b]=fm.dataset.fmerge.split('|').map(Number); famMerge(a,b); ckApplyProfile(); save(); closeSheet(); toast(T(L('Digabung — rekod dipindahkan','Merged — records moved'))); render(); return; }
}, true);

/* nama yang dibuang / digabung / ditukar: diingat & disync supaya telefon lain tidak memasukkannya semula */
function famGoneSet(name, to){ const n=(name||'').trim().toLowerCase(); if(!n) return; S.famGone=S.famGone||{}; S.famGone[n]={at:Date.now(), to:(to||'').trim()}; }
function famBack(name){ const n=(name||'').trim().toLowerCase(); if(n && S.famGone && S.famGone[n] && !S.famGone[n].back) S.famGone[n]={at:Date.now(), back:true}; }
/* tukar nama selesai (Simpan / keluar kotak): nama ASAL sebelum mula menaip diingat sebagai "ditukar ke" nama baru */
function famFinal(only){ (only ? [only] : [...document.querySelectorAll('#view [data-fn]')]).forEach(el=>{ if(el.dataset.orig==null) return; const orig=el.dataset.orig.trim(), v=el.value.trim(); delete el.dataset.orig;
    if(!v || orig.toLowerCase()===v.toLowerCase()) return;
    const me=+el.dataset.fn, dup=S.family.findIndex((g,k)=>k!==me && (g.n||'').trim().toLowerCase()===v.toLowerCase());
    if(dup>=0){ if(S.family[me]) S.family[me].n=orig; famMerge(me, dup); toast(T(L(`Digabung dengan ${v} — rekod dipindahkan`,`Merged with ${v} — records moved`))); setTimeout(render,0); return; }   // jadikan pendua → gabung terus
    if(orig && !S.family.some((g,k)=>k!==me && (g.n||'').trim().toLowerCase()===orig.toLowerCase())) famGoneSet(orig, v);
    famBack(v); }); }
