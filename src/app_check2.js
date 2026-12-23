/* ============ SENARAI 2 — satu skrin, ringkas ============
   Atas: kad "Seterusnya" (satu tugasan paling penting sekarang).
   "Untuk": Semua · nama keluarga (ganti Mod A/B & chip Lelaki/Wanita/Anak — diambil dari Tetapan › Keluarga).
   Akordion ikut turutan masa: Sebelum bertolak → Kemas beg → perjalanan dalam jadual (yang terdekat dibingkai).
   Dalam bahagian: hanya yang perlu dibuat sekarang; "Tertinggal" & "Siap" dilipat. Tekan lama item → siapa buat.
   Item & tick sedia ada (S.check, S.custom, S.ckWho) tidak berubah. */

const PH_ORDER = PREP_GROUPS.map(g=>g.id);   // m3, m1, w4, w1
function ck2(){ S.ck2 = Object.assign({open:'', bag:'K', fold:{}, skip:{}}, S.ck2||{}); if(!S.ck2.fold) S.ck2.fold={}; if(!S.ck2.skip) S.ck2.skip={}; return S.ck2; }
/* profil item (lelaki/wanita/anak) terus dari keluarga; warga emas kekal pilihan sendiri */
function ck2Profile(){ const F=S.family, ad=F.filter(f=>!f.kid); const p={m:ad.some(f=>f.g==='m'), f:ad.some(f=>f.g==='f'), k:F.some(f=>f.kid), o:!!(S.profile&&S.profile.o)};
  if(!S.profile || ['m','f','k'].some(k=>S.profile[k]!==p[k])){ S.profile=Object.assign({}, S.profile||{}, p); } }
const ck2For = () => (typeof restricted==='function' && restricted()) ? String(S.me) : S.ckFor==='all' ? '' : (S.ckFor==null ? (S.meSet && S.family[S.me] ? String(S.me) : '') : (S.family[+S.ckFor] ? String(S.ckFor) : ''));
function ck2Rel(x, i){ const f=S.family[+i]; if(!f) return false; const w=x.who||'a';
  return w==='a' || (w==='m' && f.g==='m' && !f.kid) || (w==='f' && f.g==='f' && !f.kid) || (w==='k' && !!f.kid) || (w==='o' && !!S.profile.o); }
/* nampak dalam penapis semasa? */
function ck2Show(x){ const who=ck2For(), asg=S.ckWho[x.id];
  if(who==='') return true;
  if(asg!=null) return String(asg)===who;
  return ck2Rel(x, who); }
const ck2Done = x => !!S.check[x.id];

/* ---------- masa ---------- */
function ck2Depart(){ return legDate('A') || S.depart || (TRIP && TRIP.start) || ''; }
function ck2Phase(){ const dd=dayDiff(ck2Depart()); if(dd==null) return 'w1'; if(dd<0) return 'after'; return dd>60?'m3':dd>27?'m1':dd>7?'w4':'w1'; }

/* ---------- item setiap bahagian (sudah ditapis) ---------- */
function ck2Prep(){ return [...prepItems(), ...prepCustom()].filter(ck2Show); }
function ck2Pack(bag){ return [...packItems(), ...packCustom()].filter(x=>(!bag || (x.bags||'B').includes(bag)) && ck2Show(x)); }
function ck2Leg(id){ return [...legItems(id), ...legCustom(id)].filter(ck2Show); }
/* N/A: 1 = satu keluarga; {p:[i…]} = untuk orang tertentu sahaja */
function ck2RelOf(x){ const asg=S.ckWho[x.id]; return asg!=null ? [asg] : S.family.map((f,i)=>i).filter(i=>ck2Rel(x,i)); }
function ckNaFor(x, who){ const v=S.ckNa && S.ckNa[x.id]; if(!v) return false; if(v===1 || v===true) return true; const p=(v.p||[]).map(Number);
  if(who!=='' && who!=null) return p.includes(+who);
  const rel=ck2RelOf(x); return rel.length>0 && rel.every(i=>p.includes(i)); }
function ck2SetNa(id, on){ S.ckNa=S.ckNa||{}; const who=ck2For(), cur=S.ckNa[id];
  if(who===''){ if(on) S.ckNa[id]=1; else delete S.ckNa[id]; return; }
  const i=+who; let p = cur===1||cur===true ? ck2RelOf({id, who:(ck2FindItem(id)||{}).who}) : ((cur&&cur.p)||[]).map(Number);
  p = on ? [...new Set([...p, i])] : p.filter(k=>k!==i);
  if(p.length) S.ckNa[id]={p}; else delete S.ckNa[id]; }
