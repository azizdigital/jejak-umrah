/* ============ TILAWAH: tracker bacaan Al-Quran (Jejak Umrah) ============
   Kedudukan bacaan disimpan sebagai nombor ayat global (0 = belum mula, 6236 = khatam) — lihat data_quran.js.
   Unit paparan (muka surat / juz / surah & ayat) hanya cara tunjuk & rekod; progres khatam sentiasa sama.
   Data setiap profil disimpan dalam S.til.p[idProfil]; progres dari telefon lain (kod WhatsApp / QR) dalam S.til.remote. */
const QN = 6236, QPG = 604, JUZPG = QPG/30;
const QQ = Array.from({length:120}, (_,j)=>QRUB[2*(j+1)]-1);          // hujung setiap suku juz (posisi)
function qbin(arr, a){ let lo=0, hi=arr.length-1; while(lo<hi){ const m=(lo+hi+1)>>1; if(arr[m]<=a) lo=m; else hi=m-1; } return lo; }
const qPage = a => Math.min(QPG, qbin(QPAGE, Math.max(1,Math.min(QN,a)))+1);          // ms yang mengandungi ayat a
const qJuz = a => Math.min(30, qbin(QJUZ, Math.max(1,Math.min(QN,a)))+1);
const qSur = a => qbin(QSURAH.map(s=>s[0]), Math.max(1,Math.min(QN,a)));             // indeks surah 0..113
const qSA = a => { const i=qSur(a); return {s:i+1, a:a-QSURAH[i][0]+1}; };
const qGid = (s,a) => QSURAH[s-1][0]+a-1;
const qSName = (s, lang) => QSURAH[s-1][(lang||S.lang)==='en'?4:3];
/* muka surat (pecahan) yang sudah habis dibaca bila sampai ayat a */
function qPages(a){ if(a<=0) return 0; if(a>=QN) return QPG; const p=qPage(a), s=QPAGE[p-1], e=QPAGE[p]; return (p-1)+(a-s+1)/(e-s); }
const qEndOfPage = p => QPAGE[Math.max(0,Math.min(QPG,p))]-1;                          // posisi bila ms p habis
const qEndOfJuz = k => QJUZ[k]-1;
const fmtQ = x => { const n=Math.round(x*4)/4, w=Math.floor(n), f=['','¼','½','¾'][Math.round((n-w)*4)]; return (w?String(w):(f?'':'0'))+f; };
const r1 = x => { const v=Math.round(x*10)/10; return Number.isInteger(v)?String(v):v.toFixed(1); };

/* ---------- keadaan ---------- */
function TS(){ if(!S.til || typeof S.til!=='object') S.til={}; const t=S.til; t.p=t.p||{}; t.remote=t.remote||{}; if(t.tab==null) t.tab=0; return t; }
function famId(i){ const f=S.family[i]; if(!f) return 'x'; if(!f.id){ let n=i, id; do{ id='p'+n++; }while(S.family.some(g=>g&&g.id===id)); f.id=id; save(); }   /* boleh diramal: telefon lain beri id sama → progres tidak terpisah */ return f.id; }
function famIdx(id){ return S.family.findIndex(f=>f.id===id); }
function tp(id){ const t=TS(); if(!t.p[id]) t.p[id]={pos:0, start:0, log:[], unit:'pg', tg:'juz', own:10, half:true, home:4, rec:'spread', kids:{}, klog:[], kh:[]}; return t.p[id]; }
function tilWho(){ const t=TS(); let i=famIdx(t.who); if(i<0){ i=Math.min(S.me,S.family.length-1); t.who=famId(i); } return i; }
const tilName = i => famName(i) || T(L('Saya','Me'));
const todayISO = () => { const st=tripDayNow(); return parts(now(), (st.pre||st.post) ? TZNAME.KL : TZNAME.KSA).iso; };   // bukan ikut paparan masa
function isoAdd(iso, n){ const d=dObj(iso); d.setUTCDate(d.getUTCDate()+n); return d.toISOString().slice(0,10); }
const TIL_PL = [['haram',L('Masjidil Haram','Masjidil Haram')],['nabawi',L('Masjid Nabawi',"Prophet's Mosque")],['raudhah',L('Raudhah','Rawdah')],['hotel',L('Hotel','Hotel')],['bas',L('Bas','Bus')],['flight',L('Penerbangan','Flight')],['rumah',L('Rumah','Home')],['lain',L('Lain','Other')]];
const TIL_PR = ['subuh','zohor','asar','maghrib','isyak','lain'];
const plName = k => T((TIL_PL.find(x=>x[0]===k)||[0,L('—','—')])[1]);
const prName = k => k==='lain' ? T(L('Lain','Other')) : T(PRAY_NAMES[k]||L('—','—'));

/* ---------- jadual trip: hari perjalanan & bandar ---------- */
function tilTravel(d){ const k=d.acts.map(a=>a.k); return d.acts.some(a=>a.fl) || (k.includes('bus') && k.includes('hotel')); }
const tilDays = () => DAYS.map(d=>({n:d.n, date:d.date, tr:tilTravel(d), d}));
function tilCity(){ const st=tripDayNow(); return st.day ? dayCity(st.day) : 'kl'; }
function tilSuggestPl(){ const st=tripDayNow(); if(!st.day) return 'rumah'; const c=dayCity(st.day); return c==='madinah'?'nabawi':c==='makkah'?'haram':'hotel'; }
function tilPrayNow(){ const iso=todayISO(), c=tilCity(); let p; try{ p=prayerTimes(iso,c); }catch(e){ return 'lain'; } const n=now();
  const ks=['subuh','zohor','asar','maghrib','isyak'].filter(k=>p[k].at<=n); return ks.length ? ks[ks.length-1] : 'isyak'; }
function tilNextPrayers(){ const iso=todayISO(), c=tilCity(); let p; try{ p=prayerTimes(iso,c); }catch(e){ return []; } const n=now(); return ['subuh','zohor','asar','maghrib','isyak'].filter(k=>p[k].at>n); }

/* ---------- kiraan bacaan ---------- */
const entPages = e => qPages(e.b)-qPages(e.a);
function readOn(P, iso){ return P.log.filter(e=>e.d===iso).reduce((s,e)=>s+entPages(e),0); }
function readHist(P){ const h={}; P.log.forEach(e=>{ const v=entPages(e); if(v>0) h[e.d]=(h[e.d]||0)+v; }); return h; }
function streakOf(h, iso){ let n=0, d=iso; if(!(h[d]>0)) d=isoAdd(d,-1); while(h[d]>0){ n++; d=isoAdd(d,-1); } return n; }
function longestOf(h){ const ds=Object.keys(h).filter(k=>h[k]>0).sort(); let best=0, cur=0, prev=null; ds.forEach(d=>{ cur = prev && isoAdd(prev,1)===d ? cur+1 : 1; best=Math.max(best,cur); prev=d; }); return best; }
const dayW = (d,P) => P.half && d.tr ? .5 : 1;
function tilBase(P){ const W=tilDays().reduce((s,d)=>s+dayW(d,P),0);
  if(P.tg==='juz') return JUZPG; if(P.tg==='own') return Math.max(1,+P.own||10);
  if(P.tg==='half') return 302/W; return Math.max(0, QPG-qPages(P.start||0))/W; }
/* pelan hari ini + graf 12 hari */
function tilPlan(P){ const st=tripDayNow(), days=tilDays(), b=tilBase(P), iso=todayISO();
  const W=days.reduce((s,d)=>s+dayW(d,P),0), goal=b*W;
  const readTrip=days.reduce((s,d)=>s+readOn(P,d.date),0);
  if(st.pre) return {phase:'pre', base:b, target:+P.home||4, deficit:0};
  if(st.post){ const carry=Math.max(0, goal-readTrip), since=Math.round((dObj(iso)-dObj(TRIP.end))/864e5);
    const extra = P.rec==='after' && carry>0 && since<=7 ? carry/7 : 0; return {phase:'post', base:b, target:(+P.home||4)+extra, carry, deficit:0}; }
  const n=st.n, before=days.filter(d=>d.n<n), rest=days.filter(d=>d.n>=n);
  const expB=before.reduce((s,d)=>s+b*dayW(d,P),0), readB=before.reduce((s,d)=>s+readOn(P,d.date),0);
  const deficit=Math.max(0, expB-readB), remGoal=Math.max(0, goal-readB), remW=rest.reduce((s,d)=>s+dayW(d,P),0)||1;
  const tgtFor = d => P.rec==='spread' ? remGoal*dayW(d,P)/remW : P.rec==='next' && d.n===n ? b*dayW(d,P)+deficit : b*dayW(d,P);
  const missed = before.filter(d=>readOn(P,d.date) < b*dayW(d,P)-.5).map(d=>d.n);
  const bars=days.map(d=>{ const r=readOn(P,d.date); return d.n<n ? {n:d.n, v:r, k:'read'} : d.n===n ? {n:d.n, v:Math.max(r,tgtFor(d)), k:'today'} : {n:d.n, v:tgtFor(d), k:'plan'}; });
  return {phase:'trip', base:b, target:tgtFor(days.find(d=>d.n===n)), deficit, missed, bars, n}; }

/* ---------- ringkasan seorang (tempatan atau dari telefon lain) ---------- */
function tilFigs(i){ const id=famId(i), P=tp(id), R=TS().remote[id], f=S.family[i]||{}, iso=todayISO();
  const lastLocal=Math.max(0,...P.log.map(e=>e.t),...P.klog.map(e=>e.t));
  if(R && R.ts>lastLocal){ const h={}; (R.h||[]).forEach(([o,v])=>h[isoAdd(R.d0,o)]=v);
    return {src:'remote', ts:R.ts, kid:!!f.kid, pos:R.pos||0, today:h[iso]||0, target:R.tg||0, streak:streakOf(h,iso), longest:R.ls||0, mins:R.m||0, hp:R.hp||0, tp:R.tp||0, hist:h, kids:R.k||{}, kt:R.kt||0, juz:qJuz((R.pos||0)+1), unitTg:R.g||'juz'}; }
  const h=readHist(P), pl=tilPlan(P), tot=P.log.reduce((s,e)=>s+entPages(e),0);
  return {src:'local', ts:lastLocal, kid:!!f.kid, pos:P.pos, today:readOn(P,iso), target:pl.target, streak:streakOf(h,iso), longest:longestOf(h),
    mins:P.log.reduce((s,e)=>s+(+e.m||0),0), hp:P.log.filter(e=>e.pl==='haram').reduce((s,e)=>s+entPages(e),0), tp:tot, hist:h,
    kids:P.kids, kt:P.klog.filter(e=>e.d===iso).length, juz:qJuz(P.pos+1), unitTg:P.tg}; }
