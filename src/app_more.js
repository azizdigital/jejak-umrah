/* ============ LAGI: hubungan, hotel, belanja, berkumpul, cuaca, peringatan, ole-ole & titipan, Teman Umrah, tetapan ============ */
/* hubungan: auto ikut 'Saya' di peranti ini (isteri nampak 'Suami'), boleh ditukar sendiri (pilihan peranti ini sahaja) */
const REL = [['saya',L('Saya','Me')],['suami',L('Suami','Husband')],['isteri',L('Isteri','Wife')],['anak',L('Anak','Child')],['anakangkat',L('Anak angkat','Adopted child')],['bapa',L('Bapa','Father')],['ibu',L('Ibu','Mother')],['adikberadik',L('Adik-beradik','Sibling')],['datuk',L('Datuk','Grandfather')],['nenek',L('Nenek','Grandmother')],['cucu',L('Cucu','Grandchild')],['saudara',L('Saudara','Relative')],['lain',L('Lain-lain','Other')]];
function famRelAuto(i){ const f=S.family[i], m=S.family[S.me]; if(!f) return ''; if(i===S.me || !m) return i===S.me?'saya':'';
  if(f.kid && !m.kid) return 'anak'; if(!f.kid && m.kid) return f.g==='f'?'ibu':'bapa'; if(f.kid && m.kid) return 'adikberadik';
  if(f.g!==m.g) return f.g==='f'?'isteri':'suami'; return 'saudara'; }
const famRelKey = i => (S.relOv && S.relOv[i]) || famRelAuto(i);
const famRel = i => { const k=famRelKey(i), r=REL.find(x=>x[0]===k); return r ? T(r[1]) : ''; };
const famNameRel = i => { const r=famRel(i), n=famName(i); return r && r.toLowerCase()!==n.toLowerCase() ? `${n} · ${r}` : n; };
const famName = i => { const f=S.family[i]; if(!f) return ''; return f.n || T([L('Ayah','Dad'),L('Ibu','Mum'),L('Anak','Child')][i] || L('Ahli '+(i+1),'Member '+(i+1))); };
const telHref = n => 'tel:'+String(n).replace(/[^\d+]/g,'');
const waHref = n => 'https://wa.me/'+String(n).replace(/\D/g,'').replace(/^0/,'60');
function dl(name, text, type){ const b=new Blob([text],{type}); const a=document.createElement('a'); a.href=URL.createObjectURL(b); a.download=name; document.body.appendChild(a); a.click(); setTimeout(()=>{ URL.revokeObjectURL(a.href); a.remove(); },500); }

VIEWS.more = () => { const tiles=[
  ['contacts','phone',L('Hubungan penting','Key contacts'),L('Ustaz, agensi, konsulat, kecemasan','Ustaz, agency, consulate, emergency')],
  ['hotel','hotel',L('Hotel & kad teksi','Hotels & taxi card'),L('Alamat dalam Bahasa Arab','Address in Arabic')],
  ['meet','target',L('Titik berkumpul','Meeting points'),L('& pelan jika terpisah','& if we get separated')],
  ['lost','alert',L('Kad "Saya sesat"','"I\'m lost" card'),L('Untuk anak — tunjuk kepada petugas','For children — show to staff')],
  ['money','wallet',L('Belanja & riyal','Spending & riyal'),L('Rekod & penukar RM/SAR','Log & RM/SAR converter')],
  ['budget','wallet',L('Budget Makkah & Madinah','Makkah & Madinah budget'),L('Cadangan wang saku & banding belanja','Suggested pocket money vs spending')],
  ['vault','lock',L('Simpanan dokumen','Document vault'),L('IC, pasport, surat beranak · tersulit','IC, passport, birth cert · encrypted')],
  ['sync','refresh',L('Sync peranti','Sync devices'),L('iPhone, iPad & isteri · AirDrop','iPhone, iPad & spouse · AirDrop')],
  ['weather','cloud',L(`Cuaca ${DAYS.length} hari`,`${DAYS.length}-day weather`),L('& pakaian sesuai','& what to wear')],
  ['remind','bell',L('Peringatan & kalendar','Reminders & calendar'),L('Masukkan jadual ke kalendar telefon','Add the schedule to your phone calendar')],
  ['amanah','gift',L('Amanah','Trusts'),L('Salam ke Rasulullah ﷺ, duit, doa titipan & ole-ole','Salam to Rasulullah ﷺ, money, prayer requests & souvenirs')],
  ['doa','hands',L('Kiriman doa','Prayer requests'),L('Hajat doa dari saudara-mara','Requests from family & friends')],
  ['jurnal','pen',L('Jurnal & tasbih','Journal & tasbih'),L('Catatan, syukur, zikir & rumusan','Notes, gratitude, dhikr & summary')],
  ['kongsi','qr',L('Kongsi app','Share the app'),L('Kod QR untuk jemaah lain','QR code for other pilgrims')],
  ['tu','book',L('Panduan umrah & doa','Umrah guide & duas'),L('Buka Teman Umrah','Opens Teman Umrah')],
  ['settings','gear',L('Tetapan','Settings'),L('Keluarga, mod senarai, data','Family, list mode, data')]];
  const tl=tiles.filter(([k])=>k==='doa'?F('doa'):k==='jurnal'?F('jurnal'):k==='kongsi'?F('qr'):true);
  return `${hdr(T(L('Lagi','More')))}<div class="tiles">${tl.map(([k,i,t,s])=>`<a class="tile" href="#${k}" data-go="${k}"><span class="ti">${ic(i,22)}</span><b>${esc(T(t))}</b><small>${esc(T(s))}</small></a>`).join('')}</div>${footer()}`; };

