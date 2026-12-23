/* ============ AMANAH: salam kepada Rasulullah ﷺ · duit daripada orang · doa titipan · ole-ole ============
   • Salam: taip sendiri, atau masuk sendiri dari pautan Kiriman doa (kawan tanda "Kirim salam").
     Mod sampaikan di Makam: nama satu-satu dengan lafaz salam; lepas itu WhatsApp pengesahan.
   • Duit: nama, RM, tarikh, tujuan (belanja sendiri / sedekah / beli barang / wakaf / dam / minta didoakan),
     status amanah (di mana & bila), balas budi (ole-ole, terima kasih, maklumkan). Dikaitkan dengan Budget & Belanja.
   Semua dalam S (disync ke peranti keluarga). */

const DUIT_TUJUAN = [
  ['belanja', L('Belanja sendiri','For my own spending'), '🧳'],
  ['sedekah', L('Sedekah di Tanah Suci','Charity in the Holy Land'), '🤲'],
  ['beli',    L('Beli barang untuk dia','Buy something for them'), '🛍️'],
  ['wakaf',   L('Wakaf','Waqf'), '🕌'],
  ['dam',     L('Dam / korban','Dam / sacrifice'), '🐑'],
  ['doa',     L('Hadiah · minta didoakan','Gift · asked for prayers'), '📿'],
  ['lain',    L('Lain-lain','Other'), '•'] ];
const duitT = k => DUIT_TUJUAN.find(x=>x[0]===k) || DUIT_TUJUAN[6];
const duitNeedsDeliver = d => !['belanja','doa'].includes(d.tujuan) || d.tujuan==='doa';
const AM_PLACES = [['haram',L('Masjidil Haram','Masjidil Haram')],['nabawi',L('Masjid Nabawi','Prophet\'s Mosque')],['raudhah',L('Raudhah','Raudhah')],['makkah',L('Makkah','Makkah')],['madinah',L('Madinah','Madinah')]];
const amPlace = k => { const p=AM_PLACES.find(x=>x[0]===k); return p ? T(p[1]) : (k||''); };
const rm = v => 'RM ' + (Math.round((+v||0)*100)/100).toLocaleString('ms-MY', {minimumFractionDigits:0, maximumFractionDigits:2});
function amInit(){ S.salam=S.salam||[]; S.duit=S.duit||[]; }
const amId = p => p + Date.now().toString(36) + Math.random().toString(36).slice(2,5);
const amNowIso = () => new Date().toISOString();
const amWhen = iso => { try{ const d=new Date(iso); return fmtD(parts(d,TZNAME.KSA).iso,false) + ' ' + fmtT(d, TZNAME.KSA); }catch(e){ return ''; } };
function amWa(tel, text){ const n=(typeof locNum==='function'?locNum(tel):tel||'').replace(/\D/g,''); return `https://wa.me/${n}?text=${encodeURIComponent(text)}`; }
async function amShareText(text){ if(navigator.share){ try{ await navigator.share({text}); return; }catch(e){ if(e && e.name==='AbortError') return; } }
  try{ await navigator.clipboard.writeText(text); toast(T(L('Mesej disalin — tampal dalam WhatsApp','Message copied — paste it in WhatsApp'))); }catch(e){} }

/* ---------- salam dari pautan Kiriman doa ---------- */
function amSyncDoaSalam(){ amInit(); if(!S.doa || !S.doa.it) return; let ch=false;
  for(const [id,x] of Object.entries(S.doa.it)){ if(!x.s || (S.doa.dl&&S.doa.dl[id])) continue; const sid='d:'+id;
    if(!S.salam.some(s=>s.id===sid)){ S.salam.push({id:sid, n:x.n, note:'', tel:x.w||'', src:'doa', at:x.at||amNowIso(), ok:false}); ch=true; } }
  if(ch) save(); }

/* ---------- lafaz ---------- */
const SALAM_AR = 'اَلسَّلَامُ عَلَيْكَ يَا رَسُولَ اللّٰهِ';
const salamLatin = n => `Assalāmu ʿalaika yā Rasūlallāh, min ${n}`;
function salamMsg(x){ const me=famName(S.me)||'';
  return S.lang==='en' ? `Waalaikumussalam ${x.n}. Alhamdulillah, I conveyed your salam to Rasulullah ﷺ at the Prophet's Mosque, Madinah${x.okAt?`, ${amWhen(x.okAt)} (Saudi time)`:''}. — ${me}`
    : `Waalaikumussalam ${x.n}. Alhamdulillah, salam anda kepada Rasulullah ﷺ telah saya sampaikan di Masjid Nabawi, Madinah${x.okAt?`, ${amWhen(x.okAt)} waktu Saudi`:''}. — ${me}`; }
