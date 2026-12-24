/* ============ SAYA DI SINI: hantar lokasi semasa melalui WhatsApp / SMS (tanpa pelayan) ============
   Suis Ciri app: "loc" (tiada = ON). Bukan penjejakan langsung: satu mesej sekali tekan, dihantar oleh pengguna sendiri.
   Laluan: #loc (pemilik telefon, S.me) · #loc/kid (Mod Anak: nama anak, paparan besar) · #keluarga (nama & nombor). */
let LOC = { st:'idle', pos:null, err:0, at:0 };

/* jarak (m) antara dua [lon,lat] */
function locDist(a, b){ const R=6371000, r=x=>x*Math.PI/180, dLa=r(b[1]-a[1]), dLo=r(b[0]-a[0]);
  const h=Math.sin(dLa/2)**2 + Math.cos(r(a[1]))*Math.cos(r(b[1]))*Math.sin(dLo/2)**2; return 2*R*Math.asin(Math.min(1,Math.sqrt(h))); }
const locFmtM = m => m<1000 ? `±${m<100?Math.max(10,Math.round(m/10)*10):Math.round(m/50)*50} m` : `±${(m/1000).toFixed(1)} km`;
/* tempat terdekat dari pustaka (tempat ziarah + hotel rombongan), dalam 2 km */
function locNearest(ll){ let best=null;
  const cand = ZIARAH.map(z=>({t:cleanT(z), ll:typeof placeLL==='function'?placeLL(z.id):z.ll}))
    .concat((TRIP.hotels||[]).map(h=>({t:typeof h.name==='string'?h.name:T(h.name), ll:h.ll})));
  cand.forEach(c=>{ if(!c.ll || !c.t) return; const d=locDist(ll, c.ll); if(d<=2000 && (!best || d<best.d)) best={t:c.t, d}; });
  return best; }
/* siapa yang menghantar: pemilik telefon, atau anak dalam Mod Anak */
function locWho(kid){ let i=S.me; if(kid){ const k=S.family.findIndex(f=>f.kid); if(k>=0) i=k; } return i; }
const locMaps = ll => `https://maps.google.com/?q=${ll[1].toFixed(5)},${ll[0].toFixed(5)}`;
function locMsg(kid){ const p=LOC.pos; if(!p) return ''; const who=locWho(kid), nm=famName(who)||T(L('Saya','Me'));
  const ll=[p.lon,p.lat], k=parts(new Date(LOC.at), TZNAME.KSA), near=locNearest(ll), mt=S.meet[S.meet.length-1];
  const lines=[
    kid ? T(L(`📍 *${nm} di sini* (Mod Anak)`,`📍 *${nm} is here* (Kids mode)`)) : T(L(`📍 *Saya di sini* — ${nm}`,`📍 *I'm here* — ${nm}`)),
    `🕔 ${hm12(k.h,k.mi)}, ${T(L('waktu Saudi','Saudi time'))} (${fmtDs(k.iso)})`,
    `🗺 ${locMaps(ll)}`,
    T(L(`Ketepatan GPS ${locFmtM(p.acc)}`,`GPS accuracy ${locFmtM(p.acc)}`))];
  if(near) lines.push(T(L(`📌 Dekat: ${near.t} (${locFmtM(near.d)})`,`📌 Near: ${near.t} (${locFmtM(near.d)})`)));
  if(mt) lines.push(T(L(`🤝 Titik berkumpul kami: ${mt.n}`,`🤝 Our meeting point: ${mt.n}`)) + (mt.ll?` https://maps.google.com/?q=${mt.ll}`:''));
  lines.push(`— ${APP_NAME}`); return lines.join('\n'); }
