/* ============ JEJAK UMRAH — TERAS: keadaan, bahasa, laluan, ikon, masa ============ */
const APP_VER='3.22';
/* identiti app (satu tempat): kunci simpanan Jejak Umrah dikekalkan supaya data jemaah sedia ada (v1.x) tidak hilang */
const KEY = 'jejakUmrah.v1', LSP = 'jejakUmrah.', APP_SLUG = 'jejak-umrah', APP_URL = 'https://azizdigital.github.io/jejak-umrah/';
const $ = (s, r=document) => r.querySelector(s);
const $$ = (s, r=document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const TU_URL = 'https://azizdigital.github.io/teman-umrah/';

/* ---------- KEADAAN (disimpan dalam telefon sahaja) ---------- */
const DEF = {lang:'bm', theme:'manuskrip', tzMode:'auto',
  family:[{n:'',g:'m',kid:false},{n:'',g:'f',kid:false},{n:'',g:'m',kid:true}], me:0, ckMode:'A', ckWho:{}, ckWhoF:'', ckNa:{},
  check:{}, custom:[], profile:{m:true,f:false,k:false,o:false},
  depart:'', trip:{order:'mk', dates:{}, days:null, dobi:true}, fin:{}, ck:{}, tripId:'',
  times:{}, todo:{}, stamp:{}, mission:{}, quiz:{}, kidView:false,
  contacts:{}, myContacts:[], meet:[], lostPhones:'', money:[], rate:1.10, doaTpl:'', budget:{tier:'mid', ad:null, kd:null, ov:{}}, vaultExp:[], salam:[], duit:[], gifts:[], titip:[], hotelNote:{},
  wx:{}, remind:true, seen:{}, sound:false, journal:{}, zikir:{}, til:{p:{}, remote:{}, tab:0}, doa:{m:'', nm:'', it:{}, mk:{}, dl:{}, as:{}, bx:{}, bn:{}, rd:{}, nt:{}, q:[], at:'', pl:'', tab:'belum', f:''}, cloud:{}};
/* v3.0 (direct, tanpa kod rombongan): telefon yang pernah guna versi lama direset SEKALI — semua data app dipadam
   kecuali peti Kiriman doa (kunci peti + doa yang sudah masuk), supaya pautan doa yang sudah dikongsi terus berfungsi. */
const RESET_MARK = LSP+'r3';
let WAS_RESET = false;
(function resetOnce(){ try{
  if(localStorage.getItem(RESET_MARK)) return;
  const old=Object.keys(localStorage).filter(k=>k.startsWith(LSP));
  if(old.length){
    let doa=null; try{ doa=(JSON.parse(localStorage.getItem(KEY)||'{}')||{}).doa||null; }catch(e){}
    old.forEach(k=>localStorage.removeItem(k));
    if(doa && doa.m) localStorage.setItem(KEY, JSON.stringify({doa}));
    try{ if(window.caches) caches.delete('ju-trip'); }catch(e){}
    WAS_RESET = true;
  }
  localStorage.setItem(RESET_MARK,'1');
}catch(e){} })();
let S = load();
function load(){ try{ const o=JSON.parse(localStorage.getItem(KEY)||'{}'); (o.money||[]).forEach(m=>{ if(m && m.cur==='MYR') m.cur='RM'; }); const s=Object.assign(structuredClone(DEF), o); s.trip=Object.assign(structuredClone(DEF.trip), o.trip||{}); s.til=Object.assign(structuredClone(DEF.til), o.til||{}); s.doa=Object.assign(structuredClone(DEF.doa), o.doa||{}); return s; }catch(e){ return structuredClone(DEF); } }
let SAVE_MASK = 0, SAVE_PEND = false;   // paparan ahli menapis S.* sementara semasa render — jangan simpan salinan bertapis
let SAVE_WARN = 0;
function save(){ if(SAVE_MASK){ SAVE_PEND=true; return; } try{ localStorage.setItem(KEY, JSON.stringify(S)); }catch(e){ if(Date.now()-SAVE_WARN>60000){ SAVE_WARN=Date.now(); setTimeout(()=>toast(T(L('⚠️ Storan telefon penuh — data terbaru tidak disimpan. Kosongkan ruang telefon.','⚠️ Phone storage full — latest data not saved. Free up space.'))),0); } } if(typeof syncTrack==='function') syncTrack(); }
function masked(swap, fn){ const keep={}; for(const k in swap){ keep[k]=S[k]; S[k]=swap[k]; } SAVE_MASK++;
  try{ return fn(); } finally{ for(const k in keep) S[k]=keep[k]; SAVE_MASK--; if(!SAVE_MASK && SAVE_PEND){ SAVE_PEND=false; setTimeout(save,0); } } }

/* ---------- BAHASA ---------- */
function L(bm,en){ return {bm, en: en ?? bm}; }
const T = o => (o && typeof o==='object') ? (o[S.lang] ?? o.bm) : (o ?? '');
const UI = {
 home:L('Hari Ini','Today'), plan:L('Jadual','Schedule'), places:L('Tempat','Places'), check:L('Senarai','Lists'), tilawah:L('Tilawah','Tilawah'), kids:L('Anak','Kids'), more:L('Lagi','More'),
 settings:L('Tetapan','Settings'), add:L('Tambah','Add'), addItem:L('Tambah item sendiri…','Add your own item…'), reset:L('Kosongkan','Reset'),
 days:L('hari','days'), men:L('Lelaki','Men'), women:L('Wanita','Women'), kidsP:L('Anak','Children'), elder:L('Warga emas','Elderly'),
 profile:L('Tunjuk item untuk:','Show items for:'), next:L('Seterusnya','Next up'), today:L('Hari ini','Today'), tomorrow:L('Esok','Tomorrow'),
 edit:L('Edit masa','Edit time'), save:L('Simpan','Save'), cancel:L('Batal','Cancel'), close:L('Tutup','Close'), open:L('Buka','Open'),
 optional:L('Pilihan','Optional'), approx:L('anggaran','approx.'), readMore:L('Baca lagi','Read more'), back:L('Kembali','Back')
};
const u = k => T(UI[k]);
// serasi dengan app_check.js (Teman Umrah)
UI.kids = UI.kidsP;

/* ---------- MASA & ZON ---------- */
const NOW_OVERRIDE = (()=>{ try{ const q=new URLSearchParams(location.search).get('now'); if(!q) return null; const d=new Date(q.replace(' ','+')); return isNaN(d)?null:d; }catch(e){ return null; } })();
const NOW_T0 = Date.now();
function now(){ return NOW_OVERRIDE ? new Date(NOW_OVERRIDE.getTime() + (Date.now()-NOW_T0)) : new Date(); }
/* tarikh + masa + zon → Date */
function zdate(date, hm, tz){ const [y,m,d]=date.split('-').map(Number), [h,mi]=hm.split(':').map(Number); return new Date(Date.UTC(y,m-1,d,h,mi-Math.round((TZ[tz]??3)*60))); }
function deviceTZ(){ try{ return Intl.DateTimeFormat().resolvedOptions().timeZone||''; }catch(e){ return ''; } }
function viewTZ(){ return S.tzMode==='KSA' ? TZNAME.KSA : S.tzMode==='KL' ? TZNAME.KL : (deviceTZ()||TZNAME.KSA); }
function parts(dt, tzName){ const f=new Intl.DateTimeFormat('en-GB',{timeZone:tzName,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23',weekday:'short'});
  const o={}; f.formatToParts(dt).forEach(p=>o[p.type]=p.value); return {y:+o.year,m:+o.month,d:+o.day,h:+o.hour%24,mi:+o.minute,wd:o.weekday, iso:`${o.year}-${o.month}-${o.day}`}; }
function isoLocal(ts){ try{ return parts(new Date(ts), viewTZ()).iso; }catch(e){ return String(ts).slice(0,10); } }
function hm12(h,mi){ const hh=((h+11)%12)+1, mm=String(mi).padStart(2,'0');
  if(S.lang==='en') return `${hh}:${mm} ${h<12?'AM':'PM'}`;
  const sfx = h<12 ? 'pg' : h<14 ? 'tgh' : h<19 ? 'ptg' : 'mlm'; return `${hh}:${mm} ${sfx}`; }
function fmtT(dt, tzName){ const p=parts(dt, tzName||viewTZ()); return hm12(p.h,p.mi); }
/* waktu kedua (kecil): Saudi ⇄ Malaysia */
function altTZ(){ return viewTZ()===TZNAME.KL ? TZNAME.KSA : TZNAME.KL; }
function tzShort(tz){ return tz===TZNAME.KL ? 'MY' : tz===TZNAME.KSA ? 'KSA' : tz.split('/').pop().replace('_',' '); }
function t2(at){ return at ? `<small class="t2">${tzShort(altTZ())} ${fmtT(at,altTZ())}</small>` : ''; }
function tzToggle(){ const v=viewTZ();
  return `<div class="tzrow"><span>${ic('clock',14)} ${T(L('Waktu','Time'))}</span><div class="tzt" role="group" aria-label="${T(L('Pilih waktu','Choose time zone'))}"><button class="${v===TZNAME.KSA?'on':''}" data-set="tzMode|KSA" aria-pressed="${v===TZNAME.KSA}">${T(L('Saudi','Saudi'))}</button><button class="${v===TZNAME.KL?'on':''}" data-set="tzMode|KL" aria-pressed="${v===TZNAME.KL}">Malaysia</button></div></div>`; }
function tzLabel(tzName){ return tzName===TZNAME.KSA ? T(L('Saudi','Saudi')) : tzName===TZNAME.KL ? T(L('Malaysia','Malaysia')) : tzName.split('/').pop().replace('_',' '); }
const MON = {bm:['Jan','Feb','Mac','Apr','Mei','Jun','Jul','Ogo','Sep','Okt','Nov','Dis'], en:['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']};
const WD = {bm:['Ahad','Isnin','Selasa','Rabu','Khamis','Jumaat','Sabtu'], en:['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday']};
function dObj(iso){ const [y,m,d]=iso.split('-').map(Number); return new Date(Date.UTC(y,m-1,d,12)); }
function fmtD(iso, withDay=true){ const t=dObj(iso); const s=`${t.getUTCDate()} ${MON[S.lang][t.getUTCMonth()]} ${t.getUTCFullYear()}`; return withDay? `${WD[S.lang][t.getUTCDay()]}, ${s}` : s; }
function fmtDs(iso){ const t=dObj(iso); return `${t.getUTCDate()} ${MON[S.lang][t.getUTCMonth()]}`; }
function wday(iso){ return WD[S.lang][dObj(iso).getUTCDay()]; }

/* aktiviti → Date (atau null jika tiada masa) */
function actTime(a, day){ const t=S.times[a.id]||a.t; if(!t) return null; return zdate(a.d||day.date, t, a.tz); }
function allActs(){ return DAYS.flatMap(d=>d.acts.map(a=>({a,d,at:actTime(a,d)}))); }
/* hari trip mengikut tarikh di Saudi (atau sebelum/selepas) */
function tripDayNow(){ const n=now(); const iso=parts(n,TZNAME.KSA).iso;
  if(iso<TRIP.start) return {pre:true, n:0}; if(iso>TRIP.end) return {post:true, n:DAYS.length+1};
  const d=DAYS.find(x=>x.date===iso); return d?{day:d,n:d.n}:{post:true,n:DAYS.length+1}; }
const dayOf = n => `${String(n).padStart(2,'0')}/${String(DAYS.length).padStart(2,'0')}`;
function nextAct(){ const n=now(); return allActs().filter(x=>x.at && x.at>n).sort((a,b)=>a.at-b.at)[0]||null; }
function countdown(ms){ const m=Math.max(0,Math.round(ms/60000)); const d=Math.floor(m/1440), h=Math.floor(m%1440/60), mi=m%60;
  if(d>0) return S.lang==='en'? `${d}d ${h}h` : `${d}h ${h}j`;
  if(h>0) return S.lang==='en'? `${h}h ${mi}m` : `${h}j ${mi}m`; return S.lang==='en'? `${mi} min` : `${mi} minit`; }

/* ---------- WAKTU SOLAT (algoritma astronomi, luar talian) ----------
   uqura: Subuh 18.5°, Isyak = Maghrib + 90 minit (Umm al-Qura, di luar Ramadan)
   jakim: Subuh 20°, Isyak 18° (+2 minit ihtiyati) · Asar: bayang 1× (Syafi'i)  */
const RAD=Math.PI/180, dsin=x=>Math.sin(x*RAD), dcos=x=>Math.cos(x*RAD), dtan=x=>Math.tan(x*RAD), darcsin=x=>Math.asin(x)/RAD, darccos=x=>Math.acos(x)/RAD, darccot=x=>Math.atan(1/x)/RAD, darctan2=(y,x)=>Math.atan2(y,x)/RAD;
const fixA=a=>a-360*Math.floor(a/360), fixH=a=>a-24*Math.floor(a/24);
function sunPos(jd){ const D=jd-2451545, g=fixA(357.529+0.98560028*D), q=fixA(280.459+0.98564736*D), Lm=fixA(q+1.915*dsin(g)+0.020*dsin(2*g)), e=23.439-0.00000036*D;
  const RA=fixH(darctan2(dcos(e)*dsin(Lm),dcos(Lm))/15); return {decl:darcsin(dsin(e)*dsin(Lm)), eqt:q/15-RA}; }
function prayerTimes(iso, cityKey){ const C=CITY[cityKey]; const [y,m,d]=iso.split('-').map(Number);
  let Y=y, M=m; if(M<=2){Y--;M+=12;} const A=Math.floor(Y/100), B=2-A+Math.floor(A/4);
  const jd0=Math.floor(365.25*(Y+4716))+Math.floor(30.6001*(M+1))+d+B-1524.5 - C.lon/(15*24);
  const tz=TZ[C.tz], lat=C.lat;
  const noon=t=>fixH(12-sunPos(jd0+t).eqt);
  const ang=(a,t,ccw)=>{ const s=sunPos(jd0+t), n=noon(t); const v=darccos((-dsin(a)-dsin(s.decl)*dsin(lat))/(dcos(s.decl)*dcos(lat)))/15; return n+(ccw?-v:v); };
  const asr=(f,t)=>{ const s=sunPos(jd0+t); return ang(-darccot(f+dtan(Math.abs(lat-s.decl))), t); };
  const J=C.m==='jakim';
  let fajr=ang(J?20:18.5,5/24,true), sunrise=ang(0.833,6/24,true), dhuhr=noon(12/24), asrT=asr(1,13/24), maghrib=ang(0.833,18/24), isha=J?ang(18,18/24):maghrib+1.5;
  const adj=t=>t+tz-C.lon/15, ih=J?2/60:0;
  const out={subuh:adj(fajr)+ih, syuruk:adj(sunrise), zohor:adj(dhuhr)+(J?2/60:0), asar:adj(asrT)+ih, maghrib:adj(maghrib)+ih, isyak:J?adj(isha)+ih:adj(maghrib)+1.5};
  const res={}; for(const k in out){ const tm=k==='syuruk'?Math.floor(out[k]*60+1e-6):Math.ceil(out[k]*60-1e-6); let h=Math.floor(tm/60), mi=tm%60; res[k]={hm:`${String(h).padStart(2,'0')}:${String(mi).padStart(2,'0')}`, at:zdate(iso,`${String(h).padStart(2,'0')}:${String(mi).padStart(2,'0')}`,C.tz)}; }
  return res; }
const PRAY_NAMES = {subuh:L('Subuh','Fajr'), syuruk:L('Syuruk','Sunrise'), zohor:L('Zohor','Dhuhr'), asar:L('Asar','Asr'), maghrib:L('Maghrib','Maghrib'), isyak:L('Isyak','Isha')};

/* ---------- IKON (SVG garis) ---------- */
const IC = {
 home:'<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
 cal:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
 pin:'<path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>',
 check:'<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M8 12l3 3 5-6"/>',
 star:'<path d="M12 3l2.6 5.6 6 .7-4.5 4.1 1.3 6L12 16.4 6.6 19.4l1.3-6L3.4 9.3l6-.7z"/>',
 menu:'<path d="M4 7h16M4 12h16M4 17h16"/>',
 back:'<path d="M15 5l-7 7 7 7"/>', chev:'<path d="M9 5l7 7-7 7"/>', down:'<path d="M5 9l7 7 7-7"/>',
 plane:'<path d="M2 16l20-6-20-6 4 6-4 6zM6 10h8"/>',
 land:'<path d="M3 20h18M4 13l15 4 1-3-6-2-4-7-2 1 2 5-5-1-2-2-1 1z"/>',
 bus:'<rect x="4" y="4" width="16" height="13" rx="2"/><path d="M4 11h16M8 17v3M16 17v3"/><circle cx="8" cy="14" r=".8"/><circle cx="16" cy="14" r=".8"/>',
 bed:'<path d="M3 18V7M3 14h18v4M21 14v-3a3 3 0 0 0-3-3h-7v6"/><circle cx="7" cy="11" r="2"/>',
 moon:'<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',
 kaabah:'<path d="M4 7l8-3 8 3v10l-8 3-8-3z"/><path d="M4 10l8 3 8-3"/>',
 flag:'<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>',
 mountain:'<path d="M3 20l6-10 4 6 2-3 6 7z"/>', sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M5 19l1.5-1.5M17.5 6.5L19 5"/>',
 users:'<circle cx="9" cy="8" r="3"/><path d="M3 20a6 6 0 0 1 12 0"/><circle cx="17" cy="9" r="2.5"/><path d="M15.5 14.5A5 5 0 0 1 21 19"/>',
 clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
 phone:'<path d="M5 4h4l2 5-3 2a11 11 0 0 0 5 5l2-3 5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>',
 chat:'<path d="M4 5h16v11H9l-5 4z"/>', map:'<path d="M3 7l6-3 6 3 6-3v13l-6 3-6-3-6 3z"/><path d="M9 4v13M15 7v13"/>',
 globe:'<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="9" ry="3.5"/>',
 stamp:'<path d="M9 3h6v5l3 3v3H6v-3l3-3z"/><path d="M5 18h14v3H5z"/>',
 edit:'<path d="M4 20h4L19 9l-4-4L4 16z"/>', dl:'<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>', up:'<path d="M12 20V9M7 14l5-5 5 5M5 4h14"/>',
 cloud:'<path d="M7 18a4 4 0 0 1-.5-8A6 6 0 0 1 18 9a4.5 4.5 0 0 1-.5 9z"/>', wallet:'<rect x="3" y="6" width="18" height="13" rx="2"/><path d="M3 10h18M16 14h2"/>',
 gift:'<rect x="4" y="9" width="16" height="11" rx="1"/><path d="M12 9v11M4 13h16M12 9c-3 0-5-1.5-5-3a2 2 0 0 1 4-1l1 4 1-4a2 2 0 0 1 4 1c0 1.5-2 3-5 3"/>',
 heart:'<path d="M12 20s-7-4.5-9-9a5 5 0 0 1 9-3 5 5 0 0 1 9 3c-2 4.5-9 9-9 9z"/>', book:'<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 19V5"/>',
 gear:'<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2"/>',
 info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>', alert:'<path d="M12 3l10 18H2z"/><path d="M12 10v5M12 18v.5"/>',
 bell:'<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 20a2 2 0 0 0 4 0"/>', x:'<path d="M6 6l12 12M18 6L6 18"/>', plus:'<path d="M12 5v14M5 12h14"/>',
 hotel:'<path d="M4 21V4h12v17M16 9h4v12M8 8h4M8 12h4M8 16h4"/>', target:'<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/>', compass:'<circle cx="12" cy="12" r="9"/><path d="M15 9l-2 5-4 1 2-5z"/>',
 trophy:'<path d="M8 4h8v5a4 4 0 0 1-8 0zM8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M8 21h8M9 17h6"/>', quiz:'<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 1-1 1.7M12 16.5v.5"/>',
 wifi:'<path d="M2 8.8a15 15 0 0 1 20 0M5 12.5a10 10 0 0 1 14 0M8.5 16a5 5 0 0 1 7 0"/><circle cx="12" cy="19.5" r="1"/>',
 refresh:'<path d="M20 11a8 8 0 1 0-2.3 5.7M20 4v7h-7"/>', lock:'<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>', qr:'<rect x="4" y="4" width="6" height="6" rx="1"/><rect x="14" y="4" width="6" height="6" rx="1"/><rect x="4" y="14" width="6" height="6" rx="1"/><path d="M14 14h2v2h-2zM18 14h2M14 18v2M18 18h2v2"/>', hands:'<path d="M12 20c-3 0-6-2.5-6-6.5V7.5a1.5 1.5 0 0 1 3 0V11M9 9.5V5.5a1.5 1.5 0 0 1 3 0V12M12 20c3 0 6-2.5 6-6.5V7.5a1.5 1.5 0 0 0-3 0V11M15 9.5V5.5a1.5 1.5 0 0 0-3 0"/>', copy:'<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V4H4v12h4"/>', ext:'<path d="M14 4h6v6M20 4l-9 9M18 14v6H4V6h6"/>', trash:'<path d="M5 7h14M9 7V4h6v3M7 7l1 13h8l1-13"/>',
 food:'<path d="M7 3v8M5 3v5a2 2 0 0 0 4 0V3M7 11v10M17 3c-2 1-3 4-3 7h3v11"/>',
 star8:'<path d="M12 1l3 5.2 5.8-1.6-1.6 5.8L24 13l-5.2 3 1.6 5.8-5.8-1.6L12 25l-3-5.2-5.8 1.6 1.6-5.8L0 13l5.2-3L3.6 4.6l5.8 1.6z" transform="scale(.92) translate(1 -0.5)"/>'
};
function ic(n, s=20, sw=1.8){ return `<svg class="i" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[n]||''}</svg>`; }
const ORN = `<svg class="orn" width="14" height="14" viewBox="0 0 40 40" aria-hidden="true"><path d="M20 2l5 8.5 9.5-2.5-2.5 9.5L40 20l-8 2.5 2.5 9.5-9.5-2.5L20 38l-5-8.5-9.5 2.5 2.5-9.5L0 20l8-2.5L5.5 8l9.5 2.5z" fill="currentColor"/></svg>`;

/* ---------- MEDIA ---------- */
const MEDIA = {foto:{}};
const EMB = window.EMBED || {foto:{}};
/* foto penuh (kepala kad tempat, zum, atlas) */
function fotoSrc(f){ return EMB.foto?.[f] || `foto/${f}`; }
/* lakaran kecil 160px untuk grid/senarai (build_pwa.py → foto/t/) */
function thumbSrc(f){ return EMB.thumb?.[f] || EMB.foto?.[f] || `foto/t/${f}`; }
/* lakaran gagal (cth offline sebelum lakaran disimpan) → cuba foto penuh sekali, kemudian buang */
function photo(f, emoji, cls='', alt=''){ if(!f) return `<div class="ph ${cls} nof"><span class="phfb">${ORN}</span></div>`;
  const th=/(^|\s)thumb(\s|$)/.test(cls), src=th?thumbSrc(f):fotoSrc(f), fb=th&&!EMB.foto?.[f]?`foto/${f}`:'';
  return `<div class="ph ${cls}"><span class="phfb">${ORN}</span><img src="${src}"${fb?` data-fb="${fb}"`:''} alt="${esc(alt)}" loading="lazy" decoding="async" onerror="if(this.dataset.fb){this.src=this.dataset.fb;this.dataset.fb=''}else this.remove()" onload="this.parentNode.classList.add('has')"></div>`; }
function probeMedia(){}

/* ---------- LALUAN & PAPARAN ---------- */
let FORCED=null; // laluan dalaman jika hash tidak boleh ditukar (cth dalam bingkai pratonton)
function route(){ const h=(FORCED || (location.hash||'#home').slice(1)).split('/'); return {v:h[0]||'home', a:decodeURIComponent(h[1]||''), b:decodeURIComponent(h[2]||'')}; }
function go(h){ FORCED=null; window.ROUTE_AT=Date.now(); if(location.hash==='#'+h){ render(); return; } try{ location.hash = h; }catch(e){} setTimeout(()=>{ if(location.hash!=='#'+h){ FORCED=h; render(); } },80); }
const VIEWS = {};
const TITLES = {amanah:'more', sync:'more', vault:'more', budget:'more', doa:'more', loc:'home', keluarga:'settings', home:'home', plan:'plan', day:'plan', places:'places', place:'places', check:'check', kids:'kids', more:'more', settings:'settings', contacts:'more', hotel:'more', money:'more', meet:'more', lost:'more', weather:'more', remind:'more', gifts:'more', titip:'more', atlas:'places', flight:'plan', tu:'more', tilawah:'tilawah'};
const ROOTS = ['home','plan','places','check','tilawah','kids','more'];
/* versi direct: semua ciri sentiasa ON (Tilawah, peta laluan, kiraan detik, pengajaran, jurnal, tasbih, kad kongsi, QR, animasi, Saya di sini, Kiriman doa) */
const FEAT_KEYS = ['til','route','cd','lesson','jurnal','tasbih','card','qr','fx','loc','doa'];
function F(k){ return true; }
let afterHooks=[]; const after=f=>afterHooks.push(f);
function render(){
  if(typeof TL!=='undefined' && (TL.locked || !TRIP)) return;
  try{ document.documentElement.lang = S.lang==='en'?'en':'ms'; }catch(e){}
  const r=route(); const v=VIEWS[r.v] ? r.v : 'home';
  if(VIEWS[r.v]==null && r.v!=='home'){ // laluan Teman Umrah dari checklist (cth guide/ihram) → buka Teman Umrah
    if(FORCED && !VIEWS[FORCED.split('/')[0]]){ FORCED=null; history.replaceState(null,'','#home'); return render(); }   // elak gelung
    window.open(TU_URL+'#'+location.hash.slice(1),'_blank','noopener'); history.replaceState(null,'','#check'); return render(); }
  afterHooks=[]; document.documentElement.lang = S.lang==='en'?'en':'ms';
  const html = VIEWS[v](r);
  const key=FORCED||location.hash; const same = render._h===key, y=window.scrollY; render._h=key;
  const fit = typeof isFit==='function' && isFit(Object.assign({}, r, {v}));
  document.documentElement.style.setProperty('--topH', ($('.topbar')?.offsetHeight||57)+'px');
  $('#view').classList.toggle('fit', fit); document.body.classList.toggle('fitmode', fit);
  $('#view').innerHTML = html; window.scrollTo(0, same&&!fit?y:0);
  const root = ROOTS.includes(v) && !(v==='tilawah' && r.a);
  $('#back').classList.toggle('hide', root); $('#ttl').textContent = u(TITLES[v]||'home');
  $('#langBtn').textContent = S.lang==='bm'?'EN':'BM'; brandBar();
  $$('#bnav a').forEach(a=>a.classList.toggle('on', a.dataset.go===(TITLES[v]==='plan'?'plan':TITLES[v]==='places'?'places':TITLES[v]==='more'||v==='settings'?'more':v)));
  afterHooks.forEach(f=>{ try{ f(r); }catch(e){ console.error(e); } }); afterHooks=[];
}
function applyPrefs(){ document.documentElement.dataset.theme=S.theme; }
const typingNow = () => { const a=document.activeElement; return !!(a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName) && a.type!=='checkbox' && a.type!=='radio' && a.type!=='file'); };
function toast(msg){ const t=$('#toast'); t.textContent=msg; t.classList.add('on'); clearTimeout(t._t); t._t=setTimeout(()=>t.classList.remove('on'),1900); }
function vib(p){ try{ navigator.vibrate && navigator.vibrate(p); }catch(e){} }
function openSheet(html, o={}){ $('#sheetBody').innerHTML=html; const m=$('#modal'); m.classList.toggle('center', !!o.center); m.classList.add('on'); const sh=m.querySelector('.sheet'); if(sh) sh.scrollTop=0; }
function closeSheet(){ $('#modal').classList.remove('on','center'); }
function footer(){ return `<div class="footer"><b>${APP_NAME}</b> v${APP_VER}<br>Works offline · Your data stays on this device<br><a href="${TU_URL}" target="_blank" rel="noopener">Teman Umrah</a> — umrah guide &amp; duas</div>`; }
const hdr = (t, sub='') => `<div class="h1">${t}</div>${sub?`<div class="sub1">${sub}</div>`:''}`;
const sec = (t, extra='') => `<div class="h2">${ORN}<span>${t}</span>${extra?`<span class="h2x">${extra}</span>`:''}</div>`;

/* ---------- klik global ---------- */
document.addEventListener('click', e=>{
  const g=e.target.closest('[data-go]'); if(g && !e.target.closest('input,select,textarea')){ e.preventDefault(); go(g.dataset.go); return; }
  const d=e.target.closest('[data-del]'); if(d){ e.stopPropagation(); S.custom=S.custom.filter(x=>x.id!==d.dataset.del); delete S.check[d.dataset.del]; save(); render(); return; }   // ✕ dahulu — butang berada dalam baris tick
  const c=e.target.closest('[data-chk]'); if(c){ const id=c.dataset.chk; S.check[id]=!S.check[id]; if(!S.check[id]) delete S.check[id]; vib(12); save(); render(); return; }
  const tu=e.target.closest('[data-tu]'); if(tu){ e.preventDefault(); window.open(TU_URL+'#'+tu.dataset.tu,'_blank','noopener'); return; }
  const dz=e.target.closest('[data-doa]'); if(dz){ e.preventDefault(); e.stopPropagation(); window.open(TU_URL+'#doa','_blank','noopener'); return; }
});
window.addEventListener('hashchange', ()=>{ FORCED=null; window.ROUTE_AT=Date.now(); render(); });
/* skrin baru muncul di bawah jari: jangan biar ketikan yang sama membuka pemilih fail (cth. "Terima dari peranti lain") */
['pointerdown','touchstart'].forEach(ev=>document.addEventListener(ev, ()=>{ window.LAST_TAP=Date.now(); }, {capture:true, passive:true}));
document.addEventListener('click', e=>{ const t=e.target; if(!t || !t.closest) return; const fileHit=t.closest('input[type=file]') || (t.closest('label') && t.closest('label').querySelector('input[type=file]'));
  if(fileHit && Date.now()-(window.ROUTE_AT||0)<700){ e.preventDefault(); e.stopPropagation(); } }, true);

const navHTML = () => [['home','home'],['plan','cal'],['places','pin'],['check','check'],...(F('til')?[['tilawah','book']]:[]),['kids','star'],['more','menu']].map(([k,i])=>`<a href="#${k}" data-go="${k}">${ic(i,21)}<span>${u(k)}</span></a>`).join('');
/* jenama dalam bar atas: logo agensi + nama app */
function brandBar(){ const b=$('.topbar .brand'); if(b) b.textContent = APP_NAME;   // app ini milik Jejak Umrah; agensi hanya dipaparkan sebagai agensi
  const l=$('#agLogo'); if(l){ const src=(typeof EMB!=='undefined'&&EMB.logo)||'icons/icon-192.png'; if(l.getAttribute('src')!==src) l.src=src; l.hidden=false; } }
function init(){
  applyPrefs();
  $('#langBtn').onclick=()=>{ S.lang=S.lang==='bm'?'en':'bm'; save(); $('#bnav').innerHTML=navHTML(); render(); };
  $('#back').onclick=()=>history.length>1?history.back():go('home');
  $('#closeSheet').onclick=closeSheet; $('#modal').addEventListener('click',e=>{ if(e.target.id==='modal') closeSheet(); });
  tripBoot();
}
/* dipanggil sekali selepas trip dibuka (trip_load.js) */
function appStart(){
  $('#bnav').innerHTML = navHTML(); brandBar();
  render();
  if(typeof scheduleNotif==='function') scheduleNotif();
  if(WAS_RESET) setTimeout(()=>toast(T(L('Jejak Umrah v3: data lama dikosongkan, peti Kiriman doa dikekalkan','Jejak Umrah v3: old data cleared, prayer-request box kept'))), 800);
  setInterval(()=>{ if(TL.locked) return; if(typeof scheduleNotif==='function') scheduleNotif(); const r=route(); if(r.v==='home' && !$('#modal.on') && !document.activeElement?.matches('input,textarea,select')){ const keep=[...document.querySelectorAll('#view .sw-page, #view')].map(el=>[el,el.scrollTop]); const mt=document.scrollingElement?document.scrollingElement.scrollTop:0; render(); requestAnimationFrame(()=>{ const now=[...document.querySelectorAll('#view .sw-page, #view')]; keep.forEach(([,t],i)=>{ if(now[i]) now[i].scrollTop=t; }); if(document.scrollingElement) document.scrollingElement.scrollTop=mt; }); } }, 60000);
}
document.addEventListener('DOMContentLoaded', init);
