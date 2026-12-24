/* ============ OCR untuk Simpanan dokumen ============
   • Enjin Tesseract.js (repo sendiri, folder ocr/) dimuat turun SEKALI bila mula diperlukan, kemudian jalan offline.
   • Gambar dibaca di dalam telefon — tiada gambar atau teks dihantar ke mana-mana.
   • Teks & nombor yang dibaca disimpan TERSULIT bersama dokumen (dalam senarai tersulit).
   • Pasport: baca 2 baris kod MRZ (<<<) → no. pasport, nama, tarikh lahir, tarikh luput, no. IC; semak digit semakan. */

const OCR_BASE = 'ocr/5.1.1/';
const OCR = { worker:null, busy:false, cur:null, prog:0, loading:false, fail:'', hold:0, q:Promise.resolve() };
/* satu kerja OCR pada satu masa (imbas & baca latar belakang berkongsi enjin) */
function ocrRun(fn){ const p=OCR.q.then(()=>fn()); OCR.q=p.catch(()=>{}); return p; }
/* baca satu gambar: teks penuh + baris (dengan kotak) + MRZ jika pasport/visa */
async function ocrRead(bytes, hint){ return ocrRun(async()=>{ const w=await ocrWorker();
  const cv=await ocrCanvas(bytes); const full=await w.recognize(cv, {}, {text:true, blocks:true});
  const text=(full.data.text||'').replace(/[ \t]+\n/g,'\n').trim(), lines=[];
  (full.data.blocks||[]).forEach(b=>(b.paragraphs||[]).forEach(p=>(p.lines||[]).forEach(l=>lines.push({t:(l.text||'').trim(), b:l.bbox, c:l.confidence})))) ;
  let f=null; const U=text.toUpperCase();
  if(hint==='passport' || hint==='visa' || /P<|V<|<<<|PASPORT|PASSPORT|VISA/.test(U)) f=await mrzBest(w, cv, bytes, lines, text);
  return {text, lines, f, w:cv.width, h:cv.height}; }); }

/* MRZ: cuba beberapa potongan & pilih yang paling banyak digit semakan sah (gambar tidak selalu sama) */
function mrzScore(r){ return r ? (r.ok.no?1:0)+(r.ok.dob?1:0)+(r.ok.exp?1:0)+(r.nama && r.nama.split(' ').length>=2 ? .5 : 0) : -1; }
function cropCanvas(src, x, y, w, h, scale){ x=Math.max(0,x); y=Math.max(0,y); w=Math.min(src.width-x,w); h=Math.min(src.height-y,h); const c=document.createElement('canvas'); c.width=Math.round(w*scale); c.height=Math.round(h*scale);
  c.getContext('2d').drawImage(src, x, y, w, h, 0, 0, c.width, c.height); return c; }
async function mrzBest(w, cv, bytes, lines, text){ const tries=[];
  const mz=lines.filter(l=>l.b && ((l.t.match(/</g)||[]).length>=3 || (l.t.replace(/\s/g,'').length>=28 && /^[A-Z0-9<«\s]+$/.test(l.t))));
  if(mz.length){ const x0=Math.min(...mz.map(l=>l.b.x0)), x1=Math.max(...mz.map(l=>l.b.x1)), y0=Math.min(...mz.map(l=>l.b.y0)), y1=Math.max(...mz.map(l=>l.b.y1)), lh=(y1-y0)/Math.max(1,mz.length);
    const sc=Math.min(3, Math.max(1, 46/Math.max(8,lh*0.8)));
    tries.push(cropCanvas(cv, x0-lh, y0-lh*0.8, (x1-x0)+lh*2, (y1-y0)+lh*1.6, sc)); }
  let best=mrzParse(text), bs=mrzScore(best); if(bs>=3.5) return best;
  await w.setParameters({tessedit_char_whitelist:'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789<', tessedit_pageseg_mode:'6'});
  try{ for(const c of tries){ const r=mrzParse((await w.recognize(c)).data.text); const sc=mrzScore(r); if(sc>bs){ best=r; bs=sc; } if(bs>=3.5) return best; }
    for(const fr of [0.62, 0.5, 0.72]){ const r=mrzParse((await w.recognize(await ocrCanvas(bytes, fr))).data.text); const sc=mrzScore(r); if(sc>bs){ best=r; bs=sc; } if(bs>=3.5) break; } }
  finally{ await w.setParameters({tessedit_char_whitelist:'', tessedit_pageseg_mode:'3'}); }
  return best; }
