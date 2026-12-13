/* ============ KESAN: animasi masuk, cop dakwat, konfeti, bunyi kecil (WebAudio), sambutan lencana ============
   Semua ringan, tanpa pustaka luar. Hormati prefers-reduced-motion (tiada animasi, tiada konfeti). */
const RM = () => { if(!F('fx')) return true; try{ return matchMedia('(prefers-reduced-motion: reduce)').matches; }catch(e){ return false; } };   /* ciri fx OFF = sama seperti kurangkan gerakan */
Object.assign(IC, {
 vol:'<path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/>',
 mute:'<path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M17 9l5 6M22 9l-5 6"/>',
 share:'<circle cx="18" cy="5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="19" r="2.5"/><path d="M8.2 10.8l7.6-4.4M8.2 13.2l7.6 4.4"/>',
 qr:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 14h3v3h-3zM18 18h3v3h-3zM14 20v1M20 14v1"/>',
 pen:'<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13 7l4 4"/><path d="M14 20h6"/>',
 beads:'<circle cx="12" cy="4.5" r="1.6"/><circle cx="17.3" cy="6.7" r="1.6"/><circle cx="19.5" cy="12" r="1.6"/><circle cx="17.3" cy="17.3" r="1.6"/><circle cx="6.7" cy="6.7" r="1.6"/><circle cx="4.5" cy="12" r="1.6"/><circle cx="6.7" cy="17.3" r="1.6"/><path d="M12 19.5v2.5"/><circle cx="12" cy="19.5" r="1.6"/>',
 route:'<circle cx="6" cy="18" r="2.5"/><circle cx="18" cy="6" r="2.5"/><path d="M8.5 18H15a3 3 0 0 0 0-6H9a3 3 0 0 1 0-6h6.5"/>',
 medal:'<circle cx="12" cy="15" r="5"/><path d="M8.5 11L6 3h4l2 5 2-5h4l-2.5 8"/><path d="M12 13v4"/>'
});

const FX = {post:[], lastKey:null, busy:false, queue:[]};
/* panggil fn sekali selepas render() seterusnya */
const fxAfter = fn => FX.post.push(fn);

/* ---------- animasi masuk bila laluan bertukar ---------- */
(function(){ const _render = render;
  render = function(){ const k = FORCED || location.hash || '#home';
    _render.apply(this, arguments);
    const v=$('#view');
    if(k!==FX.lastKey){ FX.lastKey=k; if(v && !RM()){ v.classList.remove('enter'); void v.offsetWidth; v.classList.add('enter'); clearTimeout(FX.et); FX.et=setTimeout(()=>v.classList.remove('enter'), 900); countUp(v); } }
    const p=FX.post; FX.post=[]; p.forEach(f=>{ try{ f(); }catch(e){ console.error(e); } });
    try{ fxCheckAwards(); }catch(e){ console.error(e); }
  };
})();

function countUp(root){ $$('[data-count]',root).forEach(el=>{ const to=+el.dataset.count; if(!(to>0)) return; const t0=performance.now(), D=700;
  (function f(t){ const k=Math.min(1,(t-t0)/D), e=1-Math.pow(1-k,3); el.textContent=Math.round(to*e); if(k<1) requestAnimationFrame(f); })(t0); }); }

