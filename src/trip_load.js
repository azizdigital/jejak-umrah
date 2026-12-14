/* ============ JEJAK UMRAH — PEMUAT TRIP (versi direct): data trip dibenam terus dalam index.html ============
   Sumber: trip/trip.json dalam repo (tools/build menulis window.TRIP_PLAIN). Tiada kod rombongan, tiada penyulitan, tiada Admin.
   Data peribadi (S) tidak pernah dihantar ke mana-mana. */

function normCode(code) {
  return String(code == null ? '' : code).normalize('NFKC').toUpperCase().replace(/[\s\-‐-―−]+/g, '');
}
const TRIP_KEY = 'JEJAK';
/* ---------- keadaan global yang dibina daripada trip ---------- */
let TRIP = null, DAYS = [], CONTACTS = [], AGENCY = Object.assign({}, DEF_AGENCY), TRIP_ID = '', TRIP_RAW = null;
const TK = {trip:LSP+'trip', id:LSP+'tripId', code:LSP+'code', agency:LSP+'agency'};
const TL = {started:false, locked:true, checking:false, enc:null};
const lsGet = k => { try{ return localStorage.getItem(k); }catch(e){ return null; } };
const lsSet = (k,v) => { try{ localStorage.setItem(k,v); }catch(e){} };
const lsDel = k => { try{ localStorage.removeItem(k); }catch(e){} };

/* ---------- penormal ---------- */
const Lv = v => { if(v==null) return null; if(typeof v==='string') return v.trim()?{bm:v,en:v}:null;
  if(typeof v==='object'){ const bm=String(v.bm??'').trim(), en=String(v.en??'').trim(); return (bm||en)?{bm:bm||en, en:en||bm}:null; } return null; };
const Larr = a => Array.isArray(a) ? a.map(Lv).filter(Boolean) : [];
const hmOk = s => { const m=/^(\d{1,2}):(\d{2})$/.exec(String(s||'').trim()); return m && +m[1]<24 && +m[2]<60 ? `${m[1].padStart(2,'0')}:${m[2]}` : null; };
const isoOk = s => /^\d{4}-\d{2}-\d{2}$/.test(String(s||'')) ? s : null;
const addDays = (iso,n) => { const t=dObj(iso); t.setUTCDate(t.getUTCDate()+n); return t.toISOString().slice(0,10); };
const daysBetween = (a,b) => Math.round((dObj(b)-dObj(a))/864e5);

/* misi/kuiz generik ikut jenis hari, berputar supaya hari berturut tidak sama */
function kidFallback(d, used){ const city = d.acts.some(a=>a.k==='flight') || ['kl','jeddah','transit'].includes(d.city) ? 'travel'
    : KID_GENERIC[d.wx] ? d.wx : KID_GENERIC[d.city] ? d.city : 'makkah';
  const sets=KID_GENERIC[city]; const i=used[city]=(used[city]??-1)+1;
  const pick = city==='travel' && d.n>1 && d.n===DAYS_N ? sets[sets.length-1] : sets[i%sets.length];
  return JSON.parse(JSON.stringify(pick)); }
let DAYS_N = 0;
function normKid(k){ k=k||{}; const mission=Larr(k.mission);
  const quiz=(Array.isArray(k.quiz)?k.quiz:[]).map(q=>({q:Lv(q&&q.q), o:Larr(q&&q.o), a:+(q&&q.a)||0})).filter(q=>q.q && q.o.length>=2 && q.a>=0 && q.a<q.o.length);
  return {mission, quiz}; }

