/* ============ SUSUN ATUR "1 SKRIN + SWIPE" ============
   Hari Ini (Hari ini ↔ Esok) · Jadual (Trip + N hari × Ringkasan/Butiran/Peta) · Tempat (ikut hari; kad tempat swipe dalam hari) · Senarai (3 senarai)
   Swiper guna scroll-snap asli: lancar di iPhone/Android, ada titik penunjuk, butang ‹ › dan anak panah papan kekunci. */
const SW = {};
const FIT_VIEWS = new Set(['home','plan','day','places','place']);
function isFit(r){ return FIT_VIEWS.has(r.v) || (r.v==='tilawah' && !r.a && F('til') && typeof tilWho==='function' && !(S.family[tilWho()]||{}).kid); }
function swiper(id, pages, start){ start=Math.max(0,Math.min(pages.length-1,start||0)); SW[id]={i:start, n:pages.length, on:SW[id]&&SW[id].on};
  after(()=>swInit(id,start));
  return `<div class="sw" id="sw-${id}" tabindex="-1"><div class="sw-track">${pages.map((p,i)=>`<section class="sw-page" data-i="${i}" aria-roledescription="slide"><div class="in">${p}</div></section>`).join('')}</div></div>`; }
function swInit(id,start){ const el=$('#sw-'+id); if(!el) return; const w=()=>el.clientWidth||1;
  el.style.scrollBehavior='auto'; el.scrollLeft=start*w(); el.style.scrollBehavior='';
  SW[id].i=start; SW[id].on&&SW[id].on(start,true);
  let t; el.addEventListener('scroll',()=>{ clearTimeout(t); t=setTimeout(()=>{ const i=Math.round(el.scrollLeft/w()); if(i!==SW[id].i){ SW[id].i=i; SW[id].on&&SW[id].on(i,false); } },70); },{passive:true}); }
function swGo(id,i){ const el=$('#sw-'+id); if(!el) return; i=Math.max(0,Math.min(SW[id].n-1,i));
  const far=Math.abs(i-SW[id].i)>1 || matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(far){ el.style.scrollBehavior='auto'; el.scrollLeft=i*el.clientWidth; el.style.scrollBehavior=''; }
  else el.scrollTo({left:i*el.clientWidth, behavior:'smooth'}); }
function swNav(id, label=''){ return `<div class="swnav"><button class="swb" data-swstep="${id}|-1" aria-label="${T(L('Sebelum','Previous'))}">${ic('back',20,2)}</button>
   <div class="swmid"><div class="dots" id="dots-${id}"></div><div class="swlbl" id="lbl-${id}">${label}</div></div>
   <button class="swb" data-swstep="${id}|1" aria-label="${T(L('Seterusnya','Next'))}">${ic('chev',20,2)}</button></div>`; }
function setDots(id, n, i){ const d=$('#dots-'+id); if(d) d.innerHTML=Array.from({length:n},(_,k)=>`<i class="${k===i?'on':''}"></i>`).join(''); }
document.addEventListener('click', e=>{
  const s=e.target.closest('[data-swstep]'); if(s){ e.preventDefault(); const [id,d]=s.dataset.swstep.split('|'); swGo(id, SW[id].i+(+d)); vib(8); return; }
  const g=e.target.closest('[data-swgo]'); if(g){ e.preventDefault(); const [id,i]=g.dataset.swgo.split('|'); swGo(id,+i); return; }
});
document.addEventListener('keydown', e=>{ if(e.target.closest && e.target.closest('input,textarea,select')) return; if(e.key!=='ArrowLeft'&&e.key!=='ArrowRight') return;
  const el=$('.sw'); if(!el) return; const id=el.id.slice(3); swGo(id, SW[id].i+(e.key==='ArrowRight'?1:-1)); });
window.addEventListener('resize', ()=>{ $$('.sw').forEach(el=>{ const id=el.id.slice(3); el.style.scrollBehavior='auto'; el.scrollLeft=SW[id].i*el.clientWidth; el.style.scrollBehavior=''; }); });
function stripChip(el){ if(!el) return; const p=el.parentNode; p.scrollTo({left:el.offsetLeft-p.clientWidth/2+el.clientWidth/2, behavior:'smooth'}); }

/* ---------- senarai aktiviti ringkas ---------- */
function plLinks(a){ const ps=(a.places||[]).filter(id=>zById(id)); if(!ps.length) return '';
  return `<span class="plinks">${ps.map(id=>`<a href="#place/${id}" data-go="place/${id}">${S.stamp[id]?ic('stamp',11):ic('pin',11)}${esc(T(zById(id).t).replace(/\s*\(.*\)$/,''))}</a>`).join('')}</span>`; }