function ocrLoadLib(){ if(window.Tesseract) return Promise.resolve();
  return new Promise((res,rej)=>{ const s=document.createElement('script'); s.src=OCR_BASE+'tesseract.min.js'; s.onload=res; s.onerror=()=>rej(new Error('lib')); document.head.appendChild(s); }); }
async function ocrWorker(){ if(OCR.worker) return OCR.worker; await ocrLoadLib(); OCR.loading=true; ocrBadge();
  try{ OCR.worker = await Tesseract.createWorker('eng', 1, { workerPath:OCR_BASE+'worker.min.js', corePath:OCR_BASE, langPath:OCR_BASE, cachePath:'jejakUmrah-ocr', workerBlobURL:false, gzip:true,
      logger:m=>{ if(m && typeof m.progress==='number'){ OCR.prog=m.progress; ocrBadge(); } } }); }
  finally{ OCR.loading=false; }
  return OCR.worker; }
async function ocrStop(){ if(OCR.hold>0) return; const w=OCR.worker; OCR.worker=null; OCR.cur=null; if(w){ try{ await w.terminate(); }catch(e){} } ocrBadge(); }

/* gambar untuk OCR: kelabu + kontras, dan (pilihan) potong bahagian bawah untuk MRZ */
async function ocrCanvas(bytes, crop){ const u=URL.createObjectURL(new Blob([bytes],{type:'image/jpeg'}));
  try{ const im=await new Promise((r,j)=>{ const i=new Image(); i.onload=()=>r(i); i.onerror=j; i.src=u; });
    const W=im.naturalWidth, H=im.naturalHeight, y0=crop?Math.round(H*crop):0, h=H-y0, s=Math.min(1, 2000/Math.max(W,h)) * (crop?1.4:1);
    const c=document.createElement('canvas'); c.width=Math.round(W*s); c.height=Math.round(h*s); const g=c.getContext('2d');
    g.filter='grayscale(1) contrast(1.35)'; g.drawImage(im, 0, y0, W, h, 0, 0, c.width, c.height); return c; }
  finally{ URL.revokeObjectURL(u); } }

/* ---------- MRZ (pasport, format TD3: 2 × 44 aksara) ---------- */
function mrzVal(ch){ if(ch>='0'&&ch<='9') return +ch; if(ch>='A'&&ch<='Z') return ch.charCodeAt(0)-55; return 0; }
function mrzCheck(s){ const w=[7,3,1]; let t=0; for(let i=0;i<s.length;i++) t+=mrzVal(s[i])*w[i%3]; return String(t%10); }
const mrzNum = s => s.replace(/O|Q|D/g,'0').replace(/I|L/g,'1').replace(/Z/g,'2').replace(/S/g,'5').replace(/G/g,'6').replace(/B/g,'8');
const mrzAlpha = s => s.replace(/0/g,'O').replace(/1/g,'I').replace(/5/g,'S').replace(/8/g,'B').replace(/2/g,'Z');
function mrzDate(s, future){ if(!/^\d{6}$/.test(s)) return ''; const yy=+s.slice(0,2), cy=now().getFullYear()%100; const y = future ? 2000+yy : (yy>cy ? 1900+yy : 2000+yy);
  const m=s.slice(2,4), d=s.slice(4,6); if(+m<1||+m>12||+d<1||+d>31) return ''; return `${y}-${m}-${d}`; }