function ck2FindItem(id){ return [...PREP, ...PACK, ...LEGS.flatMap(l=>l.groups.flatMap(g=>g.items)), ...(S.custom||[])].find(y=>y && y.id===id); }
function ck2Stat(a0){ const a=a0.filter(x=>!ckNaFor(x, ck2For())); return {done:a.filter(ck2Done).length, total:a.length}; }
function ck2Sections(){ return [{k:'prep'}, {k:'pack'}, ...tripLegs().map(id=>({k:'leg:'+id, id}))]; }
function ck2NextLegId(){ let best=null; tripLegs().forEach(id=>{ const d=dayDiff(legDate(id)); if(d!=null && d>=0 && (!best || d<best.d)) best={id,d}; }); return best; }
function ck2AutoOpen(){ const n=ck2NextLegId(); if(n && n.d<=3) return 'leg:'+n.id;
  const ph=ck2Phase(); if(ph!=='after'){ const now=ck2Prep().filter(x=>!ck2Done(x) && x.g===ph); if(now.length) return 'prep'; return 'pack'; }
  return n ? 'leg:'+n.id : 'prep'; }

/* ---------- "Seterusnya" ---------- */
function ck2NextTask(){ const sk=ck2().skip, ok=x=>!ck2Done(x) && !sk[x.id] && !ckNaFor(x, ck2For()), ph=ck2Phase(), n=ck2NextLegId();
  const pick=(arr, sec, sub)=>{ const x=arr.find(ok); return x ? {x, sec, sub} : null; };
  const legPick = id => { const l=LEG(id); for(const g of l.groups){ const r=pick([...g.items.filter(x=>x!==FINAL && ckVis(x.who)), ...legCustom(id,g.id)].filter(ck2Show), T(l.t), T(g.t)); if(r) return r; } return null; };
  if(n && n.d<=3){ const r=legPick(n.id); if(r) return r; }
  if(ph!=='after'){ const pi=PH_ORDER.indexOf(ph), pr=ck2Prep();
    const r=pick(pr.filter(x=>x.g===ph), T(L('Sebelum bertolak','Before you go')), '') || pick(pr.filter(x=>PH_ORDER.indexOf(x.g)<pi), T(L('Tertinggal','Overdue')), '');
    if(r) return r;
    for(const b of BAGS){ const r2=pick(ck2Pack(b.id), T(L('Kemas beg','Packing')), T(b.t)); if(r2) return r2; } }
  if(n){ const r=legPick(n.id); if(r) return r; }
  return null; }
function ck2Hero(){ const n=ck2NextTask(), dd=dayDiff(ck2Depart());
  const when = dd!=null && dd>0 ? T(L(`${dd} hari lagi`,`${dd} days to go`)) : dd===0 ? T(L('hari ini','today')) : '';
  if(!n) return `<div class="ck2hero done"><div class="ck2k">${T(L('SETERUSNYA','UP NEXT'))}</div><div class="ck2t">${T(L('Semua yang perlu sekarang sudah siap','Everything needed right now is done'))} ✓</div>${Object.keys(ck2().skip).length?`<button class="ck2hb ghost" data-ck2unskip="1">${T(L('Tunjuk semula yang dilangkau','Show skipped again'))}</button>`:''}</div>`;
  const asg=S.ckWho[n.x.id];
  return `<div class="ck2hero"><div class="ck2k">${T(L('SETERUSNYA','UP NEXT'))} · ${esc(n.sec)}${n.sub?` · ${esc(n.sub)}`:''}</div>
    <div class="ck2t">${esc(T(n.x.t))}${n.x.q?` <span class="ck2q">${esc(ckQty(n.x.q))}</span>`:''}</div>
    ${n.x.tip?`<div class="ck2tip">💡 ${esc(T(n.x.tip))}</div>`:''}
    <div class="ck2hrow"><button class="ck2hb" data-ck2done="${n.x.id}">✓ ${T(L('Siap','Done'))}</button><button class="ck2hb ghost" data-ck2skip="${n.x.id}">${T(L('Langkau','Skip'))}</button>
      <span class="ck2hw">${asg!=null?esc(famName(asg)):when}</span></div></div>`; }

