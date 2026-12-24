/* ============ MOD ANAK: misi harian, kuiz, Pasport Ziarah & lencana ============ */
function kidName(){ const k=S.family.find(f=>f.kid && f.n); return k? k.n : ''; }
function quizScore(n){ const d=DAYS.find(x=>x.n===n); const a=S.quiz[n]||{}; return d.kid.quiz.filter((q,i)=>a[i]===q.a).length; }
function missionsDone(n){ const d=DAYS.find(x=>x.n===n); return d.kid.mission.filter((_,i)=>S.mission[`${n}-${i}`]).length; }
/* lencana ikut trip: kawasan yang tiada dalam jadual tidak dipaparkan; sasaran dihadkan kepada bilangan sebenar */
const regIds = test => tripPlaceIds().filter(id=>test(zById(id).grp, id));
const missionFull = d => d.kid.mission.length>0 && missionsDone(d.n)===d.kid.mission.length;
const quizFull = d => d.kid.quiz.length>0 && quizScore(d.n)===d.kid.quiz.length;
const kidDays = k => DAYS.filter(d=>d.kid[k].length).length;
const BADGES_ALL = [
 {id:'mk', ic:'kaabah', t:L('Penjelajah Makkah','Makkah Explorer'), n:()=>Math.min(8,regIds(g=>/^mk-/.test(g)).length), city:'makkah', p:()=>regIds(g=>/^mk-/.test(g)).filter(id=>S.stamp[id]).length},
 {id:'tf', ic:'mountain', t:L('Pengembara Taif','Taif Traveller'), n:()=>Math.min(2,regIds(g=>g==='tf').length), city:'Taif', p:()=>regIds(g=>g==='tf').filter(id=>S.stamp[id]).length},
 {id:'md', ic:'moon', t:L('Sahabat Madinah','Friend of Madinah'), n:()=>Math.min(8,regIds(g=>/^md-/.test(g)).length), city:'madinah', p:()=>regIds(g=>/^md-/.test(g)).filter(id=>S.stamp[id]).length},
 {id:'bd', ic:'flag', t:L('Wira Badar','Hero of Badr'), n:()=>regIds((g,id)=>id==='badar').length, single:L('Cop Badar','Stamp Badr'), p:()=>S.stamp.badar?1:0},
 {id:'qz', ic:'trophy', t:L('Juara Kuiz','Quiz Champion'), n:()=>Math.min(6,Math.ceil(kidDays('quiz')/2)), kind:'qz', p:()=>DAYS.filter(quizFull).length},
 {id:'ms', ic:'target', t:L('Misi Tercapai','Mission Master'), n:()=>Math.min(6,Math.ceil(kidDays('mission')/2)), kind:'ms', p:()=>DAYS.filter(missionFull).length},
 {id:'pp', ic:'stamp', t:L('Pasport Penuh','Full Passport'), n:()=>tripPlaceIds().length?1:0, d:L('Cop semua tempat dalam jadual','Stamp every place on the schedule'), p:()=>tripPlaceIds().every(id=>S.stamp[id])?1:0}
];
function badgeDesc(b){ const n=b.n(); if(b.d) return b.d; if(b.single) return b.single;
  if(b.kind==='qz') return L(`Markah penuh kuiz ${n} hari`,`Full marks on ${n} days' quizzes`);
  if(b.kind==='ms') return L(`Siapkan semua misi ${n} hari`,`Finish all missions on ${n} days`);
  const c=cityName(b.city.toLowerCase()); return L(`Cop ${n} tempat di ${c.bm}`,`Stamp ${n} places in ${c.en}`); }
let BADGES = [];
function badgesBuild(){ BADGES = BADGES_ALL.filter(b=>b.n()>0).map(b=>({id:b.id, ic:b.ic, t:b.t, d:badgeDesc(b), ok:()=>b.p()>=b.n()})); return BADGES; }

