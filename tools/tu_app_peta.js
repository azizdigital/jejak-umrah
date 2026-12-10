/* ============ BAB PETA & HIJRAH: Arab Saudi · Kota Makkah · Kota Madinah · Jalan Hijrah (gaya atlas lama) ============
   Kedudukan ikut longitud/latitud sebenar (anggaran). Pin bernombor → kad butiran → tempat ziarah. */
const PK_KM = (a,b)=>{ const R=6371, r=x=>x*Math.PI/180, dLa=r(b[1]-a[1]), dLo=r(b[0]-a[0]); const h=Math.sin(dLa/2)**2+Math.cos(r(a[1]))*Math.cos(r(b[1]))*Math.sin(dLo/2)**2; return 2*R*Math.asin(Math.sqrt(h)); };
const PETA = {
 saudi:{ e:'🇸🇦', t:L('Peta Arab Saudi','Map of Saudi Arabia'), tt:L('Arab Saudi & Tanah Suci','Saudi Arabia & the Holy Land'),
  d:L('Kedudukan Makkah, Madinah, Jeddah, Taif, Badar dan Al-\'Ula, 5 miqat, serta laluan Hijrah.','Where Makkah, Madinah, Jeddah, Taif, Badr and Al-\'Ula are, the 5 miqat, and the Hijrah route.'),
  box:[34.5,56,16,32.5], km:500, o:[39.826,21.4225], oName:L('Masjidil Haram','Masjid al-Haram'),
  seas:[
   {p:[[34.96,29.36],[34.9,29.0],[34.75,28.4],[34.6,28.0],[35.2,27.9],[35.69,27.35],[36.45,26.24],[37.26,25.05],[38.06,24.09],[38.6,23.6],[39.03,22.8],[39.1,22.2],[39.18,21.5],[39.5,20.8],[40.27,20.15],[41.08,19.13],[41.7,18.0],[42.3,17.2],[42.55,16.9],[42.78,16.4],[42.9,15.5],[43.2,14.5],[41.2,14.3],[39.8,15.2],[39.45,15.6],[39.2,16.0],[38.6,18.0],[37.4,18.9],[37.2,19.6],[37.2,20.8],[36.9,21.9],[36.6,22.2],[35.8,23.3],[35.5,23.9],[35.0,24.6],[34.9,25.07],[34.6,25.6],[34.27,26.1],[33.95,26.75],[33.6,27.5],[34.25,27.75],[34.33,27.9],[34.52,28.5],[34.66,28.97],[34.9,29.5]], l:L('Laut Merah','Red Sea'), at:[36.7,24.0], rot:-52},
   {p:[[48.8,30.4],[47.95,29.4],[48.4,28.5],[48.85,27.6],[49.6,27.1],[50.1,26.45],[50.5,25.8],[50.8,24.75],[51.3,26.15],[51.6,25.3],[51.55,24.3],[52.6,24.15],[54.4,24.4],[55.3,25.3],[56.0,26.0],[56.4,26.4],[56.2,27.2],[54.5,26.6],[52.6,27.4],[51.3,27.9],[50.3,29.3],[49.6,30.0]], l:L('Teluk Arab','Arabian Gulf'), at:[51.4,27.3], rot:-28},
   {p:[[51.8,15.0],[52.2,16.2],[53.1,16.6],[54.1,17.0],[55.2,17.6],[56.0,18.0],[56.6,18.3],[57,15]], l:L('Laut Arab','Arabian Sea'), at:[54.4,16.4], rot:0}],
  land:[[34.96,29.36],[34.9,29.0],[34.75,28.4],[34.6,28.0],[35.2,27.9],[35.69,27.35],[36.45,26.24],[37.26,25.05],[38.06,24.09],[38.6,23.6],[39.03,22.8],[39.1,22.2],[39.18,21.5],[39.5,20.8],[40.27,20.15],[41.08,19.13],[41.7,18.0],[42.3,17.2],[42.55,16.9],[42.78,16.4],[43.2,16.65],[43.3,17.5],[44.0,17.4],[45.4,17.33],[46.7,17.3],[47.5,17.4],[48.2,18.2],[49.1,18.6],[52.0,19.0],[55.0,20.0],[55.67,22.0],[55.2,22.7],[52.6,22.95],[51.6,24.25],[51.2,24.6],[50.8,24.75],[50.5,25.8],[50.1,26.45],[49.6,27.1],[48.85,27.6],[48.4,28.5],[47.7,28.5],[46.55,29.1],[44.7,29.2],[42.1,31.1],[40.4,31.95],[39.2,32.15],[37.0,31.5],[38.0,30.5],[37.5,30.0],[36.5,29.5],[36.07,29.19]],
  tx:[[L('JORDAN','JORDAN'),36.3,31.0],[L('IRAQ','IRAQ'),44.2,30.4],[L('YAMAN','YEMEN'),45.8,16.6],[L('UAE','UAE'),54.0,23.4],[L('Hijaz','Hijaz'),41.3,23.3,1],[L('Najd','Najd'),44.2,25.0,1],[L('Rub\' al-Khali','Empty Quarter'),49.8,20.3,1]],
  mts:[[40.3,21.0],[40.9,20.0],[41.6,19.0],[42.4,18.0],[43.4,17.7],[40.1,22.4],[39.9,23.4],[39.3,24.9],[38.3,26.3],[37.2,27.4],[36.3,28.5],[40.5,25.8],[41.2,27.5]],
  route:{p:[[39.826,21.423],[39.85,21.33],[39.10,21.78],[39.06,22.30],[39.28,22.78],[39.08,23.25],[39.22,23.75],[39.45,24.15],[39.617,24.39],[39.611,24.47]], l:L('Laluan Hijrah','Hijrah route'), go:'ziarah/hijrah', lp:[40.0,23.2]},
  pins:[
   {lo:39.826,la:21.4225,n:L('Makkah','Makkah'),k:'city',lab:'b',go:'ziarah/peta/makkah',zs:['makkah-intro'],d:L('Kota Kaabah. Tekan untuk buka Peta Kota Makkah.','City of the Kaaba. Tap to open the Makkah City Map.')},
   {lo:39.611,la:24.4672,n:L('Madinah','Madinah'),k:'city',lab:'r',go:'ziarah/peta/madinah',zs:['madinah-intro'],d:L('Kota Rasulullah ﷺ. Tekan untuk buka Peta Kota Madinah.','City of the Prophet ﷺ. Tap to open the Madinah City Map.')},
   {lo:39.17,la:21.54,n:L('Jeddah','Jeddah'),k:'city',lab:'l',d:L('Pintu masuk utama jemaah melalui udara (Lapangan Terbang Antarabangsa King Abdulaziz) dan laut.','Main gateway for pilgrims by air (King Abdulaziz International Airport) and sea.')},
   {lo:40.415,la:21.27,n:L('Taif','Taif'),k:'city',lab:'r',go:'ziarah/g/tf',d:L('Bandar tanah tinggi; tempat Rasulullah ﷺ berdakwah pada tahun ke-10 kenabian.','Highland city where the Prophet ﷺ made da\'wah in the 10th year of prophethood.')},
   {lo:38.78,la:23.78,n:L('Badar','Badr'),k:'site',lab:'r',zs:['badar'],d:L('Medan Perang Badar, 17 Ramadan 2H.','Battlefield of Badr, 17 Ramadan 2 AH.')},
   {lo:37.92,la:26.61,n:L('Al-\'Ula','Al-\'Ula'),k:'site',lab:'r',zs:['ula'],d:L('Madain Soleh (al-Hijr), tinggalan kaum Thamud.','Mada\'in Salih (al-Hijr), remains of Thamud.')},
   {lo:39.29,la:25.70,n:L('Khaibar','Khaybar'),k:'site',lab:'r',d:L('Kubu Yahudi yang dibuka dalam Perang Khaibar, Muharram 7H.','Jewish forts taken in the Battle of Khaybar, Muharram 7 AH.')},
   {lo:36.57,la:28.38,n:L('Tabuk','Tabuk'),k:'site',lab:'r',d:L('Destinasi ekspedisi terakhir Rasulullah ﷺ, Rejab 9H.','Destination of the Prophet\'s ﷺ last expedition, Rajab 9 AH.')},
   {lo:38.06,la:24.09,n:L('Yanbu','Yanbu'),k:'town',lab:'l',d:L('Bandar pelabuhan di pantai Laut Merah.','Red Sea port city.')},
   {lo:46.72,la:24.69,n:L('Riyadh','Riyadh'),k:'city',lab:'r',d:L('Ibu negara Arab Saudi.','Capital of Saudi Arabia.')},
   {lo:50.1,la:26.43,n:L('Dammam','Dammam'),k:'town',lab:'l',d:L('Bandar utama wilayah timur.','Main city of the Eastern Province.')},
   {lo:39.543,la:24.414,n:L('Bir Ali (Zul Hulaifah)','Bir Ali (Dhul Hulayfah)'),k:'miqat',lab:false,d:L('Miqat bagi jemaah dari arah Madinah. Paling jauh dari Makkah, ±430 km.','Miqat for those coming from Madinah; the farthest from Makkah, ~430 km.')},
   {lo:39.147,la:22.696,n:L('Juhfah','Al-Juhfah'),k:'miqat',lab:false,d:L('Miqat bagi jemaah dari arah Syam dan Mesir, berhampiran Rabigh.','Miqat for those from Syria and Egypt, near Rabigh.')},
   {lo:40.427,la:21.632,n:L('Qarnul Manazil','Qarn al-Manazil'),k:'miqat',lab:false,zs:['qarnul-manazil'],d:L('Miqat bagi jemaah dari arah Najd dan Taif. Jemaah Malaysia yang terbang ke Jeddah biasanya berniat dalam pesawat sebelum melintasinya.','Miqat for those from Najd and Taif; Malaysians flying to Jeddah usually make intention on board before crossing it.')},
   {lo:39.87,la:20.53,n:L('Yalamlam','Yalamlam'),k:'miqat',lab:false,d:L('Miqat bagi jemaah dari arah Yaman.','Miqat for those from Yemen.')},
   {lo:40.43,la:21.93,n:L('Zatu \'Irq','Dhat \'Irq'),k:'miqat',lab:false,d:L('Miqat bagi jemaah dari arah Iraq. Kedudukannya anggaran.','Miqat for those from Iraq; position approximate.')}
  ]},
 makkah:{ e:'🕋', t:L('Peta Kota Makkah','Makkah City Map'), tt:L('Kota Makkah & Masya\'ir','Makkah & the Mash\'ir'),
  d:L('Masjidil Haram, Gua Hira\', Gua Thur, Mina, Muzdalifah, Arafah, Ji\'ranah, Hudaibiah dan lain-lain.','Masjid al-Haram, Hira\', Thawr, Mina, Muzdalifah, Arafah, Ji\'ranah, Hudaybiyah and more.'),
  box:[39.58,40.02,21.30,21.60], km:5, o:[39.826,21.4225], oName:L('Masjidil Haram','Masjid al-Haram'),
  tx:[[L('Mina','Mina'),39.892,21.434,1],[L('Muzdalifah','Muzdalifah'),39.955,21.398,1],[L('Padang Arafah','Plain of Arafah'),39.99,21.374,1],[L('ke Jeddah ›','to Jeddah ›'),39.63,21.405,1],[L('ke Taif ›','to Taif ›'),39.985,21.43,1]],
  mts:[[39.86,21.47],[39.84,21.375],[39.80,21.40],[39.79,21.44],[39.88,21.44],[39.90,21.40],[39.95,21.41],[39.93,21.47],[39.97,21.50],[39.72,21.43],[39.70,21.52],[39.76,21.36],[39.88,21.35],[40.0,21.45],[39.67,21.35],[39.99,21.33],[39.82,21.52],[39.91,21.53]],
  route:{p:[[39.826,21.4225],[39.873,21.421],[39.89,21.415],[39.915,21.395],[39.936,21.383],[39.966,21.352],[39.984,21.355]], l:L('Laluan Masya\'ir','Mash\'ir route')},
  pins:[
   {lo:39.826,la:21.4225,n:L('Masjidil Haram & Kaabah','Masjid al-Haram & the Kaaba'),k:'kaabah',lab:'l',zs:['kaabah','makkah-intro']},
   {lo:39.8282,la:21.4318,n:L('Masjid Jin','Mosque of the Jinn'),k:'site',lab:false,zs:['masjid-jin']},
   {lo:39.8592,la:21.4575,n:L('Jabal Nur & Gua Hira\'','Jabal an-Nur & Hira\''),k:'site',lab:'r',zs:['hira']},
   {lo:39.8497,la:21.3770,n:L('Jabal Thur','Mount Thawr'),k:'site',lab:'l',zs:['thur']},
   {lo:39.872,la:21.422,n:L('Jamrah & Masjid Bai\'ah','Jamarat & Bay\'ah Mosque'),k:'site',lab:false,zs:['jamrah','baiah-aqabah']},
   {lo:39.889,la:21.4148,n:L('Mina & Masjid al-Khaif','Mina & al-Khayf Mosque'),k:'site',lab:false,zs:['mina','khaif']},
   {lo:39.915,la:21.395,n:L('Wadi Muhassir','Wadi Muhassir'),k:'site',lab:false,zs:['muhassir']},
   {lo:39.936,la:21.383,n:L('Muzdalifah','Muzdalifah'),k:'site',lab:false,zs:['muzdalifah']},
   {lo:39.9666,la:21.3522,n:L('Masjid Namirah','Namirah Mosque'),k:'site',lab:'l',zs:['namirah']},
   {lo:39.9842,la:21.3549,n:L('Jabal Rahmah','Jabal ar-Rahmah'),k:'site',lab:'b',zs:['jabal-rahmah','arafah']},
   {lo:39.9553,la:21.5622,n:L('Masjid Ji\'ranah','Ji\'ranah Mosque'),k:'miqat',lab:'l',zs:['jiranah'],d:L('Miqat umrah dari Makkah (Tanah Halal).','Miqat for umrah from Makkah (outside the Haram).')},
   {lo:39.792,la:21.466,n:L('Tan\'im (Masjid Aisyah)','Tan\'im (Aishah Mosque)'),k:'miqat',lab:'t',d:L('Tanah Halal terdekat (±5 km), tempat ramai jemaah berniat untuk umrah kedua dan seterusnya.','The nearest point outside the Haram (~5 km), where many make intention for further umrahs.')},
   {lo:39.615,la:21.443,n:L('Masjid Hudaibiah','Hudaybiyah Mosque'),k:'miqat',lab:'r',zs:['hudaibiah']},
   {lo:39.745,la:21.455,n:L('Muzium Dua Masjid Suci & Kompleks Kiswah','Two Holy Mosques Museum & Kiswah Complex'),k:'site',lab:false,zs:['muzium-makkah','kiswah'],d:L('Kawasan Umm al-Jud; kedudukan anggaran.','Umm al-Jud area; position approximate.')}
  ]},
 madinah:{ e:'🌴', t:L('Peta Kota Madinah','Madinah City Map'), tt:L('Kota Madinah al-Munawwarah','Al-Madinah al-Munawwarah'),
  d:L('Masjid Nabawi, Baqi\', Quba\', Qiblatain, Masjid Tujuh, Uhud dan masjid-masjid sekitar.','The Prophet\'s Mosque, Baqi\', Quba\', Qiblatain, the Seven Mosques, Uhud and nearby mosques.'),
  box:[39.55,39.665,24.425,24.541], km:2, o:[39.6112,24.4672], oName:L('Masjid Nabawi','the Prophet\'s Mosque'),
  lava:[[39.645,24.465,7,13],[39.562,24.468,5,12]],
  tx:[[L('Bukit Uhud','Mount Uhud'),39.625,24.5115,1],[L('Harrah Waqim','Harrat Waqim'),39.648,24.448,1],[L('Harrah al-Wabrah','Harrat al-Wabrah'),39.568,24.4505,1],[L('Jabal Sal\'','Mount Sal\''),39.607,24.4805,1]],
  mts:[[39.59,24.518],[39.60,24.521],[39.61,24.522],[39.62,24.524],[39.63,24.523],[39.64,24.522],[39.65,24.519],[39.598,24.479],[39.582,24.508]],
  route:{p:[[39.586,24.4845],[39.598,24.4875],[39.61,24.488],[39.622,24.4855]], l:L('Parit Khandaq (anggaran)','Trench (approx.)'), cls:'kh', lp:[39.604,24.4905]},
  pins:[
   {lo:39.6112,la:24.4672,n:L('Masjid Nabawi & Raudhah','The Prophet\'s Mosque & Raudhah'),k:'kaabah',lab:'r',ldx:7,zs:['masjid-asal','raudhah','makam','madinah-intro']},
   {lo:39.6165,la:24.4665,n:L('Perkuburan Baqi\'','Al-Baqi\' Cemetery'),k:'site',lab:false,zs:['baqi']},
   {lo:39.6085,la:24.4652,n:L('Masjid Ghamamah, Abu Bakar, Umar & Ali','Ghamamah, Abu Bakr, Umar & Ali Mosques'),k:'site',lab:false,zs:['ghamamah','m-abubakar','m-umar','m-ali','manakhah']},
   {lo:39.6096,la:24.4694,n:L('Saqifah Bani Sa\'idah','Saqifah of Bani Sa\'idah'),k:'site',lab:false,zs:['saqifah']},
   {lo:39.6173,la:24.4393,n:L('Masjid Quba\'','Quba\' Mosque'),k:'site',lab:'r',zs:['quba']},
   {lo:39.6046,la:24.4566,n:L('Masjid al-Jumu\'ah','Al-Jumu\'ah Mosque'),k:'site',lab:'l',zs:['jumuah']},
   {lo:39.5791,la:24.4842,n:L('Masjid Qiblatain','Masjid al-Qiblatayn'),k:'site',lab:'l',zs:['qiblatain']},
   {lo:39.5962,la:24.478,n:L('Masjid Tujuh (al-Fath)','The Seven Mosques (al-Fath)'),k:'site',lab:'l',zs:['jabal-fath','khandak']},
   {lo:39.6127,la:24.503,n:L('Syuhada Uhud & Bukit Rumat','Uhud Martyrs & Mount Rumat'),k:'site',lab:'r',zs:['uhud','maharis']}
  ]}
};
const PETA_ORDER=['saudi','makkah','madinah'];

