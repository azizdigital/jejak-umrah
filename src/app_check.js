/* ============================================================
   3 CHECKLIST — Persiapan · Barang · Hari bertolak (Pilihan 3)
   Laluan: #check/prep/<g> · #check/pack · #check/leg/<A-E> · #check/final/<A-E>
   ============================================================ */

/* ---------- state & migrasi ---------- */
function chkMigrate(){
  S.trip = Object.assign({order:'mk', dates:{}, days:null, dobi:true}, S.trip||{});
  S.trip.dates = S.trip.dates || {};
  S.fin = S.fin || {}; S.ck = S.ck || {};
  if(S.migChk) return;
  const old = Object.keys(S.check||{}).filter(k=>/^c\d+$/.test(k));
  old.forEach(k=>{ if(S.check[k]) (CHECK_MIGRATE[k]||[]).forEach(n=>S.check[n]=true); delete S.check[k]; });
  (S.custom||[]).forEach(c=>{ if(c.list) return; Object.assign(c, CUSTOM_MIGRATE[c.cat] || {list:'prep', g:'w1'}); });
  S.migChk = 2; save();
}
chkMigrate();

/* ---------- pembantu ---------- */
const ckVis = who => !who || who==='a' || S.profile[who];
const ckDone = id => !!S.check[id];
const ckNa = id => !!(S.ckNa && S.ckNa[id]);   // N/A — tak perlu untuk trip ini (satu keluarga)
const ckNaX = (x, who) => typeof ckNaFor==='function' ? ckNaFor(x, who==null?'':who) : ckNa(x.id);
const ckStat = arr0 => { const arr=arr0.filter(x=>!ckNaX(x,'')); return {done:arr.filter(x=>ckDone(x.id)).length, total:arr.length}; };
const ckBar = st => `<div class="bar" style="flex:1"><i style="width:${st.total?st.done/st.total*100:0}%"></i></div>`;
const LEG = id => LEGS.find(l=>l.id===id);
function legDate(id){ return id==='A' ? (S.depart||'') : (S.trip.dates[id]||''); }
function tripLegs(){ return (TRIP_ORDERS[S.trip.order]||TRIP_ORDERS.mk).legs; }
function dayDiff(iso){ if(!iso) return null; const d=new Date(iso+'T00:00:00'), t=new Date(now().getTime()); t.setHours(0,0,0,0); return Math.round((d-t)/864e5); }
function tripDaysAuto(){
  const a=legDate('A'), b=legDate(tripLegs()[2]); if(!a||!b) return null;
  const n=Math.round((new Date(b+'T00:00:00')-new Date(a+'T00:00:00'))/864e5)+1; return n>0&&n<90 ? n : null;
}
function tripDays(){ return S.trip.days || tripDaysAuto() || DAYS.length || 12; }
function ckQty(q){
  if(q && typeof q==='object' && !Array.isArray(q)) return T(q);
  const [r,unit] = Array.isArray(q) ? q : [q,null];
  if(r==='-') return '';
  if(r==='opt') return T(L('Pilihan','Optional'));
  const D=tripDays(), dobi=S.trip.dobi!==false, cap=(v,c)=>dobi?Math.min(v,c):v;
  let v;
  if(/^\d+$/.test(r)) v=+r;
  else if(r==='day') v=cap(D,7);
  else if(r.startsWith('d2')) v=Math.max(cap(Math.ceil(D/2),4), +(r.split(':')[1]||1));
  else if(r.startsWith('d3')) v=Math.max(cap(Math.ceil(D/3),3), +(r.split(':')[1]||1));
  else if(r==='n3') v=Math.ceil(D/3);
  else if(r==='nd') v=D;
  else if(r==='p3') return `${D+3} ${T(L('hari','days'))}`;
  else return r;
  return '×'+v+(unit?' '+T(unit):'');
}
const bagName = id => T((BAGS.find(b=>b.id===id)||{}).t||id);
function prepItems(){ return PREP.filter(x=>ckVis(x.who)); }
function prepCustom(g){ return S.custom.filter(c=>c.list==='prep' && (!g || c.g===g)); }
function packCats(){ return PACK_CATS.filter(c=>ckVis(c.who)); }
function packItems(){ return PACK.filter(x=>ckVis(x.who) && packCats().some(c=>c.id===x.cat)); }
function packCustom(){ return S.custom.filter(c=>c.list==='pack'); }
function legItems(id){ const l=LEG(id); return l.groups.flatMap(g=>g.items).filter(x=>x!==FINAL && ckVis(x.who)); }
function legCustom(id,g){ return S.custom.filter(c=>c.list==='leg' && c.leg===id && (!g || c.g===g)); }
function legStat(id){ return ckStat([...legItems(id), ...legCustom(id)]); }
function allStats(){
  const p=ckStat([...prepItems(), ...prepCustom()]), b=ckStat([...packItems(), ...packCustom()]);
  const ls=tripLegs().map(legStat); const l={done:ls.reduce((a,x)=>a+x.done,0), total:ls.reduce((a,x)=>a+x.total,0)};
  return {p,b,l};
}
function nextLeg(){
  let best=null;
  tripLegs().forEach(id=>{ const d=dayDiff(legDate(id)); if(d!=null && d>=0 && d<=3 && (!best || d<best.d)) best={id,d}; });
  return best;
}
const whenTxt = d => d===0 ? T(L('hari ini','today')) : d===1 ? T(L('esok','tomorrow')) : T(L(`dalam ${d} hari`,`in ${d} days`));
const whoTag = who => who && who!=='a' ? `<span class="who">${{m:u('men'),f:u('women'),k:u('kids'),o:u('elder')}[who]}</span>` : '';