function compactActs(d, max, noLinks){ const n=now(), nx=nextAct(); const acts=max?d.acts.filter(a=>{ const at=actTime(a,d); return !at||at>n; }).slice(0,max):d.acts;
  return `<div class="alist">${acts.map(a=>{ const at=actTime(a,d), past=at&&at<n, isN=nx&&nx.a.id===a.id;
    return `<div class="arow ${past?'past':''} ${isN?'next':''}" data-go="day/${d.n}"><span class="t mono">${at?fmtT(at):'—'}${a.ap&&at?'<sup>±</sup>':''}${t2(at)}</span><span class="d">${esc(T(a.title))}${a.opt?` <span class="tag opt">${u('optional')}</span>`:''}${max||noLinks?'':plLinks(a)}</span></div>`; }).join('')||`<div class="empty small">${T(L('Tiada aktiviti bermasa lagi hari ini','No more timed activities today'))}</div>`}</div>`; }

/* ================= HARI INI ================= */
VIEWS.home = () => {
  const n=now(), st=tripDayNow(), v=viewTZ(), p=parts(n,v);
  const refs=[]; if(v!==TZNAME.KSA) refs.push(`${T(L('Saudi','Saudi'))} ${fmtT(n,TZNAME.KSA)}`); if(v!==TZNAME.KL) refs.push(`${T(L('Malaysia','Malaysia'))} ${fmtT(n,TZNAME.KL)}`);
  const nm=S.family[S.me]&&S.family[S.me].n;
  const head=(sub, chip)=>`<div class="th-row"><div><div class="lbl">${esc(T(L('Assalamualaikum','Assalamu alaikum')))}${nm?`, ${esc(nm)}`:''}</div><div class="th-t">${esc(sub)}</div></div><button class="daychip" data-swgo="home|JIDX" aria-label="${esc(T(L('Jejak perjalanan','Journey')))}">${chip}${typeof jejakPage==='function'&&jejakOn()?ic('route',13):''}</button></div>`;
  const clock=(w)=>`<div class="clock"><div class="big mono">${hm12(p.h,p.mi).replace(/ (\S+)$/,'<span>$1</span>')}</div><div class="small">${T(L('Waktu','Time'))} ${esc(tzLabel(v))}${refs.length?`<br><span class="mono">${refs.join(' · ')}</span>`:''}${w?`<br>${wxText(w)}`:''}</div></div>`;
  const pages=[], labels=[];
  if(st.pre){
    const d1=allActs().find(x=>x.at)||{a:{title:L('','')},d:DAYS[0],at:n}, ms=d1.at-n, dd=Math.floor(ms/864e5), hh=Math.floor(ms%864e5/36e5);
    pages.push(`${head(`${wday(p.iso)}, ${fmtDs(p.iso)}`, T(L('SEBELUM BERTOLAK','BEFORE DEPARTURE')))}${clock()}
     ${typeof cdownLive==='function'&&F('cd')?cdownLive():`<div class="cdown"><div class="lbl">${T(L('MENUJU TANAH SUCI','COUNTDOWN TO THE HOLY LAND'))}</div><div class="cd-n"><b>${dd}</b><span>${T(L('hari','days'))}</span><b>${hh}</b><span>${T(L('jam','hrs'))}</span></div>
      <div class="small">${esc(T(d1.a.title))} · ${fmtD(d1.d.date)} · ${fmtT(d1.at,TZNAME.KL)}</div></div>`}
     ${typeof locHomeCard==='function'?locHomeCard():''}${typeof doaHomeCard==='function'?doaHomeCard():''}${typeof amanahHomeCard==='function'?amanahHomeCard():''}${typeof famPromptCard==='function'?famPromptCard():''}${typeof chkHomeCards==='function'?chkHomeCards():''}${typeof tilHomeCard==='function'?tilHomeCard():''}`); labels.push(T(L('Hari ini','Today')));
    pages.push(dayPreview(DAYS[0], T(L('HARI PERTAMA','FIRST DAY')))); labels.push(T(L('Hari 1','Day 1')));
  } else if(st.post){
    const ns=Object.keys(S.stamp).length;
    pages.push(`${head(`${wday(p.iso)}, ${fmtDs(p.iso)}`, T(L('SELESAI','COMPLETED')))}${clock()}
     <div class="cdown"><div class="lbl">ALHAMDULILLAH</div><div class="cd-t">${T(L('Semoga umrah anda mabrur.','May your umrah be accepted.'))}</div><div class="small">${T(L(`${ns} tempat dicop dalam Pasport Ziarah.`,`${ns} places stamped in the Ziyarah Passport.`))}</div></div>
     ${typeof tilHomeCard==='function'?tilHomeCard():''}${sec(T(L('Imbas kembali','Look back')))}${tripStrip()}`); labels.push('');
  } else {
    const d=st.day, city=dayCity(d), w=wxFor(city,d.date); after(()=>wxRefresh([city]));
    const x=nextAct();
    pages.push(`${head(`${T(d.route)} · ${wday(d.date)}, ${fmtDs(d.date)}`, `${T(L('HARI','DAY'))} ${dayOf(d.n)}`)}${clock(w)}
     ${x?ticket(x):''}
     <div class="h3">${T(L('Seterusnya hari ini','Later today'))}</div>${compactActs(d,3)}
     ${typeof locHomeCard==='function'?locHomeCard():''}${prayerRow(d.date, d.pray)}${typeof tilHomeCard==='function'?tilHomeCard():''}${typeof doaHomeCard==='function'?doaHomeCard():''}${typeof amanahHomeCard==='function'?amanahHomeCard():''}${typeof famPromptCard==='function'?famPromptCard():''}`); labels.push(T(L('Hari ini','Today')));
    const tm=DAYS.find(z=>z.n===d.n+1); if(tm){ pages.push(dayPreview(tm, T(L('ESOK','TOMORROW')))); labels.push(T(L('Esok','Tomorrow'))); }
  }
  const jp = typeof jejakPage==='function' ? jejakPage() : '';
  if(jp){ pages.push(jp); labels.push(T(L('Jejak','Journey'))); }
  pages.forEach((x,i)=>pages[i]=x.replace(/home\|JIDX/g,'home|'+(pages.length-1)));
  const hs=Math.min(window.__homeIdx||0, pages.length-1);
  SW.home={on:(i)=>{ window.__homeIdx=i; setDots('home',pages.length,i); const l=$('#lbl-home'); if(l) l.textContent=labels[i]||''; }};
  return tzToggle() + swiper('home', pages, hs) + (pages.length>1?swNav('home', labels[hs]):'');
};
function dayPreview(d, tag){ const city=dayCity(d), w=wxFor(city,d.date);
  return `<div class="dayhead"><div class="row"><span class="lbl">${tag} · ${T(L('HARI','DAY'))} ${d.n}</span><div class="spacer"></div><span class="lbl">${fmtDs(d.date).toUpperCase()}</span></div><div class="dh-t sf">${esc(T(d.t))}</div><div class="small">${esc(T(d.route))}</div></div>
   ${compactActs(d,0,1)}
   <div class="minirow"><b class="mono">${w.hi}°/${w.lo}°</b><span class="small">${esc(T(wear(w,city)[0]))}</span></div>
   <div class="h3">${T(L('Sediakan malam ini','Prepare tonight'))}</div>
   <div class="card ckcard">${d.todo.b.map((x,i)=>{ const id=`${d.n}b${i}`, on=!!S.todo[id]; return `<div class="ci ${on?'on':''}" data-todo="${id}"><div class="box">${on?'✓':''}</div><div class="txt">${esc(T(x))}</div></div>`; }).join('')}</div>
   <button class="btn ghost block sm" style="margin-top:10px" data-go="day/${d.n}">${T(L('Buka jadual hari tersebut','Open this day'))} ›</button>`; }

