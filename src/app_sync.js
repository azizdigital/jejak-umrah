/* ============ SYNC PERANTI (manual: AirDrop / WhatsApp / Files) ============
   • Satu fail .jejak bersulit kata laluan keluarga membawa SEMUA data app (progress, checklist, belanja, budget, tetapan,
     peti Kiriman doa) + Simpanan dokumen. Tiada pelayan.
   • Gabung ikut item: setiap item yang paling baru diubah menang. Padam juga diselaraskan (tanda padam diingat).
   • Peranti mengingat masa setiap item berubah (jejakUmrah.sync) — dikira sendiri setiap kali save(). */

const SY_KEY = LSP+'sync', SY_MAGIC = 'JEJAKSYNC1';
/* data milik peranti sahaja — tidak dihantar */
const SY_LOCAL = ['meSet','meName','doa.nm','ck2','ckFor','vtUi','relOv','lang','theme','me','kidView','seen','wx','remind','sound','tripId','vaultExp','ckWhoF','doa.tab','doa.f','doa.q','doa.at','vtShift','vtMap','til.tab','til.remote'];
const SY_POS = [];   // (dahulu: family ikut kedudukan — kini satu unit, lihat SY_ATOM)
const SY_ATOM = ['family'];   // satu unit: indeks ahli digunakan di merata tempat, jadi gabung/padam ikut kedudukan tidak selamat
const syDeep = segs => segs[0]==='o:til' && segs[1]==='o:p' ? 4 : segs[0]==='o:famGone' ? 2 : 3;   // famGone: satu rekod setiap nama   // progres tilawah setiap orang: log digabung ikut item
let SY_NEW = false;
const SY = (()=>{ let o={}; try{ SY_NEW = !localStorage.getItem(SY_KEY); o=JSON.parse(localStorage.getItem(SY_KEY)||'{}'); }catch(e){}
  return Object.assign({dev:'', name:'', mt:{}, last:{}, sent:'', pass:''}, o); })();
function sySave(){ try{ localStorage.setItem(SY_KEY, JSON.stringify(SY)); }catch(e){} }
if(!SY.dev){ SY.dev = Array.from(crypto.getRandomValues(new Uint8Array(6))).map(x=>x.toString(16).padStart(2,'0')).join(''); sySave(); }

/* ---------- ratakan keadaan kepada laluan → JSON ---------- */
const SEP='\u001f';
function syHash(s){ let h=5381; for(let i=0;i<s.length;i++) h=((h<<5)+h+s.charCodeAt(i))|0; return (h>>>0).toString(36); }
function syItemKey(it){ if(it && typeof it==='object'){ if(it.id!=null) return 'id:'+it.id; if(it.at) return 'at:'+it.at; } return 'h:'+syHash(JSON.stringify(it)); }
function syIsLocal(segs){ const dot=segs.map(s=>s.slice(2)).join('.'); return SY_LOCAL.some(l=>dot===l || dot.startsWith(l+'.')); }
function syFlat(src){ const out={};
  const walk=(v, segs, depth)=>{
    if(segs.length && syIsLocal(segs)) return;
    if(Array.isArray(v)){ if(!v.length) return;
      const top=segs[0] && segs[0].slice(2);
      if(SY_ATOM.includes(top) && segs.length===1){ out[segs[0]]=JSON.stringify(v); return; }
      if(SY_POS.includes(top) && segs.length===1){ v.forEach((it,i)=>out[[...segs,'i:'+i].join(SEP)]=JSON.stringify(it)); return; }
      v.forEach(it=>out[[...segs,'a:'+syItemKey(it)].join(SEP)]=JSON.stringify(it)); return; }
    if(v && typeof v==='object' && !Array.isArray(v) && depth<syDeep(segs) && Object.keys(v).length){ for(const k of Object.keys(v)) walk(v[k], [...segs,'o:'+k], depth+1); return; }
    if(v && typeof v==='object' && !Array.isArray(v) && !Object.keys(v).length) return;   // bekas kosong bukan data (dibina semula dari DEF)
    if(segs.length) out[segs.join(SEP)]=JSON.stringify(v===undefined?null:v); };
  for(const k of Object.keys(src)) if(!k.startsWith('_')) walk(src[k], ['o:'+k], 1);
  return out; }
/* id ahli dibuat awal (boleh diramal, sama di semua telefon) — elak perubahan "id baru" semasa paparan yang mencetuskan sync */
(S.family||[]).forEach((f,i)=>{ if(f && !f.id){ let n=i, id; do{ id='p'+n++; }while(S.family.some(g=>g&&g.id===id)); f.id=id; } });
/* v3.10: pindahkan rekod masa ke bentuk baharu (family satu unit, log tilawah ikut item) */
if((SY.v||0)<2){ const mt=SY.mt; let fm=0;
  for(const k of Object.keys(mt)){ const sg=k.split(SEP);
    if(sg[0]==='o:family' && sg.length>1){ fm=Math.max(fm, mt[k]||0); delete mt[k]; }
    else if(sg.length===3 && sg[0]==='o:til' && sg[1]==='o:p'){ const t=mt[k]; delete mt[k]; const pre=k+SEP; for(const q of Object.keys(syFlat({til:S.til||{}}))) if(q.startsWith(pre)) mt[q]=Math.max(mt[q]||0, t||0); } }
  if(fm) mt['o:family']=Math.max(mt['o:family']||0, fm);
  if(S.doa && S.doa.m && !S.doa.c) S.doa.c='';
  SY.v=2; sySave(); }
