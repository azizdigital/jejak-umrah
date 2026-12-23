"""Senarai baru: satu skrin, kad Seterusnya, Untuk (nama keluarga), akordion ikut masa, Tertinggal/Siap dilipat,
ikut beg, tekan lama → siapa buat, tambah item, tick sedia ada kekal."""
import asyncio, sys
from playwright.async_api import async_playwright
from _tu import SITES, serve, login
async def main():
  d,_,now,*_=SITES['sample']; srv,url=serve(d); fails=[]; errs=[]
  def check(c,m):
    print(('ok   ' if c else 'FAIL ')+m)
    if not c: fails.append(m)
  try:
    async with async_playwright() as p:
      b=await p.chromium.launch(); ctx=await b.new_context(viewport={'width':390,'height':844}, has_touch=True); pg=await ctx.new_page(); pg.on('pageerror',lambda e: errs.append(str(e)))
      for pat in ['**/api.open-meteo.com/**','**/script.google.com/**','**/ocr/**']: await pg.route(pat, lambda r: r.abort())
      await pg.goto(f'{url}?now=2026-12-22T20:00:00%2B08:00#check'); await login(pg)
      await pg.evaluate("S.family=[{n:'Aziz',g:'m',kid:false},{n:'Nor Zulaikha',g:'f',kid:false},{n:'Umar',g:'m',kid:true}]; S.check={'p-motac':true,'p-pasport':true,'b-pasport':true,'u-old':true}; S.ckWho={'p-luput':1,'p-peta':0}; S.ckFor='all'; save(); render()")
      await pg.wait_for_selector('.ck2'); await pg.wait_for_timeout(200)
      check(not await pg.evaluate("document.body.classList.contains('fitmode')"), 'Senarai bukan mod skrin tetap')
      y0=await pg.evaluate("scrollY"); await pg.mouse.move(195,600); await pg.mouse.wheel(0,600); await pg.wait_for_timeout(300); y1=await pg.evaluate("scrollY")
      check(y1>y0, f'boleh skrol ({y0} → {y1})'); await pg.evaluate("scrollTo(0,0)")
      secs=await pg.evaluate("[...document.querySelectorAll('.ck2h b')].map(b=>b.textContent)"); check(secs==['Sebelum bertolak','Kemas beg','Rumah → KLIA','Makkah → Madinah','Madinah → Pulang'], f'akordion ikut turutan masa ({secs})')
      check(await pg.evaluate("document.querySelectorAll('.ck2sec.open').length")==1 and await pg.evaluate("document.querySelector('.ck2sec.open .ck2h b').textContent")=='Sebelum bertolak', 'satu bahagian dibuka: Sebelum bertolak (5 hari lagi)')
      check(await pg.evaluate("!!document.querySelector('.ck2sec.next')"), 'perjalanan terdekat dibingkai')
      check(await pg.evaluate("S.check['p-motac'] && S.check['b-pasport'] && S.check['u-old']"), 'tick sedia ada kekal')
      check(await pg.evaluate("!document.querySelector('.ckmodebar') && !document.querySelector('[data-prof]') && !document.querySelector('.cktabs')"), 'tiada Mod A/B, chip profil atau tab lama')
      # kad Seterusnya
      t1=await pg.inner_text('.ck2hero .ck2t'); await pg.click('[data-ck2done]'); await pg.wait_for_timeout(200); t2=await pg.inner_text('.ck2hero .ck2t')
      check(t1!=t2 and await pg.evaluate(f"Object.keys(S.check).length")==5, f'Seterusnya: Siap → tugasan seterusnya keluar ({t1[:25]} → {t2[:25]})')
      await pg.click('[data-ck2skip]'); await pg.wait_for_timeout(200); t3=await pg.inner_text('.ck2hero .ck2t'); check(t3!=t2 and not await pg.evaluate("S.check[Object.keys(S.ck2.skip)[0]]"), 'Langkau tidak menanda siap')
      # lipat siap / tertinggal
      fold=await pg.evaluate("[...document.querySelectorAll('.ck2sec.open .ck2fold')].map(f=>f.textContent.trim())"); check(any('Tertinggal' in f for f in fold) and any('Siap' in f for f in fold), f'Tertinggal & Siap dilipat ({fold})')
      await pg.click('[data-ck2fold="pdone"]'); await pg.wait_for_timeout(150); check(await pg.evaluate("!!document.querySelector('.ck2sec.open .ci.on')"), 'buka Siap → item bertanda kelihatan')
      # untuk
      await pg.click('[data-ck2for="0"]'); await pg.wait_for_timeout(150)
      ids=await pg.evaluate("[...document.querySelectorAll('.ck2sec.open [data-chk]')].map(r=>r.dataset.chk)")
      check('p-peta' in ids and 'p-luput' not in ids, 'Untuk Aziz: tugas Aziz ada, tugas isteri disorok')
      check('p-haid' not in ids, 'Untuk Aziz: item wanita disorok')
      await pg.click('[data-ck2for="1"]'); await pg.wait_for_timeout(150)
      ids=await pg.evaluate("[...document.querySelectorAll('.ck2sec [data-chk]')].map(r=>r.dataset.chk)"); check('p-luput' in ids and 'p-peta' not in ids, 'Untuk Nor Zulaikha: tugas dia sahaja + item umum')
      await pg.click('[data-ck2for=""]')
      # kemas beg ikut beg
      await pg.click('[data-ck2open="pack"]'); await pg.wait_for_timeout(150)
      bags=await pg.evaluate("[...document.querySelectorAll('.ck2bagh b')].map(b=>b.textContent)"); check(bags==['Kabin','Bagasi','Masjid','Pakai'] or len(bags)==4, f'Kemas beg: 4 beg ({bags})')
      check(await pg.evaluate("document.querySelectorAll('.ck2bag.open').length")==1 and await pg.evaluate("!!document.querySelector('.ck2bag.open .ck2sub')"), 'satu beg dibuka, kategori jadi tajuk kecil')
      await pg.click('[data-ck2bag="B"]'); await pg.wait_for_timeout(150); check(await pg.evaluate("document.querySelector('.ck2bag.open [data-ck2bag]').dataset.ck2bag")=='B', 'tukar ke Bagasi')
      # tekan lama → siapa buat
      row=await pg.query_selector('.ck2bag.open .ck2ci[data-chk]'); rid=await row.get_attribute('data-chk'); await row.scroll_into_view_if_needed(); bb=await row.bounding_box()
      await pg.mouse.move(bb['x']+bb['width']/2, bb['y']+12); await pg.mouse.down(); await pg.wait_for_timeout(750); await pg.mouse.up(); await pg.wait_for_timeout(150)
      check(await pg.evaluate("!!document.querySelector('#modal.on [data-ck2set]')") and not await pg.evaluate(f"!!S.check['{rid}']"), 'tekan lama buka "Siapa buat?" (tidak tick)')
      await pg.click('[data-ck2set$="|2"]'); await pg.wait_for_timeout(150); check(await pg.evaluate(f"S.ckWho['{rid}']")==2 and 'Umar' in await pg.inner_text(f'[data-chk="{rid}"] .ck2who'), 'agih kepada Umar, nama keluar pada item')
      # N/A
      tot0=await pg.evaluate("ck2Stat(ck2Pack('B')).total")
      row=await pg.query_selector('.ck2bag.open .ck2ci[data-chk]'); nid=await row.get_attribute('data-chk'); await row.scroll_into_view_if_needed(); bb=await row.bounding_box()
      await pg.mouse.move(bb['x']+bb['width']/2, bb['y']+12); await pg.mouse.down(); await pg.wait_for_timeout(750); await pg.mouse.up(); await pg.wait_for_selector('#modal.on [data-ck2na]')
      await pg.click('[data-ck2na]'); await pg.wait_for_timeout(200)
      check(await pg.evaluate(f"!!S.ckNa['{nid}']") and await pg.evaluate("ck2Stat(ck2Pack('B')).total")==tot0-1, 'N/A: item keluar dari kiraan beg')
      check(not await pg.evaluate(f"!!document.querySelector('.ck2bag.open .ck2ci[data-chk=\"{nid}\"]')"), 'N/A: item tidak lagi dalam senarai aktif')
      await pg.click('[data-ck2fold="bnB"]'); await pg.wait_for_timeout(150)
      check(await pg.evaluate(f"!!document.querySelector('[data-ck2una=\"{nid}\"]')"), 'N/A: ada dalam "Tak perlu (N/A)" dengan butang Guna semula')
      check(await pg.evaluate("Object.keys(syFlat(S)).some(k=>k.includes('ckNa'))"), 'N/A disync ke keluarga')
      await pg.click(f'[data-ck2una="{nid}"]'); await pg.wait_for_timeout(150)
      check(not await pg.evaluate(f"!!(S.ckNa||{{}})['{nid}']") and await pg.evaluate("ck2Stat(ck2Pack('B')).total")==tot0, 'Guna semula: kembali ke senarai & kiraan')
      # N/A ikut orang
      await pg.click('[data-ck2for="1"]'); await pg.wait_for_timeout(150)
      await pg.evaluate("ck2().open='pack'; ck2().bag='B'; save(); render()"); await pg.wait_for_timeout(150)
      pid=await pg.evaluate("[...document.querySelectorAll('.ck2bag.open .ck2ci[data-chk]')].map(r=>r.dataset.chk).find(id=>{ const x=ck2FindItem(id); return x && (x.who||'a')==='a' && S.ckWho[id]==null; })")
      row=await pg.query_selector(f'.ck2ci[data-chk="{pid}"]'); await row.scroll_into_view_if_needed(); bb=await row.bounding_box()
      await pg.mouse.move(bb['x']+bb['width']/2, bb['y']+12); await pg.mouse.down(); await pg.wait_for_timeout(750); await pg.mouse.up(); await pg.wait_for_selector('#modal.on [data-ck2na]')
      check('Nor Zulaikha' in await pg.inner_text('#modal [data-ck2na]'), 'N/A ikut orang: butang "Tak perlu untuk Nor Zulaikha"')
      await pg.click('[data-ck2na]'); await pg.wait_for_timeout(150)
      x=f"ck2FindItem('{pid}')"
      check(await pg.evaluate(f"ckNaFor({x},'1') && !ckNaFor({x},'0') && !ckNaFor({x},'')"), 'N/A untuk isteri sahaja: senarai suami & Semua masih ada item')
      await pg.click('[data-ck2for="0"]'); await pg.wait_for_timeout(150)
      check(await pg.evaluate(f"!!document.querySelector('.ck2ci[data-chk=\"{pid}\"]')"), 'senarai Aziz: item masih kelihatan')
      await pg.click('[data-ck2for="1"]'); await pg.wait_for_timeout(150)
      check(not await pg.evaluate(f"!!document.querySelector('.ck2ci[data-chk=\"{pid}\"]')"), 'senarai Nor Zulaikha: item disorok')
      await pg.evaluate(f"S.ckFor='all'; ck2SetNa('{pid}', true); save(); render()")
      await pg.click('[data-ck2for=""]'); await pg.wait_for_timeout(150)
      await pg.evaluate(f"S.ckFor=0; ck2SetNa('{pid}', false); S.ckFor='all'; save(); render()")
      check(await pg.evaluate(f"!ckNaFor({x},'0') && ckNaFor({x},'1') && ckNaFor({x},'2')"), 'N/A keluarga → Guna semula untuk Aziz sahaja: isteri & Umar kekal N/A')
      await pg.evaluate(f"S.ckNa['{pid}']={{p:[2]}}; save()")
      check(await pg.evaluate(f"!ckNaFor({x},'')"), 'Semua: item kekal selagi ada ahli yang perlukan')
      await pg.evaluate(f"delete S.ckNa['{pid}']; save()")
      # tambah item
      await pg.fill('.ck2bag.open [data-ck2in]', 'Bantal leher'); await pg.press('.ck2bag.open [data-ck2in]', 'Enter'); await pg.wait_for_timeout(150)
      check(await pg.evaluate("S.custom.some(c=>c.t.bm==='Bantal leher' && c.list==='pack' && c.bags==='B')"), 'tambah barang ke Bagasi')
      # perjalanan
      await pg.click('[data-ck2open="leg:A"]'); await pg.wait_for_timeout(150); check(await pg.evaluate("!!document.querySelector('.ck2sec.open .ckfinal') || document.querySelector('.ck2sec.open .ck2sub')"), 'perjalanan dibuka dengan kumpulan masa')
      await pg.click('[data-ck2sched]'); await pg.wait_for_selector('#modal.on [data-date]'); check(True, 'Tarikh & susunan pakej dalam lembaran')
      await pg.evaluate("closeSheet()")
      # pautan lama dari Utama
      await pg.evaluate("location.hash='#check/pack'"); await pg.wait_for_timeout(250); check(await pg.evaluate("document.querySelector('.ck2sec.open .ck2h b').textContent")=='Kemas beg', 'pautan #check/pack buka Kemas beg')
      await pg.evaluate("location.hash='#home'"); await pg.wait_for_timeout(300); check(await pg.evaluate("!!document.querySelector('.ckhome')") , 'kad Senarai di Utama masih ada')
      check(not await pg.evaluate("Object.keys(syFlat(S)).some(k=>k.includes('ck2')||k.includes('ckFor'))"), 'paparan Senarai (buka/lipat/penapis) tidak disync; tick & agihan disync')
      check(not errs, 'tiada ralat JS '+'; '.join(errs[:3]))
      await b.close()
  finally: srv.terminate()
  print('\nSEMUA OK' if not fails else f'\n{len(fails)} GAGAL'); sys.exit(1 if fails else 0)
asyncio.run(main())