function mrzParse(text){
  const all=String(text||'').toUpperCase().split(/\n/).map(l=>l.replace(/[\s«]/g,'').replace(/[^A-Z0-9<]/g,'<')).filter(l=>l.length>=28);
  const lines=all.filter(l=>/<</.test(l) || /([KLCEX])\1{3,}$/.test(l) || /^.{0,4}MYS/.test(l));
  if(!lines.length) return null;
  const nd=l=>(l.match(/\d/g)||[]).length;
  let l2=[...lines].sort((a,b)=>nd(b)-nd(a))[0] || '';
  if(nd(l2)<8) return null;
  // baris 1: huruf (nama), sedikit digit; betulkan permulaan jika 'P<' tersalah baca (cth. 'FK', 'PK', 'R<')
  let l1=lines.filter(l=>l!==l2 && nd(l)<=3).sort((a,b)=>(/MYS/.test(b.slice(0,8))?1:0)-(/MYS/.test(a.slice(0,8))?1:0) || b.length-a.length)[0] || '';
  if(l1){ const k=l1.slice(0,8).search(/MYS|SAU|[A-Z]{3}(?=[A-Z]+<)/); const i=l1.slice(0,8).indexOf('MYS');
    if(i>=1 && i<=5) l1=(/^V/.test(l1)?'V<':'P<')+l1.slice(i); else if(!/^[PV]/.test(l1)) l1='P'+l1.slice(1); }
  if(!l2) return null; l2=(l2+'<'.repeat(44)).slice(0,44); l1=(l1+'<'.repeat(44)).slice(0,44);
  const no=l2.slice(0,9).replace(/O/g,'0'), noC=mrzNum(l2[9]), nat=mrzAlpha(l2.slice(10,13)), dob=mrzNum(l2.slice(13,19)), dobC=mrzNum(l2[19]), sex=l2[20], ex=mrzNum(l2.slice(21,27)), exC=mrzNum(l2[27]), pn=l2.slice(28,42);
  const ok={no:mrzCheck(no)===noC, dob:mrzCheck(dob)===dobC, exp:mrzCheck(ex)===exC};
  const name=/^[PV]/.test(l1) ? mrzAlpha(l1.slice(5)).replace(/([KLCE<])\1{3,}/g,'<<').replace(/[KLCE<]*$/,m=>m.length>=3?'':m).split('<<').filter(Boolean).map(x=>x.replace(/<+/g,' ').trim()).filter(Boolean) : [];
  const icRaw=mrzNum(pn.replace(/</g,'')); const ic = /^\d{12}$/.test(icRaw) ? `${icRaw.slice(0,6)}-${icRaw.slice(6,8)}-${icRaw.slice(8)}` : '';
  const out={ dt:l1[0]==='V'?'V':'P', pp: ok.no ? no.replace(/</g,'') : '', nat, sex:/[MF]/.test(sex)?sex:'', dob: ok.dob ? mrzDate(dob,false) : '', exp: ok.exp ? mrzDate(ex,true) : '', ic, nama: name.length ? (name.slice(1).join(' ')+' '+name[0]).trim() : '', ok };
  if(out.nama && (out.nama.length<5 || out.nama.split(' ').some(t=>t.length<2) || !/[AEIOU]/.test(out.nama))) out.nama='';
  return (out.pp || out.exp || out.dob) ? out : null; }

/* ---------- nombor dari teks ---------- */
function ocrNums(text, f){ const t=String(text||'').replace(/(\d)[\/|!](?=\d)/g,'$1').replace(/(\d)[Oo](?=\d)/g,'$10'), out=[], seen=new Set(); const add=(k,v)=>{ const key=v.replace(/[\s-]/g,''); if(!v || seen.has(key)) return; seen.add(key); out.push({k,v}); };
  if(f){ if(f.pp) add(L('No. pasport','Passport no.'), f.pp); if(f.ic) add(L('No. IC','IC no.'), f.ic); }
  (t.match(/\b\d{6}\s?-\s?\d{2}\s?-\s?\d{4}\b/g)||[]).forEach(x=>add(L('No. IC','IC no.'), x.replace(/\s/g,'')));
  (t.match(/\b\d{12}\b/g)||[]).filter(x=>+x.slice(2,4)>=1 && +x.slice(2,4)<=12).forEach(x=>add(L('No. IC','IC no.'), `${x.slice(0,6)}-${x.slice(6,8)}-${x.slice(8)}`));
  (t.match(/\b[A-Z]\d{8}\b/g)||[]).forEach(x=>add(L('No. pasport','Passport no.'), x));
  (t.match(/\b(?:[A-Z]{1,3}[ -]?)?\d[\d -]{5,18}\d\b/g)||[]).map(x=>x.trim()).filter(x=>(x.match(/\d/g)||[]).length>=6 && !/^\d{1,2}[ -]\d{1,2}[ -]\d{2,4}$/.test(x)).forEach(x=>add(L('Nombor','Number'), x.replace(/\s{2,}/g,' ')));
  return out.slice(0,10); }