/* ---------- bunyi (WebAudio, tiada fail) — mati secara lalai ---------- */
const SND = {c:null};
function snd(kind){ if(!S.sound || !F('fx')) return; try{
  const C = SND.c || (SND.c = new (window.AudioContext||window.webkitAudioContext)()); if(C.state==='suspended') C.resume();
  const t0 = C.currentTime;
  const note=(f,st,d,type='sine',g=.12)=>{ const o=C.createOscillator(), v=C.createGain(); o.type=type; o.frequency.setValueAtTime(f,t0+st);
    v.gain.setValueAtTime(.0001,t0+st); v.gain.exponentialRampToValueAtTime(g,t0+st+.015); v.gain.exponentialRampToValueAtTime(.0001,t0+st+d);
    o.connect(v); v.connect(C.destination); o.start(t0+st); o.stop(t0+st+d+.05); };
  if(kind==='ok'){ note(880,0,.18); note(1318.5,.09,.32); }
  else if(kind==='no'){ note(220,0,.2,'triangle',.09); note(174.6,.12,.3,'triangle',.08); }
  else if(kind==='tap'){ note(1250,0,.05,'sine',.04); }
  else if(kind==='round'){ note(784,0,.12,'sine',.08); note(1046.5,.08,.25,'sine',.08); }
  else if(kind==='stamp'){ const n=C.createBuffer(1, C.sampleRate*.14, C.sampleRate), d=n.getChannelData(0); for(let i=0;i<d.length;i++) d[i]=(Math.random()*2-1)*Math.pow(1-i/d.length,3);
    const s=C.createBufferSource(), f=C.createBiquadFilter(), v=C.createGain(); s.buffer=n; f.type='lowpass'; f.frequency.value=420; v.gain.value=.5; s.connect(f); f.connect(v); v.connect(C.destination); s.start(t0);
    note(95,0,.16,'sine',.25); }
  else if(kind==='win'){ [523.25,659.25,783.99,1046.5].forEach((f,i)=>note(f,i*.09,.35,'sine',.09)); note(1318.5,.38,.6,'sine',.07); }
}catch(e){} }

/* ---------- konfeti (kanvas, ±1.8 s) ---------- */
function confetti(o={}){ if(RM()) return; const cv=document.createElement('canvas'); cv.className='fx-confetti'; document.body.appendChild(cv);
  const dpr=Math.min(2,window.devicePixelRatio||1), W=innerWidth, H=innerHeight; cv.width=W*dpr; cv.height=H*dpr; const g=cv.getContext('2d'); g.scale(dpr,dpr);
  const cols=['#D9B45B','#A8803A','#1F4D3A','#2C6B50','#F4ECDD','#7A2E2E','#E8C877'];
  const ox=o.x ?? W/2, oy=o.y ?? H*.35, N=o.n||90;
  const ps=Array.from({length:N},()=>{ const a=-Math.PI/2+(Math.random()-.5)*Math.PI*1.1, s=5+Math.random()*8;
    return {x:ox,y:oy,vx:Math.cos(a)*s,vy:Math.sin(a)*s-2,r:Math.random()*6.28,vr:(Math.random()-.5)*.3,w:5+Math.random()*6,h:3+Math.random()*4,c:cols[Math.random()*cols.length|0],k:Math.random()<.22?'star':Math.random()<.5?'rect':'dot'}; });
  const t0=performance.now();
  (function fr(t){ const e=t-t0; g.clearRect(0,0,W,H); const al=Math.max(0,1-Math.max(0,e-1100)/700);
    ps.forEach(p=>{ p.vy+=.28; p.vx*=.985; p.x+=p.vx; p.y+=p.vy; p.r+=p.vr; g.save(); g.globalAlpha=al; g.translate(p.x,p.y); g.rotate(p.r); g.fillStyle=p.c;
      if(p.k==='rect') g.fillRect(-p.w/2,-p.h/2,p.w,p.h); else if(p.k==='dot'){ g.beginPath(); g.arc(0,0,p.h*.7,0,7); g.fill(); }
      else { g.beginPath(); for(let i=0;i<16;i++){ const rr=i%2?p.w*.42:p.w; const a=i*Math.PI/8; g.lineTo(Math.cos(a)*rr,Math.sin(a)*rr); } g.fill(); }
      g.restore(); });
    if(e<1800) requestAnimationFrame(fr); else cv.remove(); })(t0); }

/* "+10" terapung dari satu elemen */
function floatPts(el, txt){ if(!el) return; const r=el.getBoundingClientRect(); const f=document.createElement('div'); f.className='fx-float mono'; f.textContent=txt;
  f.style.left=(r.left+r.width/2)+'px'; f.style.top=(r.top+r.height/2)+'px'; document.body.appendChild(f); setTimeout(()=>f.remove(), RM()?900:1300); }