/* ---------- baris ---------- */
function ck2Row(x, right){ const asg=S.ckWho[x.id]; const badge = asg!=null ? `<button class="ck2who" data-ck2asg="${x.id}">${esc(famName(asg))}</button>` : '';
  return ckRow(x, badge, right||'').replace('class="ci ', 'class="ci ck2ci ').replace('class="ci"', 'class="ci ck2ci"'); }
function ck2PackRow(x){ const q=x.q?ckQty(x.q):''; return ck2Row(x, q?`<b class="ckqty">${esc(q)}</b>`:''); }
function ck2NaRow(x){ return `<div class="ci ck2na"><div class="txt" style="flex:1">${esc(T(x.t))}</div><button class="mini" data-ck2una="${x.id}">${ic('refresh',13)} ${T(L('Guna semula','Use again'))}</button></div>`; }
const ck2NaFold = (key, arr) => ck2Fold(key, `⊘ ${T(L('Tak perlu (N/A)','Not needed (N/A)'))}`, arr.filter(x=>ckNaFor(x, ck2For())), ck2NaRow, 'na');
function ck2Fold(key, label, arr, rowFn, cls){ if(!arr.length) return ''; const open=!!ck2().fold[key];
  return `<button class="ck2fold ${cls||''}" data-ck2fold="${key}" aria-expanded="${open}"><span>${label} · ${arr.length}</span>${ic(open?'down':'chev',14)}</button>${open?arr.map(rowFn).join(''):''}`; }
function ck2Add(spec, ph){ return `<div class="ck2add"><input type="text" data-ck2in='${esc(JSON.stringify(spec))}' placeholder="${esc(ph||T(L('Tambah item sendiri…','Add your own item…')))}"><button class="mini" data-ck2addbtn="1" aria-label="${T(L('Tambah','Add'))}">${ic('plus',16)}</button></div>`; }
const ck2Ring = (st) => { const p=st.total?Math.round(st.done/st.total*100):0; return `<span class="ck2ring" style="--p:${p}%"><i>${st.done}/${st.total}</i></span>`; };

/* ---------- isi bahagian ---------- */
function ck2PrepBody(){ const ph=ck2Phase(), pi=PH_ORDER.indexOf(ph), all0=ck2Prep(), all=all0.filter(x=>!ckNaFor(x, ck2For())), undone=all.filter(x=>!ck2Done(x));
  const now = ph==='after' ? [] : undone.filter(x=>x.g===ph), late = undone.filter(x=>ph==='after' || PH_ORDER.indexOf(x.g)<pi), later = ph==='after'?[]:undone.filter(x=>PH_ORDER.indexOf(x.g)>pi), done=all.filter(ck2Done);
  return `${now.length?`<div class="ck2sub">${T(L('Perlu buat sekarang','To do now'))}</div>${now.map(x=>ck2Row(x)).join('')}`:`<div class="ck2empty">${T(L('Tiada tugasan untuk masa ini','Nothing due right now'))} ✓</div>`}
    ${ck2Fold('late', `⚠ ${T(L('Tertinggal dari fasa lepas','Left from earlier stages'))}`, late, x=>ck2Row(x), 'warn')}
    ${ck2Fold('later', T(L('Akan datang','Coming up')), later, x=>ck2Row(x))}
    ${ck2Fold('pdone', `✓ ${T(L('Siap','Done'))}`, done, x=>ck2Row(x))}
    ${ck2NaFold('pna', all0)}
    ${ck2Add({list:'prep', g: ph==='after'?'w1':ph})}`; }