/* ---------- baris gilir: baca halaman gambar yang belum dibaca ---------- */
function ocrPending(){ if(!VT.idx) return []; const list=[];
  for(const d of VT.idx.docs){ if(d.ocr && d.ocr.edited) continue; const done=(d.ocr&&d.ocr.pages)||{};
    for(const p of d.pages) if(p.mime!=='application/pdf' && done[p.id]==null) list.push([d,p]); }
  return list; }
function ocrTidy(d){ if(!d.ocr) return; const ids=new Set(d.pages.map(p=>p.id)); for(const k of Object.keys(d.ocr.pages||{})) if(!ids.has(k)) delete d.ocr.pages[k]; }
async function vtOcrKick(){ if(OCR.busy || !VT.key || !VT.idx) return; VT.idx.docs.forEach(ocrTidy);
  if(!ocrPending().length) return; OCR.busy=true; OCR.fail='';
  try{ let job; while(VT.key && (job=ocrPending()[0])){ const [d,p]=job; OCR.cur=d.id; ocrBadge();
      const bytes=await vtGetBlob(p.id); if(!VT.key) break;
      let rd; try{ rd=await ocrRead(bytes, d.type); }catch(e){ OCR.fail = navigator.onLine===false ? 'offline' : 'load'; break; }
      const text=rd.text, f=rd.f;
      if(!VT.key) break;
      const doc=VT.idx.docs.find(x=>x.id===d.id); if(!doc || !doc.pages.find(x=>x.id===p.id)) continue;
      doc.ocr = doc.ocr || {pages:{}}; doc.ocr.pages = doc.ocr.pages || {}; doc.ocr.pages[p.id]=text;
      if(f){ doc.ocr.f=Object.assign({}, doc.ocr.f||{}, Object.fromEntries(Object.entries(f).filter(([k,v])=>v && k!=='ok' && k!=='dt')));
        if(f.exp && !doc.exp){ doc.exp=f.exp; doc.ocr.autoExp=true; toast(T(L(`Tarikh luput pasport diisi dari kod pasport (${fmtD(f.exp,false)}) — sila semak`,`Passport expiry filled from the passport code (${fmtD(f.exp,false)}) — please check`))); } }
      doc.ocr.nums = ocrNums(Object.values(doc.ocr.pages).join('\n'), doc.ocr.f);
      await vtSaveIdx(); }
  }catch(e){ console.error(e); OCR.fail='err'; }
  finally{ OCR.busy=false; OCR.cur=null; await ocrStop(); if(route().v==='vault' && VT.key && !$('#modal.on') && !VT.view && !typingNow()) render(); else ocrBadge(); } }

/* lencana kecil di atas senarai */
function ocrBadge(){ const el=$('#ocrBadge'); if(!el) return; const n=ocrPending().length;
  if(OCR.busy){ el.hidden=false; el.innerHTML=`<span class="spin"></span> ${OCR.loading ? T(L(`Memuat turun pembaca teks (sekali sahaja)… ${Math.round(OCR.prog*100)}%`,`Downloading the text reader (one time only)… ${Math.round(OCR.prog*100)}%`)) : T(L(`Membaca teks dokumen… (${n} halaman lagi)`,`Reading document text… (${n} page(s) left)`))}`; return; }
  if(n && OCR.fail){ el.hidden=false; el.innerHTML=`${ic('info',14)} ${OCR.fail==='offline'?T(L('Teks belum dibaca — perlukan internet sekali untuk muat turun pembaca teks.','Text not read yet — needs internet once to download the text reader.')):T(L('Teks belum dapat dibaca.','Text could not be read yet.'))} <button class="mini" id="ocrRetry">${T(L('Cuba lagi','Retry'))}</button>`; return; }
  el.hidden=true; el.innerHTML=''; }