function kidHist(i){ const P=tp(famId(i)); const h={}; P.klog.forEach(e=>h[e.d]=(h[e.d]||0)+1); return h; }

/* ---------- tambah bacaan ---------- */
let TIL_UNDO=null;
function tilAdd(P, a, b, extra={}){ a=Math.max(0,Math.min(QN,a)); b=Math.max(0,Math.min(QN,b)); if(b<=a && !extra.note) return null;
  const e=Object.assign({id:Date.now().toString(36)+Math.random().toString(36).slice(2,5), t:Date.now(), d:todayISO(), a, b, pp:P.pos, pr:tilPrayNow(), pl:tilSuggestPl()}, extra);
  P.log.push(e); const p0=P.pos; if(a<=P.pos && b>P.pos) P.pos=b; else if(b>a && a>P.pos) e.x=1; save();   /* x = bacaan luar urutan (cth Al-Kahf hari Jumaat): dikira dalam sasaran, kedudukan khatam kekal */
  let done=0; for(let k=30;k>=1;k--) if(qEndOfJuz(k)>p0 && qEndOfJuz(k)<=P.pos){ done=k; break; }
  if(P.pos>=QN && p0<QN){ P.kh.push({d:e.d, pl:e.pl, t:e.t}); save(); setTimeout(()=>tilCelebrate('khatam', 30, e.pl),300); }
  else if(done) setTimeout(()=>tilCelebrate('juz', done, e.pl),300);
  return e; }
function tilQuick(P, unit, step){ const p=P.pos; let b=p;
  if(unit==='jz'){ let i=QQ.findIndex(x=>x>p); if(i<0) i=119; b=QQ[Math.min(119,i+step-1)]; }
  else if(unit==='sr') b=Math.min(QN,p+step);
  else b=qEndOfPage(Math.min(QPG, Math.floor(qPages(p)+1e-9)+step));
  const e=tilAdd(P,p,b,{q:1}); if(!e) return;
  TIL_UNDO={id:e.id, who:TS().who}; vib(12);
  const amt = unit==='sr' ? `+${b-p} ${T(L('ayat','ayahs'))}` : unit==='jz' ? `+${fmtQ((qPages(b)-qPages(p))/JUZPG)} juz` : `+${r1(qPages(b)-qPages(p))} ${T(L('ms','pg'))}`;
  render(); tilUndoBar(amt); }
function tilUndoBar(msg){ let el=$('#tilUndo'); if(!el){ el=document.createElement('div'); el.id='tilUndo'; el.className='til-undo'; el.setAttribute('role','status'); document.body.appendChild(el); }
  el.innerHTML=`<span>${esc(msg)} ${T(L('direkod','recorded'))}</span><button class="mini" data-tilundo>${T(L('Batal','Undo'))}</button>`; el.classList.add('on');
  clearTimeout(el._t); el._t=setTimeout(()=>{ el.classList.remove('on'); TIL_UNDO=null; },5000); }

/* ---------- sambutan juz / khatam ---------- */
function tilCelebrate(kind, k, pl){ vib([30,40,30,40,60]); const kh=kind==='khatam';
  const ov=document.createElement('div'); ov.className='til-cel'; ov.setAttribute('role','dialog'); ov.setAttribute('aria-modal','true');
  ov.innerHTML=`<div class="til-celbox">${[30,110,200,280,60,240].map((x,i)=>`<span class="sp" style="left:${x}px;animation-delay:${i*.2}s">✦</span>`).join('')}
   <div class="tile pop"><span>${kh?'':'JUZ'}</span><b class="mono">${kh?'✦':k}</b></div>
   <div class="h-c">${kh?T(L('Khatam Al-Quran!','Khatam of the Quran!')):T(L(`Juz ${k} selesai!`,`Juz ${k} complete!`))}</div>
   <div class="small">${kh?T(L('Alhamdulillah. Semoga diterima Allah.','Alhamdulillah. May Allah accept it.')):T(L(`${k} daripada 30`,`${k} of 30`))}${pl?` · ${T(L('dibaca di','read at'))} ${esc(plName(pl))}`:''}</div>
   <div class="row" style="margin-top:14px;justify-content:center"><button class="btn" data-tilcard="${kh?'kh':'juz'}">${T(L('Kad kongsi','Share card'))}</button><button class="btn ghost" data-tilcelx>${u('close')}</button></div></div>`;
  document.body.appendChild(ov); setTimeout(()=>ov.classList.add('on'),20); }

/* ---------- komponen ---------- */
const tilRing = (v, max, num, unitTxt) => { const C=326.73, f=max>0?Math.min(1,v/max):0;
  return `<div class="til-ring"><svg width="112" height="112" viewBox="0 0 124 124" aria-hidden="true"><circle cx="62" cy="62" r="52" fill="none" stroke="rgba(244,236,221,.18)" stroke-width="10"/>${f>0?`<circle cx="62" cy="62" r="52" fill="none" stroke="var(--goldl)" stroke-width="10" stroke-linecap="round" stroke-dasharray="${(f*C).toFixed(1)} ${C}" transform="rotate(-90 62 62)"/>`:''}</svg><div><b class="mono">${num}</b><span>${unitTxt}</span></div></div>`; };
const unitSeg = (cur, attr) => `<div class="til-us">${[['pg',L('Muka surat','Page')],['jz',L('Juz','Juz')],['sr',L('Surah & ayat','Surah & ayah')]].map(([k,l])=>`<button class="${cur===k?'on':''}" ${attr}="${k}">${esc(T(l))}</button>`).join('')}</div>`;
function tilWhoBar(){ const wi=tilWho(); if(S.family.length<2) return `<div class="til-who"><span class="lbl">${esc(tilName(wi))}</span><div class="spacer"></div><a class="iconbtn" href="#keluarga" data-go="keluarga" aria-label="${T(L('Tukar nama','Rename'))}">${ic('edit',20)}</a><a class="iconbtn" href="#tilawah/keluarga" data-go="tilawah/keluarga" aria-label="${T(L('Keluarga','Family'))}">${ic('users',22)}</a></div>`;
  return `<div class="til-who"><div class="chips">${S.family.map((f,i)=>f.kid?`<button class="chip" data-go="tilawah/anak/${famId(i)}">${esc(tilName(i))} ★</button>`:`<button class="chip ${i===wi?'on':''}" data-tilwho="${famId(i)}">${esc(tilName(i))}</button>`).join('')}</div>
    <a class="iconbtn" href="#keluarga" data-go="keluarga" aria-label="${T(L('Tukar nama','Rename'))}">${ic('edit',20)}</a><a class="iconbtn" href="#tilawah/keluarga" data-go="tilawah/keluarga" aria-label="${T(L('Keluarga','Family'))}">${ic('users',22)}</a></div>`; }
function unitVals(P, unit, pl, todayPg){ const nx=Math.min(QN,P.pos+1), pg=qPage(nx), jz=qJuz(nx), sa=qSA(nx);
  if(unit==='jz'){ const js=qPages(QJUZ[jz-1]-1); return {num:fmtQ(todayPg/JUZPG), unitTxt:`/ ${fmtQ(pl.target/JUZPG)} juz`, big:`Juz ${jz}`, sub:T(L(`Dah ${fmtQ((qPages(P.pos)-js)/JUZPG)} juz · buka ms ${pg}`,`${fmtQ((qPages(P.pos)-js)/JUZPG)} juz done · open p. ${pg}`)), btn:[['+¼',1],['+½',2],['+1',4]], note:T(L('juz','juz'))}; }
  if(unit==='sr'){ const apg=(QPAGE[Math.min(QPG,pg+9)]-QPAGE[pg-1])/Math.min(10,QPG-pg+1), ta=P.log.filter(e=>e.d===todayISO()).reduce((s,e)=>s+e.b-e.a,0);
    return {num:String(ta), unitTxt:`/ ${Math.round(pl.target*apg)} ${T(L('ayat','ayahs'))}`, big:`${sa.s}:${sa.a}`, sub:`${esc(qSName(sa.s))} ${T(L('ayat','ayah'))} ${sa.a} · ${T(L('ms','p.'))} ${pg}`, btn:[['+5',5],['+10',10],['+20',20]], note:T(L('ayat','ayahs'))}; }
  return {num:String(Math.round(todayPg)), unitTxt:`/ ${Math.round(pl.target)} ${T(L('ms','pg'))}`, big:`${T(L('ms','p.'))} ${pg}`, sub:T(L(`Juz ${jz} · ${Math.round(qPages(qEndOfJuz(jz))-qPages(P.pos))} ms lagi`,`Juz ${jz} · ${Math.round(qPages(qEndOfJuz(jz))-qPages(P.pos))} pages left`)), btn:[['+1',1],['+5',5],['+10',10]], note:T(L('muka surat','pages'))}; }
function tilNextLine(P, pl, todayPg){ const rem=Math.max(0,pl.target-todayPg), np=tilNextPrayers();
  if(P.pos>=QN) return T(L('Khatam! Tekan "Mula khatam baru" bila sedia.','Khatam! Tap "Start a new khatam" when ready.'));
  if(rem<.5) return T(L('Sasaran hari ini tercapai — alhamdulillah.',"Today's target reached — alhamdulillah."));
  if(np.length) return T(L(`Seterusnya: ${Math.ceil(rem/np.length)} ms selepas ${T(PRAY_NAMES[np[0]])}`,`Next: ${Math.ceil(rem/np.length)} pg after ${T(PRAY_NAMES[np[0]])}`));
  return T(L(`Baki hari ini: ${Math.ceil(rem)} ms`,`Left today: ${Math.ceil(rem)} pg`)); }
function tilRange(e, unit){ if(e.b<=e.a) return ''; const x=qSA(e.a+1), y=qSA(e.b);
  if(unit==='sr') return x.s===y.s ? `${x.s}:${x.a}–${y.a}` : `${x.s}:${x.a}–${y.s}:${y.a}`;
  const p1=qPage(e.a+1), p2=qPage(e.b); return `${T(L('ms','p.'))} ${p1}${p2>p1?'–'+p2:''}`; }
function notePos(e, unit){ const a=Math.max(1,Math.min(QN,e.b||e.a+1)), x=qSA(a); return unit==='sr' ? `${x.s}:${x.a}` : `${T(L('ms','p.'))} ${qPage(a)}`; }
const fmtMin = m => { m=Math.round(m||0); return m>=60 ? `${Math.floor(m/60)}${T(L('j','h'))} ${m%60}m` : `${m} min`; };
const tlab = (t,x='') => `<span class="lbl">${t}</span>${x}`;
function heatCls(v){ return v<=0?'hc':v<5?'hc hx1':v<12?'hc hx2':v<20?'hc hx3':'hc hx4'; }

