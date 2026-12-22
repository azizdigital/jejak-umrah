/* ============ BUDGET MAKKAH & MADINAH: cadangan wang saku (pakej fullboard) ============
   Setiap baris = harga seunit (SAR) × bilangan × (hari) × (orang). 3 tahap: Jimat / Sederhana / Selesa.
   Pengguna boleh ubah harga, bilangan atau keluarkan baris (S.budget.ov). Dibanding dengan Belanja (S.money).
   Harga ialah anggaran umum 2026 untuk jemaah Malaysia — bukan harga rasmi. */

const BUD_TIERS = [['low',L('Jimat','Thrifty')],['mid',L('Sederhana','Moderate')],['high',L('Selesa','Comfortable')]];
const BUD_TI = {low:0, mid:1, high:2};
const BUD_CATS = [
  ['food', L('Makan ringan & minuman','Snacks & drinks'), ['food']],
  ['trans',L('Pengangkutan & ziarah pilihan','Transport & optional trips'), ['trans','ticket']],
  ['gift', L('Ole-ole & kurma','Souvenirs & dates'), ['gift','dates']],
  ['other',L('Lain-lain','Other'), ['sedekah','other']]];
/* per: pd = seorang sehari · ps = seorang (sepanjang di bandar itu) · fam = sekeluarga · fd = sekeluarga sehari · ad = setiap dewasa · male = lelaki dewasa
   kf = faktor kanak-kanak (makan/minum dikira separuh) */