/* ---------- Peta gaya atlas (gambar bukit sebenar + lapisan SVG). Tanpa zum; kawasan padat dibesarkan, bukan skala tepat. ---------- */
const AM_LAY={ziarah:1,miqat:1,laluan:1};
const AM_DIR=[L('utara','north'),L('timur laut','north-east'),L('timur','east'),L('tenggara','south-east'),L('selatan','south'),L('barat daya','south-west'),L('barat','west'),L('barat laut','north-west')];
function amDir(a,b){ const dx=(b[0]-a[0])*Math.cos((a[1]+b[1])/2*Math.PI/180), dy=b[1]-a[1]; return T(AM_DIR[Math.round(((Math.atan2(dx,dy)*180/Math.PI+360)%360)/45)%8]); }
const amKm=k=>k<10?k.toFixed(1):String(Math.round(k));
function amDist(from,to,name){ const km=PK_KM(from,to); return S.lang==='en' ? `±${amKm(km)} km ${amDir(from,to)} of ${name}` : `±${amKm(km)} km arah ${amDir(from,to)} dari ${name}`; }
const HJ_LL=[[39.826,21.4225],[39.8497,21.377],[39.10,21.78],[39.06,22.30],[39.28,22.78],[39.6173,24.4393],[39.6046,24.4566],[39.6112,24.4672]];
function amKind(id,i){ return id==='hijrah' ? (i===0||i===7?'city':'site') : PETA[id].pins[i].k; }
function amLayer(id,i){ return amKind(id,i)==='miqat'?'miqat':'ziarah'; }
function amTitle(id){ return id==='hijrah' ? T(L('Jalan Hijrah · 622M','The Hijrah Route · 622 CE')) : T(PETA[id].tt); }
function amMap(id){
  const Q=PETA_LAY[id], hasM=id!=='hijrah'&&PETA[id].pins.some(p=>p.k==='miqat');
  const b=(l,t)=>`<button data-aml="${l}" class="${AM_LAY[l]?'on':''}">${t}</button>`;
  return `<div class="amlay">${b('ziarah',id==='hijrah'?'📍 '+T(L('Hentian','Stops')):'📍 '+T(L('Ziarah','Places')))}${hasM?b('miqat','🔷 Miqat'):''}${Q.route?b('laluan','〰️ '+T(L('Laluan','Route'))):''}</div>
   <div class="amap" id="amap"><img src="${fotoSrc(Q.img)}" width="${Q.W}" height="${Q.H}" alt="${esc(amTitle(id))}"><svg id="amov" viewBox="0 0 ${Q.W} ${Q.H}" role="img" aria-label="${esc(amTitle(id))}"></svg></div>`;
}
function amDraw(id, sel, cam){
  const Q=PETA_LAY[id], W=Q.W, H=Q.H, en=S.lang==='en'?1:0, svg=$('#amov'); if(!svg) return; let h='';
  if(Q.route&&AM_LAY.laluan){ const d='M'+Q.route.map(p=>p.join(' ')).join(' L');
    h+=`<path d="${d}" class="amr0"/><path d="${d}" class="amr"/>`;
    if(Q.rl) h+=`<text class="amlb amrl" x="${Q.rl[2]}" y="${Q.rl[3]}" text-anchor="middle" font-size="32">${esc(Q.rl[en])}</text>`; }
  Q.areas.forEach(a=>{ const [tb,te,x,y,rot,c,fs,dx,dy]=a, t=en?te:tb;
    h+= c==='town' ? `<circle cx="${dx}" cy="${dy}" r="7" class="amdot"/><text class="amar town" x="${x+14}" y="${y+12}" font-size="${fs}">${esc(t)}</text>`
      : `<text class="amar ${c}" x="${x}" y="${y}" text-anchor="middle" font-size="${fs}"${rot?` transform="rotate(${rot} ${x} ${y})"`:''}>${esc(t)}</text>`; });
  let pH='', lH='';
  Q.pins.forEach((p,i)=>{ if(i!==sel && !AM_LAY[amLayer(id,i)]) return; const [x,y]=p, k=amKind(id,i), s=i===sel, n=i+1;
    const r=k==='city'||k==='kaabah'?30:27, fs=+(r*1.1).toFixed(1); let mk='';
    if(k==='kaabah') mk=`<circle cx="${x}" cy="${y}" r="${r+10}" class="amring"/><rect x="${x-r}" y="${y-r}" width="${2*r}" height="${2*r}" class="amkb"/><text class="amn inv" x="${x}" y="${y+fs*.36}" font-size="${fs}">${n}</text>`;
    else if(k==='miqat') mk=`<rect x="${x-r*.82}" y="${y-r*.82}" width="${(r*1.64).toFixed(1)}" height="${(r*1.64).toFixed(1)}" transform="rotate(45 ${x} ${y})" class="ammq"/><text class="amn mq" x="${x}" y="${y+fs*.34}" font-size="${(fs*.92).toFixed(1)}">${n}</text>`;
    else mk=`${k==='city'?`<circle cx="${x}" cy="${y}" r="${r+9}" class="amring thin"/>`:''}<circle cx="${x}" cy="${y}" r="${r}" class="amc"/><text class="amn" x="${x}" y="${y+fs*.36}" font-size="${fs}">${n}</text>`;
    pH+=`<g class="amp${s?' sel':''}" data-am="${i}">${s?`<circle cx="${x}" cy="${y}" r="${r+22}" class="amhalo"/>`:''}${mk}<circle cx="${x}" cy="${y}" r="${r+24}" fill="transparent"/></g>`;
    const lb=p[4+en]; lH+=`<text class="amlb ${k}${s?' sel':''}" x="${lb[0]}" y="${lb[1]}" text-anchor="${({s:'start',e:'end',m:'middle'})[lb[2]]}" font-size="${lb[3]}">${esc(p[2+en])}</text>`; });
  const tt=amTitle(id);
  h+=pH+lH+`<rect x="${W/2-290}" y="16" width="580" height="66" class="amtt"/><text x="${W/2}" y="62" class="amttx" text-anchor="middle" font-size="40">${esc(tt)}</text>`
   +`<g transform="translate(72 ${H-80})"><circle r="40" class="amcp"/><path d="M0 -34 L9 0 L0 34 L-9 0Z" fill="#2b1a0e"/><path d="M0 -34 L9 0 L-9 0Z" fill="#9b2a1a"/><text y="-50" text-anchor="middle" class="amlb" font-size="34">${en?'N':'U'}</text></g>`
   +(cam?`<text id="amcam" font-size="76" text-anchor="middle" transform="translate(${cam[0].toFixed(1)} ${(cam[1]-40).toFixed(1)})">🐪</text>`:'');
  svg.innerHTML=h;
}
function amBindLayers(redraw, onList){ $$('[data-aml]').forEach(b=>b.onclick=()=>{ const l=b.dataset.aml; AM_LAY[l]=AM_LAY[l]?0:1; b.classList.toggle('on',!!AM_LAY[l]); onList&&onList(); redraw(); }); }
function amThumb(id){ return `<div class="pkth amth"><img src="${fotoSrc(PETA_LAY[id].img)}" alt="" loading="lazy"><span>${esc(amTitle(id))}</span></div>`; }

