/* ============ JEJAK UMRAH — PEMUAT TRIP: kod rombongan, nyahsulit, bina data app ============
   Banyak rombongan boleh aktif serentak. Setiap rombongan = satu fail g/<gid>.json, gid = SHA-256("jejak-umrah/g\0"+kod)[0:16 hex],
   jadi app hanya tahu fail mana bila jemaah masukkan kod, dan senarai rombongan/agensi tidak terdedah di laman awam.
   1. Ambil g/<gid>.json (window.TRIP_ENC_MAP dalam fail tunggal, jika tidak fetch; SW: network-first).
   2. Nyahsulit dengan kod yang disimpan / dimasukkan (PBKDF2-SHA256 → AES-256-GCM, rujuk tools/build/crypto-ref.js).
   3. Bina TRIP, DAYS, CONTACTS, AGENCY, ganti tajuk/foto tempat, tempat tambahan, senarai semak, warna agensi.
   4. Simpan JSON + kod dalam localStorage (jejakUmrah.*) supaya app dibuka serta-merta tanpa internet.
   Data peribadi (S) tidak pernah dihantar ke mana-mana. */

/* ---- PASTE START (tools/build/crypto-ref.js) ---- */
function normCode(code) {
  return String(code == null ? '' : code).normalize('NFKC').toUpperCase().replace(/[\s\-‐-―−]+/g, '');
}
function b64ToBytes(s) {
  const bin = atob(s); const u = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
  return u;
}
function bytesToB64(u) {
  let s = ''; for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000));
  return btoa(s);
}
async function deriveTripKey(code, salt, iter, usages) {
  if (!(globalThis.crypto && crypto.subtle)) throw Object.assign(new Error('WebCrypto unavailable (needs HTTPS / secure context)'), { code: 'NO_CRYPTO' });
  const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(normCode(code)), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: iter }, base, { name: 'AES-GCM', length: 256 }, false, usages);
}
async function decryptTrip(enc, code) {
  if (!enc || enc.v !== 1 || enc.kdf !== 'PBKDF2-SHA256' || !enc.salt || !enc.iv || !enc.ct)
    throw Object.assign(new Error('Unknown trip.enc.json format'), { code: 'BAD_FORMAT' });
  const key = await deriveTripKey(code, b64ToBytes(enc.salt), enc.iter || 150000, ['decrypt']);
  let plain;
  try { plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b64ToBytes(enc.iv) }, key, b64ToBytes(enc.ct)); }
  catch (e) { throw Object.assign(new Error('Wrong group code'), { code: 'BAD_CODE' }); }
  return JSON.parse(new TextDecoder().decode(plain));
}
/* ---- PASTE END ---- */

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

/* ---------- penyimpanan ---------- */
function tripStore(j, enc, code){ lsSet(TK.trip, JSON.stringify(j)); lsSet(TK.id, enc&&enc.id||''); lsSet(TK.code, normCode(code));
  const a=j.agency||{}; lsSet(TK.agency, JSON.stringify({name:a.name||'', short:a.short||'', color:a.color||'', logo:a.logoData||''})); }
function tripForget(){ lsDel(TK.trip); lsDel(TK.id); lsDel(TK.code); }
async function groupId(code){
  if(!(globalThis.crypto && crypto.subtle)) throw Object.assign(new Error('WebCrypto unavailable'), {code:'NO_CRYPTO'});
  const b=await crypto.subtle.digest('SHA-256', new TextEncoder().encode('jejak-umrah/g\0'+normCode(code)));
  return [...new Uint8Array(b)].slice(0,8).map(x=>x.toString(16).padStart(2,'0')).join(''); }
/* {enc} = jumpa · {miss:1} = tiada rombongan dengan kod ini · {off:1} = tiada internet & tiada salinan */
async function tripFetch(code){
  const gid=await groupId(code), f='g/'+gid+'.json';
  if(window.TRIP_ENC_MAP) return window.TRIP_ENC_MAP[gid] ? {enc:window.TRIP_ENC_MAP[gid]} : {miss:1};
  /* simpan juga dari halaman: lawatan pertama berlaku sebelum service worker mengawal halaman (cache 'ju-trip', kunci sama dengan sw.js) */
  const keep=async(r)=>{ try{ if(!window.caches) return; const u=new URL(f, location.href), c=await caches.open('ju-trip'), k=new Request(u.origin+u.pathname); if(r) await c.put(k,r); else await c.delete(k); }catch(e){} };
  try{ const r=await fetch(f,{cache:'no-store'}); if(r.ok){ await keep(r.clone()); return {enc:await r.json()}; } if(r.status===404){ await keep(null); return {miss:1}; } }catch(e){}
  try{ if(window.caches){ const c=await caches.match(f,{ignoreSearch:true}); if(c) return {enc:await c.json()}; } }catch(e){}
  return {off:1}; }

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

