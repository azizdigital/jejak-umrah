/* ============ Simpanan dokumen: paparan tersusun ============
   • Susun: ikut orang (Ayah → Ibu → Anak → Bersama) atau ikut jenis (semua pasport sekali…) — butang tukar.
   • Gaya: A kad dompet · B senarai ringkas · C grid gambar — pilih sendiri.
   • Kepala setiap orang: gambar wajah, nama penuh, bilangan, senarai semak dokumen umrah, PDF orang itu, lipat/kembang.
   • Butang 'Tunjuk semua pasport' (mod pegawai, leret antara ahli keluarga).
   Paparan sahaja — tiada data dokumen diubah. Pilihan paparan disimpan untuk peranti ini (tidak disync). */

const VT_ORDER = ['passport','visa','ic','ticket','insure','vaccine','birth','adopt','marriage','other'];
const VT_COL = {passport:'#7a1f2b', visa:'#2f6b45', ic:'#2c5d8a', ticket:'#b0651a', insure:'#1f7a7a', vaccine:'#6a4c93', birth:'#8a6d3b', adopt:'#8a3b6d', marriage:'#a0522d', other:'#5f6b73'};
const VT_IC = {passport:'globe', visa:'stamp', ic:'qr', ticket:'plane', insure:'heart', vaccine:'check', birth:'star', adopt:'hands', marriage:'users', other:'book'};
const vtRank = t => { const i=VT_ORDER.indexOf(t); return i<0?99:i; };
const vtWhoRank = w => w===VT_SHARED ? 99 : +w;
function vtUi(){ S.vtUi = Object.assign({sort:'who', style:'wallet', fold:{}}, S.vtUi||{}); if(!S.vtUi.fold) S.vtUi.fold={}; return S.vtUi; }
const vtVal = (d,k) => ((d.data||[]).find(f=>f.k===k)||{}).v || '';
const vtKeyNo = d => vtVal(d,'pp') || vtVal(d,'ic') || vtVal(d,'no') || vtVal(d,'policy') || vtVal(d,'ref') || '';
const vtTypeName = d => d.type==='other' && d.label ? d.label : T(vtType(d.type).t);
function vtPersonDocs(w){ return VT.idx.docs.filter(d=>String(d.who)===String(w)).sort((a,b)=>vtRank(a.type)-vtRank(b.type) || (a.at||0)-(b.at||0)); }
function vtPersonFace(w){ const ds=vtPersonDocs(w); const d=ds.find(x=>x.type==='passport' && x.face) || ds.find(x=>x.face); return d ? d.face : null; }
function vtPersonName(w){ if(w===VT_SHARED) return ''; const ds=vtPersonDocs(w); for(const t of ['passport','ic','birth','visa']){ const d=ds.find(x=>x.type===t && vtVal(x,'name')); if(d) return tcase(vtVal(d,'name')); } return ''; }
function vtPersonDob(w){ const ds=vtPersonDocs(w); for(const d of ds){ const v=vtVal(d,'dob'); if(v) return v; } return ''; }

/* ---------- senarai semak dokumen umrah ---------- */
function vtNeeds(w){ if(w===VT_SHARED) return []; const ds=vtPersonDocs(w), fam=vtPersonDocs(VT_SHARED), fm=S.family[+w]||{}, dob=vtPersonDob(w), age=dob&&typeof scAge==='function'?scAge(dob):null, kid = age!=null ? age<18 : !!fm.kid;
  const has = (t, shared) => ds.find(d=>d.type===t) || (shared && fam.find(d=>d.type===t));
  const it=[ {t:'passport'}, {t:'visa'}, ...(age==null || age>=1 ? [{t:'vaccine'}] : []), {t:'insure', shared:true}, {t:'ticket', shared:true}, ...(kid ? [{t:'birth'}, {t:'adopt', opt:true}] : []) ];
  return it.map(x=>{ const d=has(x.t, x.shared); const st=d && vtExpState(d.exp, d.type); return {t:x.t, opt:!!x.opt, d, c: d ? (st && st.c!=='ok' ? 'warn' : 'ok') : (x.opt ? 'opt' : 'miss'), why: st && st.c!=='ok' ? T(st.t) : ''}; })
; }
function vtNeedsHtml(w){ const n=vtNeeds(w); if(!n.length) return ''; const req=n.filter(x=>!x.opt), done=req.filter(x=>x.c==='ok').length;
  return `<div class="vtneed"><span class="small muted">${T(L('Dokumen umrah','Umrah documents'))} <b>${done}/${req.length}</b></span>
    ${n.map(x=>`<button class="vtchip ${x.c}" ${x.d?`data-vtdoc="${x.d.id}"`:`data-vtadd="${w}"`} title="${esc(x.why||'')}">${x.c==='ok'?ic('check',12):x.c==='warn'?ic('alert',12):ic('plus',12)} ${esc(T(vtType(x.t).t).replace(/ \(.*\)/,''))}${x.opt&&!x.d?` <i>${T(L('jika berkaitan','if relevant'))}</i>`:''}</button>`).join('')}</div>`; }