/* ---------- carian ---------- */
function vtSearchText(d){ return [vtDocTitle(d), d.label||'', d.note||'', (d.data||[]).map(f=>f.v).join(' '), d.ocr?Object.values(d.ocr.pages||{}).join(' '):'', d.ocr&&d.ocr.f?Object.values(d.ocr.f).join(' '):''].join(' ').toLowerCase(); }
function vtApplySearch(){ const q=(VT.q||'').trim().toLowerCase(); let shown=0;
  document.body.classList.toggle('vtsearching', !!q);
  document.querySelectorAll('[data-vtdoc].vtcard').forEach(c=>{ const d=VT.idx.docs.find(x=>x.id===c.dataset.vtdoc); const hit=!q || (d && q.split(/\s+/).every(w=>vtSearchText(d).includes(w) || vtSearchText(d).replace(/[\s-]/g,'').includes(w.replace(/-/g,'')))); c.hidden=!hit; if(hit) shown++; });
  document.querySelectorAll('.vtsect').forEach(s=>{ s.hidden = !!q && !s.querySelector('.vtcard:not([hidden])'); });
  const n=$('#vtNoHit'); if(n) n.hidden = !q || shown>0; }

/* ---------- helaian Teks & nombor ---------- */
function vtTextSheet(id){ const d=VT.idx.docs.find(x=>x.id===id); if(!d) return; vtViewClose(); VT.textDoc=id;
  const o=d.ocr||{}, f=o.f||{}, full=Object.values(o.pages||{}).join('\n\n').trim(), img=d.pages.some(p=>p.mime!=='application/pdf'), pend=ocrPending().some(([x])=>x.id===d.id);
  const row=(k,v)=>`<button class="vtnum" data-vtcopy="${esc(v)}"><span class="small muted">${esc(T(k))}</span><b>${esc(v)}</b>${ic('copy',15)}</button>`;
  const det=(d.data||[]).filter(x=>x.v); const detHtml = det.length ? `${d.face?`<div class="scfacebig" data-vtthumb="${d.face}" data-mime="image/jpeg"></div>`:''}<div class="small muted" style="margin-top:6px">${T(L('Butiran — tekan untuk salin','Details — tap to copy'))}</div><div class="vtnums">${det.map(x=>row(L(fldLabel(x.k),fldLabel(x.k)), fldShow(x))).join('')}</div>` : '';
  const fields = det.length ? detHtml : d.type==='passport' && (f.pp||f.exp||f.dob) ? `<div class="small muted" style="margin-top:6px">${T(L('Dari kod pasport (MRZ)','From the passport code (MRZ)'))}</div><div class="vtnums">
      ${f.nama?row(L('Nama','Name'),f.nama):''}${f.pp?row(L('No. pasport','Passport no.'),f.pp):''}${f.ic?row(L('No. IC','IC no.'),f.ic):''}${f.dob?row(L('Tarikh lahir','Date of birth'),fmtD(f.dob,false)):''}${f.exp?row(L('Tarikh luput','Expiry'),fmtD(f.exp,false)):''}</div>
      ${f.exp && d.exp && f.exp!==d.exp?`<div class="warnbox" style="margin-top:8px">${ic('alert',16)}<div>${T(L(`Tarikh luput dalam kod pasport ialah ${fmtD(f.exp,false)}, tetapi yang disimpan ${fmtD(d.exp,false)}.`,`The passport code says ${fmtD(f.exp,false)}, but ${fmtD(d.exp,false)} is saved.`))} <button class="mini" id="vtUseExp">${T(L('Guna tarikh pasport','Use passport date'))}</button></div></div>`:''}` : '';
  const nums=(o.nums||[]).filter(n=>!(f.pp&&n.v===f.pp)&&!(f.ic&&n.v===f.ic)&&!det.some(x=>x.v===n.v));
  openSheet(`<div class="h2" style="margin-top:0">${T(L('Teks & nombor','Text & numbers'))}</div><div class="small muted">${esc(vtDocTitle(d))}</div>
   ${!img?`<p class="small">${T(L('Dokumen PDF tidak dibaca oleh OCR. Buka PDF untuk salin teks, atau simpan dokumen sebagai gambar.','PDF documents are not read by OCR. Open the PDF to copy text, or save the document as photos.'))}</p>`:''}
   ${pend?`<p class="small">${OCR.busy?`<span class="spin"></span> `:''}${T(L('Teks sedang / belum dibaca…','Text is being / not yet read…'))}</p>`:''}
   ${fields}
   ${nums.length?`<div class="small muted" style="margin-top:8px">${T(L('Nombor dijumpai — tekan untuk salin','Numbers found — tap to copy'))}</div><div class="vtnums">${nums.map(n=>row(n.k,n.v)).join('')}</div>`:''}
   ${img?`<details><summary class="small" style="margin-top:10px"><b>${T(L('Teks penuh','Full text'))}</b></summary><div class="small muted" style="margin-top:10px">${T(L('Teks penuh (boleh dibetulkan)','Full text (you can correct it)'))}</div><textarea id="vtOcrTxt" class="vtin vtocr" rows="8" placeholder="${T(L('Tiada teks','No text'))}">${esc(full)}</textarea>
   <div class="row" style="gap:8px;flex-wrap:wrap"><button class="btn sm" id="vtCopyAll" ${full?'':'disabled'}>${ic('copy',15)} ${T(L('Salin semua','Copy all'))}</button><button class="btn ghost sm" id="vtOcrSave">${ic('check',15)} ${T(L('Simpan pembetulan','Save corrections'))}</button><button class="btn ghost sm" id="vtOcrRedo">${ic('refresh',15)} ${T(L('Baca semula','Read again'))}</button></div>
   <div class="small muted" style="margin-top:8px">${T(L('OCR boleh tersilap — semak nombor dengan dokumen asal sebelum guna. Di iPhone, anda juga boleh tekan lama pada gambar dokumen untuk pilih teks (Live Text).','OCR can make mistakes — check numbers against the original before use. On iPhone you can also long-press the document photo to select text (Live Text).'))}</div></details>`:''}`); vtFillThumbs(); }
