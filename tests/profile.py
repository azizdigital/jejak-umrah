"""Profil telefon: tanya kali pertama (termasuk telefon yang sudah guna app), Tetapan › Profil saya (sahkan 2 kali),
Senarai 'Untuk: saya', mod kanak-kanak, nama pada mesej, salam Hari Ini, tidak disync."""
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
      b=await p.chromium.launch()
      ctx=await b.new_context(viewport={'width':390,'height':844})
      # telefon yang sudah guna app sebelum kemas kini (ada keluarga, tiada meSet)
      await ctx.add_init_script("if(!sessionStorage.getItem('seed')){ sessionStorage.setItem('seed','1'); localStorage.setItem('jejakUmrah.r3','1'); localStorage.setItem('jejakUmrah.v1', JSON.stringify({family:[{n:'Aziz',g:'m',kid:false},{n:'Nor Zulaikha',g:'f',kid:false},{n:'Umar',g:'m',kid:true}], me:0, doa:{nm:'Aziz'}})); }")
      pg=await ctx.new_page(); pg.on('pageerror',lambda e: errs.append(str(e)))
      for pat in ['**/api.open-meteo.com/**','**/script.google.com/**','**/ocr/**']: await pg.route(pat, lambda r: r.abort())
      await pg.goto(f'{url}?now=2026-12-24T09:00:00%2B08:00#home'); await login(pg, profile=False)
      await pg.wait_for_selector('#profView', timeout=5000)
      t=await pg.inner_text('#profView'); check('Siapa anda di telefon ini?' in t and 'Umar' in t, 'telefon lama selepas kemas kini: tanya "Siapa anda di telefon ini?"')
      await pg.click('[data-profpick="2"]'); await pg.wait_for_timeout(300)
      st=await pg.evaluate("({me:S.me, set:S.meSet, kid:S.kidView, nm:S.doa.nm})"); check(st['me']==2 and st['set'] and st['kid'], f'pilih Umar: profil disimpan + mod kanak-kanak ({st})')
      check(st['nm']=='', 'nama Kiriman doa milik Aziz dikosongkan di telefon Umar')
      check('Umar' in await pg.evaluate("document.querySelector('.th-row .lbl').textContent"), 'Hari Ini: "Assalamualaikum, Umar"')
      check(not await pg.query_selector('.amhome') and not await pg.query_selector('.doahome'), 'Hari Ini anak: tiada kad amanah / Kiriman doa')
      await pg.reload(); await login(pg, profile=False); await pg.wait_for_timeout(400); check(not await pg.query_selector('#profView'), 'tidak ditanya lagi selepas pilih')
      # Senarai
      await pg.evaluate("VIEWALL=true; location.hash='#check'"); await pg.wait_for_selector('.ck2for'); await pg.wait_for_timeout(200)
      check(await pg.evaluate("document.querySelector('.ck2for .chip.on').textContent")=='Umar', 'Senarai mula dengan "Untuk: Umar"')
      await pg.click('[data-ck2for=""]'); await pg.wait_for_timeout(150); await pg.evaluate("render()"); await pg.wait_for_timeout(150)
      check(await pg.evaluate("document.querySelector('.ck2for .chip.on').textContent")=='Semua', 'pilih Semua kekal Semua')
      # mesej guna nama profil
      await pg.evaluate("S.duit=[{id:'m',n:'Mak Long',rm:50,tujuan:'sedekah',done:true,doneAt:new Date().toISOString(),where:'haram',bal:{}}]; S.salam=[{id:'s',n:'Ros',ok:true,okAt:new Date().toISOString()}]; save()")
      m=await pg.evaluate("[duitMsg(S.duit[0]), salamMsg(S.salam[0]), doaOwner()]"); check(all(x.endswith('Umar') for x in m[:2]) and m[2]=='Umar', f'mesej WhatsApp & Kiriman doa guna nama Umar')
      # Tetapan: tukar profil perlu sahkan 2 kali
      await pg.evaluate("location.hash='#settings'"); await pg.wait_for_selector('.profcard'); check('Umar' in await pg.inner_text('.profcard'), 'Tetapan › Profil saya: Umar')
      check(not await pg.query_selector('[data-me]'), 'radio "Saya" lama dibuang dari senarai keluarga')
      await pg.click('[data-profchange]'); await pg.wait_for_selector('#profView'); await pg.click('[data-profpick="0"]'); await pg.wait_for_selector('#modal.on [data-profyes]')
      check(await pg.evaluate("S.me")==2, 'tukar profil: belum berubah sebelum sahkan')
      await pg.click('[data-profno]'); await pg.wait_for_timeout(150); check(await pg.evaluate("S.me")==2, 'Batal: kekal Umar')
      await pg.click('[data-profchange]'); await pg.click('[data-profpick="0"]'); await pg.click('[data-profyes="0"]'); await pg.wait_for_timeout(200)
      st=await pg.evaluate("({me:S.me, kid:S.kidView})"); check(st['me']==0 and not st['kid'], 'sahkan kali kedua: tukar ke Aziz, mod kanak-kanak dimatikan')
      check(not await pg.evaluate("Object.keys(syFlat(S)).some(k=>/meSet|o:me$|doa.o:nm/.test(k.split(String.fromCharCode(31)).join('.')))"), 'profil telefon tidak disync')
      check(not errs, 'tiada ralat JS '+'; '.join(errs[:3]))
      await b.close()
  finally: srv.terminate()
  print('\nSEMUA OK' if not fails else f'\n{len(fails)} GAGAL'); sys.exit(1 if fails else 0)
asyncio.run(main())
