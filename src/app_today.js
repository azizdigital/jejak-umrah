/* ============ HARI INI ============ */
function tzRefs(dt){ const v=viewTZ(); const out=[];
  if(v!==TZNAME.KSA) out.push(`${T(L('Saudi','Saudi'))} ${fmtT(dt,TZNAME.KSA)}`);
  if(v!==TZNAME.KL) out.push(`${T(L('Malaysia','Malaysia'))} ${fmtT(dt,TZNAME.KL)}`);
  return out.join(' · '); }
function actPlace(a){ const z=(a.places||[]).map(zById).filter(Boolean)[0]; return z? T(z.t) : ''; }
function zById(id){ return ZIARAH.find(z=>z.id===id); }
function dayCity(d){ return CITY[d.wx||d.city]? (d.wx||d.city) : 'makkah'; }

function ticket(x, opts={}){
  const {a,d,at}=x; const ms=at-now(); const fl=a.fl?TRIP.flights.find(f=>f.id===a.fl):null;
  const soon = S.remind && ms>0 && ms<3600e3;
  const top = fl ? `<div class="tk-route"><div><div class="lbl">${T(L('DARI','FROM'))}</div><div class="code">${fl.from}</div><div class="small">${T(fl.fromT)}</div></div>${ic('plane',26,1.8)}<div style="text-align:right"><div class="lbl">${T(L('KE','TO'))}</div><div class="code">${fl.to}</div><div class="small">${T(fl.toT)}</div></div></div>`
    : `<div class="tk-title">${esc(T(a.title))}</div>${actPlace(a)?`<div class="small tk-sub">${ic('pin',14)} ${esc(actPlace(a))}${a.places.length>1?` +${a.places.length-1}`:''}</div>`:''}`;
  return `<div class="tkt ${soon?'soon':''}">
   <div class="tk-top">
    <div class="row"><span class="lbl">${opts.label||T(L('SETERUSNYA','NEXT UP'))}</span><div class="spacer"></div><span class="pill">${ms>0?T(L('DALAM ','IN ')).toUpperCase()+countdown(ms).toUpperCase():T(L('SEKARANG','NOW'))}</span></div>
    ${top}
    <div class="tk-grid">
     <div><div class="lbl">${T(L('MASA','TIME'))}</div><div class="v">${fmtT(at)}${a.ap?'<sup>±</sup>':''}</div></div>
     <div><div class="lbl">${T(L('HARI','DAY'))}</div><div class="v">${String(d.n).padStart(2,'0')}/12</div></div>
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
    return `<div class="arow ${past?'past':''} ${isN?'next':''}" data-go="day/${d.n}"><span class="t mono">${at?fmtT(at):'—'}${a.ap&&at?'<sup>±</sup>':''}</span><span class="d">${esc(T(a.title))}${a.opt?` <span class="tag opt">${u('optional')}</span>`:''}</span></div>`; }).join('')}</div>`; }

function remindBanner(){ const x=nextAct(); if(!x||!S.remind) return ''; const ms=x.at-now(); if(ms>3600e3) return '';
  return `<div class="bell">${ic('bell',18)}<div><b>${esc(T(x.a.title))}</b> — ${T(L('dalam','in'))} ${countdown(ms)}</div></div>`; }