function duitMsg(d){ const me=famName(S.me)||'', t=duitT(d.tujuan);
  const what = {sedekah:L('telah disedekahkan','has been given in charity'), beli:L('telah digunakan untuk membeli','has been used to buy'), wakaf:L('telah diwakafkan','has been given as waqf'), dam:L('telah ditunaikan untuk dam / korban','has been used for dam / sacrifice'), doa:L('— anda telah didoakan','— you have been prayed for'), lain:L('telah disampaikan','has been delivered'), belanja:L('telah sampai','arrived')}[d.tujuan] || L('telah disampaikan','has been delivered');
  return S.lang==='en' ? `Assalamualaikum ${d.n}. Alhamdulillah, your trust of ${rm(d.rm)}${d.note?` (${d.note})`:''} ${T(what)}${d.where?` at ${amPlace(d.where)}`:''}${d.doneAt?`, ${amWhen(d.doneAt)}`:''}. Thank you, may Allah accept it. — ${me}`
    : `Assalamualaikum ${d.n}. Alhamdulillah, amanah ${rm(d.rm)} daripada anda${d.note?` (${d.note})`:''} ${T(what)}${d.where?` di ${amPlace(d.where)}`:''}${d.doneAt?`, ${amWhen(d.doneAt)}`:''}. Terima kasih, semoga Allah terima. — ${me}`; }

/* ---------- jumlah untuk Budget ---------- */
function amDuitSum(){ amInit(); const s={total:0, belanja:0, amanah:0, done:0, left:0, n:S.duit.length, todo:0};
  S.duit.forEach(d=>{ const v=+d.rm||0; s.total+=v; if(d.tujuan==='belanja') s.belanja+=v; else { s.amanah+=v; if(d.done) s.done+=v; else { s.left+=v; s.todo++; } } }); return s; }

/* ---------- skrin ---------- */
VIEWS.amanah = (r) => { amInit(); amSyncDoaSalam(); const tab=['salam','duit','doa','ole'].includes(r.a)?r.a:(S.amTab||'salam'); S.amTab=tab;
  const sl=S.salam.filter(x=>!x.ok).length, ds=amDuitSum(), dn=(typeof doaList==='function' && S.doa && S.doa.it)?doaList().filter(x=>x.h && !doaDone(x.id)).length:0, gl=(S.gifts||[]).filter(g=>!g.ok).length;
  const tabs=[['salam',L('Salam','Salam'),sl],['duit',L('Duit','Money'),ds.todo],['doa',L('Doa','Prayers'),dn+(S.titip||[]).filter(t=>!t.ok).length],['ole',L('Ole-ole','Souvenirs'),gl]];
  const body = tab==='salam'?amSalamHtml():tab==='duit'?amDuitHtml():tab==='doa'?amDoaHtml():giftsParts().gift;
  return `${hdr(T(L('Amanah','Trusts')), T(L('Salam, duit, doa & ole-ole yang dikirim orang','Salam, money, prayers & souvenirs people entrusted to you')))}
   <div class="seg amseg">${tabs.map(([k,l,n])=>`<button class="${tab===k?'on':''}" data-go="amanah/${k}">${esc(T(l))}${n?` <span class="amn">${n}</span>`:''}</button>`).join('')}</div>${body}${footer()}`; };

