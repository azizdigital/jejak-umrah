/* ============ SENARAI SEMAK: Mod A (setiap orang) · B (keluarga + penanggungjawab) · C (satu senarai) ============ */
const CK_MODES = {
 A:{t:L('A · Setiap orang tanda sendiri','A · Everyone ticks their own'), d:L('Setiap telefon simpan tanda sendiri. Item ditapis ikut "Saya" (lelaki/wanita/anak) dalam Tetapan → Keluarga.','Each phone keeps its own ticks. Items are filtered by "Me" (male/female/child) in Settings → Family.')},
 B:{t:L('B · Senarai keluarga + penanggungjawab','B · Family list + who\'s responsible'), d:L('Satu senarai untuk semua; tekan nama pada item untuk agih tugas. Kongsi ke telefon lain dengan fail.','One list for everyone; tap the name on an item to assign it. Share to other phones with a file.')},
 C:{t:L('C · Satu senarai','C · One list'), d:L('Satu senarai untuk seluruh keluarga, diurus oleh seorang.','One list for the whole family, managed by one person.')}
};
function ckModeCard(){ return `<div class="card ckmode">${Object.entries(CK_MODES).map(([k,m])=>`<label class="mrow ${S.ckMode===k?'on':''}"><input type="radio" name="ckm" data-ckm="${k}" ${S.ckMode===k?'checked':''}><div><b>${esc(T(m.t))}</b><div class="small muted">${esc(T(m.d))}</div></div></label>`).join('')}</div>`; }
function ckMerge(d){ Object.keys(d.check||{}).forEach(k=>{ if(d.check[k]) S.check[k]=true; });
  (d.custom||[]).forEach(c=>{ if(!S.custom.some(x=>x.id===c.id)) S.custom.push(c); });
  Object.assign(S.ckWho, d.ckWho||{}); save(); }
document.addEventListener('change', e=>{ const t=e.target.closest('[data-ckm]'); if(!t) return; S.ckMode=t.dataset.ckm; ckApplyProfile(); save(); render(); });

function ckModeHead(){ const m=S.ckMode;
  return `<div class="ckmodebar"><div class="row"><span class="lbl">${T(L('MOD','MODE'))} ${m}</span><span class="small">${m==='A'?T(L(`Senarai untuk ${esc(famName(S.me))}`,`List for ${esc(famName(S.me))}`)):esc(T(CK_MODES[m].t).slice(4))}</span><div class="spacer"></div><button class="mini" data-go="settings">${ic('gear',14)} ${T(L('Tukar','Change'))}</button></div>
   ${m==='B'?`<div class="chips whof">${[['',L('Semua','All')],...S.family.map((f,i)=>[String(i),L(famNameRel(i),famNameRel(i))]),['-',L('Belum diagih','Unassigned')]].map(([k,l])=>`<button class="chip ${S.ckWhoF===k?'on':''}" data-whof="${k}">${esc(T(l))}</button>`).join('')}</div>
    <div class="row" style="gap:8px"><button class="mini" id="ckShare">${ic('dl',14)} ${T(L('Kongsi senarai ke telefon lain','Share list to another phone'))}</button><label class="mini">${ic('up',14)} ${T(L('Terima','Receive'))}<input type="file" id="impF" accept="application/json,.json" hidden></label></div>`:''}</div>`; }
function ckDecorate(){ $$('.ci[data-chk]').forEach(row=>{ const id=row.dataset.chk; const w=S.ckWho[id];
  const b=document.createElement('button'); b.className='asg'+(w!=null?' on':''); b.dataset.asg=id; b.textContent = w!=null ? famName(w).slice(0,8) : '+'; b.setAttribute('aria-label', T(L('Agih kepada','Assign to')));
  row.appendChild(b);
  const f=S.ckWhoF; if(f!=='' && !((f==='-' && w==null) || String(w)===f)) row.style.display='none'; }); }
document.addEventListener('click', e=>{
  const a=e.target.closest('[data-asg]'); if(a){ e.preventDefault(); e.stopImmediatePropagation(); const id=a.dataset.asg; const n=S.family.length; const cur=S.ckWho[id];
    const nx = cur==null ? 0 : (cur+1<n ? cur+1 : null); if(nx==null) delete S.ckWho[id]; else S.ckWho[id]=nx; save(); render(); return; }
  const f=e.target.closest('[data-whof]'); if(f){ e.preventDefault(); S.ckWhoF=f.dataset.whof; save(); render(); return; }
  if(e.target.closest('#ckShare')){ dl(APP_SLUG+'-senarai-keluarga.json', JSON.stringify({app:APP_SLUG+'-lists', v:1, data:{check:S.check, custom:S.custom, ckWho:S.ckWho}}), 'application/json'); toast(T(L('Hantar fail ini melalui WhatsApp/AirDrop, kemudian "Terima" di telefon lain','Send this file via WhatsApp/AirDrop, then "Receive" on the other phone'))); }
}, true);
