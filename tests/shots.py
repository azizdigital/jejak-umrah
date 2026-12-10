"""Tangkap layar terpilih. Guna: python3 tests/shots.py NOW lang route [route...]"""
import asyncio, sys, subprocess, time, os
from playwright.async_api import async_playwright
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
now, lang, routes = sys.argv[1], sys.argv[2], sys.argv[3:]
async def main():
  srv=subprocess.Popen([sys.executable,'-m','http.server','8125','-d',os.path.join(R,'docs')],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL); time.sleep(1)
  async with async_playwright() as p:
    b=await p.chromium.launch(); ctx=await b.new_context(viewport={'width':390,'height':844},device_scale_factor=1.5,timezone_id=os.environ.get('TZ_ID','Asia/Riyadh'))
    pg=await ctx.new_page(); await pg.route('**/api.open-meteo.com/**', lambda r: r.abort())
    await pg.goto(f'http://localhost:8125/?now={now}#home'); await pg.wait_for_timeout(500)
    await pg.evaluate(f"S.lang='{lang}';S.pwaHideInstall=1;save();render()")
    for r in routes:
      await pg.evaluate(f"location.hash='#{r}'"); await pg.wait_for_timeout(300)
      await pg.screenshot(path=f'/tmp/shots/x_{lang}_{r.replace("/","_")}.png', full_page=True)
    await b.close()
  srv.terminate()
asyncio.run(main())