if((SY.v||0)<3){ const mt=SY.mt; for(const k of Object.keys(mt)){ const sg=k.split(SEP); if(sg[0]==='o:famGone' && sg.length===3){ const key=sg[0]+SEP+sg[1]; mt[key]=Math.max(mt[key]||0, mt[k]||0); delete mt[k]; } } SY.v=3; sySave(); }
let SY_PREV = syFlat(S);
/* perubahan automatik semasa app dibuka (id baru, tarikh dikira, migrasi) tidak dikira sebagai 'lebih baru' —
   hanya perubahan selepas pengguna mula menyentuh app diberi masa */
let SY_USER = false;
['pointerdown','keydown','input','change'].forEach(ev=>document.addEventListener(ev, ()=>{ SY_USER=true; }, {capture:true, passive:true}));
const SY_DEFFLAT = syFlat(DEF);
/* peranti yang sudah ada data sebelum v3.2 (tiada rekod masa): tandakan data pengguna sedia ada dengan masa 1,
   supaya ia menang ke atas peranti baru yang masih kosong (masa 0) tetapi kalah kepada mana-mana perubahan baru */
if(SY_NEW && (S.family.some(f=>f&&f.n) || S.money.length || Object.keys(S.check||{}).length || S.doa.m)){
  for(const p in SY_PREV) if(SY_PREV[p]!==SY_DEFFLAT[p]) SY.mt[p]=1; sySave(); }
/* dipanggil oleh save(): catat masa untuk laluan yang berubah / dipadam */
function syncTrack(){ try{ const cur=syFlat(S), t=Date.now(); let ch=false;
  if(SY_USER){ for(const p in cur) if(cur[p]!==SY_PREV[p]){ SY.mt[p]=t; ch=true; }
    for(const p in SY_PREV) if(!(p in cur)){ SY.mt[p]=t; ch=true; } }   // tanda padam
  SY_PREV=cur; if(ch){ SY.dirtyAt=t; sySave(); } }catch(e){ console.error(e); } }

/* ---------- tulis / padam satu laluan dalam S ---------- */
function sySet(segs, json, del){ let o=S;
  for(let i=0;i<segs.length;i++){ const s=segs[i], t=s.slice(0,2), k=s.slice(2), last=i===segs.length-1;
    if(t==='o:'){ if(last){ if(del) delete o[k]; else o[k]=JSON.parse(json); return; }
      const nt=segs[i+1].slice(0,2); if(o[k]==null || typeof o[k]!=='object') { if(del) return; o[k] = nt==='o:' ? {} : []; } o=o[k]; continue; }
    if(t==='i:'){ const n=+k; if(!Array.isArray(o)) return; if(del){ if(n<o.length) o.splice(n,1); return; } while(o.length<n) o.push(null); o[n]=JSON.parse(json); return; }
    if(t==='a:'){ if(!Array.isArray(o)) return; const j=o.findIndex(it=>syItemKey(it)===k);
      if(del){ if(j>=0) o.splice(j,1); return; } const v=JSON.parse(json); if(j>=0) o[j]=v; else o.push(v); return; } } }

/* ---------- gabung keadaan dari peranti lain ---------- */
/* data dari versi app lama: family ikut kedudukan (o:family␟i:N) dan progres tilawah satu unit → bentuk baharu */
function syNormalize(R){ const Rs=Object.assign({}, R.state||{}), Rm=Object.assign({}, R.mt||{});
  const famKeys=Object.keys(Rs).filter(k=>k.startsWith('o:family'+SEP+'i:'));
  const famMt=Object.keys(Rm).filter(k=>k.startsWith('o:family'+SEP+'i:'));
  if(famKeys.length || famMt.length){ const arr=[]; famKeys.forEach(k=>{ arr[+k.split(SEP)[1].slice(2)]=JSON.parse(Rs[k]); delete Rs[k]; });
    if(famKeys.length && !Rs['o:family']) Rs['o:family']=JSON.stringify(arr.filter(x=>x!=null));
    const mx=Math.max(0, ...famMt.map(k=>Rm[k]||0)); famMt.forEach(k=>delete Rm[k]); if(mx) Rm['o:family']=Math.max(Rm['o:family']||0, mx); }
  for(const k of Object.keys(Rs)){ const sg=k.split(SEP); if(sg.length===3 && sg[0]==='o:til' && sg[1]==='o:p'){ let P; try{ P=JSON.parse(Rs[k]); }catch(e){ continue; }
      if(!P || typeof P!=='object' || Array.isArray(P)) continue; const t=Rm[k]||0; delete Rs[k]; delete Rm[k];
      const f=syFlat({til:{p:{[sg[2].slice(2)]:P}}}); for(const q in f){ Rs[q]=f[q]; if(t) Rm[q]=Math.max(Rm[q]||0, t); } } }
  const fg={}; for(const k of Object.keys(Rs)){ const sg=k.split(SEP); if(sg[0]==='o:famGone' && sg.length===3){ const n=sg[1]; (fg[n]=fg[n]||{v:{},t:0}); try{ fg[n].v[sg[2].slice(2)]=JSON.parse(Rs[k]); }catch(e){} fg[n].t=Math.max(fg[n].t, Rm[k]||0); delete Rs[k]; delete Rm[k]; } }
  for(const n in fg){ const key='o:famGone'+SEP+n; if(!(key in Rs)){ Rs[key]=JSON.stringify(fg[n].v); if(fg[n].t) Rm[key]=fg[n].t; } }
  for(const k of Object.keys(Rm)){ const sg=k.split(SEP); if(sg[0]==='o:famGone' && sg.length===3) delete Rm[k]; }
  return Object.assign({}, R, {state:Rs, mt:Rm}); }
/* kosongkan rekod masa (padam semua data / import ganti): JANGAN jadikan data lama sebagai "dipadam" yang menang ke atas keluarga */
function syResetMeta(low){ SY.mt={}; SY.last={}; SY.cloud={}; if(low){ const f=syFlat(S); for(const p in f) if(f[p]!==SY_DEFFLAT[p]) SY.mt[p]=1; }
  SY_PREV=syFlat(S); sySave(); if(typeof CL!=='undefined'){ CL.keyOf=''; CL.key=null; } }
