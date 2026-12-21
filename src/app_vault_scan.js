/* ============ IMBAS DOKUMEN: auto OCR → isi semua data ============
   Ambil gambar / pilih banyak gambar → app baca setiap gambar → kenal jenis dokumen, milik siapa, tarikh luput,
   butiran penuh (nama, no. IC, alamat, tarikh & tempat lahir, ibu bapa…), potong tepi kad & gambar wajah →
   senarai semakan → Simpan. Profil keluarga diisi jika kosong; jika bercanggah, ditanya dahulu.
   (iPhone tidak benarkan app web baca cip MyKad / pasport — semua dari gambar.) */

const SCAN = { groups:[], hint:null, busy:false, done:0, total:0 };
const FLD = { name:L('Nama penuh','Full name'), ic:L('No. kad pengenalan','IC no.'), pp:L('No. pasport','Passport no.'), no:L('No. dokumen / daftar','Document / reg. no.'),
  dob:L('Tarikh lahir','Date of birth'), pob:L('Tempat lahir','Place of birth'), sex:L('Jantina','Sex'), nat:L('Warganegara','Nationality'), rel:L('Agama','Religion'),
  addr:L('Alamat','Address'), issue:L('Tarikh dikeluarkan','Date of issue'), exp:L('Tarikh luput','Expiry date'), father:L('Nama bapa','Father'), mother:L('Nama ibu','Mother'),
  husband:L('Suami','Husband'), wife:L('Isteri','Wife'), date:L('Tarikh','Date'), ref:L('No. tempahan','Booking ref.'), flight:L('Penerbangan','Flights'), policy:L('No. polisi','Policy no.') };
const FLD_DATE = ['dob','issue','exp','date'];
const fldLabel = k => k.startsWith('x:') ? k.slice(2) : T(FLD[k]||L(k,k));
const fldShow = f => FLD_DATE.includes(f.k) && /^\d{4}-\d{2}-\d{2}$/.test(f.v) ? fmtD(f.v,false) : f.v;

/* ---------- pembantu teks ---------- */
const MONS={JAN:1,FEB:2,MAC:3,MAR:3,APR:4,AVR:4,MEI:5,MAY:5,JUN:6,JUL:7,OGO:8,OGOS:8,AUG:8,SEP:9,SEPT:9,OKT:10,OCT:10,NOV:11,DIS:12,DEC:12};
const pad2 = n => String(n).padStart(2,'0');
function scDate(s){ s=String(s||'').toUpperCase(); let m;
  if((m=s.match(/\b(\d{4})-(\d{2})-(\d{2})\b/))) return `${m[1]}-${m[2]}-${m[3]}`;
  if((m=s.match(/\b(\d{1,2})\s*[\/.\-]\s*(\d{1,2})\s*[\/.\-]\s*(\d{4})\b/)) && +m[2]<=12 && +m[1]<=31) return `${m[3]}-${pad2(m[2])}-${pad2(m[1])}`;
  if((m=s.match(/\b(\d{1,2})\s*([A-Z]{3,5})\.?(?:\s*\/\s*[A-Z]{3,5}\.?)?\s*(\d{4})\b/)) && MONS[m[2]]) return `${m[3]}-${pad2(MONS[m[2]])}-${pad2(m[1])}`;
  return ''; }
