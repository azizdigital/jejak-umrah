/* ============ JADUAL: 12 hari, butiran hari, penerbangan ============ */
const KIND_IC = {gather:'users', flight:'plane', land:'land', bus:'bus', hotel:'bed', ibadah:'moon', umrah:'kaabah', miqat:'flag', ziarah:'pin', hike:'mountain', free:'sun'};

function flightCard(f){ const dep=zdate(f.date,f.dep,f.depTz); let arrDate=f.date; let arr=zdate(arrDate,f.arr,f.arrTz); if(arr<dep){ const t=dObj(f.date); t.setUTCDate(t.getUTCDate()+1); arrDate=t.toISOString().slice(0,10); arr=zdate(arrDate,f.arr,f.arrTz); }
  const dur=Math.round((arr-dep)/60000);
  return `<div class="tkt fl" data-go="flight/${f.id}"><div class="tk-top">
    <div class="row"><span class="lbl">${f.air.toUpperCase()} · ${f.no}</span><div class="spacer"></div><span class="pill">${f.id==='out'?T(L('PERGI','OUTBOUND')):T(L('PULANG','RETURN'))}</span></div>
    <div class="tk-route"><div><div class="code">${f.from}</div><div class="small">${T(f.fromT)}</div></div>${ic('plane',24)}<div style="text-align:right"><div class="code">${f.to}</div><div class="small">${T(f.toT)}</div></div></div>
    <div class="tk-grid"><div><div class="lbl">${T(L('BERLEPAS','DEPART'))}</div><div class="v">${fmtT(dep, TZNAME[f.depTz])}</div><div class="small">${fmtDs(f.date)} · ${f.depTz==='KL'?'MYT':'KSA'}</div></div>
     <div><div class="lbl">${T(L('TIBA','ARRIVE'))}</div><div class="v">${fmtT(arr, TZNAME[f.arrTz])}</div><div class="small">${fmtDs(arrDate)} · ${f.arrTz==='KL'?'MYT':'KSA'}</div></div>
     <div><div class="lbl">${T(L('TEMPOH','DURATION'))}</div><div class="v">${Math.floor(dur/60)}j ${dur%60}m</div><div class="small">${T(L('kelas','class'))} ${f.cls}</div></div></div>
   </div></div>`; }

VIEWS.plan = () => { const st=tripDayNow();
  return `${hdr(T(L('Jadual Perjalanan','Travel Schedule')), `${esc(T(TRIP.title))} · ${esc(TRIP.agency)}`)}
   ${sec(T(L('Penerbangan','Flights')))}${TRIP.flights.map(flightCard).join('')}
   ${sec(T(L('Penginapan','Hotels')))}<div class="grid2">${TRIP.hotels.map(h=>`<div class="card htl" data-go="hotel/${h.id}"><div class="lbl">${T(CITY[h.city].t).toUpperCase()} · ${h.nights} ${T(L('MALAM','NIGHTS'))}</div><b class="sf">${esc(h.name)}</b><div class="ar small">${h.ar}</div><div class="small muted">${fmtDs(h.in)} – ${fmtDs(h.out)}</div></div>`).join('')}</div>
   ${sec(T(L('12 hari','12 days')))}
   <div class="days">${DAYS.map(d=>{ const np=new Set(d.acts.flatMap(a=>a.places||[])).size; const um=d.acts.filter(a=>a.k==='umrah'&&!a.opt).length;
     return `<a class="dayc ${st.n===d.n?'on':''} ${st.n>d.n?'done':''}" href="#day/${d.n}" data-go="day/${d.n}">
      <div class="dn"><b class="mono">${String(d.n).padStart(2,'0')}</b><span>${fmtDs(d.date)}</span><i>${wday(d.date)}</i></div>
      <div class="dt"><div class="lbl">${esc(T(d.route))}</div><b class="sf">${esc(T(d.t))}</b>
       <div class="small muted">${d.acts.length} ${T(L('aktiviti','activities'))}${np?` · ${np} ${T(L('tempat','places'))}`:''}${um?` · ${um} umrah`:''}${d.note?` · <span class="warn-t">${ic('alert',13)} ${T(L('nota','note'))}</span>`:''}</div></div>${ic('chev',18)}</a>`; }).join('')}</div>
   <div class="card small" style="margin-top:14px">${ic('info',16)} ${T(L('Aturcara tertakluk kepada perubahan oleh agensi. Masa bertanda ± ialah anggaran — tekan "Edit masa" bila ustaz umumkan masa sebenar.','The program may change. Times marked ± are estimates — tap "Edit time" when the ustaz announces the real time.'))}</div>
   ${footer()}`; };