/* data yang ditaip sebelum sync pertama (cth. skrin keluarga baru): beri masa rendah supaya data keluarga sebenar menang */
function syLowStamp(top){ const pre='o:'+top; SY_PREV=syFlat(S); for(const p in SY_PREV) if(p===pre || p.startsWith(pre+SEP)) SY.mt[p]=-1;   // -1: kalah kepada apa sahaja dari peranti lain (walaupun tanpa masa)
  for(const p in SY.mt) if((p===pre || p.startsWith(pre+SEP)) && !(p in SY_PREV)) delete SY.mt[p]; sySave(); }
/* ---------- keluarga dari telefon berbeza: gabung IKUT NAMA, bukan kedudukan ----------
   Setiap telefon mungkin menyusun keluarga berbeza (cth. isteri letak nama sendiri dahulu). Rekod merujuk ahli ikut indeks
   (belanja.who, amanah.by, salam.by0, tugasan, N/A, ketua, dokumen) — jadi sebelum gabung, kedua-dua belah dipetakan ke satu
   senarai bersama: susunan pihak yang menang (lebih baru), ditambah nama yang hanya ada di pihak lain. Progres tilawah
   orang yang sama (id berbeza) disatukan di bawah id yang menang. */
const syNm = f => ((f && f.n) || '').trim().toLowerCase();
function syMapRec(o, map){ const m=v=>{ if(v==null || v==='') return v; const r=map[+v]; return r===undefined ? v : r; };   // null = ahli dibuang
  if(o && typeof o==='object'){ if('who' in o) o.who=m(o.who); if('by' in o) o.by=m(o.by); if('by0' in o) o.by0=m(o.by0); if(o.p && Array.isArray(o.p)) o.p=o.p.map(m); } return o; }