function pkCard(id,i){
  const M=PETA[id], q=M.pins[i]; if(!q) return '';
  const km=PK_KM(M.o,[q.lo,q.la]); const zs=(q.zs||[]).map(zById).filter(Boolean);
  const dist = km<0.3 ? '' : `<span class="chip">📏 ${amDist(M.o,[q.lo,q.la],esc(T(M.oName)))} <small class="muted">(${T(L('garis lurus','straight line'))})</small></span>`;
  const moved = PETA_LAY[id].pins[i][6] ? `<div class="small muted" style="margin-top:6px">ℹ️ ${T(L('Di peta, nombor ini dianjak sedikit supaya tidak bertindih dengan tempat lain.','On the map this number is shifted slightly so it does not overlap other places.'))}</div>` : '';
  return `<div class="row" style="gap:8px;flex-wrap:wrap"><span class="chip on">${i+1}</span><b>${esc(T(q.n))}</b>${q.k==='miqat'?`<span class="chip">🔷 ${T(L('Miqat / Tanah Halal','Miqat / outside Haram'))}</span>`:''}</div>
   ${q.d?`<div class="small" style="margin-top:6px">${esc(T(q.d))}</div>`:zs[0]?`<div class="small" style="margin-top:6px">${esc(T(zs[0].lead))}</div>`:''}
   <div style="margin-top:8px">${dist}</div>${moved}
   ${(zs.length||q.go)?`<div class="pkz">${q.go?`<button class="btn sm" data-go="${q.go}">${q.go.includes('peta/')?'🗺️':'›'} ${T(L('Buka','Open'))} ${esc(T(q.go.includes('peta/')?PETA[q.go.split('/').pop()].t:q.n))}</button>`:''}${zs.map(z=>`<div class="srz" data-go="ziarah/p/${z.id}"><div class="srzp">${photo(z.f,z.e,'fill','')}</div><b>${esc(T(z.t))}</b></div>`).join('')}</div>`:''}`;
}

