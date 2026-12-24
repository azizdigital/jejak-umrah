/* ============ JEJAK PERJALANAN (Jejak Umrah): peta laluan hidup, kiraan detik, pengajaran hari ini, catatan & syukur, tasbih, rumusan ============ */
/* ---------- peta laluan (SVG bergaya, bukan berskala) ----------
   Kaki perjalanan diterbitkan daripada data: penerbangan (termasuk transit), urutan hotel ikut bandar,
   lawatan sehari (Taif / Badar / Jeddah) dan — jika tiada hotel — urutan bandar hari demi hari. */
const JN_POS = {kl:[328,96], jed:[80,150], mak:[120,158], taif:[170,172], mad:[108,40], badr:[56,66]};
const JN_GEO = {kl:[2.745,101.71], jed:[21.6,39.17], mak:[21.4225,39.8262], taif:[21.27,40.42], mad:[24.467,39.611], badr:[23.78,38.79]};
const JN_T = {kl:L('Kuala Lumpur','Kuala Lumpur'), jed:L('Jeddah','Jeddah'), mak:L('Makkah','Makkah'), taif:L('Taif','Taif'), mad:L('Madinah','Madinah'), badr:L('Badar','Badr')};
const JN_LBLP = {kl:[322,116,'end'], jed:[71,153,'end'], mak:[110,184,'middle'], taif:[181,171,'start'], mad:[108,25,'middle'], badr:[47,63,'end']};
const JN_CODE = {jed:'JED', mak:'MAK', taif:'TIF', mad:'MED', badr:'BDR'};
const CITY_NODE = {kl:'kl', jeddah:'jed', makkah:'mak', madinah:'mad', taif:'taif', badar:'badr'};
const kmGeo = (a,b) => { const R=6371, r=Math.PI/180, dLa=(b[0]-a[0])*r, dLo=(b[1]-a[1])*r; const h=Math.sin(dLa/2)**2+Math.cos(a[0]*r)*Math.cos(b[0]*r)*Math.sin(dLo/2)**2; return 2*R*Math.asin(Math.sqrt(h)); };
let JOURNEY = null;
function jReset(){ JOURNEY=null; }
function apNode(code, J){ const ap=AIRPORT[code]; if(ap && ap.node) return ap.node;
  const k='x'+code; if(!J.pos[k]){ const g=(ap&&ap.geo)||[24,52]; const i=Object.keys(J.pos).filter(x=>x[0]==='x').length;
    J.pos[k]=[Math.max(196,Math.min(250,190+(g[1]-45)*3))+i*4, Math.max(70,Math.min(176,150-(g[0]-21)*3.2))]; J.geo[k]=g; J.t[k]=L(code,code); J.lbl[k]=[J.pos[k][0],J.pos[k][1]+15,'middle']; J.code[k]=code; }
  return k; }