function syFamUnion(R){ const FK='o:family', Rs=R.state, Rm=R.mt; if(!Rs[FK]) return;
  let RF; try{ RF=JSON.parse(Rs[FK]); }catch(e){ return; } if(!Array.isArray(RF)) return;
  const LF=S.family||[], rt=Rm[FK]||0, lt=SY.mt[FK]||0, defF=SY_DEFFLAT[FK];
  const lDef=JSON.stringify(LF)===defF, rDef=JSON.stringify(RF)===defF;
  let rWins = rt>lt || (rt===lt && lDef && !rDef);
  // susunan: utamakan senarai yang meletakkan ketua keluarga di atas (biasanya telefon ketua) — lebih mudah difahami semua
  const BOTH=[...LF, ...RF]; const hd = () => { const h=(S.headName||'').trim().toLowerCase(); if(h) return h; const f=BOTH.find(x=>x && !x.kid && x.g==='m' && syNm(x)) || BOTH.find(x=>x && !x.kid && syNm(x)); return syNm(f); };   // ketua dikira dari KEDUA-DUA senarai
  if(!lDef && !rDef){ const lF=syNm(LF[0])===hd(LF) && !!hd(LF), rF=syNm(RF[0])===hd(RF) && !!hd(RF); if(lF!==rF) rWins=rF; }
  // nama yang dibuang / digabung / ditukar di mana-mana telefon (S.famGone, disync): jangan dimasukkan semula
  const G=Object.assign({}, S.famGone||{}); for(const k of Object.keys(Rs)){ const sg=k.split(SEP); if(sg.length===2 && sg[0]==='o:famGone'){ try{ const v=JSON.parse(Rs[k]), n=sg[1].slice(2); if(!G[n] || (v.at||0)>(G[n].at||0)) G[n]=v; }catch(e){} } }
  S.famGone=G; for(const n in G){ const key='o:famGone'+SEP+'o:'+n; Rs[key]=JSON.stringify(G[n]); Rm[key]=Math.max(Rm[key]||0, SY.mt[key]||0); }   // gelung biasa tidak boleh memulihkan rekod lama
  const gone = f => { const n=syNm(f), g=G[n]; return !!(g && !g.back && (g.to||'').trim().toLowerCase()!==n); };   // 'to' menunjuk diri sendiri = bukan dibuang
  // ke mana nama yang dibuang pergi (ikut rantai A→B→C, had 6 langkah)
  const follow = n => { let x=n, k=0; while(G[x] && !G[x].back && G[x].to && k++<6){ const y=G[x].to.trim().toLowerCase(); if(!y || y===x) break; x=y; } return x; };
  // telefon baru (skrin keluarga, masa -1) menerima senarai keluarga sebenar: jangan tambah nama yang hanya ditaip di telefon baru
  const lowL = lt<0 && RF.some(f=>syNm(f)), lowR = rt<0 && LF.some(f=>syNm(f));
  if(lowL) rWins=true; if(lowR) rWins=false;
  const W0=rWins?RF:LF, X0=rWins?LF:RF, W=W0.filter(f=>!gone(f)), X=(lowL||lowR)?[]:X0.filter(f=>!gone(f)), res=[];
  W.forEach(f=>{ const n=syNm(f); if(n && res.some(g=>syNm(g)===n)) return; res.push(Object.assign({}, f)); });   // nama sama dua kali dalam satu senarai → satu
  X.forEach((f,i)=>{ const n=syNm(f); if(n){ if(res.some(g=>syNm(g)===n)) return;
      if(res[i] && !syNm(res[i])){ res[i]=Object.assign({}, f); return; }   // tempat kosong (nama belum diisi) pada kedudukan sama
      res.push(Object.assign({}, f)); } });
  { const h=hd(), k=res.findIndex(g=>syNm(g)===h); if(h && k>0){ const [m]=res.splice(k,1); res.unshift(m); } }   // ketua sentiasa di atas
  const near = f => { const n=syNm(f), w=n.split(/\s+/).slice(0,2).join(' '); if(w.split(' ').length<2) return -1; return res.findIndex(g=>{ const m=syNm(g); return m && m!==n && (m.startsWith(w) || n.startsWith(m.split(/\s+/).slice(0,2).join(' '))) && (g.g||'')===(f.g||'') && !!g.kid===!!f.kid; }); };
  const mapOf = A => A.map((f,i)=>{ let n=syNm(f); if(n && gone(f)){ const to=follow(n); let k=to && to!==n ? res.findIndex(g=>syNm(g)===to) : -1; if(k<0) k=near(f); return k<0 ? null : k; }
    if(n){ const k=res.findIndex(g=>syNm(g)===n); return k<0 ? (i<res.length ? i : null) : k; } return i<res.length ? i : null; });
  const mL=mapOf(LF), mR=mapOf(RF), idL=mL.every((v,i)=>v===i), idR=mR.every((v,i)=>v===i);
  const names = A => A.map(syNm).join('|');
  if(idL && idR && names(res)===names(LF) && names(res)===names(RF)) return;   // orang & susunan sama: gabung biasa (terbaru menang)
  // tilawah: orang yang sama dengan id berbeza → satukan di bawah id dalam senarai bersama
  const idRen = (A, map) => { const ren={}; A.forEach((f,i)=>{ const k=map[i]; if(k!=null && f && f.id && res[k] && res[k].id && res[k].id!==f.id) ren[f.id]=res[k].id; }); return ren; };
  const renL=idRen(LF, mL), renR=idRen(RF, mR);
  // pihak tempatan
  const before=syFlat(S);
  if(!idL){ (S.money||[]).forEach(x=>syMapRec(x, mL)); (S.duit||[]).forEach(x=>syMapRec(x, mL)); (S.salam||[]).forEach(x=>syMapRec(x, mL));
    if(S.ckWho) for(const k in S.ckWho){ const v=mL[+S.ckWho[k]]; if(v===null) delete S.ckWho[k]; else if(v!=null) S.ckWho[k]=v; }
    if(S.ckNa) for(const k in S.ckNa){ const v=S.ckNa[k]; if(v && v.p) syMapRec(v, mL); }
    if(S.head!=null && mL[+S.head]!=null) S.head=mL[+S.head]; if(S.me!=null && mL[+S.me]!=null) S.me=mL[+S.me];
    (S.vtMap=S.vtMap||[]).push(mL); }
  const P=(S.til&&S.til.p)||{}; for(const [a,b] of Object.entries(renL)){ if(!P[a]) continue;
    if(!P[b]) P[b]=P[a]; else { const x=P[a], y=P[b]; y.log=[...(y.log||[]), ...(x.log||[]).filter(e=>!(y.log||[]).some(z=>JSON.stringify(z)===JSON.stringify(e)))]; y.pos=Math.max(y.pos||0, x.pos||0); y.kh=[...(y.kh||[]), ...(x.kh||[])]; }
    delete P[a]; }
  S.family=res.map(f=>Object.assign({}, f));
  const after=syFlat(S), t=Date.now(); for(const p of new Set([...Object.keys(before), ...Object.keys(after)])) if(before[p]!==after[p]) SY.mt[p]=Math.max(t, (SY.mt[p]||0)+1);
  if(!(typeof CL!=='undefined' && CL.merging)) SY.dirtyAt=t;   // dalam Sync sekarang: dihantar terus, bukan 'belum di-sync'
  if(JSON.stringify(res)!==JSON.stringify(RF)) SY.mt[FK]=Math.max(t, rt+1, lt+1);   // telefon lain perlu senarai bersama ini
  // pihak luar (dalam R)
  for(const k of Object.keys(Rs)){ const sg=k.split(SEP), top=sg[0];
    if(!idR && (top==='o:money' || top==='o:duit' || top==='o:salam') && sg.length===2){ try{ Rs[k]=JSON.stringify(syMapRec(JSON.parse(Rs[k]), mR)); }catch(e){} }
    else if(!idR && top==='o:ckWho' && sg.length===2){ const v=mR[+JSON.parse(Rs[k])]; if(v!=null) Rs[k]=JSON.stringify(v); }
    else if(!idR && top==='o:ckNa' && sg.length===2){ try{ Rs[k]=JSON.stringify(syMapRec(JSON.parse(Rs[k]), mR)); }catch(e){} }
    else if(!idR && k==='o:head'){ const v=mR[+JSON.parse(Rs[k])]; if(v!=null) Rs[k]=JSON.stringify(v); }
    else if(top==='o:til' && sg[1]==='o:p' && sg[2] && renR[sg[2].slice(2)]){ const nk=[sg[0], sg[1], 'o:'+renR[sg[2].slice(2)], ...sg.slice(3)].join(SEP);
      if(!(nk in Rs)) Rs[nk]=Rs[k]; if(Rm[k]) Rm[nk]=Math.max(Rm[nk]||0, Rm[k]); delete Rs[k]; delete Rm[k]; } }
  Rs[FK]=JSON.stringify(res); Rm[FK]=SY.mt[FK]||0; }