function amSalamHtml(){ const L0=S.salam, todo=L0.filter(x=>!x.ok), done=L0.filter(x=>x.ok);
  const row=x=>`<div class="amrow ${x.ok?'on':''}"><button class="box" data-salok="${x.id}" aria-label="${T(L('Tanda disampaikan','Mark conveyed'))}">${x.ok?'✓':''}</button>
    <div class="amt" data-salopen="${x.id}"><b>${esc(x.n)}</b>${x.src==='doa'?` <span class="amsrc">${ic('chat',11)} ${T(L('dari pautan','via link'))}</span>`:''}${x.note?`<div class="small muted">${esc(x.note)}</div>`:''}${x.ok?`<div class="small amok">${T(L('Disampaikan','Conveyed'))} · ${esc(amWhen(x.okAt))}</div>`:''}</div>
    ${x.ok?`<button class="mini" data-salmsg="${x.id}" aria-label="WhatsApp">${ic('chat',14)} ${x.told?'✓':''}</button>`:''}${x.src!=='doa'?`<button class="mini" data-saldel="${x.id}" aria-label="${T(L('Padam','Delete'))}">✕</button>`:''}</div>`;
  return `<div class="amhero"><div class="ar">${SALAM_AR}</div><div class="small">${T(L('Disampaikan di hadapan Makam Rasulullah ﷺ, Masjid Nabawi. Ikut bimbingan mutawwif.','Conveyed in front of the Prophet\'s ﷺ grave, Masjid Nabawi. Follow your mutawwif.'))}</div>
     ${todo.length?`<button class="btn block" data-salmode="1" style="margin-top:10px">${ic('hands',16)} ${T(L(`Mod sampaikan salam (${todo.length} nama)`,`Convey salam mode (${todo.length} names)`))}</button>`:''}</div>
   <div class="card"><div class="addrow"><input id="salN" placeholder="${T(L('Nama kawan','Friend\'s name'))}" maxlength="80"><input id="salT" type="tel" placeholder="${T(L('No. WhatsApp (pilihan)','WhatsApp no. (optional)'))}" maxlength="20"></div>
     <input id="salNote" class="amin" placeholder="${T(L('Pesanan ringkas (pilihan) — cth. "dan keluarga"','Short note (optional) — e.g. "and family"'))}" maxlength="120">
     <button class="btn block sm" id="salAdd">${ic('plus',15)} ${T(L('Tambah','Add'))}</button>
     <div class="small muted" style="margin-top:6px">${T(L('Kawan yang guna pautan Kiriman doa boleh tanda "Kirim salam ke Rasulullah ﷺ" — nama mereka masuk sendiri di sini.','Friends using your prayer-request link can tick "Send salam to Rasulullah ﷺ" — their names appear here by themselves.'))}</div></div>
   ${todo.length?`${sec(T(L(`Belum disampaikan · ${todo.length}`,`Not yet conveyed · ${todo.length}`)))}<div class="card amlist">${todo.map(row).join('')}</div>`:''}
   ${done.length?`${sec(T(L(`Sudah disampaikan · ${done.length}`,`Conveyed · ${done.length}`)))}<div class="card amlist">${done.map(row).join('')}</div>`:''}
   ${!L0.length?`<div class="empty small muted" style="padding:14px">${T(L('Belum ada nama.','No names yet.'))}</div>`:''}`; }

function amDuitHtml(){ const s=amDuitSum(), D=S.duit.slice().sort((a,b)=>(a.done?1:0)-(b.done?1:0) || String(b.date||'').localeCompare(String(a.date||'')));
  const row=d=>{ const t=duitT(d.tujuan), deliver=d.tujuan!=='belanja';
    return `<div class="amrow duit ${d.done?'on':''}" data-duitopen="${d.id}"><span class="amic">${t[2]}</span><div class="amt"><b>${esc(d.n)}</b> <span class="amrm">${rm(d.rm)}</span>
      <div class="small muted">${esc(T(t[1]))}${d.note?` · ${esc(d.note)}`:''}${d.date?` · ${fmtD(d.date,false)}`:''}</div>
      ${deliver?(d.done?`<div class="small amok">✓ ${T(L('Disampaikan','Delivered'))}${d.where?` · ${esc(amPlace(d.where))}`:''}${d.doneAt?` · ${esc(amWhen(d.doneAt))}`:''}</div>`:`<div class="small amwait">${T(L('Belum disampaikan','Not delivered yet'))}</div>`):''}
      <div class="ambal">${[['ole',L('Ole-ole','Souvenir')],['thx',L('Terima kasih','Thanked')],['told',L('Dimaklumkan','Informed')]].filter(([k])=>k!=='told'||deliver).map(([k,l])=>`<button class="amchip ${d.bal&&d.bal[k]?'on':''}" data-duitbal="${d.id}|${k}">${d.bal&&d.bal[k]?'✓':'○'} ${T(l)}</button>`).join('')}</div></div></div>`; };
  return `<div class="amsum"><div><span class="small muted">${T(L('Diterima','Received'))}</span><b>${rm(s.total)}</b></div><div><span class="small muted">${T(L('Belanja sendiri','Own spending'))}</span><b>${rm(s.belanja)}</b></div><div><span class="small muted">${T(L('Amanah belum','Trust pending'))}</span><b class="${s.left?'amwait':''}">${rm(s.left)}</b></div></div>
   <button class="btn block" data-duitnew="1">${ic('plus',16)} ${T(L('Rekod duit yang diberi','Record money given'))}</button>
   ${D.length?`<div class="card amlist" style="margin-top:10px">${D.map(row).join('')}</div>`:`<div class="empty small muted" style="padding:14px">${T(L('Belum ada rekod. Catat siapa beri, berapa & untuk apa — supaya amanah tidak terlepas.','No records yet. Note who gave, how much & what for — so no trust is forgotten.'))}</div>`}
   <div class="small muted" style="margin:8px 2px">${T(L('Jumlah "belanja sendiri" ditambah ke wang saku dalam Budget. Bila amanah disampaikan, ia boleh direkod dalam Belanja (tidak dikira dalam belanja peribadi).','"Own spending" amounts are added to pocket money in Budget. When a trust is delivered it can be logged in Spending (not counted as personal spending).'))} <a href="#budget" data-go="budget">${T(L('Buka Budget','Open Budget'))} ›</a></div>`; }