/* nombor: buang selain digit/+; 0xx (Malaysia) → +60xx */
function locNum(t){ let n=String(t||'').replace(/[^\d+]/g,''); if(!n) return ''; if(n.startsWith('00')) n='+'+n.slice(2); else if(/^05\d{8}$/.test(n)) n='+966'+n.slice(1); else if(n.startsWith('0')) n='+60'+n.slice(1); else if(!n.startsWith('+')) n='+'+n; return n; }
const locWa = (num, msg) => `https://wa.me/${num?num.replace(/\D/g,''):''}?text=${encodeURIComponent(msg)}`;
const locSms = (num, msg) => `sms:${num||''}${/iPhone|iPad|iPod|Macintosh/.test(navigator.userAgent)?'&':'?'}body=${encodeURIComponent(msg)}`;

function locGet(){
  if(!navigator.geolocation){ LOC={st:'err', err:9, pos:null, at:0}; render(); return; }
  LOC=Object.assign({}, LOC, {st:'wait'}); render();
  navigator.geolocation.getCurrentPosition(p=>{ LOC={st:'ok', err:0, at:now().getTime(), pos:{lat:p.coords.latitude, lon:p.coords.longitude, acc:Math.round(p.coords.accuracy||0)}}; vib(15); if(route().v==='loc') render(); },
    e=>{ LOC={st:'err', err:e.code||2, pos:LOC.pos, at:LOC.at}; if(route().v==='loc') render(); },
    {enableHighAccuracy:true, timeout:20000, maximumAge:15000});
}
function locErrHtml(){ const c=LOC.err;
  if(c===1) return `<b>${T(L('Kebenaran lokasi ditolak','Location permission denied'))}</b><div class="small">${T(L('iPhone: Settings › Privacy & Security › Location Services › Safari Websites › While Using App. Android: Chrome › ikon di sebelah alamat › Permissions › Location › Allow. Kemudian tekan Cuba semula.','iPhone: Settings › Privacy & Security › Location Services › Safari Websites › While Using App. Android: Chrome › icon next to the address › Permissions › Location › Allow. Then tap Try again.'))}</div>`;
  if(c===9) return `<b>${T(L('Telefon ini tidak menyokong lokasi dalam app','This phone does not support location in the app'))}</b><div class="small">${T(L('Guna WhatsApp › Lampiran › Lokasi.','Use WhatsApp › Attach › Location.'))}</div>`;
  return `<b>${T(L('GPS belum dapat lokasi','GPS has no fix yet'))}</b><div class="small">${T(L('Pergi ke kawasan terbuka atau dekat pintu masjid, kemudian cuba semula. Dalam bangunan, ketepatan boleh jadi lemah.','Move to an open area or near a mosque door, then try again. Indoors accuracy can be poor.'))}</div>`; }