/* ================= SKRIN ================= */
VIEWS.tilawah = (r) => {
  if(!F('til')) return VIEWS.home({});
  if(r.a==='rekod') return tilRekod(r);
  if(r.a==='sasaran') return tilSasaran();
  if(r.a==='keluarga') return tilKeluarga();
  if(r.a==='kad') return tilKad(r);
  if(r.a==='anak') return tilAnak(r);
  if(r.a==='kongsi') return tilKongsi(r);
  if(r.a==='imbas') return tilImbas();
  const wi=tilWho(), id=famId(wi), P=tp(id), t=TS();
  if(S.family[wi] && S.family[wi].kid) return tilAnak({b:id});
  const unit=P.unit, pl=tilPlan(P), todayPg=readOn(P,todayISO()), U=unitVals(P,unit,pl,todayPg), tab=t.tab||0, st=tripDayNow();
  const pct=Math.floor(qPages(P.pos)/QPG*100), doneJuz=Array.from({length:30},(_,k)=>P.pos>=qEndOfJuz(k+1)).filter(Boolean).length;
  const dayLbl = st.day ? `${T(L('Hari','Day'))} ${st.n} · ${esc(T(CITY[dayCity(st.day)].t))}` : st.pre ? T(L('Sebelum bertolak','Before departure')) : T(L('Selepas umrah','After umrah'));
  const pill = pl.deficit>.5 && P.rec!=='after' ? T(L(`PELAN PULIH · ${Math.round(pl.target)}/HARI`,`CATCH-UP · ${Math.round(pl.target)}/DAY`)) : T(L(`SASARAN · ${Math.round(pl.target)} MS/HARI`,`TARGET · ${Math.round(pl.target)} PG/DAY`));
  const tm=t.timer, secs=tm?Math.floor((Date.now()-tm.s)/1000):0;
  after(tilTick);
  let body='';
  if(tab===0) body=`
    <div class="til-unit">${tlab(T(L('Unit','Unit')))}${unitSeg(unit,'data-tilunit')}</div>
    <div class="til-card">
      <div class="til-c1"><div class="row"><span class="lbl gl">${dayLbl}</span><div class="spacer"></div><a class="pill" href="#tilawah/sasaran" data-go="tilawah/sasaran">${pill}</a></div>
        <div class="row til-main">${tilRing(todayPg, pl.target, U.num, U.unitTxt)}<div class="til-sm"><span class="lbl gl">${P.pos>=QN?T(L('Selesai','Complete')):T(L('Sambung di','Continue at'))}</span><b class="mono">${P.pos>=QN?'✦ 30/30':U.big}</b><span>${P.pos>=QN?T(L('Khatam Al-Quran','Khatam of the Quran')):U.sub}</span></div></div></div>
      <div class="perf"></div>
      <div class="til-c2"><div class="row small"><span>${T(L('Khatam','Khatam'))} <b class="mono">${pct}%</b></span><div class="spacer"></div><span>${doneJuz}/30 juz${P.kh.length?` · ${T(L('khatam','khatam'))} ×${P.kh.length}`:''}</span></div><div class="til-bar"><i style="width:${pct}%"></i></div></div>
    </div>
    ${P.pos>=QN ? `<button class="btn" style="width:100%" data-tilnew>${T(L('Mula khatam baru','Start a new khatam'))}</button>`
     : `<div class="til-qb">${U.btn.map(([l,s])=>`<button data-tilq="${s}">${l}</button>`).join('')}<a class="go" href="#tilawah/rekod" data-go="tilawah/rekod">${T(L('Rekod…','Log…'))}</a></div>`}
    <div class="til-timer">${ic('clock',22)}<b class="mono" id="tilClock">${String(Math.floor(secs/60)).padStart(2,'0')}:${String(secs%60).padStart(2,'0')}</b><button class="btn ${tm?'stop':''}" data-tiltimer>${tm?T(L('Tamat','Stop')):T(L('▶ Mula','▶ Start'))}</button></div>
    <div class="small muted til-next">${esc(tilNextLine(P,pl,todayPg))}</div>`;
  else if(tab===1) body=tilPeta(P, pct);
  else body=tilCatatan(P);
  return `<div class="til-top">${tilWhoBar()}<div class="seg">${[L('Baca','Read'),L('Peta','Map'),L('Catatan','Notes')].map((l,i)=>`<button class="${i===tab?'on':''}" data-tiltab="${i}">${esc(T(l))}</button>`).join('')}</div></div>
   <div class="til-body"><div class="in">${body}</div></div>`;
};
function tilTick(){ clearInterval(window.TIL_IV); if(!TS().timer) return; window.TIL_IV=setInterval(()=>{ const el=$('#tilClock'), tm=TS().timer; if(!el||!tm){ clearInterval(window.TIL_IV); return; } const s=Math.floor((Date.now()-tm.s)/1000); el.textContent=`${String(Math.floor(s/60)).padStart(2,'0')}:${String(s%60).padStart(2,'0')}`; },1000); }

function tilPeta(P, pct){ const nxj=qJuz(Math.min(QN,P.pos+1)), h=readHist(P), iso=todayISO();
  const days=Object.keys(h).filter(d=>d<=iso && d>isoAdd(iso,-7)), first=Object.keys(h).sort()[0], span=first?Math.min(7, Math.round((dObj(iso)-dObj(first))/864e5)+1):7, avg=days.length? days.reduce((s,d)=>s+h[d],0)/span : 0;
  const left=QPG-qPages(P.pos), eta = avg>0 && P.pos<QN ? fmtD(isoAdd(iso, Math.ceil(left/avg)), false) : '—';
  return `<div class="til-grid">${Array.from({length:30},(_,i)=>{ const k=i+1, done=P.pos>=qEndOfJuz(k), cur=!done&&k===nxj;
      const f=cur? (qPages(P.pos)-qPages(QJUZ[k-1]-1))/(qPages(qEndOfJuz(k))-qPages(QJUZ[k-1]-1)) : 0;
      return `<div class="jz ${done?'done':''} ${cur?'now':''}" title="Juz ${k}"><span>${k}</span>${cur?`<i style="width:${Math.round(f*100)}%"></i>`:''}</div>`; }).join('')}</div>
   <div class="til-stats"><div><b class="mono">${pct}%</b><span>${T(L('khatam','khatam'))}</span></div><div><b class="mono">${Math.round(left)}</b><span>${T(L('ms lagi','pages left'))}</span></div><div><b class="mono">${streakOf(h,iso)}</b><span>${T(L('hari berturut','day streak'))}</span></div></div>
   <div class="card small" style="margin-top:10px"><div class="row"><span>${T(L('Jangkaan khatam (ikut purata 7 hari)','Expected khatam (7-day average)'))}</span><div class="spacer"></div><b class="mono">${eta}</b></div>
    <div class="row" style="margin-top:4px"><span>${T(L('Purata sehari','Daily average'))}</span><div class="spacer"></div><b class="mono">${r1(avg)} ${T(L('ms','pg'))}</b></div></div>
   <a class="btn ghost" style="width:100%;margin-top:10px" href="#tilawah/kad" data-go="tilawah/kad">${T(L('Kad juz & khatam · kongsi →','Juz & khatam card · share →'))}</a>`; }

function tilCatatan(P){ const iso=todayISO(), unit=P.unit; const td=P.log.filter(e=>e.d===iso && e.b>e.a).slice().reverse();
  const notes=P.log.filter(e=>e.note && (!S.tilFav || e.fav)).slice().reverse();
  return `${sec(T(L('Sesi hari ini','Today\'s sessions')), td.length?`${r1(readOn(P,iso))} ${T(L('ms','pg'))}`:'')}
   ${td.length?`<div class="card til-ses">${td.map(e=>`<div class="ses"><span class="mono pr">${esc(prName(e.pr))}</span><span class="d">${esc(plName(e.pl))}<br><span class="small muted">${tilRange(e,unit)}${e.x?` · ${T(L('luar urutan','out of order'))}`:''}${e.m?` · ${fmtMin(e.m)}`:''}${e.q?` · ${T(L('cepat','quick'))}`:''}</span></span><b class="mono">${r1(entPages(e))}</b><button class="mini" data-tildel="${e.id}" aria-label="${T(L('Padam','Delete'))}">${ic('trash',13)}</button></div>`).join('')}</div>`
     :`<div class="empty small">${T(L('Belum ada bacaan direkod hari ini.','No reading logged today yet.'))}</div>`}
   ${sec(T(L('Jurnal tadabbur','Reflection journal')), `<button class="chip ${S.tilFav?'on':''}" data-tilfav style="min-height:30px">♡ ${T(L('Ditanda','Marked'))}</button>`)}
   ${notes.length?notes.map(e=>`<div class="til-note"><span class="lbl">${T(L('Tadabbur','Reflection'))} · ${notePos(e,unit)} · ${esc(prName(e.pr))} · ${fmtDs(e.d)}${e.fav?' · ♡':''}</span><div class="q">“${esc(e.note)}”</div></div>`).join('')
     :`<div class="empty small">${T(L('Tulis ayat yang menyentuh hati atau apa yang terasa — ia kekal dalam telefon ini.','Write an ayah that moved you or what you felt — it stays on this phone.'))}</div>`}
   <button class="btn ghost" style="width:100%;margin-top:8px" data-tilnote>+ ${T(L('Nota tadabbur','Reflection note'))}</button>`; }

/* ---------- Rekod bacaan ---------- */
let RK=null;
function rkInit(P){ const nx=Math.min(QN,P.pos+1), sa=qSA(nx); const t=TS();
  RK={unit:P.unit, to:Math.min(QPG,qPage(nx)), jq:0, s:sa.s, a1:sa.a, a2:Math.min(QSURAH[sa.s-1][1], sa.a+9), pr:tilPrayNow(), pl:tilSuggestPl(), m:t.lastMin||'', note:'', fav:false}; t.lastMin=null; }
function rkRange(P){ const p=P.pos;
  if(RK.unit==='jz'){ const k=qJuz(Math.min(QN,p+1)); const ends=[1,2,3,4].map(q=> q===4 ? qEndOfJuz(k) : QQ[(k-1)*4+q-1]); const b=ends[RK.jq]; return {a:p, b:Math.max(p,b), k, ends}; }
  if(RK.unit==='sr'){ const n=QSURAH[RK.s-1][1]; const a1=Math.max(1,Math.min(n,+RK.a1||1)), a2=Math.max(a1,Math.min(n,+RK.a2||a1)); return {a:qGid(RK.s,a1)-1, b:qGid(RK.s,a2)}; }
  return {a:p, b:Math.max(p, qEndOfPage(RK.to))}; }