/* ================= JADUAL ================= */
const DAY_SUB = [L('Ringkasan','Summary'), L('Butiran aktiviti','Activity details'), L('Peta','Map')];
function planIndexForDay(n){ return 1+(n-1)*3; }
VIEWS.plan = (r) => {
  const st=tripDayNow();
  const key=`${r.v}/${r.a}/${r.b}`; let start;
  if(S.planEntry===key && S.planIdx!=null) start=S.planIdx;
  else { start = r.v==='day' && r.a ? planIndexForDay(+r.a)+(r.b==='map'?2:0) : (S.planIdx!=null ? S.planIdx : (st.day?planIndexForDay(st.n):0)); S.planEntry=key; }
  const pages=[tripOverview()]; DAYS.forEach(d=>{ pages.push(daySummary(d), dayDetail(d), dayMap(d)); });
  SW.plan={on:(i)=>{ S.planIdx=i; save(); const day=i?Math.ceil(i/3):0, sub=i?(i-1)%3:-1;
    setDots('plan', day?3:1, day?sub:0); const l=$('#lbl-plan'); if(l) l.textContent = day? `${T(L('Hari','Day'))} ${day} · ${T(DAY_SUB[sub])}` : T(L('Gambaran trip','Trip overview'));
    $$('.dstrip .dsc').forEach(c=>c.classList.toggle('on', +c.dataset.d===day)); stripChip($(`.dstrip .dsc[data-d="${day}"]`)); }};
  return `${tzToggle()}<div class="dstrip">${[0,...DAYS.map(d=>d.n)].map(n=>`<button class="dsc ${n===st.n&&n?'today':''}" data-d="${n}" data-swgo="plan|${n?planIndexForDay(n):0}">${n?`<b class="mono">${n}</b><span>${fmtDs(DAYS[n-1].date)}</span>`:`${ic('plane',16)}<span>Trip</span>`}</button>`).join('')}</div>
   ${swiper('plan', pages, start)}${swNav('plan')}`;
};
VIEWS.day = (r) => VIEWS.plan(r);
function tripOverview(){
  const fl=f=>{ const dep=f.at, arr=f.arrAt;
    return `<div class="tkt mini" data-go="flight/${f.id}"><div class="tk-top"><div class="row"><span class="lbl">${esc(f.no)} · ${T(flLeg(f,1))}</span><div class="spacer"></div><span class="lbl">${fmtDs(f.date).toUpperCase()}</span></div>
     <div class="tk-route"><div><div class="code">${esc(f.from)}</div><div class="small">${fmtT(dep,TZNAME[f.depTz])} ${tzAbbr(f.depTz)}</div></div>${ic('plane',22)}<div style="text-align:right"><div class="code">${esc(f.to)}</div><div class="small">${fmtT(arr,TZNAME[f.arrTz])} ${tzAbbr(f.arrTz)}</div></div></div></div></div>`; };
  return `<div class="h1">${T(L('Jadual Perjalanan','Travel Schedule'))}</div><div class="sub1">${esc(T(TRIP.title))}${TRIP.agency?` · ${esc(TRIP.agency)}`:''}</div>
   ${typeof journeyCard==='function'?journeyCard({ov:1}):''}
   ${TRIP.flights.length?`<div class="flgrid ${TRIP.flights.length===1?'n1':''}">${TRIP.flights.map(fl).join('')}</div>`:''}
   <div class="grid2">${TRIP.hotels.map(h=>`<div class="card htl" data-go="hotel/${h.id}"><div class="lbl">${T(cityName(h.city)).toUpperCase()} · ${h.nights} ${T(L('MLM','NTS'))}</div><b class="sf">${esc(h.name)}</b><div class="small muted">${fmtDs(h.in)} – ${fmtDs(h.out)}</div></div>`).join('')}</div>
   <div class="small muted" style="margin-top:10px">${ic('info',15)} ${T(L('Swipe ke kiri untuk Hari 1. Masa bertanda ± ialah anggaran — edit bila ustaz umumkan.','Swipe left for Day 1. Times marked ± are estimates — edit when the ustaz announces them.'))}</div>`; }