/* ---------- kad ---------- */
function vtStatusPill(d){ const st=vtExpState(d.exp,d.type); return st && st.c!=='ok' ? `<span class="vtst ${st.c}">${esc(T(st.t))}</span>` : ''; }
function vtCheckMark(d){ return VT.selMode ? `<span class="vtcheck">${VT.sel.has(d.id)?ic('check',16):''}</span>` : ''; }
function vtWallet(d, showWho){ const c=VT_COL[d.type]||VT_COL.other, nm=vtVal(d,'name')||vtVal(d,'husband'), no=vtKeyNo(d), img=d.face || (d.pages[0]&&d.pages[0].mime!=='application/pdf'?d.pages[0].id:'');
  return `<div class="vtcard vtw ${VT.sel.has(d.id)?'sel':''}" data-vtdoc="${d.id}" role="button" tabindex="0" style="--c:${c}" aria-label="${esc(vtDocTitle(d))}">
    <div class="vtwtop">${ic(VT_IC[d.type]||'book',14)}<b>${esc(vtTypeName(d))}</b>${showWho?`<span>${esc(d.who===VT_SHARED?vtWhoName(d.who):famNameRel(+d.who))}</span>`:''}</div>
    <div class="vtwbody"><div class="vtwimg ${d.face?'face':''}" data-vtthumb="${img}" data-mime="image/jpeg">${!img?`<span class="vtpdf">PDF</span>`:''}</div>
      <div class="vtwinfo">${nm?`<b>${esc(tcase(nm))}</b>`:`<b>${esc(showWho?vtWhoName(d.who):vtTypeName(d))}</b>`}${no?`<span class="vtno">${esc(no)}</span>`:''}
        <span class="small muted">${d.exp?`${T(L('Luput','Expires'))} ${fmtD(d.exp,false)}`:`${d.pages.length} ${T(L('halaman','page(s)'))}`}</span>${vtStatusPill(d)}</div></div>${vtCheckMark(d)}</div>`; }
function vtRow(d, showWho){ const c=VT_COL[d.type]||VT_COL.other, no=vtKeyNo(d), st=vtExpState(d.exp,d.type);
  return `<div class="vtcard vtr ${VT.sel.has(d.id)?'sel':''}" data-vtdoc="${d.id}" role="button" tabindex="0" style="--c:${c}" aria-label="${esc(vtDocTitle(d))}">
    <span class="vtric">${ic(VT_IC[d.type]||'book',16)}</span><div class="vtrt"><b>${esc(vtTypeName(d))}${showWho?` · ${esc(vtWhoName(d.who))}`:''}</b><span class="small">${no?`<span class="vtno">${esc(no)}</span>`:''}${d.exp?` <span class="muted">· ${fmtD(d.exp,false)}</span>`:''}</span></div>
    ${st&&st.c!=='ok'?`<span class="vtdot ${st.c}" title="${esc(T(st.t))}">${ic('alert',14)}</span>`:''}${VT.selMode?vtCheckMark(d):ic('chev',16)}</div>`; }
function vtGridCard(d, showWho){ const h=vtCard(d); return showWho ? h.replace('<div class="vtmeta"><b>', `<div class="vtmeta"><span class="small vtwho">${esc(vtWhoName(d.who))}</span><b>`) : h; }
function vtDocHtml(d, showWho){ const s=vtUi().style; return s==='list' ? vtRow(d, showWho) : s==='grid' ? vtGridCard(d, showWho) : vtWallet(d, showWho); }
const vtWrap = (html) => `<div class="${vtUi().style==='list'?'vtlist':vtUi().style==='grid'?'vtgrid':'vtwgrid'}">${html}</div>`;