/* ---------- baris checklist ---------- */
function ckRow(x, extra='', right=''){
  const on=ckDone(x.id);
  const links=[x.doa?`<button class="mini cklink" data-doa="${x.doa}">📿 ${T(L('Doa','Dua'))}</button>`:'', x.go?`<button class="mini cklink" data-go="${x.go}">${T(L('Buka','Open'))} ›</button>`:''].join('');
  return `<div class="ci ${on?'on':''}" data-chk="${x.id}"><div class="box">${on?'✓':''}</div>
   <div class="txt" style="flex:1">${esc(T(x.t))}${whoTag(x.who)}${extra}
    ${x.tip?`<span class="tip">💡 ${esc(T(x.tip))}</span>`:''}${links?`<span class="cklinks">${links}</span>`:''}</div>${right}
   ${x.mine?`<button class="mini" data-del="${x.id}" aria-label="Padam">✕</button>`:''}</div>`;
}
function ckAdd(ph){ return `<div class="row" style="margin-top:10px"><input type="text" id="addIn" placeholder="${ph||u('addItem')}"><button class="btn" id="addBtn">${u('add')}</button></div>`; }
let CK_ADD_N=0;
function ckOnAdd(make){ const n=CK_ADD_N++; after(()=>{ const b=$$('[id=addBtn]')[n]||$('#addBtn'), i=$$('[id=addIn]')[n]||$('#addIn'); if(!b) return;
  const go=()=>{ const v=i.value.trim(); if(!v) return; S.custom.push(Object.assign({id:'u'+Date.now(), t:{bm:v,en:v}, mine:true}, make())); save(); render(); };
  b.onclick=go; i.onkeydown=e=>{ if(e.key==='Enter') go(); }; }); }
function ckProfile(){ return `<div class="small muted" style="margin-bottom:6px">${u('profile')}</div>
  <div class="chips">${[['m',u('men'),'👳'],['f',u('women'),'🧕'],['k',u('kids'),'👶'],['o',u('elder'),'👴']].map(([k,l,ic])=>`<button class="chip ${S.profile[k]?'on':''}" data-prof="${k}">${ic} ${l}</button>`).join('')}</div>`; }
function ckTabs(tab){
  return `<div class="seg cktabs">${[['prep',L('Persiapan','Preparation')],['pack',L('Barang','Packing')],['leg',L('Hari bertolak','Travel days')]]
    .map(([k,l])=>`<button class="${tab===k?'on':''}" data-go="check/${k}">${T(l)}</button>`).join('')}</div>`;
}

