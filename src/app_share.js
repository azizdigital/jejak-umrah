/* ============ KONGSI: kad imej hari ini (kanvas) & kod QR app ============ */
const logoSrc = () => agencyLogo() || EMB.logo || 'icons/icon-512.png';
function loadImg(src){ return new Promise(r=>{ const i=new Image(); i.onload=()=>r(i); i.onerror=()=>r(null); i.src=src; }); }

/* ---------- KAD KONGSI (1080×1350) ---------- */
const CC = {bg:'#F4ECDD', card:'#FBF6EC', green:'#1F4D3A', green2:'#2C6B50', gold:'#A8803A', goldl:'#D9B45B', tx:'#2A2118', tx2:'#5C4E3D', line:'#D6C3A0', on:'#F4ECDD'};
function cvSpaced(g, s, x, y, sp){ let w=0; for(const c of s) w+=g.measureText(c).width+sp; w-=sp; let cx=x-w/2; for(const c of s){ g.fillText(c, cx, y); cx+=g.measureText(c).width+sp; } }
function cvWrap(g, s, maxW, maxL){ const w=String(s).split(/\s+/); const out=['']; for(const x of w){ const t=(out[out.length-1]+' '+x).trim(); if(g.measureText(t).width>maxW && out[out.length-1]){ if(out.length>=maxL){ out[out.length-1]+='…'; break; } out.push(x); } else out[out.length-1]=t; } return out; }
function cvStar(g, x, y, r, col){ g.save(); g.fillStyle=col; g.beginPath(); for(let i=0;i<16;i++){ const rr=i%2?r*.55:r, a=i*Math.PI/8-Math.PI/2; g.lineTo(x+Math.cos(a)*rr, y+Math.sin(a)*rr); } g.closePath(); g.fill(); g.restore(); }
function cvOrnLine(g, y, W){ g.strokeStyle=CC.gold; g.lineWidth=2; g.beginPath(); g.moveTo(200,y); g.lineTo(W/2-34,y); g.moveTo(W/2+34,y); g.lineTo(W-200,y); g.stroke(); cvStar(g,W/2,y,18,CC.gold); }
/* mod: {k:'day', n} | {k:'pre'} | {k:'post'} */
async function renderShareCard(m){
  const W=1080, H=1350, c=document.createElement('canvas'); c.width=W; c.height=H; const g=c.getContext('2d');
  try{ await Promise.all(['700 60px Fraunces','500 40px Fraunces','italic 500 40px Fraunces','400 30px "Source Sans 3"','600 30px "Source Sans 3"','600 28px "IBM Plex Mono"','500 28px "IBM Plex Mono"','400 40px Amiri'].map(f=>document.fonts.load(f))); }catch(e){}
  const logo=await loadImg(logoSrc());
  // kertas
  g.fillStyle=CC.bg; g.fillRect(0,0,W,H);
  const rg=g.createRadialGradient(W/2,H*.42,200,W/2,H/2,900); rg.addColorStop(0,'rgba(255,252,244,.55)'); rg.addColorStop(1,'rgba(168,128,58,.20)'); g.fillStyle=rg; g.fillRect(0,0,W,H);
  let sd=hashS(JSON.stringify(m)); const rnd=()=>((sd=(sd*1103515245+12345)>>>0)/4294967296);
  for(let i=0;i<1400;i++){ g.fillStyle=`rgba(90,70,40,${(rnd()*.05).toFixed(3)})`; g.fillRect(rnd()*W, rnd()*H, 1.6, 1.6); }
  // bingkai
  g.strokeStyle=CC.gold; g.lineWidth=5; g.strokeRect(40,40,W-80,H-80); g.lineWidth=1.6; g.strokeRect(56,56,W-112,H-112);
  [[40,40],[W-40,40],[40,H-40],[W-40,H-40]].forEach(([x,y])=>cvStar(g,x,y,20,CC.gold));
  g.textAlign='center'; g.textBaseline='alphabetic';
  // logo + jenama
  if(logo){ g.save(); g.beginPath(); g.roundRect ? g.roundRect(W/2-46,74,92,92,22) : g.rect(W/2-46,74,92,92); g.clip(); g.drawImage(logo,W/2-46,74,92,92); g.restore(); } else cvStar(g,W/2,120,44,CC.gold);
  g.fillStyle=CC.gold; g.font='600 24px "IBM Plex Mono"'; cvSpaced(g,(AGENCY.short&&AGENCY.short!==APP_NAME?`${APP_NAME} · ${AGENCY.short}`:APP_NAME).toUpperCase(),W/2,202,AGENCY.short&&AGENCY.short.length>12?3:6);
  // gerbang hijau
  const ax=280, aw=520, ar=aw/2, atop=232, abot=566;
  g.save(); g.beginPath(); g.moveTo(ax,abot); g.lineTo(ax,atop+ar); g.arc(W/2,atop+ar,ar,Math.PI,0); g.lineTo(ax+aw,abot); g.closePath();
  const gg=g.createLinearGradient(0,atop,0,abot); gg.addColorStop(0,CC.green2); gg.addColorStop(1,CC.green); g.fillStyle=gg; g.fill();
  g.strokeStyle=CC.goldl; g.lineWidth=4; g.stroke(); g.restore();
  g.save(); g.beginPath(); g.moveTo(ax+14,abot-14); g.lineTo(ax+14,atop+ar); g.arc(W/2,atop+ar,ar-14,Math.PI,0); g.lineTo(ax+aw-14,abot-14); g.closePath(); g.strokeStyle='rgba(217,180,91,.55)'; g.lineWidth=1.5; g.stroke(); g.restore();
  const st=tripDayNow(); const d=m.k==='day'?DAYS.find(x=>x.n===m.n):null;
  const cityK = d ? dayCity(d) : m.k==='pre' ? 'makkah' : 'madinah';
  g.fillStyle=CC.goldl; g.font='400 42px Amiri'; g.fillText(m.k==='pre'?'إلى الحرمين الشريفين':m.k==='post'?'الحمد لله':CITY_AR[cityK]||'', W/2, 330);
  g.font='600 26px "IBM Plex Mono"'; cvSpaced(g, m.k==='pre'?T(L('LAGI','TO GO')):m.k==='post'?T(L('SELESAI','COMPLETE')):T(L('HARI','DAY')), W/2, 378, 8);
  g.fillStyle=CC.on; g.font='700 156px Fraunces';
  const big = m.k==='pre' ? String(Math.max(0,Math.ceil((departAt()-now())/864e5))) : m.k==='post' ? String(DAYS.length) : String(d.n).padStart(2,'0'); g.fillText(big, W/2, 506);
  g.fillStyle=CC.goldl; g.font='600 26px "IBM Plex Mono"'; cvSpaced(g, m.k==='pre'?T(L('HARI','DAYS')):m.k==='post'?(TRIP.nights?T(L(`HARI · ${TRIP.nights} MALAM`,`DAYS · ${TRIP.nights} NIGHTS`)):T(L('HARI','DAYS'))):T(L(`DARIPADA ${DAYS.length}`,`OF ${DAYS.length}`)), W/2, 544, 6);
  // tarikh
  g.fillStyle=CC.gold; g.font='500 28px "IBM Plex Mono"';
  const dline = m.k==='day' ? `${wday(d.date)}, ${fmtD(d.date,false)}` : `${fmtD(TRIP.start,false)} – ${fmtD(TRIP.end,false)}`; cvSpaced(g, dline.toUpperCase(), W/2, 616, 2);
  // tajuk
  g.fillStyle=CC.green; g.font='700 52px Fraunces';
  const title = m.k==='day' ? T(d.t) : m.k==='pre' ? T(L('Menuju Tanah Suci','Bound for the Holy Land')) : T(L('Umrah selesai, Alhamdulillah','Umrah complete, Alhamdulillah'));
  const tl=cvWrap(g,title,860,2); tl.forEach((x,i)=>g.fillText(x,W/2,684+i*60)); let y=684+(tl.length-1)*60;
  g.fillStyle=CC.tx2; g.font='400 32px "Source Sans 3"';
  const f0=TRIP.flights[0]; const J=jBuild(); const cityList=J.nodes.filter(k=>['jed','mak','taif','mad','badr'].includes(k)).map(k=>T(J.t[k]));
  const sub = m.k==='day' ? T(d.route) : m.k==='pre' ? (f0?`${f0.no} · ${f0.from} → ${f0.to} · ${fmtT(departAt(),TZNAME[f0.depTz])}`:T(TRIP.title)) : (cityList.join(' · ')||T(TRIP.title));
  g.fillText(sub, W/2, y+48); y+=88;
  cvOrnLine(g, y, W); y+=52;
  // isi
  if(m.k==='day'){ const ids=[...new Set(d.acts.flatMap(a=>a.places||[]))].filter(id=>zById(id)); const done=ids.filter(id=>S.stamp[id]);
    if(ids.length){ g.fillStyle=CC.gold; g.font='600 24px "IBM Plex Mono"'; cvSpaced(g, `${T(L('TEMPAT DICOP','PLACES STAMPED'))} · ${done.length}/${ids.length}`, W/2, y, 4); y+=46;
      const show=[...done, ...ids.filter(id=>!S.stamp[id])].slice(0,6); g.textAlign='left'; g.font='600 29px "Source Sans 3"';
      show.forEach((id,i)=>{ const cx = i%2 ? 580 : 150, cy = y+Math.floor(i/2)*48; const on=!!S.stamp[id];
        g.beginPath(); g.arc(cx+14,cy-10,14,0,7); if(on){ g.fillStyle=CC.green; g.fill(); g.strokeStyle=CC.on; g.lineWidth=3; g.beginPath(); g.moveTo(cx+7,cy-10); g.lineTo(cx+12,cy-4); g.lineTo(cx+22,cy-16); g.stroke(); } else { g.strokeStyle=CC.line; g.lineWidth=2.5; g.stroke(); }
        g.fillStyle=on?CC.tx:CC.tx2; let nm=T(zById(id).t).replace(/\s*\(.*\)$/,''); while(g.measureText(nm).width>330 && nm.length>4) nm=nm.slice(0,-2); if(nm!==T(zById(id).t).replace(/\s*\(.*\)$/,'')) nm=nm.trim()+'…'; g.fillText(nm, cx+40, cy); });
      g.textAlign='center'; y+=Math.ceil(show.length/2)*48+18; if(ids.length>6){ g.fillStyle=CC.tx2; g.font='400 26px "Source Sans 3"'; g.fillText(`+${ids.length-6} ${T(L('lagi','more'))}`,W/2,y-8); y+=26; } }
  } else { const s=tripSummary(); const items = m.k==='pre' ? [[String(DAYS.length),T(L('hari','days'))],[String(tripPlaceIds().length),T(L('tempat ziarah','places'))],[String(Math.max(1,cityList.length)),T(L('kota','cities'))]]
      : [[`${s.st}/${s.tot}`,T(L('tempat dicop','stamped'))],['± '+fmtN(s.km),'km'],[fmtN(s.zk),T(L('zikir','dhikr'))]];
    items.forEach(([v,l],i)=>{ const cx=W/2+(i-1)*290; g.fillStyle=CC.green; g.font='700 58px Fraunces'; g.fillText(v,cx,y+40); g.fillStyle=CC.tx2; g.font='400 28px "Source Sans 3"'; g.fillText(l,cx,y+82); }); y+=128; }
  // pengajaran
  const p=lessonPick(d||focusDay());
  if(p){ g.fillStyle=CC.tx; g.font='italic 500 36px Fraunces'; const ql=cvWrap(g,`“${T(p.x)}”`,840,3); const room=Math.floor((1132-y)/48); const q2=ql.slice(0,Math.min(3,room)); if(q2.length && q2.length<ql.length) q2[q2.length-1]=q2[q2.length-1].replace(/[\s,.;:]*$/,'')+'…”';
    if(q2.length){ q2.forEach((x,i)=>g.fillText(x,W/2,y+12+i*48)); y+=12+q2.length*48; g.fillStyle=CC.gold; g.font='500 24px "IBM Plex Mono"'; cvSpaced(g,('— '+T(p.z.t).replace(/\s*\(.*\)$/,'')).toUpperCase(),W/2,y+4,2); } }
  // jalur laluan
  const pr=jProgress(); const STOPS=jStops(); const stops=STOPS.map(x=>x.k); const sx=180, ex=W-180, ly=1186; const den=Math.max(1,stops.length-1);
  g.strokeStyle=CC.line; g.lineWidth=4; g.setLineDash([10,9]); g.beginPath(); g.moveTo(sx,ly); g.lineTo(ex,ly); g.stroke(); g.setLineDash([]);
  const tot=pr.reduce((a,b)=>a+b,0)/pr.length; if(tot>0){ g.strokeStyle=CC.gold; g.lineWidth=6; g.beginPath(); g.moveTo(sx,ly); g.lineTo(sx+(ex-sx)*tot,ly); g.stroke(); }
  stops.forEach((k,i)=>{ const x=sx+(ex-sx)*i/den; const on=i/den<=tot+1e-6; g.beginPath(); g.arc(x,ly,9,0,7); g.fillStyle=on?CC.green:CC.card; g.fill(); g.strokeStyle=on?CC.green:CC.line; g.lineWidth=3; g.stroke(); });
  g.fillStyle=CC.tx2; g.font=`500 ${stops.length>11?15:19}px "IBM Plex Mono"`; STOPS.forEach((t,i)=>{ if(stops.length>14 && i%2 && i!==stops.length-1) return; g.fillText(t.c, sx+(ex-sx)*i/den, ly+34); });
  g.fillStyle=CC.gold; g.font='500 21px "IBM Plex Mono"'; g.fillText(APP_URL.replace('https://','').replace(/\/$/,''), W/2, H-80);
  return c; }