function dayHead(d){ return `<div class="dayhead"><div class="row"><span class="lbl">${T(L('HARI','DAY'))} ${dayOf(d.n)} · ${wday(d.date).toUpperCase()}${jumTag(d)}</span><div class="spacer"></div><span class="lbl">${fmtDs(d.date).toUpperCase()}</span></div>
   <div class="dh-t sf">${esc(T(d.t))}</div><div class="small">${esc(T(d.route))}</div></div>`; }
function daySummary(d){ const city=dayCity(d), w=wxFor(city,d.date); const tab=S.dayTab||'act';
  const td=d.todo, all=[...td.b,...td.d,...td.a].length, dn=['b','d','a'].flatMap(k=>td[k].map((_,i)=>S.todo[`${d.n}${k}${i}`])).filter(Boolean).length;
  const todoBlk=(k,t)=>`<div class="cksub">${t}</div>${td[k].map((x,i)=>{ const id=`${d.n}${k}${i}`, on=!!S.todo[id]; return `<div class="ci ${on?'on':''}" data-todo="${id}"><div class="box">${on?'✓':''}</div><div class="txt">${esc(T(x))}</div></div>`; }).join('')}`;
  return `${dayHead(d)}
   ${d.note?`<div class="warnbox small" data-go="day/${d.n}">${ic('alert',16)}<div>${esc(T(d.note))}</div></div>`:''}
   <div class="seg dtabs">${[['act',L('Aktiviti','Activities')],['todo',L(`Tugasan ${dn}/${all}`,`To-dos ${dn}/${all}`)],['wx',L('Cuaca & solat','Weather & prayer')]].map(([k,l])=>`<button class="${tab===k?'on':''}" data-dtab="${k}">${esc(T(l))}</button>`).join('')}</div>
   <div class="dpane ${tab==='act'?'on':''}" data-pane="act">${compactActs(d)}<div class="small muted hint">${T(L('Swipe ke kiri untuk butiran & peta','Swipe left for details & map'))} ›</div></div>
   <div class="dpane ${tab==='todo'?'on':''}" data-pane="todo"><div class="card ckcard">${todoBlk('b',T(L('Sebelum','Before')))}${todoBlk('d',T(L('Semasa','During')))}${todoBlk('a',T(L('Selepas','After')))}</div></div>
   <div class="dpane ${tab==='wx'?'on':''}" data-pane="wx"><div class="card"><div class="row"><b class="mono" style="font-size:20px">${w.hi}° / ${w.lo}°</b><span class="small muted">${T(cityName(city))} · ${w.src==='live'?T(L('ramalan','forecast')):T(L('purata musim','seasonal avg'))}</span></div>
     <ul class="wear">${wear(w,city).map(x=>`<li>${esc(T(x))}</li>`).join('')}</ul></div>${prayerRow(d.date, d.pray)}</div>`; }