/* ---------- 1. Persiapan ---------- */
function ckPrep(r){
  const g = PREP_GROUPS.some(x=>x.id===r.b) ? r.b : (S.ck.pg||PREP_GROUPS[0].id); S.ck.pg=g;
  const st = ckStat([...prepItems(), ...prepCustom()]);
  const gst = id => { const a=[...prepItems().filter(x=>x.g===id), ...prepCustom(id)]; return `${a.filter(x=>ckDone(x.id)).length}/${a.length}`; };
  ckOnAdd(()=>({list:'prep', g}));
  const items=[...prepItems().filter(x=>x.g===g), ...prepCustom(g)];
  return `<div class="muted small">${T(L('Tugasan ikut masa sebelum berangkat. Barang untuk dikemas ada dalam tab Barang.','Tasks by time before you travel. Things to pack are in the Packing tab.'))}</div>
   <div class="row" style="margin:10px 0 12px">${ckBar(st)}<b class="small">${st.done}/${st.total}</b></div>
   ${ckProfile()}
   <div class="chips">${PREP_GROUPS.map(x=>`<button class="chip ${x.id===g?'on':''}" data-go="check/prep/${x.id}">${T(x.t)} <span style="opacity:.7">${gst(x.id)}</span></button>`).join('')}</div>
   <div class="card" style="padding:4px 6px">${items.map(x=>ckRow(x)).join('') || `<div class="empty">—</div>`}</div>
   ${ckAdd()}`;
}