/* ---------- COP DAKWAT (SVG) — bentuk, warna & sudut tetap bagi setiap tempat ---------- */
const hashS = s => { let h=7; for(const c of String(s)) h=(h*31+c.charCodeAt(0))>>>0; return h; };
function stampMeta(id){ const z=zById(id); const reg=typeof plRegOf==='function'?plRegOf(id):null; const h=hashS(id);
  const icn={makkah:'kaabah', madinah:'moon', taif:'mountain', lain:'flag'}[reg&&reg.id]||'star';
  return {z, reg, h, shape:h%4, ink:(h>>3)%5, rot:((h>>5)%25)-12, icn}; }
function stampName(z){ return T(z.t).replace(/\s*\(.*\)$/,'').toUpperCase(); }
function wrap2(s, max){ const w=s.split(' '); const out=['']; w.forEach(x=>{ const c=out[out.length-1]; if((c+' '+x).trim().length>max && c && out.length<3) out.push(x); else out[out.length-1]=(c+' '+x).trim(); }); return out.slice(0,3); }
function inkStamp(id, o={}){ const m=stampMeta(id); if(!m.z) return ''; const iso=isoLocal(S.stamp[id]||o.date||now().toISOString());
  const dt=`${iso.slice(8,10)}·${iso.slice(5,7)}·${iso.slice(2,4)}`; const nm=stampName(m.z); const city=m.reg?T(m.reg.t).toUpperCase():'';
  const dn=placeDays(id)[0]; const pid='sp'+(o.uid||'')+id.replace(/[^a-z0-9]/gi,'');
  const icon=`<g transform="translate(38 ${m.shape<2?30:21}) scale(1)" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${IC[m.icn]}</g>`;
  const star=(x,y,r)=>`<path transform="translate(${x} ${y}) scale(${r/20})" d="M0-20l5 8.5 9.5-2.5-2.5 9.5L20 0l-8 2.5 2.5 9.5-9.5-2.5L0 20l-5-8.5-9.5 2.5 2.5-9.5L-20 0l8-2.5-2.5-9.5 9.5 2.5z" fill="currentColor" stroke="none"/>`;
  let body='';
  if(m.shape===0 || m.shape===1){ // bulat / oktagon dengan teks melengkung
    const ring = m.shape===0 ? `<circle cx="50" cy="50" r="46" stroke-width="3.2"/><circle cx="50" cy="50" r="32.5" stroke-width="1.3"/>`
      : `<polygon points="${Array.from({length:8},(_,i)=>{ const a=Math.PI/8+i*Math.PI/4; return `${(50+47*Math.cos(a)).toFixed(1)},${(50+47*Math.sin(a)).toFixed(1)}`; }).join(' ')}" stroke-width="3.2"/><circle cx="50" cy="50" r="32.5" stroke-width="1.3" stroke-dasharray="2 2"/>`;
    const fs = nm.length>22?6.2:nm.length>16?7:8;
    body=`<g fill="none" stroke="currentColor">${ring}</g>
     <defs><path id="${pid}t" d="M13.5 50A36.5 36.5 0 0 1 86.5 50"/><path id="${pid}b" d="M10.5 50A39.5 39.5 0 0 0 89.5 50"/></defs>
     <text class="stx" font-size="${fs}"><textPath href="#${pid}t" startOffset="50%" text-anchor="middle">${esc(nm)}</textPath></text>
     <text class="stx" font-size="6.6"><textPath href="#${pid}b" startOffset="50%" text-anchor="middle">${esc(city)} · ${T(L('HARI','DAY'))} ${dn}</textPath></text>
     ${star(12.5,50,3.2)}${star(87.5,50,3.2)}${icon}<text class="stm" x="50" y="67" text-anchor="middle" font-size="8.2">${dt}</text>`;
  } else { // bujur / segi empat bertakuk dengan teks lurus
    const frame = m.shape===2 ? `<ellipse cx="50" cy="50" rx="47" ry="37" stroke-width="3"/><ellipse cx="50" cy="50" rx="42" ry="32" stroke-width="1.1"/>`
      : `<path d="M10 16h80v68H10z" stroke-width="3" stroke-dasharray="7 2.2"/><path d="M15 21h70v58H15z" stroke-width="1.1"/>`;
    const ov=m.shape===2, ln=wrap2(nm, ov?14:13); const fs=ln.length>2?6.4:ln.some(x=>x.length>11)?7.4:8.6; const y0=50-(ln.length-1)*fs*.55+(ov?4:6);
    body=`<g fill="none" stroke="currentColor">${frame}</g>${icon.replace('translate(38 21)',ov?'translate(43 21) scale(.58)':'translate(41.5 22) scale(.7)')}
     ${ln.map((x,i)=>`<text class="stx" x="50" y="${(y0+i*fs*1.1).toFixed(1)}" text-anchor="middle" font-size="${fs}">${esc(x)}</text>`).join('')}
     <text class="stm" x="50" y="${ov?70:75}" text-anchor="middle" font-size="6.6" textLength="${ov?52:62}" lengthAdjust="spacingAndGlyphs">${esc(city)} · ${dt}</text>`;
  }
  return `<svg class="ink ink${m.ink} ${o.cls||''}" viewBox="0 0 100 100" style="--rot:${m.rot}deg" role="img" aria-label="${esc(T(m.z.t))}"><g filter="url(#inkRough)">${body}</g></svg>`; }