/* ---------- bahagian ---------- */
function vtPersonHead(w, ds){ const ui=vtUi(), fold=!!ui.fold[w], face=w===VT_SHARED?null:vtPersonFace(w), full=vtPersonName(w);
  return `<div class="vtph">
    <button class="vtphmain" data-vtfold="${w}" aria-expanded="${!fold}">
      <span class="vtav ${face?'':'none'}" ${face?`data-vtthumb="${face}" data-mime="image/jpeg"`:''}>${face?'':ic(w===VT_SHARED?'users':'users',20)}</span>
      <span class="vtphn"><b>${esc(vtWhoName(w))}${w!==VT_SHARED&&famRel(+w)?` <span class="reltag">${esc(famRel(+w))}</span>`:''}</b>${full && full.toLowerCase()!==vtWhoName(w).toLowerCase()?`<span class="small muted">${esc(full)}</span>`:''}<span class="small muted">${ds.length} ${T(L('dokumen','document(s)'))}</span></span>
      <span class="vtfoldic ${fold?'':'open'}">${ic('down',18)}</span></button>
    <div class="vtphact">${ds.length?`<button class="mini" data-vtpdfwho="${w}" aria-label="PDF">${ic('dl',14)} PDF</button>`:''}<button class="mini" data-vtadd="${w}">${ic('plus',14)} ${T(L('Tambah','Add'))}</button></div></div>`; }
function vtListHtml(docs){ const ui=vtUi(); let out='';
  if(ui.sort==='type'){
    for(const t of VT_ORDER){ const ds=docs.filter(d=>(VT_ORDER.includes(d.type)?d.type:'other')===t).sort((a,b)=>vtWhoRank(String(a.who))-vtWhoRank(String(b.who))); if(!ds.length) continue;
      const fold=!!ui.fold['t:'+t];
      out+=`<div class="vtsect"><div class="vtth" style="--c:${VT_COL[t]}"><button class="vtphmain" data-vtfold="t:${t}" aria-expanded="${!fold}"><span class="vtric">${ic(VT_IC[t],16)}</span><span class="vtphn"><b>${esc(T(vtType(t).t))}</b><span class="small muted">${ds.length} ${T(L('dokumen','document(s)'))}</span></span><span class="vtfoldic ${fold?'':'open'}">${ic('down',18)}</span></button>
        <div class="vtphact">${ds.length>1?`<button class="mini" data-vtshowtype="${t}">${ic('ext',13)} ${T(L('Tunjuk semua','Show all'))}</button>`:''}<button class="mini" data-vtpdftype="${t}">${ic('dl',13)} PDF</button></div></div>
        <div class="vtbody" ${fold?'hidden':''}>${vtWrap(ds.map(d=>vtDocHtml(d,true)).join(''))}</div></div>`; }
    if(!docs.length) out=`<button class="vtempty" data-vtadd="0">${ic('plus',18)}<span>${T(L('Tambah IC, pasport, surat beranak…','Add IC, passport, birth certificate…'))}</span></button>`;
    return out; }
  for(const w of vtPersonDocsOrder()){ const ds=vtPersonDocs(w); if(!ds.length && w===VT_SHARED) continue; const fold=!!ui.fold[w];
    out+=`<div class="vtsect vtperson">${vtPersonHead(w, ds)}<div class="vtbody" ${fold?'hidden':''}>${vtNeedsHtml(w)}
      ${ds.length ? vtWrap(ds.map(d=>vtDocHtml(d,false)).join('')) : `<button class="vtempty" data-vtadd="${w}">${ic('plus',18)}<span>${T(L('Tambah IC, pasport, surat beranak…','Add IC, passport, birth certificate…'))}</span></button>`}</div></div>`; }
  return out; }
function vtPersonDocsOrder(){ return vtPeople(); }
function vtControlsHtml(docs){ const ui=vtUi(), pp=docs.filter(d=>d.type==='passport').length;
  return `<div class="vtctl"><div class="vtseg" role="group" aria-label="${T(L('Susunan','Order'))}"><button class="${ui.sort==='who'?'on':''}" data-vtsort="who">${ic('users',14)} ${T(L('Ikut orang','By person'))}</button><button class="${ui.sort==='type'?'on':''}" data-vtsort="type">${ic('book',14)} ${T(L('Ikut jenis','By type'))}</button></div>
    <div class="vtseg" role="group" aria-label="${T(L('Gaya','Style'))}"><button class="${ui.style==='wallet'?'on':''}" data-vtstyle="wallet" aria-label="${T(L('Kad dompet','Wallet cards'))}" title="${T(L('Kad dompet','Wallet cards'))}">A</button><button class="${ui.style==='list'?'on':''}" data-vtstyle="list" aria-label="${T(L('Senarai','List'))}" title="${T(L('Senarai','List'))}">B</button><button class="${ui.style==='grid'?'on':''}" data-vtstyle="grid" aria-label="${T(L('Grid gambar','Photo grid'))}" title="${T(L('Grid gambar','Photo grid'))}">C</button></div></div>
    ${pp?`<button class="btn ghost block vtshowpp" data-vtshowtype="passport">${ic('globe',16)} ${T(L(`Tunjuk semua pasport (${pp}) — untuk pegawai`,`Show all passports (${pp}) — for the officer`))}</button>`:''}`; }

