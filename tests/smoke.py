"""Ujian asap: buka setiap skrin (BM & EN), kumpul ralat konsol, ambil tangkap layar. Guna: python3 tests/smoke.py [now-iso]"""
import asyncio, sys, os, subprocess, time
from playwright.async_api import async_playwright
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
NOW=sys.argv[1] if len(sys.argv)>1 else '2026-12-29T07:12:00+03:00'
ROUTES=['home','plan','day/1','day/3','day/9','day/12','flight/out','places','place/jiranah','place/mala','place/banizafar','place/kaabah','atlas/3','atlas/8','atlas/5','check','check/pack','check/leg','kids','kids/pasport','more','contacts','hotel','meet','lost','money','weather','remind','gifts','gifts/titip','tu','settings','tilawah','tilawah/rekod','tilawah/sasaran','tilawah/keluarga','tilawah/kad','tilawah/kad/kh','tilawah/kongsi','tilawah/imbas','tilawah/anak']
async def main():
  srv=subprocess.Popen([sys.executable,'-m','http.server','8123','-d',os.path.join(R,'docs')],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL); time.sleep(1)
  errs=[]
  try:
    async with async_playwright() as p:
      b=await p.chromium.launch()
      for lang in ['bm','en']:
        ctx=await b.new_context(viewport={'width':390,'height':844},device_scale_factor=2,timezone_id='Asia/Riyadh',locale='ms-MY')
        pg=await ctx.new_page(); await pg.route('**/api.open-meteo.com/**', lambda r: r.abort())
        pg.on('console',lambda m: m.type=='error' and 'ERR_FAILED' not in m.text and errs.append(f'[{lang}] console: {m.text}'))
        pg.on('pageerror',lambda e: errs.append(f'[{lang}] pageerror: {e}'))
        await pg.goto(f'http://localhost:8123/?now={NOW}#home'); await pg.wait_for_timeout(600)
        if lang=='en': await pg.evaluate("S.lang='en';save();render()")
        for r in ROUTES:
          await pg.evaluate(f"location.hash='#{r}'"); await pg.wait_for_timeout(250)
          html=await pg.inner_html('#view')
          if 'undefined' in html or 'NaN' in html or '[object Object]' in html: errs.append(f'[{lang}] {r}: undefined/NaN/object in output')
          if lang=='bm' or r in ('home','place/jiranah','kids'):
            await pg.screenshot(path=f'/tmp/shots/{lang}_{r.replace("/","_")}.png', full_page=True)
        await ctx.close()
      await b.close()
  finally: srv.terminate()
  print('\n'.join(errs) or 'TIADA RALAT'); print(len(errs),'isu')
asyncio.run(main())