/* ---------- bina data app daripada trip.json (SPEC §1) ---------- */
function applyTrip(j){
  if(!j || typeof j!=='object' || !j.trip || !Array.isArray(j.days) || !j.days.length) throw Object.assign(new Error('Trip data incomplete'), {code:'BAD_FORMAT'});
  TRIP_RAW = j;
  /* agensi */
  AGENCY = Object.assign({}, DEF_AGENCY, j.agency||{});
  AGENCY.logo = (j.agency && j.agency.logoData) || '';   // logo agensi dibenam (data URL) DALAM data tersulit — tiada fail logo awam
  delete AGENCY.logoData;
  AGENCY.short = AGENCY.short || AGENCY.name || APP_NAME;
  const t = j.trip;
  /* hari */
  const raw = j.days.filter(d=>d && isoOk(d.date)).slice().sort((a,b)=>a.date<b.date?-1:a.date>b.date?1:0);
  DAYS_N = raw.length; const used={}; const ids=new Set();
  DAYS = raw.map((d,i)=>{ const n=i+1; const city=String(d.city||'makkah').toLowerCase();
    const acts=(Array.isArray(d.acts)?d.acts:[]).map((a,k)=>{ let id=String(a.id||`d${n}${String.fromCharCode(97+k%26)}${k>=26?k:''}`); while(ids.has(id)) id+='_'; ids.add(id);
      const o={id, t:hmOk(a.t), tz:TZ[a.tz]!=null?a.tz:(city==='kl'?'KL':'KSA'), k:ACT_KIND[a.k]?a.k:'other', title:Lv(a.title)||L('Aktiviti','Activity')};
      if(isoOk(a.d)) o.d=a.d; if(a.ap) o.ap=1; if(a.opt) o.opt=1; if(a.fl) o.fl=String(a.fl);
      const nt=Lv(a.note); if(nt) o.note=nt; const ps=(Array.isArray(a.places)?a.places:[]).filter(x=>typeof x==='string'&&x); if(ps.length) o.places=ps; return o; });
    const td=d.todo||{};
    const o={n, date:d.date, city, pray:CITY[d.pray]?d.pray:(CITY[city]?city:'makkah'), route:Lv(d.route)||cityName(city), acts,
      todo:{b:Larr(td.b), d:Larr(td.d), a:Larr(td.a)}, kid:normKid(d.kid)};
    o.t = Lv(d.t)||Lv(d.title)||o.route; const nt=Lv(d.note); if(nt) o.note=nt; if(CITY[d.wx]) o.wx=d.wx;
    return o; });
  if(j.kidsDefault!==false) DAYS.forEach(d=>{ if(!d.kid.mission.length && !d.kid.quiz.length) d.kid=kidFallback(d, used); });
  /* penerbangan (ikut masa berlepas) */
  const flights=(Array.isArray(t.flights)?t.flights:[]).map((f,i)=>{ const from=String(f.from||'').toUpperCase(), to=String(f.to||'').toUpperCase();
      const o={id:String(f.id||'f'+(i+1)), no:String(f.no||'').trim()||'—', airline:String(f.airline||f.air||''), from, to,
        fromT:Lv(f.fromT)||airportT(from), toT:Lv(f.toT)||airportT(to), date:isoOk(f.date)||DAYS[0].date,
        dep:hmOk(f.dep)||'00:00', depTz:TZ[f.depTz]!=null?f.depTz:airportTz(from), arr:hmOk(f.arr)||hmOk(f.dep)||'00:00', arrTz:TZ[f.arrTz]!=null?f.arrTz:airportTz(to),
        cls:String(f.cls||''), pnr:String(f.pnr||''), note:Lv(f.note)};
      const dep=zdate(o.date,o.dep,o.depTz); let ad=isoOk(f.arrDate)||o.date, arr=zdate(ad,o.arr,o.arrTz); let g=0; while(arr<dep && g++<2){ ad=addDays(ad,1); arr=zdate(ad,o.arr,o.arrTz); }
      o.arrDate=ad; o.at=dep; o.arrAt=arr; return o; })
    .sort((a,b)=>a.at-b.at);
  flights.forEach((f,i)=>{ f.leg = flights.length===1 ? 'out' : i===0 ? 'out' : i===flights.length-1 ? 'ret' : 'mid'; });
  /* hotel (ikut tarikh masuk) */
  const hotels=(Array.isArray(t.hotels)?t.hotels:[]).map((h,i)=>{ const city=String(h.city||'makkah').toLowerCase(); const inD=isoOk(h.in)||DAYS[0].date, outD=isoOk(h.out)||inD;
      return {id:String(h.id||'h'+(i+1)), city, name:String(h.name||'').trim()||'Hotel', ar:String(h.ar||''), area:Lv(h.area), dist:Lv(h.dist),
        ll:Array.isArray(h.ll)&&h.ll.length===2&&h.ll.every(x=>typeof x==='number')?h.ll:null, phone:String(h.phone||''), in:inD, out:outD,
        nights:Math.max(0,daysBetween(inD,outD)), taxiAr:String(h.taxiAr||''), q:String(h.q||'').trim()||`${h.name||''} ${T(cityName(city))}`, semak:!!h.semak}; })
    .sort((a,b)=>a.in<b.in?-1:a.in>b.in?1:0);
  TRIP = {title:Lv(t.title)||L('Umrah','Umrah'), start:DAYS[0].date, end:DAYS[DAYS.length-1].date, homeTz:TZ[t.homeTz]!=null?t.homeTz:'KL',
    agency:AGENCY.name, mutawwif:{name:String(t.mutawwif&&t.mutawwif.name||''), phone:String(t.mutawwif&&t.mutawwif.phone||'')},
    rep:{name:String(t.rep&&t.rep.name||''), phone:String(t.rep&&t.rep.phone||'')}, flights, hotels, meetDefault:Lv(t.meetDefault), nights:hotels.reduce((a,h)=>a+h.nights,0)};
  TRIP.guide = TRIP.mutawwif.name;
  /* hubungan */
  CONTACTS = buildContacts(t);
  /* tempat */
  applyPlaces(j.places||{});
  /* senarai semak */
  applyChecklist(j.checklist);
  /* jenama */
  applyAgencyLook(AGENCY.color);
  if(typeof jReset==='function') jReset();
}