function ck2PackBody(){ const c=ck2(), D=tripDays(), dobi=S.trip.dobi!==false;
  const bags=BAGS.map(b=>{ const a=ck2Pack(b.id), st=ck2Stat(a), open=c.bag===b.id;
    let inner='';
    if(open){ const live=a.filter(x=>!ckNaFor(x, ck2For())), undone=live.filter(x=>!ck2Done(x)), done=live.filter(ck2Done);
      inner = PACK_CATS.map(cat=>{ const it=undone.filter(x=>x.cat===cat.id); return it.length?`<div class="ck2sub">${cat.icon} ${esc(T(cat.t))}</div>${it.map(ck2PackRow).join('')}`:''; }).join('')
        + (undone.filter(x=>!PACK_CATS.some(cat=>cat.id===x.cat)).map(ck2PackRow).join(''))
        + (undone.length?'':`<div class="ck2empty">${T(L('Beg ini sudah lengkap','This bag is complete'))} ✓</div>`)
        + ck2Fold('bd'+b.id, `✓ ${T(L(`Siap dalam ${T(b.t)}`,`Done in ${T(b.t)}`))}`, done, ck2PackRow)
        + ck2NaFold('bn'+b.id, a)
        + ck2Add({list:'pack', cat:'guna', bags:b.id, q:'-'}, T(L(`Tambah barang ke ${T(b.t)}…`,`Add an item to ${T(b.t)}…`))); }
    return `<div class="ck2bag ${open?'open':''}"><button class="ck2bagh" data-ck2bag="${b.id}" aria-expanded="${open}"><span class="ck2bi">${b.icon}</span><b>${esc(T(b.t))}</b>${ckBar(st)}<span class="small">${st.done}/${st.total}</span>${ic(open?'down':'chev',14)}</button>${inner}</div>`; }).join('');
  return `<button class="ck2line" data-ck2trip="1">${D} ${T(L('hari','days'))} · ${T(L('Dobi','Laundry'))}: ${dobi?T(L('Ya','Yes')):T(L('Tidak','No'))} · <u>${T(L('ubah','change'))}</u></button>
    ${bags}<button class="ck2final" data-go="check/final/${S.ck.fl||ck2NextLegId()?.id||'A'}">🔎 ${T(L('Semakan akhir beg','Final bag check'))} ›</button>`; }
function ck2LegBody(id){ const l=LEG(id), all0=ck2Leg(id), all=all0.filter(x=>!ckNaFor(x, ck2For())), done=all.filter(ck2Done);
  const groups=l.groups.map(g=>{ const it=[...g.items.filter(x=>x===FINAL || (ckVis(x.who) && ck2Show(x))), ...legCustom(id,g.id).filter(ck2Show)].filter(x=>x===FINAL || (!ck2Done(x) && !ckNaFor(x, ck2For())));
    if(!it.length || it.every(x=>x===FINAL)) return it.some(x=>x===FINAL)?`<div class="ck2sub">${esc(T(g.t))}</div>${ck2FinalRow(id)}`:'';
    return `<div class="ck2sub">${esc(T(g.t))}</div>${it.map(x=>x===FINAL?ck2FinalRow(id):ck2Row(x)).join('')}`; }).join('');
  return `<div class="ck2lead small muted">${esc(T(l.lead))}</div>${groups || `<div class="ck2empty">${T(L('Semua siap untuk perjalanan ini','All done for this journey'))} ✓</div>`}
    ${ck2Fold('ld'+id, `✓ ${T(L('Siap','Done'))}`, done, x=>ck2Row(x))}
    ${ck2NaFold('ln'+id, all0)}
    ${ck2Add({list:'leg', leg:id, g:l.groups[0].id})}
    <div class="ck2legact"><button class="mini" data-ck2sched="1">${ic('cal',13)} ${T(L('Tarikh & susunan pakej','Dates & package order'))}</button><button class="mini" data-resetleg="${id}">↺ ${u('reset')}</button></div>`; }
function ck2FinalRow(id){ return `<div class="ci ckfinal" data-go="check/final/${id}"><div class="box">›</div><div class="txt" style="flex:1"><b>${T(L('Semakan akhir beg','Final bag check'))}</b><span class="tip">${T(L('Pegang setiap barang, kemudian tick','Hold each item, then tick it'))}</span></div></div>`; }

