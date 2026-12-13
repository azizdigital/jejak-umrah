/* ============ JADUAL: kad penerbangan & halaman penerbangan (halaman jadual dalam app_swipe.js) ============ */
const KIND_IC = ACT_KIND;

/* label kaki penerbangan: pergi · sambungan/transit · pulang */
function flLeg(f, short){ return f.leg==='out'?L('PERGI',short?'OUT':'OUTBOUND'):f.leg==='ret'?L('PULANG','RETURN'):short?L('TRANSIT','TRANSIT'):L('SAMBUNGAN','CONNECTION'); }
function flDur(f){ const m=Math.round((f.arrAt-f.at)/60000); return `${Math.floor(m/60)}${S.lang==='en'?'h':'j'} ${m%60}m`; }
function flightCard(f){ const dep=f.at, arr=f.arrAt;
  return `<div class="tkt fl" data-go="flight/${f.id}"><div class="tk-top">
    <div class="row"><span class="lbl">${esc((f.airline?f.airline+' · ':'').toUpperCase())}${esc(f.no)}</span><div class="spacer"></div><span class="pill">${T(flLeg(f))}</span></div>
    <div class="tk-route"><div><div class="code">${esc(f.from)}</div><div class="small">${esc(T(f.fromT))}</div></div>${ic('plane',24)}<div style="text-align:right"><div class="code">${esc(f.to)}</div><div class="small">${esc(T(f.toT))}</div></div></div>
    <div class="tk-grid"><div><div class="lbl">${T(L('BERLEPAS','DEPART'))}</div><div class="v">${fmtT(dep, TZNAME[f.depTz])}</div><div class="small">${fmtDs(f.date)} · ${tzAbbr(f.depTz)}</div></div>
     <div><div class="lbl">${T(L('TIBA','ARRIVE'))}</div><div class="v">${fmtT(arr, TZNAME[f.arrTz])}</div><div class="small">${fmtDs(f.arrDate)} · ${tzAbbr(f.arrTz)}</div></div>
     <div><div class="lbl">${T(L('TEMPOH','DURATION'))}</div><div class="v">${flDur(f)}</div><div class="small">${f.cls?`${T(L('kelas','class'))} ${esc(f.cls)}`:'&nbsp;'}</div></div></div>
   </div></div>`; }