const BUD_ITEMS = [
  {id:'kopi-mk', cat:'food', city:'makkah', t:L('Kopi / teh','Coffee / tea'), u:L('cawan','cup'), p:[5,10,16], n:[1,2,2], per:'pd', kf:.5},
  {id:'air-mk',  cat:'food', city:'makkah', t:L('Air mineral & jus','Water & juice'), u:L('botol','bottle'), p:[2,4,6], n:[2,2,3], per:'pd', kf:.5},
  {id:'snek-mk', cat:'food', city:'makkah', t:L('Snek, aiskrim, roti','Snacks, ice cream, bread'), u:L('kali','time'), p:[5,8,12], n:[1,1,2], per:'pd', kf:.5},
  {id:'luar-mk', cat:'food', city:'makkah', t:L('Makan luar (Al Baik, nasi mandy)','Eating out (Al Baik, mandi rice)'), u:L('hidangan','meal'), p:[15,25,40], n:[1,2,4], per:'ps', kf:.5},
  {id:'kopi-md', cat:'food', city:'madinah', t:L('Kopi / teh','Coffee / tea'), u:L('cawan','cup'), p:[5,10,16], n:[1,2,2], per:'pd', kf:.5},
  {id:'air-md',  cat:'food', city:'madinah', t:L('Air mineral & jus','Water & juice'), u:L('botol','bottle'), p:[2,4,6], n:[2,2,3], per:'pd', kf:.5},
  {id:'snek-md', cat:'food', city:'madinah', t:L('Snek, aiskrim, roti','Snacks, ice cream, bread'), u:L('kali','time'), p:[5,8,12], n:[1,1,2], per:'pd', kf:.5},
  {id:'luar-md', cat:'food', city:'madinah', t:L('Makan luar (Al Baik, nasi mandy)','Eating out (Al Baik, mandi rice)'), u:L('hidangan','meal'), p:[15,25,40], n:[1,2,4], per:'ps', kf:.5},

  {id:'bas-mk',  cat:'trans', city:'makkah', t:L('Bas Makkah ke Haram','Makkah bus to the Haram'), u:L('perjalanan','trip'), p:[4,4,4], n:[6,2,0], per:'ps', kf:1},
  {id:'teksi-mk',cat:'trans', city:'makkah', t:L('Teksi / Careem (pasar, hotel ⇄ Haram)','Taxi / Careem (market, hotel ⇄ Haram)'), u:L('perjalanan','trip'), p:[20,30,45], n:[2,4,6], per:'fam'},
  {id:'taif',    cat:'trans', city:'makkah', t:L('Lawatan Taif 31/12 (pilihan)','Taif trip 31/12 (optional)'), u:L('orang','person'), p:[150,175,200], n:[0,1,1], per:'ps', kf:1, note:L('Taklimat agensi: ±SR150–200 seorang, ikut bilangan peserta.','Agency briefing: ~SR150–200 per person, depending on numbers.')},
  {id:'muzium',  cat:'trans', city:'makkah', t:L('Tiket ziarah tambahan / muzium','Extra sites / museum tickets'), u:L('tiket','ticket'), p:[0,20,40], n:[0,2,3], per:'ps', kf:1},
  {id:'teksi-md',cat:'trans', city:'madinah', t:L('Teksi / Careem (Quba\', pasar)','Taxi / Careem (Quba\', market)'), u:L('perjalanan','trip'), p:[15,25,35], n:[1,3,5], per:'fam'},

  {id:'ajwa',    cat:'gift', city:'madinah', t:L('Kurma Ajwa','Ajwa dates'), u:L('kg','kg'), p:[50,80,120], n:[1,2,3], per:'fam'},
  {id:'kurma',   cat:'gift', city:'madinah', t:L('Kurma Sukkari / Safawi / Mabroom','Sukkari / Safawi / Mabroom dates'), u:L('kg','kg'), p:[25,35,50], n:[2,3,5], per:'fam'},
  {id:'coklat',  cat:'gift', city:'makkah', t:L('Coklat & kacang ole-ole','Chocolate & nuts'), u:L('kg','kg'), p:[25,35,50], n:[2,3,5], per:'fam'},
  {id:'jubah',   cat:'gift', city:'makkah', t:L('Jubah, abaya, kopiah, tudung','Thobes, abayas, caps, scarves'), u:L('helai','piece'), p:[30,60,120], n:[2,4,6], per:'fam'},
  {id:'hadiah',  cat:'gift', city:'madinah', t:L('Tasbih, sejadah kecil, minyak wangi, cenderamata','Prayer beads, small mats, perfume, keepsakes'), u:L('unit','item'), p:[5,10,20], n:[10,20,30], per:'fam'},

  {id:'sim',     cat:'other', city:'trip', t:L('SIM / eSIM data','SIM / eSIM data'), u:L('telefon','phone'), p:[50,85,150], n:[1,1,1], per:'ad'},
  {id:'dobi',    cat:'other', city:'trip', t:L('Dobi','Laundry'), u:L('helai','piece'), p:[5,8,15], n:[4,6,8], per:'ps', kf:1},
  {id:'sedekah', cat:'other', city:'trip', t:L('Sedekah','Charity'), u:L('hari','day'), p:[5,10,20], n:[1,1,1], per:'fd'},
  {id:'gunting', cat:'other', city:'makkah', t:L('Upah gunting / cukur (tahallul)','Haircut / shave (tahallul)'), u:L('umrah','umrah'), p:[10,15,25], n:[1,2,3], per:'male'},
  {id:'tip',     cat:'other', city:'trip', t:L('Sumbangan mutawwif / pemandu (pilihan)','Tip for mutawwif / driver (optional)'), u:L('orang','person'), p:[0,20,50], n:[1,1,1], per:'ad'},
  {id:'darurat', cat:'other', city:'trip', t:L('Wang kecemasan','Emergency money'), u:L('keluarga','family'), p:[200,300,500], n:[1,1,1], per:'fam', note:L('Simpan, jangan belanja — untuk ubat, kehilangan atau perubahan jadual.','Keep it aside — for medicine, losses or schedule changes.')}];

const BUD_CITY = {makkah:L('Makkah','Makkah'), madinah:L('Madinah','Madinah'), trip:L('Sepanjang trip','Whole trip')};
let BUD_OPEN = '';