/* ---------- HUBUNGAN ---------- */
/* CONTACTS dibina oleh trip_load.js (agensi + mutawwif + wakil + hotel + nombor konsulat/kecemasan daripada trip) */
VIEWS.contacts = () => `${hdr(T(L('Hubungan penting','Key contacts')), T(L('Nombor kosong boleh diisi — disimpan dalam telefon ini sahaja.','Blank numbers can be filled in — saved on this phone only.')))}
  ${CONTACTS.map(g=>`${sec(T(g.g))}<div class="card clist">${g.items.map(c=>{ const tel=(S.contacts[c.id]||{}).tel||c.tel; const nm=typeof c.n==='string'?c.n:T(c.n);
    return `<div class="crow"><div style="flex:1"><b>${esc(nm)}</b><div class="small muted">${esc(T(c.r))}</div>${tel?`<div class="mono small">${esc(tel)}${c.tel2?` · ${esc(c.tel2)}`:''}</div>`:''}${c.mail?`<div class="small"><a href="mailto:${c.mail}">${c.mail}</a></div>`:''}</div>
     <div class="cbtns">${tel?`<a class="mini" href="${telHref(tel)}" aria-label="${T(L('Panggil','Call'))}">${ic('phone',16)}</a>`:''}${(tel&&(c.wa||!c.fixed))?`<a class="mini" href="${waHref(c.tel2||tel)}" target="_blank" rel="noopener" aria-label="WhatsApp">${ic('chat',16)}</a>`:''}${!c.fixed?`<button class="mini" data-cedit="${c.id}" aria-label="${T(L('Edit','Edit'))}">${ic('edit',15)}</button>`:''}</div></div>`; }).join('')}</div>`).join('')}
  ${sec(T(L('Keluarga & lain-lain','Family & others')))}<div class="card clist">${S.myContacts.map((c,i)=>`<div class="crow"><div style="flex:1"><b>${esc(c.n)}</b><div class="mono small">${esc(c.tel)}</div></div><div class="cbtns"><a class="mini" href="${telHref(c.tel)}">${ic('phone',16)}</a><a class="mini" href="${waHref(c.tel)}" target="_blank" rel="noopener">${ic('chat',16)}</a><button class="mini" data-cdel="${i}" aria-label="${T(L('Padam','Delete'))}">${ic('trash',15)}</button></div></div>`).join('')||`<div class="empty small">${T(L('Tiada lagi','None yet'))}</div>`}
   <div class="addrow"><input id="cN" placeholder="${T(L('Nama','Name'))}"><input id="cT" inputmode="tel" placeholder="${T(L('No. telefon','Phone no.'))}"><button class="btn sm" id="cAdd">${ic('plus',16)}</button></div></div>
  ${footer()}`;
document.addEventListener('click', e=>{
  const ce=e.target.closest('[data-cedit]'); if(ce){ const id=ce.dataset.cedit; const c=CONTACTS.flatMap(g=>g.items).find(x=>x.id===id);
    openSheet(`<div class="h2" style="margin-top:0">${ic('phone',20)} <span>${esc(typeof c.n==='string'?c.n:T(c.n))}</span></div><label class="fld"><span>${T(L('No. telefon (dengan kod negara jika Saudi, cth +966…)','Phone (with country code if Saudi, e.g. +966…)'))}</span><input id="ceT" inputmode="tel" value="${esc((S.contacts[id]||{}).tel||c.tel||'')}"></label><button class="btn block" id="ceS">${u('save')}</button>`);
    $('#ceS').onclick=()=>{ S.contacts[id]={tel:$('#ceT').value.trim()}; save(); closeSheet(); render(); }; return; }
  const cd=e.target.closest('[data-cdel]'); if(cd){ S.myContacts.splice(+cd.dataset.cdel,1); save(); render(); return; }
  if(e.target.closest('#cAdd')){ const n=$('#cN').value.trim(), t=$('#cT').value.trim(); if(n&&t){ S.myContacts.push({n,tel:t}); save(); render(); } return; }
});