VIEWS.loc = (r) => {
  if(!F('loc')) return VIEWS.meet ? VIEWS.meet() : VIEWS.home({});
  const kid = r.a==='kid', who=locWho(kid), msg=locMsg(kid);
  if(LOC.st==='idle') after(()=>locGet());
  const others = S.family.map((f,i)=>({f,i})).filter(x=>x.i!==who);
  const withNum = others.filter(x=>locNum(x.f.tel)), noNum = others.filter(x=>!locNum(x.f.tel));
  const age = LOC.at ? Math.round((now().getTime()-LOC.at)/60000) : 0;
  return `<div class="${kid?'locwrap kidloc':'locwrap'}">${hdr(kid?T(L('Saya terpisah','I got separated')):T(L('Saya di sini','I\'m here')), kid?T(L('Jangan takut. Berdiri di tempat yang selamat, kemudian tekan butang hijau.','Don\'t be scared. Stand somewhere safe, then press the green button.')):T(L('Hantar lokasi semasa kepada keluarga. Bukan penjejakan langsung: satu mesej setiap kali tekan.','Send your current location to family. Not live tracking: one message each time.')))}
   <div class="card locpos">${LOC.st==='wait'?`<div class="locspin">${ic('target',28)}</div><b>${T(L('Mencari lokasi…','Finding location…'))}</b><div class="small muted">${T(L('Sehingga 20 saat. GPS berfungsi tanpa internet.','Up to 20 seconds. GPS works without internet.'))}</div>`
     : LOC.st==='err' && !LOC.pos ? `<div class="locerr">${locErrHtml()}</div>`
     : LOC.pos ? `<div class="row"><span class="ti">${ic('pin',22)}</span><div style="flex:1"><b>${T(L('Lokasi didapati','Location found'))}</b><div class="small muted">${T(L(`Ketepatan ${locFmtM(LOC.pos.acc)}`,`Accuracy ${locFmtM(LOC.pos.acc)}`))}${age?T(L(` · ${age} min lalu`,` · ${age} min ago`)):''}</div></div><a class="mini" href="${locMaps([LOC.pos.lon,LOC.pos.lat])}" target="_blank" rel="noopener">${ic('pin',16)}</a></div>${LOC.st==='err'?`<div class="locerr small">${locErrHtml()}</div>`:''}<pre class="locmsg">${esc(msg)}</pre>` : ''}
    <button class="btn ghost sm block" id="locAgain" style="margin-top:8px" ${LOC.st==='wait'?'disabled':''}>${ic('target',16)} ${LOC.pos||LOC.st==='err'?T(L('Cuba semula / kemas kini lokasi','Try again / refresh location')):T(L('Dapatkan lokasi','Get location'))}</button></div>
   ${LOC.pos?`${sec(T(L('Hantar kepada','Send to')))}
   <div class="locsend">${withNum.map(x=>`<div class="locrow"><b>${esc(famNameRel(x.i))}</b><a class="btn sm" data-locsend="wa|${x.i}" href="${locWa(locNum(x.f.tel), msg)}" target="_blank" rel="noopener">${ic('chat',16)} WhatsApp</a><a class="btn ghost sm" data-locsend="sms|${x.i}" href="${locSms(locNum(x.f.tel), msg)}">${ic('phone',15)} SMS</a></div>`).join('')}
    <a class="btn block ${withNum.length?'ghost':''}" data-locsend="wa|" href="${locWa('', msg)}" target="_blank" rel="noopener">${ic('chat',17)} ${T(L('WhatsApp — pilih orang / grup','WhatsApp — choose person / group'))}</a>
    <div class="row locmore"><a class="btn ghost sm" data-locsend="sms|" href="${locSms('', msg)}">${ic('phone',15)} ${T(L('SMS — pilih nombor','SMS — choose number'))}</a><button class="btn ghost sm" id="locCopy">${ic('copy',15)} ${T(L('Salin mesej','Copy message'))}</button></div>
    <div class="small muted">${T(L('Tiada data internet? Guna SMS (caj perayauan mungkin dikenakan). WhatsApp akan menghantar bila ada internet.','No mobile data? Use SMS (roaming charges may apply). WhatsApp sends once you are online.'))}</div></div>`:''}
   ${noNum.length?`<div class="card row locnum" data-go="keluarga"><span class="ti">${ic('users',20)}</span><div style="flex:1"><b>${T(L('Tambah nombor keluarga','Add family numbers'))}</b><div class="small muted">${noNum.map(x=>esc(famName(x.i))).join(', ')} ${T(L('belum ada nombor. Tukar juga nama Ayah/Ibu/Anak kepada nama sendiri.','have no number yet. You can also rename Dad/Mum/Child.'))}</div></div>${ic('chev',18)}</div>`
     :`<button class="btn ghost sm block" data-go="keluarga" style="margin-top:10px">${ic('users',15)} ${T(L('Ubah nama & nombor keluarga','Edit family names & numbers'))}</button>`}
   ${kid?`${sec(T(L('Lepas hantar','After sending')))}<div class="card"><ol class="story"><li>${T(L('Tunggu di situ. Jangan merayau mencari.','Wait there. Don\'t wander off searching.'))}</li><li>${T(L('Jika tiada telefon atau tiada jawapan: cari petugas beruniform, tunjuk Kad "Saya sesat".','No phone or no answer: find uniformed staff, show the "I\'m lost" card.'))}</li></ol><button class="btn block" data-go="lost">${ic('alert',17)} ${T(L('Buka Kad "Saya sesat"','Open the "I\'m lost" card'))}</button></div>`
     :`<button class="btn ghost sm block" data-go="meet" style="margin-top:10px">${ic('target',15)} ${T(L('Titik berkumpul & pelan jika terpisah','Meeting points & if separated'))}</button>`}
  </div>${footer()}`;
};