async function vtCopy(t){ try{ await navigator.clipboard.writeText(t); toast(T(L('Disalin','Copied'))+': '+(t.length>40?t.slice(0,40)+'…':t)); }
  catch(e){ const a=document.createElement('textarea'); a.value=t; document.body.appendChild(a); a.select(); try{ document.execCommand('copy'); toast(T(L('Disalin','Copied'))); }catch(x){} a.remove(); } }

document.addEventListener('click', async e=>{ const q=s=>e.target.closest(s);
  const c=q('[data-vtcopy]'); if(c){ const d=VT.idx&&VT.idx.docs.find(x=>x.id===VT.textDoc); const raw=c.dataset.vtcopy; return vtCopy(raw); }
  if(q('#vtvText') && VT.view) return vtTextSheet(VT.view.id);
  if(q('#ocrRetry')){ OCR.fail=''; ocrBadge(); return vtOcrKick(); }
  if(!VT.idx) return; const d=VT.idx.docs.find(x=>x.id===VT.textDoc);
  if(q('#vtCopyAll')) return vtCopy($('#vtOcrTxt').value);
  if(q('#vtOcrSave') && d){ const t=$('#vtOcrTxt').value; const first=d.pages.find(p=>p.mime!=='application/pdf');
    d.ocr=d.ocr||{pages:{}}; d.ocr.pages={}; d.pages.forEach(p=>{ if(p.mime!=='application/pdf') d.ocr.pages[p.id]= p===first ? t : ''; }); d.ocr.edited=true; d.ocr.nums=ocrNums(t, d.ocr.f);
    await vtSaveIdx(); toast(T(L('Teks disimpan','Text saved'))); return vtTextSheet(d.id); }
  if(q('#vtOcrRedo') && d){ d.ocr=null; await vtSaveIdx(); closeSheet(); toast(T(L('Membaca semula…','Reading again…'))); vtOcrKick(); return; }
  if(q('#vtUseExp') && d && d.ocr && d.ocr.f && d.ocr.f.exp){ d.exp=d.ocr.f.exp; d.at=Date.now(); await vtSaveIdx(); toast(T(L('Tarikh luput dikemas kini','Expiry updated'))); return vtTextSheet(d.id); }
});
document.addEventListener('input', e=>{ if(e.target.id==='vtSearch'){ VT.q=e.target.value; vtApplySearch(); } });