function jBuild(){ if(JOURNEY && JOURNEY.trip===TRIP) return JOURNEY;
  const J={trip:TRIP, segs:[], pos:{...JN_POS}, geo:{...JN_GEO}, t:{...JN_T}, lbl:{...JN_LBLP}, code:{...JN_CODE}, home:'kl'};
  const fl=TRIP.flights; if(fl.length){ const h=AIRPORT[fl[0].from]; J.code.kl=fl[0].from; if(h && h.node==='kl') J.t.kl=L(T(h.t).replace(/\s*\(.*\)$/,''),h.t.en.replace(/\s*\(.*\)$/,'')); }
  else J.code.kl='KUL';
  const acts=allActs().filter(x=>x.at).sort((p,q)=>p.at-q.at);
  const ref=x=>x.a.id, after=(t,pred)=>acts.find(x=>x.at>t && (!pred||pred(x))), before=(t,pred)=>[...acts].reverse().find(x=>x.at<t && (!pred||pred(x)));
  const hr=36e5; const seg=(f,t,k,a,b,o={})=>{ if(!f||!t||f===t) return; J.segs.push({f,t,k,a,b,opt:o.opt?1:0,km:Math.round(kmGeo(J.geo[f],J.geo[t])*(k==='fly'?1:1.25))}); };
  const at=r=>r instanceof Date?r:jTime(r);
  /* 1. penerbangan */
  fl.forEach(f=>seg(apNode(f.from,J), apNode(f.to,J), 'fly', [f.date,f.dep,f.depTz], [f.arrDate,f.arr,f.arrTz]));
  /* 2. darat: tempat tinggal ikut tarikh (hotel; jika tiada, bandar hari) */
  let stays=TRIP.hotels.map(h=>({node:CITY_NODE[h.city], in:h.in, out:h.out})).filter(x=>x.node);
  if(!stays.length){ DAYS.forEach(d=>{ const nd=CITY_NODE[d.city]; if(!nd||nd==='kl') return; const l=stays[stays.length-1]; if(l&&l.node===nd) l.out=d.date; else stays.push({node:nd, in:d.date, out:d.date}); }); }
  const land=fl.filter(f=>SAUDI_AP.has(f.to) && !SAUDI_AP.has(f.from)), leave=fl.filter(f=>SAUDI_AP.has(f.from) && !SAUDI_AP.has(f.to));
  const busOn=(iso,t0)=>acts.find(x=>x.a.k==='bus' && parts(x.at,TZNAME.KSA).iso===iso && (!t0||x.at>=t0));
  const leg=(f,t,b0,fallbackAt,dur)=>{ const bus=b0||null; const A=bus?bus.at:fallbackAt; const nx=bus?after(bus.at):null;
    const B=nx && nx.at-A<10*hr ? nx.at : new Date(A.getTime()+dur); seg(f,t,'bus', bus?ref(bus):A, nx&&B===nx.at?ref(nx):B); };
  const nodeKm=(a,b)=>kmGeo(J.geo[a],J.geo[b])*1.25, dur=(a,b)=>Math.max(1,nodeKm(a,b)/75)*hr;
  stays.forEach((st,i)=>{ const prev=stays[i-1];
    if(!prev){ const f=land.find(x=>x.arrDate<=st.in || x===land[0]) || null; const fromN=f?apNode(f.to,J):null;
      if(fromN && fromN!==st.node) leg(fromN, st.node, after(f.arrAt, x=>x.a.k==='bus'), new Date(f.arrAt.getTime()+hr), dur(fromN,st.node)); }
    else if(prev.node!==st.node){ const t0=zdate(prev.out,'00:00','KSA'); leg(prev.node, st.node, busOn(prev.out)||busOn(st.in,t0), zdate(st.in,'08:00','KSA'), dur(prev.node,st.node)); }
  });
  const lastSt=stays[stays.length-1]; const out=leave[leave.length-1];
  if(lastSt && out){ const toN=apNode(out.from,J); if(toN!==lastSt.node){ const b=busOn(lastSt.out) || before(out.at, x=>x.a.k==='bus' && out.at-x.at<14*hr); const A=b?b.at:new Date(out.at.getTime()-4*hr);
    const nx=b?after(b.at):null; const B=nx && nx.at<out.at && nx.at-A<8*hr ? nx : null;
    seg(lastSt.node, toN, 'bus', b?ref(b):A, B?ref(B):new Date(Math.min(out.at.getTime()-2*hr, A.getTime()+dur(lastSt.node,toN)))); } }
  /* 3. lawatan sehari (Taif, Badar, Jeddah …) dari bandar penginapan */
  const stayOn=iso=>{ const s=stays.find(x=>x.in<=iso && iso<x.out); return s&&s.node; };   // hari pindah/daftar keluar bukan lawatan sehari
  const xNodeOf=id=>{ const z=zById(id); if(!z) return null; const g=(typeof plGrp==='function'?plGrp(id):z.grp); return g==='tf'?'taif' : g==='jd'?'jed' : (id==='badar'||id==='malaikat')?'badr' : null; };
  DAYS.forEach(d=>{ const base=stayOn(d.date); if(!base) return; const xs={};
    d.acts.forEach(a=>(a.places||[]).forEach(id=>{ const n=xNodeOf(id); if(n && n!==base) (xs[n]=xs[n]||[]).push(a); }));
    const wn=CITY_NODE[d.wx]; if(wn && wn!==base && !xs[wn]) xs[wn]=[];
    Object.entries(xs).forEach(([n,list])=>{ const xa=list.map(a=>({a,at:actTime(a,d)})).filter(x=>x.at).sort((p,q)=>p.at-q.at);
      const opt=list.length && list.every(a=>a.opt); const D=dur(base,n); const day0=d.acts.map(a=>({a,at:actTime(a,d)})).filter(x=>x.at).sort((p,q)=>p.at-q.at);
      const first=xa[0], last=xa[xa.length-1];
      const bus=first ? [...day0].reverse().find(x=>x.a.k==='bus' && x.at<first.at) : day0.find(x=>x.a.k==='bus');
      const A1 = bus ? ref(bus) : first ? ref(first) : zdate(d.date,'08:00','KSA');
      const B1 = bus && first ? ref(first) : new Date(at(A1).getTime()+D);
      const lastT = last ? last.at : new Date(at(B1).getTime()+3*hr);
      const nx = day0.find(x=>x.at>lastT);
      const A2 = last && nx ? ref(last) : new Date(Math.max(lastT.getTime()+ (last?2*hr:0), at(B1).getTime()+2*hr));
      const B2 = nx && at(A2) < nx.at ? ref(nx) : new Date(at(A2).getTime()+D);
      seg(base, n, 'bus', A1, B1, {opt}); seg(n, base, 'bus', A2, B2, {opt}); }); });
  J.segs.forEach(s=>s._t=(at(s.a)||new Date(0)).getTime()); J.segs.sort((p,q)=>p._t-q._t);
  /* label hari pada setiap nod */
  const nd={}; const add=(n,k)=>{ if(n) (nd[n]=nd[n]||new Set()).add(k); }; const dayAt=t=>{ const iso=parts(t,TZNAME.KSA).iso; const d=DAYS.find(x=>x.date===iso); return d?d.n:null; };
  DAYS.forEach(d=>{ add(CITY_NODE[d.city]==='kl'?null:CITY_NODE[d.city], d.n); });
  J.segs.forEach(s=>{ const a=at(s.a), b=at(s.b); if(a) add(s.f, dayAt(a)); if(b) add(s.t, dayAt(b)); });
  const rng=set=>{ const v=[...set].filter(Boolean).sort((a,b)=>a-b); const out=[]; v.forEach(x=>{ const l=out[out.length-1]; if(l && x===l[1]+1) l[1]=x; else out.push([x,x]); });
    const p=T(L('H','D')); return out.slice(0,2).map(([a,b])=>a===b?`${p}${a}`:`${p}${a}–${b}`).join(' · ')+(out.length>2?'…':''); };
  J.days={}; for(const k in nd) J.days[k]=rng(nd[k]);
  J.nodes=[...new Set([J.home, ...J.segs.flatMap(s=>[s.f,s.t])])];
  J.brk=J.segs.map((s,i)=>s.k==='fly' && (J.pos[s.f][0]-262)*(J.pos[s.t][0]-262)<0 ? i : -1).filter(i=>i>=0);
  J.segs.forEach(s=>{ const P0=J.pos[s.f], P1=J.pos[s.t], dx=P1[0]-P0[0], dy=P1[1]-P0[1], L0=Math.hypot(dx,dy)||1, k=s.k==='fly'?.32:.16;
    let c=[(P0[0]+P1[0])/2 + dy/L0*L0*k, (P0[1]+P1[1])/2 - dx/L0*L0*k]; if(s.k==='fly' && Math.abs(dx)>120) c[1]=Math.min(c[1], Math.min(P0[1],P1[1])-L0*.28);
    s.c=c.map(v=>Math.round(v)); });
  return (JOURNEY=J); }
