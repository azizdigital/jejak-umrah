/* ============ CUACA: purata iklim (luar talian) + ramalan sebenar (Open-Meteo) bila ada internet ============ */
const WX_TTL = 3*3600*1000;
const WXC = {0:L('Cerah','Clear'),1:L('Cerah','Mostly clear'),2:L('Berawan sedikit','Partly cloudy'),3:L('Mendung','Overcast'),45:L('Berkabus','Fog'),48:L('Berkabus','Fog'),
 51:L('Gerimis','Drizzle'),53:L('Gerimis','Drizzle'),55:L('Gerimis','Drizzle'),61:L('Hujan renyai','Light rain'),63:L('Hujan','Rain'),65:L('Hujan lebat','Heavy rain'),
 80:L('Hujan sekejap','Showers'),81:L('Hujan sekejap','Showers'),82:L('Hujan lebat sekejap','Heavy showers'),95:L('Ribut petir','Thunderstorm'),96:L('Ribut petir','Thunderstorm'),99:L('Ribut petir','Thunderstorm')};
function wxAvg(city, iso){ const m=+iso.slice(5,7); const c=(CLIMATE[city]||CLIMATE.makkah)[m]||[30,20]; return {hi:c[0], lo:c[1], src:'avg'}; }
function wxFor(city, iso){
  const c=S.wx[city]; if(c && c.d && c.d[iso]) { const x=c.d[iso]; return {hi:x[0], lo:x[1], rain:x[2], code:x[3], src:'live', at:c.at}; }
  return wxAvg(city, iso); }
async function wxFetch(city){
  if(!navigator.onLine) return false; const c=S.wx[city]; if(c && Date.now()-c.at < WX_TTL) return false;
  const C=CITY[city]; if(!C) return false;
  try{ const url=`https://api.open-meteo.com/v1/forecast?latitude=${C.lat}&longitude=${C.lon}&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max,weather_code&timezone=${encodeURIComponent(TZNAME[C.tz])}&forecast_days=16`;
    const r=await fetch(url); if(!r.ok) return false; const j=await r.json(); const d={};
    j.daily.time.forEach((t,i)=>d[t]=[Math.round(j.daily.temperature_2m_max[i]), Math.round(j.daily.temperature_2m_min[i]), j.daily.precipitation_probability_max?.[i]??null, j.daily.weather_code?.[i]??null]);
    S.wx[city]={at:Date.now(), d}; save(); return true; }catch(e){ return false; } }
function wxRefresh(cities){ Promise.all([...new Set(cities)].map(wxFetch)).then(r=>{ if(r.some(Boolean) && !typingNow() && !document.querySelector('#modal.on')) render(); }); }
function wxText(w){ const cond = w.code!=null && WXC[w.code] ? T(WXC[w.code]) : (w.src==='avg'? T(L('purata musim','seasonal avg')) : ''); return `${w.hi}° / ${w.lo}°${cond?` · ${cond}`:''}`; }
function wear(w, city){ const a=[];
  if(w.lo<=12) a.push(L('Jaket tebal untuk malam & awal pagi','A warm jacket for night & early morning'));
  else if(w.lo<=17) a.push(L('Baju sejuk nipis untuk malam','A light jacket for the evening'));
  if(w.hi>=30) a.push(L('Topi/payung & air — siang panas','Hat/umbrella & water — hot afternoon'));
  if(w.rain!=null && w.rain>=40) a.push(L('Kemungkinan hujan — bawa payung','Rain likely — bring an umbrella'));
  if(city==='taif') a.push(L('Taif tanah tinggi — lebih sejuk daripada Makkah','Taif is highland — cooler than Makkah'));
  a.push(L('Kasut selesa & stoking','Comfortable shoes & socks'));
  return a; }