/* kad di Hari Ini: dari sehari sebelum berlepas hingga hari terakhir */
function locHomeCard(){ if(!F('loc')) return ''; const st=tripDayNow(); const iso=parts(now(),TZNAME.KSA).iso;
  if(st.post || (st.pre && iso<addDaysISO(TRIP.start,-1))) return '';
  return `<div class="card row lochome" data-go="loc"><span class="ti">${ic('pin',22)}</span><div style="flex:1"><b>${T(L('Saya di sini','I\'m here'))}</b><div class="small muted">${T(L('Terpisah? Hantar lokasi kepada keluarga melalui WhatsApp/SMS','Separated? Send your location to family by WhatsApp/SMS'))}</div></div>${ic('chev',18)}</div>`; }
function addDaysISO(iso, n){ const d=new Date(iso+'T00:00:00Z'); d.setUTCDate(d.getUTCDate()+n); return d.toISOString().slice(0,10); }
/* ajakan tukar nama Ayah/Ibu/Anak (semua nama masih kosong) */
function famPromptCard(){ if(S.seen.famNm || S.family.some(f=>f.n)) return '';
  return `<div class="card row famprompt"><span class="ti">${ic('users',20)}</span><div style="flex:1" data-go="keluarga"><b>${T(L('Guna nama sendiri?','Use real names?'))}</b><div class="small muted">${T(L('Tukar "Ayah", "Ibu", "Anak" kepada nama keluarga anda, dan simpan nombor telefon.','Replace "Dad", "Mum", "Child" with your family\'s names, and save phone numbers.'))}</div></div><button class="mini" id="famNmX" aria-label="${T(L('Tutup','Close'))}">${ic('x',14)}</button></div>`; }

/* Mod Anak: butang besar di atas */
(function(){ const _k=VIEWS.kids; VIEWS.kids=r=>{ const h=_k(r); if(r.a==='pasport'||!F('loc')) return h;
  return `<button class="btn block kidlocbtn" data-go="loc/kid">${ic('pin',22)} ${T(L('Saya terpisah — tekan sini','I got separated — tap here'))}</button>`+h; }; })();
/* Titik berkumpul: butang di atas */
(function(){ const _m=VIEWS.meet; if(!_m) return; VIEWS.meet=r=>{ const h=_m(r); if(!F('loc')) return h; const i=h.indexOf('<div class="h2">'); if(i<0) return h;
  return h.slice(0,i)+`<button class="btn block" data-go="loc" style="margin:4px 0 6px">${ic('pin',18)} ${T(L('Saya di sini — hantar lokasi','I\'m here — send location'))}</button>`+h.slice(i); }; })();

document.addEventListener('click', e=>{
  if(e.target.closest('#locAgain')){ locGet(); return; }
  if(e.target.closest('#locCopy')){ const m=locMsg(route().a==='kid'); (navigator.clipboard?navigator.clipboard.writeText(m):Promise.reject()).then(()=>toast(T(L('Mesej disalin','Message copied'))),()=>toast(T(L('Tidak dapat salin','Could not copy')))); return; }
  if(e.target.closest('#famNmX')){ e.stopPropagation(); S.seen.famNm=1; save(); render(); return; }
});