const SAUDI_AP = new Set(['JED','MED','TIF','RUH','DMM','AHB','TUU','YNB','GIZ','ELQ','HAS','TIF','ULH','AJF']);
const isHome = code => (AIRPORT[code]||{}).node==='kl';
/* nasihat penerbangan diterbitkan daripada data: pergi / sambungan / pulang */
function flightTips(f){ const out=[]; const i=TRIP.flights.indexOf(f); const prev=TRIP.flights[i-1], next=TRIP.flights[i+1];
  const holy=TRIP.hotels.find(h=>h.city==='makkah'||h.city==='madinah'); const firstHoly=holy?holy.city:'makkah';
  const g=allActs().find(x=>x.a.k==='gather' && x.at && x.at<=f.at && f.at-x.at<12*3600e3);
  if(isHome(f.from)){
    if(g) out.push(L(`${T(g.a.title)}: ${fmtT(g.at,TZNAME[g.a.tz])} (${Math.round((f.at-g.at)/36e5)} jam sebelum berlepas).`,`${g.a.title.en}: ${fmtT(g.at,TZNAME[g.a.tz])} (${Math.round((f.at-g.at)/36e5)} h before departure).`));
    else out.push(L('Sampai di lapangan terbang ±4 jam sebelum berlepas — ikut arahan agensi.','Be at the airport ~4 hours before departure — follow the agency.'));
    out.push(L('Powerbank dan bateri litium hanya dalam beg kabin.','Powerbanks & lithium batteries only in cabin bags.'));
  }
  if(SAUDI_AP.has(f.to) && !SAUDI_AP.has(f.from)){
    if(firstHoly==='makkah') out.push(L('Ihram & niat sebelum melintasi miqat — dengar pengumuman dalam pesawat.','Ihram & intention before the miqat — listen for the on-board announcement.'));
    else out.push(L('Ke Madinah dahulu: tidak perlu berihram dalam pesawat. Ihram kemudian di miqat Bir Ali (Dhul Hulaifah) bila ke Makkah — ikut ustaz.','Madinah first: no ihram on this flight. Ihram later at the Bir Ali (Dhul Hulayfah) miqat on the way to Makkah — follow the ustaz.'));
    out.push(L('Selepas mendarat, jam telefon bertukar ke waktu Saudi secara automatik.','After landing your phone clock switches to Saudi time automatically.'));
  }
  if(next && !isHome(f.to) && !SAUDI_AP.has(f.to)){ const lay=Math.round((next.at-f.arrAt)/60000);
    out.push(L(`Transit di ${T(f.toT)} ±${Math.floor(lay/60)} jam ${lay%60} minit sebelum ${next.no}. Ikut papan "Transfer/Connecting flights" dan semak pintu (gate) di skrin.`,`Transit at ${f.toT.en} ~${Math.floor(lay/60)} h ${lay%60} min before ${next.no}. Follow "Transfer/Connecting flights" signs and check the gate on the screens.`));
    out.push(L('Bagasi biasanya terus ke destinasi akhir — sahkan dengan agensi. Simpan pas masuk kedua-dua penerbangan.','Checked bags usually go through to the final destination — confirm with the agency. Keep both boarding passes.')); }
  if(SAUDI_AP.has(f.from) && (isHome(f.to) || !SAUDI_AP.has(f.to))){
    out.push(L('Sampai di lapangan terbang ±3 jam sebelum berlepas.','Arrive at the airport ~3 hours before departure.'));
    const p=parts(f.at,TZNAME[f.depTz]); if(p.h<6){ const eve=addDays(f.date,-1); out.push(L(`Berlepas ${fmtT(f.at,TZNAME[f.depTz])} pada ${fmtDs(f.date)} — maknanya anda berada di lapangan terbang pada malam ${fmtDs(eve)}.`,`Departs ${fmtT(f.at,TZNAME[f.depTz])} on ${fmtDs(f.date)} — you will be at the airport on the night of ${fmtDs(eve)}.`)); }
    out.push(L('Zamzam & had bagasi: ikut peraturan syarikat penerbangan/agensi.','Zamzam & baggage: follow airline/agency rules.')); }
  if(isHome(f.to)) out.push(L(`Tiba di ${T(f.toT)} ${fmtT(f.arrAt,TZNAME[f.arrTz])} waktu ${f.arrTz==='KL'?'Malaysia':tzAbbr(f.arrTz)}.`,`Arrive at ${f.toT.en} ${fmtT(f.arrAt,TZNAME[f.arrTz])} ${f.arrTz==='KL'?'Malaysia':tzAbbr(f.arrTz)} time.`));
  if(prev && !SAUDI_AP.has(f.from) && !isHome(f.from)) out.push(L(`Penerbangan sambungan dari ${T(f.fromT)}.`,`Connecting flight from ${f.fromT.en}.`));
  return out; }
VIEWS.flight = (r) => { const f=TRIP.flights.find(x=>x.id===r.a)||TRIP.flights[0];
  if(!f) return `${hdr(T(L('Penerbangan','Flight')))}<div class="empty">${T(L('Tiada penerbangan dalam jadual.','No flights in this schedule.'))}</div>${footer()}`;
  const tips=flightTips(f);
  return `${hdr(T(L('Penerbangan','Flight'))+' '+esc(f.no))}${flightCard(f)}
   ${f.note?`<div class="warnbox small">${ic('info',16)}<div>${esc(T(f.note))}</div></div>`:''}
   ${tips.length?`${sec(T(L('Perlu tahu','Good to know')))}<div class="card"><ul class="wear">${tips.map(x=>`<li>${esc(T(x))}</li>`).join('')}</ul></div>`:''}
   ${f.cls||f.pnr?`<div class="card small muted" style="margin-top:10px">${T(L('Tiket kumpulan','Group ticket'))}${f.cls?` · ${T(L('kelas','class'))} ${esc(f.cls)}`:''}${f.pnr?` · ${esc(f.pnr)}`:''}</div>`:''}
   ${TRIP.flights.length>1?`<div class="chips" style="margin-top:12px">${TRIP.flights.map(x=>`<button class="chip ${x===f?'on':''}" data-go="flight/${x.id}">${ic('plane',13)} ${esc(x.from)}→${esc(x.to)}</button>`).join('')}</div>`:''}
   ${footer()}`; };

document.addEventListener('click', e=>{ const t=e.target.closest('[data-todo]'); if(!t) return; e.preventDefault(); const id=t.dataset.todo; S.todo[id]=!S.todo[id]; if(!S.todo[id]) delete S.todo[id]; vib(12); save();
  const on=!!S.todo[id]; const els=document.querySelectorAll(`[data-todo="${CSS.escape(id)}"]`); if(!els.length){ render(); return; } els.forEach(el=>{ el.classList.toggle('done',on); el.classList.toggle('on',on); el.setAttribute('aria-checked',on); const cb=el.querySelector('input[type=checkbox]'); if(cb) cb.checked=on; }); });