/* ---------- skrin ---------- */
VIEWS.check = (r) => {
  if(r.a==='final') return ckFinal(r);
  ck2Profile(); const c=ck2();
  if(r.a==='prep' || r.a==='pack') c.open=r.a; else if(r.a==='leg') c.open='leg:'+(LEGS.some(l=>l.id===r.b)?r.b:(ck2NextLegId()||{id:tripLegs()[0]}).id);
  const openK = (!c.open || (c.open!=='__none' && !ck2Sections().some(s=>s.k===c.open))) ? ck2AutoOpen() : c.open;   // auto tidak disimpan
  const who=ck2For(), nl=ck2NextLegId();
  const secs=ck2Sections().map(s=>{ let title, sub, st, body='';
    const open=openK===s.k;
    if(s.k==='prep'){ const a=ck2Prep(); st=ck2Stat(a); title=T(L('Sebelum bertolak','Before you go')); const left=st.total-st.done; sub=left?T(L(`${left} lagi`,`${left} left`)):T(L('Siap','Done')); if(open) body=ck2PrepBody(); }
    else if(s.k==='pack'){ const a=ck2Pack(); st=ck2Stat(a); title=T(L('Kemas beg','Packing')); sub=BAGS.slice(0,3).map(b=>{ const x=ck2Stat(ck2Pack(b.id)); return `${T(b.t)} ${x.done}/${x.total}`; }).join(' · '); if(open) body=ck2PackBody(); }
    else { const l=LEG(s.id), a=ck2Leg(s.id), d=legDate(s.id), dd=dayDiff(d); st=ck2Stat(a); title=T(l.t);
      sub = d ? `${fmtD(d,false)}${dd!=null&&dd>=0?` · ${whenTxt(dd)}`:''}` : T(L('Tarikh belum diisi','No date yet')); if(open) body=ck2LegBody(s.id); }
    const isNext = s.id && nl && nl.id===s.id;
    return `<section class="ck2sec ${open?'open':''} ${isNext?'next':''}"><button class="ck2h" data-ck2open="${s.k}" aria-expanded="${open}">${ck2Ring(st)}<span class="ck2ht"><b>${esc(title)}</b><span class="small ${isNext?'ck2soon':'muted'}">${sub}</span></span>${ic(open?'down':'chev',16)}</button>${open?`<div class="ck2body">${body}</div>`:''}</section>`; }).join('');
  return `<div class="ck2">${ck2Hero()}
    ${typeof restricted==='function' && restricted() ? '' : `<div class="ck2for"><span class="small muted">${T(L('Untuk','For'))}</span><button class="chip ${who===''?'on':''}" data-ck2for="">${T(L('Semua','All'))}</button>${S.family.map((f,i)=>`<button class="chip ${who===String(i)?'on':''}" data-ck2for="${i}">${esc(famName(i))}</button>`).join('')}</div>`}
    ${secs}
    <div class="ck2foot small muted">${T(L('Tekan lama item untuk pilih siapa buat, atau tanda N/A (tak perlu).','Long-press an item to choose who does it, or mark it N/A (not needed).'))} <button class="mini" data-ck2elder="1">${S.profile.o?'☑':'☐'} ${T(L('Ada warga emas','Travelling with elderly'))}</button></div></div>`;
};

/* ---------- siapa buat (tekan lama) ---------- */
function ck2AsgSheet(id){ const x=[...PREP, ...PACK, ...LEGS.flatMap(l=>l.groups.flatMap(g=>g.items)), ...S.custom].find(y=>y && y.id===id); const cur=S.ckWho[id];
  openSheet(`<div class="h2" style="margin-top:0">${T(L('Siapa buat?','Who does it?'))}</div><p class="small">${x?esc(T(x.t)):''}</p>
   <div class="chips">${S.family.map((f,i)=>`<button class="chip ${cur===i?'on':''}" data-ck2set="${id}|${i}">${esc(famNameRel(i))}</button>`).join('')}<button class="chip ${cur==null?'on':''}" data-ck2set="${id}|">${T(L('Semua / tiada','Everyone / none'))}</button></div>
   <div class="ck2nabox"><button class="btn ghost block" data-ck2na="${id}">⊘ ${ck2For()===''?T(L('Tak perlu untuk keluarga (N/A)','Not needed for the family (N/A)')):esc(T(L(`Tak perlu untuk ${famName(+ck2For())} (N/A)`,`Not needed for ${famName(+ck2For())} (N/A)`)))}</button><div class="small muted">${ck2For()==='' ? T(L('Untuk semua orang. Jika hanya untuk seorang, pilih nama dalam "Untuk" dahulu. Boleh "Guna semula" bila-bila.','For everyone. If it is for one person only, pick a name in "For" first. Tap "Use again" any time.')) : T(L('Hanya untuk orang ini — senarai ahli lain tidak berubah. Boleh "Guna semula" bila-bila.','Only for this person — the others\' lists stay the same. Tap "Use again" any time.'))}</div></div>`); }
let CK2_LP=null, CK2_LPFIRED=false;
document.addEventListener('pointerdown', e=>{ if(!e.target.closest) return; const row=e.target.closest('.ck2ci[data-chk]'); if(!row || e.target.closest('button,input,a')) return; CK2_LPFIRED=false; const id=row.dataset.chk;
  clearTimeout(CK2_LP); CK2_LP=setTimeout(()=>{ CK2_LPFIRED=true; vib(20); ck2AsgSheet(id); }, 550); }, {passive:true});