/* ---------- 2. Barang ---------- */
function ckTripCard(){
  const auto=tripDaysAuto(), D=tripDays(), dobi=S.trip.dobi!==false;
  const src = S.trip.days ? T(L('Diubah manual','Set manually')) : auto ? T(L('Dikira dari tarikh perjalanan','From your travel dates')) : T(L('Anggaran — isi tarikh dalam Hari bertolak','Estimate — add dates in Travel days'));
  return `<div class="card cktrip">
   <div class="row"><div style="flex:1"><b>${T(L('Tempoh trip','Trip length'))}</b><div class="small muted">${src}${S.trip.days&&auto?` · <a href="#" data-days="auto">${T(L('Guna tarikh','Use dates'))} (${auto})</a>`:''}</div></div>
    <button class="ckstep" data-days="-1" aria-label="−1">−</button><b class="ckdays">${D} ${u('days')}</b><button class="ckstep" data-days="1" aria-label="+1">+</button></div>
   <div class="row" style="border-top:1px solid var(--line);padding-top:10px;margin-top:10px"><div style="flex:1"><b>${T(L('Guna dobi?','Using laundry?'))}</b><div class="small muted">${T(L('Ya = pakaian dikira maksimum 7 hari','Yes = clothing counted for max 7 days'))}</div></div>
    <button class="chip ${dobi?'on':''}" data-dobi="1">${T(L('Ya','Yes'))}</button><button class="chip ${dobi?'':'on'}" data-dobi="0">${T(L('Tidak','No'))}</button></div>
  </div>`;
}
function ckPack(){
  const view=S.ck.pv||'cb', cats=packCats();
  let cat=S.ck.pc; if(!cats.some(c=>c.id===cat)) cat=cats[0].id;
  const bag=S.ck.pb||'K';
  const all=[...packItems(), ...packCustom()];
  const st=ckStat(all);
  const catOf = x => x.cat, bagsOf = x => x.bags||'B';
  const cst = id => { const a=all.filter(x=>catOf(x)===id); return `${a.filter(x=>ckDone(x.id)).length}/${a.length}`; };
  const bst = id => { const a=all.filter(x=>bagsOf(x).includes(id)); return `${a.filter(x=>ckDone(x.id)).length}/${a.length}`; };
  ckOnAdd(()=> view==='b' ? {list:'pack', cat:'guna', bags:bag, q:'-'} : {list:'pack', cat, bags:'B', q:'-'});
  const row = x => {
    const q=x.q?ckQty(x.q):'';
    const tags = view==='cb' ? bagsOf(x).split('').map(b=>`<span class="cktag">${bagName(b)}</span>`).join('') : view==='b' ? `<span class="cktag">${T((PACK_CATS.find(c=>c.id===x.cat)||{t:''}).t)}</span>` : '';
    return ckRow(x, tags?`<span class="cktags">${tags}</span>`:'', q?`<b class="ckqty">${esc(q)}</b>`:'');
  };
  let list;
  if(view==='b') list=all.filter(x=>bagsOf(x).includes(bag)).map(row).join('');
  else { const items=all.filter(x=>catOf(x)===cat);
    list = cat==='ubat' ? UBAT_SUBS.map(s=>{ const a=items.filter(x=>(x.sub||'lain')===s.id); return a.length?`<div class="cksub">${T(s.t)}</div>`+a.map(row).join(''):''; }).join('') + items.filter(x=>x.mine).map(row).join('')
      : items.map(row).join(''); }
  return `<div class="row" style="margin:4px 0 10px">${ckBar(st)}<b class="small">${st.done}/${st.total}</b></div>
   ${ckTripCard()}
   <div class="seg">${[['cb',L('Kategori + beg','Category + bag')],['b',L('Beg sahaja','By bag')],['c',L('Kategori sahaja','By category')]].map(([k,l])=>`<button class="${view===k?'on':''}" data-pv="${k}">${T(l)}</button>`).join('')}</div>
   ${ckProfile()}
   <div class="chips">${view==='b' ? BAGS.map(b=>`<button class="chip ${b.id===bag?'on':''}" data-pb="${b.id}">${b.icon} ${T(b.t)} <span style="opacity:.7">${bst(b.id)}</span></button>`).join('')
     : cats.map(c=>`<button class="chip ${c.id===cat?'on':''}" data-pc="${c.id}">${c.icon} ${T(c.t)} <span style="opacity:.7">${cst(c.id)}</span></button>`).join('')}</div>
   ${cat==='ubat'&&view!=='b'?`<div class="tipbox small">${T(L('Guna semua ubat ikut label atau nasihat ahli farmasi / doktor, terutama jika ada penyakit kronik atau alahan. Contoh jenama sekadar panduan membeli.','Use every medicine as labelled or as a pharmacist / doctor advises, especially with a chronic illness or allergy. Brand examples are only a shopping guide.'))}</div>`:''}
   <div class="card" style="padding:4px 6px">${list || `<div class="empty">—</div>`}</div>
   ${ckAdd(T(L('Tambah barang sendiri…','Add your own item…')))}
   <button class="btn ghost block" data-go="check/final/${S.ck.fl||nextLeg()?.id||'A'}" style="margin-top:12px">🔎 ${T(L('Semakan akhir beg','Final bag check'))} ›</button>`;
}