/* penapis dakwat (sekali dalam dokumen) */
document.addEventListener('DOMContentLoaded', ()=>{ document.body.insertAdjacentHTML('beforeend', `<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs>
 <filter id="inkRough" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="7" result="n"/>
  <feDisplacementMap in="SourceGraphic" in2="n" scale="1.1" result="d"/><feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -1.3 0 0 0 1.55" result="m"/>
  <feComposite in="d" in2="m" operator="in"/></filter></defs></svg>`); });

/* ---------- Tindanan "Cop!" ---------- */
function fxOverlay(html, cls, ms){ if(!F('fx')) return null; const d=document.createElement('div'); d.className='fx-ov '+(cls||''); d.setAttribute('role','status'); d.innerHTML=html; document.body.appendChild(d);
  FX.busy=true; const close=()=>{ if(!d.isConnected) return; d.classList.add('out'); setTimeout(()=>{ d.remove(); FX.busy=false; fxNextAward(); }, RM()?0:260); };
  d.addEventListener('click', close); requestAnimationFrame(()=>d.classList.add('on')); if(ms) setTimeout(close, RM()?Math.min(ms,1600):ms); return d; }
function fxStamp(id){ const z=zById(id); if(!z) return; snd('stamp'); vib([10,30,60]);
  fxOverlay(`<div class="fx-stampwrap">${inkStamp(id,{uid:'ov',cls:'big'})}<div class="fx-ring"></div></div>
   <div class="fx-cap"><div class="lbl">${T(L('PASPORT ZIARAH','ZIYARAH PASSPORT'))}</div><b class="sf">${esc(T(z.t).replace(/\s*\(.*\)$/,''))}</b><span class="small">${T(L('Alhamdulillah — sudah sampai!','Alhamdulillah — you made it!'))}</span></div>`, 'stamp', 1700); }