function amDoaHtml(){ const has=S.doa && S.doa.m, all=has&&typeof doaList==='function'?doaList().filter(x=>x.h):[], b=all.filter(x=>!doaDone(x.id)).length;
  return `<div class="card row" data-go="${has?'doa':'doa'}" style="cursor:pointer"><span class="ti">${ic('hands',22)}</span><div style="flex:1"><b>${T(L('Kiriman doa (pautan)','Prayer requests (link)'))}</b><div class="small muted">${has?T(L(`${all.length} hajat · ${b} belum didoakan`,`${all.length} requests · ${b} not yet prayed for`)):T(L('Cipta pautan untuk kawan hantar hajat & salam','Create a link for friends to send requests & salam'))}</div></div><span class="chev">›</span></div>
   ${sec(T(L('Doa titipan (ditaip sendiri)','Prayer requests (typed by you)')))}${giftsParts().titip}`; }

/* ---------- lembaran duit ---------- */
function amDuitSheet(id){ const d=id?S.duit.find(x=>x.id===id):null, v=d||{n:'', rm:'', date:parts(now(),TZNAME.KL||TZNAME.KSA).iso, tujuan:'sedekah', note:'', tel:''};
  openSheet(`<div class="h2" style="margin-top:0">${d?T(L('Duit daripada','Money from'))+' '+esc(d.n):T(L('Rekod duit yang diberi','Record money given'))}</div>
   <div class="addrow"><input id="dN" placeholder="${T(L('Nama','Name'))}" value="${esc(v.n)}" maxlength="80"><input id="dRm" type="number" inputmode="decimal" min="0" step="0.01" placeholder="RM" value="${esc(v.rm)}"></div>
   <label class="small muted amlbl">${T(L('Tarikh diberi','Date given'))}<input id="dDate" class="amin" type="date" value="${esc(v.date||'')}"></label>
   <div class="small muted" style="margin-top:8px">${T(L('Tujuan / amanah','Purpose / trust'))}</div>
   <div class="chips">${DUIT_TUJUAN.map(([k,l,e])=>`<button class="chip ${v.tujuan===k?'on':''}" data-dtuj="${k}">${e} ${esc(T(l))}</button>`).join('')}</div>
   <input id="dNote" class="amin" placeholder="${T(L('Butiran (pilihan) — cth. "kurma Ajwa 1kg", "sedekah di Raudhah"','Details (optional) — e.g. "1kg Ajwa dates", "charity at Raudhah"'))}" value="${esc(v.note)}" maxlength="140">
   <input id="dTel" class="amin" type="tel" placeholder="${T(L('No. WhatsApp (pilihan, untuk maklumkan)','WhatsApp no. (optional, to inform them)'))}" value="${esc(v.tel||'')}" maxlength="20">
   <div class="row" style="gap:8px;margin-top:10px"><button class="btn" id="dSave" data-id="${d?d.id:''}">${ic('check',16)} ${T(L('Simpan','Save'))}</button>${d?`<button class="btn ghost" id="dDel" data-id="${d.id}">${ic('trash',16)}</button>`:''}</div>
   ${d && d.tujuan!=='belanja'?`<div class="amdeliver">${d.done
      ? `<div class="small amok">✓ ${T(L('Disampaikan','Delivered'))}${d.where?` · ${esc(amPlace(d.where))}`:''} · ${esc(amWhen(d.doneAt))}</div><div class="row" style="gap:8px;margin-top:8px">${d.tel?`<a class="btn sm" href="${amWa(d.tel, duitMsg(d))}" target="_blank" rel="noopener" data-duittold="${d.id}">${ic('chat',15)} WhatsApp ${esc(d.n)}</a>`:`<button class="btn sm" data-duitshare="${d.id}">${ic('chat',15)} ${T(L('Kongsi mesej','Share message'))}</button>`}<button class="btn ghost sm" data-duitundo="${d.id}">${T(L('Batal tanda','Undo'))}</button></div>`
      : `<div class="small muted" style="margin-bottom:6px">${T(L('Tanda amanah disampaikan','Mark the trust as delivered'))}</div><div class="chips">${AM_PLACES.map(([k,l])=>`<button class="chip ${AM_PICK===k?'on':''}" data-dwhere="${k}">${esc(T(l))}</button>`).join('')}</div>
         <label class="sychk"><input type="checkbox" id="dToMoney" checked> ${T(L('Rekod dalam Belanja','Log in Spending'))}</label>
         <button class="btn block" data-duitdone="${d.id}">${ic('check',16)} ${T(L('Sudah disampaikan','Delivered'))}</button>`}</div>`:''}`); }