function budS(){ if(!S.budget || typeof S.budget!=='object') S.budget={}; const b=S.budget; if(!BUD_TI.hasOwnProperty(b.tier)) b.tier='mid'; if(!b.ov) b.ov={}; return b; }
function budNights(city){ return (TRIP.hotels||[]).filter(h=>h.city===city).reduce((a,h)=>a+Math.max(0,Math.round((new Date(h.out)-new Date(h.in))/864e5)),0); }
function budPeople(){ const b=budS(), fam=S.family||[];
  const ad = b.ad!=null ? b.ad : Math.max(1, fam.filter(f=>!f.kid).length), kd = b.kd!=null ? b.kd : fam.filter(f=>f.kid).length;
  const ml = b.ml!=null ? b.ml : Math.min(ad, Math.max(0, fam.filter(f=>!f.kid && f.g!=='f').length || 1));
  const dm = b.dm!=null ? b.dm : budNights('makkah'), dd = b.dd!=null ? b.dd : budNights('madinah');
  return {ad, kd, ml, dm, dd}; }
function budDays(city, P){ return city==='makkah' ? P.dm : city==='madinah' ? P.dd : P.dm+P.dd; }
const sar = v => 'SR ' + Math.round(v).toLocaleString('en-US');
const rmOf = v => 'RM ' + Math.round(v*(+S.rate||1.1)).toLocaleString('en-US');

/* satu baris: harga, bilangan, pendarab & formula yang boleh dibaca */
function budLine(it, P){ const b=budS(), ti=BUD_TI[b.tier], ov=b.ov[it.id]||{};
  const p = ov.p!=null ? +ov.p : it.p[ti], n = ov.n!=null ? +ov.n : it.n[ti], off = !!ov.off;
  const ppl = P.ad + P.kd*(it.kf!=null?it.kf:1), days = budDays(it.city, P);
  let mult=1; const parts=[`SR ${p} × ${n} ${T(it.u)}`];
  const pplTxt = () => `${+ppl.toFixed(1)} ${T(L('orang','people'))}${P.kd&&it.kf!=null&&it.kf!==1?` (${T(L('kanak-kanak separuh','children half'))})`:''}`;
  if(it.per==='pd'){ mult=days*ppl; parts.push(`${days} ${T(L('hari','days'))}`, pplTxt()); }
  else if(it.per==='ps'){ mult=ppl; parts.push(pplTxt()); }
  else if(it.per==='fd'){ mult=days; parts.push(`${days} ${T(L('hari','days'))}`); }
  else if(it.per==='ad'){ mult=P.ad; parts.push(`${P.ad} ${T(L('dewasa','adults'))}`); }
  else if(it.per==='male'){ mult=P.ml; parts.push(`${P.ml} ${T(L('lelaki','men'))}`); }
  const amt = off ? 0 : p*n*mult;
  return {it, p, n, off, amt, custom: ov.p!=null||ov.n!=null||off, f: parts.join(' × ')}; }

function budCompute(){ const P=budPeople(), lines=BUD_ITEMS.map(it=>budLine(it,P));
  const byCat={}, byCity={makkah:0, madinah:0, trip:0}; let tot=0;
  lines.forEach(l=>{ byCat[l.it.cat]=(byCat[l.it.cat]||0)+l.amt; byCity[l.it.city]+=l.amt; tot+=l.amt; });
  return {P, lines, byCat, byCity, tot}; }

/* belanja sebenar (rekod Belanja) dalam SAR, ikut kategori budget */
function budActual(){ const r=+S.rate||1.1, out={food:0, trans:0, gift:0, other:0}; let tot=0;
  (S.money||[]).forEach(m=>{ if(m.amanah) return; const v = m.cur==='SAR' ? +m.amt : (+m.amt)/r; const c=(BUD_CATS.find(x=>x[2].includes(m.cat))||BUD_CATS[3])[0]; out[c]+=v; tot+=v; });
  return {by:out, tot}; }

function budStep(k, v, min, max, lbl){ return `<div class="bstep"><span>${lbl}</span><div><button class="mini" data-bst="${k}|-1" aria-label="${T(L('Kurang','Less'))} ${lbl}">−</button><b class="mono">${v}</b><button class="mini" data-bst="${k}|1" aria-label="${T(L('Tambah','More'))} ${lbl}">+</button></div></div>`; }