function tilRekod(r){ const wi=tilWho(), P=tp(famId(wi)); if(!RK || TS().rkNew){ TS().rkNew=false; rkInit(P); }
  const R=rkRange(P), cnt=qPages(R.b)-qPages(R.a), nx=Math.min(QN,P.pos+1);
  let amt='';
  if(RK.unit==='jz'){ const js=qPages(QJUZ[R.k-1]-1);
    amt=`<div class="small muted">${T(L(`Juz ${R.k} — sampai mana dah dibaca?`,`Juz ${R.k} — how far have you read?`))}</div>
     <div class="til-q4">${['¼','½','¾',T(L('Penuh','Full'))].map((l,q)=>`<button class="chip ${RK.jq===q?'on':''}" data-rkjq="${q}" ${R.ends[q]<=P.pos?'disabled':''}>${l}</button>`).join('')}</div>
     <div class="small muted">${T(L(`Sudah dibaca: ${fmtQ((qPages(P.pos)-js)/JUZPG)} juz. Suku juz ≈ 5 muka surat; sempadan ikut tanda hizb dalam mushaf.`,`Already read: ${fmtQ((qPages(P.pos)-js)/JUZPG)} juz. A quarter juz ≈ 5 pages; boundaries follow the hizb marks in the mushaf.`))}</div>`; }
  else if(RK.unit==='sr'){ const n=QSURAH[RK.s-1][1];
    amt=`<label class="fld"><span>${T(L('Surah','Surah'))}</span><select data-rk="s">${QSURAH.map((s,i)=>`<option value="${i+1}" ${RK.s===i+1?'selected':''}>${i+1} · ${esc(qSName(i+1))}</option>`).join('')}</select></label>
     <div class="til-2"><label class="fld"><span>${T(L('Dari ayat','From ayah'))}</span><input data-rk="a1" inputmode="numeric" value="${RK.a1}"></label><label class="fld"><span>${T(L('Hingga ayat','To ayah'))} (≤${n})</span><input data-rk="a2" inputmode="numeric" value="${RK.a2}"></label></div>
     <div class="small muted" id="rkNote">${rkNote(R,P)}</div>`; }
  else amt=`<div class="row small muted"><span>${T(L('Mula dari','Starting at'))} <b class="mono">${T(L('ms','p.'))} ${qPage(nx)}</b>${qPages(P.pos)%1>0?` (${T(L('separuh','partly read'))})`:''}</span><div class="spacer"></div><span>Juz ${qJuz(nx)}</span></div>
     <div class="row til-step"><button class="st" data-rkstep="-1" aria-label="${T(L('Kurang','Less'))}">−</button><div><span class="lbl">${T(L('Sampai muka surat','Up to page'))}</span><b class="mono">${RK.to}</b></div><button class="st" data-rkstep="1" aria-label="${T(L('Tambah','More'))}">+</button></div>`;
  return `<div class="h1">${T(L('Rekod bacaan','Log reading'))}</div><div class="sub1">${esc(tilName(wi))}</div>
   ${tlab(T(L('Rekod ikut','Log by')))}${unitSeg(RK.unit,'data-rkunit')}
   <div class="small muted">${T(L('Pilihan ini disimpan ikut profil. Semua unit dikira ke progres khatam yang sama.','Saved per profile. Every unit counts toward the same khatam progress.'))}</div>
   <div class="card" style="margin-top:10px">${amt}<div class="til-cnt" id="rkCnt">= <b>${r1(cnt)} ${T(L('muka surat','pages'))}</b> ${T(L('sesi ini','this session'))}</div></div>
   ${tlab(T(L('Selepas solat','After prayer')),`<div class="chips">${TIL_PR.map(k=>`<button class="chip ${RK.pr===k?'on':''}" data-rkpr="${k}">${esc(prName(k))}</button>`).join('')}</div>`)}
   ${tlab(T(L('Di mana','Where')),`<div class="chips">${TIL_PL.map(([k,l])=>`<button class="chip ${RK.pl===k?'on':''}" data-rkpl="${k}">${esc(T(l))}</button>`).join('')}</div>`)}
   <div class="small muted" style="margin:-4px 0 8px">${T(L('Lokasi dicadang ikut jadual hari ini.','Location suggested from today\'s schedule.'))}</div>
   <label class="fld"><span>${T(L('Masa membaca (minit)','Reading time (minutes)'))}</span><input data-rk="m" inputmode="numeric" value="${esc(RK.m)}" placeholder="${T(L('cth 15 — pemasa isi sendiri','e.g. 15 — the timer fills this'))}"></label>
   <label class="fld"><span>${T(L('Jurnal tadabbur (pilihan)','Reflection journal (optional)'))}</span><textarea data-rk="note" rows="3" placeholder="${T(L('Ayat yang menyentuh hati, atau apa yang terasa hari ini…','An ayah that moved you, or what you felt today…'))}">${esc(RK.note)}</textarea></label>
   <div class="chips"><button class="chip ${RK.fav?'on':''}" data-rkfav>♡ ${T(L('Tanda bacaan ini','Mark this reading'))}</button><button class="chip" data-go="gifts/titip">+ ${T(L('Doa titipan','Prayer requests'))}</button></div>
   <button class="btn" style="width:100%;margin-top:12px" data-rksave id="rkSave">${T(L('Simpan','Save'))} · +${r1(cnt)} ${T(L('ms','pg'))}</button>${footer()}`; }
function rkNote(R,P){ const s=T(L(`App kira: ≈ ms ${qPage(R.a+1)}–${qPage(R.b)}.`,`Calculated: ≈ p. ${qPage(R.a+1)}–${qPage(R.b)}.`)); const nx=qSA(Math.min(QN,P.pos+1));
  return R.a>P.pos ? s+' '+T(L(`Bacaan luar urutan (cth Al-Kahf hari Jumaat): dikira dalam sasaran harian, kedudukan khatam kekal di ${nx.s}:${nx.a}.`,`Out-of-order reading (e.g. Al-Kahf on Friday): counts toward the daily target; khatam position stays at ${nx.s}:${nx.a}.`)) : s; }
function rkRefresh(){ const P=tp(famId(tilWho())), R=rkRange(P), c=qPages(R.b)-qPages(R.a);
  const a=$('#rkCnt'); if(a) a.innerHTML=`= <b>${r1(c)} ${T(L('muka surat','pages'))}</b> ${T(L('sesi ini','this session'))}`;
  const b=$('#rkSave'); if(b) b.textContent=`${T(L('Simpan','Save'))} · +${r1(c)} ${T(L('ms','pg'))}`; const n=$('#rkNote'); if(n) n.textContent=rkNote(R,P); }

/* ---------- Sasaran & pelan pulih ---------- */
function tilSasaran(){ const wi=tilWho(), P=tp(famId(wi)), pl=tilPlan(P), days=tilDays(), W=days.reduce((s,d)=>s+dayW(d,P),0);
  const opts=[['khatam',L('Khatam 30 juz','Full khatam (30 juz)'),L(`${Math.round(QPG-qPages(P.start||0))} ms dalam ${days.length} hari`,`${Math.round(QPG-qPages(P.start||0))} pages in ${days.length} days`)],
    ['juz',L('1 juz sehari','1 juz a day'),L(`${days.length} juz sepanjang trip`,`${days.length} juz over the trip`)],
    ['half',L('Separuh khatam','Half khatam'),L('15 juz, 302 ms','15 juz, 302 pages')],
    ['own',L('Sasaran sendiri','Own target'),L('Tetapkan muka surat sehari','Set pages per day')]];
  const baseOf=k=>{ const q=Object.assign({},P,{tg:k}); return tilBase(q); };
  const trd=days.filter(d=>d.tr).map(d=>d.n).join(', ');
  const b=pl.base, perDay=Math.round(b);
  const notes={spread:L('Baki dibahagi sama rata pada hari yang tinggal. Paling ringan.','The shortfall is spread evenly over the remaining days. Lightest.'),
    next:L('Semua baki masuk hari ini/esok. Sesuai kalau hari itu lapang.','The whole shortfall goes into today/the next day. Good when that day is free.'),
    after:L('Sasaran trip kekal. Baki dibawa ke minggu pertama di rumah.','Trip targets stay. The shortfall moves to your first week at home.')};
  let rec='';
  if(pl.phase==='trip'){ const mx=Math.max(1,...pl.bars.map(x=>x.v));
    rec=`<div class="small">${pl.deficit>.5?T(L(`Tertinggal <b>${Math.round(pl.deficit)} ms</b> (Hari ${pl.missed.join(', ')}). Bagaimana nak tampung?`,`Behind by <b>${Math.round(pl.deficit)} pages</b> (Day ${pl.missed.join(', ')}). How to catch up?`)):T(L('Tiada tunggakan setakat ini. Pilih cara tampung jika tertinggal nanti:','Nothing missed so far. Choose how to catch up if you fall behind:'))}</div>
     <div class="seg">${['spread','next','after'].map((k,i)=>`<button class="${P.rec===k?'on':''}" data-tilrec="${k}">${esc(T([L('Agih rata','Spread'),L('Esok sahaja','Next day'),L('Lepas balik','After trip')][i]))}</button>`).join('')}</div>
     <div class="small muted">${esc(T(notes[P.rec]))}</div>
     <div class="card til-bars"><div class="bw-row">${pl.bars.map(x=>`<div class="bw"><span>${Math.round(x.v)}</span><i class="${x.k}" style="height:${Math.max(4,Math.round(x.v/mx*92))}px"></i><span>${x.n}</span></div>`).join('')}</div>
      <div class="row small muted" style="gap:12px;margin-top:6px"><span><i class="lg read"></i>${T(L('Dibaca','Read'))}</span><span><i class="lg today"></i>${T(L('Hari ini','Today'))}</span><span><i class="lg plan"></i>${T(L('Sasaran','Target'))}</span></div></div>`; }
  else rec=`<div class="small muted">${pl.phase==='pre'?T(L('Pelan pulih bermula pada Hari 1 trip.','The catch-up plan starts on Day 1 of the trip.')):T(L('Trip selesai.','Trip finished.'))+(pl.carry>.5?' '+T(L(`Baki trip ${Math.round(pl.carry)} ms.`,`Trip shortfall ${Math.round(pl.carry)} pages.`)):'')}</div>
     <div class="seg">${['spread','next','after'].map((k,i)=>`<button class="${P.rec===k?'on':''}" data-tilrec="${k}">${esc(T([L('Agih rata','Spread'),L('Esok sahaja','Next day'),L('Lepas balik','After trip')][i]))}</button>`).join('')}</div>`;
  return `<div class="h1">${T(L('Sasaran & pelan pulih','Target & catch-up plan'))}</div><div class="sub1">${esc(tilName(wi))}</div>
   ${tlab(T(L(`Sasaran sepanjang trip (${days.length} hari)`,`Target for the trip (${days.length} days)`)))}
   ${opts.map(([k,t,d])=>`<button class="til-tg ${P.tg===k?'on':''}" data-tiltg="${k}"><span class="rd"></span><span class="tx"><b>${esc(T(t))}</b><span class="small muted">${esc(T(d))}</span></span><b class="mono">${k==='own'?Math.round(+P.own||10):'≈'+Math.round(baseOf(k))}/${T(L('hari','day'))}</b></button>`).join('')}
   ${P.tg==='own'?`<label class="fld"><span>${T(L('Muka surat sehari','Pages per day'))}</span><input data-tilown inputmode="numeric" value="${esc(P.own)}"></label>`:''}
   <div class="til-sum"><div><span class="lbl gl">${T(L('Sehari','Per day'))}</span><b class="mono">${perDay}</b><span>${T(L('muka surat','pages'))}</span></div><div><span class="lbl gl">${T(L('Setiap solat','Per prayer'))}</span><b class="mono">${Math.ceil(b/5)}</b><span>${T(L('ms × 5 waktu','pg × 5 prayers'))}</span></div><div><span class="lbl gl">${T(L('Anggaran','About'))}</span><b class="mono">${Math.round(b*2.6)}</b><span>${T(L('minit sehari','min a day'))}</span></div></div>
   <label class="til-ck"><input type="checkbox" data-tilhalf ${P.half?'checked':''}> ${T(L(`Hari perjalanan (Hari ${trd}) — sasaran separuh`,`Travel days (Day ${trd}) — half target`))}</label>
   <label class="til-ck"><input type="checkbox" data-tilstartck ${P.start>0?'checked':''}> ${T(L('Dah mula baca sebelum trip — sambung dari ms','Started before the trip — continue from page'))} <input class="til-num" data-tilstart inputmode="numeric" value="${P.start>0?qPage(P.start+1):1}"></label>
   ${tlab(T(L('Unit paparan','Display unit')))}${unitSeg(P.unit,'data-tilunit')}
   ${sec(T(L('Pelan pulih','Catch-up plan')))}${rec}
   ${sec(T(L('Selepas balik','After returning')))}
   <div class="card row"><span class="spacer small">${T(L('Sasaran harian di rumah','Daily target at home'))}<br><span class="muted">${T(L('Tracker terus berjalan selepas trip; kalendar bulanan ganti strip 12 hari.','The tracker keeps going after the trip; a monthly calendar replaces the 12-day strip.'))}</span></span>
    <button class="mini" data-tilhome="-1">−</button><b class="mono" style="min-width:52px;text-align:center">${+P.home||4} ${T(L('ms','pg'))}</b><button class="mini" data-tilhome="1">+</button></div>${footer()}`; }

