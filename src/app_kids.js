/* ============ MOD ANAK: misi harian, kuiz, Pasport Ziarah & lencana ============ */
function kidName(){ const k=S.family.find(f=>f.kid && f.n); return k? k.n : ''; }
function quizScore(n){ const d=DAYS.find(x=>x.n===n); const a=S.quiz[n]||{}; return d.kid.quiz.filter((q,i)=>a[i]===q.a).length; }
function missionsDone(n){ const d=DAYS.find(x=>x.n===n); return d.kid.mission.filter((_,i)=>S.mission[`${n}-${i}`]).length; }
const BADGES = [
 {id:'mk', ic:'kaabah', t:L('Penjelajah Makkah','Makkah Explorer'), d:L('Cop 8 tempat di Makkah','Stamp 8 places in Makkah'), ok:()=>tripPlaceIds().filter(id=>S.stamp[id] && /^mk-/.test(zById(id).grp)).length>=8},
 {id:'tf', ic:'mountain', t:L('Pengembara Taif','Taif Traveller'), d:L('Cop 2 tempat di Taif','Stamp 2 places in Taif'), ok:()=>tripPlaceIds().filter(id=>S.stamp[id] && zById(id).grp==='tf').length>=2},
 {id:'md', ic:'moon', t:L('Sahabat Madinah','Friend of Madinah'), d:L('Cop 8 tempat di Madinah','Stamp 8 places in Madinah'), ok:()=>tripPlaceIds().filter(id=>S.stamp[id] && /^md-/.test(zById(id).grp)).length>=8},
 {id:'bd', ic:'flag', t:L('Wira Badar','Hero of Badr'), d:L('Cop Badar','Stamp Badr'), ok:()=>!!S.stamp.badar},
 {id:'qz', ic:'trophy', t:L('Juara Kuiz','Quiz Champion'), d:L('Markah penuh kuiz 6 hari','Full marks on 6 days\' quizzes'), ok:()=>DAYS.filter(d=>quizScore(d.n)===d.kid.quiz.length).length>=6},
 {id:'ms', ic:'target', t:L('Misi Tercapai','Mission Master'), d:L('Siapkan semua misi 6 hari','Finish all missions on 6 days'), ok:()=>DAYS.filter(d=>missionsDone(d.n)===d.kid.mission.length).length>=6},
 {id:'pp', ic:'stamp', t:L('Pasport Penuh','Full Passport'), d:L('Cop semua tempat dalam jadual','Stamp every place on the schedule'), ok:()=>tripPlaceIds().every(id=>S.stamp[id])}
];