VIEWS.budget = () => { const b=budS(), C=budCompute(), A=budActual(), P=C.P, diff=C.tot-A.tot;
  const glance = `<div class="bglance">
    <div><span>${T(L('JUMLAH BUDGET','TOTAL BUDGET'))}</span><b class="mono">${sar(C.tot)}</b><small>≈ ${rmOf(C.tot)}</small></div>
    <div><span>${T(L('BELANJA SEBENAR','ACTUAL SPENT'))}</span><b class="mono">${sar(A.tot)}</b><small>${T(L('dari rekod Belanja','from Spending log'))}</small></div>
    <div class="${diff<0?'neg':'pos'}"><span>${T(L('BEZA','DIFFERENCE'))}</span><b class="mono">${diff<0?'−':''}${sar(Math.abs(diff))}</b><small>${diff<0?T(L('melebihi budget','over budget')):T(L('baki budget','left in budget'))}</small></div></div>`;
  const table = `<div class="card btable"><table><thead><tr><th>${T(L('Kategori','Category'))}</th><th>${T(L('Budget','Budget'))}</th><th>${T(L('Sebenar','Actual'))}</th><th>${T(L('Beza','Diff.'))}</th></tr></thead><tbody>
    ${BUD_CATS.map(([k,t])=>{ const bv=C.byCat[k]||0, av=A.by[k]||0, d=bv-av; return `<tr><td>${esc(T(t))}<i class="bbar"><i style="width:${bv?Math.min(100,av/bv*100):av?100:0}%" class="${av>bv?'over':''}"></i></i></td><td class="mono">${Math.round(bv)}</td><td class="mono">${Math.round(av)}</td><td class="mono ${d<0?'neg':'pos'}">${d<0?'−':''}${Math.abs(Math.round(d))}</td></tr>`; }).join('')}
    <tr class="btot"><td>${T(L('Jumlah (SR)','Total (SR)'))}</td><td class="mono">${Math.round(C.tot)}</td><td class="mono">${Math.round(A.tot)}</td><td class="mono ${diff<0?'neg':'pos'}">${diff<0?'−':''}${Math.abs(Math.round(diff))}</td></tr></tbody></table>
    <div class="row bcity">${['makkah','madinah','trip'].map(c=>`<span><b>${esc(T(BUD_CITY[c]))}</b> ${sar(C.byCity[c])}</span>`).join('')}</div></div>`;
  const setup = `<div class="card bsetup">
    <div class="seg">${BUD_TIERS.map(([k,t])=>`<button class="${b.tier===k?'on':''}" data-btier="${k}">${esc(T(t))}</button>`).join('')}</div>
    ${budStep('ad',P.ad,1,20,T(L('Dewasa','Adults')))}${budStep('kd',P.kd,0,20,T(L('Kanak-kanak','Children')))}${budStep('ml',P.ml,0,P.ad,T(L('Lelaki dewasa (gunting)','Adult men (haircut)')))}
    ${budStep('dm',P.dm,0,30,T(L('Hari di Makkah','Days in Makkah')))}${budStep('dd',P.dd,0,30,T(L('Hari di Madinah','Days in Madinah')))}
    <div class="small muted">${T(L(`Hari diambil dari jadual hotel (Makkah ${budNights('makkah')} malam, Madinah ${budNights('madinah')} malam). Kadar 1 SAR = RM ${(+S.rate||1.1).toFixed(2)} — ubah di Belanja.`,`Days come from the hotel schedule (Makkah ${budNights('makkah')} nights, Madinah ${budNights('madinah')} nights). Rate 1 SAR = RM ${(+S.rate||1.1).toFixed(2)} — change it in Spending.`))}</div></div>`;
  const rows = BUD_CATS.map(([k,t])=>{ const ls=C.lines.filter(l=>l.it.cat===k);
    return `${sec(T(t), `<b class="mono">${sar(C.byCat[k]||0)}</b>`)}<div class="card clist blist">${ls.map(l=>{ const o=BUD_OPEN===l.it.id;
      return `<div class="brow ${l.off?'off':''} ${o?'open':''}"><button class="bhead" data-bopen="${l.it.id}" aria-expanded="${o}"><div style="flex:1;text-align:left"><b>${esc(T(l.it.t))}</b> <span class="tag">${esc(T(BUD_CITY[l.it.city]))}</span>${l.custom?` <span class="tag cus">${T(L('diubah','edited'))}</span>`:''}<div class="small muted mono">${l.off?T(L('Tidak dimasukkan','Not included')):esc(l.f)}</div></div><b class="mono">${sar(l.amt)}</b></button>
       ${o?`<div class="bedit"><label>${T(L('Harga seunit (SR)','Unit price (SR)'))}<input inputmode="decimal" data-bp="${l.it.id}" value="${l.p}"></label><label>${T(L('Bilangan','Quantity'))} (${esc(T(l.it.u))})<input inputmode="decimal" data-bn="${l.it.id}" value="${l.n}"></label>
         <label class="swrow"><span>${T(L('Masukkan dalam budget','Include in budget'))}</span><input type="checkbox" data-boff="${l.it.id}" ${l.off?'':'checked'}></label>
         ${l.it.note?`<div class="small muted">${esc(T(l.it.note))}</div>`:''}${l.custom?`<button class="mini" data-breset="${l.it.id}">${ic('refresh',13)} ${T(L('Ikut tahap','Use tier value'))}</button>`:''}</div>`:''}</div>`; }).join('')}</div>`; }).join('');
  return `${hdr(T(L('Budget Makkah & Madinah','Makkah & Madinah budget')), T(L('Cadangan wang saku · pakej fullboard','Suggested pocket money · full-board package')))}
   ${glance}${typeof amBudgetCard==='function'?amBudgetCard():''}${table}
   ${sec(T(L('Tetapan budget','Budget settings')))}${setup}
   ${rows}
   <div class="warnbox small">${ic('alert',16)}<div>${T(L('Harga ialah anggaran umum (Dis 2026) dan boleh berbeza ikut kedai & musim. Makan utama sudah termasuk dalam pakej. Tekan mana-mana baris untuk ubah harga atau bilangan.','Prices are general estimates (Dec 2026) and vary by shop & season. Main meals are included in the package. Tap any row to change the price or quantity.'))}</div></div>
   <button class="btn ghost block sm" data-go="money" style="margin-top:10px">${ic('wallet',16)} ${T(L('Rekod belanja sebenar','Log actual spending'))} ›</button>
   ${footer()}`; };