function dayDetail(d){ const n=now(), nx=nextAct(); const fl=d.acts.map(a=>a.fl).filter(Boolean);
  return `<div class="row dd-h"><span class="lbl">${T(L('HARI','DAY'))} ${d.n} · ${T(L('BUTIRAN','DETAILS'))}</span><div class="spacer"></div>${d.acts.some(a=>a.places)?`<button class="mini" data-go="kids/day/${d.n}">${ic('star',14)} ${T(L('Misi anak','Kids'))}</button>`:''}</div>
   ${fl.map(id=>`<button class="mini" style="margin-bottom:8px" data-go="flight/${id}">${ic('plane',14)} ${T(L('Butiran penerbangan','Flight details'))}</button>`).join(' ')}
   <div class="tl">${d.acts.map(a=>{ const at=actTime(a,d), past=at&&at<n, isN=nx&&nx.a.id===a.id;
     return `<div class="tli ${past?'past':''} ${isN?'next':''} ${a.opt?'opt':''}"><div class="tdot">${ic(KIND_IC[a.k]||'pin',16)}</div>
      <div class="tbody"><div class="row" style="align-items:flex-start"><div style="flex:1"><div class="tt mono">${at?fmtT(at):T(L('Masa belum ditetapkan','Time not set'))}${a.ap&&at?` <sup>± ${u('approx')}</sup>`:''}${S.times[a.id]?` <span class="tag">${T(L('diedit','edited'))}</span>`:''}</div>
       <b>${esc(T(a.title))}</b>${a.opt?` <span class="tag opt">${u('optional')}</span>`:''}</div>${a.fl?'':`<button class="mini" data-edit="${a.id}" aria-label="${u('edit')}">${ic('edit',14)}</button>`}</div>
       ${at&&tzRefs(at)?`<div class="small muted">${tzRefs(at)}</div>`:''}${a.note?`<div class="small">${esc(T(a.note))}</div>`:''}
       ${(a.places||[]).length?`<div class="pchips">${a.places.map(id=>{ const z=zById(id); return z?`<a class="pchip ${S.stamp[id]?'st':''}" href="#place/${id}" data-go="place/${id}">${S.stamp[id]?ic('stamp',12):''}${esc(T(z.t).replace(/\s*\(.*\)$/,''))}</a>`:''; }).join('')}</div>`:''}
      </div></div>`; }).join('')}</div>`; }
function atlasBlock(d, keyOverride){ let {key, ids}=atlasFor(d); if(keyOverride && ATLAS[keyOverride]) key=keyOverride; const M=ATLAS[key];
  const list=ids.filter(id=>M.pin[id]), off=ids.filter(id=>!M.pin[id]); const spots=[];
  list.forEach(id=>{ const [x,y]=M.pin[id]; const s=spots.find(p=>Math.hypot(p.x-x,p.y-y)<22); if(s) s.ids.push(id); else spots.push({x,y,ids:[id]}); });
  const r0=key==='saudi'?36:34;
  return {key, html:`<div class="atlas"><img src="${fotoSrc(M.img)}" width="${M.W}" height="${M.H}" alt="${esc(T(M.t))}" loading="lazy" onerror="this.closest('.atlas').classList.add('noimg')">
    <svg viewBox="0 0 ${M.W} ${M.H}" role="img" aria-label="${esc(T(M.t))}">${spots.map((s,i)=>`<g class="apin" data-go="place/${s.ids[0]}"><circle cx="${s.x}" cy="${s.y}" r="${r0}"/><text x="${s.x}" y="${s.y+r0*.38}" font-size="${r0*1.05}">${i+1}</text></g>`).join('')}</svg></div>
   <div class="mchips">${spots.map((s,i)=>s.ids.map(id=>`<a class="mchip" href="#place/${id}" data-go="place/${id}"><b class="mono">${i+1}</b>${esc(T(zById(id).t).replace(/\s*\(.*\)$/,''))}</a>`).join('')).join('')}${off.map(id=>`<a class="mchip off" href="#place/${id}" data-go="place/${id}"><b class="mono">—</b>${esc(T(zById(id).t).replace(/\s*\(.*\)$/,''))}</a>`).join('')}</div>`}; }