function scDates(t){ const out=[]; String(t||'').split('\n').forEach(l=>{ let rest=l; for(let k=0;k<4;k++){ const d=scDate(rest); if(!d) break; out.push(d); const i=rest.toUpperCase().search(/\d{4}/); rest=rest.slice(i+4); } }); return out; }
const IC_RE = /\b(\d{2})(\d{2})(\d{2})\s?-?\s?(\d{2})\s?-?\s?(\d{4})\b/;
function scFixDigits(t){ return String(t||'').replace(/(\d)[Oo](?=\d)/g,'$10').replace(/(\d)[Il](?=\d)/g,'$11'); }
function scIcs(t){ const out=[]; const re=new RegExp(IC_RE.source,'g'); let m; const s=scFixDigits(t).replace(/(\d)[|!](?=\d)/g,'$1').replace(/(-\d{3})\/(\d)\b/g,'$1$2'); while((m=re.exec(s))){ if(+m[2]>=1 && +m[2]<=12 && +m[3]>=1 && +m[3]<=31) out.push(`${m[1]}${m[2]}${m[3]}-${m[4]}-${m[5]}`); } return [...new Set(out)]; }
function icDob(ic){ const y=+ic.slice(0,2), cy=now().getFullYear()%100; return `${y>cy?1900+y:2000+y}-${ic.slice(2,4)}-${ic.slice(4,6)}`; }
const IC_STATE = [[['01','21','22','23','24'],'Johor'],[['02','25','26','27'],'Kedah'],[['03','28','29'],'Kelantan'],[['04','30'],'Melaka'],[['05','31','59'],'Negeri Sembilan'],[['06','32','33'],'Pahang'],[['07','34','35'],'Pulau Pinang'],[['08','36','37','38','39'],'Perak'],[['09','40'],'Perlis'],[['10','41','42','43','44'],'Selangor'],[['11','45','46'],'Terengganu'],[['12','47','48','49'],'Sabah'],[['13','50','51','52','53'],'Sarawak'],[['14','54','55','56','57'],'W.P. Kuala Lumpur'],[['15','58'],'W.P. Labuan'],[['16'],'W.P. Putrajaya']];
const icState = ic => { const c=ic.slice(7,9); const s=IC_STATE.find(x=>x[0].includes(c)); return s ? s[1] : T(L('Luar negara','Abroad')); };
const icSex = ic => (+ic.slice(-1))%2 ? 'L' : 'P';
const tcase = s => String(s||'').toLowerCase().replace(/(^|[\s\/'@(-])([a-z])/g,(m,a,b)=>a+b.toUpperCase()).replace(/\b(Bin|Binti|Bt|A\/L|A\/P)\b/g,x=>x.toLowerCase());
const sexTxt = s => s==='L'||s==='M' ? T(L('Lelaki','Male')) : s==='P'||s==='F' ? T(L('Perempuan','Female')) : '';
const SC_NOT_NAME = /\b(WARGANEGARA|ISLAM|KRISTIAN|BUDDHA|HINDU|LELAKI|PEREMPUAN|MALAYSIA|KAD|PENGENALAN|IDENTITY|CARD|MYKAD|MYKID|KERAJAAN|JABATAN|PENDAFTARAN|NEGARA)\b/;
/* nilai selepas label (baris sama, atau baris seterusnya) */
/* perkataan label (nilai yang mengandungi ini bukan nilai sebenar — cth. 'Tinggi/Height' di sebelah 'Nama') */
const SC_LABELS = /\b(TINGGI|HEIGHT|JANTINA|SEX|WARGANEGARA|KEWARGANEGARAAN|NATIONALITY|TARIKH|DATE|TEMPAT|PLACE|PASPORT|PASSPORT|JENIS|TYPE|KOD|CODE|NEGARA|COUNTRY|PENGENALAN|IDENTITY|PIHAK|AUTHORITY|PEJABAT|OFFICE|TAMAT|EXPIRY|DIKELUARKAN|ISSUE|NAMA|NAME|SURNAME|GIVEN|TANDATANGAN|SIGNATURE|KELAHIRAN|BIRTH|NO)\b/;
const scAlphaLead = v => { const out=[]; for(const t of String(v||'').toUpperCase().split(/\s+/)){ if(!t) continue; if(/\d/.test(t) || SC_LABELS.test(t)) break; const c=t.replace(/[^A-Z@'\/.\-]/g,''); if(c) out.push(c); } return out.join(' '); };
const scNameOk = v => { const a=scAlphaLead(v); return a.split(' ').filter(x=>x.length>=2).length>=2 ? a : ''; };
function scLab(lines, re, opt={}){
  for(let i=0;i<lines.length;i++){ const L0=lines[i], U=L0.toUpperCase(), m=U.match(re); if(!m) continue;
    let v=L0.slice(m.index+m[0].length).replace(/^[\s:;.\/\-|]+/,'').replace(/^(NAME|NAMA|DATE OF BIRTH|PLACE OF BIRTH|SEX|FATHER|MOTHER|NO\.?)\s*[:.]?\s*/i,'').replace(/^[\s:;.\/\-|]+/,'').trim();
    const cands=[v, lines[i+1]||'', lines[i+2]||''].map(x=>x.trim()).filter(Boolean);
    if(opt.date){ for(const c of cands.slice(0,2)){ const d=scDate(c); if(d) return d; } continue; }
    if(opt.ok){ for(const c of cands){ const r=opt.ok(c); if(r) return r; } continue; }
    if(v.length>=2) return v; if(lines[i+1]) return lines[i+1].trim(); }
  return ''; }

/* ---------- kenal jenis ---------- */
function scType(U, f){
  if(f && f.dt==='P') return 'passport'; if(f && f.dt==='V') return 'visa';
  if(/PENGANGKATAN|ADOPTION|ANAK ANGKAT/.test(U)) return 'adopt';
  if(/SIJIL KELAHIRAN|SURAT BERANAK|BIRTH CERTIFICATE|PERAKUAN KELAHIRAN|DAFTAR KELAHIRAN/.test(U)) return 'birth';
  if(/NIKAH|PERKAHWINAN|MARRIAGE/.test(U)) return 'marriage';
  if(/PASPORT|PASSPORT/.test(U)) return 'passport';
  if(/\bVISA\b|NUSUK|E-?VISA/.test(U)) return 'visa';
  if(/MENINGOCOCC|MENINGITIS|VAKSIN|VACCIN|ACYW|IMMUNI[SZ]ATION/.test(U)) return 'vaccine';
  if(/INSURANS|INSURANCE|TAKAFUL|POLISI|POLICY/.test(U)) return 'insure';
  if(/BOARDING|E-?TICKET|ITINERARY|BOOKING REF|\bPNR\b|FLIGHT|PENERBANGAN/.test(U)) return 'ticket';
  if(/KAD PENGENALAN|MYKAD|MYKID|IDENTITY CARD|WARGANEGARA|KETUA PENGARAH PENDAFTARAN|PENDAFTARAN NEGARA/.test(U) || scIcs(U).length) return 'ic';
  return 'other'; }

/* ---------- keluarkan butiran ---------- */
function scExtract(rd){ const text=scFixDigits(rd.text||''), U=text.toUpperCase(), lines=text.split('\n').map(x=>x.trim()).filter(Boolean), f=rd.f||null;
  const type=scType(U, f), F={}; let side='', kid=/MYKID/.test(U);
  const ics=scIcs(text), dates=scDates(text);
  if(type==='ic'){
    const ic=ics[0]||''; if(ic) F.ic=ic;
    const back=/KETUA PENGARAH|PENDAFTARAN NEGARA|JABATAN PENDAFTARAN/.test(U) && !/WARGANEGARA/.test(U);
    side = back ? 'back' : 'front';
    if(!back){ const iL=lines.findIndex(l=>scIcs(l).length); let j=iL+1, nm=[];
      while(iL>=0 && j<lines.length && nm.length<3){ const l=lines[j].toUpperCase().replace(/[^A-Z@'\/.\- ]/g,'').trim();
        if(/\d/.test(lines[j]) || !l || SC_NOT_NAME.test(l) || /^(NO|LOT|JALAN|JLN|KG|KAMPUNG|TAMAN|TMN|LORONG|BLOK|BLOCK)\b/.test(l)) break; if(l.length>=3) nm.push(l); j++; }
      if(nm.length) F.name=nm.join(' ').replace(/\s+/g,' ');
      const ad=[]; while(j<lines.length && ad.length<5){ const u=lines[j].toUpperCase(); if(/^(WARGANEGARA|ISLAM|KRISTIAN|BUDDHA|HINDU|LELAKI|PEREMPUAN)\b/.test(u)) break; if(u.replace(/[^A-Z0-9]/g,'').length>=3) ad.push(tcase(lines[j])); j++; }
      if(ad.length) F.addr=ad.join(', ');
      const sx=U.match(/\b(LELAKI|PEREMPUAN)\b/); F.sex = sx ? (sx[1]==='LELAKI'?'L':'P') : (ic?icSex(ic):'');
      const rl=U.match(/^\s*(ISLAM|KRISTIAN|BUDDHA|HINDU)\s*$/m); if(rl) F.rel=tcase(rl[1]);
      if(/WARGANEGARA/.test(U)) F.nat=T(L('Warganegara','Citizen')); }
    if(ic){ F.dob=icDob(ic); F.pob=icState(ic); if(!F.sex) F.sex=icSex(ic); } }
  else if(type==='passport' || type==='visa'){
    if(f){ if(f.nama) F.name=f.nama; if(f.pp) F[type==='visa'?'no':'pp']=f.pp; if(f.dob) F.dob=f.dob; if(f.sex) F.sex=f.sex==='M'?'L':'P'; if(f.exp) F.exp=f.exp; if(f.ic) F.ic=f.ic; if(f.nat) F.nat=f.nat; }
    if(!F.ic && ics[0]) F.ic=ics[0];
    if(type==='passport' && !F.pp){ const m=U.match(/\b[A-Z]\d{8}\b/); if(m) F.pp=m[0]; }
    if((!F.name || F.name.split(' ').length<2) && F.ic){ const all=[...(VT.idx?VT.idx.docs:[]), ...SCAN.groups]; const d=all.find(x=>(x.data||x.fields||[]).some(q=>q.k==='ic' && q.v===F.ic) && (x.data||x.fields||[]).some(q=>q.k==='name')); if(d) F.name=(d.data||d.fields).find(q=>q.k==='name').v; }
    const iss=scLab(lines, /TARIKH DIKELUARKAN|DATE OF ISSUE|ISSUED ON|DIKELUARKAN/, {date:true}); if(iss) F.issue=iss;
    const pb=scLab(lines, /TEMPAT LAHIR|PLACE OF BIRTH/, {ok:v=>scAlphaLead(v)}); if(pb && pb.length<40) F.pob=tcase(pb);
    if(!F.exp){ const ex=scLab(lines, /TARIKH TAMAT|DATE OF EXPIRY|EXPIRY|VALID UNTIL|SAH SEHINGGA/, {date:true}); if(ex) F.exp=ex; else if(type==='visa' && dates.length) F.exp=[...dates].sort().pop(); }
    if(!F.name){ const n=scLab(lines, /\bNAMA\b|\bNAME\b|SURNAME/, {ok:scNameOk}); if(n) F.name=n; }
    if(F.name && F.name.split(' ').length<2){ const n=scLab(lines, /\bNAMA\b|\bNAME\b/, {ok:scNameOk}); if(n) F.name=n; }
    if(!F.name || F.name.split(' ').length<2){ const c=lines.map(l=>scNameOk(l)).filter(Boolean).filter(n=>!/^(MALAYSIA|KERAJAAN|GOVERNMENT|REPUBLIC)\b/.test(n));
      const n=c.find(x=>/\b(BIN|BINTI|BT|BTE|A\/L|A\/P)\b/.test(x)) || (F.ic ? '' : ''); if(n) F.name=n; }
    if(type==='visa' && !F.no){ const v=scLab(lines, /VISA (NO|NUMBER)|NO\.? VISA/); if(v) F.no=v.split(/\s+/)[0]; } }
  else {
    const nm = type==='marriage' ? '' : scLab(lines, type==='adopt' ? /NAMA (ANAK|KANAK-KANAK)|NAME OF CHILD|\bNAMA\b|\bNAME\b/ : /\bNAMA\b(?!.*\b(BAPA|IBU|SUAMI|ISTERI)\b)|\bNAME\b(?!.*\b(FATHER|MOTHER)\b)/, {ok:scNameOk});
    if(nm) F.name=nm;
    if(type==='ticket' && !F.name){ const t=lines.find(l=>/^(MR|MRS|MS|MSTR|MISS|ENCIK|PUAN)\b/i.test(l)); if(t) F.name=t.replace(/^(MR|MRS|MS|MSTR|MISS|ENCIK|PUAN)\.?\s*/i,'').toUpperCase(); }
    const dob=scLab(lines, /TARIKH (LAHIR|KELAHIRAN)|DATE OF BIRTH/, {date:true}); if(dob) F.dob=dob;
    if(type==='birth' || type==='adopt'){ if(!F.dob && dates.length) F.dob=dates[0];
      const own=ics.find(x=>F.dob && icDob(x)===F.dob); if(own) F.ic=own; else if(type==='birth' && ics.length===1) F.ic=ics[0];
      const pb=scLab(lines, /TEMPAT (LAHIR|KELAHIRAN)|PLACE OF BIRTH/); if(pb) F.pob=tcase(pb);
      const fa=scLab(lines, /\bBAPA\b|FATHER|BAPA ANGKAT/, {ok:scNameOk}); if(fa) F.father=fa;
      const mo=scLab(lines, /\bIBU\b|MOTHER|IBU ANGKAT/, {ok:scNameOk}); if(mo) F.mother=mo;
      if(type==='adopt'){ const d=scLab(lines, /TARIKH (PERINTAH|PENGANGKATAN|DAFTAR|PENDAFTARAN)/, {date:true}); if(d) F.date=d; } }
    if(type==='marriage'){ const h=scLab(lines, /\bSUAMI\b|HUSBAND|PENGANTIN LELAKI/, {ok:scNameOk}), w=scLab(lines, /\bISTERI\b|\bWIFE\b|PENGANTIN PEREMPUAN/, {ok:scNameOk});
      if(h) F.husband=h; if(w) F.wife=w;
      F.date=scLab(lines, /TARIKH (NIKAH|AKAD|PERKAHWINAN)|DATE OF MARRIAGE/, {date:true}) || dates[0] || ''; }
    const sx=U.match(/\b(LELAKI|PEREMPUAN)\b/); if(sx && type!=='marriage') F.sex=sx[1]==='LELAKI'?'L':'P';
    const no=scLab(lines, /NO\.?\s*(DAFTAR|SIJIL|PENDAFTARAN|PERAKUAN|PERINTAH|RUJUKAN)|REGISTRATION NO|CERTIFICATE NO|SERIAL NO/); if(no){ const t=no.match(/[A-Z0-9][A-Z0-9\/\-]{3,}/i); if(t) F.no=t[0].toUpperCase(); }
    if(type==='insure'){ const p=scLab(lines, /POLI(CY|SI)\s*(NO|NUMBER|NOMBOR)?|NO\.?\s*POLISI/); if(p){ const t=p.match(/[A-Z0-9][A-Z0-9\/\-]{4,}/i); if(t) F.policy=t[0].toUpperCase(); } if(dates.length) F.exp=[...dates].sort().pop(); }
    if(type==='vaccine'){ const d=scLab(lines, /TARIKH|DATE/, {date:true}); if(d) F.date=d; const v=scLab(lines, /VALID|SAH SEHINGGA|TAMAT|EXPIR/, {date:true}); if(v) F.exp=v; if(!F.pp){ const pp=U.match(/\b[A-Z]\d{8}\b/); if(pp) F.pp=pp[0]; } }
    if(type==='ticket'){ const r=scLab(lines, /BOOKING|\bPNR\b|RUJUKAN|RESERVATION|CONFIRMATION|KOD TEMPAHAN/); if(r){ const t=r.toUpperCase().match(/\b[A-Z0-9]{6}\b/); if(t) F.ref=t[0]; }
      const fl=[...new Set((U.match(/\b(SV|MH|OD|AK|D7|XY|EK|QR|TK|GF|WY|EY|MS|J9|F3|ER)\s?\d{2,4}\b/g)||[]).map(x=>x.replace(/\s/g,' ')))]; if(fl.length) F.flight=fl.join(', '); if(dates.length) F.date=dates[0]; } }
  if(!F.dob && F.ic && type!=='marriage') F.dob=icDob(F.ic);
  if(F.dob && !F.sex && F.ic) F.sex=icSex(F.ic);
  if(F.sex) F.sex=sexTxt(F.sex);
  const order=Object.keys(FLD); const fields=order.filter(k=>F[k]).map(k=>({k, v:F[k]}));
  return {type, side, kid, name:F.name||'', ic:F.ic||'', dob:F.dob||'', sex:F.sex||'', exp:F.exp||'', fields}; }

/* ---------- padan pemilik ---------- */
function scAge(dob){ if(!dob) return null; const ref=new Date((TRIP&&TRIP.start||'2026-12-27')+'T00:00:00'), b=new Date(dob+'T00:00:00'); let a=ref.getFullYear()-b.getFullYear(); if(ref<new Date(ref.getFullYear(), b.getMonth(), b.getDate())) a--; return a; }
function scNameTokens(n){ return String(n||'').toUpperCase().split(/[\s\/@]+/).filter(t=>t.length>=3 && !/^(BIN|BINTI|MOHD|MUHAMMAD|SITI|NUR|NOR)$/.test(t)); }
function scOwner(ext, taken){ if(ext.type==='marriage') return {who:VT_SHARED, how:'type'};
  const all=[...(VT.idx?VT.idx.docs:[]), ...SCAN.groups.filter(g=>g.who!=null)];
  if(ext.ic){ const d=all.find(x=>(x.data||x.fields||[]).some(f=>f.k==='ic' && f.v===ext.ic) && x.who!==VT_SHARED); if(d) return {who:String(d.who), how:'ic'}; }
  const U=String(ext.name||'').toUpperCase();
  if(U){ for(let i=0;i<S.family.length;i++){ const tk=scNameTokens(S.family[i].n); if(tk.length && tk.every(t=>U.includes(t))) return {who:String(i), how:'name'}; }
    const d=all.find(x=>(x.data||x.fields||[]).some(f=>f.k==='name' && f.v.toUpperCase()===U) && x.who!==VT_SHARED); if(d) return {who:String(d.who), how:'name'}; }
  if(SCAN.hint!=null && SCAN.hint!==VT_SHARED) return {who:String(SCAN.hint), how:'hint'};
  if(U && ext.type!=='ticket' && ext.type!=='insure'){ const age=scAge(ext.dob), kid = age!=null ? age<18 : ext.kid, sx = /Perempuan|Female/.test(ext.sex) ? 'f' : /Lelaki|Male/.test(ext.sex) ? 'm' : '';
    const free=S.family.map((f,i)=>({f,i})).filter(({f,i})=>!f.n && !(taken||[]).includes(String(i)) && (kid==null || !!f.kid===!!kid) && (!sx || kid || f.g===sx));
    if(free.length) return {who:String(free[0].i), how:'slot'}; }
  if(SCAN.hint!=null) return {who:String(SCAN.hint), how:'hint'};
  return {who:null, how:'none'}; }

/* ---------- potong tepi kad & gambar wajah ---------- */
async function scImg(bytes){ const u=URL.createObjectURL(new Blob([bytes],{type:'image/jpeg'})); try{ return await new Promise((r,j)=>{ const i=new Image(); i.onload=()=>r(i); i.onerror=j; i.src=u; }); } finally{ setTimeout(()=>URL.revokeObjectURL(u), 2000); } }
/* cari tepi dokumen di atas latar belakang rata (warna tepi gambar) */
function scBounds(img){ const W=240, s=W/img.naturalWidth, H=Math.round(img.naturalHeight*s); const c=document.createElement('canvas'); c.width=W; c.height=H; const g=c.getContext('2d'); g.drawImage(img,0,0,W,H);
  const px=g.getImageData(0,0,W,H).data, at=(x,y)=>{ const i=(y*W+x)*4; return [px[i],px[i+1],px[i+2]]; };
  const edge=[]; for(let x=0;x<W;x+=4){ edge.push(at(x,1), at(x,H-2)); } for(let y=0;y<H;y+=4){ edge.push(at(1,y), at(W-2,y)); }
  const med=[0,1,2].map(k=>edge.map(e=>e[k]).sort((a,b)=>a-b)[edge.length>>1]); const spread=[0,1,2].map(k=>{ const v=edge.map(e=>e[k]).sort((a,b)=>a-b); return v[Math.floor(v.length*.85)]-v[Math.floor(v.length*.15)]; });
  if(Math.max(...spread)>60) return null;   // latar belakang tidak rata
  const diff=(x,y)=>{ const p=at(x,y); return Math.abs(p[0]-med[0])+Math.abs(p[1]-med[1])+Math.abs(p[2]-med[2])>70; };
  const row=y=>{ let n=0; for(let x=0;x<W;x+=2) if(diff(x,y)) n++; return n/(W/2); }, col=x=>{ let n=0; for(let y=0;y<H;y+=2) if(diff(x,y)) n++; return n/(H/2); };
  let t=0,b=H-1,l=0,r=W-1; while(t<H&&row(t)<.3) t++; while(b>t&&row(b)<.3) b--; while(l<W&&col(l)<.3) l++; while(r>l&&col(r)<.3) r--;
  const area=((b-t)*(r-l))/(W*H), ar=(r-l)/Math.max(1,b-t); if(area<.25 || area>.93 || ar<1.2 || ar>1.9) return null;
  return {x:l/W, y:t/H, w:(r-l)/W, h:(b-t)/H}; }
async function scCropBytes(img, R, maxSide=2200, q=.88){ const sx=R.x*img.naturalWidth, sy=R.y*img.naturalHeight, sw=R.w*img.naturalWidth, sh=R.h*img.naturalHeight, s=Math.min(1, maxSide/Math.max(sw,sh));
  const c=document.createElement('canvas'); c.width=Math.round(sw*s); c.height=Math.round(sh*s); const g=c.getContext('2d'); g.fillStyle='#fff'; g.fillRect(0,0,c.width,c.height); g.drawImage(img, sx,sy,sw,sh, 0,0,c.width,c.height);
  const blob=await new Promise(r=>c.toBlob(r,'image/jpeg',q)); return new Uint8Array(await blob.arrayBuffer()); }
const FACE_R = { ic:{x:.635,y:.2,w:.33,h:.62}, passport:{x:.035,y:.15,w:.29,h:.56} };
async function scFace(pid, type, R){ if(!FACE_R[type]) return null; const img=await scImg(await vtGetBlob(pid)); return vtPutBlob(await scCropBytes(img, R||FACE_R[type], 420, .85)); }

/* alat potong: kotak boleh seret & ubah saiz */
function scCropTool(url, R0, title){ return new Promise(res=>{ let ov=document.createElement('div'); ov.id='vtCrop'; ov.setAttribute('role','dialog');
  ov.innerHTML=`<div class="vtvtop"><button class="vtvbtn" data-cx="0" aria-label="${T(L('Batal','Cancel'))}">${ic('x',22)}</button><div class="vtvt"><b>${esc(title)}</b><span>${T(L('Seret kotak & bucu','Drag the box & corners'))}</span></div><button class="btn sm" data-cx="1">${ic('check',15)} ${T(L('Guna','Use'))}</button></div>
    <div class="cropwrap"><div class="cropstage"><img src="${url}" alt=""><div class="cropbox"><i data-h="nw"></i><i data-h="ne"></i><i data-h="sw"></i><i data-h="se"></i></div></div></div>`;
  document.body.appendChild(ov); document.body.classList.add('vtviewing');
  const st=ov.querySelector('.cropstage'), bx=ov.querySelector('.cropbox'); let R=Object.assign({x:.05,y:.05,w:.9,h:.9}, R0||{});
  const draw=()=>{ bx.style.left=R.x*100+'%'; bx.style.top=R.y*100+'%'; bx.style.width=R.w*100+'%'; bx.style.height=R.h*100+'%'; }; draw();
  let drag=null; const pt=e=>{ const r=st.getBoundingClientRect(); return {x:(e.clientX-r.left)/r.width, y:(e.clientY-r.top)/r.height}; };
  bx.addEventListener('pointerdown', e=>{ e.preventDefault(); bx.setPointerCapture(e.pointerId); drag={h:e.target.dataset.h||'m', p:pt(e), R:Object.assign({},R)}; });
  bx.addEventListener('pointermove', e=>{ if(!drag) return; const p=pt(e), dx=p.x-drag.p.x, dy=p.y-drag.p.y, o=drag.R, m=.06; let {x,y,w,h}=o;
    if(drag.h==='m'){ x=Math.min(1-w,Math.max(0,o.x+dx)); y=Math.min(1-h,Math.max(0,o.y+dy)); }
    else { if(drag.h.includes('w')){ x=Math.min(o.x+o.w-m,Math.max(0,o.x+dx)); w=o.x+o.w-x; } if(drag.h.includes('e')){ w=Math.min(1-o.x,Math.max(m,o.w+dx)); }
      if(drag.h.includes('n')){ y=Math.min(o.y+o.h-m,Math.max(0,o.y+dy)); h=o.y+o.h-y; } if(drag.h.includes('s')){ h=Math.min(1-o.y,Math.max(m,o.h+dy)); } }
    R={x,y,w,h}; draw(); });
  bx.addEventListener('pointerup', ()=>{ drag=null; });
  ov.addEventListener('click', e=>{ const b=e.target.closest('[data-cx]'); if(!b) return; ov.remove(); document.body.classList.remove('vtviewing'); res(b.dataset.cx==='1'?R:null); }); }); }

/* ---------- imbas ---------- */
async function scStart(files, hint){ if(!files.length) return; SCAN.groups=[]; SCAN.hint = hint==null ? null : String(hint); SCAN.busy=true; SCAN.done=0; SCAN.total=files.length; OCR.hold++;
  scProgress(); const items=[];
  try{ for(const file of files){ let it;
      try{ const r=await vtImgBytes(file); let bytes=r.bytes; const img0=await scImg(bytes); const B=scBounds(img0); const cropped=!!B;
        if(B) bytes=await scCropBytes(img0, B);
        const pid=await vtPutBlob(bytes); const rd=await ocrRead(bytes); const ext=scExtract(rd);
        it={pid, rd, ext, cropped}; }
      catch(e){ console.error(e); it={err: navigator.onLine===false ? 'offline' : 'read', file}; }
      items.push(it); SCAN.done++; scProgress(); }
    if(items.some(x=>x.err==='offline' || x.err==='read') && !items.some(x=>x.pid)){ SCAN.busy=false; OCR.hold--; return scFallback(files); }
    scGroup(items.filter(x=>x.pid));
    for(const g of SCAN.groups) if(FACE_R[g.type] && g.front && !g.kidCard) g.face=await scFace(g.front, g.type).catch(()=>null);
  } finally{ SCAN.busy=false; OCR.hold=Math.max(0,OCR.hold-1); ocrStop(); }
  scReview(); }
function scFallback(files){ toast(T(L('Pembaca teks belum dimuat turun (perlukan internet sekali). Isi borang sendiri dahulu.','The text reader is not downloaded yet (needs internet once). Fill the form yourself for now.')));
  vtAddSheet(SCAN.hint==null?'0':SCAN.hint); }
function scProgress(){ openSheet(`<div class="h2" style="margin-top:0">${T(L('Membaca dokumen…','Reading documents…'))}</div>
  <p class="small"><span class="spin"></span> ${OCR.loading?T(L(`Memuat turun pembaca teks (sekali sahaja)… ${Math.round(OCR.prog*100)}%`,`Downloading the text reader (one time only)… ${Math.round(OCR.prog*100)}%`)):T(L(`Gambar ${Math.min(SCAN.done+1,SCAN.total)} daripada ${SCAN.total}`,`Photo ${Math.min(SCAN.done+1,SCAN.total)} of ${SCAN.total}`))}</p>
  <div class="scbar"><i style="width:${Math.round(SCAN.done/SCAN.total*100)}%"></i></div>
  <p class="small muted">${T(L('Semua dibaca dalam telefon ini. Tiada gambar dihantar ke mana-mana.','Everything is read on this phone. No photo is sent anywhere.'))}</p>`); }
function scNewGroup(it){ const g={gid:'g'+Math.random().toString(36).slice(2,8), type:it.ext.type, side:it.ext.side, kidCard:it.ext.kid, fields:it.ext.fields.map(x=>Object.assign({},x)), exp:it.ext.exp,
    pages:[{id:it.pid, mime:'image/jpeg', lbl:''}], front:it.ext.side==='back'?null:it.pid, ocrPages:{[it.pid]:it.rd.text}, f:it.rd.f||null, ext:it.ext, cropped:it.cropped, face:null, who:null, how:''}; return g; }
function scGroup(items){ const gs=[];
  for(const it of items){ const e=it.ext;
    if(e.type==='ic' && e.side==='back'){ const m=gs.find(g=>g.type==='ic' && g.pages.length===1 && (e.ic ? (g.fields.find(f=>f.k==='ic')||{}).v===e.ic : true) && g.side!=='back');
      if(m){ m.pages.push({id:it.pid, mime:'image/jpeg', lbl:''}); m.ocrPages[it.pid]=it.rd.text; continue; } }
    if(e.type==='ic' && e.side==='front'){ const m=gs.find(g=>g.type==='ic' && g.side==='back' && g.pages.length===1 && (!e.ic || !(g.fields.find(f=>f.k==='ic')) || (g.fields.find(f=>f.k==='ic')||{}).v===e.ic));
      if(m){ m.pages.unshift({id:it.pid, mime:'image/jpeg', lbl:''}); m.ocrPages[it.pid]=it.rd.text; m.side='front'; m.front=it.pid; const keep=m.fields.filter(f=>!e.fields.find(x=>x.k===f.k)); m.fields=[...e.fields.map(x=>Object.assign({},x)), ...keep]; m.ext=e; continue; } }
    gs.push(scNewGroup(it)); }
  SCAN.groups=gs; const taken=[];
  for(const g of gs){ const ty=vtType(g.type); if(ty.pages) g.pages.forEach((p,i)=>{ p.lbl = ty.pages[i] ? T(ty.pages[i]) : ''; });
    const o=scOwner(Object.assign({}, g.ext, {name:(g.fields.find(f=>f.k==='name')||{}).v||'', ic:(g.fields.find(f=>f.k==='ic')||{}).v||''}), taken); g.who=o.who; g.how=o.how; if(o.who!=null) taken.push(o.who);
    if(g.type==='other'){ const first=(g.ocrPages[g.pages[0].id]||'').split('\n').map(x=>x.trim()).find(x=>x.length>3); g.label=first?tcase(first).slice(0,40):''; } } }

/* ---------- senarai semakan ---------- */
function scGroupHtml(g, i){ const ty=vtType(g.type), V=(k)=>(g.fields.find(f=>f.k===k)||{}).v||'';
  const keys=[...new Set([...g.fields.map(f=>f.k), ...scWanted(g.type)])];
  return `<div class="scg ${g.who==null?'need':''}" data-gid="${g.gid}">
   <div class="scghead"><div class="scthumbs">${g.pages.map((p,k)=>`<button class="vtthumb sm" data-vtthumb="${p.id}" data-mime="${p.mime}" data-sccrop="${g.gid}|${k}" aria-label="${T(L('Potong tepi','Crop edges'))}"><span class="sccropic">${ic('edit',12)}</span></button>`).join('')}
     ${g.face?`<button class="scface" data-vtthumb="${g.face}" data-mime="image/jpeg" data-scface="${g.gid}" aria-label="${T(L('Laraskan gambar wajah','Adjust face photo'))}"></button>`:''}</div>
     <div class="scgt">${g.type==='passport' && !(g.f && g.f.ok && g.f.ok.no && g.f.ok.exp) ? `<span class="vtst warn">${T(L('Kod pasport (<<<) tidak dapat disahkan — semak nama, nombor & tarikh, atau ambil gambar semula lebih dekat','Passport code (<<<) could not be verified — check the name, number & dates, or retake the photo closer'))}</span>`:''}<b>${esc(V('name') ? tcase(V('name')) : (g.label||T(ty.t)))}</b><span class="small muted">${esc(T(ty.t))}${g.pages.length>1?` · ${g.pages.length} ${T(L('halaman','pages'))}`:''}${g.cropped?` · ${T(L('tepi dipotong auto','edges auto-cropped'))}`:''}</span></div>
     <button class="mini" data-scdel="${g.gid}" aria-label="${T(L('Buang','Remove'))}">${ic('trash',14)}</button></div>
   <label class="small muted">${T(L('Jenis','Type'))}<select class="vtin" data-sgtype="${g.gid}">${VT_TYPES.map(x=>`<option value="${x.k}" ${x.k===g.type?'selected':''}>${esc(T(x.t))}</option>`).join('')}</select></label>
   ${ty.custom?`<input class="vtin" data-sglabel="${g.gid}" placeholder="${T(L('Nama dokumen','Document name'))}" value="${esc(g.label||'')}">`:''}
   <div class="small muted">${T(L('Milik','Belongs to'))}${g.who==null?` · <b class="vterr">${T(L('sila pilih','please choose'))}</b>`:g.how==='slot'?` · ${T(L('profil kosong akan diisi','empty profile will be filled'))}`:''}</div>
   <div class="chips">${vtPeople().map(w=>`<button class="chip ${g.who===w?'on':''}" data-sgwho="${g.gid}|${w}">${esc(vtWhoName(w))}</button>`).join('')}</div>
   ${ty.exp?`<label class="small muted">${T(L('Tarikh luput','Expiry date'))}<input class="vtin" type="date" data-sgexp="${g.gid}" value="${esc(g.exp||'')}"></label>`:''}
   <details ${i===0||SCAN.groups.length<3?'open':''}><summary class="small"><b>${T(L('Butiran','Details'))}</b> (${g.fields.length})</summary>
     <div class="scfields">${keys.filter(k=>k!=='exp').map(k=>`<label class="scf"><span>${esc(fldLabel(k))}</span><input class="vtin" ${FLD_DATE.includes(k)?'type="date"':''} data-sgf="${g.gid}|${k}" value="${esc(V(k))}"></label>`).join('')}</div></details>
   ${i>0?`<button class="mini" data-scmerge="${g.gid}">${ic('up',13)} ${T(L('Gabung dengan dokumen di atas (halaman sama)','Merge with the document above (same document)'))}</button>`:''}
  </div>`; }
function scWanted(type){ return ({ic:['name','ic','dob','sex','addr'], passport:['name','pp','ic','dob','sex','nat','issue'], visa:['name','no'], birth:['name','ic','dob','pob','father','mother','no'], adopt:['name','ic','dob','no','date'], marriage:['husband','wife','date','no'], vaccine:['name','date'], insure:['name','policy'], ticket:['name','ref','flight','date']})[type] || ['name','no']; }
function scReview(){ if(!SCAN.groups.length){ closeSheet(); return toast(T(L('Tiada gambar dapat dibaca','No photo could be read'))); }
  const need=SCAN.groups.filter(g=>g.who==null).length;
  openSheet(`<div class="h2" style="margin-top:0">${T(L('Semak & simpan','Review & save'))}</div>
   <p class="small muted">${T(L(`${SCAN.groups.length} dokumen dijumpai. Semak butiran (OCR boleh tersilap), tekan gambar untuk potong tepi, kemudian Simpan.`,`${SCAN.groups.length} document(s) found. Check the details (OCR can be wrong), tap a photo to crop, then Save.`))}</p>
   <div class="scgs">${SCAN.groups.map(scGroupHtml).join('')}</div>
   <button class="btn block" id="scSave" ${need?'disabled':''}>${ic('check',16)} ${need?T(L(`Pilih pemilik untuk ${need} dokumen`,`Choose the owner for ${need} document(s)`)):T(L(`Simpan ${SCAN.groups.length} dokumen`,`Save ${SCAN.groups.length} document(s)`))}</button>`);
  vtFillThumbs(); }
function scReadInputs(){ document.querySelectorAll('[data-sgf]').forEach(el=>{ const [gid,k]=el.dataset.sgf.split('|'); const g=SCAN.groups.find(x=>x.gid===gid); if(!g) return; const v=el.value.trim(); const f=g.fields.find(x=>x.k===k);
    if(v){ if(f) f.v=v; else g.fields.push({k,v}); } else if(f) g.fields=g.fields.filter(x=>x!==f); });
  document.querySelectorAll('[data-sgexp]').forEach(el=>{ const g=SCAN.groups.find(x=>x.gid===el.dataset.sgexp); if(g) g.exp=el.value; });
  document.querySelectorAll('[data-sglabel]').forEach(el=>{ const g=SCAN.groups.find(x=>x.gid===el.dataset.sglabel); if(g) g.label=el.value.trim(); }); }

/* ---------- simpan + isi profil keluarga ---------- */
function scShort(name){ const w=String(name||'').toUpperCase().replace(/[^A-Z@'\/ .-]/g,'').split(/\s+/).filter(Boolean); const cut=w.findIndex(x=>/^(BIN|BINTI|BT|B\.|A\/L|A\/P|@)$/.test(x)); const g=cut>0?w.slice(0,cut):w;
  if(!g.length) return ''; const pre=/^(SITI|NUR|NOR|NURUL|NOORUL|MUHAMMAD|MUHAMAD|MOHD|MOHAMAD|MOHAMMAD|MUHD|MUHAMMED|AHMAD|WAN|NIK|CHE|TENGKU|TUNKU|SYED|SHARIFAH|ABDUL|ABD|AB|AINUL|NURUL)$/;
  return tcase(pre.test(g[0]) && g[1] ? g[0]+' '+g[1] : g[0]); }
async function scSave(){ scReadInputs(); const conflicts=[];
  for(const g of SCAN.groups){ const ty=vtType(g.type); const V=k=>(g.fields.find(f=>f.k===k)||{}).v||'';
    const exp = ty.exp ? (g.exp || V('exp')) : ''; const fields=g.fields.filter(f=>f.v).map(f=>({k:f.k, v:f.v})); if(exp && !fields.find(f=>f.k==='exp') && ty.exp) fields.push({k:'exp', v:exp});
    const doc={id:'d'+Date.now().toString(36)+Math.random().toString(36).slice(2,6), who:g.who, type:g.type, label:ty.custom?(g.label||T(L('Dokumen','Document'))):'', exp, note:'', at:Date.now(), pages:g.pages, data:fields, face:g.face||null,
      ocr:{pages:Object.assign({}, g.ocrPages), f:g.f?Object.fromEntries(Object.entries(g.f).filter(([k,v])=>v && k!=='ok' && k!=='dt')):null, nums:ocrNums(Object.values(g.ocrPages).join('\n'), g.f)}};
    VT.idx.docs.push(doc);
    // profil keluarga
    if(g.who!=null && g.who!==VT_SHARED && ['ic','passport','birth','adopt','visa'].includes(g.type)){ const i=+g.who, fm=S.family[i]; if(!fm) continue;
      const nm=V('name'), sh=scShort(nm), age=scAge(V('dob')), sx=/Perempuan|Female/.test(V('sex'))?'f':/Lelaki|Male/.test(V('sex'))?'m':'';
      if(!fm.n && sh){ fm.n=sh; if(sx) fm.g=sx; if(age!=null) fm.kid=age<18; }
      else { if(sh && fm.n && !scNameTokens(fm.n).every(t=>nm.toUpperCase().includes(t))) conflicts.push({i, k:'n', app:fm.n, doc:sh, full:nm});
        if(sx && fm.g!==sx && !conflicts.find(c=>c.i===i && c.k==='g')) conflicts.push({i, k:'g', app:fm.g, doc:sx});
        if(age!=null && !!fm.kid!==(age<18) && !conflicts.find(c=>c.i===i && c.k==='kid')) conflicts.push({i, k:'kid', app:!!fm.kid, doc:age<18}); } } }
  save(); await vtSaveIdx(); const n=SCAN.groups.length; SCAN.groups=[]; SCAN.hint=null;
  const uniq=conflicts.filter((c,ix)=>conflicts.findIndex(x=>x.i===c.i && x.k===c.k)===ix);
  if(uniq.length){ SCAN.conf=uniq; scConflicts(); } else { closeSheet(); toast(T(L(`${n} dokumen disimpan (tersulit)`,`${n} document(s) saved (encrypted)`))); }
  render(); }
const scConfVal = c => c.k==='n' ? c[c.pick||'doc'] : c.k==='g' ? (c[c.pick||'doc']==='f'?T(L('Perempuan','Female')):T(L('Lelaki','Male'))) : (c[c.pick||'doc']?T(L('Kanak-kanak','Child')):T(L('Dewasa','Adult')));
function scConflicts(){ const C=SCAN.conf||[]; const lbl={n:L('Nama','Name'), g:L('Jantina','Sex'), kid:L('Umur','Age')};
  openSheet(`<div class="h2" style="margin-top:0">${T(L('Data bercanggah','Conflicting data'))}</div>
   <p class="small">${T(L('Dokumen disimpan. Maklumat dalam dokumen berbeza dengan profil keluarga dalam app. Nak guna yang mana?','Documents saved. The document differs from the family profile in the app. Which one should be used?'))}</p>
   ${C.map((c,ix)=>`<div class="card scconf"><div class="small muted">${esc(famName(c.i))} · ${T(lbl[c.k])}</div>
     <div class="chips"><button class="chip ${c.pick==='app'?'on':''}" data-scpick="${ix}|app">${T(L('App','App'))}: ${esc(c.k==='n'?c.app:c.k==='g'?(c.app==='f'?T(L('Perempuan','Female')):T(L('Lelaki','Male'))):(c.app?T(L('Kanak-kanak','Child')):T(L('Dewasa','Adult'))))}</button>
     <button class="chip ${(c.pick||'')==='doc'?'on':''}" data-scpick="${ix}|doc">${T(L('Dokumen','Document'))}: ${esc(c.k==='n'?c.doc:c.k==='g'?(c.doc==='f'?T(L('Perempuan','Female')):T(L('Lelaki','Male'))):(c.doc?T(L('Kanak-kanak','Child')):T(L('Dewasa','Adult'))))}</button></div>
     ${c.k==='n'&&c.full?`<div class="small muted">${T(L('Nama penuh dalam dokumen','Full name in document'))}: ${esc(tcase(c.full))}</div>`:''}</div>`).join('')}
   <button class="btn block" id="scConfGo" ${C.every(c=>c.pick)?'':'disabled'}>${ic('check',16)} ${T(L('Guna pilihan ini','Apply these choices'))}</button>`); }

/* ---------- butiran dalam borang sunting ---------- */
function scFormHtml(a){ const keys=[...new Set([...(a.data||[]).map(f=>f.k), ...scWanted(a.type)])].filter(k=>k!=='exp'); const V=k=>((a.data||[]).find(f=>f.k===k)||{}).v||'';
  return `<details ${(a.data||[]).length?'open':''} class="scform"><summary class="small"><b>${T(L('Butiran','Details'))}</b>${a.pages.some(p=>p.mime!=='application/pdf')?` · <button class="mini" id="scAutoFill">${ic('refresh',12)} ${T(L('Isi auto dari gambar','Auto-fill from photo'))}</button>`:''}</summary>
   <div class="scfields">${keys.map(k=>`<label class="scf"><span>${esc(fldLabel(k))}</span><input class="vtin" ${FLD_DATE.includes(k)?'type="date"':''} data-saf="${k}" value="${esc(V(k))}"></label>`).join('')}</div></details>`; }
function scFormRead(a){ const els=document.querySelectorAll('[data-saf]'); if(!els.length) return; const out=[]; els.forEach(el=>{ const v=el.value.trim(); if(v) out.push({k:el.dataset.saf, v}); });
  (a.data||[]).forEach(f=>{ if(!out.find(x=>x.k===f.k) && !document.querySelector(`[data-saf="${f.k}"]`)) out.push(f); }); a.data=out; }

/* ---------- acara ---------- */
document.addEventListener('click', async e=>{ const q=s=>e.target.closest(s);
  const w=q('[data-sgwho]'); if(w){ scReadInputs(); const [gid,who]=w.dataset.sgwho.split('|'); const g=SCAN.groups.find(x=>x.gid===gid); if(g){ g.who=who; g.how='manual'; } return scReview(); }
  const del=q('[data-scdel]'); if(del){ scReadInputs(); SCAN.groups=SCAN.groups.filter(x=>x.gid!==del.dataset.scdel); vtGc().catch(()=>{}); return scReview(); }
  const mg=q('[data-scmerge]'); if(mg){ scReadInputs(); const i=SCAN.groups.findIndex(x=>x.gid===mg.dataset.scmerge); if(i>0){ const a=SCAN.groups[i-1], b=SCAN.groups[i];
      a.pages.push(...b.pages); Object.assign(a.ocrPages, b.ocrPages); b.fields.forEach(f=>{ if(!a.fields.find(x=>x.k===f.k)) a.fields.push(f); }); if(!a.exp) a.exp=b.exp;
      const ty=vtType(a.type); if(ty.pages) a.pages.forEach((p,k)=>{ p.lbl = ty.pages[k] ? T(ty.pages[k]) : p.lbl; }); SCAN.groups.splice(i,1); } return scReview(); }
  const cr=q('[data-sccrop]'); if(cr){ scReadInputs(); const [gid,k]=cr.dataset.sccrop.split('|'); const g=SCAN.groups.find(x=>x.gid===gid); if(!g) return; const p=g.pages[+k];
    const url=await vtUrl(p.id, p.mime); const R=await scCropTool(url, {x:.02,y:.02,w:.96,h:.96}, T(L('Potong tepi dokumen','Crop document edges'))); if(!R) return;
    const nb=await scCropBytes(await scImg(await vtGetBlob(p.id)), R); const nid=await vtPutBlob(nb); const old=p.id; p.id=nid; if(g.ocrPages[old]!=null){ g.ocrPages[nid]=g.ocrPages[old]; delete g.ocrPages[old]; }
    if(g.front===old){ g.front=nid; if(FACE_R[g.type] && !g.kidCard) g.face=await scFace(nid, g.type).catch(()=>g.face); } g.cropped=false; vtGc().catch(()=>{}); return scReview(); }
  const fc=q('[data-scface]'); if(fc){ scReadInputs(); const g=SCAN.groups.find(x=>x.gid===fc.dataset.scface); if(!g||!g.front) return;
    const R=await scCropTool(await vtUrl(g.front,'image/jpeg'), FACE_R[g.type], T(L('Gambar wajah','Face photo'))); if(!R) return; g.face=await scFace(g.front, g.type, R); vtGc().catch(()=>{}); return scReview(); }
  if(q('#scSave')){ q('#scSave').disabled=true; return scSave(); }
  const pk=q('[data-scpick]'); if(pk){ const [ix,v]=pk.dataset.scpick.split('|'); SCAN.conf[+ix].pick=v; return scConflicts(); }
  if(q('#scConfGo')){ for(const c of SCAN.conf||[]) if(c.pick==='doc'){ const fm=S.family[c.i]; if(!fm) continue; if(c.k==='n') fm.n=c.doc; if(c.k==='g') fm.g=c.doc; if(c.k==='kid') fm.kid=c.doc; }
    save(); SCAN.conf=null; closeSheet(); toast(T(L('Profil keluarga dikemas kini','Family profile updated'))); return render(); }
  const add=q('[data-vtscan]'); if(add){ SCAN.hint = add.dataset.vtscan==='' ? null : add.dataset.vtscan; return; }
  if(q('#scAutoFill') && VT.add){ e.preventDefault(); const p=VT.add.pages.find(x=>x.mime!=='application/pdf'); if(!p) return; const b=q('#scAutoFill'); b.disabled=true; b.innerHTML=`<span class="spin"></span>`;
    OCR.hold++; try{ const rd=await ocrRead(await vtGetBlob(p.id), VT.add.type); const ext=scExtract(rd); const lb=$('#vtLbl'), ex=$('#vtExp'); if(lb) VT.add.label=lb.value; if(ex) VT.add.exp=ex.value;
      scFormRead(VT.add); ext.fields.forEach(f=>{ const cur=VT.add.data.find(x=>x.k===f.k); if(cur) cur.v=f.v; else VT.add.data.push(f); });
      if(VT.add.isNew && ext.type!=='other') VT.add.type=ext.type; if(ext.exp && !VT.add.exp) VT.add.exp=ext.exp;
      if(FACE_R[VT.add.type] && !ext.kid) VT.add.face=await scFace(VT.add.pages[0].id, VT.add.type).catch(()=>VT.add.face);
      toast(T(L('Butiran diisi dari gambar — sila semak','Details filled from the photo — please check'))); }
    catch(err){ toast(T(L('Tidak dapat membaca (perlukan internet sekali untuk muat turun pembaca teks)','Could not read (needs internet once to download the text reader)'))); }
    finally{ OCR.hold=Math.max(0,OCR.hold-1); ocrStop(); } return vtAddRender(); }
});
document.addEventListener('change', async e=>{ const el=e.target;
  if(el.dataset && el.dataset.scfiles!=null){ const files=[...(el.files||[])]; el.value=''; if(!files.length) return; const hint=el.dataset.scfiles===''?null:el.dataset.scfiles; return scStart(files, hint); }
  if(el.dataset && el.dataset.sgtype){ scReadInputs(); const g=SCAN.groups.find(x=>x.gid===el.dataset.sgtype); if(g){ g.type=el.value; const ty=vtType(g.type); if(ty.pages) g.pages.forEach((p,k)=>{ p.lbl=ty.pages[k]?T(ty.pages[k]):''; });
      if(FACE_R[g.type] && g.front && !g.face) g.face=await scFace(g.front, g.type).catch(()=>null); if(!FACE_R[g.type]) g.face=null; } return scReview(); } });