let AM_PICK='', AM_TUJ='';

/* ---------- mod sampaikan salam ---------- */
const SALMODE = { ids:[], i:0 };
function amSalamMode(){ const ids=S.salam.filter(x=>!x.ok).map(x=>x.id); if(!ids.length) return; SALMODE.ids=ids; SALMODE.i=0; amSalamShow(); }
function amSalamShow(){ let ov=$('#salView'); if(!ov){ ov=document.createElement('div'); ov.id='salView'; ov.setAttribute('role','dialog'); document.body.appendChild(ov); }
  const ids=SALMODE.ids, i=SALMODE.i, x=S.salam.find(s=>s.id===ids[i]);
  if(!x){ ov.innerHTML=`<div class="salin"><div class="ar">جَزَاكَ اللّٰهُ خَيْرًا</div><h2>${T(L('Semua salam disampaikan','All salam conveyed'))}</h2><button class="btn" data-salclose="1">${T(L('Tutup','Close'))}</button></div>`; ov.classList.add('on'); return; }
  ov.innerHTML=`<div class="salbar"><button class="vtvbtn" data-salclose="1" aria-label="${T(L('Tutup','Close'))}">${ic('x',20)}</button><span>${i+1} / ${ids.length}</span><span></span></div>
   <div class="salin"><div class="ar big">${SALAM_AR}</div><div class="ar">مِنْ</div><div class="salname">${esc(x.n)}</div>${x.note?`<div class="salnote">${esc(x.note)}</div>`:''}
    <div class="sallat">${esc(salamLatin(x.n))}${x.note?' '+esc(x.note):''}</div></div>
   <div class="salbtns"><button class="btn" data-salnext="ok">${ic('check',16)} ${T(L('Sudah disampaikan','Conveyed'))}</button><button class="btn ghost" data-salnext="skip">${T(L('Kemudian','Later'))} ›</button></div>
   ${ids.length-i>1?`<button class="mini salall" data-salall="1">${T(L(`Tanda semua ${ids.length-i} nama sudah disampaikan`,`Mark all ${ids.length-i} names conveyed`))}</button>`:''}`;
  ov.classList.add('on'); document.body.classList.add('vtviewing'); try{ if('wakeLock' in navigator && !SALMODE.wake) navigator.wakeLock.request('screen').then(w=>SALMODE.wake=w).catch(()=>{}); }catch(e){} }