/* ---------- HOTEL & KAD TEKSI ---------- */
VIEWS.hotel = (r) => { const hs = r.a ? TRIP.hotels.filter(h=>h.id===r.a) : TRIP.hotels;
  return `${hdr(T(L('Hotel & kad teksi','Hotels & taxi card')))}${hs.map(h=>`
   <div class="tkt"><div class="tk-top"><div class="row"><span class="lbl">${T(cityName(h.city)).toUpperCase()} · ${h.nights} ${T(L('MALAM','NIGHTS'))}</span><div class="spacer"></div><span class="pill">${fmtDs(h.in)} – ${fmtDs(h.out)}</span></div>
    <div class="tk-title">${esc(h.name)}</div>${h.ar?`<div class="ar" style="font-size:20px">${esc(h.ar)}</div>`:''}
    ${h.area?`<div class="small">${esc(T(h.area))}</div>`:''}${h.dist?`<div class="small">${ic('pin',13)} ${esc(T(h.dist))}</div>`:''}${h.phone?`<div class="small mono">${ic('phone',13)} <a href="${telHref(h.phone)}" style="color:inherit">${esc(h.phone)}</a></div>`:''}</div>
    <div class="perf"></div><div class="tk-stub"><div class="tk-btns" style="flex-wrap:wrap"><button class="btn sm" data-taxi="${h.id}">${ic('compass',16)} ${T(L('Kad teksi (Arab)','Taxi card (Arabic)'))}</button>
     <a class="btn sm ghost" href="${h.ll?`https://www.google.com/maps/search/?api=1&query=${h.ll[1]},${h.ll[0]}`:`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(h.q)}`}" target="_blank" rel="noopener">${ic('pin',16)} Maps</a></div></div></div>
   ${h.semak?`<div class="warnbox small">${ic('alert',16)}<div>${T(L(`Alamat hotel ${esc(h.name)} belum disahkan. Sahkan alamat tepat dengan agensi dan kemas kini nota di bawah.`,`The address of ${esc(h.name)} is not confirmed yet. Confirm the exact address with the agency and update the note below.`))}</div></div>`:''}
   <label class="fld"><span>${T(L('Nota saya (no. bilik, tingkat, pintu masuk…)','My notes (room no., floor, entrance…)'))}</span><textarea data-hnote="${h.id}" rows="2">${esc(S.hotelNote[h.id]||'')}</textarea></label>`).join('')}${footer()}`; };
document.addEventListener('change', e=>{ const t=e.target.closest('[data-hnote]'); if(t){ S.hotelNote[t.dataset.hnote]=t.value; save(); toast(T(L('Disimpan','Saved'))); } });
document.addEventListener('click', e=>{ const t=e.target.closest('[data-taxi]'); if(!t) return; const h=TRIP.hotels.find(x=>x.id===t.dataset.taxi);
  const arT = h.taxiAr || `من فضلك خذني إلى: ${h.ar||h.name} — ${CITY_AR[h.city]||''}`;
  openSheet(`<div class="bigcard"><div class="ar bc-ar" dir="rtl">${esc(arT)}</div><div class="bc-en">Please take me to: <b>${esc(h.name)}</b>${h.area?` — ${esc(h.area.en)}`:''}, ${esc(cityName(h.city).en)}</div>${S.hotelNote[h.id]?`<div class="small">${esc(S.hotelNote[h.id])}</div>`:''}</div><div class="small muted">${T(L('Tunjuk skrin ini kepada pemandu teksi.','Show this screen to the taxi driver.'))}</div>`); });

/* ---------- TITIK BERKUMPUL & JIKA TERPISAH ---------- */
/* cadangan titik berkumpul: ikut bandar & hotel dalam trip */
function meetSugg(){ const out=[]; if(TRIP.meetDefault) out.push(TRIP.meetDefault); const cs=new Set(TRIP.hotels.map(h=>h.city));
  if(cs.has('makkah')) out.push(L('Makkah: depan Pintu King Abdul Aziz (Pintu 1), bawah Menara Jam','Makkah: in front of King Abdul Aziz Gate (Gate 1), below the Clock Tower'));
  if(cs.has('madinah')) out.push(L('Madinah: nombor pintu Masjid Nabawi yang paling dekat dengan hotel','Madinah: the Prophet\'s Mosque gate number nearest the hotel'));
  TRIP.hotels.forEach(h=>{ const c=cityName(h.city); out.push(L(`${c.bm}: lobi hotel ${h.name}`,`${c.en}: ${h.name} hotel lobby`)); });
  return out; }