function syMerge(R0){ const R=syNormalize(R0); syFamUnion(R); const L0=syFlat(S), Rm=R.mt||{}, Rs=R.state||{}, n={got:0, del:0, box:false};
  const paths=new Set([...Object.keys(L0), ...Object.keys(Rs), ...Object.keys(Rm)]);
  const doaM=['o:doa','o:m'].join(SEP), doaC=['o:doa','o:c'].join(SEP);
  // peti Kiriman doa: satu unit (kunci + tarikh cipta). Kalau berbeza: kekalkan yang dicipta dahulu (jika kedua-dua tarikh diketahui),
  // jika tidak kekalkan peti sendiri. Peti yang satu lagi disimpan dalam doaOld dan terus diambil kiriman barunya (doaSync).
  const lm=L0[doaM]&&JSON.parse(L0[doaM]), rm=Rs[doaM]&&JSON.parse(Rs[doaM]);
  const lc=L0[doaC]?JSON.parse(L0[doaC]):'', rc=Rs[doaC]?JSON.parse(Rs[doaC]):'';
  const keepOld = m => { S.doaOld=S.doaOld||[]; if(m && !S.doaOld.some(o=>o&&o.m===m)) S.doaOld.push({m}); };
  if(lm && rm && lm!==rm){ if(lc && rc && rc<lc){ keepOld(lm); S.doa.m=rm; S.doa.c=rc; n.box=true; } else keepOld(rm); }
  paths.delete(doaM); paths.delete(doaC);
  if(!lm && rm){ S.doa.m=rm; if(rc) S.doa.c=rc; n.got++; }
  const touched=new Set();
  for(const p of paths){ const segs=p.split(SEP); if(syIsLocal(segs)) continue;
    const lt=SY.mt[p]||0, rt=Rm[p]||0, lHas=p in L0, rHas=p in Rs;
    let useR;
    if(rt>lt) useR=true; else if(rt<lt) useR=false;
    else useR = rHas && (!lHas || (L0[p]===SY_DEFFLAT[p] && Rs[p]!==SY_DEFFLAT[p]));   // seri: ambil yang bukan nilai asal
    if(!useR) continue;
    if(rHas){ if(L0[p]!==Rs[p]){ sySet(segs, Rs[p], false); n.got++; touched.add(segs[0]); } }
    else if(lHas && rt){ sySet(segs, null, true); n.del++; touched.add(segs[0]); }
    if(rt) SY.mt[p]=rt; }
  for(const k of Object.keys(DEF)) if(S[k]==null) S[k]=structuredClone(DEF[k]);
  // susun semula senarai yang ada masa (belanja, tempat jumpa…)
  for(const t of touched){ const k=t.slice(2), v=S[k]; if(Array.isArray(v) && v.length && v.every(x=>x && x.at)) v.sort((a,b)=>String(a.at).localeCompare(String(b.at))); }
  SY_PREV=syFlat(S); save(); SY_PREV=syFlat(S); sySave(); return n; }

/* ---------- dokumen dalam fail sync ---------- */
async function syVaultPack(){ if(!VT.key || !VT.idx) return null; const docs=VT.idx.docs.map(d=>Object.assign({}, d, {whoName: d.who===VT_SHARED?'':famName(+d.who)}));
  const blobs={}; for(const d of docs){ for(const p of d.pages) blobs[p.id]=vtB64(await vtGetBlob(p.id)); if(d.face) try{ blobs[d.face]=vtB64(await vtGetBlob(d.face)); }catch(e){} }
  return {docs, blobs, del:VT.idx.del||{}}; }
async function syVaultMerge(V){ const n={added:0, updated:0, removed:0}; VT.idx.del=VT.idx.del||{};
  for(const [id,t] of Object.entries(V.del||{})){ if((VT.idx.del[id]||0)<t) VT.idx.del[id]=t; const mine=VT.idx.docs.find(x=>x.id===id);
    if(mine && (mine.at||0)<t){ for(const p of mine.pages) await vtDel('b:'+p.id).catch(()=>{}); VT.idx.docs=VT.idx.docs.filter(x=>x.id!==id); n.removed++; } }
  for(const d of V.docs||[]){ await new Promise(r=>setTimeout(r,0));   // beri peluang skrin bergerak antara dokumen
    if((VT.idx.del[d.id]||0)>=(d.at||0)) continue; const mine=VT.idx.docs.find(x=>x.id===d.id);
    if(mine && (mine.at||0)>=(d.at||0)) continue;
    let who=String(d.who); if(d.whoName){ const i=vtWhoByName(d.whoName); who = i>=0 ? String(i) : VT_SHARED; }   // ikut nama, bukan indeks telefon lain
    if(who!==VT_SHARED && !S.family[+who]) who=VT_SHARED;
    if(who===VT_SHARED && d.whoName && VT_PERSONAL.has(d.type)){ const i=vtMatchName(vtDocName(d)); if(i>=0) who=String(i); }
    const pages=[]; for(const p of d.pages){ if(!V.blobs[p.id]) continue; const id=await vtPutBlob(vtUnb64(V.blobs[p.id])); pages.push({id, mime:p.mime, lbl:p.lbl}); }
    const face = d.face && V.blobs[d.face] ? await vtPutBlob(vtUnb64(V.blobs[d.face])) : null;
    const doc={id:d.id, who, type:d.type, label:d.label, exp:d.exp, note:d.note, at:d.at, pages, ocr:d.ocr||null, data:d.data||[], face};
    if(mine){ for(const p of mine.pages) await vtDel('b:'+p.id).catch(()=>{}); Object.assign(mine, doc); n.updated++; } else { VT.idx.docs.push(doc); n.added++; } }
  await vtSaveIdx(); return n; }

/* ---------- fail ---------- */
function syDevName(){ if(SY.name) return SY.name; const ua=navigator.userAgent, pad=/iPad/.test(ua)||(/Macintosh/.test(ua)&&navigator.maxTouchPoints>1);
  const kind = pad?'iPad':/iPhone/.test(ua)?'iPhone':/Android/.test(ua)?'Android':T(L('Peranti','Device')); const nm=famName(S.me); return nm?`${kind} ${nm}`:kind; }
