"""Versi baru diterbitkan semasa app dibuka: TIDAK muat semula semasa di skrin Sync / menaip / sheet terbuka;
muat semula hanya bila app terbiar. Butang 'Kemas kini sekarang' masih segera."""
import asyncio, sys, os, shutil, tempfile, re, json
from playwright.async_api import async_playwright
from _tu import SITES, serve, login
async def main():
  src,*_=SITES['sample']; d=tempfile.mkdtemp(); shutil.copytree(src, d, dirs_exist_ok=True); srv,url=serve(d); fails=[]
  def check(c,m):
    print(('ok   ' if c else 'FAIL ')+m)
    if not c: fails.append(m)
  def deploy(tag):
    p=os.path.join(d,'sw.js'); s=open(p).read(); s=re.sub(r"const BUILD='[^']*'", f"const BUILD='{tag}'", s); open(p,'w').write(s)
    v=os.path.join(d,'version.json'); j=json.load(open(v)); j['build']=tag; json.dump(j, open(v,'w'))
  try:
    async with async_playwright() as p:
      b=await p.chromium.launch(); ctx=await b.new_context(viewport={'width':390,'height':844}); pg=await ctx.new_page()
      await pg.route('**/api.open-meteo.com/**', lambda r: r.abort())
      await pg.goto(url+'?now=2026-12-24T09:00:00%2B08:00&doaapi=none#home'); await login(pg)
      await pg.wait_for_function("navigator.serviceWorker.controller!==null", timeout=15000)
      await pg.reload(); await login(pg); await pg.wait_for_timeout(500)   # seperti telefon sebenar: app dibuka dengan service worker sedia ada
      await pg.evaluate("window.__alive=1; window.__cc=0; navigator.serviceWorker.addEventListener('controllerchange',()=>{ window.__cc++; }); 0")
      await pg.evaluate("location.hash='#sync'; 0"); await pg.wait_for_selector('#syRecvBtn')
      deploy('9.9.test1'); await pg.evaluate("PWA.reg.update(); 0")
      await pg.wait_for_function("!!(PWA.reg && PWA.reg.waiting)", timeout=15000)
      await pg.evaluate("pwaCheckUpdate(false); 0"); await pg.wait_for_timeout(6000)
      check(await pg.evaluate("window.__alive===1"), 'versi baru menunggu: TIDAK muat semula semasa di skrin Sync')
      await pg.evaluate("location.hash='#money'; 0"); await pg.wait_for_selector('#mA'); await pg.focus('#mA'); await pg.type('#mA','12')
      await pg.wait_for_timeout(9000); check(await pg.evaluate("window.__alive===1") and await pg.input_value('#mA')=='12', 'semasa menaip: tidak muat semula, teks kekal')
      await pg.evaluate("document.activeElement.blur(); location.hash='#home'; window.LAST_TAP=0; 0")
      try:
        await pg.wait_for_function("window.__alive!==1", timeout=25000); reloaded=True
      except Exception: reloaded=False
      check(reloaded, 'app terbiar di Hari Ini: versi baru diaktifkan & dimuat semula sendiri')
      await b.close()
  finally: srv.terminate(); shutil.rmtree(d, ignore_errors=True)
  print('\nSEMUA OK' if not fails else f'\n{len(fails)} GAGAL'); sys.exit(1 if fails else 0)
asyncio.run(main())
