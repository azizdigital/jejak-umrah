"""Ujian regresi audit: XSS dari kiriman doa / nama, paparan ahli tidak menyimpan salinan bertapis, fon input iPhone ≥16px."""
import asyncio, sys, json
from playwright.async_api import async_playwright
from _tu import SITES, serve, login
FAM="[{n:'Aziz',g:'m',kid:false},{n:'Nor Zulaikha',g:'f',kid:false},{n:'Umar',g:'m',kid:true}]"
X='<img src=x onerror="window.__xss=1">'
async def main():
  d,*_=SITES['sample']; srv,url=serve(d); fails=[]; errs=[]
  def check(c,m):
    print(('ok   ' if c else 'FAIL ')+m)
    if not c: fails.append(m)
  try:
    async with async_playwright() as p:
      b=await p.chromium.launch(); ctx=await b.new_context(viewport={'width':390,'height':844}, has_touch=True, is_mobile=True); pg=await ctx.new_page()
      pg.on('pageerror',lambda e: errs.append(str(e)))
      for pat in ['**/api.open-meteo.com/**','**/script.google.com/**','**/ocr/**']: await pg.route(pat, lambda r: r.abort())
      await pg.goto(f'{url}?now=2026-12-28T20:00:00%2B03:00&doaapi=none#home'); await login(pg)
      await pg.evaluate(f"S.family={FAM}; profSet(0); S.doa.it={{'11111111-1111-1111-1111-111111111111':{{n:{json.dumps(X)}, h:{json.dumps(X)}, w:'60123456789', p:false, s:true, l:'bm', at:'2026-12-28T10:00:00Z'}}}}; S.doa.mk={{'11111111-1111-1111-1111-111111111111':{{d:true, pl:{json.dumps(X)}, at:'2026-12-28T12:00:00Z', by:{json.dumps(X)}}}}}; S.family[1].n={json.dumps(X)}; save(); 0")
      await pg.evaluate("doaSheet('11111111-1111-1111-1111-111111111111'); 0"); await pg.wait_for_timeout(400)
      for h in ['doa','amanah/salam','check','settings','money','home','tilawah/keluarga']:
        await pg.evaluate(f"closeSheet(); location.hash='#{h}'"); await pg.wait_for_timeout(350)
      await pg.evaluate("location.hash='#check'"); await pg.wait_for_timeout(300)
      row=await pg.query_selector('.ck2row'); 
      if row:
        await pg.evaluate("S.ckFor='1'; render(); 0"); await pg.wait_for_timeout(200); r=await pg.query_selector('.ck2row')
        bb=await r.bounding_box(); await pg.mouse.move(bb['x']+40,bb['y']+15); await pg.mouse.down(); await pg.wait_for_timeout(700); await pg.mouse.up(); await pg.wait_for_timeout(300)
      check(not await pg.evaluate("window.__xss"), 'nama/hajat/tempat berbahaya dari kiriman doa & keluarga tidak dijalankan sebagai kod')
      # paparan ahli: save() semasa render tidak menyimpan salinan bertapis
      await pg.evaluate(f"S.family={FAM}; profSet(1); S.money=[{{amt:1,cur:'SAR',cat:'makan',who:0,at:'a'}},{{amt:2,cur:'SAR',cat:'makan',who:1,at:'b'}}]; S.duit=[{{id:'d0',n:'A',rm:1,tujuan:'sedekah',bal:{{}},by:0}}]; save(); 0")
      await pg.evaluate("const _o=VIEWS.money; VIEWS.__t=_o; 0")
      await pg.evaluate("location.hash='#money'"); await pg.wait_for_timeout(300)
      await pg.evaluate("masked({money:[]}, ()=>save()); 0"); await pg.wait_for_timeout(100)
      saved=await pg.evaluate("JSON.parse(localStorage.getItem('jejakUmrah.v1')).money.length")
      check(saved==2 and await pg.evaluate("S.money.length")==2, f'save() semasa paparan bertapis ditangguh — data penuh disimpan ({saved})')
      for h in ['budget','amanah/duit','home']:
        await pg.evaluate(f"location.hash='#{h}'"); await pg.wait_for_timeout(300)
      check(await pg.evaluate("JSON.parse(localStorage.getItem('jejakUmrah.v1')).duit.length")==1, 'paparan Amanah/Budget ahli tidak memadam duit orang lain dari storan')
      # fon input
      await pg.evaluate("location.hash='#money'"); await pg.wait_for_selector('#mA')
      fs=await pg.evaluate("[...document.querySelectorAll('input:not([type=checkbox]):not([type=radio]),select,textarea')].map(e=>parseFloat(getComputedStyle(e).fontSize))")
      check(fs and min(fs)>=16, f'input di iPhone ≥ 16px (tiada zum automatik) min={min(fs) if fs else None}')
      check(not errs, 'tiada ralat JS '+'; '.join(errs[:3]))
      await b.close()
  finally: srv.terminate()
  print('\nSEMUA OK' if not fails else f'\n{len(fails)} GAGAL'); sys.exit(1 if fails else 0)
asyncio.run(main())