const SHR = {opts:[], i:0, blob:null, url:null};
function shareOpts(){ const st=tripDayNow(); if(st.pre) return [{k:'pre'}]; if(st.post) return [{k:'post'}, ...DAYS.map(d=>({k:'day',n:d.n}))]; return DAYS.filter(d=>d.n<=st.n).map(d=>({k:'day',n:d.n})).reverse(); }
const shareLbl = m => m.k==='pre'?T(L('Kiraan detik','Countdown')):m.k==='post'?T(L('Rumusan','Summary')):`${T(L('Hari','Day'))} ${m.n}`;
async function shareSheet(i){ if(!F('card')) return; SHR.opts=shareOpts(); SHR.i=Math.max(0,Math.min(SHR.opts.length-1,i||0)); const m=SHR.opts[SHR.i];
  openSheet(`<div class="sheet-h"><div class="h2" style="margin:0">${ic('share',18)}<span>${T(L('Kongsi kad','Share card'))}</span></div></div>
   ${SHR.opts.length>1?`<div class="row shr-step"><button class="mini" data-shr="1" ${SHR.i>=SHR.opts.length-1?'disabled':''} aria-label="${T(L('Sebelum','Previous'))}">${ic('back',16)}</button><div class="spacer"></div><b class="mono">${esc(shareLbl(m))}</b><div class="spacer"></div><button class="mini" data-shr="-1" ${SHR.i<=0?'disabled':''} aria-label="${T(L('Seterusnya','Next'))}">${ic('chev',16)}</button></div>`:''}
   <div class="shr-prev" id="shrPrev"><div class="shr-wait small muted">${ORN} ${T(L('Menyediakan imej…','Preparing image…'))}</div></div>
   <div class="grid2" style="margin-top:12px"><button class="btn ghost sm" id="shrSave">${ic('dl',16)} ${T(L('Simpan imej','Save image'))}</button><button class="btn sm" id="shrGo">${ic('share',16)} ${T(L('Kongsi','Share'))}</button></div>
   <div class="small muted" style="margin-top:6px">${T(L('Kad dijana dalam telefon — tiada data dihantar ke mana-mana.','The card is made on your phone — nothing is uploaded.'))}</div>`, {center:1});
  const c=await renderShareCard(m); if(!$('#shrPrev')) return;
  SHR.blob = await new Promise(r=>c.toBlob(r,'image/png')); if(SHR.url) URL.revokeObjectURL(SHR.url); SHR.url=URL.createObjectURL(SHR.blob);
  $('#shrPrev').innerHTML=`<img src="${SHR.url}" alt="${esc(T(L('Kad kongsi','Share card')))}">`;
  const fname=`${APP_SLUG}-${m.k==='day'?'hari-'+m.n:m.k}.png`; const file=new File([SHR.blob], fname, {type:'image/png'});
  const can = !!(navigator.canShare && navigator.canShare({files:[file]}));
  $('#shrGo').onclick=async()=>{ if(can){ try{ await navigator.share({files:[file], title:APP_NAME, text:`${shareLbl(m)} · ${APP_NAME}`}); }catch(e){} } else { window.open(SHR.url,'_blank','noopener'); toast(T(L('Tekan lama imej untuk simpan atau kongsi','Long-press the image to save or share'))); } };
  $('#shrSave').onclick=()=>{ const a=document.createElement('a'); a.href=SHR.url; a.download=fname; document.body.appendChild(a); a.click(); a.remove(); toast(T(L('Imej disimpan','Image saved'))); }; }