/* ---------- tunjuk berturutan & PDF ---------- */
function vtShowList(ids){ if(!ids.length) return; VT.vlist=ids; VT.vk=0; vtView(ids[0], 0); }
async function vtPdfIds(ids, title){ if(!ids.length) return; const keep=new Set(VT.sel); VT.sel=new Set(ids);
  try{ const files=await vtMakePdf(); if(title && files[0] && files[0].type==='application/pdf') files[0]=new File([files[0]], `${title.replace(/[^\p{L}\p{N} _.-]+/gu,' ').trim()} ${new Date().toISOString().slice(0,10)}.pdf`, {type:'application/pdf'});
    VT.lastPdf=files; const r=await vtShareFiles(files, title||APP_NAME); if(r==='download') toast(T(L('PDF dimuat turun — buka untuk cetak','PDF downloaded — open it to print'))); }
  catch(err){ console.error(err); toast(T(L('PDF tidak dapat dibuat','Could not make the PDF'))); }
  finally{ VT.sel=keep; } }

document.addEventListener('click', async e=>{ if(route().v!=='vault' && !e.target.closest('#vtView')) return; const q=s=>e.target.closest(s);
  const so=q('[data-vtsort]'); if(so){ vtUi().sort=so.dataset.vtsort; save(); return render(); }
  const sy=q('[data-vtstyle]'); if(sy){ vtUi().style=sy.dataset.vtstyle; save(); return render(); }
  const fo=q('[data-vtfold]'); if(fo){ const u=vtUi(), k=fo.dataset.vtfold; u.fold[k]=!u.fold[k]; if(!u.fold[k]) delete u.fold[k]; save(); return render(); }
  const st=q('[data-vtshowtype]'); if(st){ const ids=VT.idx.docs.filter(vtVis).filter(d=>d.type===st.dataset.vtshowtype).sort((a,b)=>vtWhoRank(String(a.who))-vtWhoRank(String(b.who))).map(d=>d.id); return vtShowList(ids); }
  const pw=q('[data-vtpdfwho]'); if(pw){ const w=pw.dataset.vtpdfwho; pw.disabled=true; await vtPdfIds(vtPersonDocs(w).map(d=>d.id), `${T(L('Dokumen','Documents'))} ${vtWhoName(w)}`); pw.disabled=false; return; }
  const pt=q('[data-vtpdftype]'); if(pt){ const t=pt.dataset.vtpdftype; pt.disabled=true; await vtPdfIds(VT.idx.docs.filter(vtVis).filter(d=>d.type===t).sort((a,b)=>vtWhoRank(String(a.who))-vtWhoRank(String(b.who))).map(d=>d.id), T(vtType(t).t)); pt.disabled=false; return; }
  if(q('#vtvPdf') && VT.view){ const d=VT.idx.docs.find(x=>x.id===VT.view.id); if(d) await vtPdfIds([d.id], vtDocTitle(d)); return; }
}, true);

/* leret kiri/kanan dalam mod tunjuk pegawai */
(function(){ let x0=null, y0=0; document.addEventListener('touchstart', e=>{ if(!e.target.closest('#vtView .vtvimg')) return; x0=e.touches[0].clientX; y0=e.touches[0].clientY; }, {passive:true});
  document.addEventListener('touchend', e=>{ if(x0==null) return; const dx=e.changedTouches[0].clientX-x0, dy=e.changedTouches[0].clientY-y0; x0=null; if(Math.abs(dx)<60 || Math.abs(dy)>Math.abs(dx)) return; const b=$(dx<0?'#vtvNext':'#vtvPrev'); if(b && !b.disabled) b.click(); }, {passive:true}); })();