/* ---------- Keluarga ---------- */
function tilKeluarga(){ const iso=todayISO(), F=S.family.map((f,i)=>({i, f, x:tilFigs(i)})).filter(o=>typeof restricted!=='function' || !restricted() || o.i===S.me), me=tilName(S.me), st=tripDayNow();
  const famToday=F.filter(o=>!o.f.kid).reduce((s,o)=>s+o.x.today,0);
  const since=F.filter(o=>!o.f.kid).reduce((s,o)=>s+Object.entries(o.x.hist).filter(([d])=>d>=TRIP.start).reduce((a,[,v])=>a+v,0),0);
  const H={}; F.forEach(o=>{ const h=o.f.kid?{}:o.x.hist; Object.entries(h).forEach(([d,v])=>H[d]=(H[d]||0)+v); });
  const view=S.tilCal||((st.pre||st.post)?'mon':'trip'); let cells='', mon=iso.slice(0,7);
  if(view==='trip') cells=tilDays().map(d=>`<div class="${heatCls(H[d.date]||0)}" title="${d.date}">${d.n}</div>`).join('');
  else { const [y,m]=mon.split('-').map(Number), first=new Date(Date.UTC(y,m-1,1,12)).getUTCDay(), nd=new Date(Date.UTC(y,m,0)).getUTCDate();
    cells=Array.from({length:first},()=>'<div class="hc hx0"></div>').join('')+Array.from({length:nd},(_,k)=>{ const d=`${mon}-${String(k+1).padStart(2,'0')}`; return `<div class="${d>iso?'hc':heatCls(H[d]||0)}">${k+1}</div>`; }).join(''); }
  const longest=Math.max(0,...F.map(o=>o.x.longest)), mins=F.reduce((s,o)=>s+o.x.mins,0), tot=F.reduce((s,o)=>s+o.x.tp,0), hp=F.reduce((s,o)=>s+o.x.hp,0);
  const wdn=S.lang==='en'?['SU','MO','TU','WE','TH','FR','SA']:['AH','IS','SE','RA','KH','JU','SA'];
  const card=o=>{ const x=o.x, kid=o.f.kid, nm=tilName(o.i), isMe=o.i===S.me;
    const kr=Object.values(x.kids||{}).filter(v=>v>0).length;
    const sub= kid ? T(L(`Juz 'Amma · ${kr}/37 surah`,`Juz 'Amma · ${kr}/37 surahs`)) : `${esc(T({khatam:L('Khatam','Khatam'),juz:L('1 juz sehari','1 juz a day'),half:L('Separuh khatam','Half khatam'),own:L('Sasaran sendiri','Own target')}[x.unitTg]||L('—','—')))} · Juz ${x.juz}`;
    const w= kid ? Math.round(kr/37*100) : Math.floor(qPages(x.pos)/QPG*100);
    const today= kid ? `${x.kt} ${T(L('surah','surahs'))}` : `${Math.round(x.today)}/${Math.round(x.target)} ${T(L('ms','pg'))}`;
    const streak = kid ? streakOf(kidHist(o.i), iso) : x.streak;
    const msg = kid ? T(L(`MasyaAllah ${nm}! Teruskan baca Juz 'Amma ya 🌟 — ${me}`,`MashaAllah ${nm}! Keep reading Juz 'Amma 🌟 — ${me}`))
      : x.today>=x.target-.5 ? T(L(`MasyaAllah ${nm}, sasaran tilawah hari ini dah capai (${Math.round(x.today)} ms)! 🌟 — ${me}`,`MashaAllah ${nm}, today's tilawah target reached (${Math.round(x.today)} pages)! 🌟 — ${me}`))
      : T(L(`Semangat ${nm}! 💚 Hari ini dah ${Math.round(x.today)}/${Math.round(x.target)} ms, sikit lagi capai sasaran. — ${me}`,`Keep going ${nm}! 💚 ${Math.round(x.today)}/${Math.round(x.target)} pages today, almost there. — ${me}`));
    return `<div class="card til-p"><div class="row"><span class="av">${esc(nm.slice(0,1).toUpperCase())}</span><span class="spacer"><b>${esc(nm)}</b>${isMe?` <span class="tag">${T(L('saya','me'))}</span>`:''}<br><span class="small muted">${sub}${x.src==='remote'?` · ${T(L('dikemas kini','updated'))} ${tilAgo(x.ts)}`:''}</span></span><span class="streak mono">${ic('sun',14)}${streak}</span></div>
     <div class="til-bar lt"><i style="width:${w}%"></i></div>
     <div class="row small muted"><span class="spacer">${T(L('Hari ini','Today'))} <b class="mono" style="color:var(--tx)">${today}</b></span>
     ${isMe?`<button class="mini" data-go="tilawah/kongsi/${famId(o.i)}">${T(L('Kongsi progres','Share progress'))}</button>`:`<a class="mini" href="https://wa.me/?text=${encodeURIComponent(msg)}" target="_blank" rel="noopener">${T(L('Beri semangat','Encourage'))}</a>`}</div></div>`; };
  return `<div class="h1">${T(L('Keluarga','Family'))}</div>
   <div class="til-fam"><span class="lbl gl">${T(L('Bersama hari ini','Together today'))}</span><div class="t">${T(L(`Keluarga dah baca <span>${Math.round(famToday)} muka</span>`,`The family read <span>${Math.round(famToday)} pages</span>`))}</div>
    <div class="small">${T(L(`Sejak Hari 1: ${fmtQ(since/JUZPG)} juz bersama · ${S.family.length} orang`,`Since Day 1: ${fmtQ(since/JUZPG)} juz together · ${S.family.length} people`))}</div></div>
   ${F.map(card).join('')}
   <div class="tipbox small">${T(L('Data setiap telefon berasingan. Ahli keluarga tekan <b>Kongsi progres</b> → QR atau WhatsApp, kemudian awak imbas atau tampal kodnya di sini.','Each phone keeps its own data. A family member taps <b>Share progress</b> → QR or WhatsApp, then you scan or paste the code here.'))}
    <div class="row" style="margin-top:8px;flex-wrap:wrap"><button class="mini" data-go="tilawah/imbas">${ic('target',14)} ${T(L('Imbas / tampal kod','Scan / paste code'))}</button><button class="mini" data-go="tilawah/kongsi/${famId(S.me)}">${ic('up',14)} ${T(L('Kongsi progres saya','Share my progress'))}</button></div></div>
   ${sec(T(L('Kalendar bacaan','Reading calendar')))}
   <div class="seg"><button class="${view==='trip'?'on':''}" data-tilcal="trip">${T(L(`Trip ${tilDays().length} hari`,`${tilDays().length}-day trip`))}</button><button class="${view==='mon'?'on':''}" data-tilcal="mon">${MON[S.lang][+mon.slice(5)-1]} ${mon.slice(0,4)}</button></div>
   <div class="card">${view==='mon'?`<div class="til-cal hd">${wdn.map(w=>`<span>${w}</span>`).join('')}</div>`:''}<div class="til-cal ${view}">${cells}</div>
    <div class="row small muted" style="justify-content:flex-end;gap:5px;margin-top:8px">${T(L('Kurang','Less'))} <i class="hc lgd"></i><i class="hc hx1 lgd"></i><i class="hc hx2 lgd"></i><i class="hc hx3 lgd"></i><i class="hc hx4 lgd"></i> ${T(L('Banyak','More'))}</div></div>
   <div class="til-stats"><div><b class="mono">${longest}</b><span>${T(L('hari berturut terpanjang','longest streak (days)'))}</span></div><div><b class="mono">${fmtMin(mins)}</b><span>${T(L('jumlah masa membaca','total reading time'))}</span></div><div><b class="mono">${tot>0?Math.round(hp/tot*100):0}%</b><span>${T(L('dibaca di Masjidil Haram','read at Masjidil Haram'))}</span></div></div>${footer()}`; }
function tilAgo(ts){ const m=Math.round((Date.now()-ts)/60000); if(m<60) return T(L(`${Math.max(1,m)} min lalu`,`${Math.max(1,m)} min ago`)); const h=Math.round(m/60); if(h<48) return T(L(`${h} jam lalu`,`${h} h ago`)); return T(L(`${Math.round(h/24)} hari lalu`,`${Math.round(h/24)} days ago`)); }