VIEWS.day = (r) => { const d=DAYS.find(x=>x.n===+r.a)||DAYS[0]; const city=dayCity(d); const w=wxFor(city,d.date);
  after(()=>wxRefresh([city]));
  const fl = d.acts.map(a=>a.fl).filter(Boolean).map(id=>TRIP.flights.find(f=>f.id===id));
  const todoBlk=(k,t)=>`<div class="cksub">${t}</div>${d.todo[k].map((x,i)=>{ const id=`${d.n}${k}${i}`, on=!!S.todo[id]; return `<div class="ci ${on?'on':''}" data-todo="${id}"><div class="box">${on?'✓':''}</div><div class="txt">${esc(T(x))}</div></div>`; }).join('')}`;
  const n=now(); const nx=nextAct();
  const places=[...new Set(d.acts.flatMap(a=>a.places||[]))];
  return `<div class="dayhead">
    <div class="row"><span class="lbl">${T(L('HARI','DAY'))} ${String(d.n).padStart(2,'0')}/12 · ${wday(d.date).toUpperCase()}</span><div class="spacer"></div><span class="lbl">${fmtD(d.date,false).toUpperCase()}</span></div>
    <div class="dh-t sf">${esc(T(d.t))}</div><div class="small">${esc(T(d.route))}</div></div>
   ${d.note?`<div class="warnbox">${ic('alert',18)}<div>${esc(T(d.note))}</div></div>`:''}
   ${fl.map(flightCard).join('')}
   ${sec(T(L('Aktiviti','Activities')))}
   <div class="tl">${d.acts.map(a=>{ const at=actTime(a,d); const past=at&&at<n; const isN=nx&&nx.a.id===a.id;
     return `<div class="tli ${past?'past':''} ${isN?'next':''} ${a.opt?'opt':''}"><div class="tdot">${ic(KIND_IC[a.k]||'pin',16)}</div>
      <div class="tbody"><div class="row" style="align-items:flex-start"><div style="flex:1"><div class="tt mono">${at?fmtT(at):T(L('Masa belum ditetapkan','Time not set'))}${a.ap&&at?` <sup>± ${u('approx')}</sup>`:''}${S.times[a.id]?` <span class="tag">${T(L('diedit','edited'))}</span>`:''}</div>
       <b>${esc(T(a.title))}</b>${a.opt?` <span class="tag opt">${u('optional')}</span>`:''}</div>
       ${a.fl?'':`<button class="mini" data-edit="${a.id}" aria-label="${u('edit')}">${ic('edit',14)}</button>`}</div>
       ${at&&tzRefs(at)?`<div class="small muted">${tzRefs(at)}</div>`:''}
       ${a.note?`<div class="small">${esc(T(a.note))}</div>`:''}
       ${(a.places||[]).length?`<div class="pchips">${a.places.map(id=>{ const z=zById(id); return z?`<a class="pchip ${S.stamp[id]?'st':''}" href="#place/${id}" data-go="place/${id}">${S.stamp[id]?ic('stamp',12):''}${esc(T(z.t).replace(/\s*\(.*\)$/,''))}</a>`:''; }).join('')}</div>`:''}
      </div></div>`; }).join('')}</div>
   ${places.length?`<div class="grid2" style="margin-top:12px"><button class="btn ghost" data-go="atlas/${d.n}">${ic('map',18)} ${T(L('Peta hari ini','Today\'s map'))}</button><button class="btn ghost" data-go="kids/day/${d.n}">${ic('star',18)} ${T(L('Misi anak','Kids\' missions'))}</button></div>`:''}
   ${sec(T(L('Apa nak buat','What to do')))}
   <div class="card ckcard">${todoBlk('b',T(L('Sebelum','Before')))}${todoBlk('d',T(L('Semasa','During')))}${todoBlk('a',T(L('Selepas','After')))}</div>
   ${sec(T(L('Cuaca & pakaian','Weather & what to wear')))}
   <div class="card"><div class="row"><b class="mono" style="font-size:20px">${w.hi}° / ${w.lo}°</b><span class="small muted">${T(CITY[city].t)} · ${w.src==='live'?T(L('ramalan','forecast')):T(L('purata musim (luar talian)','seasonal average (offline)'))}</span></div>
    <ul class="wear">${wear(w,city).map(x=>`<li>${esc(T(x))}</li>`).join('')}</ul></div>
   ${sec(T(L('Waktu solat','Prayer times')))}${prayerRow(d.date, d.pray)}
   <div class="grid2 daynav">${d.n>1?`<button class="btn ghost" data-go="day/${d.n-1}">‹ ${T(L('Hari','Day'))} ${d.n-1}</button>`:'<span></span>'}${d.n<12?`<button class="btn ghost" data-go="day/${d.n+1}">${T(L('Hari','Day'))} ${d.n+1} ›</button>`:'<span></span>'}</div>
   ${footer()}`; };