/* ---------- skrin kod rombongan ---------- */
function gateAgency(){ const a=(TL.enc&&TL.enc.agency) || JSON.parse(lsGet(TK.agency)||'null') || {}; return {name:a.name||'', short:a.short||'', color:a.color||'', logo:a.logo||''}; }
const GATE_MSG = {
  BAD_CODE:L('Kod tidak sah. Semak semula kod yang diberi oleh agensi anda.','That code is not valid. Check the code your agency gave you.'),
  NO_CRYPTO:L('Pelayar ini tidak dapat membuka jadual yang disulitkan. Buka app melalui pautan https (bukan http) atau kemas kini pelayar.','This browser cannot open the encrypted schedule. Open the app from its https link (not http) or update the browser.'),
  BAD_FORMAT:L('Fail jadual tidak dapat dibaca. Cuba lagi sebentar atau hubungi agensi.','The schedule file could not be read. Try again shortly or contact the agency.'),
  OFFLINE:L('Tiada internet. Sambung ke internet sekali untuk memuat turun jadual rombongan.','No internet. Connect once to download your group\'s schedule.'),
  NEWGROUP:L('Jadual telah ditukar kepada rombongan baru. Masukkan kod rombongan anda.','The schedule has changed to a new group. Enter your group code.'),
  EMPTY:L('Masukkan kod rombongan.','Enter your group code.')
};
function lockApp(msgKey){
  TL.locked=true; document.body.classList.add('locked'); closeSheet && closeSheet();
  const g=$('#gate'); if(!g) return; g.hidden=false; gateRender(msgKey); }
function gateRender(msgKey, keep){
  const g=$('#gate'); const a=gateAgency(); if(a.color) applyAgencyLook(a.color);
  const val = keep ? ($('#gCode')||{}).value||'' : '';
  const logo = a.logo || (EMB.logo||'icons/icon-192.png');
  const msg = msgKey && GATE_MSG[msgKey] ? T(GATE_MSG[msgKey]) : '';
  const err = msgKey && msgKey!=='NEWGROUP';
  document.documentElement.lang = S.lang==='en'?'en':'ms';
  g.innerHTML=`<div class="gate-card">
    <div class="gate-top"><span class="lbl">${ORN} ${esc(APP_NAME.toUpperCase())}</span><div class="spacer"></div><button class="mini" id="gLang" aria-label="Language">${S.lang==='bm'?'EN':'BM'}</button></div>
    <div class="gate-arch"><span class="gate-orn">${ORN}</span><img src="${esc(logo)}" alt="" onerror="this.remove()"></div>
    ${a.name?`<div class="gate-ag sf" id="gateT">${esc(a.name)}</div>`:`<div class="gate-ag sf" id="gateT">${esc(APP_NAME)}</div>`}
    <div class="small gate-sub">${T(L('Teman perjalanan umrah rombongan anda','Your group\'s umrah travel companion'))}</div>
    <form class="gate-form" id="gForm" novalidate>
     <label class="lbl" for="gCode">${T(L('KOD ROMBONGAN','GROUP CODE'))}</label>
     <input id="gCode" class="gate-in mono ${err?'bad':''}" value="${esc(val)}" autocomplete="off" autocapitalize="characters" autocorrect="off" spellcheck="false" maxlength="32" inputmode="text" enterkeyhint="go" placeholder="${T(L('cth AB1234','e.g. AB1234'))}" aria-invalid="${err?'true':'false'}" aria-describedby="gMsg">
     <button class="btn block" id="gGo" type="submit">${T(L('Masuk','Enter'))} ›</button>
     <div class="gate-msg ${err?'err':''}" id="gMsg" role="alert">${msg?`${ic(err?'alert':'info',15)} ${esc(msg)}`:''}</div>
     ${msgKey==='OFFLINE'||msgKey==='BAD_FORMAT'?`<button class="btn ghost sm block" type="button" id="gRetry">${T(L('Cuba lagi','Try again'))}</button>`:''}
    </form>
    <div class="small muted gate-help">${T(L('Kod diberi oleh agensi anda. Huruf besar/kecil, jarak dan sengkang tidak penting. Jadual disulitkan — hanya ahli rombongan boleh membukanya. Data peribadi anda kekal dalam telefon ini sahaja.','Your agency gives you the code. Case, spaces and dashes don\'t matter. The schedule is encrypted — only group members can open it. Your personal data stays on this phone.'))}</div>
   </div>`;
  $('#gLang').onclick=()=>{ S.lang=S.lang==='bm'?'en':'bm'; save(); gateRender(msgKey, true); };
  $('#gForm').onsubmit=e=>{ e.preventDefault(); gateSubmit(); };
  const r=$('#gRetry'); if(r) r.onclick=()=>{ TL.enc=null; gateSubmit(); };
  const inp=$('#gCode'); inp.addEventListener('input',()=>{ inp.classList.remove('bad'); inp.setAttribute('aria-invalid','false'); });
  setTimeout(()=>{ try{ if(!('ontouchstart' in window)) inp.focus(); }catch(x){} }, 50); }