function jSegs(){ return jBuild().segs; }
function jTime(ref){ if(ref instanceof Date) return ref; if(Array.isArray(ref)) return zdate(ref[0],ref[1],ref[2]); for(const d of DAYS){ const a=d.acts.find(x=>x.id===ref); if(a) return actTime(a,d); } return null; }
function jProgress(){ const n=now(); return jSegs().map(s=>{ const A=jTime(s.a), B=jTime(s.b); if(!A||!B) return 0; if(B<=A) return n>=A?1:0; return n<=A?0 : n>=B?1 : (n-A)/(B-A); }); }
const qpt = (s,t) => { const J=jBuild(), P0=J.pos[s.f], P1=J.pos[s.t], C=s.c, u1=1-t; return [u1*u1*P0[0]+2*u1*t*C[0]+t*t*P1[0], u1*u1*P0[1]+2*u1*t*C[1]+t*t*P1[1]]; };
const qang = (s,t) => { const J=jBuild(), P0=J.pos[s.f], P1=J.pos[s.t], C=s.c; const dx=2*(1-t)*(C[0]-P0[0])+2*t*(P1[0]-C[0]), dy=2*(1-t)*(C[1]-P0[1])+2*t*(P1[1]-C[1]); return Math.atan2(dy,dx)*180/Math.PI; };
function jKm(pr){ pr=pr||jProgress(); return Math.round(jSegs().reduce((a,s,i)=>a+s.km*pr[i],0)); }
const fmtN = n => n.toLocaleString(S.lang==='en'?'en-GB':'ms-MY');
function journeySVG(o={}){ const J=jBuild(), SEG=J.segs, pr=jProgress(); const cur=pr.findIndex(p=>p>0&&p<1);
  let here = null; if(cur<0){ let last=-1; pr.forEach((p,i)=>{ if(p>=1) last=i; }); here = last<0?J.home:SEG[last].t; }
  const visited=new Set([J.home]); pr.forEach((p,i)=>{ if(p>=1){ visited.add(SEG[i].f); visited.add(SEG[i].t); } });
  const dPath=s=>`M${J.pos[s.f]}Q${s.c}${' '+J.pos[s.t]}`;
  const segs=SEG.map((s,i)=>`<path class="jm-plan ${s.k} ${s.opt?'opt':''}" d="${dPath(s)}"/>${pr[i]>0?`<path class="jm-done ${s.k}" pathLength="100" style="--off:${(100-pr[i]*100).toFixed(1)};--i:${i}" d="${dPath(s)}"/>`:''}`).join('');
  const brk=J.brk.map(i=>{ const s=SEG[i]; let t=.5,b=1e9; for(let k=1;k<100;k++){ const x=qpt(s,k/100)[0]; if(Math.abs(x-262)<b){ b=Math.abs(x-262); t=k/100; } } const [x,y]=qpt(s,t), a=qang(s,t);
    return `<g class="jm-brk" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${a.toFixed(0)})"><path d="M-3-5l-2 10M3-5l-2 10"/></g>`; }).join('');
  let mk='';
  if(cur>=0){ const s=SEG[cur], [x,y]=qpt(s,pr[cur]), a=qang(s,pr[cur]);
    mk = s.k==='fly' ? `<g class="jm-veh" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${a.toFixed(0)})"><circle r="9" class="jm-halo"/><path d="M-7 0h14M7 0l-5-5M7 0l-5 5M-3 0l-3-5M-3 0l-3 5" /></g>`
      : `<g class="jm-veh" transform="translate(${x.toFixed(1)} ${y.toFixed(1)})"><circle r="9" class="jm-halo"/><circle r="4.5" class="jm-dotc"/></g>`; }
  const nodes=J.nodes.map(k=>{ const [x,y]=J.pos[k], [lx,ly,an]=J.lbl[k], dy=J.days[k]||'';
    return `<g class="jm-node ${visited.has(k)?'v':''} ${here===k?'here':''}">${here===k?`<circle class="jm-pulse" cx="${x}" cy="${y}" r="6"/>`:''}<circle cx="${x}" cy="${y}" r="${k==='mak'||k==='mad'?5.5:4.2}"/>
     <text class="jm-city" x="${lx}" y="${ly}" text-anchor="${an}">${esc(T(J.t[k]))}</text>${o.compact||!dy?'':`<text class="jm-day" x="${lx}" y="${k==='mad'?ly-10:ly+9}" text-anchor="${an}">${dy}</text>`}</g>`; }).join('');
  const far=SEG.filter(s=>s.k==='fly').reduce((m,s)=>Math.max(m,s.km),0);
  return `<svg class="jmap ${o.compact?'compact':''}" viewBox="0 0 360 200" role="img" aria-label="${esc(T(L('Peta laluan perjalanan','Journey route map')))}">
   <path class="jm-sea" d="M0 30C10 42 16 50 22 54S38 64 44 72S62 92 70 104S76 136 78 150S82 186 86 200H0Z"/>
   <text class="jm-seat" transform="translate(26 150) rotate(-72)">${T(L('LAUT MERAH','RED SEA'))}</text>
   <path class="jm-land" d="M318 68C326 72 331 82 334 90S343 110 348 122L340 125C333 114 325 101 321 91S312 74 318 68Z"/>
   <g class="jm-comp" transform="translate(344 22)"><path d="M0-9L2.4-2.4 9 0 2.4 2.4 0 9-2.4 2.4-9 0-2.4-2.4Z"/><text y="-12" text-anchor="middle">${T(L('U','N'))}</text></g>
   ${J.brk.length&&far>1500?`<text class="jm-km" x="262" y="190" text-anchor="middle">≈ ${fmtN(Math.round(far/500)*500)} km</text>`:''}
   ${segs}${brk}${nodes}${mk}</svg>`; }