document.addEventListener('click', e=>{
  const t=e.target.closest('[data-btier]'); if(t){ budS().tier=t.dataset.btier; save(); render(); return; }
  const st=e.target.closest('[data-bst]'); if(st){ const [k,d]=st.dataset.bst.split('|'); const b=budS(), P=budPeople(); const lim={ad:[1,20],kd:[0,20],ml:[0,P.ad],dm:[0,30],dd:[0,30]}[k];
    b[k]=Math.max(lim[0], Math.min(lim[1], P[k]+(+d))); if(k==='ad' && b.ml!=null) b.ml=Math.min(b.ml,b.ad); save(); render(); return; }
  const o=e.target.closest('[data-bopen]'); if(o){ BUD_OPEN = BUD_OPEN===o.dataset.bopen ? '' : o.dataset.bopen; render(); return; }
  const r=e.target.closest('[data-breset]'); if(r){ delete budS().ov[r.dataset.breset]; save(); render(); return; }
});
document.addEventListener('change', e=>{ const el=e.target, b=()=>budS();
  const set=(id,k,v)=>{ const ov=b().ov[id]||{}; if(v==null) delete ov[k]; else ov[k]=v; if(Object.keys(ov).length) b().ov[id]=ov; else delete b().ov[id]; save(); render(); };
  if(el.dataset.bp){ const v=parseFloat(el.value); set(el.dataset.bp,'p', v>=0?v:null); }
  else if(el.dataset.bn){ const v=parseFloat(el.value); set(el.dataset.bn,'n', v>=0?v:null); }
  else if(el.dataset.boff){ set(el.dataset.boff,'off', el.checked?null:true); }
});