async function gateSubmit(){
  const inp=$('#gCode'), btn=$('#gGo'), msg=$('#gMsg'); const code=normCode(inp.value);
  if(!code){ inp.classList.add('bad'); msg.className='gate-msg err'; msg.innerHTML=`${ic('alert',15)} ${esc(T(GATE_MSG.EMPTY))}`; inp.focus(); return; }
  btn.disabled=true; btn.innerHTML=`<span class="gate-spin"></span> ${T(L('Membuka…','Opening…'))}`; msg.innerHTML='';
  let res; try{ res=await tripFetch(code); }catch(e){ gateRender(e&&e.code==='NO_CRYPTO'?'NO_CRYPTO':'BAD_FORMAT', true); return; }
  if(res.off){ gateRender('OFFLINE', true); return; }
  if(res.miss){ gateRender('BAD_CODE', true); vib([40,40,40]); const i=$('#gCode'); if(i){ i.focus(); i.select&&i.select(); } return; }
  TL.enc=res.enc;
  try{ const j=await decryptTrip(TL.enc, code); applyTrip(j); tripStore(j, TL.enc, code); TRIP_ID=TL.enc.id||''; unlockApp(code); vib(20); }
  catch(e){ console.warn('gate', e); const k=e&&e.code||'BAD_FORMAT'; gateRender(GATE_MSG[k]?k:'BAD_FORMAT', true); vib([40,40,40]); const i=$('#gCode'); if(i){ i.focus(); i.select&&i.select(); } } }
function unlockApp(code){
  TL.locked=false; document.body.classList.remove('locked'); const g=$('#gate'); if(g){ g.hidden=true; g.innerHTML=''; }
  groupCheck(code);
  if(!TL.started){ TL.started=true; appStart(); } else { $('#bnav').innerHTML=navHTML(); brandBar(); render(); } }

/* ---------- but: data simpanan dahulu (serta-merta, luar talian), kemudian semak versi ---------- */
async function tripBoot(){
  const code=lsGet(TK.code), cached=lsGet(TK.trip);
  if(TL.locked && code && cached){
    try{ applyTrip(JSON.parse(cached)); TRIP_ID=lsGet(TK.id)||''; unlockApp(code); }catch(e){ console.warn('cache', e); tripForget(); }
  }
  if(TL.locked){ $('#gate').hidden=false; gateRender(); return; }
  tripCheck();
}
/* versi baru trip.enc.json? nyahsulit senyap dengan kod tersimpan; gagal = rombongan baru → skrin kod */
async function tripCheck(){
  if(TL.checking || TL.locked) return; TL.checking=true;
  try{ const code=lsGet(TK.code); if(!code){ lockApp(); return; }
    let res; try{ res=await tripFetch(code); }catch(e){ return; }
    if(!res.enc) return;            // tiada internet, atau rombongan sudah diarkib: kekalkan jadual tersimpan
    const enc=res.enc; TL.enc=enc;
    if(enc.id && enc.id===lsGet(TK.id)) return;
    let j; try{ j=await decryptTrip(enc, code); }catch(e){ return; }
    applyTrip(j); tripStore(j, enc, code); TRIP_ID=enc.id||''; groupCheck(code); render(); toast(T(L('Jadual rombongan dikemas kini','Group schedule updated')));
  } finally { TL.checking=false; } }
function tripLogout(){ if(!confirm(T(L('Keluar daripada rombongan ini? Jadual akan dikunci sehingga kod dimasukkan semula. Data peribadi anda (senarai, cop, jurnal) kekal dalam telefon.','Leave this group? The schedule locks until a code is entered again. Your personal data (lists, stamps, journal) stays on the phone.')))) return;
  tripForget(); TRIP=null; lockApp(); }
document.addEventListener('visibilitychange',()=>{ if(document.visibilityState==='visible' && TL.started) tripCheck(); });
window.addEventListener('online',()=>{ if(TL.started) tripCheck(); });