['pointerup','pointercancel','pointerleave'].forEach(ev=>document.addEventListener(ev, ()=>clearTimeout(CK2_LP), {passive:true}));
document.addEventListener('touchmove', ()=>clearTimeout(CK2_LP), {passive:true});
document.addEventListener('contextmenu', e=>{ if(e.target.closest && e.target.closest('.ck2ci')) e.preventDefault(); });
document.addEventListener('click', e=>{ if(CK2_LPFIRED && e.target.closest && e.target.closest('.ck2ci')){ e.preventDefault(); e.stopImmediatePropagation(); CK2_LPFIRED=false; } }, true);

/* ---------- kawalan ---------- */
document.addEventListener('click', e=>{ if(!e.target.closest) return; const q=s=>e.target.closest(s);
  const o=q('[data-ck2open]'); if(o){ const c=ck2(), k=o.dataset.ck2open; const cur=(!c.open || (c.open!=='__none' && !ck2Sections().some(s=>s.k===c.open))) ? ck2AutoOpen() : c.open; c.open = cur===k ? '__none' : k; save(); render(); return; }
  const f=q('[data-ck2for]'); if(f){ S.ckFor = f.dataset.ck2for==='' ? 'all' : +f.dataset.ck2for; save(); render(); return; }
  const fo=q('[data-ck2fold]'); if(fo){ const c=ck2(), k=fo.dataset.ck2fold; c.fold[k]=!c.fold[k]; if(!c.fold[k]) delete c.fold[k]; save(); render(); return; }
  const b=q('[data-ck2bag]'); if(b){ const c=ck2(); c.bag = c.bag===b.dataset.ck2bag ? '' : b.dataset.ck2bag; save(); render(); return; }
  const d=q('[data-ck2done]'); if(d){ S.check[d.dataset.ck2done]=true; vib(15); save(); render(); return; }
  const sk=q('[data-ck2skip]'); if(sk){ ck2().skip[sk.dataset.ck2skip]=1; save(); render(); return; }
  if(q('[data-ck2unskip]')){ ck2().skip={}; save(); render(); return; }
  const a=q('[data-ck2asg]'); if(a){ e.stopPropagation(); ck2AsgSheet(a.dataset.ck2asg); return; }
  const na=q('[data-ck2na]'); if(na){ ck2SetNa(na.dataset.ck2na, true); save(); closeSheet(); toast(T(L('Ditanda N/A — lihat "Tak perlu" di bawah','Marked N/A — see "Not needed" below'))); render(); return; }
  const una=q('[data-ck2una]'); if(una){ ck2SetNa(una.dataset.ck2una, false); save(); render(); return; }
  const st=q('[data-ck2set]'); if(st){ const [id,w]=st.dataset.ck2set.split('|'); if(w==='') delete S.ckWho[id]; else S.ckWho[id]=+w; save(); closeSheet(); render(); return; }
  if(q('[data-ck2trip]')){ openSheet(`<div class="h2" style="margin-top:0">${T(L('Tempoh trip & dobi','Trip length & laundry'))}</div>${ckTripCard()}`); return; }
  if(q('[data-ck2sched]')){ openSheet(ckSchedule()); return; }
  if(q('[data-ck2elder]')){ S.profile.o=!S.profile.o; save(); render(); return; }
  const ab=q('[data-ck2addbtn]'); if(ab){ ck2AddGo(ab.parentElement.querySelector('[data-ck2in]')); return; }
}, true);
function ck2AddGo(inp){ if(!inp) return; const v=inp.value.trim(); if(!v) return; let spec={}; try{ spec=JSON.parse(inp.dataset.ck2in); }catch(e){}
  const it=Object.assign({id:'u'+Date.now(), t:{bm:v,en:v}, mine:true}, spec); S.custom.push(it); const w=ck2For(); if(w!=='') S.ckWho[it.id]=+w; save(); render(); }
document.addEventListener('keydown', e=>{ if(e.key==='Enter' && e.target.matches && e.target.matches('[data-ck2in]')) ck2AddGo(e.target); });
/* lembaran tempoh/jadual: kemas kini paparan selepas ubah */
document.addEventListener('click', e=>{ if(e.target.closest && e.target.closest('#modal [data-days],#modal [data-dobi],#modal [data-order]')) setTimeout(()=>{ const m=$('#modal.on'); if(m && route().v==='check'){ const sch=e.target.closest('[data-order]'); openSheet(sch?ckSchedule():`<div class="h2" style="margin-top:0">${T(L('Tempoh trip & dobi','Trip length & laundry'))}</div>${ckTripCard()}`); } }, 0); });