VIEWS.home = () => {
  const n=now(), st=tripDayNow(); const v=viewTZ(); const p=parts(n,v);
  const day = st.day || (st.pre?DAYS[0]:DAYS[11]);
  const city = st.day? dayCity(st.day) : (st.pre?'kl':'kl');
  const w = wxFor(st.day?dayCity(st.day):'makkah', st.day?st.day.date:DAYS[1].date);
  after(()=>wxRefresh([dayCity(day)]));
  const chip = st.pre ? T(L('SEBELUM BERTOLAK','BEFORE DEPARTURE')) : st.post ? T(L('SELESAI','COMPLETED')) : `${T(L('HARI','DAY'))} ${String(st.n).padStart(2,'0')}/12`;
  const where = st.day ? `${T(CITY[st.day.city==='kl'?'kl':st.day.city].t)} · ${wday(st.day.date)}, ${fmtDs(st.day.date)}` : `${wday(p.iso)}, ${fmtDs(p.iso)}`;
  const refs=[]; if(v!==TZNAME.KSA) refs.push(`${T(L('Saudi','Saudi'))} ${fmtT(n,TZNAME.KSA)}`); if(v!==TZNAME.KL) refs.push(`${T(L('Malaysia','Malaysia'))} ${fmtT(n,TZNAME.KL)}`);
  const x=nextAct();
  let body='';
  if(st.pre){
    const d1=allActs()[0]; const ms=d1.at-n; const dd=Math.floor(ms/864e5), hh=Math.floor(ms%864e5/36e5);
    body += `<div class="cdown"><div class="lbl">${T(L('MENUJU TANAH SUCI','COUNTDOWN TO THE HOLY LAND'))}</div>
      <div class="cd-n"><b>${dd}</b><span>${T(L('hari','days'))}</span><b>${hh}</b><span>${T(L('jam','hrs'))}</span></div>
      <div class="small">${T(L('Berkumpul di KLIA','Meet at KLIA'))} · ${fmtD(DAYS[0].date)} · ${fmtT(d1.at,TZNAME.KL)} (${T(L('waktu Malaysia','Malaysia time'))})</div></div>`;
    body += typeof chkHomeCards==='function' ? chkHomeCards() : '';
    body += sec(T(L('Perjalanan anda','Your journey')));
    body += tripStrip();
    if(x) body += ticket(x);
  } else if(st.post){
    const ns=Object.keys(S.stamp).length;
    body += `<div class="cdown"><div class="lbl">${T(L('ALHAMDULILLAH','ALHAMDULILLAH'))}</div><div class="cd-t">${T(L('Semoga umrah anda mabrur.','May your umrah be accepted.'))}</div><div class="small">${T(L(`${ns} tempat dicop dalam Pasport Ziarah.`,`${ns} places stamped in the Ziyarah Passport.`))}</div></div>`;
    body += sec(T(L('Imbas kembali','Look back'))) + tripStrip();
  } else {
    body += remindBanner();
    if(x) body += ticket(x);
    body += sec(T(L('Jadual hari ini','Today\'s schedule')), `<a href="#day/${st.n}" data-go="day/${st.n}">${T(L('Semua','All'))} ›</a>`) + dayActList(st.day);
    body += prayerRow(st.day.date, st.day.pray);
    const td=st.day.todo, all=[...td.b,...td.d,...td.a].length, dn=['b','d','a'].flatMap(k=>td[k].map((_,i)=>S.todo[`${st.n}${k}${i}`])).filter(Boolean).length;
    body += `<div class="card todo-mini" data-go="day/${st.n}"><div class="row"><b>${ic('check',18)} ${T(L('Apa nak buat hari ini','Today\'s to-dos'))}</b><div class="spacer"></div><span class="small mono">${dn}/${all}</span>${ic('chev',16)}</div><div class="bar" style="margin-top:8px"><i style="width:${dn/all*100}%"></i></div></div>`;
    const tm=DAYS.find(d=>d.n===st.n+1);
    if(tm) body += `<div class="esok" data-go="day/${tm.n}"><span class="lbl">${T(L('ESOK','TOMORROW'))}</span><span>${T(L('Hari','Day'))} ${tm.n} · <b>${esc(T(tm.t))}</b></span></div>`;
  }
  return `<div class="today">
   <div class="th-row"><div><div class="lbl">${esc(T(L('Assalamualaikum','Assalamu alaikum')))}${famName(S.me)&&S.family[S.me].n?`, ${esc(S.family[S.me].n)}`:''}</div><div class="th-t">${esc(where)}</div></div><div class="daychip">${chip}</div></div>
   <div class="clock"><div class="big mono">${hm12(p.h,p.mi).replace(/ (\S+)$/,'<span>$1</span>')}</div>
    <div class="small">${T(L('Waktu','Time'))} ${esc(tzLabel(v))}${refs.length?`<br><span class="mono">${refs.join(' · ')}</span>`:''}${st.day?`<br>${wxText(w)}`:''}</div></div>
   ${body}</div>${footer()}`;
};

function tripStrip(){ const st=tripDayNow();
  return `<div class="strip">${DAYS.map(d=>`<a class="sd ${st.n===d.n?'on':''} ${st.n>d.n?'done':''}" href="#day/${d.n}" data-go="day/${d.n}"><b class="mono">${d.n}</b><span>${fmtDs(d.date)}</span><i>${esc(T(CITY[d.city].t))}</i></a>`).join('')}</div>`; }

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