function journeyCard(o={}){ if(!F('route')) return ''; const st=tripDayNow(); const km=jKm();
  const lbl = st.pre ? T(L('PELAN PERJALANAN','THE PLAN')) : st.post ? T(L('PERJALANAN SELESAI','JOURNEY COMPLETE')) : `${T(L('HARI','DAY'))} ${st.n}/${DAYS.length}`;
  return `<div class="jcard ${o.compact?'compact':''} ${o.ov?'ov':''}"><div class="row jc-h"><span class="lbl">${ORN} ${lbl}</span><div class="spacer"></div><span class="lbl jc-km">${st.pre?`${fmtN(jSegs().reduce((a,s)=>a+s.km,0))} km`:`± ${fmtN(km)} km`}</span></div>${journeySVG(o)}</div>`; }
/* hentian untuk jalur laluan kad kongsi */
function jStops(){ const J=jBuild(); if(!J.segs.length) return [{k:J.home, c:J.code[J.home]||'KUL'}]; const out=[J.segs[0].f, ...J.segs.map(s=>s.t)]; return out.map(k=>({k, c:J.code[k]||k.toUpperCase()})); }

/* ---------- kiraan detik ke penerbangan (berdetik setiap saat) ---------- */
function departAt(){ const f=TRIP.flights[0]; if(f) return f.at; const g=allActs().find(x=>x.at); return g?g.at:zdate(TRIP.start,'08:00','KL'); }
function cdownLive(){ const f=TRIP.flights[0]||{no:'—', from:'', to:'', date:TRIP.start, depTz:'KL'}, g=allActs().find(x=>x.at && x.a.k==='gather') || allActs().find(x=>x.at); const gTz=g?TZNAME[g.a.tz]:TZNAME.KL; const dest=(TRIP.flights.find(x=>SAUDI_AP.has(x.to))||f).to;
  after(cdTick);
  return `<div class="cdown cdl"><div class="row"><span class="lbl">${T(L('BERLEPAS KE TANAH SUCI','DEPARTING FOR THE HOLY LAND'))}</span><div class="spacer"></div><span class="pill mono">${esc(f.no)}</span></div>
   <div class="cdl-n" id="cdl">${[['d',L('hari','days')],['h',L('jam','hrs')],['m',L('minit','min')],['s',L('saat','sec')]].map(([k,l])=>`<div><b class="mono" data-cd="${k}">--</b><span>${T(l)}</span></div>`).join('')}</div>
   <div class="cdl-route mono"><b>${esc(f.from)}</b><span class="cdl-line"><i></i>${ic('plane',16)}</span><b>${esc(dest)}</b></div>
   <div class="small">${fmtD(f.date)} · ${fmtT(departAt(),TZNAME[f.depTz]||TZNAME.KL)} (${f.depTz==='KL'?T(L('waktu Malaysia','Malaysia time')):tzAbbr(f.depTz)})${g&&g.a.k==='gather'?`<br>${esc(T(g.a.title))} ${fmtT(g.at,gTz)}`:''}</div></div>`; }