function amSalamClose(){ const ov=$('#salView'); if(ov) ov.remove(); document.body.classList.remove('vtviewing'); try{ SALMODE.wake && SALMODE.wake.release(); }catch(e){} SALMODE.wake=null; render(); }
function amSalOk(id){ const x=S.salam.find(s=>s.id===id); if(!x) return; x.ok=true; x.okAt=amNowIso(); x.by=famName(S.me)||''; }

/* ---------- acara ---------- */
document.addEventListener('click', async e=>{ if(!e.target.closest) return; const q=s=>e.target.closest(s);
  if(q('#salAdd')){ const n=$('#salN').value.trim(); if(!n) return toast(T(L('Isi nama','Enter a name'))); amInit(); S.salam.push({id:amId('s'), n, note:$('#salNote').value.trim(), tel:$('#salT').value.replace(/[^\d+]/g,''), src:'app', at:amNowIso(), ok:false}); save(); render(); return; }
  const so=q('[data-salok]'); if(so){ const x=S.salam.find(s=>s.id===so.dataset.salok); if(x){ if(x.ok){ x.ok=false; delete x.okAt; } else amSalOk(x.id); save(); render(); } return; }
  const sd=q('[data-saldel]'); if(sd){ S.salam=S.salam.filter(s=>s.id!==sd.dataset.saldel); save(); render(); return; }
  const sm=q('[data-salmsg]'); if(sm){ const x=S.salam.find(s=>s.id===sm.dataset.salmsg); if(!x) return; x.told=true; save(); if(x.tel) window.open(amWa(x.tel, salamMsg(x)), '_blank'); else await amShareText(salamMsg(x)); render(); return; }
  if(q('[data-salmode]')) return amSalamMode();
  const sn=q('[data-salnext]'); if(sn){ if(sn.dataset.salnext==='ok'){ amSalOk(SALMODE.ids[SALMODE.i]); save(); vib(15); } SALMODE.i++; return amSalamShow(); }
  if(q('[data-salall]')){ SALMODE.ids.slice(SALMODE.i).forEach(amSalOk); save(); SALMODE.i=SALMODE.ids.length; return amSalamShow(); }
  if(q('[data-salclose]')) return amSalamClose();
  if(q('[data-duitnew]')){ AM_TUJ='sedekah'; return amDuitSheet(null); }
  const dop=q('[data-duitopen]'); if(dop && !q('[data-duitbal]')){ const d=S.duit.find(x=>x.id===dop.dataset.duitopen); AM_TUJ=d?d.tujuan:'sedekah'; AM_PICK=''; return amDuitSheet(dop.dataset.duitopen); }
  const tj=q('[data-dtuj]'); if(tj){ AM_TUJ=tj.dataset.dtuj; document.querySelectorAll('[data-dtuj]').forEach(b=>b.classList.toggle('on', b===tj)); return; }
  const dw=q('[data-dwhere]'); if(dw){ AM_PICK=dw.dataset.dwhere; document.querySelectorAll('[data-dwhere]').forEach(b=>b.classList.toggle('on', b===dw)); return; }
  if(q('#dSave')){ const n=$('#dN').value.trim(), v=parseFloat($('#dRm').value); if(!n) return toast(T(L('Isi nama','Enter a name'))); if(!(v>0)) return toast(T(L('Masukkan jumlah RM','Enter the RM amount')));
    amInit(); const id=q('#dSave').dataset.id; const rec={n, rm:Math.round(v*100)/100, date:$('#dDate').value, tujuan:AM_TUJ||'sedekah', note:$('#dNote').value.trim(), tel:$('#dTel').value.replace(/[^\d+]/g,'')};
    if(id){ Object.assign(S.duit.find(x=>x.id===id), rec); } else S.duit.push(Object.assign({id:amId('m'), done:false, bal:{}, at:amNowIso()}, rec));
    save(); closeSheet(); toast(T(L('Disimpan','Saved'))); render(); return; }
  if(q('#dDel')){ const b=q('#dDel'); if(b.dataset.arm!=='1'){ b.dataset.arm='1'; b.innerHTML=T(L('Tekan lagi untuk padam','Tap again to delete')); return; } const id=b.dataset.id; S.duit=S.duit.filter(x=>x.id!==id); S.money=(S.money||[]).filter(m=>m.amanah!==id); save(); closeSheet(); render(); return; }
  const dd=q('[data-duitdone]'); if(dd){ const d=S.duit.find(x=>x.id===dd.dataset.duitdone); if(!d) return; d.done=true; d.doneAt=amNowIso(); d.where=AM_PICK||'';
    if($('#dToMoney') && $('#dToMoney').checked && d.tujuan!=='doa'){ const cat={sedekah:'sedekah', wakaf:'sedekah', beli:'gift', dam:'other'}[d.tujuan]||'other';
      S.money=(S.money||[]).filter(m=>m.amanah!==d.id); S.money.push({amt:d.rm, cur:'MYR', cat, who:S.me, note:`${T(L('Amanah','Trust'))} · ${d.n}${d.note?' · '+d.note:''}`, at:d.doneAt, amanah:d.id}); }
    save(); vib(15); amDuitSheet(d.id); render(); return; }
  const du=q('[data-duitundo]'); if(du){ const d=S.duit.find(x=>x.id===du.dataset.duitundo); if(d){ d.done=false; delete d.doneAt; delete d.where; S.money=(S.money||[]).filter(m=>m.amanah!==d.id); save(); amDuitSheet(d.id); render(); } return; }
  const dt=q('[data-duittold]'); if(dt){ const d=S.duit.find(x=>x.id===dt.dataset.duittold); if(d){ d.bal=d.bal||{}; d.bal.told=true; save(); setTimeout(render,300); } return; }
  const ds=q('[data-duitshare]'); if(ds){ const d=S.duit.find(x=>x.id===ds.dataset.duitshare); if(d){ d.bal=d.bal||{}; d.bal.told=true; save(); await amShareText(duitMsg(d)); render(); } return; }
  const bl=q('[data-duitbal]'); if(bl){ e.stopPropagation(); const [id,k]=bl.dataset.duitbal.split('|'); const d=S.duit.find(x=>x.id===id); if(!d) return; d.bal=d.bal||{}; d.bal[k]=!d.bal[k];
    if(k==='ole' && d.bal.ole && !(S.gifts||[]).some(g=>g.w===d.n)){ S.gifts=S.gifts||[]; S.gifts.push({w:d.n, i:'', ok:false}); toast(T(L(`${d.n} ditambah ke senarai Ole-ole`,`${d.n} added to the Souvenirs list`))); }
    save(); render(); return; }
}, true);