/* ---------- Kongsi progres: kod WhatsApp + QR ---------- */
const b64u = s => btoa(unescape(encodeURIComponent(s))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const ub64u = s => decodeURIComponent(escape(atob(s.replace(/-/g,'+').replace(/_/g,'/'))));
function tilSnap(i){ const x=tilFigs(i), iso=todayISO(), d0=isoAdd(iso,-44), h=[];
  for(let o=0;o<45;o++){ const d=isoAdd(d0,o), v=x.kid? (kidHist(i)[d]||0) : (x.hist[d]||0); if(v>0) h.push([o, Math.round(v*10)/10]); }
  const o={v:1, n:tilName(i), pos:x.pos, tg:Math.round(x.target*10)/10, g:x.unitTg, ls:x.longest, m:Math.round(x.mins), hp:Math.round(x.hp*10)/10, tp:Math.round(x.tp*10)/10, d0, h, ts:Date.now()};
  if(x.kid){ o.kid=1; o.k=x.kids; o.kt=x.kt; } return o; }
const tilCode = i => 'JUT1.'+b64u(JSON.stringify(tilSnap(i)));
function tilParse(txt){ const m=String(txt||'').match(/JUT1\.([A-Za-z0-9_-]+)/); if(!m) return null; try{ const o=JSON.parse(ub64u(m[1])); return o && o.v===1 ? o : null; }catch(e){ return null; } }
function qrSvg(text, px){ const q=qrcode(0,'M'); q.addData(text); q.make(); const n=q.getModuleCount(), m=4, s=n+m*2; let d='';
  for(let r=0;r<n;r++) for(let c=0;c<n;c++) if(q.isDark(r,c)) d+=`M${c+m} ${r+m}h1v1h-1z`;
  return `<svg class="til-qr" viewBox="0 0 ${s} ${s}" width="${px}" height="${px}" shape-rendering="crispEdges" role="img" aria-label="QR"><rect width="${s}" height="${s}" fill="#fff"/><path d="${d}" fill="#000"/></svg>`; }
function tilKongsi(r){ let i=famIdx(r.b); if(i<0) i=S.me; const x=tilFigs(i), code=tilCode(i), nm=tilName(i);
  const pct=x.kid? Math.round(Object.values(x.kids||{}).filter(v=>v>0).length/37*100) : Math.floor(qPages(x.pos)/QPG*100);
  const msg = x.kid ? T(L(`📖 Progres Juz 'Amma — ${nm}\nHari ini: ${x.kt} surah · ${pct}% Juz 'Amma\n\nKod untuk app Jejak Umrah (Tilawah → Keluarga → Imbas / tampal kod):\n${code}`,`📖 Juz 'Amma progress — ${nm}\nToday: ${x.kt} surahs · ${pct}% of Juz 'Amma\n\nCode for the Jejak Umrah app (Tilawah → Family → Scan / paste code):\n${code}`))
    : T(L(`📖 Progres Tilawah — ${nm}\nHari ini: ${Math.round(x.today)}/${Math.round(x.target)} ms · Khatam ${pct}% (Juz ${x.juz})\nBerturut: ${x.streak} hari\n\nKod untuk app Jejak Umrah (Tilawah → Keluarga → Imbas / tampal kod):\n${code}`,`📖 Tilawah progress — ${nm}\nToday: ${Math.round(x.today)}/${Math.round(x.target)} pages · Khatam ${pct}% (Juz ${x.juz})\nStreak: ${x.streak} days\n\nCode for the Jejak Umrah app (Tilawah → Family → Scan / paste code):\n${code}`));
  let qr=''; try{ qr=qrSvg(code, 260); }catch(e){ qr=`<div class="empty">${T(L('QR tidak dapat dijana.','Could not make the QR.'))}</div>`; }
  return `<div class="h1">${T(L('Kongsi progres','Share progress'))}</div><div class="sub1">${esc(nm)} · ${T(L('tiada internet diperlukan untuk QR','no internet needed for the QR'))}</div>
   ${S.family.length>1?`<div class="chips">${S.family.map((f,k)=>`<button class="chip ${k===i?'on':''}" data-go="tilawah/kongsi/${famId(k)}">${esc(tilName(k))}</button>`).join('')}</div>`:''}
   <div class="card" style="text-align:center">${qr}<div class="small muted" style="margin-top:6px">${T(L('Minta ahli keluarga buka Tilawah → Keluarga → Imbas / tampal kod, kemudian imbas QR ini.','Ask the family member to open Tilawah → Family → Scan / paste code, then scan this QR.'))}</div></div>
   <a class="btn" style="width:100%;margin-top:10px" href="https://wa.me/?text=${encodeURIComponent(msg)}" target="_blank" rel="noopener">${ic('chat',18)} ${T(L('Hantar melalui WhatsApp','Send via WhatsApp'))}</a>
   <button class="btn ghost" style="width:100%;margin-top:8px" data-tilcopy="${esc(code)}">${ic('copy',18)} ${T(L('Salin kod','Copy code'))}</button>
   <div class="small muted" style="margin-top:8px">${T(L('Kod mengandungi nama, kedudukan bacaan dan ringkasan 45 hari. Tiada data dihantar ke pelayan.','The code holds the name, reading position and a 45-day summary. Nothing is sent to a server.'))}</div>${footer()}`; }
let TIL_IN=null, TIL_STREAM=null;
function tilImbas(){ const o=TIL_IN;
  return `<div class="h1">${T(L('Imbas / tampal kod','Scan / paste code'))}</div><div class="sub1">${T(L('Kemas kini progres ahli keluarga dari telefon mereka.','Update a family member\'s progress from their phone.'))}</div>
   <button class="btn" style="width:100%" data-tilscan>${ic('target',18)} ${T(L('Imbas QR dengan kamera','Scan QR with the camera'))}</button>
   <div id="tilCam" class="til-cam hide"><video id="tilVid" playsinline muted></video><button class="mini" data-tilscanx>${u('close')}</button></div>
   <div class="small muted" style="margin:6px 0 2px">${T(L('Kamera perlukan app dibuka dari pautan https (GitHub Pages atau WiFi).','The camera needs the app opened from an https link (GitHub Pages or WiFi).'))}</div>
   <label class="fld"><span>${T(L('Atau tampal mesej WhatsApp di sini','Or paste the WhatsApp message here'))}</span><textarea id="tilPaste" rows="4" placeholder="📖 ... JUT1.…"></textarea></label>
   <button class="btn ghost" style="width:100%" data-tilread>${T(L('Baca kod','Read code'))}</button>
   <div id="tilPrev">${o?tilPrevHtml(o):''}</div>${footer()}`; }
function tilPrevHtml(o){ const guess=S.family.findIndex(f=>(f.n||'').trim().toLowerCase()===String(o.n||'').trim().toLowerCase()); const sel=o._to!=null?o._to:(guess>=0&&guess!==S.me?guess:S.family.findIndex((f,k)=>k!==S.me&&!!f.kid===!!o.kid));
  o._to = sel>=0 ? sel : (S.family.length>1?(S.me===0?1:0):0);
  const pct=o.kid? Math.round(Object.values(o.k||{}).filter(v=>v>0).length/37*100) : Math.floor(qPages(o.pos||0)/QPG*100);
  return `<div class="card" style="margin-top:12px"><div class="lbl">${T(L('Kod dibaca','Code read'))}</div><b>${esc(o.n||'—')}</b> · ${o.kid?T(L(`Juz 'Amma ${pct}%`,`Juz 'Amma ${pct}%`)):T(L(`Khatam ${pct}% · Juz ${qJuz((o.pos||0)+1)}`,`Khatam ${pct}% · Juz ${qJuz((o.pos||0)+1)}`))}<div class="small muted">${tilAgo(o.ts)}</div>
   <div class="small" style="margin-top:8px">${T(L('Ini progres siapa?','Whose progress is this?'))}</div>
   <div class="chips">${S.family.map((f,k)=>`<button class="chip ${k===o._to?'on':''}" data-tilto="${k}">${esc(tilName(k))}</button>`).join('')}</div>
   <button class="btn" style="width:100%" data-tilsave>${T(L('Simpan ke Keluarga','Save to Family'))}</button></div>`; }
function tilGotCode(txt){ const o=tilParse(txt); if(!o){ toast(T(L('Kod tidak dijumpai','No code found'))); return false; } TIL_IN=o; const p=$('#tilPrev'); if(p) p.innerHTML=tilPrevHtml(o); vib(20); return true; }
function tilStopCam(){ try{ TIL_STREAM&&TIL_STREAM.getTracks().forEach(t=>t.stop()); }catch(e){} TIL_STREAM=null; const c=$('#tilCam'); if(c) c.classList.add('hide'); }
async function tilScan(){ const box=$('#tilCam'), v=$('#tilVid'); if(!box||!v) return;
  if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){ toast(T(L('Kamera tidak tersedia di sini — guna tampal kod','Camera unavailable here — use paste'))); return; }
  try{ TIL_STREAM=await navigator.mediaDevices.getUserMedia({video:{facingMode:'environment'}}); }catch(e){ toast(T(L('Kebenaran kamera ditolak','Camera permission denied'))); return; }
  box.classList.remove('hide'); v.srcObject=TIL_STREAM; await v.play().catch(()=>{});
  const det = ('BarcodeDetector' in window) ? new BarcodeDetector({formats:['qr_code']}) : null; const cv=document.createElement('canvas'), cx=cv.getContext('2d',{willReadFrequently:true});
  const loop=async()=>{ if(!TIL_STREAM) return; let txt=null;
    try{ if(det){ const r=await det.detect(v); if(r[0]) txt=r[0].rawValue; }
      else if(v.videoWidth && window.jsQR){ const w=Math.min(640,v.videoWidth), h=Math.round(v.videoHeight*w/v.videoWidth); cv.width=w; cv.height=h; cx.drawImage(v,0,0,w,h); const r=jsQR(cx.getImageData(0,0,w,h).data,w,h,{inversionAttempts:'dontInvert'}); if(r) txt=r.data; } }catch(e){}
    if(txt && tilParse(txt)){ tilStopCam(); tilGotCode(txt); return; } setTimeout(loop, 220); };
  loop(); }