VIEWS.kids = (r) => {
  if(r.a==='pasport') return kidsPassport();
  badgesBuild(); const st=tripDayNow(); const n = r.a==='day' ? +r.b : (st.day? st.n : st.pre?1:DAYS.length); const d=DAYS.find(x=>x.n===n)||DAYS[0];
  const nm=kidName(); const ids=[...new Set(d.acts.flatMap(a=>a.places||[]))].filter(id=>zById(id));
  const qa=S.quiz[n]||{}; const sc=quizScore(n);
  const earned=BADGES.filter(b=>b.ok()).length; const stamped=tripPlaceIds().filter(id=>S.stamp[id]).length, tot=tripPlaceIds().length;
  const kp=typeof kidPts==='function'?kidPts():null, lv=kp&&kidLevel(kp.pts);
  return `<div class="kidhead"><div class="row"><div class="lbl">${T(L('MOD ANAK','KIDS MODE'))}</div><div class="spacer"></div>${kp?`<button class="mini ksnd ${S.sound?'on':''}" data-snd aria-pressed="${S.sound?'true':'false'}" aria-label="${T(L('Bunyi','Sound'))}">${ic(S.sound?'vol':'mute',16)}<span>${S.sound?T(L('Bunyi','Sound')):T(L('Senyap','Muted'))}</span></button>`:''}</div><div class="h1 sf">${nm?T(L(`Pengembaraan ${esc(nm)}`,`${esc(nm)}'s Adventure`)):T(L('Pengembaraan Umrah','Umrah Adventure'))}</div>
    <div class="row kstats"><div data-go="kids/pasport"><b class="mono">${stamped}/${tot}</b><span>${T(L('cop','stamps'))}</span></div><div data-go="kids/pasport"><b class="mono">${earned}/${BADGES.length}</b><span>${T(L('lencana','badges'))}</span></div><div><b class="mono">${missionsDone(n)}/${d.kid.mission.length}</b><span>${T(L('misi hari ini','today\'s missions'))}</span></div></div>
    ${lv?`<div class="lvl" data-go="kids/pasport"><div class="lv-medal"><svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 2l5 8.5 9.5-2.5-2.5 9.5L40 20l-8 2.5 2.5 9.5-9.5-2.5L20 38l-5-8.5-9.5 2.5 2.5-9.5L0 20l8-2.5L5.5 8l9.5 2.5z"/></svg><b class="mono">${lv.n}</b></div>
     <div class="lv-t"><div class="row"><span class="lbl">${T(L('TAHAP','LEVEL'))} ${lv.n}</span><div class="spacer"></div><b class="mono lv-pts" data-count="${kp.pts}">${kp.pts}</b><span class="small">&nbsp;${T(L('mata','pts'))}</span></div><b class="sf">${esc(T(lv.t))}</b>
      <div class="lv-bar"><i style="--w:${lv.to?Math.round((kp.pts-lv.from)/(lv.to-lv.from)*100):100}%"></i></div><div class="small lv-nx">${lv.to?T(L(`${lv.to-kp.pts} mata lagi ke "${T(lv.next)}"`,`${lv.to-kp.pts} pts to "${T(lv.next)}"`)):T(L('Tahap tertinggi — MasyaAllah!','Top level — MashaAllah!'))}</div></div></div>`:''}</div>
   <div class="chips daychips">${DAYS.map(x=>`<button class="chip ${x.n===n?'on':''}" data-go="kids/day/${x.n}">${x.n}</button>`).join('')}</div>
   ${sec(`${T(L('Misi Hari','Day'))} ${n}${S.lang==='en'?' missions':''}`)}
   <div class="card ckcard">${d.kid.mission.map((m,i)=>{ const id=`${n}-${i}`, on=!!S.mission[id]; return `<div class="ci ${on?'on':''}" data-mis="${id}"><div class="box">${on?'✓':''}</div><div class="txt">${esc(T(m))}</div></div>`; }).join('')||`<div class="empty small">${T(L('Tiada misi untuk hari ini.','No missions for this day.'))}</div>`}</div>
   ${d.kid.quiz.length?sec(`${T(L('Kuiz','Quiz'))} · ${sc}/${d.kid.quiz.length}`, Object.keys(qa).length?`<button class="mini" data-qreset="${n}">${ic('x',13)} ${T(L('Cuba lagi','Retry'))}</button>`:''):''}
   ${d.kid.quiz.map((q,i)=>{ const pick=qa[i]; const done=pick!=null;
     const ord=q.o.map((_,j)=>j).sort((x,y)=>((x*7+n*3+i*5)%11)-((y*7+n*3+i*5)%11));
     return `<div class="card quiz"><b>${i+1}. ${esc(T(q.q))}</b><div class="qopts">${ord.map(j=>[q.o[j],j]).map(([o,j])=>`<button class="qo ${done&&j===q.a?'ok':''} ${done&&j===pick&&j!==q.a?'no':''}" data-q="${n}|${i}|${j}" ${done?'disabled':''}>${esc(T(o))}</button>`).join('')}</div>
      ${done?`<div class="small ${pick===q.a?'okt':'not'}">${pick===q.a?T(L('Betul! Hebat.','Correct! Well done.')):T(L('Hampir! Jawapan betul ditanda hijau.','Nearly! The right answer is marked green.'))}</div>`:''}</div>`; }).join('')}
   ${ids.length?`${sec(T(L('Kisah tempat hari ini','Today\'s place stories')))}
   <div class="plist">${ids.map(id=>{ const z=zById(id); return `<a class="pcard" href="#place/${id}" data-kidgo="${id}">${photo(z.f,z.e,'thumb',T(z.t))}<div class="pc-t"><b class="sf">${esc(T(z.t))}</b><div class="small">${esc(T(z.kid||z.lead))}</div></div>${S.stamp[id]?`<span class="stampok">${ic('stamp',16)}</span>`:''}</a>`; }).join('')}</div>`:''}
   <button class="btn block" style="margin-top:14px" data-go="kids/pasport">${ic('stamp',18)} ${T(L('Buka Pasport Ziarah','Open Ziyarah Passport'))}</button>
   ${footer()}`; };

function kidsPassport(){ badgesBuild(); const ids=tripPlaceIds(); const nm=kidName();
  return `<div class="passport"><div class="pp-cover"><div class="lbl">${T(L('PASPORT ZIARAH','ZIYARAH PASSPORT'))}</div><div class="h1 sf">${nm?esc(nm):T(L('Jemaah Cilik','Young Pilgrim'))}</div>
     <div class="small">${fmtD(TRIP.start,false)} – ${fmtD(TRIP.end,false)}</div></div>
   ${sec(T(L('Lencana','Badges')))}
   <div class="badges">${BADGES.map((b,i)=>{ const ok=b.ok(); return `<div class="badge ${ok?'on':''}" style="--k:${i}"><div class="bi">${ic(b.ic,22)}</div><b>${esc(T(b.t))}</b><span class="small">${esc(T(b.d))}</span></div>`; }).join('')}</div>
   ${typeof ACH!=='undefined'?`${sec(T(L('Papan pencapaian','Achievements board')), `${ACH.filter(achOk).length}/${ACH.length}`)}
   <div class="achs">${ACH.map(a=>{ const [c,t]=a.p(), ok=c>=t; return `<div class="ach ${ok?'on':''}"><div class="ach-m">${ic(ok?a.ic:'medal',20)}</div><div class="ach-t"><b>${esc(T(a.t))}</b><span class="small">${esc(T(a.d))}</span><div class="ach-bar"><i style="width:${Math.min(100,c/t*100)}%"></i></div></div><span class="mono small">${Math.min(c,t)}/${t}</span></div>`; }).join('')}</div>
   <div class="small muted ptsnote">${T(L('Mata: cop 10 · misi 5 · jawapan betul 3 · kuiz penuh +5 · lencana 20','Points: stamp 10 · mission 5 · correct answer 3 · full quiz +5 · badge 20'))}</div>`:''}
   ${sec(T(L('Cop tempat','Place stamps')), `${ids.filter(id=>S.stamp[id]).length}/${ids.length}`)}
   <div class="stamps">${ids.map(id=>{ const z=zById(id), on=S.stamp[id]; return `<a class="stp ${on?'on':''}" href="#place/${id}" data-kidgo="${id}"><span class="st-ring">${on?(typeof inkStamp==='function'?inkStamp(id):ic('stamp',22)):`<b class="mono">${placeDays(id)[0]}</b>`}</span><span class="small">${esc(T(z.t).replace(/\s*\(.*\)$/,''))}</span>${on?`<i class="mono">${fmtDs(on.length>10 ? isoLocal(on) : on.slice(0,10))}</i>`:''}</a>`; }).join('')}</div>
   <div class="small muted" style="margin-top:10px">${T(L('Tekan "Dah sampai? Cop pasport" dalam kad tempat bila tiba di sesuatu tempat.','Tap "Here? Stamp passport" on a place card when you arrive.'))}</div></div>${footer()}`; }

document.addEventListener('click', e=>{
  const m=e.target.closest('[data-mis]'); if(m){ e.preventDefault(); const id=m.dataset.mis; S.mission[id]=!S.mission[id]; if(!S.mission[id]) delete S.mission[id]; else vib(15); if(typeof fxMission==='function') fxMission(id, !!S.mission[id]); save(); render(); return; }
  const q=e.target.closest('[data-q]'); if(q){ e.preventDefault(); const [n,i,j]=q.dataset.q.split('|').map(Number); S.quiz[n]=S.quiz[n]||{}; if(S.quiz[n][i]==null){ S.quiz[n][i]=j; const ok=DAYS.find(x=>x.n===n).kid.quiz[i].a===j; vib(ok?[20,30,20]:60); if(typeof fxQuiz==='function') fxQuiz(n,i,j,ok); } save(); render(); return; }
  const rq=e.target.closest('[data-qreset]'); if(rq){ e.preventDefault(); delete S.quiz[rq.dataset.qreset]; save(); render(); return; }
  const sn=e.target.closest('[data-snd]'); if(sn){ e.preventDefault(); S.sound=!S.sound; save(); render(); if(S.sound && typeof snd==='function') snd('ok'); return; }
  const kg=e.target.closest('[data-kidgo]'); if(kg){ e.preventDefault(); S.kidView=true; save(); go('place/'+kg.dataset.kidgo); return; }
});