VIEWS.meet = () => `${hdr(T(L('Titik berkumpul','Meeting points')), T(L('Sepakati satu titik setiap kali masuk masjid.','Agree on one point every time you enter the mosque.')))}
  ${sec(T(L('Titik kami','Our points')))}<div class="card clist">${S.meet.map((m,i)=>`<div class="crow"><div style="flex:1"><b>${esc(m.n)}</b>${m.at?`<div class="small muted">${fmtDs(isoLocal(m.at))}</div>`:''}</div><div class="cbtns">${m.ll?`<a class="mini" href="https://www.google.com/maps/search/?api=1&query=${m.ll}" target="_blank" rel="noopener">${ic('pin',16)}</a>`:''}<button class="mini" data-mdel="${i}" aria-label="${T(L('Padam','Delete'))}">${ic('trash',15)}</button></div></div>`).join('')||`<div class="empty small">${T(L('Belum ada titik. Tambah di bawah.','No points yet. Add one below.'))}</div>`}
   <div class="addrow"><input id="mN" placeholder="${T(L('Cth: Pintu 79, tiang lampu hijau','e.g. Gate 79, green lamp post'))}"><button class="btn sm" id="mAdd">${ic('plus',16)}</button></div>
   <button class="btn ghost block sm" id="mGeo" style="margin-top:8px">${ic('target',16)} ${T(L('Simpan lokasi saya sekarang sebagai titik','Save my current location as a point'))}</button></div>
  <div class="chips" style="margin-top:10px">${meetSugg().map((s,i)=>`<button class="chip" data-msug="${i}">${ic('plus',13)} ${esc(T(s))}</button>`).join('')}</div>
  ${sec(T(L('Jika terpisah','If we get separated')))}
  <div class="card"><ol class="story">${[L('Berhenti. Jangan merayau mencari.','Stop. Don\'t wander around searching.'),L('Pergi ke titik berkumpul yang disepakati dan tunggu di situ.','Go to the agreed meeting point and wait there.'),L('Telefon atau WhatsApp ayah/ibu (simpan nombor dalam telefon anak).','Call or WhatsApp Dad/Mum (save numbers on the child\'s phone).'),L('Jika tiada telefon: cari petugas beruniform atau askar, tunjuk Kad "Saya sesat".','No phone? Find uniformed staff or a soldier and show the "I\'m lost" card.'),L('Dewasa: jika masih tidak berjumpa, kembali ke hotel guna kad teksi dan maklumkan ustaz.','Adults: if still apart, return to the hotel with the taxi card and tell the ustaz.')].map(x=>`<li>${esc(T(x))}</li>`).join('')}</ol>
   <button class="btn block" data-go="lost">${ic('alert',17)} ${T(L('Buka Kad "Saya sesat"','Open the "I\'m lost" card'))}</button></div>${footer()}`;
document.addEventListener('click', e=>{
  if(e.target.closest('#mAdd')){ const n=$('#mN').value.trim(); if(n){ S.meet.push({n, at:new Date().toISOString()}); save(); render(); } return; }
  const ms=e.target.closest('[data-msug]'); if(ms){ S.meet.push({n:T(meetSugg()[+ms.dataset.msug]), at:new Date().toISOString()}); save(); render(); return; }
  const md=e.target.closest('[data-mdel]'); if(md){ S.meet.splice(+md.dataset.mdel,1); save(); render(); return; }
  if(e.target.closest('#mGeo')){ if(!navigator.geolocation){ toast(T(L('Lokasi tidak disokong','Location not supported'))); return; }
    navigator.geolocation.getCurrentPosition(p=>{ const ll=`${p.coords.latitude.toFixed(5)},${p.coords.longitude.toFixed(5)}`; const n=$('#mN')?.value.trim()||T(L('Lokasi disimpan','Saved location')); S.meet.push({n, ll, at:new Date().toISOString()}); save(); render(); toast(T(L('Lokasi disimpan','Location saved'))); },
      ()=>toast(T(L('Tidak dapat lokasi — benarkan akses lokasi','Could not get location — allow location access'))), {enableHighAccuracy:true, timeout:15000}); }
});

/* ---------- KAD SAYA SESAT ---------- */
VIEWS.lost = () => { const kid=S.family.find(f=>f.kid); const nm=kid&&kid.n||'';
  return `<div class="lostcard"><div class="lc-ar" dir="rtl">أنا تائه. من فضلك ساعدني في الاتصال بوالديّ.</div>
   <div class="lc-en">I am lost. Please help me call my parents.</div><div class="lc-bm">Saya sesat. Tolong bantu saya hubungi ibu bapa saya.</div>
   ${nm?`<div class="lc-n"><span>Name · الاسم</span><b>${esc(nm)}</b></div>`:''}
   <div class="lc-n"><span>Parents' phone · هاتف الوالدين</span><b class="mono">${esc(S.lostPhones||'—')}</b></div>
   ${AGENCY.name?`<div class="lc-n"><span>Group · المجموعة</span><b>${esc(AGENCY.name)} (Malaysia)${AGENCY.hotline?`<div class="mono" style="font-size:16px">${esc(AGENCY.hotline)}</div>`:''}</b></div>`:''}
   <div class="lc-n"><span>Hotel · الفندق</span><b>${TRIP.hotels.map(h=>`${esc(h.name)}<div class="ar" style="font-size:20px;text-align:left">${h.ar}</div>`).join('')}</b></div></div>
   <label class="fld"><span>${T(L('No. telefon ibu bapa (termasuk +60)','Parents\' phone numbers (with +60)'))}</span><input id="lp" inputmode="tel" value="${esc(S.lostPhones)}" placeholder="+60 1x-xxx xxxx / +60 1x-xxx xxxx"></label>
   <div class="small muted">${T(L('Nama anak diambil dari Tetapan → Keluarga. Ambil tangkap layar kad ini dan jadikan wallpaper telefon anak, atau cetak dan letak dalam poket.','The child\'s name comes from Settings → Family. Screenshot this card as the child\'s wallpaper, or print it for their pocket.'))}</div>${footer()}`; };