function cdTick(){ clearInterval(FX.cd); const run=()=>{ const el=$('#cdl'); if(!el){ clearInterval(FX.cd); return; }
   const ms=Math.max(0, departAt()-now()), s=Math.floor(ms/1000); const v={d:Math.floor(s/86400), h:Math.floor(s%86400/3600), m:Math.floor(s%3600/60), s:s%60};
   for(const k in v){ const b=el.querySelector(`[data-cd="${k}"]`); const t=String(v[k]).padStart(2,'0'); if(b && b.textContent!==t){ b.textContent=t; if(!RM()){ b.classList.remove('tick'); void b.offsetWidth; b.classList.add('tick'); } } }
   const tot=(departAt()-zdate(addDays(TRIP.start,-30),'00:00','KL'))||1; const line=$('.cdl-line i'); if(line) line.style.width=Math.min(100,Math.max(4,100-ms/tot*100))+'%'; };
  run(); FX.cd=setInterval(run,1000); }

/* ---------- pengajaran hari ini (dari kandungan tempat) ---------- */
function focusDay(){ const st=tripDayNow(); if(st.day) return st.day; if(st.pre) return DAYS[0];
  return [...DAYS].reverse().find(d=>dayLessons(d).length) || DAYS[DAYS.length-1]; }
function dayLessons(d){ const ids=[...new Set(d.acts.flatMap(a=>a.places||[]))].filter(id=>zById(id)); const out=[];
  ids.forEach(id=>{ const z=zById(id); (z.lesson||[]).forEach(x=>out.push({z, x})); }); return out; }
function lessonPick(d){ let ls=dayLessons(d); if(!ls.length) ls=tripPlaceIds().flatMap(id=>(zById(id).lesson||[]).map(x=>({z:zById(id),x})));
  if(!ls.length) return null; const i=((S.reflIdx||{})[d.n] ?? hashS(d.date)) % ls.length; return {...ls[i], i, n:ls.length}; }
function reflCard(d){ if(!F('lesson')) return ''; const p=lessonPick(d); if(!p) return '';
  return `<button class="refl" data-jx="lesson" data-n="${d.n}"><span class="lbl">${ORN} ${T(L('PENGAJARAN HARI INI','TODAY\'S REFLECTION'))}</span>
   <span class="rf-q sf">${esc(T(p.x))}</span><span class="small rf-by">— ${esc(T(p.z.t).replace(/\s*\(.*\)$/,''))}</span></button>`; }
function lessonSheet(n){ const d=DAYS.find(x=>x.n===n); const ls=dayLessons(d); const p=lessonPick(d);
  const by={}; ls.forEach(o=>{ (by[o.z.id]=by[o.z.id]||{z:o.z, xs:[]}).xs.push(o.x); });
  openSheet(`<div class="sheet-h"><div class="lbl">${T(L('HARI','DAY'))} ${d.n} · ${esc(T(d.t))}</div><div class="h2" style="margin:4px 0 0">${ORN}<span>${T(L('Pengajaran hari ini','Today\'s reflections'))}</span></div></div>
   ${p?`<blockquote class="rf-big sf">${esc(T(p.x))}<cite class="small">— ${esc(T(p.z.t))}</cite></blockquote>`:''}
   ${Object.values(by).map(g=>`<div class="rf-grp"><b class="sf">${esc(T(g.z.t))}</b><ul>${g.xs.map(x=>`<li>${esc(T(x))}</li>`).join('')}</ul></div>`).join('')||`<div class="empty small">${T(L('Tiada tempat ziarah hari ini — renungi perjalanan dan doa anda.','No visits today — reflect on the journey and your prayers.'))}</div>`}
   <div class="grid2" style="margin-top:12px"><button class="btn ghost sm" data-jx="lnext" data-n="${n}">${T(L('Pengajaran lain','Another one'))} ↻</button><button class="btn sm" data-jx="journal" data-n="${n}">${ic('pen',16)} ${T(L('Tulis catatan','Write a note'))}</button></div>`); }