/* tangkap tekan "Dah sampai? Cop" sebelum pengendali asal (fasa tangkap) */
document.addEventListener('click', e=>{ const s=e.target.closest('[data-stamp]'); if(!s) return; const id=s.dataset.stamp; if(S.stamp[id]) return;
  const days=placeDays(id).map(n=>DAYS.find(d=>d.n===n));
  const full=d=>[...new Set(d.acts.flatMap(a=>a.places||[]))].filter(x=>zById(x)).every(x=>S.stamp[x]);
  const before=days.filter(full).map(d=>d.n);
  fxAfter(()=>{ if(!S.stamp[id]) return; fxStamp(id);
    const now=days.filter(d=>full(d) && !before.includes(d.n));
    if(now.length) setTimeout(()=>{ confetti(); snd('win'); toast(T(L(`MasyaAllah! Semua tempat Hari ${now[0].n} sudah dicop`,`MashaAllah! Every place on Day ${now[0].n} is stamped`))); }, RM()?0:900); });
}, true);

/* ---------- Mata, tahap & pencapaian (mod anak) ---------- */
const LEVELS = [[0,L('Musafir Cilik','Little Traveller')],[40,L('Pengembara Muda','Young Explorer')],[100,L('Penjejak Sirah','Seerah Tracker')],[200,L('Pencari Ilmu','Seeker of Knowledge')],
 [330,L('Duta Tanah Suci','Holy Land Ambassador')],[500,L('Wira Ziarah','Ziyarah Hero')],[720,L('Bintang Haramain','Star of the Two Holy Mosques')]];
function kidPts(){ const ids=tripPlaceIds(); const st=ids.filter(id=>S.stamp[id]).length; const mi=Object.keys(S.mission).filter(k=>S.mission[k]).length;
  let qz=0, full=0; DAYS.forEach(d=>{ const s=quizScore(d.n); qz+=s; if(quizFull(d)) full++; }); const bd=(BADGES.length?BADGES:badgesBuild()).filter(b=>b.ok()).length;
  return {pts:st*10+mi*5+qz*3+full*5+bd*20, st, mi, qz, full, bd}; }
function kidLevel(p){ let i=0; LEVELS.forEach((l,k)=>{ if(p>=l[0]) i=k; }); const nx=LEVELS[i+1]; return {i, n:i+1, t:LEVELS[i][1], from:LEVELS[i][0], to:nx?nx[0]:null, next:nx?nx[1]:null}; }
const regStamped = r => tripPlaceIds().some(id=>S.stamp[id] && plRegOf(id)?.id===r);
function missionStreak(){ let best=0, cur=0; DAYS.filter(d=>d.kid.mission.length).forEach(d=>{ if(missionFull(d)){ cur++; best=Math.max(best,cur); } else cur=0; }); return best; }
const ACH = [
 {id:'first', ic:'stamp', t:L('Cop Pertama','First Stamp'), d:L('Cop tempat pertama','Stamp your first place'), p:()=>[kidPts().st,1]},
 {id:'st10', ic:'stamp', t:L('Pengumpul Cop','Stamp Collector'), d:L('10 cop dalam pasport','10 stamps in the passport'), p:()=>[kidPts().st,10]},
 {id:'st25', ic:'book', t:L('Kolektor Agung','Grand Collector'), d:L('25 cop dalam pasport','25 stamps in the passport'), p:()=>[kidPts().st,25]},
 {id:'four', ic:'compass', t:L('Semua Penjuru','Every Corner'), d:L('Cop sekurang-kurangnya satu tempat di setiap kawasan dalam jadual','Stamp at least one place in every area on the schedule'), p:()=>{ const R=plGroups().map(r=>r.id); return [R.filter(regStamped).length, Math.max(1,R.length)]; }},
 {id:'mi10', ic:'target', t:L('Rajin Bermisi','Mission Keen'), d:L('Siapkan 10 misi','Finish 10 missions'), p:()=>[kidPts().mi,10]},
 {id:'qz20', ic:'quiz', t:L('Otak Geliga','Sharp Mind'), d:L('20 jawapan kuiz betul','20 correct quiz answers'), p:()=>[kidPts().qz,20]},
 {id:'perfect', ic:'star', t:L('Hari Sempurna','Perfect Day'), d:L('Semua misi + markah penuh kuiz pada hari yang sama','All missions + full quiz marks on one day'), p:()=>[DAYS.some(d=>missionFull(d) && quizFull(d))?1:0,1]},
 {id:'streak', ic:'sun', t:L('Tiga Hari Berturut','Three in a Row'), d:L('Misi lengkap 3 hari berturut-turut','Missions complete 3 days in a row'), p:()=>[missionStreak(),3]}
];
const achOk = a => { const [c,t]=a.p(); return c>=t; };