document.addEventListener('change', e=>{ if(e.target.id==='lp'){ S.lostPhones=e.target.value.trim(); save(); render(); } });

/* ---------- BELANJA ---------- */
const MCAT = [['food',L('Makan','Food')],['gift',L('Ole-ole','Souvenirs')],['dates',L('Kurma','Dates')],['trans',L('Pengangkutan','Transport')],['ticket',L('Tiket/muzium','Tickets')],['sedekah',L('Sedekah','Charity')],['other',L('Lain-lain','Other')]];
VIEWS.money = () => { const r=+S.rate||1.2; const isRM=m=>m.cur==='RM'||m.cur==='MYR'; const toRM=m=>isRM(m)?m.amt:m.amt*r; const toSAR=m=>m.cur==='SAR'?m.amt:m.amt/r;
  const own=S.money.filter(m=>!m.amanah);   // duit amanah orang lain bukan belanja sendiri
  const tot=own.reduce((a,m)=>a+toRM(m),0), totS=own.reduce((a,m)=>a+toSAR(m),0);
  const byCat=MCAT.map(([k,l])=>[l,own.filter(m=>m.cat===k).reduce((a,m)=>a+toRM(m),0)]).filter(x=>x[1]>0);
  return `${hdr(T(L('Belanja & riyal','Spending & riyal')))}
   <div class="card"><div class="row"><b>${T(L('Kadar','Rate'))}: 1 SAR =</b><input id="rate" class="num" inputmode="decimal" value="${r}"><b>RM</b></div><div class="small muted">${T(L('Ubah ikut kadar pengurup wang semasa.','Change to the current money-changer rate.'))}</div>
    <div class="conv"><input id="cvS" inputmode="decimal" placeholder="SAR"><span>⇄</span><input id="cvR" inputmode="decimal" placeholder="RM"></div></div>
   <div class="card row qrrow" data-go="budget"><span class="ti">${ic('wallet',20)}</span><div style="flex:1"><b>${T(L('Budget Makkah & Madinah','Makkah & Madinah budget'))}</b><div class="small muted">${T(L('Banding belanja dengan cadangan budget','Compare spending with the suggested budget'))}</div></div>${ic('chev',18)}</div>
   ${sec(T(L('Tambah belanja','Add spending')))}
   <div class="card"><div class="addrow"><input id="mA" inputmode="decimal" placeholder="${T(L('Jumlah','Amount'))}"><select id="mC"><option>SAR</option><option>RM</option></select></div>
    <div class="addrow"><select id="mK">${MCAT.map(([k,l])=>`<option value="${k}">${esc(T(l))}</option>`).join('')}</select><select id="mW">${S.family.map((f,i)=>`<option value="${i}" ${i===S.me?'selected':''}>${esc(famNameRel(i))}</option>`).join('')}</select></div>
    <div class="addrow"><input id="mNt" placeholder="${T(L('Nota (pilihan)','Note (optional)'))}"><button class="btn sm" id="mSave">${ic('plus',16)} ${u('add')}</button></div></div>
   ${sec(T(L('Jumlah','Total')), `<b class="mono">RM ${tot.toFixed(2)}</b>`)}
   <div class="small muted">≈ SAR ${totS.toFixed(2)}</div>
   ${byCat.length?`<div class="card clist">${byCat.map(([l,v])=>`<div class="crow"><span style="flex:1">${esc(T(l))}</span><b class="mono">RM ${v.toFixed(2)}</b></div>`).join('')}</div>`:''}
   ${sec(T(L('Rekod','Records')))}<div class="card clist">${S.money.slice().reverse().map((m,ri)=>{ const i=S.money.length-1-ri; return `<div class="crow"><div style="flex:1"><b class="mono">${m.cur} ${(+m.amt).toFixed(2)}</b> <span class="small muted">${esc(T((MCAT.find(c=>c[0]===m.cat)||MCAT[6])[1]))} · ${esc(famName(m.who))} · ${fmtDs(isoLocal(m.at))}</span>${m.note?`<div class="small">${esc(m.note)}</div>`:''}</div><button class="mini" data-mdl="${esc(m.at||String(i))}" aria-label="${T(L('Padam','Delete'))}">${ic('trash',15)}</button></div>`; }).join('')||`<div class="empty small">${T(L('Belum ada rekod','No records yet'))}</div>`}</div>
   ${footer()}`; };