function buildContacts(t){
  const ex=Array.isArray(t.contacts)?t.contacts:[];
  const item=(c,i,pfx)=>({id:String(c.id||`${pfx}${i}`), n:Lv(c.n)||L(String(c.tel||'—')), r:Lv(c.r)||L('',''), tel:String(c.tel||''), tel2:String(c.tel2||''), mail:String(c.mail||c.email||''),
    wa:!!c.wa, fixed:!!(c.fixed || (c.tel && (c.k==='emb'||c.k==='emerg')))});
  const ag={g:L('Agensi & pembimbing','Agency & guide'), items:[]};
  ag.items.push({id:'ustaz', n:L(TRIP.mutawwif.name||'Mutawwif', TRIP.mutawwif.name||'Mutawwif'), r:L('Pembimbing / mutawwif','Guide / mutawwif'), tel:TRIP.mutawwif.phone});
  ag.items.push({id:'rep', n:L(TRIP.rep.name||`Wakil ${AGENCY.short} di Saudi`, TRIP.rep.name||`${AGENCY.short} rep in Saudi`), r:TRIP.rep.name?L('Wakil di Saudi','Representative in Saudi'):L('Isi bila diberi','Fill in when given'), tel:TRIP.rep.phone});
  if(AGENCY.name) ag.items.push({id:'agency', n:L(AGENCY.name,AGENCY.name), r:L('Pejabat agensi','Agency office'), tel:AGENCY.hotline||AGENCY.whatsapp||'', tel2:AGENCY.hotline&&AGENCY.whatsapp?AGENCY.whatsapp:'', mail:AGENCY.email||'', wa:!!AGENCY.whatsapp});
  ex.filter(c=>c&&c.k==='agency').forEach((c,i)=>ag.items.push(item(c,i,'ag')));
  const groups=[ag];
  if(TRIP.hotels.length) groups.push({g:L('Hotel','Hotels'), items:TRIP.hotels.map(h=>({id:'ht-'+h.id, n:L(h.name,h.name), r:L(`Hotel ${T(cityName(h.city))}`,`${cityName(h.city).en} hotel`), tel:h.phone}))});
  const emb=ex.filter(c=>c&&c.k==='emb'), em=ex.filter(c=>c&&c.k==='emerg'), ot=ex.filter(c=>c&&!['agency','emb','emerg'].includes(c.k));
  groups.push({g:L('Konsulat Jeneral Malaysia, Jeddah','Consulate General of Malaysia, Jeddah'), items:(emb.length?emb.map((c,i)=>item(c,i,'emb')):[
    {id:'kjm', n:L('KJM Jeddah — kecemasan','CGM Jeddah — emergency'), r:L('Lot 241, Al-Mualiffin St, Al Rehab, Jeddah','Lot 241, Al-Mualiffin St, Al Rehab, Jeddah'), tel:'+966 12 672 7740', fixed:1, mail:'mwjeddah@kln.gov.my'},
    {id:'kjm24', n:L('KJM Jeddah — talian 24 jam / WhatsApp','CGM Jeddah — 24-hour line / WhatsApp'), r:L('Bilik operasi','Operations room'), tel:'+966 57 309 9589', fixed:1, wa:1}])});
  groups.push({g:L('Kecemasan Arab Saudi','Saudi emergency numbers'), items:(em.length?em.map((c,i)=>item(c,i,'em')):[
    {id:'911', n:L('911','911'), r:L('Kecemasan bersepadu (Makkah & Madinah)','Unified emergency (Makkah & Madinah)'), tel:'911', fixed:1},
    {id:'997', n:L('997','997'), r:L('Ambulans (Bulan Sabit Merah)','Ambulance (Red Crescent)'), tel:'997', fixed:1},
    {id:'998', n:L('998','998'), r:L('Pertahanan awam / bomba','Civil defence / fire'), tel:'998', fixed:1},
    {id:'999', n:L('999','999'), r:L('Polis','Police'), tel:'999', fixed:1}])});
  if(ot.length) groups.push({g:L('Lain-lain','Others'), items:ot.map((c,i)=>item(c,i,'ot'))});
  return groups; }