function dayMap(d){ const ids=[...new Set(d.acts.flatMap(a=>a.places||[]))];
  if(!ids.length) return `<div class="row dd-h"><span class="lbl">${T(L('HARI','DAY'))} ${d.n} · ${T(L('PETA','MAP'))}</span></div><div class="empty">${ic('map',28)}<br>${T(L('Tiada tempat ziarah hari ini.','No places to visit today.'))}</div>`;
  const b=atlasBlock(d);
  return `<div class="row dd-h"><span class="lbl">${T(L('HARI','DAY'))} ${d.n} · ${T(L('PETA','MAP'))}</span><div class="spacer"></div><button class="mini" data-go="atlas/${d.n}">${ic('map',14)} ${T(L('Besar','Full'))}</button></div>${b.html}`; }
document.addEventListener('click', e=>{ const t=e.target.closest('[data-dtab]'); if(!t) return; e.preventDefault(); S.dayTab=t.dataset.dtab; save();
  $$('[data-dtab]').forEach(b=>b.classList.toggle('on', b.dataset.dtab===S.dayTab)); $$('.dpane').forEach(p=>p.classList.toggle('on', p.dataset.pane===S.dayTab)); });

/* ================= TEMPAT (ikut bandar & kumpulan) ================= */
const PL_REG = [
  {id:'makkah', t:L('Makkah','Makkah'), g:['mk-haram','mk-luar1','mk-luar2']},
  {id:'taif',   t:L('Taif','Taif'), g:['tf']},
  {id:'madinah',t:L('Madinah','Madinah'), g:['md-dalam2','md-dalam1','md-luar','md-tambah']},
  {id:'jeddah', t:L('Jeddah','Jeddah'), g:['jd']},
  {id:'lain',   t:L('Lain-lain','Others'), g:['lain']} ];
const REG_CITY = {makkah:'makkah', taif:'taif', madinah:'madinah', jeddah:'jeddah', lain:'badar'};
const PL_GT = {
  'mk-haram':L('Sekitar Masjidil Haram','Around Masjid al-Haram'),
  'mk-luar1':L('Luar Makkah — Arafah, Mina, Hira & Thur','Outside Makkah — Arafah, Mina, Hira & Thawr'),
  'mk-luar2':L('Luar Makkah — masjid miqat & muzium','Outside Makkah — miqat mosques & museums'),
  'tf':L('Taif & Qarnul Manazil','Taif & Qarn al-Manazil'),
  'md-dalam2':L('Di dalam Masjid Nabawi','Inside the Prophet\'s Mosque'),
  'md-dalam1':L('Sekitar Masjid Nabawi','Around the Prophet\'s Mosque'),
  'md-luar':L('Ziarah luar Madinah','Madinah outer ziarah'),
  'md-tambah':L('Ziarah tambahan Madinah','More Madinah ziarah'),
  'jd':L('Jeddah','Jeddah'),
  'lain':L('Badar & tempat lain','Badr & other places') };
const PL_GOVR = {'masjid-jin':'mk-haram', 'jiranah':'mk-luar2'};   // susun ikut lokasi sebenar
function plGrp(id){ const g=PL_GOVR[id] || zById(id).grp; return PL_REG.some(r=>r.g.includes(g)) ? g : 'lain'; }
/* kawasan disusun ikut urutan lawatan dalam trip (Madinah dahulu jika trip bermula di Madinah) */
function plGroups(){ const ids=tripPlaceIds(); const firstDay=id=>(placeDays(id)[0]||99);
  return PL_REG.map(r=>({...r, groups:r.g.map(g=>({g, ids:ids.filter(id=>plGrp(id)===g)})).filter(x=>x.ids.length)})).filter(r=>r.groups.length)
    .map(r=>({...r, first:Math.min(...r.groups.flatMap(x=>x.ids.map(firstDay)))})).sort((a,b)=>(a.id==='lain')-(b.id==='lain') || a.first-b.first); }
function plRegOf(id){ const g=plGrp(id); return PL_REG.find(r=>r.g.includes(g)); }
function plCard(id){ const z=zById(id), dn=placeDays(id);
  return `<a class="pg" href="#place/${id}" data-go="place/${id}">${photo(z.f,z.e,'thumb',T(z.t))}<span class="pgt"><b>${esc(T(z.t).replace(/\s*\(.*\)$/,''))}</b><span class="pgd mono">${T(L('Hari','Day'))} ${dn.length>2 && dn[dn.length-1]-dn[0]===dn.length-1?dn[0]+'–'+dn[dn.length-1]:dn.join(', ')}</span></span>${S.stamp[id]?`<span class="stampok">${ic('stamp',14)}</span>`:''}</a>`; }