document.addEventListener('click', e=>{
  if(e.target.closest('#mSave')){ const a=parseFloat($('#mA').value); if(!(a>0)) { toast(T(L('Masukkan jumlah','Enter an amount'))); return; } S.money.push({amt:a, cur:$('#mC').value, cat:$('#mK').value, who:+$('#mW').value, note:$('#mNt').value.trim(), at:new Date().toISOString()}); save(); render(); return; }
  const d=e.target.closest('[data-mdl]'); if(d){ const k=d.dataset.mdl; let i=S.money.findIndex(m=>m.at===k); if(i<0 && /^\d+$/.test(k)) i=+k; if(i>=0){ S.money.splice(i,1); save(); render(); } }
});
document.addEventListener('input', e=>{ const r=+S.rate||1.2;
  if(e.target.id==='cvS'){ const v=parseFloat(e.target.value); $('#cvR').value = isNaN(v)?'':(v*r).toFixed(2); }
  if(e.target.id==='cvR'){ const v=parseFloat(e.target.value); $('#cvS').value = isNaN(v)?'':(v/r).toFixed(2); } });
document.addEventListener('change', e=>{ if(e.target.id==='rate'){ const v=parseFloat(e.target.value); if(v>0){ S.rate=v; save(); render(); } } });

/* ---------- CUACA 12 HARI ---------- */
VIEWS.weather = () => { after(()=>wxRefresh(DAYS.map(dayCity)));
  return `${hdr(T(L(`Cuaca ${DAYS.length} hari`,`${DAYS.length}-day weather`)), T(L('Ramalan sebenar muncul bila ada internet (±16 hari ke hadapan); selain itu purata musim.','Live forecast appears when online (~16 days ahead); otherwise seasonal averages.')))}
   <div class="card clist">${DAYS.map(d=>{ const c=dayCity(d); const w=wxFor(c,d.date); return `<div class="crow" data-go="day/${d.n}"><span class="mono" style="width:30px">${d.n}</span><div style="flex:1"><b>${esc(T(cityName(c)))}</b> <span class="small muted">${fmtDs(d.date)}</span><div class="small">${esc(T(wear(w,c)[0]))}</div></div><div style="text-align:right"><b class="mono">${w.hi}°/${w.lo}°</b><div class="small muted">${w.src==='live'?T(L('ramalan','forecast')):T(L('purata','avg'))}${w.rain!=null?` · ${w.rain}%`:''}</div></div></div>`; }).join('')}</div>
   <div class="small muted" style="margin-top:8px">${T(L('Sumber ramalan: Open-Meteo. Purata musim ialah anggaran.','Forecast: Open-Meteo. Seasonal averages are estimates.'))}</div>${footer()}`; };

/* ---------- PERINGATAN & KALENDAR (.ics) ---------- */
function icsEsc(s){ return String(s).replace(/\\/g,'\\\\').replace(/;/g,'\\;').replace(/,/g,'\\,').replace(/\n/g,'\\n'); }
function icsFold(l){ const out=[]; let s=l; while(s.length>73){ out.push(s.slice(0,73)); s=' '+s.slice(73); } out.push(s); return out.join('\r\n'); }
const icsDT = d => d.toISOString().replace(/[-:]/g,'').replace(/\.\d{3}/,'');
function buildICS(){ const L1=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Jejak Umrah//BM','CALSCALE:GREGORIAN','METHOD:PUBLISH',`X-WR-CALNAME:${icsEsc(APP_NAME)}`];
  const stamp=icsDT(new Date());
  allActs().filter(x=>x.at).forEach(({a,d,at})=>{ const fl=a.fl?flightById(a.fl):null;
    let end=new Date(at.getTime()+60*60000);
    if(fl && fl.arrAt>at) end=fl.arrAt;
    const pl=(a.places||[]).map(id=>zById(id)).filter(Boolean).map(z=>T(z.t)).join(', ');
    const desc=[T(a.note||''), pl?T(L('Tempat: ','Places: '))+pl:'', a.ap?T(L('Masa anggaran — semak dengan ustaz.','Estimated time — check with the ustaz.')):''].filter(Boolean).join('\n');
    L1.push('BEGIN:VEVENT', `UID:${a.id}@${APP_SLUG}`, `DTSTAMP:${stamp}`, `DTSTART:${icsDT(at)}`, `DTEND:${icsDT(end)}`,
      icsFold(`SUMMARY:${icsEsc(`H${d.n} · ${T(a.title)}`)}`), icsFold(`DESCRIPTION:${icsEsc(desc)}`), icsFold(`LOCATION:${icsEsc(T(cityName(d.city)))}`),
      'BEGIN:VALARM','ACTION:DISPLAY',`TRIGGER:-PT${a.k==='gather'||a.k==='flight'?90:30}M`, icsFold(`DESCRIPTION:${icsEsc(T(a.title))}`),'END:VALARM','END:VEVENT'); });
  L1.push('END:VCALENDAR'); return L1.join('\r\n'); }
let NOTIF_T=null;
function scheduleNotif(){ clearTimeout(NOTIF_T); if(!('Notification' in window) || Notification.permission!=='granted') return; const x=nextAct(); if(!x) return;
  const ms=x.at-now()-30*60000; if(ms<0 || ms>6*3600e3) return;
  NOTIF_T=setTimeout(async()=>{ const body=`${T(x.a.title)} — ${fmtT(x.at)}`; try{ const reg=await navigator.serviceWorker?.getRegistration(); if(reg) reg.showNotification(APP_NAME, {body, icon:'icons/icon-192.png', tag:x.a.id}); else new Notification(APP_NAME,{body}); }catch(e){} scheduleNotif(); }, ms); }