/* ---------- catatan & syukur harian ---------- */
function jEntry(n){ const j=(S.journal||{})[n]||{}; return {note:j.note||'', sy:(j.sy||['','','']).concat(['','','']).slice(0,3)}; }
function journalSheet(n){ const d=DAYS.find(x=>x.n===n); const j=jEntry(n);
  openSheet(`<div class="sheet-h"><div class="lbl">${T(L('HARI','DAY'))} ${d.n} · ${fmtD(d.date)}</div><div class="h2" style="margin:4px 0 0">${ic('pen',18)}<span>${T(L('Catatan & syukur','Notes & gratitude'))}</span></div></div>
   <label class="fld"><span>${T(L('Apa yang paling terkesan di hati hari ini?','What touched your heart most today?'))}</span><textarea id="jNote" rows="4" maxlength="1200" placeholder="${T(L('Tulis ringkas — untuk kenangan anda sendiri…','A few lines — just for you to remember…'))}">${esc(j.note)}</textarea></label>
   <div class="fld"><span>${T(L('Tiga perkara yang saya syukuri','Three things I\'m grateful for'))}</span>${j.sy.map((x,i)=>`<div class="sy-row"><i class="sf">${i+1}</i><input data-sy="${i}" maxlength="140" value="${esc(x)}" placeholder="${T([L('Cth: dapat solat di saf hadapan','e.g. praying in the front rows'),L('Cth: keluarga sihat','e.g. the family is well'),L('Cth: cuaca nyaman','e.g. pleasant weather')][i])}"></div>`).join('')}</div>
   <div class="small muted">${ic('info',14)} ${T(L('Disimpan automatik dalam telefon ini sahaja. Boleh dieksport dari Lagi → Jurnal.','Saved automatically on this phone only. Export from More → Journal.'))}</div>
   <div class="grid2" style="margin-top:12px"><button class="btn ghost sm" data-go="jurnal">${ic('book',16)} ${T(L('Semua hari','All days'))}</button><button class="btn sm" id="jDone">${u('save')}</button></div>`);
  const sv=()=>{ S.journal=S.journal||{}; const e={note:$('#jNote').value.trim(), sy:$$('[data-sy]').map(x=>x.value.trim())}; if(!e.note && !e.sy.some(Boolean)) delete S.journal[n]; else S.journal[n]=e; save(); };
  $('#jNote').addEventListener('input', sv); $$('[data-sy]').forEach(x=>x.addEventListener('input', sv));
  $('#jDone').onclick=()=>{ sv(); closeSheet(); toast(T(L('Catatan disimpan','Note saved'))); if(['jurnal'].includes(route().v)) render(); }; }
function journalText(){ const ln=[`${APP_NAME.toUpperCase()} — ${T(L('Jurnal Perjalanan','Travel Journal'))}`, `${T(TRIP.title)} · ${fmtD(TRIP.start,false)} – ${fmtD(TRIP.end,false)}`, '='.repeat(40), ''];
  DAYS.forEach(d=>{ const j=jEntry(d.n), st=[...new Set(d.acts.flatMap(a=>a.places||[]))].filter(id=>S.stamp[id]&&zById(id)).map(id=>T(zById(id).t)); const zk=zkDay(d.date);
    if(!j.note && !j.sy.some(Boolean) && !st.length && !zk) return;
    ln.push(`${T(L('Hari','Day'))} ${d.n} · ${fmtD(d.date)} · ${T(d.t)}`);
    if(j.note) ln.push(`${T(L('Catatan','Note'))}: ${j.note}`);
    j.sy.filter(Boolean).forEach((x,i)=>ln.push(`${T(L('Syukur','Grateful'))} ${i+1}: ${x}`));
    if(st.length) ln.push(`${T(L('Tempat dicop','Places stamped'))}: ${st.join(', ')}`);
    if(zk) ln.push(`${T(L('Zikir','Dhikr'))}: ${fmtN(zk)}`); ln.push(''); });
  const s=tripSummary(); ln.push('-'.repeat(40), `${T(L('Tempat dicop','Places stamped'))}: ${s.st}/${s.tot} · ${T(L('Jarak','Distance'))}: ± ${fmtN(s.km)} km · ${T(L('Zikir','Dhikr'))}: ${fmtN(s.zk)}`);
  return ln.join('\n'); }