async function syExport(pass, withDocs){ syncTrack();
  const payload={v:1, dev:SY.dev, name:syDevName(), at:new Date().toISOString(), state:syFlat(S), mt:SY.mt, vault: withDocs ? await syVaultPack() : null};
  const salt=vtRand(16), k=await vtPassKey(pass, salt, VT_ITER); const box=await vtSeal(k, vtEncTxt.encode(JSON.stringify(payload)), SY_MAGIC);
  const head=vtEncTxt.encode(SY_MAGIC+'\n'+JSON.stringify({salt:vtB64(salt), iter:VT_ITER, iv:vtB64(box.iv)})+'\n');
  const out=new Uint8Array(head.length+box.ct.length); out.set(head,0); out.set(box.ct, head.length);
  const stamp=new Date().toISOString().slice(0,16).replace('T',' ').replace(':','.');
  return new File([out], `Jejak Umrah sync ${syDevName().replace(/[^\p{L}\p{N} _.-]+/gu,' ').trim()} ${stamp}.jejak`, {type:'application/octet-stream'}); }
async function syRead(file, pass){ const buf=new Uint8Array(await file.arrayBuffer()); const n1=buf.indexOf(10), n2=buf.indexOf(10, n1+1);
  if(n1<0 || n2<0) throw new Error('format'); const magic=vtDecTxt.decode(buf.slice(0,n1));
  if(magic!==SY_MAGIC) throw new Error(magic==='JEJAKVAULT1'?'vault':'format');
  const h=JSON.parse(vtDecTxt.decode(buf.slice(n1+1,n2))); const k=await vtPassKey(pass, vtUnb64(h.salt), h.iter);
  try{ return JSON.parse(vtDecTxt.decode(await vtOpen(k, {iv:vtUnb64(h.iv), ct:buf.slice(n2+1)}, SY_MAGIC))); }catch(e){ throw new Error('pass'); } }
async function syMagic(file){ const b=new Uint8Array(await file.slice(0,12).arrayBuffer()); return vtDecTxt.decode(b).split('\n')[0]; }

/* ---------- skrin ---------- */
const SYX = { file:null, data:null };
function syAgo(iso){ if(!iso) return T(L('belum pernah','never')); const m=Math.round((Date.now()-new Date(iso))/60000);
  if(m<1) return T(L('baru tadi','just now')); if(m<60) return T(L(`${m} minit lalu`,`${m} min ago`)); if(m<1440) return T(L(`${Math.round(m/60)} jam lalu`,`${Math.round(m/60)} h ago`)); return fmtD(iso.slice(0,10),false); }
VIEWS.sync = () => { const last=Object.values(SY.last).sort((a,b)=>b.at.localeCompare(a.at));
  return hdr(T(L('Sync peranti','Sync devices')), T(L('iPhone, iPad & telefon isteri · melalui AirDrop / WhatsApp · tanpa pelayan','iPhone, iPad & spouse\'s phone · via AirDrop / WhatsApp · no server'))) + `
  <div class="card">
    <div class="small muted">${T(L('Nama peranti ini','This device'))}</div>
    <div class="row" style="gap:8px;align-items:center"><input id="syName" class="vtin" style="flex:1" value="${esc(syDevName())}" maxlength="30"></div>
    <button class="btn block" id="sySend" style="margin-top:6px">${ic('up',16)} ${T(L('Hantar ke peranti lain','Send to another device'))}</button>
    <button class="btn ghost block" id="syRecvBtn" style="margin-top:8px">${ic('dl',16)} ${T(L('Terima dari peranti lain','Receive from another device'))}</button>
    <div class="small muted" style="margin-top:10px">${T(L('Terakhir hantar:','Last sent:'))} <b>${esc(syAgo(SY.sent))}</b></div>
    ${last.map(x=>`<div class="small muted">${T(L('Terima dari','Received from'))} <b>${esc(x.name)}</b>: ${esc(syAgo(x.at))}</div>`).join('')}
  </div>
  ${sec(T(L('Cara guna','How to use')))}
  <div class="card small systeps">
    <div><b>1.</b> ${T(L('Di peranti yang ada perubahan terbaru, tekan <b>Hantar ke peranti lain</b> → pilih AirDrop (atau WhatsApp / simpan ke Files).','On the device with the latest changes, tap <b>Send to another device</b> → choose AirDrop (or WhatsApp / save to Files).'))}</div>
    <div><b>2.</b> ${T(L('Di peranti lain: Jejak Umrah › Lagi › Sync peranti › <b>Terima dari peranti lain</b> → pilih fail .jejak → kata laluan keluarga.','On the other device: Jejak Umrah › More › Sync devices › <b>Receive</b> → pick the .jejak file → family password.'))}</div>
    <div><b>3.</b> ${T(L('Untuk 3 peranti: iPhone → iPad → telefon isteri, kemudian hantar balik dari telefon isteri ke iPhone (dan iPad). Setiap item yang paling baru dikekalkan; tick, belanja dan dokumen dari semua peranti digabungkan.','For 3 devices: iPhone → iPad → spouse\'s phone, then send back from her phone to the iPhone (and iPad). The newest version of each item wins; ticks, spending and documents from all devices are combined.'))}</div>
    <div class="muted">${T(L('Tidak disync: bahasa, tema, dan "siapa saya" — setiap peranti tetapkan sendiri. Jika peranti tiada AirDrop, hantar melalui WhatsApp.','Not synced: language, theme and "who am I" — each device sets its own.'))}</div>
  </div>
  <div class="small muted vtnote">${ic('lock',14)} ${T(L('Fail .jejak disulitkan dengan kata laluan keluarga (sekurang-kurangnya 8 aksara). Beritahu isteri kata laluan secara bersemuka, bukan dalam mesej yang sama dengan fail.','The .jejak file is encrypted with a family password (at least 8 characters). Tell your spouse the password in person, not in the same message as the file.'))}
    ${SY.pass?` <button class="mini" id="syForget">${T(L('Lupakan kata laluan di peranti ini','Forget password on this device'))}</button>`:''}</div>
  ${footer()}`; };