VIEWS.remind = () => { const nx=allActs().filter(x=>x.at && x.at>now()).slice(0,5); const perm=('Notification' in window)?Notification.permission:'unsupported';
  return `${hdr(T(L('Peringatan & kalendar','Reminders & calendar')))}
   <div class="card"><b>${ic('cal',18)} ${T(L('Cara paling boleh dipercayai: kalendar telefon','Most reliable: your phone calendar'))}</b>
    <p class="small">${T(L('Muat turun fail kalendar (.ics) dan buka — semua aktiviti bermasa dimasukkan ke kalendar dengan amaran 30 minit (90 minit untuk berkumpul & penerbangan). Amaran kalendar berbunyi walaupun app ditutup atau tiada internet.','Download the calendar file (.ics) and open it — every timed activity goes into your calendar with a 30-minute alert (90 minutes for meeting & flights). Calendar alerts ring even when the app is closed or offline.'))}</p>
    <button class="btn block" id="icsBtn">${ic('dl',18)} ${T(L('Muat turun jadual ke kalendar','Download schedule to calendar'))}</button>
    <div class="small muted" style="margin-top:6px">${T(L('Jika anda ubah masa aktiviti, muat turun semula (acara lama dikemas kini mengikut ID yang sama pada kebanyakan kalendar).','If you edit times, download again (most calendars update events with the same ID).'))}</div></div>
   ${sec(T(L('Dalam app','In the app')))}
   <div class="card"><label class="swrow"><span>${T(L('Tonjolkan tiket "Seterusnya" bila aktiviti kurang 1 jam lagi','Highlight the "Next up" ticket when an activity is under 1 hour away'))}</span><input type="checkbox" id="remOn" ${S.remind?'checked':''}></label>
    <div class="swrow"><span>${T(L('Notifikasi telefon (bila app terbuka/di latar)','Phone notifications (while the app is open/in background)'))}<br><span class="small muted">${perm==='granted'?T(L('Dibenarkan','Allowed')):perm==='denied'?T(L('Disekat dalam tetapan telefon','Blocked in phone settings')):perm==='unsupported'?T(L('Tidak disokong pada pelayar ini — di iPhone, pasang app ke skrin utama dahulu','Not supported in this browser — on iPhone, install to Home Screen first')):T(L('Belum dibenarkan','Not allowed yet'))}</span></span>${perm==='default'?`<button class="btn sm" id="notifBtn">${T(L('Benarkan','Allow'))}</button>`:''}</div>
    <div class="small muted">${T(L('Notifikasi web hanya boleh dijadualkan semasa app hidup. Untuk amaran pasti, gunakan kalendar di atas.','Web notifications can only be scheduled while the app is running. For guaranteed alerts, use the calendar above.'))}</div></div>
   ${sec(T(L('5 aktiviti seterusnya','Next 5 activities')))}<div class="alist">${nx.map(({a,d,at})=>`<div class="arow" data-go="day/${d.n}"><span class="t mono">${fmtT(at)}</span><span class="d">${T(L('H','D'))}${d.n} · ${esc(T(a.title))}</span></div>`).join('')}</div>
   ${footer()}`; };
document.addEventListener('click', e=>{
  if(e.target.closest('#icsBtn')){ dl(APP_SLUG+'-jadual.ics', buildICS(), 'text/calendar'); toast(T(L('Fail kalendar dimuat turun — buka untuk tambah','Calendar file downloaded — open it to add'))); return; }
  if(e.target.closest('#notifBtn')){ Notification.requestPermission().then(()=>{ scheduleNotif(); render(); }); return; }
});
document.addEventListener('change', e=>{ if(e.target.id==='remOn'){ S.remind=e.target.checked; save(); } });