/* ---------- tasbih / kiraan zikir ---------- */
const ZK = [
 {k:'subhanallah', t:L('Subhanallah','Subhanallah'), ar:'سُبْحَانَ ٱللَّٰهِ'},
 {k:'alhamdulillah', t:L('Alhamdulillah','Alhamdulillah'), ar:'ٱلْحَمْدُ لِلَّٰهِ'},
 {k:'allahuakbar', t:L('Allahu Akbar','Allahu Akbar'), ar:'ٱللَّٰهُ أَكْبَرُ'},
 {k:'istighfar', t:L('Astaghfirullah','Astaghfirullah'), ar:'أَسْتَغْفِرُ ٱللَّٰهَ'},
 {k:'selawat', t:L('Selawat','Salawat'), ar:'اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ'}];
const zkIso = () => parts(now(), viewTZ()).iso;
const zkDay = iso => Object.values((S.zikir||{})[iso]||{}).reduce((a,b)=>a+b,0);
const zkAll = () => Object.keys(S.zikir||{}).reduce((a,k)=>a+zkDay(k),0);
function tasbihSheet(){ S.zikir=S.zikir||{}; const k=S.zkSel||'subhanallah'; const z=ZK.find(x=>x.k===k)||ZK[0]; const iso=zkIso(); const c=((S.zikir[iso]||{})[z.k])||0;
  const C=2*Math.PI*88;
  openSheet(`<div class="sheet-h"><div class="h2" style="margin:0">${ic('beads',18)}<span>${T(L('Tasbih','Tasbih'))}</span></div></div>
   <div class="chips zkchips">${ZK.map(x=>`<button class="chip ${x.k===z.k?'on':''}" data-zk="${x.k}">${esc(T(x.t))}</button>`).join('')}</div>
   <button class="tsb" id="tsbTap" aria-label="${T(L('Tekan untuk kira','Tap to count'))}"><svg viewBox="0 0 200 200" aria-hidden="true"><circle class="tsb-bg" cx="100" cy="100" r="88"/><circle class="tsb-fg" id="tsbRing" cx="100" cy="100" r="88" stroke-dasharray="${C}" stroke-dashoffset="${C*(1-(c%33)/33)}"/></svg>
    <span class="tsb-in"><span class="ar">${z.ar}</span><b class="mono" id="tsbN">${c}</b><span class="small">${T(L('pusingan','round'))} <span id="tsbR">${c%33}</span>/33</span></span></button>
   <div class="row tsb-row"><button class="mini" id="tsbUndo">−1</button><div class="spacer"></div><span class="small muted">${T(L('Hari ini','Today'))} <b class="mono" id="tsbD">${fmtN(zkDay(iso))}</b> · ${T(L('Sepanjang trip','Whole trip'))} <b class="mono" id="tsbA">${fmtN(zkAll())}</b></span></div>
   <div class="small muted" style="margin-top:8px">${T(L('Getaran setiap 33. Kiraan disimpan dalam telefon sahaja — sekadar membantu, bukan untuk dibandingkan.','Vibrates every 33. Counts stay on this phone — a helper, not a scoreboard.'))}</div>`, {center:1});
  const upd=(d)=>{ const o=S.zikir[iso]=S.zikir[iso]||{}; o[z.k]=Math.max(0,(o[z.k]||0)+d); const n=o[z.k]; save();
    $('#tsbN').textContent=n; $('#tsbR').textContent=n%33; $('#tsbRing').setAttribute('stroke-dashoffset', C*(1-(n%33)/33)); $('#tsbD').textContent=fmtN(zkDay(iso)); $('#tsbA').textContent=fmtN(zkAll());
    if(d>0){ const b=$('#tsbTap'); if(n%33===0){ vib([30,50,30]); snd('round'); b.classList.remove('full'); void b.offsetWidth; b.classList.add('full'); } else { vib(8); snd('tap'); } b.classList.remove('pr'); void b.offsetWidth; b.classList.add('pr'); } };
  $('#tsbTap').onclick=()=>upd(1); $('#tsbUndo').onclick=()=>upd(-1); }

/* ---------- rumusan perjalanan ---------- */
function tripSummary(){ const st=tripDayNow(); const ids=tripPlaceIds();
  return {days: st.pre?0:st.post?DAYS.length:st.n, st:ids.filter(id=>S.stamp[id]).length, tot:ids.length, km:jKm(), zk:zkAll(), jr:Object.keys(S.journal||{}).length, mi:Object.keys(S.mission).filter(k=>S.mission[k]).length}; }
function summaryBlock(){ const s=tripSummary();
  const it=[[s.days+'/'+DAYS.length,L('hari','days')],[`${s.st}/${s.tot}`,L('tempat dicop','places stamped')],['± '+fmtN(s.km),L('km perjalanan','km travelled')],[fmtN(s.zk),L('zikir dikira','dhikr counted')],[s.jr,L('hari dicatat','days journaled')],[s.mi,L('misi anak','kids\' missions')]];
  return `<div class="sumcard"><div class="lbl">${ORN} ${T(L('RUMUSAN PERJALANAN','JOURNEY SUMMARY'))} ${ORN}</div>
   <div class="sumgrid">${it.map(([v,l])=>`<div><b class="mono">${v}</b><span>${esc(T(l))}</span></div>`).join('')}</div>
   ${journeySVG({compact:1})}<div class="small muted">${T(L('Jarak ialah anggaran laluan jalan & udara.','Distance is an estimate of road & air routes.'))}</div></div>`; }
