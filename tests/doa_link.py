"""Pautan Kiriman doa dibuka di telefon yang PERNAH buka Jejak Umrah (service worker aktif): mesti buka borang doa, bukan app."""
import asyncio, sys
from playwright.async_api import async_playwright
from _tu import SITES, serve, login
async def main():
  d,_,now,*_=SITES['sample']; srv,url=serve(d); fails=[]
  def check(c,m):
    print(('ok   ' if c else 'FAIL ')+m)
    if not c: fails.append(m)
  try:
    async with async_playwright() as p:
      b=await p.chromium.launch(); ctx=await b.new_context(); pg=await ctx.new_page()
      await pg.route('**/api.open-meteo.com/**', lambda r: r.abort()); await pg.route('**/script.google.com/**', lambda r: r.abort())
      await pg.goto(url+'#home'); await login(pg)
      await pg.wait_for_function("navigator.serviceWorker.controller!==null", timeout=20000)
      await pg.goto(url+'doa.html#b=AAAAAAAAAAAAAAAAAAAAAA&s=BBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBB&n=Aziz'); await pg.wait_for_timeout(1500)
      ctl=await pg.evaluate("!!navigator.serviceWorker.controller")
      isForm=await pg.evaluate("!document.querySelector('.topbar') && !!document.querySelector('textarea,form')")
      check(ctl, 'service worker aktif semasa buka pautan'); check(isForm, 'pautan doa membuka BORANG doa, bukan app')
      await pg.goto(url+'#home'); await login(pg); check(await pg.evaluate("DAYS.length")==12, 'app masih dibuka seperti biasa')
      await ctx.set_offline(True); await pg.goto(url+'doa.html#b=x&s=y'); await pg.wait_for_timeout(800)
      txt=await pg.inner_text('body'); check('internet' in txt.lower() or bool(await pg.query_selector('textarea,form')), 'tanpa internet: mesej jelas / borang dari cache')
      await b.close()
  finally: srv.terminate()
  print('\n'+('SEMUA LULUS' if not fails else f'{len(fails)} GAGAL')); sys.exit(1 if fails else 0)
asyncio.run(main())
