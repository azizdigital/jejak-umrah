"""Hubungan keluarga: auto ikut 'Saya' (isteri nampak Suami), boleh tukar sendiri, pilihan tidak disync, dipapar di Tetapan, Simpanan dokumen, belanja, senarai."""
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
      b=await p.chromium.launch(); pg=await (await b.new_context(viewport={'width':390,'height':844})).new_page(); pg.on('pageerror',lambda e: errs.append(str(e)))
      for pat in ['**/api.open-meteo.com/**','**/script.google.com/**','**/ocr/**']: await pg.route(pat, lambda r: r.abort())
      await pg.goto(f'{url}?now={now.replace("+","%2B")}#settings'); await login(pg)
      await pg.evaluate("S.family=[{n:'Aziz Mohamad',g:'m',kid:false},{n:'Nor Zulaikha',g:'f',kid:false},{n:'Umar',g:'m',kid:true}]; S.me=0; save(); render()")
      await pg.wait_for_selector('[data-frel]')
      r=await pg.evaluate("[0,1,2].map(i=>famRel(i))"); check(r==['Saya','Isteri','Anak'], f'telefon Aziz: Saya, Isteri, Anak ({r})')
      opt=await pg.evaluate("document.querySelector('[data-frel=\"1\"] option').textContent"); check('Isteri' in opt, f'Tetapan: pilihan Auto tunjuk Isteri ({opt})')
      await pg.evaluate("profSet(1); render()"); await pg.wait_for_timeout(200)
      r=await pg.evaluate("[0,1,2].map(i=>famRel(i))"); check(r==['Suami','Saya','Anak'], f'tukar "Saya" ke isteri: Suami, Saya, Anak ({r})')
      await pg.evaluate("profSet(0); render()"); await pg.wait_for_timeout(200)
      await pg.select_option('[data-frel="2"]', 'anakangkat'); await pg.wait_for_timeout(200)
      check(await pg.evaluate("famRel(2)")=='Anak angkat', 'tukar sendiri: Umar = Anak angkat')
      check(await pg.evaluate("!Object.keys(syFlat(S)).some(k=>k.includes('relOv'))"), 'pilihan hubungan tidak disync (setiap telefon sendiri)')
      await pg.select_option('[data-frel="2"]', ''); await pg.wait_for_timeout(200); check(await pg.evaluate("famRel(2)")=='Anak', 'kembali ke Auto')
      await pg.evaluate("location.hash='#money'"); await pg.wait_for_timeout(400)
      mw=await pg.evaluate("document.querySelector('#mW') ? document.querySelector('#mW').innerText : ''"); check('Isteri' in mw, f'belanja: pilihan orang tunjuk hubungan')
      await pg.evaluate("location.hash='#vault'"); await pg.wait_for_selector('#vtPinNew'); await pg.wait_for_timeout(500); await pg.fill('#vtPinNew','123456'); await pg.fill('#vtPinNew2','123456'); await pg.click('#vtCreate'); await pg.wait_for_selector('.vtph')
      tags=await pg.evaluate("[...document.querySelectorAll('.vtph .reltag')].map(t=>t.textContent).join(',')"); check(tags=='Saya,Isteri,Anak', f'Simpanan dokumen: label di kepala orang ({tags})')
      # buang ahli: label tidak beralih ke orang lain
      await pg.evaluate("location.hash='#settings'"); await pg.wait_for_selector('[data-frel]'); await pg.select_option('[data-frel="2"]','anakangkat'); await pg.wait_for_timeout(150)
      await pg.evaluate("S.family.splice(1,0,{n:'Ahmad',g:'m',kid:false}); S.relOv={3:'anakangkat'}; save(); render()"); await pg.wait_for_timeout(150)
      await pg.click('[data-fopt="1"]'); await pg.click('#modal.on [data-fdel="1"]'); await pg.wait_for_timeout(200)
      check(await pg.evaluate("famRel(2)")=='Anak angkat' and await pg.evaluate("S.family[2].n")=='Umar', 'buang ahli: label kekal pada orang yang betul')
      check(not errs, 'tiada ralat JS '+'; '.join(errs[:3]))
      await b.close()
  finally: srv.terminate()
  print('\nSEMUA OK' if not fails else f'\n{len(fails)} GAGAL'); sys.exit(1 if fails else 0)
asyncio.run(main())