/* ---------- 3. Hari bertolak ---------- */
function ckSchedule(){
  const legs=tripLegs(), auto=tripDaysAuto();
  return `<div class="card cktrip">
   <div class="row"><b style="flex:1">🗓️ ${T(L('Jadual perjalanan','Travel schedule'))}</b>${auto?`<span class="small muted">${auto} ${u('days')}</span>`:''}</div>
   <div class="seg" style="margin:10px 0">${Object.entries(TRIP_ORDERS).map(([k,o])=>`<button class="${S.trip.order===k?'on':''}" data-order="${k}">${T(o.t)}</button>`).join('')}</div>
   ${legs.map(id=>{ const l=LEG(id); return `<label class="ckdate"><span><b>${l.code}</b> ${T(l.t)}</span><input type="date" data-date="${id}" value="${legDate(id)}"></label>`; }).join('')}
   <div class="small muted" style="margin-top:6px">${T(L('Kad pintasan muncul di Utama 3 hari sebelum setiap tarikh. Tarikh 3A juga digunakan untuk kiraan detik.','A shortcut card appears on Home 3 days before each date. The 3A date also drives the countdown.'))}</div>
  </div>`;
}
function ckLeg(r){
  const active=tripLegs(), showAll=!!S.ck.allLegs;
  let id = LEGS.some(l=>l.id===r.b) ? r.b : (S.ck.leg && (showAll||active.includes(S.ck.leg)) ? S.ck.leg : active[0]); S.ck.leg=id;
  const leg=LEG(id), gk='lg'+id; let g=S.ck[gk]; if(!leg.groups.some(x=>x.id===g)) g=leg.groups[0].id;
  const shown = showAll ? LEGS.map(l=>l.id) : (active.includes(id)?active:[...active,id]);
  const gst = gid => { const a=[...leg.groups.find(x=>x.id===gid).items.filter(x=>x!==FINAL && ckVis(x.who)), ...legCustom(id,gid)]; return `${a.filter(x=>ckDone(x.id)).length}/${a.length}`; };
  const st=legStat(id), dd=dayDiff(legDate(id));
  ckOnAdd(()=>({list:'leg', leg:id, g}));
  const grp=leg.groups.find(x=>x.id===g);
  const rows=grp.items.filter(x=>x===FINAL||ckVis(x.who)).map(x=> x===FINAL
    ? `<div class="ci ckfinal" data-go="check/final/${id}"><div class="box">›</div><div class="txt" style="flex:1"><b>${T(L('Semakan akhir beg','Final bag check'))}</b><span class="tip">${T(L('Buka checklist Barang, paparan ikut beg','Opens the Packing list by bag'))}</span></div></div>`
    : ckRow(x)).join('') + legCustom(id,g).map(x=>ckRow(x)).join('');
  return `${ckSchedule()}
   <div class="small muted" style="margin:12px 0 6px">${T(L('Pilih perjalanan','Choose a journey'))}</div>
   <div class="chips">${shown.map(lid=>{ const l=LEG(lid), d=legDate(lid); return `<button class="ckleg ${lid===id?'on':''}" data-go="check/leg/${lid}"><b>${l.code}${d?` · ${d.slice(8)}/${d.slice(5,7)}`:''}</b><span>${T(l.t)}</span></button>`; }).join('')}</div>
   <button class="mini" data-alllegs="1" style="margin-bottom:8px">${showAll?T(L('Tunjuk perjalanan pakej saya sahaja','Show my package journeys only')):T(L('Tunjuk semua 5 perjalanan','Show all 5 journeys'))}</button>
   <div class="row" style="align-items:flex-start;margin-top:6px"><div style="flex:1"><div class="h2" style="margin:0 0 2px">${leg.code} · ${T(leg.long)}</div>
     ${dd!=null&&dd>=0?`<div class="small" style="color:var(--acc);font-weight:700">${whenTxt(dd)}</div>`:''}</div>
     <button class="mini" data-resetleg="${id}">↺ ${u('reset')}</button></div>
   <div class="muted small" style="margin:4px 0 8px">${esc(T(leg.lead))}</div>
   <div class="row" style="margin-bottom:10px">${ckBar(st)}<b class="small">${st.done}/${st.total}</b></div>
   ${ckProfile()}
   <div class="chips">${leg.groups.map(x=>`<button class="chip ${x.id===g?'on':''}" data-lg="${id}:${x.id}">${T(x.t)} <span style="opacity:.7">${gst(x.id)}</span></button>`).join('')}</div>
   <div class="card" style="padding:4px 6px">${rows || `<div class="empty">—</div>`}</div>
   ${ckAdd()}`;
}