/* tempat: perpustakaan terbina + ganti tajuk/foto + tempat tambahan (dengan foto) */
let ZBASE = null;
function applyPlaces(p){
  if(!ZBASE){ ZBASE=ZIARAH.slice(); ZBASE.forEach(z=>{ z._t0=z.t; z._f0=z.f; }); }
  const custom=(Array.isArray(p.custom)?p.custom:[]).filter(c=>c&&c.id&&Lv(c.t)).map(c=>{ const z={id:String(c.id), grp:String(c.grp||'lain'), e:c.e||'📍', f:String(c.f||''), t:Lv(c.t), custom:1,
      ar:String(c.ar||''), lead:Lv(c.lead)||Lv(c.t), see:Larr(c.see), lesson:Larr(c.lesson)};
    if(Array.isArray(c.ll)&&c.ll.length===2) z.ll=c.ll; const tip=Lv(c.tip), kid=Lv(c.kid), q=String(c.q||'').trim(); if(tip) z.tip=tip; if(kid) z.kid=kid; if(q) z.q=q;
    const fact=Lv(c.fact); if(fact) z.fact=fact; const st=Larr(c.story); if(st.length) z.story=st; return z; });
  const cid=new Set(custom.map(z=>z.id));
  ZIARAH.length=0; ZBASE.forEach(z=>{ z.t=z._t0; z.f=z._f0; if(!cid.has(z.id)) ZIARAH.push(z); }); custom.forEach(z=>ZIARAH.push(z));
  const to=p.titleOvr||{}, fo=p.fotoOvr||{};
  ZIARAH.forEach(z=>{ if(Lv(to[z.id])) z.t=Lv(to[z.id]); if(z.id in fo && typeof fo[z.id]==='string') z.f=fo[z.id]; }); }

/* senarai semak: null = data_check.js terbina; objek = ganti (kunci ikut nama pemalar dalam data_check.js) */
let CK_BASE = null;
function applyChecklist(c){
  const map={PREP_GROUPS, PREP, BAGS, PACK_CATS, PACK, LEGS};
  if(!CK_BASE){ CK_BASE={}; for(const k in map) CK_BASE[k]=map[k].slice(); }
  const alias={prepGroups:'PREP_GROUPS', prep:'PREP', bags:'BAGS', packCats:'PACK_CATS', pack:'PACK', legs:'LEGS'};
  const src={}; if(c && typeof c==='object') for(const k in c){ const K=alias[k]||k; if(map[K] && Array.isArray(c[k]) && c[k].length) src[K]=c[k]; }
  for(const k in map){ const arr=map[k]; arr.length=0; (src[k]||CK_BASE[k]).forEach(x=>arr.push(x)); } }

/* warna agensi → --green (+ tona cerah & gelap); emas & kertas kekal */
function hexHsl(h){ const m=/^#?([0-9a-f]{6})$/i.exec(String(h||'').trim()); if(!m) return null; const n=parseInt(m[1],16); let r=(n>>16&255)/255, g=(n>>8&255)/255, b=(n&255)/255;
  const mx=Math.max(r,g,b), mn=Math.min(r,g,b); let H=0, Sx=0; const Lx=(mx+mn)/2;
  if(mx!==mn){ const d=mx-mn; Sx=Lx>.5?d/(2-mx-mn):d/(mx+mn); H = mx===r?(g-b)/d+(g<b?6:0) : mx===g?(b-r)/d+2 : (r-g)/d+4; H/=6; } return [H*360, Sx, Lx]; }
function hslHex(h,s,l){ l=Math.max(0,Math.min(1,l)); s=Math.max(0,Math.min(1,s)); const k=n=>(n+h/30)%12, a=s*Math.min(l,1-l), f=n=>l-a*Math.max(-1,Math.min(k(n)-3,9-k(n),1));
  return '#'+[f(0),f(8),f(4)].map(x=>Math.round(x*255).toString(16).padStart(2,'0')).join(''); }