document.addEventListener('click', e=>{ const b=e.target.closest('[data-shr]'); if(!b) return; e.preventDefault(); shareSheet(SHR.i+(+b.dataset.shr)); });

/* ---------- KOD QR "Kongsi app" ---------- */
function qrSVG(text){ const q=qrcode(0,'H'); q.addData(text); q.make(); const n=q.getModuleCount(), m=4, N=n+m*2; let d='';
  const lg=Math.round(n*.22)|1, l0=(n-lg)/2; // ruang logo di tengah
  for(let r=0;r<n;r++) for(let c=0;c<n;c++){ if(r>=l0-1&&r<l0+lg+1&&c>=l0-1&&c<l0+lg+1) continue; if(q.isDark(r,c)) d+=`M${c+m} ${r+m}h1v1h-1z`; }
  return `<svg class="qr" viewBox="0 0 ${N} ${N}" role="img" aria-label="QR ${esc(text)}" shape-rendering="crispEdges"><rect width="${N}" height="${N}" fill="#FBF6EC"/><path d="${d}" fill="${AG_COL.dark}"/>
   <rect x="${l0+m-.6}" y="${l0+m-.6}" width="${lg+1.2}" height="${lg+1.2}" rx="1.6" fill="#FBF6EC" stroke="#A8803A" stroke-width=".35"/><image href="${logoSrc()}" x="${l0+m}" y="${l0+m}" width="${lg}" height="${lg}" preserveAspectRatio="xMidYMid meet"/></svg>`; }