function petaView(id){
  const M=PETA[id]; if(!M) return petaHome(); const R=ZREG.find(x=>x.id==='hijrah');
  const key='_pk_'+id; const sel=Math.min(S[key]??0, M.pins.length-1);
  after(()=>{ let cur=sel;
    const dim=()=>$$('.pkli').forEach((x,j)=>x.classList.toggle('dim',!AM_LAY[amLayer(id,j)]));
    const setSel=i=>{ cur=i; S[key]=i; amDraw(id,i); $$('.pkli').forEach((x,j)=>x.classList.toggle('on',i===j)); const c=$('#pkcard'); if(c) c.innerHTML=pkCard(id,i); bindAmPins(); };
    const bindAmPins=()=>$$('#amov .amp').forEach(g=>g.onclick=()=>setSel(+g.dataset.am));
    $$('.pkli').forEach((x,i)=>x.onclick=()=>{ setSel(i); $('#amap').scrollIntoView({behavior:'smooth',block:'nearest'}); });
    amBindLayers(()=>setSel(cur),dim); dim(); setSel(sel); });
  const others=PETA_ORDER.filter(x=>x!==id);
  return `${zBar(R)}<div class="h1" style="margin:4px 0 8px">${M.e} ${esc(T(M.t))}</div>
   <div class="hwrap2"><div class="hjcol">${amMap(id)}
     <div class="card" id="pkcard" style="border-color:var(--acc);margin-top:10px"></div>
     <div class="small muted" style="text-align:center;margin-top:6px">${T(L('Peta ikut arah sebenar, bukan skala tepat. Jarak sebenar ada dalam kad. Tekan nombor pada peta atau senarai.','The map follows real directions but is not to scale; real distances are in the card. Tap a number on the map or in the list.'))}</div></div>
   <div><div class="tipbox">${esc(T(M.d))}</div>
    <div class="tl stag pklist">${M.pins.map((q,i)=>`<div class="pkli tli ${q.k}"><span class="tln">${i+1}</span><div><b>${esc(T(q.n))}</b>${q.k==='miqat'?` <span class="small muted">🔷 ${T(L('miqat','miqat'))}</span>`:''}</div></div>`).join('')}</div></div></div>
   <div class="h2">🗺️ ${T(L('Peta lain','Other maps'))}</div><div class="pkgrid">${others.map(petaCard).join('')}${petaHijrahCard()}</div>`;
}
function petaCard(id){ const M=PETA[id]; return `<div class="pkcd" data-go="ziarah/peta/${id}">${amThumb(id)}<div class="at"><b>${M.e} ${esc(T(M.t))}</b><small>${M.pins.length} ${T(L('tempat','places'))}</small></div></div>`; }
function petaHijrahCard(){ return `<div class="pkcd" data-go="ziarah/hijrah">${amThumb('hijrah')}<div class="at"><b>🐪 ${T(L('Jalan Hijrah 622M','The Hijrah route, 622 CE'))}</b><small>${T(L('8 hentian · ±450 km','8 stops · ~450 km'))}</small></div></div>`; }
function petaTeaser(){ return `<div class="pkgrid">${PETA_ORDER.map(petaCard).join('')}${petaHijrahCard()}</div>`; }
function petaHome(){ const R=ZREG.find(x=>x.id==='hijrah'); return `${zBar(R)}<div class="h1" style="margin:4px 0 8px">🗺️ ${T(L('Peta & Hijrah','Maps & Hijrah'))}</div><div class="pkgrid">${PETA_ORDER.map(petaCard).join('')}${petaHijrahCard()}</div>`; }