const AG_COL = {green:'#1F4D3A', green2:'#2C6B50', dark:'#14382A'};
function applyAgencyLook(color){ const hsl=hexHsl(color)||hexHsl(DEF_AGENCY.color); const [h,s0,l0]=hsl; const l=Math.min(l0,.36), s=s0;   // teks krim di atas hijau mesti terbaca
  AG_COL.green=hslHex(h,s,l); AG_COL.green2=hslHex(h,s,l+.08); AG_COL.dark=hslHex(h,s,l-.07);
  const nG=hslHex(h,Math.min(1,s*.95),Math.max(l+.1,.3)), nG2=hslHex(h,s,Math.max(l+.17,.37));
  let st=document.getElementById('agencyCss'); if(!st){ st=document.createElement('style'); st.id='agencyCss'; document.head.appendChild(st); }
  st.textContent=`:root,[data-theme="manuskrip"]{--green:${AG_COL.green};--green2:${AG_COL.green2};--greenD:${AG_COL.dark};--ok:${AG_COL.green2};--ink0:${AG_COL.green}}
[data-theme="malam"]{--green:${nG};--green2:${nG2};--greenD:${AG_COL.dark}}`;
  const m=document.querySelector('meta[name="theme-color"]'); if(m) m.setAttribute('content', AG_COL.green);
  if(typeof CC!=='undefined'){ CC.green=AG_COL.green; CC.green2=AG_COL.green2; } }
function agencyLogo(){ return AGENCY.logo || ''; }

/* ---------- kumpulan rombongan & data peribadi ---------- */
const groupKey = code => `${normCode(code)}|${TRIP.start}`;
function legDefaults(){   /* tarikh "Hari bertolak" (senarai semak) ikut trip */
  const holy=TRIP.hotels.filter(h=>h.city==='makkah'||h.city==='madinah'); const first=(holy[0]||{}).city || (DAYS.find(d=>d.city==='madinah'||d.city==='makkah')||{}).city || 'makkah';
  const order = first==='madinah' ? 'md' : 'mk'; const sw=holy.find(h=>h.city!==first); const last=holy[holy.length-1];
  const lastOut=(last&&last.out) || TRIP.end;
  S.depart=TRIP.start; S.trip=Object.assign({}, S.trip, {order, days:null, dates: order==='mk' ? {C:sw?sw.in:'', D:lastOut} : {E:sw?sw.in:'', B:lastOut}}); }
function groupCheck(code){
  const key=groupKey(code), old=S.tripId;
  if(old===key) return;
  S.tripId=key; legDefaults(); save();
  if(old) setTimeout(newGroupSheet, 500); }
const GROUP_KEYS = ['times','todo','stamp','mission','quiz','journal','zikir','money','meet','hotelNote','contacts','reflIdx','kidSeen','planIdx','planEntry','plIdx','plCur','plEntry','atlasDay','atlasK'];
function newGroupSheet(){ if(!TRIP) return;
  const has=['times','todo','stamp','mission','quiz','journal','money'].some(k=>S[k] && Object.keys(S[k]).length);
  if(!has) return;
  openSheet(`<div class="h2" style="margin-top:0">${ic('users',20)} <span>${T(L('Rombongan baru','New group'))}</span></div>
   <p>${T(L(`Anda kini dalam rombongan <b>${esc(T(TRIP.title))}</b> (${fmtD(TRIP.start,false)}). Masih ada data daripada rombongan lama dalam telefon ini.`,`You are now in the group <b>${esc(T(TRIP.title))}</b> (${fmtD(TRIP.start,false)}). This phone still holds data from your previous group.`))}</p>
   <div class="card small">${T(L('Kosongkan: masa diedit, tugasan harian, cop pasport, misi & kuiz anak, jurnal, zikir, belanja, titik berkumpul & nota hotel. Nama keluarga, tetapan dan senarai semak dikekalkan.','Clears: edited times, daily to-dos, passport stamps, kids\' missions & quizzes, journal, dhikr, spending, meeting points & hotel notes. Family names, settings and checklists are kept.'))}</div>
   <div class="grid2" style="margin-top:12px"><button class="btn ghost" id="ngKeep">${T(L('Simpan semua','Keep all'))}</button><button class="btn" id="ngClear">${ic('trash',16)} ${T(L('Kosongkan','Clear'))}</button></div>`, {center:1});
  $('#ngKeep').onclick=closeSheet;
  $('#ngClear').onclick=()=>{ GROUP_KEYS.forEach(k=>{ if(k in DEF) S[k]=structuredClone(DEF[k]); else delete S[k]; }); save(); closeSheet(); render(); toast(T(L('Data rombongan lama dikosongkan','Previous group data cleared'))); }; }

/* ---------- but ---------- */
function tripBoot(){
  try{ applyTrip(window.TRIP_PLAIN); }
  catch(e){ console.error('trip', e); $('#view').innerHTML='<div class="card" style="margin:20px">Data jadual tidak dapat dibaca. / The schedule data could not be read.</div>'; return; }
  TRIP_ID = window.APP_BUILD || '';
  TL.locked=false; document.body.classList.remove('locked');
  groupCheck(TRIP_KEY);
  TL.started=true; appStart(); }
function tripCheck(){}