/* ---------- kad di Hari Ini ---------- */
function amanahHomeCard(){ if(profIsKid()) return ''; amInit(); amSyncDoaSalam(); const st=tripDayNow(); if(st.pre) return '';
  const city = st.day ? dayCity(st.day) : '', sl=S.salam.filter(x=>!x.ok).length, ds=amDuitSum();
  const parts2=[]; if(sl && (city==='madinah' || st.post)) parts2.push(T(L(`${sl} salam kepada Rasulullah ﷺ`,`${sl} salam to Rasulullah ﷺ`)));
  if(ds.todo) parts2.push(T(L(`${ds.todo} amanah duit (${rm(ds.left)})`,`${ds.todo} money trust(s) (${rm(ds.left)})`)));
  if(!parts2.length) return '';
  return `<div class="card row amhome" data-go="amanah/${sl && city==='madinah'?'salam':'duit'}"><span class="ti">${ic('hands',22)}</span><div style="flex:1"><b>${T(L('Amanah belum disampaikan','Trusts not yet delivered'))}</b><div class="small muted">${parts2.join(' · ')}</div></div><span class="chev">›</span></div>`; }

/* ---------- kad dalam Budget ---------- */
function amBudgetCard(){ const s=amDuitSum(); if(!s.n) return ''; const r=+S.rate||1.1;
  return `<div class="card ambud" data-go="amanah/duit"><div class="row"><b style="flex:1">${ic('gift',16)} ${T(L('Duit daripada orang','Money from others'))}</b><span class="chev">›</span></div>
   <div class="ambudg"><div><span class="small muted">${T(L('Tambahan wang saku','Extra pocket money'))}</span><b>${rm(s.belanja)}</b><small>≈ SR ${Math.round(s.belanja/r)}</small></div>
   <div><span class="small muted">${T(L('Amanah (bukan wang saku)','Trusts (not pocket money)'))}</span><b>${rm(s.amanah)}</b><small>${T(L(`${rm(s.done)} disampaikan · ${rm(s.left)} baki`,`${rm(s.done)} delivered · ${rm(s.left)} left`))}</small></div></div></div>`; }
