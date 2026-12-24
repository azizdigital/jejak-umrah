/* ============ HARI INI ============ */
function tzRefs(dt){ const v=viewTZ(); const out=[];
  if(v!==TZNAME.KSA) out.push(`${T(L('Saudi','Saudi'))} ${fmtT(dt,TZNAME.KSA)}`);
  if(v!==TZNAME.KL) out.push(`${T(L('Malaysia','Malaysia'))} ${fmtT(dt,TZNAME.KL)}`);
  return out.join(' · '); }
function actPlace(a){ const z=(a.places||[]).map(zById).filter(Boolean)[0]; return z? T(z.t) : ''; }
function zById(id){ return ZIARAH.find(z=>z.id===id) || {id, t:L(String(id),String(id)), missing:true}; }   // id tidak dikenali tidak merosakkan skrin
/* bandar untuk cuaca & solat: wx → city → pray → hotel pertama → makkah */
function dayCity(d){ for(const k of [d.wx, d.city, d.pray]) if(k && CITY[k]) return k; const h=TRIP&&TRIP.hotels[0]; return h&&CITY[h.city]?h.city:'makkah'; }
/* hari Jumaat di Tanah Suci (bukan hari perjalanan pulang/pergi di Malaysia) */
const isJumaat = d => dObj(d.date).getUTCDay()===5 && d.city!=='kl';
const jumTag = d => isJumaat(d) ? `<span class="jumaat">${T(L('SOLAT JUMAAT','JUMU\'AH'))}</span>` : '';

const flightById = id => TRIP.flights.find(f=>f.id===id) || null;
function ticket(x, opts={}){
  const {a,d,at}=x; const ms=at-now(); const fl=a.fl?flightById(a.fl):null;
  const soon = S.remind && ms>0 && ms<3600e3, imm = soon && ms<15*60e3;
  const top = fl ? `<div class="tk-route"><div><div class="lbl">${T(L('DARI','FROM'))}</div><div class="code">${fl.from}</div><div class="small">${T(fl.fromT)}</div></div>${ic('plane',26,1.8)}<div style="text-align:right"><div class="lbl">${T(L('KE','TO'))}</div><div class="code">${fl.to}</div><div class="small">${T(fl.toT)}</div></div></div>`
    : `<div class="tk-title">${esc(T(a.title))}</div>${actPlace(a)?`<div class="small tk-sub">${ic('pin',14)} ${esc(actPlace(a))}${a.places.length>1?` +${a.places.length-1}`:''}</div>`:''}`;
  return `<div class="tkt ${soon?'soon':''} ${imm?'imm':''}">
   <div class="tk-top">
    <div class="row"><span class="lbl">${opts.label||T(L('SETERUSNYA','NEXT UP'))}</span><div class="spacer"></div><span class="pill">${ms>0?T(L('DALAM ','IN ')).toUpperCase()+countdown(ms).toUpperCase():T(L('SEKARANG','NOW'))}</span></div>
    ${top}
    <div class="tk-grid">
     <div><div class="lbl">${T(L('MASA','TIME'))}</div><div class="v">${fmtT(at)}${a.ap?'<sup>±</sup>':''}</div><div class="small t2b">${tzShort(altTZ())} ${fmtT(at,altTZ())}</div></div>
     <div><div class="lbl">${T(L('HARI','DAY'))}</div><div class="v">${dayOf(d.n)}</div></div>
     <div><div class="lbl">${fl?T(L('PENERBANGAN','FLIGHT')):T(L('TARIKH','DATE'))}</div><div class="v">${fl?fl.no:fmtDs(parts(at,TZNAME.KSA).iso).toUpperCase()}</div></div>
    </div>
    ${tzRefs(at)?`<div class="small tk-ref">${ic('clock',13)} ${tzRefs(at)}</div>`:''}
   </div>
   <div class="perf"></div>
   <div class="tk-stub">
    <div class="small" style="flex:1">${esc(T(a.note||d.t))}</div>
    <div class="tk-btns">${a.t!==undefined && !fl?`<button class="btn sm ghost" data-edit="${a.id}">${ic('edit',15)} ${u('edit')}</button>`:''}<button class="btn sm" data-go="${fl?'flight/'+fl.id:'day/'+d.n}">${T(L('Butiran','Details'))}</button></div>
   </div></div>`;
}