/* ---------- Semakan akhir ---------- */
function ckFinal(r){
  const legs=tripLegs(); const id = LEGS.some(l=>l.id===r.b) ? r.b : (S.ck.fl||legs[0]); S.ck.fl=id;
  const bag=S.ck.fb||'K', F=S.fin[id]||{};
  const all=[...packItems(), ...packCustom()].filter(x=>!ckNaX(x,''));
  const keyOf=(x,b)=>x.id+'@'+b, bagsOf=x=>x.bags||'B';
  const cnt=b=>{ const a=all.filter(x=>bagsOf(x).includes(b)); return {done:a.filter(x=>F[keyOf(x,b)]).length,total:a.length}; };
  const cur=all.filter(x=>bagsOf(x).includes(bag)), st=cnt(bag);
  const legChips=[...new Set([...legs, id])].map(lid=>{ const l=LEG(lid); return `<button class="chip ${lid===id?'on':''}" data-go="check/final/${lid}">${l.code} ${T(l.t)}</button>`; }).join('');
  return `<div class="h1">🔎 ${T(L('Semakan akhir beg','Final bag check'))}</div>
   <div class="ckhead"><b class="small">${T(L('MOD SEMAKAN AKHIR','FINAL CHECK MODE'))}</b><div style="font-weight:800;font-size:17px;margin:2px 0">${T(L('Pegang setiap barang, kemudian tick','Hold each item, then tick it'))}</div>
    <div class="small">${T(L('Tick di sini berasingan. Tick dalam senarai Barang tidak terusik.','These ticks are separate. Your Packing ticks stay as they are.'))}</div></div>
   <div class="small muted" style="margin:12px 0 6px">${T(L('Untuk perjalanan','For journey'))}</div>
   <div class="chips">${legChips}</div>
   <div class="chips">${BAGS.map(b=>{ const c=cnt(b.id); return `<button class="chip ${b.id===bag?'on':''}" data-fb="${b.id}">${b.icon} ${T(b.t)} <span style="opacity:.7">${c.done}/${c.total}</span></button>`; }).join('')}</div>
   <div class="row" style="margin:2px 0 10px">${ckBar(st)}<b class="small">${st.done}/${st.total}</b><button class="mini" data-resetfin="${id}">↺ ${u('reset')}</button></div>
   <div class="card" style="padding:4px 6px">${cur.map(x=>{ const k=keyOf(x,bag), on=!!F[k], q=x.q?ckQty(x.q):'';
     return `<div class="ci ckfin ${on?'on':''}" data-fin="${id}|${k}"><div class="box">${on?'✓':''}</div><div class="txt" style="flex:1">${esc(T(x.t))}${whoTag(x.who)}</div>${q?`<b class="ckqty">${esc(q)}</b>`:''}</div>`; }).join('') || `<div class="empty">—</div>`}</div>
   <div class="grid2" style="margin-top:12px"><button class="btn ghost" data-go="check/pack">‹ ${T(L('Barang','Packing'))}</button><button class="btn" data-go="check/leg/${id}">${T(L('Selesai','Done'))} ✓</button></div>`;
}

/* ---------- paparan utama Senarai ---------- */
VIEWS.check = (r) => {
  let tab = ['prep','pack','leg','final'].includes(r.a) ? r.a : (S.ck.tab||'prep');
  if(tab!=='final') S.ck.tab=tab;
  after(()=>{ $$('[data-prof]').forEach(b=>b.onclick=()=>{ const k=b.dataset.prof; S.profile[k]=!S.profile[k]; save(); render(); }); });
  if(tab==='final') return ckFinal(r);
  const body = tab==='pack' ? ckPack() : tab==='leg' ? ckLeg(r) : ckPrep(r);
  return `<div class="h1">✅ ${u('check')}</div>${ckTabs(tab)}${body}`;
};