/* ---------- Kad juz / khatam (kongsi gambar) ---------- */
function tilKadData(P, kind, nm){ const kh=kind==='kh', last=P.kh[P.kh.length-1];
  const lastJ=Array.from({length:30},(_,k)=>30-k).find(k=>P.pos>=qEndOfJuz(k))||0;
  const ent = kh ? last : P.log.slice().reverse().find(e=>e.b>=qEndOfJuz(lastJ)&&e.a<qEndOfJuz(lastJ));
  const d=ent?ent.d:todayISO(), pl=ent?plName(ent.pl):'';
  const pages = kh ? QPG : Math.round(qPages(P.pos)), mins=P.log.reduce((s,e)=>s+(+e.m||0),0);
  const yr = `${TRIP.start.slice(0,4)}/${TRIP.end.slice(2,4)}`, ag=(TRIP.agency||'').split(/\s+/)[0].toUpperCase();
  return {kh, can: kh ? !!last : lastJ>0, kicker: (()=>{ const td=DAYS.find(x=>x.date===d); return kh ? (td?T(L('Khatam di Tanah Suci','Khatam in the Holy Land')):T(L('Khatam Al-Quran','Khatam'))) : td?`${T(L('Hari','Day'))} ${td.n} · ${T(CITY[dayCity(td)].t)}`:T(L('Tilawah','Tilawah')); })(),
    title: kh ? T(L('Khatam Al-Quran','Khatam of the Quran')) : T(L(`Juz ${lastJ} selesai`,`Juz ${lastJ} complete`)),
    sub: `${nm}${pl?' · '+pl:''} · ${fmtD(d,false)}`, c:[[kh?'30':String(lastJ),'juz'],[String(pages),T(L('muka surat','pages'))],[fmtMin(mins),T(L('masa membaca','reading time'))]],
    foot:`JEJAK UMRAH${ag?' · '+ag:''} ${yr}`}; }
function tilKad(r){ const wi=tilWho(), P=tp(famId(wi)); let kind=r.b|| (P.kh.length?'kh':'juz'); const K=tilKadData(P,kind,tilName(wi));
  return `<div class="h1">${T(L('Kad kongsi','Share card'))}</div>
   <div class="seg"><button class="${kind==='juz'?'on':''}" data-go="tilawah/kad/juz">${T(L('Juz selesai','Juz complete'))}</button><button class="${kind==='kh'?'on':''}" data-go="tilawah/kad/kh">${T(L('Khatam','Khatam'))}</button></div>
   ${K.can?`<div class="til-kad"><div class="orn8">${ORN}</div><div class="ar" lang="ar" dir="rtl">الحمد لله</div><span class="lbl">${esc(K.kicker)}</span><b class="t">${esc(K.title)}</b><span class="s">${esc(K.sub)}</span>
     <div class="row c3">${K.c.map(([a,b])=>`<div><b class="mono">${esc(a)}</b><span>${esc(b)}</span></div>`).join('')}</div><span class="ft">${esc(K.foot)}</span></div>
     <button class="btn" style="width:100%;margin-top:10px" data-tilshare="${kind}">${ic('up',18)} ${T(L('Kongsi gambar','Share image'))}</button>`
    :`<div class="empty">${kind==='kh'?T(L('Kad khatam terbuka bila 30 juz selesai. Teruskan, insya-Allah!','The khatam card unlocks when all 30 juz are done. Keep going, insha-Allah!')):T(L('Kad juz terbuka bila juz pertama selesai.','The juz card unlocks when your first juz is done.'))}</div>`}${footer()}`; }
async function tilShareImg(kind){ const wi=tilWho(), P=tp(famId(wi)), K=tilKadData(P,kind,tilName(wi)); if(!K.can) return;
  try{ await Promise.all(['700 80px Amiri','700 90px Fraunces','600 40px "IBM Plex Mono"','400 40px "Source Sans 3"'].map(f=>document.fonts.load(f))); }catch(e){}
  const W=1080, H=1350, c=document.createElement('canvas'); c.width=W; c.height=H; const g=c.getContext('2d');
  g.fillStyle='#F4ECDD'; g.fillRect(0,0,W,H); g.fillStyle='#FBF6EC'; g.strokeStyle='#A8803A';
  const rr=(x,y,w,h,r)=>{ g.beginPath(); g.moveTo(x+r,y); g.arcTo(x+w,y,x+w,y+h,r); g.arcTo(x+w,y+h,x,y+h,r); g.arcTo(x,y+h,x,y,r); g.arcTo(x,y,x+w,y,r); g.closePath(); };
  rr(50,50,W-100,H-100,44); g.fill(); g.lineWidth=6; g.stroke(); rr(72,72,W-144,H-144,32); g.lineWidth=3; g.stroke();
  g.textAlign='center'; g.fillStyle='#A8803A'; g.font='700 70px Fraunces,serif'; g.fillText('✦',W/2,300);
  g.fillStyle='#1F4D3A'; g.font='700 96px Amiri,serif'; g.fillText('الحمد لله',W/2,450);
  g.fillStyle='#8A6A2E'; g.font='600 30px "IBM Plex Mono",monospace'; g.fillText(K.kicker.toUpperCase(),W/2,540);
  g.fillStyle='#1F4D3A'; g.font='700 92px Fraunces,serif'; g.fillText(K.title,W/2,660);
  g.fillStyle='#5C4E3D'; g.font='400 40px "Source Sans 3",sans-serif'; g.fillText(K.sub,W/2,740,W-200);
  K.c.forEach(([a,b],i)=>{ const x=W/2+(i-1)*300; g.fillStyle='#1F4D3A'; g.font='600 64px "IBM Plex Mono",monospace'; g.fillText(a,x,900); g.fillStyle='#5C4E3D'; g.font='400 34px "Source Sans 3",sans-serif'; g.fillText(b,x,950); });
  g.fillStyle='#8A6A2E'; g.font='600 28px "IBM Plex Mono",monospace'; g.fillText(K.foot.split('').join(String.fromCharCode(8202)),W/2,1150);
  const blob=await new Promise(res=>c.toBlob(res,'image/png')); const name=`jejak-umrah-${kind==='kh'?'khatam':'juz'}.png`;
  try{ const f=new File([blob],name,{type:'image/png'}); if(navigator.canShare && navigator.canShare({files:[f]})){ await navigator.share({files:[f], title:K.title}); return; } }catch(e){ if(e && e.name==='AbortError') return; }
  const a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download=name; document.body.appendChild(a); a.click(); setTimeout(()=>{ URL.revokeObjectURL(a.href); a.remove(); },1500); toast(T(L('Gambar dimuat turun','Image downloaded'))); }

/* ---------- Mod anak: Juz 'Amma ---------- */
const JUZ_AMMA = Array.from({length:37},(_,i)=>114-i);
function tilAnak(r){ let i=famIdx(r.b); if(i<0) i=S.family.findIndex(f=>f.kid); if(i<0) return VIEWS.tilawah({});
  const P=tp(famId(i)), nm=tilName(i), lv=P.kids, iso=todayISO(), st=tripDayNow();
  const vals=JUZ_AMMA.map(s=>lv[s]||0), stars=vals.reduce((a,b)=>a+b,0), read=vals.filter(v=>v>0).length, hafal=vals.filter(v=>v===3).length;
  const todo=JUZ_AMMA.filter(s=>!lv[s]).slice(0,2), pl=S.tilKidPl||tilSuggestPl(), np=tilNextPrayers()[0];
  const mis = todo.length ? T(L(`Baca ${todo.map(s=>qSName(s,'bm')).join(' & ')} di ${plName(pl)}${np?' selepas '+T(PRAY_NAMES[np]):''}.`,`Read ${todo.map(s=>qSName(s,'en')).join(' & ')} at ${plName(pl)}${np?' after '+T(PRAY_NAMES[np]):''}.`)) : T(L('Semua surah dah dibaca — cuba naikkan ke ★★★ (hafal)!','Every surah read — now try for ★★★ (memorised)!'));
  const B=TIL_KBADGES.map(b=>({b, ok:b.ok(P)}));
  return `<div class="til-kid"><span class="lbl gl">${T(L('Pengembaraan Al-Quran','Quran Adventure'))}</span><div class="t">${T(L(`${esc(nm)} dah kumpul <span>${stars} bintang</span>`,`${esc(nm)} has <span>${stars} stars</span>`))}</div>
    <div class="row c3"><div><b class="mono">${read}/37</b><span>${T(L('surah dibaca','surahs read'))}</span></div><div><b class="mono">${hafal}</b><span>${T(L('surah hafal','memorised'))}</span></div><div><b class="mono">${P.klog.filter(e=>e.d===iso).length}</b><span>${T(L('hari ini','today'))}</span></div></div></div>
   <div class="bell">${ic('target',20)}<span><b>${st.day?T(L(`Misi Hari ${st.n}:`,`Day ${st.n} mission:`)):T(L('Misi hari ini:','Today\'s mission:'))}</b> ${esc(mis)}</span></div>
   <div class="small muted">${T(L('Baca di:','Reading at:'))}</div><div class="chips">${TIL_PL.filter(([k])=>!['flight','lain'].includes(k)).map(([k,l])=>`<button class="chip ${pl===k?'on':''}" data-tilkpl="${k}">${esc(T(l))}</button>`).join('')}</div>
   <div class="row small muted" style="flex-wrap:wrap;gap:10px"><span>${T(L('Tekan surah untuk tambah bintang:','Tap a surah to add a star:'))}</span><span><b class="gold">★</b> ${T(L('baca','read'))}</span><span><b class="gold">★★</b> ${T(L('lancar','fluent'))}</span><span><b class="gold">★★★</b> ${T(L('hafal','memorised'))}</span></div>
   <div class="til-sr">${JUZ_AMMA.map(s=>{ const l=lv[s]||0; return `<button class="sr l${l}" data-tilks="${famId(i)}|${s}" aria-label="${esc(qSName(s))}"><span class="sn mono">${s}</span><span class="ar" lang="ar" dir="rtl">${QSURAH[s-1][2]}</span><span class="nm">${esc(qSName(s))}</span><span class="st">${'★★★'.slice(0,l)}</span></button>`; }).join('')}</div>
   ${sec(T(L('Lencana Tilawah','Tilawah badges')))}
   <div class="til-kb">${B.map(({b,ok})=>`<div class="${ok?'on':''}"><b>${esc(T(b.t))}</b><span>${esc(T(b.d))}</span></div>`).join('')}</div>
   <div class="small muted">${T(L('Lencana ini juga muncul dalam Pasport Ziarah.','These badges also show in the Ziyarah Passport.'))}</div>${footer()}`; }
const TIL_KBADGES = [
 {id:'3qul', t:L('3 Qul','3 Quls'), d:L('Hafal Al-Ikhlas, Al-Falaq, An-Nas','Memorise Al-Ikhlas, Al-Falaq, An-Nas'), ok:P=>[112,113,114].every(s=>P.kids[s]===3)},
 {id:'raud', t:L('Baca di Raudhah','Read in the Rawdah'), d:L('Rekod bacaan di Raudhah','Log a reading in the Rawdah'), ok:P=>P.klog.some(e=>e.pl==='raudhah')},
 {id:'amma', t:L("Juz 'Amma penuh","Full Juz 'Amma"), d:L('Baca semua 37 surah','Read all 37 surahs'), ok:P=>JUZ_AMMA.every(s=>P.kids[s]>0)}];