/* ---------- OLE-OLE & DOA TITIPAN ---------- */
const TITIP_PLACES = [L('Multazam','Multazam'),L('Hijr Ismail','Hijr Ismail'),L('Ketika minum zamzam','While drinking zamzam'),L('Raudhah','Rawdah'),L('Selepas solat fardu','After obligatory prayers'),L('Antara azan & iqamah','Between adhan & iqamah')];
function giftsParts(){
  const gift=`<div class="card"><div class="addrow"><input id="gW" placeholder="${T(L('Untuk siapa','For whom'))}"><input id="gI" placeholder="${T(L('Barang (cth kurma Ajwa 1kg)','Item (e.g. 1kg Ajwa dates)'))}"></div><button class="btn block sm" id="gAdd">${ic('plus',16)} ${u('add')}</button></div>
   <div class="card ckcard" style="margin-top:10px">${S.gifts.map((g,i)=>`<div class="ci ${g.ok?'on':''}" data-gok="${i}"><div class="box">${g.ok?'✓':''}</div><div class="txt" style="flex:1"><b>${esc(g.w)}</b> — ${esc(g.i)}</div><button class="mini" data-gdel="${i}" aria-label="${T(L('Padam','Delete'))}">${ic('trash',14)}</button></div>`).join('')||`<div class="empty small">${T(L('Senarai kosong','Empty list'))}</div>`}</div>
   <div class="small muted" style="margin-top:6px">${S.gifts.filter(g=>g.ok).length}/${S.gifts.length} ${T(L('sudah dibeli','bought'))}</div>`;
  const titip=`<div class="card"><div class="addrow"><input id="tN" placeholder="${T(L('Nama','Name'))}"><input id="tH" placeholder="${T(L('Hajat (pilihan)','Request (optional)'))}"></div><button class="btn block sm" id="tAdd">${ic('plus',16)} ${u('add')}</button></div>
   <div class="card ckcard" style="margin-top:10px">${S.titip.map((g,i)=>`<div class="ci ${g.ok?'on':''}" data-tok="${i}"><div class="box">${g.ok?'✓':''}</div><div class="txt" style="flex:1"><b>${esc(g.n)}</b>${g.h?` — ${esc(g.h)}`:''}</div><button class="mini" data-tdel="${i}" aria-label="${T(L('Padam','Delete'))}">${ic('trash',14)}</button></div>`).join('')||`<div class="empty small">${T(L('Tiada titipan lagi','No requests yet'))}</div>`}</div>
   ${sec(T(L('Antara waktu & tempat mustajab','Some times & places of answered prayer')))}<div class="chips">${TITIP_PLACES.map(p=>`<span class="chip">${esc(T(p))}</span>`).join('')}</div>`;
  return {gift, titip}; }
VIEWS.gifts = (r) => { const tab=r.a==='titip'?'titip':'gifts'; const {gift, titip}=giftsParts();
  return `${hdr(T(L('Ole-ole & doa titipan','Souvenirs & prayer requests')))}<div class="seg"><button class="${tab==='gifts'?'on':''}" data-go="gifts">${ic('gift',16)} ${T(L('Ole-ole','Souvenirs'))}</button><button class="${tab==='titip'?'on':''}" data-go="gifts/titip">${ic('heart',16)} ${T(L('Doa titipan','Prayer requests'))}</button></div>${tab==='gifts'?gift:titip}${footer()}`; };
document.addEventListener('click', e=>{
  if(e.target.closest('#gAdd')){ const w=$('#gW').value.trim(), i=$('#gI').value.trim(); if(w||i){ S.gifts.push({w:w||'—', i, ok:false}); save(); render(); } return; }
  if(e.target.closest('#tAdd')){ const n=$('#tN').value.trim(), h=$('#tH').value.trim(); if(n){ S.titip.push({n, h, ok:false}); save(); render(); } return; }
  const gd=e.target.closest('[data-gdel]'); if(gd){ e.stopPropagation(); S.gifts.splice(+gd.dataset.gdel,1); save(); render(); return; }
  const td=e.target.closest('[data-tdel]'); if(td){ e.stopPropagation(); S.titip.splice(+td.dataset.tdel,1); save(); render(); return; }
  const go1=e.target.closest('[data-gok]'); if(go1){ const g=S.gifts[+go1.dataset.gok]; g.ok=!g.ok; save(); render(); return; }
  const to=e.target.closest('[data-tok]'); if(to){ const g=S.titip[+to.dataset.tok]; g.ok=!g.ok; save(); render(); return; }
});

/* ---------- TEMAN UMRAH ---------- */
VIEWS.tu = () => { const links=[['guide',L('Langkah umrah (ihram hingga tahallul)','Umrah steps (ihram to tahallul)')],['doa',L('Doa & bacaan + audio','Duas & recitations + audio')],['guide/ihram',L('Pantang larang ihram','Ihram prohibitions')],['guide/repeat',L("Umrah kedua & tawaf wada'","Repeat umrah & farewell tawaf")],['guide/women',L('Wanita & haid','Women & menstruation')],['guide/prayer',L('Solat musafir & dalam pesawat','Travel & in-flight prayer')],['mod',L('Mod Tanah Suci — kaunter tawaf & saie, kiblat','Holy Land mode — tawaf & sa\'i counter, qiblah')],['madinah',L('Madinah, Nusuk & Raudhah','Madinah, Nusuk & Rawdah')]];
  return `${hdr(T(L('Panduan umrah & doa','Umrah guide & duas')), T(L('Rukun, doa & fiqh ada dalam app Teman Umrah. Jejak Umrah fokus kepada perjalanan anda.','Pillars, duas & fiqh live in the Teman Umrah app. Jejak Umrah focuses on your journey.')))}
   <div class="card clist">${links.map(([h,t])=>`<a class="crow" href="${TU_URL}#${h}" target="_blank" rel="noopener"><span style="flex:1">${esc(T(t))}</span>${ic('ext',16)}</a>`).join('')}</div>
   <div class="small muted" style="margin-top:8px">${T(L('Tip: pasang Teman Umrah ke skrin utama juga supaya boleh dibuka tanpa internet.','Tip: install Teman Umrah to your Home Screen too so it opens offline.'))}</div>${footer()}`; };