function sySendSheet(){ const hasVault=!!(VT.idx&&VT.idx.docs.length) || null;
  openSheet(`<div class="h2" style="margin-top:0">${T(L('Hantar ke peranti lain','Send to another device'))}</div>
   <p class="small">${T(L('Semua data app (progress, checklist, belanja, budget, tetapan, peti doa) dibungkus dalam satu fail bersulit.','All app data (progress, checklist, spending, budget, settings, doa box) goes into one encrypted file.'))}</p>
   <label class="sychk"><input type="checkbox" id="syDocs" checked> ${T(L('Sertakan Simpanan dokumen','Include document vault'))}</label>
   <div id="syPinBox">${!VT.key?`<div class="small muted">${T(L('Masukkan PIN Simpanan dokumen untuk sertakan dokumen (biar kosong jika tiada).','Enter the vault PIN to include documents (leave empty if none).'))}</div>${vtPinPad('syPin')}`:''}</div>
   ${SY.pass?`<div class="small muted">${T(L('Kata laluan keluarga yang diingat akan digunakan.','The remembered family password will be used.'))} <button class="mini" id="syNewPass">${T(L('Tukar','Change'))}</button></div>`:syPassFields(true)}
   <div class="vterr" id="vtErr"></div><button class="btn block" id="syGo">${ic('up',16)} ${T(L('Sediakan & kongsi','Prepare & share'))}</button>`); }
function syPassFields(confirm){ return `<input id="syP1" class="vtin" type="password" autocomplete="new-password" placeholder="${T(L('Kata laluan keluarga (≥ 8 aksara)','Family password (≥ 8 characters)'))}">
   ${confirm?`<input id="syP2" class="vtin" type="password" autocomplete="new-password" placeholder="${T(L('Ulang kata laluan','Repeat password'))}">`:''}
   <label class="sychk"><input type="checkbox" id="syRem" checked> ${T(L('Ingat kata laluan di peranti ini','Remember password on this device'))}</label>`; }

function syRecvSheet(){ openSheet(`<div class="h2" style="margin-top:0">${T(L('Terima dari peranti lain','Receive from another device'))}</div><p class="small">${esc(SYX.file.name)}</p>
   ${SY.pass?`<div class="small muted">${T(L('Menggunakan kata laluan keluarga yang diingat.','Using the remembered family password.'))}</div>`:syPassFields(false)}
   <div class="vterr" id="vtErr"></div><button class="btn block" id="syOpen">${ic('lock',16)} ${T(L('Buka fail','Open file'))}</button>`);
  if(SY.pass) setTimeout(()=>{ const b=$('#syOpen'); b && b.click(); }, 50); }
async function syPreview(){ const d=SYX.data, L0=syFlat(S); let newer=0; for(const p in d.state) if(L0[p]!==d.state[p] && (d.mt[p]||0)>=(SY.mt[p]||0)) newer++;
  const vd=d.vault ? d.vault.docs.length : 0, needPin = vd && !VT.key, hasMeta = needPin ? !!(await vtGet('meta').catch(()=>null)) : true;
  openSheet(`<div class="h2" style="margin-top:0">${T(L('Gabung data','Merge data'))}</div>
   <div class="card small" style="margin:6px 0"><div>${T(L('Dari','From'))}: <b>${esc(d.name)}</b> · ${esc(syAgo(d.at))}</div><div>${T(L('Item yang lebih baru / baru','Newer / new items'))}: <b>${newer}</b></div><div>${T(L('Dokumen dalam fail','Documents in file'))}: <b>${vd}</b></div></div>
   ${needPin?`<div class="small muted">${hasMeta?T(L('Masukkan PIN Simpanan dokumen peranti ini untuk terima dokumen:','Enter this device\'s vault PIN to receive the documents:')):T(L('Cipta PIN 6 digit untuk Simpanan dokumen di peranti ini:','Create a 6-digit vault PIN on this device:'))}</div>${vtPinPad('syRPin')}${hasMeta?'':vtPinPad('syRPin2',T(L('Ulang PIN','Repeat PIN')))}`:''}
   <div class="small muted">${T(L('Perubahan di peranti ini yang lebih baru tidak akan ditimpa.','Newer changes on this device will not be overwritten.'))}</div>
   <div class="vterr" id="vtErr"></div><button class="btn block" id="syMerge" data-meta="${hasMeta?1:0}">${ic('check',16)} ${T(L('Gabung sekarang','Merge now'))}</button>`); }