VIEWS.places = () => { const st=tripDayNow(); const R=plGroups();
  const cc = st.day ? dayCity(st.day) : ''; const curCity = Object.keys(REG_CITY).find(k=>REG_CITY[k]===cc) || cc;
  let start = S.plIdx!=null && S.plIdx<R.length ? S.plIdx : Math.max(0, R.findIndex(r=>r.id===curCity));
  const ids=tripPlaceIds(), nSt=ids.filter(id=>S.stamp[id]).length;
  const pages=R.map(r=>{ const all=r.groups.flatMap(x=>x.ids);
    return `<div class="row dd-h"><span class="lbl">${T(r.t).toUpperCase()} · ${all.length} ${T(L('TEMPAT','PLACES'))}</span><div class="spacer"></div><span class="small muted">${all.filter(id=>S.stamp[id]).length}/${all.length} ${ic('stamp',13)}</span></div>
     ${r.groups.map(x=>`<div class="cksub plsub">${esc(T(PL_GT[x.g]||L(x.g,x.g)))}</div><div class="pgrid">${x.ids.map(plCard).join('')}</div>`).join('')}`; });
  SW.places={on:(i)=>{ S.plIdx=i; save(); setDots('places', pages.length, i); const l=$('#lbl-places'); if(l) l.textContent=T(R[i].t); $$('.dstrip .dsc').forEach((c,j)=>c.classList.toggle('on', j===i)); }};
  return `<div class="pl-top"><span class="small muted">${T(L(`${ids.length} tempat · ${nSt} dicop`,`${ids.length} places · ${nSt} stamped`))}</span></div>
   <div class="dstrip regstrip">${R.map((r,i)=>`<button class="dsc ${r.id===curCity&&st.day?'today':''}" data-swgo="places|${i}"><b>${esc(T(r.t))}</b><span>${r.groups.reduce((n,x)=>n+x.ids.length,0)}</span></button>`).join('')}</div>
   ${swiper('places', pages, start)}${swNav('places')}`; };

/* Kad tempat: swipe ke tempat lain dalam kumpulan yang sama */
VIEWS.place = (r) => { const z0=zById(r.a); if(!z0) return VIEWS.places({});
  const g=plGrp(z0.id); const pids=tripPlaceIds().filter(id=>plGrp(id)===g); if(!pids.includes(z0.id)) pids.unshift(z0.id);
  const key=`${r.a}`; const cur = (S.plEntry===key && pids.includes(S.plCur)) ? S.plCur : r.a; S.plEntry=key; const start=Math.max(0,pids.indexOf(cur));
  const pages=pids.map(id=>{ const dn=placeDays(id); return placePage(zById(id), DAYS.find(d=>d.n===(dn[0]||1))); });
  const reg=plRegOf(z0.id); const ri=plGroups().findIndex(x=>x.id===(reg&&reg.id)); if(ri>=0){ S.plIdx=ri; }
  SW.place={on:(i)=>{ S.plCur=pids[i]; setDots('place', pages.length, i); const l=$('#lbl-place'); if(l) l.textContent=`${i+1}/${pids.length} · ${T(zById(pids[i]).t).replace(/\s*\(.*\)$/,'')}`; }};
  return `<div class="small muted plgrp">${esc(T(PL_GT[g]||L(g,g)))}</div>${swiper('place', pages, start)}${swNav('place')}`; };
function placePage(z, d){ const days=placeDays(z.id), pano=panoUrl(z), kid=S.kidView && z.kid;
  return `<div class="plhead"><div class="arch" ${z.f?`data-zoom="${z.id}" role="button" aria-label="${esc(T(L('Besarkan gambar','Enlarge photo')))}"`:''}>${photo(z.f,z.e,'fill',T(z.t))}</div>
    <div class="plh-t">${z.ar?`<div class="ar">${z.ar}</div>`:''}<div class="h1 sf">${esc(T(z.t))}</div>
     <div class="small muted">${days.map(n=>`<a class="daylnk" href="#day/${n}" data-go="day/${n}">${T(L('Hari','Day'))} ${n}</a>`).join(' ')}</div>
     <button class="stampbtn ${S.stamp[z.id]?'on':''}" data-stamp="${z.id}">${ic('stamp',16)} ${S.stamp[z.id]?T(L('Pasport dicop','Stamped')):T(L('Dah sampai? Cop','Here? Stamp'))}</button></div></div>
   ${z.kid?`<div class="seg kidseg"><button class="${!S.kidView?'on':''}" data-kv="0">${T(L('Dewasa','Adult'))}</button><button class="${S.kidView?'on':''}" data-kv="1">${ic('star',15)} ${T(L('Versi anak','Kids'))}</button></div>`:''}
   <p class="lead">${esc(T(kid?z.kid:z.lead))}</p>
   ${z.semak?`<div class="warnbox small">${ic('alert',16)}<div><b>${T(L('Semak dengan ustaz','Check with the ustaz'))}.</b> ${esc(T(z.semak)).slice(0,140)}${T(z.semak).length>140?'…':''}</div></div>`:''}
   <div class="pbtns"><a class="btn sm" href="${gmapsUrl(z)}" target="_blank" rel="noopener">${ic('pin',16)} Maps</a>${pano?`<a class="btn sm ghost" href="${pano}" target="_blank" rel="noopener">${ic('globe',16)} 360°</a>`:''}<button class="btn sm ghost" data-go="atlas/${d.n}/${z.id}">${ic('map',16)} Atlas</button></div>
   <button class="readmore" data-more="${z.id}">${ORN}<span class="sf">${u('readMore')}</span><i>${T(L('Fakta · Kisah · Apa nak tengok · Pengajaran','Facts · Story · What to see · Lessons'))}</i>${ic('up',18)}</button>`; }