/* sambutan bila lencana / pencapaian / tahap baru diperoleh (sekali sahaja) */
function fxCheckAwards(){ badgesBuild(); const b=BADGES.filter(x=>x.ok()).map(x=>x.id), a=ACH.filter(achOk).map(x=>x.id), lv=kidLevel(kidPts().pts).n;
  if(!S.kidSeen){ S.kidSeen={b, a, lv}; save(); return; }
  const ks=S.kidSeen; const nb=b.filter(x=>!ks.b.includes(x)), na=a.filter(x=>!ks.a.includes(x)), up=lv>ks.lv;
  if(!nb.length && !na.length && !up){ if(lv<ks.lv || b.length<ks.b.length || a.length<ks.a.length){ ks.b=b; ks.a=a; ks.lv=lv; save(); } return; }
  nb.forEach(id=>{ const x=BADGES.find(q=>q.id===id); FX.queue.push({ic:x.ic, k:T(L('LENCANA BARU','NEW BADGE')), t:x.t, d:x.d}); });
  na.forEach(id=>{ const x=ACH.find(q=>q.id===id); FX.queue.push({ic:x.ic, k:T(L('PENCAPAIAN','ACHIEVEMENT')), t:x.t, d:x.d}); });
  if(up){ const L1=kidLevel(kidPts().pts); FX.queue.push({lv:L1.n, k:T(L('NAIK TAHAP!','LEVEL UP!')), t:L1.t, d:L(`Tahap ${L1.n} · ${kidPts().pts} mata`,`Level ${L1.n} · ${kidPts().pts} points`)}); }
  ks.b=b; ks.a=a; ks.lv=lv; save();
  setTimeout(fxNextAward, FX.busy?0:(RM()?0:1900)); }
function fxNextAward(){ if(FX.busy || !FX.queue.length) return; const q=FX.queue.shift(); snd('win'); vib([20,40,20,40,60]);
  fxOverlay(`<div class="fx-medal"><div class="fx-rays"></div><div class="fx-coin">${q.lv?`<b class="mono">${q.lv}</b>`:ic(q.ic,44,1.8)}</div></div>
   <div class="fx-cap"><div class="lbl">${q.k}</div><b class="sf">${esc(T(q.t))}</b><span class="small">${esc(T(q.d))}</span><span class="small fx-tap">${T(L('Tekan untuk teruskan','Tap to continue'))}</span></div>`, 'award', 5200);
  setTimeout(()=>confetti({y:innerHeight*.4}), RM()?0:250); }

/* ---------- kesan kuiz & misi (dipanggil dari app_kids.js) ---------- */
function fxQuiz(n,i,j,ok){ fxAfter(()=>{ const b=$(`[data-q="${n}|${i}|${j}"]`); if(!b) return; const card=b.closest('.quiz');
  b.classList.add(ok?'fx-pop':'fx-shake'); if(card) card.classList.add(ok?'fx-okc':'fx-noc'); snd(ok?'ok':'no');
  if(ok){ floatPts(b,'+3'); const d=DAYS.find(x=>x.n===n); if(quizScore(n)===d.kid.quiz.length && Object.keys(S.quiz[n]).length===d.kid.quiz.length) setTimeout(()=>{ confetti({y:b.getBoundingClientRect().top}); floatPts(b, T(L('+5 bonus!','+5 bonus!'))); }, 350); } }); }
function fxMission(id, on){ if(!on) return; fxAfter(()=>{ const m=$(`[data-mis="${id}"]`); if(!m) return; m.classList.add('fx-pop'); floatPts(m.querySelector('.box'),'+5'); snd('ok'); }); }