VIEWS.flight = (r) => { const f=TRIP.flights.find(x=>x.id===r.a)||TRIP.flights[0];
  const tips = f.id==='out' ? [L('Berkumpul 4 jam sebelum berlepas (13:35 waktu Malaysia).','Meet 4 hours before departure (1:35 PM Malaysia time).'),L('Powerbank dan bateri litium hanya dalam beg kabin.','Powerbanks & lithium batteries only in cabin bags.'),L('Ihram & niat sebelum melintasi miqat — dengar pengumuman dalam pesawat.','Ihram & intention before the miqat — listen for the on-board announcement.'),L('Selepas mendarat, jam telefon bertukar ke waktu Saudi secara automatik.','After landing your phone clock switches to Saudi time automatically.')]
    : [L('Berlepas 2:25 pagi 7 Jan — maknanya anda berada di lapangan terbang pada malam 6 Jan.','Departs 2:25 AM on 7 Jan — you will be at the airport on the night of 6 Jan.'),L('Sampai ±3 jam sebelum berlepas.','Arrive ~3 hours before departure.'),L('Zamzam & had bagasi: ikut peraturan syarikat penerbangan/agensi.','Zamzam & baggage: follow airline/agency rules.'),L('Tiba di KLIA 3:55 petang waktu Malaysia.','Arrive at KLIA 3:55 PM Malaysia time.')];
  return `${hdr(T(L('Penerbangan','Flight'))+' '+f.no)}${flightCard(f)}
   ${sec(T(L('Perlu tahu','Good to know')))}<div class="card"><ul class="wear">${tips.map(x=>`<li>${esc(T(x))}</li>`).join('')}</ul></div>
   <div class="card small muted" style="margin-top:10px">${T(L('Kod tiket kumpulan: kelas','Group ticket: class'))} ${f.cls} · ${f.pnr} (${T(L('48 tempat disahkan','48 seats confirmed'))})</div>${footer()}`; };

document.addEventListener('click', e=>{ const t=e.target.closest('[data-todo]'); if(!t) return; e.preventDefault(); const id=t.dataset.todo; S.todo[id]=!S.todo[id]; if(!S.todo[id]) delete S.todo[id]; vib(12); save(); render(); });