document.addEventListener('click', async e=>{ const q=s=>e.target.closest(s);
  if(q('#sySend')){ const nm=$('#syName'); if(nm){ SY.name=nm.value.trim().slice(0,30); sySave(); } return sySendSheet(); }
  if(q('#syNewPass')){ SY.pass=''; sySave(); return sySendSheet(); }
  if(q('#syForget')){ SY.pass=''; sySave(); toast(T(L('Kata laluan dilupakan','Password forgotten'))); return render(); }
  if(q('#syGo')){ const btn=q('#syGo'); let pass=SY.pass;
    if(!pass){ const a=$('#syP1').value, b=$('#syP2')?$('#syP2').value:a; if(a.length<8) return vtErr(T(L('Kata laluan mesti sekurang-kurangnya 8 aksara.','Password must be at least 8 characters.'))); if(a!==b) return vtErr(T(L('Kata laluan tidak sama.','Passwords do not match.'))); pass=a; if($('#syRem').checked){ SY.pass=a; sySave(); } }
    let withDocs=$('#syDocs').checked; const pin=$('#syPin')?$('#syPin').value:'';
    if(withDocs && !VT.key){ if(pin){ const r=await vtUnlock(pin); if(r!=='ok') return vtErr(T(L('PIN Simpanan dokumen salah.','Wrong vault PIN.'))); } else withDocs=false; }
    btn.disabled=true; btn.textContent=T(L('Menyulitkan…','Encrypting…'));
    try{ const f=await syExport(pass, withDocs); SYX.lastFile=f; SY.sent=new Date().toISOString(); sySave(); closeSheet(); const r=await vtShareFiles([f], APP_NAME);
      toast(r==='download'?T(L('Fail sync dimuat turun','Sync file downloaded')):T(L('Fail sync sedia','Sync file ready'))); render(); }
    catch(err){ console.error(err); btn.disabled=false; vtErr(T(L('Gagal menyediakan fail.','Could not prepare the file.'))); } return; }
  if(q('#syOpen') && SYX.file){ const pass=SY.pass || ($('#syP1')&&$('#syP1').value) || ''; const ob=q('#syOpen'); if(ob.disabled) return; ob.disabled=true; ob.innerHTML=T(L('Sedang membuka… (fail besar mungkin ambil masa)','Opening… (large files may take a while)'));
    await new Promise(r=>setTimeout(r,60));
    try{ SYX.data=await syRead(SYX.file, pass); if(!SY.pass && $('#syRem') && $('#syRem').checked){ SY.pass=pass; sySave(); } return syPreview(); }
    catch(err){ ob.disabled=false; ob.innerHTML=T(L('Buka fail','Open file')); if(err.message==='pass' && SY.pass){ SY.pass=''; sySave(); return syRecvSheet(); }
      vtErr(err.message==='pass'?T(L('Kata laluan salah.','Wrong password.')) : err.message==='vault'?T(L('Ini fail dokumen sahaja — terima di Simpanan dokumen.','This is a documents-only file — receive it in the document vault.')) : T(L('Fail ini bukan fail sync Jejak Umrah.','Not a Jejak Umrah sync file.'))); } return; }
  if(q('#syMerge') && SYX.data){ const btn=q('#syMerge'), d=SYX.data; let vn=null;
    if(d.vault && d.vault.docs.length){
      if(!VT.key){ const p1=$('#syRPin').value; if(!vtPinOk(p1)) return vtErr(T(L('PIN mesti 6 digit.','PIN must be 6 digits.')));
        if(btn.dataset.meta==='1'){ const r=await vtUnlock(p1); if(r!=='ok') return vtErr(T(L('PIN salah.','Wrong PIN.'))); }
        else { if(p1!==$('#syRPin2').value) return vtErr(T(L('PIN tidak sama.','PINs do not match.'))); await vtSetup(p1); } } }
    btn.disabled=true; btn.textContent=T(L('Menggabung…','Merging…'));
    const first=!S.family.some(f=>f && f.n);
    const n=syMerge(d); if(d.vault && VT.key) vn=await syVaultMerge(d.vault); if(typeof clSync==='function' && clAuto()) setTimeout(()=>clSync('boot'), 500);
    SY.last[d.dev]={name:d.name, at:new Date().toISOString()}; sySave(); SYX.data=null; SYX.file=null;
    if(typeof applyPrefs==='function') applyPrefs();
    const msg=T(L(`Digabung: ${n.got} item dikemas kini${n.del?`, ${n.del} dipadam`:''}${vn?`, dokumen +${vn.added}/${vn.updated} dikemas kini`:''}.`,`Merged: ${n.got} items updated${n.del?`, ${n.del} removed`:''}${vn?`, documents +${vn.added}/${vn.updated} updated`:''}.`));
    if(first && S.family.filter(f=>f.n).length>1){ openSheet(`<div class="h2" style="margin-top:0">${T(L('Siapa anda di peranti ini?','Who are you on this device?'))}</div><p class="small">${esc(msg)}</p><div class="chips">${S.family.map((f,i)=>`<button class="chip ${S.me===i?'on':''}" data-syme="${i}">${esc(famName(i))}</button>`).join('')}</div>`); }
    else { closeSheet(); toast(msg); }
    if(n.box) setTimeout(()=>toast(T(L('Peti Kiriman doa diselaraskan ke peti yang dibuat dahulu.','Doa box aligned to the earlier box.'))), 2600);
    render(); return; }
  const me=q('[data-syme]'); if(me){ profSet(+me.dataset.syme); closeSheet(); toast(T(L('Disimpan','Saved'))); render(); return; }
});
document.addEventListener('change', async e=>{ if(e.target.id!=='syFile') return; const f=e.target.files&&e.target.files[0]; e.target.value=''; if(!f) return; SYX.file=f; syRecvSheet(); });

/* "Terima": buka sheet dahulu — pemilih fail hanya dibuka dengan ketikan kedua yang disengajakan (elak terbuka sendiri) */
document.addEventListener('click', e=>{ if(!e.target.closest || !e.target.closest('#syRecvBtn')) return;
  openSheet(`<div class="h2" style="margin-top:0">${T(L('Terima dari peranti lain','Receive from another device'))}</div>
    <p class="small">${T(L('Pilih fail <b>.jejak</b> yang diterima melalui AirDrop / WhatsApp (biasanya dalam Files › Downloads, atau folder WhatsApp).','Choose the <b>.jejak</b> file received via AirDrop / WhatsApp (usually in Files › Downloads, or the WhatsApp folder).'))}</p>
    <label class="btn block">${ic('dl',16)} ${T(L('Pilih fail .jejak','Choose .jejak file'))}<input type="file" id="syFile" accept=".jejak,application/octet-stream" hidden></label>
    <button class="btn ghost block" data-profno="1" style="margin-top:8px">${T(L('Batal','Cancel'))}</button>`); });