/* Hijrah: peta atlas baharu + unta (menggantikan hijrahView2 lama) */
hijrahView2 = function(){
  const Q=PETA_LAY.hijrah, N=HIJRAH.steps.length; const sel=Math.min(S._hj??0,N-1);
  after(()=>{ let cur=sel, anim=null, cam=[...Q.pins[sel]];
    const draw=()=>{ amDraw('hijrah',cur,cam); $$('#amov .amp').forEach(g=>g.onclick=()=>{ stop(); setSel(+g.dataset.am); }); };
    const card=i=>{ const s=HIJRAH.steps[i]; const c=$('#hjcard'); if(!c) return;
      const chips = i ? `<div style="margin-top:8px;display:flex;gap:6px;flex-wrap:wrap"><span class="chip">📏 ${amDist(HJ_LL[0],HJ_LL[i],'Makkah')}</span><span class="chip">↔ ±${amKm(PK_KM(HJ_LL[i-1],HJ_LL[i]))} km ${T(L('dari hentian','from stop'))} ${i}</span></div>` : '';
      const mv = Q.pins[i][6] ? `<div class="small muted" style="margin-top:6px">ℹ️ ${T(L('Di peta, nombor ini dianjak sedikit supaya tidak bertindih.','On the map this number is shifted slightly to avoid overlap.'))}</div>` : '';
      c.innerHTML=`<div class="row"><span class="chip on">${i+1}</span><b>${s.e} ${esc(T(s.t))}</b></div><div class="small" style="margin-top:6px">${esc(T(s.d))}</div>${chips}${mv}`; };
    const setSel=(i,moveCam=true)=>{ cur=i; S._hj=i; if(moveCam) cam=[...Q.pins[i]]; $$('.hstep').forEach((x,j)=>x.classList.toggle('on',i===j)); card(i); draw(); };
    const playTxt=()=>'▶ '+T(L('Perjalanan penuh','Full journey'));
    const stop=()=>{ if(anim){ cancelAnimationFrame(anim); anim=null; const b=$('#hjPlay'); if(b) b.textContent=playTxt(); } };
    $$('.hstep').forEach((x,i)=>x.onclick=()=>{ stop(); setSel(i); $('#amap').scrollIntoView({behavior:'smooth',block:'nearest'}); });
    $('#hjPrev').onclick=()=>{ stop(); setSel(Math.max(0,cur-1)); };
    $('#hjNext').onclick=()=>{ stop(); setSel(Math.min(N-1,cur+1)); };
    amBindLayers(draw);
    $('#hjPlay').onclick=()=>{ if(anim){ stop(); return; }
      const pts=Q.route, seg=[0]; for(let i=1;i<pts.length;i++) seg.push(seg[i-1]+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1])); const len=seg[seg.length-1];
      const at=l=>{ let i=1; while(i<seg.length-1&&seg[i]<l) i++; const t=(l-seg[i-1])/((seg[i]-seg[i-1])||1); return [pts[i-1][0]+(pts[i][0]-pts[i-1][0])*t, pts[i-1][1]+(pts[i][1]-pts[i-1][1])*t]; };
      const stopL=Q.pins.map(p=>{ let best=0,bd=1e18; for(let l=0;l<=len;l+=2){ const q=at(l), d=(q[0]-p[0])**2+(q[1]-p[1])**2; if(d<bd){bd=d;best=l;} } return best; });
      const dur=15000, t0=performance.now(); $('#hjPlay').textContent='⏸ '+T(L('Berhenti','Stop')); setSel(0);
      const step=t=>{ if(!$('#amov')){ anim=null; return; } const k=Math.min(1,(t-t0)/dur), l=k*len; cam=at(l); let c=0; stopL.forEach((s,i)=>{ if(l>=s-2) c=i; });
        if(c!==cur) setSel(c,false); const e=$('#amcam'); if(e) e.setAttribute('transform',`translate(${cam[0].toFixed(1)} ${(cam[1]-40).toFixed(1)})`);
        if(k<1) anim=requestAnimationFrame(step); else { anim=null; $('#hjPlay').textContent=playTxt(); } };
      anim=requestAnimationFrame(step); };
    setSel(sel);
  });
  const R=ZREG.find(x=>x.id==='hijrah');
  return `${zBar(R)}<div class="h1" style="margin:4px 0 8px">🐪 ${T(L('Hijrah Rasulullah ﷺ','The Hijrah of the Prophet ﷺ'))}</div>
   <div class="hwrap2"><div class="hjcol">${amMap('hijrah')}
     <div class="segx hjbtn"><button id="hjPrev">◀ ${T(L('Sebelum','Prev'))}</button><button class="on" id="hjPlay">▶ ${T(L('Perjalanan penuh','Full journey'))}</button><button id="hjNext">${T(L('Seterus','Next'))} ▶</button></div>
     <div class="card" id="hjcard" style="border-color:var(--acc)"></div>
     <div class="small muted" style="text-align:center;margin-top:6px">${T(L('Peta ikut arah sebenar, bukan skala tepat; laluan tepat ialah anggaran ahli sirah.','The map follows real directions but is not to scale; the exact route is the sirah historians\' estimate.'))}</div></div>
   <div><div class="tipbox">${esc(T(HIJRAH.intro))}</div>
   <div class="tl stag">${HIJRAH.steps.map((s,i)=>`<div class="hstep tli"><span class="tln">${i+1}</span><div><b>${s.e} ${esc(T(s.t))}</b><div class="small">${esc(T(s.d))}</div></div></div>`).join('')}</div></div></div>
   <div class="h2">🌱 ${T(L('Pengajaran','Lessons'))}</div><div class="card list">${HIJRAH.lesson.map(x=>`<div class="li"><span class="ic">✨</span><div>${esc(T(x))}</div></div>`).join('')}</div>
   <div class="h2">📍 ${T(L('Tempat berkaitan','Related places'))}</div>
   <div class="zrow">${['thur','quba','jumuah','abu-ayub','iziq'].map(zById).filter(Boolean).map(zCard).join('')}</div>
   <div class="h2">🗺️ ${T(L('Peta lain','Other maps'))}</div><div class="pkgrid">${PETA_ORDER.map(petaCard).join('')}</div>`;
};

/* sambung laluan: #ziarah/peta, #ziarah/peta/<id> */
const _ziarahV3 = VIEWS.ziarah;
VIEWS.ziarah = r => r.a==='peta' ? (r.b?petaView(r.b):petaHome()) : _ziarahV3(r);
/* butang peta pada kad pengenalan kota */
const _zPlace2b = zPlace2;
zPlace2 = id => { let h=_zPlace2b(id); const z=zById(id); if(z && z.go) h=h.replace('<div class="zmas">', `<div class="card pkcta" data-go="${z.go}"><span>🗺️</span><div><b>${T(L('Lihat di peta','See on the map'))}</b><div class="small muted">${esc(T(PETA[z.go.split('/').pop()]?.t||''))}</div></div><span class="chev">›</span></div><div class="zmas">`); return h; };