function summarySheet(){ openSheet(`${summaryBlock()}<div class="grid2" style="margin-top:12px"><button class="btn ghost sm" data-go="jurnal">${ic('book',16)} ${T(L('Jurnal','Journal'))}</button><button class="btn sm" data-jx="share">${ic('share',16)} ${T(L('Kongsi','Share'))}</button></div>`, {center:1}); }

/* ---------- halaman "Jejak" dalam Hari Ini (muat satu skrin) ---------- */
const jejakTiles = () => { const st=tripDayNow(); return [['share','share',st.day?L('Kongsi hari ini','Share today'):st.pre?L('Kongsi kiraan','Share countdown'):L('Kongsi rumusan','Share summary'),'card'],
    ['journal','pen',L('Catatan & syukur','Notes & gratitude'),'jurnal'],['tasbih','beads',L('Tasbih','Tasbih'),'tasbih'],['summary','trophy',L('Rumusan','Summary'),'jurnal']].filter(t=>F(t[3])); };
function jejakOn(){ return F('route') || F('lesson') || jejakTiles().length>0; }
function jejakPage(){ if(!jejakOn()) return ''; const d=focusDay(); const tiles=jejakTiles();
  return `${journeyCard({compact:1})}${reflCard(d)}
   <div class="jtiles">${tiles.map(([k,i,t])=>`<button class="jtile" data-jx="${k}" data-n="${d.n}"><span class="ti">${ic(i,20)}</span><span>${esc(T(t))}</span></button>`).join('')}</div>`; }

/* ---------- halaman Jurnal (boleh skrol) ---------- */
VIEWS.jurnal = () => { if(!F('jurnal')) return VIEWS.more({}); const st=tripDayNow();
  return `${hdr(T(L('Jurnal perjalanan','Travel journal')), T(L('Catatan, syukur & zikir harian — untuk kenangan keluarga.','Daily notes, gratitude & dhikr — a family keepsake.')))}
   ${summaryBlock()}
   <div class="grid2" style="margin-top:10px">${F('tasbih')?`<button class="btn ghost sm" data-jx="tasbih">${ic('beads',16)} ${T(L('Tasbih','Tasbih'))}</button>`:''}<button class="btn ghost sm" id="jExp">${ic('dl',16)} ${T(L('Eksport (.txt)','Export (.txt)'))}</button></div>
   ${sec(T(L('Hari demi hari','Day by day')))}
   <div class="jlist">${DAYS.map(d=>{ const j=jEntry(d.n), has=j.note||j.sy.some(Boolean), zk=zkDay(d.date), fut=st.pre||(!st.post&&d.n>st.n);
     return `<button class="jrow ${has?'has':''} ${fut?'fut':''}" data-jx="journal" data-n="${d.n}"><span class="jr-n mono">${d.n}</span><span class="jr-b"><b>${esc(T(d.t))}</b><span class="small muted">${fmtDs(d.date)}${zk?` · ${ic('beads',12)} ${fmtN(zk)}`:''}</span>${has?`<span class="small jr-t">${esc(j.note||j.sy.filter(Boolean).join(' · '))}</span>`:''}</span>${ic(has?'edit':'plus',16)}</button>`; }).join('')}</div>
   ${footer()}`; };
TITLES.jurnal='more';
document.addEventListener('click', e=>{
  if(e.target.closest('#jExp')){ dl(`${APP_SLUG}-jurnal-${new Date().toISOString().slice(0,10)}.txt`, journalText(), 'text/plain;charset=utf-8'); toast(T(L('Jurnal dimuat turun','Journal downloaded'))); return; }
  const z=e.target.closest('[data-zk]'); if(z){ S.zkSel=z.dataset.zk; save(); tasbihSheet(); return; }
  const j=e.target.closest('[data-jx]'); if(!j) return; e.preventDefault(); const n=+(j.dataset.n||focusDay().n), k=j.dataset.jx;
  if(k==='lesson') lessonSheet(n);
  else if(k==='lnext'){ const d=DAYS.find(x=>x.n===n), p=lessonPick(d); if(!p) return; S.reflIdx=S.reflIdx||{}; S.reflIdx[n]=(p.i+1)%p.n; save(); lessonSheet(n); const c=$('.refl .rf-q'), by=$('.refl .rf-by'), q=lessonPick(d); if(c&&q){ c.textContent=T(q.x); if(by) by.textContent='— '+T(q.z.t).replace(/\s*\(.*\)$/,''); } }
  else if(k==='journal') journalSheet(n);
  else if(k==='tasbih') tasbihSheet();
  else if(k==='summary') summarySheet();
  else if(k==='share') shareSheet();
});