function prayerRow(iso, city){ const p=prayerTimes(iso, city); const n=now(); const ks=['subuh','zohor','asar','maghrib','isyak'];
  const nextK = ks.find(k=>p[k].at>n);
  return `<div class="pray">${ks.map(k=>`<div class="${p[k].at<n?'past':''} ${k===nextK?'next':''}"><span>${T(PRAY_NAMES[k])}</span><b>${fmtT(p[k].at, TZNAME[CITY[city].tz])}</b></div>`).join('')}</div>
   <div class="small muted pray-note">${T(L(`Waktu ${T(CITY[city].t)} (waktu tempatan) · dikira dalam app — rujuk azan masjid`,`${T(CITY[city].t)} local time · calculated in-app — follow the mosque adhan`))}</div>`; }

function dayActList(d, compact){ const n=now(); const nx=nextAct();
  return `<div class="alist">${d.acts.map(a=>{ const at=actTime(a,d); const past=at&&at<n; const isN=nx&&nx.a.id===a.id;
    return `<div class="arow ${past?'past':''} ${isN?'next':''}" data-go="day/${d.n}"><span class="t mono">${at?fmtT(at):'—'}${a.ap&&at?'<sup>±</sup>':''}${t2(at)}</span><span class="d">${esc(T(a.title))}${a.opt?` <span class="tag opt">${u('optional')}</span>`:''}</span></div>`; }).join('')}</div>`; }

function remindBanner(){ const x=nextAct(); if(!x||!S.remind) return ''; const ms=x.at-now(); if(ms>3600e3) return '';
  return `<div class="bell">${ic('bell',18)}<div><b>${esc(T(x.a.title))}</b> — ${T(L('dalam','in'))} ${countdown(ms)}</div></div>`; }

function tripStrip(){ const st=tripDayNow();
  return `<div class="strip">${DAYS.map(d=>`<a class="sd ${st.n===d.n?'on':''} ${st.n>d.n?'done':''}" href="#day/${d.n}" data-go="day/${d.n}"><b class="mono">${d.n}</b><span>${fmtDs(d.date)}</span><i>${esc(T(cityName(d.city)))}</i></a>`).join('')}</div>`; }

/* ---------- edit masa aktiviti ---------- */
document.addEventListener('click', e=>{ const b=e.target.closest('[data-edit]'); if(!b) return; e.preventDefault(); e.stopPropagation();
  const id=b.dataset.edit; const d=DAYS.find(x=>x.acts.some(a=>a.id===id)); const a=d.acts.find(x=>x.id===id);
  const cur=S.times[id]||a.t||'';
  openSheet(`<div class="h2" style="margin-top:0">${ic('clock',20)} <span>${u('edit')}</span></div>
   <div class="card"><b>${esc(T(a.title))}</b><div class="small muted">${T(L('Hari','Day'))} ${d.n} · ${fmtD(a.d||d.date)}</div></div>
   <label class="fld"><span>${T(L(`Masa (waktu ${a.tz==='KL'?'Malaysia':'Saudi'})`,`Time (${a.tz==='KL'?'Malaysia':'Saudi'} time)`))}</span><input type="time" id="etime" value="${cur}"></label>
   <div class="small muted">${T(L('Masukkan masa yang diumumkan ustaz/agensi. Masa asal: ','Enter the time announced by the ustaz/agency. Original: '))}${a.t||'—'}${a.ap?' ('+u('approx')+')':''}</div>
   <div class="grid2" style="margin-top:14px"><button class="btn ghost" id="eReset">${T(L('Guna masa asal','Use original'))}</button><button class="btn" id="eSave">${u('save')}</button></div>`);
  $('#eSave').onclick=()=>{ const v=$('#etime').value; if(v) S.times[id]=v; else delete S.times[id]; save(); closeSheet(); render(); toast(T(L('Masa disimpan','Time saved'))); };
  $('#eReset').onclick=()=>{ delete S.times[id]; save(); closeSheet(); render(); };
});