VIEWS.kids = (r) => {
  if(r.a==='pasport') return kidsPassport();
  const st=tripDayNow(); const n = r.a==='day' ? +r.b : (st.day? st.n : st.pre?1:12); const d=DAYS.find(x=>x.n===n)||DAYS[0];
  const nm=kidName(); const ids=[...new Set(d.acts.flatMap(a=>a.places||[]))].filter(id=>zById(id));
  const qa=S.quiz[n]||{}; const sc=quizScore(n);
  const earned=BADGES.filter(b=>b.ok()).length; const stamped=tripPlaceIds().filter(id=>S.stamp[id]).length, tot=tripPlaceIds().length;
  return `<div class="kidhead"><div class="lbl">${T(L('MOD ANAK','KIDS MODE'))}</div><div class="h1 sf">${nm?T(L(`Pengembaraan ${esc(nm)}`,`${esc(nm)}'s Adventure`)):T(L('Pengembaraan Umrah','Umrah Adventure'))}</div>
    <div class="row kstats"><div data-go="kids/pasport"><b class="mono">${stamped}/${tot}</b><span>${T(L('cop','stamps'))}</span></div><div data-go="kids/pasport"><b class="mono">${earned}/${BADGES.length}</b><span>${T(L('lencana','badges'))}</span></div><div><b class="mono">${missionsDone(n)}/${d.kid.mission.length}</b><span>${T(L('misi hari ini','today\'s missions'))}</span></div></div></div>
   <div class="chips daychips">${DAYS.map(x=>`<button class="chip ${x.n===n?'on':''}" data-go="kids/day/${x.n}">${x.n}</button>`).join('')}</div>
   ${sec(`${T(L('Misi Hari','Day'))} ${n}${S.lang==='en'?' missions':''}`)}
   <div class="card ckcard">${d.kid.mission.map((m,i)=>{ const id=`${n}-${i}`, on=!!S.mission[id]; return `<div class="ci ${on?'on':''}" data-mis="${id}"><div class="box">${on?'✓':''}</div><div class="txt">${esc(T(m))}</div></div>`; }).join('')}</div>
   ${sec(`${T(L('Kuiz','Quiz'))} · ${sc}/${d.kid.quiz.length}`, Object.keys(qa).length?`<button class="mini" data-qreset="${n}">${ic('x',13)} ${T(L('Cuba lagi','Retry'))}</button>`:'')}
   ${d.kid.quiz.map((q,i)=>{ const pick=qa[i]; const done=pick!=null;
     const ord=q.o.map((_,j)=>j).sort((x,y)=>((x*7+n*3+i*5)%11)-((y*7+n*3+i*5)%11));
     return `<div class="card quiz"><b>${i+1}. ${esc(T(q.q))}</b><div class="qopts">${ord.map(j=>[q.o[j],j]).map(([o,j])=>`<button class="qo ${done&&j===q.a?'ok':''} ${done&&j===pick&&j!==q.a?'no':''}" data-q="${n}|${i}|${j}" ${done?'disabled':''}>${esc(T(o))}</button>`).join('')}</div>
      ${done?`<div class="small ${pick===q.a?'okt':'not'}">${pick===q.a?T(L('Betul! Hebat.','Correct! Well done.')):T(L('Hampir! Jawapan betul ditanda hijau.','Nearly! The right answer is marked green.'))}</div>`:''}</div>`; }).join('')}
   ${ids.length?`${sec(T(L('Kisah tempat hari ini','Today\'s place stories')))}
   <div class="plist">${ids.map(id=>{ const z=zById(id); return `<a class="pcard" href="#place/${id}" data-kidgo="${id}">${photo(z.f,z.e,'thumb',T(z.t))}<div class="pc-t"><b class="sf">${esc(T(z.t))}</b><div class="small">${esc(T(z.kid||z.lead))}</div></div>${S.stamp[id]?`<span class="stampok">${ic('stamp',16)}</span>`:''}</a>`; }).join('')}</div>`:''}
   <button class="btn block" style="margin-top:14px" data-go="kids/pasport">${ic('stamp',18)} ${T(L('Buka Pasport Ziarah','Open Ziyarah Passport'))}</button>
   ${footer()}`; };

function kidsPassport(){ const ids=tripPlaceIds(); const nm=kidName();
  return `<div class="passport"><div class="pp-cover"><div class="lbl">${T(L('PASPORT ZIARAH','ZIYARAH PASSPORT'))}</div><div class="h1 sf">${nm?esc(nm):T(L('Jemaah Cilik','Young Pilgrim'))}</div>
     <div class="small">${fmtD(TRIP.start,false)} – ${fmtD(TRIP.end,false)}</div></div>
   ${sec(T(L('Lencana','Badges')))}
   <div class="badges">${BADGES.map(b=>{ const ok=b.ok(); return `<div class="badge ${ok?'on':''}"><div class="bi">${ic(b.ic,22)}</div><b>${esc(T(b.t))}</b><span class="small">${esc(T(b.d))}</span></div>`; }).join('')}</div>
   ${sec(T(L('Cop tempat','Place stamps')), `${ids.filter(id=>S.stamp[id]).length}/${ids.length}`)}
   <div class="stamps">${ids.map(id=>{ const z=zById(id), on=S.stamp[id]; return `<a class="stp ${on?'on':''}" href="#place/${id}" data-kidgo="${id}"><span class="st-ring">${on?ic('stamp',22):`<b class="mono">${placeDays(id)[0]}</b>`}</span><span class="small">${esc(T(z.t).replace(/\s*\(.*\)$/,''))}</span>${on?`<i class="mono">${fmtDs(on.slice(0,10))}</i>`:''}</a>`; }).join('')}</div>
   <div class="small muted" style="margin-top:10px">${T(L('Tekan "Dah sampai? Cop pasport" dalam kad tempat bila tiba di sesuatu tempat.','Tap "Here? Stamp passport" on a place card when you arrive.'))}</div></div>${footer()}`; }

document.addEventListener('click', e=>{
  const m=e.target.closest('[data-mis]'); if(m){ e.preventDefault(); const id=m.dataset.mis; S.mission[id]=!S.mission[id]; if(!S.mission[id]) delete S.mission[id]; else vib(15); save(); render(); return; }
  const q=e.target.closest('[data-q]'); if(q){ e.preventDefault(); const [n,i,j]=q.dataset.q.split('|').map(Number); S.quiz[n]=S.quiz[n]||{}; if(S.quiz[n][i]==null){ S.quiz[n][i]=j; const ok=DAYS.find(x=>x.n===n).kid.quiz[i].a===j; vib(ok?[20,30,20]:60); } save(); render(); return; }
  const rq=e.target.closest('[data-qreset]'); if(rq){ e.preventDefault(); delete S.quiz[rq.dataset.qreset]; save(); render(); return; }
  const kg=e.target.closest('[data-kidgo]'); if(kg){ e.preventDefault(); S.kidView=true; save(); go('place/'+kg.dataset.kidgo); return; }
});