document.addEventListener('click', e=>{ const m=e.target.closest('[data-more]'); if(!m) return; e.preventDefault(); const z=zById(m.dataset.more);
  openSheet(`<div class="sheet-h"><div class="ar">${z.ar||''}</div><div class="h2" style="margin:0">${esc(T(z.t))}</div></div>
   ${z.semak?`<div class="warnbox small">${ic('alert',16)}<div>${esc(T(z.semak))}</div></div>`:''}
   <div class="acc">${placeSections(z).map(([id,t,h],i)=>`<details ${(S.plOpen?S.plOpen===id:i===1)?'open':''} data-sec="${id}"><summary>${ORN}<span class="sf">${T(t)}</span><i class="pm"></i></summary><div class="accb">${h}</div></details>`).join('')}</div>`, {center:1}); });

/* ================= SENARAI ================= */
(function(){ const TABS=['prep','pack','leg'];
  VIEWS.check = (r) => {
    if(r.a==='final') return ckFinal(r);
    const key=`${r.a}/${r.b}`; const tab = (S.ckEntry!==key && TABS.includes(r.a)) ? r.a : (S.ck.tab||'prep'); S.ckEntry=key; const start=TABS.indexOf(tab);
    after(()=>{ $$('[data-prof]').forEach(b=>b.onclick=()=>{ const k=b.dataset.prof; S.profile[k]=!S.profile[k]; save(); render(); }); });
    CK_ADD_N=0;
    const pages=[ckPrep(tab==='prep'?r:{}), ckPack(), ckLeg(tab==='leg'?r:{})];
    if(S.ckMode==='B') after(ckDecorate);
    const names=[L('Persiapan','Preparation'),L('Barang','Packing'),L('Hari bertolak','Travel days')];
    SW.check={on:(i)=>{ S.ck.tab=TABS[i]; save(); $$('.cktabs button').forEach((b,k)=>b.classList.toggle('on',k===i)); setDots('check',3,i); const l=$('#lbl-check'); if(l) l.textContent=T(names[i]); }};
    return `<div class="ck-top">${ckModeHead()}<div class="seg cktabs">${names.map((l,i)=>`<button class="${i===start?'on':''}" data-swgo="check|${i}">${esc(T(l))}</button>`).join('')}</div></div>
     ${swiper('check', pages, start)}${swNav('check')}`;
  };
})();

/* Gambar tempat: tekan untuk besarkan dalam bingkai gerbang */
function closeZoom(){ const z=$('#zoom'); if(z){ z.classList.remove('on'); setTimeout(()=>z.remove(),180); } }
document.addEventListener('click', e=>{ const a=e.target.closest('[data-zoom]'); if(!a) return; const z=zById(a.dataset.zoom); if(!z||!z.f||!a.querySelector('.ph.has')) return; e.preventDefault(); e.stopPropagation();
  closeZoom(); const d=document.createElement('div'); d.id='zoom'; d.className='zoom'; d.setAttribute('role','dialog'); d.setAttribute('aria-modal','true');
  d.innerHTML=`<button class="mini zx" aria-label="${u('close')}">✕</button><div class="zarch"><img src="${fotoSrc(z.f)}" alt="${esc(T(z.t))}"></div>
   <div class="zcap">${z.ar?`<div class="ar">${z.ar}</div>`:''}<div class="sf">${esc(T(z.t))}</div></div>`;
  d.addEventListener('click', ()=>closeZoom()); document.body.appendChild(d); requestAnimationFrame(()=>d.classList.add('on')); }, true);
document.addEventListener('keydown', e=>{ if(e.key==='Escape') closeZoom(); });
window.addEventListener('hashchange', closeZoom);
/* Navigasi: tempat yang ditekan sentiasa dibuka; menu bawah "Jadual" buka hari semasa */
document.addEventListener('click', e=>{ const a=e.target.closest('[data-go]'); if(!a) return; const g=a.dataset.go||'';
  if(g.startsWith('place/')){ const id=g.split('/')[1]; S.plCur=id; S.plEntry=id; }
  if(g==='plan' && a.closest('#bnav')){ S.planIdx=null; S.planEntry=null; }
  if(g==='home' && a.closest('#bnav')){ window.__homeIdx=0; } }, true);