VIEWS.kongsi = () => !F('qr') ? VIEWS.more({}) : `${hdr(T(L('Kongsi app','Share the app')), T(L(`Biar jemaah lain imbas kod ini dengan kamera telefon untuk buka ${APP_NAME}.`,`Let other pilgrims scan this with their phone camera to open ${APP_NAME}.`)))}
  <div class="qrcard"><div class="lbl">${ORN} ${APP_NAME.toUpperCase()} ${ORN}</div>${qrSVG(APP_URL)}<div class="mono small qr-url">${APP_URL.replace('https://','')}</div></div>
  <div class="grid2" style="margin-top:12px"><button class="btn ghost sm" id="qrCopy">${ic('copy',16)} ${T(L('Salin pautan','Copy link'))}</button><button class="btn sm" id="qrShare">${ic('share',16)} ${T(L('Kongsi pautan','Share link'))}</button></div>
  ${sec(T(L('Cara pasang','How to install')))}
  <div class="card small"><ol class="story"><li>${T(L('Imbas kod QR dan buka pautan.','Scan the QR code and open the link.'))}</li><li>${T(L('iPhone (Safari): butang Kongsi → "Tambah ke Skrin Utama".','iPhone (Safari): Share button → "Add to Home Screen".'))}</li><li>${T(L('Android (Chrome): menu ⋮ → "Pasang app" / "Tambah ke skrin utama".','Android (Chrome): ⋮ menu → "Install app" / "Add to Home screen".'))}</li><li>${T(L('Buka sekali semasa ada internet supaya foto disimpan untuk guna tanpa talian.','Open it once while online so photos are saved for offline use.'))}</li></ol></div>
  <div class="small muted" style="margin-top:8px">${T(L(`Jadual hanya boleh dibuka dengan kod rombongan daripada ${esc(AGENCY.name||'agensi')} — kongsi kod hanya dengan ahli rombongan anda. Data setiap orang kekal dalam telefon masing-masing.`,`The schedule opens only with the group code from ${esc(AGENCY.name||'the agency')} — share the code only with members of your group. Everyone's data stays on their own phone.`))}</div>
  ${footer()}`;
TITLES.kongsi='more';
document.addEventListener('click', async e=>{
  if(e.target.closest('#qrCopy')){ try{ await navigator.clipboard.writeText(APP_URL); toast(T(L('Pautan disalin','Link copied'))); }catch(x){ prompt(T(L('Salin pautan ini:','Copy this link:')), APP_URL); } return; }
  if(e.target.closest('#qrShare')){ if(navigator.share){ try{ await navigator.share({title:APP_NAME, text:T(L('Teman perjalanan umrah — boleh guna tanpa internet','Umrah trip companion — works offline')), url:APP_URL}); }catch(x){} } else { try{ await navigator.clipboard.writeText(APP_URL); toast(T(L('Pautan disalin','Link copied'))); }catch(x){} } return; }
});