/* lencana Tilawah turut dipaparkan dalam Pasport Ziarah (app_kids.js membina BADGES semula setiap kali) */
if(typeof badgesBuild==='function'){ const _bb=badgesBuild; badgesBuild=function(){ _bb(); if(F('til')) TIL_KBADGES.forEach(b=>BADGES.push({id:'til-'+b.id, ic:'book', t:b.t, d:b.d, ok:()=>S.family.some((f,i)=>f.kid && b.ok(tp(famId(i))))})); return BADGES; }; }

/* ---------- Kad di skrin Hari Ini ---------- */
function tilHomeCard(){ if(!F('til') || !S.family.length) return ''; let i=S.me; if(S.family[i] && S.family[i].kid) return '';
  const P=tp(famId(i)), pl=tilPlan(P), td=readOn(P,todayISO()), nx=Math.min(QN,P.pos+1);
  const main = P.pos>=QN ? T(L('Khatam! Alhamdulillah','Khatam! Alhamdulillah')) : `${Math.round(td)} / ${Math.round(pl.target)} ${T(L('ms','pg'))} · ${T(L('sambung','continue'))} ${P.unit==='sr'?`${qSA(nx).s}:${qSA(nx).a}`:`${T(L('ms','p.'))} ${qPage(nx)}`}`;
  return `<a class="til-home" href="#tilawah" data-go="tilawah">${ic('book',22)}<span class="tx"><span class="lbl">${T(L('Tilawah hari ini','Tilawah today'))}</span><b>${esc(main)}</b><span class="small muted">${esc(tilNextLine(P,pl,td))}</span></span><span class="plus mono">+</span></a>`; }

/* ---------- klik & input ---------- */
document.addEventListener('click', e=>{
  const g=k=>e.target.closest(k); let x;
  if((x=g('[data-tiltab]'))){ TS().tab=+x.dataset.tiltab; save(); render(); return; }
  if((x=g('[data-tilwho]'))){ TS().who=x.dataset.tilwho; save(); render(); return; }
  if((x=g('[data-tilunit]'))){ tp(TS().who).unit=x.dataset.tilunit; save(); render(); return; }
  if((x=g('[data-tilq]'))){ const P=tp(famId(tilWho())); tilQuick(P, P.unit, +x.dataset.tilq); return; }
  if(g('[data-tilundo]')){ const u0=TIL_UNDO; if(u0){ const P=tp(u0.who), k=P.log.findIndex(z=>z.id===u0.id); if(k>=0 && k===P.log.length-1){ P.pos=P.log[k].pp; P.log.splice(k,1); save(); toast(T(L('Dibatalkan','Undone'))); } TIL_UNDO=null; } $('#tilUndo')?.classList.remove('on'); render(); return; }
  if(g('[data-tiltimer]')){ const t=TS(); if(t.timer){ const m=Math.max(1,Math.round((Date.now()-t.timer.s)/60000)); t.timer=null; t.lastMin=m; t.rkNew=true; RK=null; save(); go('tilawah/rekod'); } else { t.timer={s:Date.now()}; save(); render(); } return; }
  if(g('[data-tilnew]')){ const P=tp(famId(tilWho())); if(confirm(T(L('Mula khatam baru dari Al-Fatihah? Rekod lama kekal.','Start a new khatam from Al-Fatihah? Old records are kept.')))){ P.pos=0; P.start=0; save(); render(); } return; }
  if((x=g('[data-tildel]'))){ const P=tp(famId(tilWho())), k=P.log.findIndex(z=>z.id===x.dataset.tildel); if(k>=0 && confirm(T(L('Padam rekod ini?','Delete this record?')))){ const ent=P.log[k]; P.log.splice(k,1); if(P.pos===ent.b) P.pos=Math.max(ent.pp, ...P.log.filter(z=>z.t>ent.t).map(z=>z.b)); save(); render(); } return; }
  if(g('[data-tilfav]')){ S.tilFav=!S.tilFav; save(); render(); return; }
  if(g('[data-tilnote]')){ openSheet(`<div class="h2">${ORN}<span>${T(L('Nota tadabbur','Reflection note'))}</span></div><textarea id="tilNoteTx" rows="5" placeholder="${T(L('Ayat yang menyentuh hati, atau apa yang terasa…','An ayah that moved you, or what you felt…'))}"></textarea><label class="til-ck"><input type="checkbox" id="tilNoteFav"> ♡ ${T(L('Tanda','Mark'))}</label><button class="btn" style="width:100%;margin-top:10px" data-tilnotesave>${u('save')}</button>`); setTimeout(()=>$('#tilNoteTx')?.focus(),100); return; }
  if(g('[data-tilnotesave]')){ const v=($('#tilNoteTx')?.value||'').trim(); if(!v){ closeSheet(); return; } const P=tp(famId(tilWho())); tilAdd(P,P.pos,P.pos,{note:v, fav:!!$('#tilNoteFav')?.checked}); closeSheet(); TS().tab=2; save(); render(); return; }
  /* Rekod */
  if((x=g('[data-rkunit]'))){ RK.unit=x.dataset.rkunit; tp(TS().who).unit=RK.unit; save(); render(); return; }
  if((x=g('[data-rkstep]'))){ const P=tp(famId(tilWho())), min=qPage(Math.min(QN,P.pos+1)); RK.to=Math.max(min,Math.min(QPG,RK.to+(+x.dataset.rkstep))); render(); return; }
  if((x=g('[data-rkjq]'))){ RK.jq=+x.dataset.rkjq; render(); return; }
  if((x=g('[data-rkpr]'))){ RK.pr=x.dataset.rkpr; render(); return; }
  if((x=g('[data-rkpl]'))){ RK.pl=x.dataset.rkpl; render(); return; }
  if(g('[data-rkfav]')){ RK.fav=!RK.fav; render(); return; }
  if(g('[data-rksave]')){ const P=tp(famId(tilWho())), R=rkRange(P);
    if(R.b<=R.a && !RK.note.trim()){ toast(T(L('Tiada bacaan untuk disimpan','Nothing to save'))); return; }
    tilAdd(P, R.a, R.b, {pr:RK.pr, pl:RK.pl, m:Math.max(0,parseInt(RK.m)||0), note:RK.note.trim(), fav:RK.fav}); RK=null; TS().tab=0; save(); vib(20); go('tilawah'); return; }
  /* Sasaran */
  if((x=g('[data-tiltg]'))){ tp(TS().who).tg=x.dataset.tiltg; save(); render(); return; }
  if((x=g('[data-tilrec]'))){ tp(TS().who).rec=x.dataset.tilrec; save(); render(); return; }
  if((x=g('[data-tilhome]'))){ const P=tp(TS().who); P.home=Math.max(1,Math.min(60,(+P.home||4)+(+x.dataset.tilhome))); save(); render(); return; }
  /* Keluarga, kongsi, imbas, kad */
  if((x=g('[data-tilcal]'))){ S.tilCal=x.dataset.tilcal; save(); render(); return; }
  if((x=g('[data-tilcopy]'))){ const c=x.dataset.tilcopy; (navigator.clipboard?navigator.clipboard.writeText(c):Promise.reject()).then(()=>toast(T(L('Kod disalin','Code copied')))).catch(()=>{ openSheet(`<textarea rows="5" readonly>${esc(c)}</textarea>`); }); return; }
  if(g('[data-tilscan]')){ tilScan(); return; }
  if(g('[data-tilscanx]')){ tilStopCam(); return; }
  if(g('[data-tilread]')){ tilGotCode($('#tilPaste')?.value); return; }
  if((x=g('[data-tilto]'))){ if(TIL_IN){ TIL_IN._to=+x.dataset.tilto; const p=$('#tilPrev'); if(p) p.innerHTML=tilPrevHtml(TIL_IN); } return; }
  if(g('[data-tilsave]')){ const o=TIL_IN; if(!o) return; const k=o._to, id=famId(k), cp=Object.assign({},o); delete cp._to; TS().remote[id]=cp; if(o.kid && S.family[k]){ S.family[k].kid=true; } TIL_IN=null; save(); toast(T(L(`Progres ${tilName(k)} dikemas kini`,`${tilName(k)}'s progress updated`))); go('tilawah/keluarga'); return; }
  if((x=g('[data-tilcard]'))){ $('.til-cel')?.remove(); go('tilawah/kad/'+x.dataset.tilcard); return; }
  if(g('[data-tilcelx]') || (e.target.classList && e.target.classList.contains('til-cel'))){ $('.til-cel')?.remove(); return; }
  if((x=g('[data-tilshare]'))){ tilShareImg(x.dataset.tilshare); return; }
  /* Anak */
  if((x=g('[data-tilkpl]'))){ S.tilKidPl=x.dataset.tilkpl; save(); render(); return; }
  if((x=g('[data-tilks]'))){ const [id,s]=x.dataset.tilks.split('|'), P=tp(id), l=((P.kids[s]||0)+1)%4; if(l) { P.kids[s]=l; P.klog.push({t:Date.now(), d:todayISO(), s:+s, l, pl:S.tilKidPl||tilSuggestPl()}); vib(l===3?[20,30,20]:12); } else delete P.kids[s];
    const was=JUZ_AMMA.filter(z=>P.kids[z]>0).length; save(); render(); if(l===1 && was===37) setTimeout(()=>tilCelebrate('juz',30,''),50); return; }
});
document.addEventListener('input', e=>{ const t=e.target;
  if(t.matches('[data-rk]') && RK){ const k=t.dataset.rk; RK[k]= k==='s' ? +t.value : t.value; if(k==='s'){ RK.a1=1; RK.a2=Math.min(QSURAH[RK.s-1][1],10); render(); return; } rkRefresh(); return; }
  if(t.matches('[data-tilown]')){ tp(TS().who).own=Math.max(1,Math.min(200,parseInt(t.value)||1)); save(); return; }
});
document.addEventListener('change', e=>{ const t=e.target;
  if(t.matches('[data-tilown]')){ render(); return; }
  if(t.matches('[data-tilhalf]')){ tp(TS().who).half=t.checked; save(); render(); return; }
  if(t.matches('[data-tilstartck]') || t.matches('[data-tilstart]')){ const P=tp(TS().who), on=$('[data-tilstartck]')?.checked, pg=Math.max(1,Math.min(QPG,parseInt($('[data-tilstart]')?.value)||1));
    if(on){ P.start=qEndOfPage(pg-1); if(P.pos<P.start) P.pos=P.start; } else { if(P.pos===P.start && !P.log.some(z=>z.b>0)) P.pos=0; P.start=0; } save(); render(); return; }
});
window.addEventListener('hashchange', ()=>{ if(!/^#tilawah\/imbas/.test(location.hash)) tilStopCam(); if(!/^#tilawah\/rekod/.test(location.hash)) RK=null; });
