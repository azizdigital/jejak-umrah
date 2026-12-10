/* ============ TEMPAT: senarai ikut hari, kad tempat (2 lapis), peta atlas ============ */
function placeDays(id){ return DAYS.filter(d=>d.acts.some(a=>(a.places||[]).includes(id))).map(d=>d.n); }
function tripPlaceIds(){ return [...new Set(DAYS.flatMap(d=>d.acts.flatMap(a=>a.places||[])))].filter(id=>zById(id)); }
function placeLL(id){ const z=zById(id); return (z&&z.ll)||PLACE_LL[id]||null; }
function gmapsUrl(z){ const c=placeLL(z.id); const q=z.q||T(z.t).replace(/\s*\(.*\)$/,'');
  return c ? `https://www.google.com/maps/search/?api=1&query=${c[1]},${c[0]}` : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`; }
function panoUrl(z){ const c=placeLL(z.id); return c ? `https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=${c[1]},${c[0]}` : null; }
const cleanT = z => T(z.t);

VIEWS.places = (r) => {
  const f = r.a || S.plF || 'all'; S.plF=f;
  const ids=tripPlaceIds(); const st=tripDayNow();
  const groups = DAYS.filter(d=>d.acts.some(a=>(a.places||[]).length)).map(d=>({d, ids:[...new Set(d.acts.flatMap(a=>a.places||[]))].filter(id=>zById(id))}));
  const shown = f==='all' ? groups : groups.filter(g=>String(g.d.n)===f || (f==='today' && g.d.n===st.n));
  const nSt=ids.filter(id=>S.stamp[id]).length;
  return `${hdr(T(L('Tempat Ziarah','Places to Visit')), T(L(`${ids.length} tempat dalam jadual anda · ${nSt} sudah dicop`,`${ids.length} places on your schedule · ${nSt} stamped`)))}
   <div class="chips">${[['all',L('Semua','All')],...groups.map(g=>[String(g.d.n),L('Hari '+g.d.n,'Day '+g.d.n)])].map(([k,l])=>`<button class="chip ${f===k?'on':''}" data-go="places/${k}">${T(l)}</button>`).join('')}</div>
   ${shown.map(g=>`${sec(`${T(L('Hari','Day'))} ${g.d.n} · ${esc(T(g.d.t))}`, `<a href="#atlas/${g.d.n}" data-go="atlas/${g.d.n}">${ic('map',14)} ${T(L('Peta','Map'))}</a>`)}
     <div class="plist">${g.ids.map(id=>{ const z=zById(id); return `<a class="pcard" href="#place/${id}" data-go="place/${id}">${photo(z.f,z.e,'thumb',cleanT(z))}
       <div class="pc-t"><b class="sf">${esc(cleanT(z))}</b>${z.ar?`<div class="ar small">${z.ar}</div>`:''}<div class="small muted">${esc(T(z.lead)).slice(0,96)}${T(z.lead).length>96?'…':''}</div></div>
       ${S.stamp[id]?`<span class="stampok" title="${T(L('Dicop','Stamped'))}">${ic('stamp',16)}</span>`:''}</a>`; }).join('')}</div>`).join('')}
   ${footer()}`; };

function placeSections(z){
  const s=[];
  const facts=[...(z.quick||[]).map(([i,a,b])=>`<div class="qf"><span class="small muted">${esc(T(a))}</span><b>${esc(T(b))}</b></div>`)];
  if(facts.length || z.fact) s.push(['fakta',L('Fakta pantas','Quick facts'), `${facts.length?`<div class="qfs">${facts.join('')}</div>`:''}${z.fact?`<p>${esc(T(z.fact))}</p>`:''}`]);
  if(z.story&&z.story.length) s.push(['kisah',L('Kisah sejarah','The story'), `<ol class="story">${z.story.map(x=>`<li>${esc(T(x))}</li>`).join('')}</ol>`]);
  if(z.see&&z.see.length) s.push(['lihat',L('Apa nak tengok','What to see'), `<ul>${z.see.map(x=>`<li>${esc(T(x))}</li>`).join('')}</ul>`]);
  if(z.lesson&&z.lesson.length) s.push(['ajar',L('Pengajaran','Lessons'), `<ul>${z.lesson.map(x=>`<li>${esc(T(x))}</li>`).join('')}</ul>`]);
  if(z.tip) s.push(['tips',L('Tips','Tips'), `<p>${esc(T(z.tip))}</p>`]);
  if(z.ayah) s.push(['ayat',L('Ayat berkaitan','Related verse'), `${z.ayah.ar?`<div class="ar ayah-ar">${z.ayah.ar}</div>`:''}<p class="ayah-m">${esc(T(z.ayah.m))}</p><div class="small muted">— ${esc(z.ayah.ref)}</div>`]);
  return s; }

VIEWS.place = (r) => { const z=zById(r.a); if(!z) return VIEWS.places({a:''});
  const days=placeDays(z.id); const pano=panoUrl(z); const kid=S.kidView && z.kid;
  const secs=placeSections(z);
  return `<div class="plhead">
    <div class="arch">${photo(z.f,z.e,'fill',cleanT(z))}</div>
    <div class="plh-t">${z.ar?`<div class="ar">${z.ar}</div>`:''}<div class="h1 sf">${esc(cleanT(z))}</div>
     <div class="small muted">${days.map(n=>`<a href="#day/${n}" data-go="day/${n}">${T(L('Hari','Day'))} ${n}</a>`).join(' · ')}</div>
     <button class="stampbtn ${S.stamp[z.id]?'on':''}" data-stamp="${z.id}">${ic('stamp',16)} ${S.stamp[z.id]?T(L('Pasport dicop','Passport stamped')):T(L('Dah sampai? Cop pasport','Here? Stamp passport'))}</button></div></div>
   ${z.kid?`<div class="seg kidseg"><button class="${!S.kidView?'on':''}" data-kv="0">${T(L('Dewasa','Adult'))}</button><button class="${S.kidView?'on':''}" data-kv="1">${ic('star',15)} ${T(L('Versi anak','Kids\' version'))}</button></div>`:''}
   <p class="lead">${esc(T(kid?z.kid:z.lead))}</p>
   ${z.semak?`<div class="warnbox small">${ic('alert',16)}<div><b>${T(L('Semak dengan ustaz','Check with the ustaz'))}:</b> ${esc(T(z.semak))}</div></div>`:''}
   <div class="pbtns"><a class="btn" href="${gmapsUrl(z)}" target="_blank" rel="noopener">${ic('pin',17)} Maps</a>
    ${pano?`<a class="btn ghost" href="${pano}" target="_blank" rel="noopener">${ic('globe',17)} 360°</a>`:''}
    ${days.length?`<button class="btn ghost" data-go="atlas/${days[0]}/${z.id}">${ic('map',17)} ${T(L('Atlas','Atlas'))}</button>`:''}</div>
   ${pano?`<div class="small muted" style="margin:-4px 0 8px">${T(L('360° membuka Street View Google di lokasi berhampiran (perlu internet; tidak semua tempat ada).','360° opens Google Street View nearby (needs internet; not every spot has it).'))}</div>`:''}
   <div class="divh"><span></span><i class="sf">${u('readMore')}</i><span></span></div>
   <div class="acc">${secs.map(([id,t,h])=>`<details ${S.plOpen===id?'open':''} data-sec="${id}"><summary>${ORN}<span class="sf">${T(t)}</span><i class="pm"></i></summary><div class="accb">${h}</div></details>`).join('')}</div>
   ${footer()}`; };

document.addEventListener('click', e=>{
  const s=e.target.closest('[data-stamp]'); if(s){ e.preventDefault(); const id=s.dataset.stamp; if(S.stamp[id]) delete S.stamp[id]; else { S.stamp[id]=new Date().toISOString(); vib([20,40,20]); toast(T(L('Cop! Pasport Ziarah dikemas kini','Stamped! Ziyarah Passport updated'))); } save(); render(); return; }
  const k=e.target.closest('[data-kv]'); if(k){ e.preventDefault(); S.kidView=k.dataset.kv==='1'; save(); render(); return; }
});
document.addEventListener('toggle', e=>{ const d=e.target; if(d.matches && d.matches('details[data-sec]') && d.open){ S.plOpen=d.dataset.sec; save(); } }, true);

/* ---------- ATLAS ---------- */
function atlasFor(day){ const ids=[...new Set(day.acts.flatMap(a=>a.places||[]))];
  const cnt=k=>ids.filter(id=>ATLAS[k].pin[id]).length;
  const inCity = ['makkah','madinah'].find(k=>ids.length && cnt(k)===ids.length);
  return {key: inCity || (ids.some(id=>['badar','malaikat','taif-intro','qarnul-manazil','magnet'].includes(id)) ? 'saudi' : (cnt('makkah')>=cnt('madinah')?'makkah':'madinah')), ids}; }
VIEWS.atlas = (r) => { const d=DAYS.find(x=>x.n===+r.a)||DAYS[1]; let {key, ids}=atlasFor(d); const sel=r.b||'';
  if(S.atlasDay===d.n && ATLAS[S.atlasK] && (!sel || ATLAS[S.atlasK].pin[sel])) key=S.atlasK;
  if(sel && !ATLAS[key].pin[sel]) key=['makkah','madinah','saudi'].find(k=>ATLAS[k].pin[sel])||key;
  const M=ATLAS[key];
  const list=ids.filter(id=>M.pin[id]); const off=ids.filter(id=>!M.pin[id]);
  // gabung pin pada kedudukan sama
  const spots=[]; list.forEach(id=>{ const [x,y]=M.pin[id]; const s=spots.find(p=>Math.hypot(p.x-x,p.y-y)<22); if(s) s.ids.push(id); else spots.push({x,y,ids:[id]}); });
  after(()=>{ $$('[data-atk]').forEach(b=>b.onclick=()=>{ S.atlasK=b.dataset.atk; S.atlasDay=d.n; save(); render(); }); });
  const r0 = key==='saudi'?36:34;
  return `${hdr(T(L('Peta','Map'))+` · ${T(L('Hari','Day'))} ${d.n}`, esc(T(d.t)))}
   <div class="seg">${['makkah','madinah','saudi'].map(k=>`<button class="${k===key?'on':''}" data-atk="${k}">${esc(T(ATLAS[k].t).replace(/^Peta |^Map of /,''))}</button>`).join('')}</div>
   <div class="atlas"><img src="${fotoSrc(M.img)}" width="${M.W}" height="${M.H}" alt="${esc(T(M.t))}">
    <svg viewBox="0 0 ${M.W} ${M.H}" role="img" aria-label="${esc(T(M.t))}">${spots.map((s,i)=>{ const on=s.ids.includes(sel);
      return `<g class="apin ${on?'on':''}" data-go="atlas/${d.n}/${s.ids[0]}"><circle cx="${s.x}" cy="${s.y}" r="${r0+(on?10:0)}"/><text x="${s.x}" y="${s.y+r0*.38}" font-size="${r0*1.05}">${i+1}</text></g>`; }).join('')}</svg></div>
   <div class="small muted" style="text-align:center;margin:6px 0 10px">${T(L('Peta gaya atlas — arah betul, bukan skala tepat. Kedudukan tempat baru ialah anggaran.','Atlas-style map — directions are right, not to scale. New places are approximate.'))}</div>
   <div class="alist atl">${spots.map((s,i)=>s.ids.map((id,j)=>{ const z=zById(id); return `<div class="arow ${id===sel?'next':''}" data-go="place/${id}"><span class="t mono">${j?'':i+1}</span><span class="d">${esc(cleanT(z))}</span>${ic('chev',16)}</div>`; }).join('')).join('')}
    ${off.map(id=>{ const z=zById(id); return `<div class="arow past" data-go="place/${id}"><span class="t mono">—</span><span class="d">${esc(cleanT(z))} <span class="small muted">(${T(L('di luar peta ini','outside this map'))})</span></span>${ic('chev',16)}</div>`; }).join('')}</div>
   ${footer()}`; };