/* ---------- kawalan (klik & tarikh) ---------- */
document.addEventListener('click', e=>{
  const t=e.target.closest('[data-pv],[data-pc],[data-pb],[data-fb],[data-days],[data-dobi],[data-order],[data-lg],[data-alllegs],[data-resetleg],[data-resetfin],[data-fin]');
  if(!t) return; e.preventDefault();
  const d=t.dataset;
  if(d.pv) S.ck.pv=d.pv;
  else if(d.pc) S.ck.pc=d.pc;
  else if(d.pb) S.ck.pb=d.pb;
  else if(d.fb) S.ck.fb=d.fb;
  else if(d.days) S.trip.days = d.days==='auto' ? null : Math.min(60, Math.max(1, tripDays()+(+d.days)));
  else if(d.dobi) S.trip.dobi = d.dobi==='1';
  else if(d.order) S.trip.order=d.order;
  else if(d.lg){ const [l,g]=d.lg.split(':'); S.ck['lg'+l]=g; }
  else if(d.alllegs) S.ck.allLegs=!S.ck.allLegs;
  else if(d.resetleg){ if(!confirm(S.lang==='bm'?'Kosongkan semua tick untuk perjalanan ini?':'Clear all ticks for this journey?')) return;
    [...legItems(d.resetleg), ...legCustom(d.resetleg)].forEach(x=>delete S.check[x.id]); }
  else if(d.resetfin){ delete S.fin[d.resetfin]; }
  else if(d.fin){ const [l,k]=d.fin.split('|'); S.fin[l]=S.fin[l]||{}; S.fin[l][k]=!S.fin[l][k]; vib(15); }
  save(); render();
});
document.addEventListener('change', e=>{
  const t=e.target.closest('[data-date]'); if(!t) return;
  const id=t.dataset.date; if(id==='A') S.depart=t.value; else S.trip.dates[id]=t.value;
  S.trip.days=null; // tarikh baru: tempoh trip dikira semula dari tarikh
  save(); render();
});

/* ---------- kad di Utama (Pilihan 3) ---------- */
function chkHomeCards(){
  const n=nextLeg(), s=allStats();
  let gold='';
  if(n){ const l=LEG(n.id), st=legStat(n.id);
    gold=`<div class="ckgo pop"><div class="small" style="font-weight:800;letter-spacing:.4px">${l.code} · ${T(L('HARI BERTOLAK','TRAVEL DAY'))}</div>
     <div class="ckgo-t">${T(l.long)} ${whenTxt(n.d)}</div>
     <div class="small">${T(L('Checklist','Checklist'))} ${st.done}/${st.total} ${T(L('siap','done'))}</div>
     <div class="grid2" style="margin-top:12px"><button class="btn ckgo-b" data-go="check/leg/${n.id}">${T(L('Buka checklist','Open checklist'))}</button><button class="btn ghost ckgo-g" data-go="check/final/${n.id}">${T(L('Semakan akhir beg','Final bag check'))}</button></div></div>`; }
  const rowH=(k,l,st)=>`<div class="ckmrow" data-go="check/${k}"><span>${T(l)}</span>${ckBar(st)}<b class="small">${st.done}/${st.total}</b></div>`;
  return `${gold}<div class="card hcl ckhome"><div class="row" data-go="check"><b>✅ ${u('check')}</b><div class="spacer"></div><span class="chev">›</span></div>
   ${rowH('prep',L('Persiapan','Preparation'),s.p)}${rowH('pack',L('Barang','Packing'),s.b)}${rowH('leg',L('Hari bertolak','Travel days'),s.l)}
   ${!legDate('A')?`<div class="small muted" style="margin-top:8px">${T(L('Isi jadual perjalanan dalam Hari bertolak untuk kad pintasan & kiraan barang.','Add your travel schedule in Travel days for shortcut cards & packing quantities.'))}</div>`:''}</div>`;
}

/* ---------- Tetapan: pautan jadual perjalanan ---------- */
(function(){
  const _s=VIEWS.settings;
  VIEWS.settings=(r)=>{ const h=_s(r); const box=`<div class="h2">🗓️ ${T(L('Jadual perjalanan','Travel schedule'))}</div>
    <div class="card hcl" data-go="check/leg"><div class="row"><b>${T((TRIP_ORDERS[S.trip.order]||TRIP_ORDERS.mk).t)}</b><div class="spacer"></div><span class="small muted">${legDate('A')||'—'}</span><span class="chev">›</span></div>
    <div class="small muted" style="margin-top:4px">${T(L('Tarikh setiap perjalanan, susunan pakej & tempoh trip.','Dates for each journey, package order & trip length.'))}</div></div>`;
    const i=h.indexOf('<div class="footer">'); return i>0 ? h.slice(0,i)+box+h.slice(i) : h+box; };
})();
