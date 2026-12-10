"""Ujian luar talian: daftar SW, muat turun semua foto, putus internet, muat semula, semak skrin & foto."""
import asyncio, subprocess, sys, time, os
from playwright.async_api import async_playwright
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
async def main():
  srv=subprocess.Popen([sys.executable,'-m','http.server','8126','-d',os.path.join(R,'docs')],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL); time.sleep(1)
  ok=True
  async with async_playwright() as p:
    b=await p.chromium.launch(); ctx=await b.new_context(viewport={'width':390,'height':844}); pg=await ctx.new_page()
    errs=[]; pg.on('pageerror',lambda e: errs.append(str(e)))
    await pg.goto('http://localhost:8126/#home'); await pg.wait_for_function("navigator.serviceWorker.controller!==null || true"); await pg.wait_for_timeout(1500)
    await pg.evaluate("localStorage.setItem('jejakUmrah.dlOptIn','1'); pwaDownload(true)")
    for _ in range(60):
      st=await pg.evaluate("pwaStatus().then(s=>s?s.need.length:-1)")
      if st==0: break
      await pg.wait_for_timeout(500)
    print('baki fail:',st)
    await ctx.set_offline(True); await pg.reload(); await pg.wait_for_timeout(1200)
    await pg.evaluate("location.hash='#place/jiranah'"); await pg.wait_for_timeout(800)
    w=await pg.evaluate("(()=>{const p=[...document.querySelectorAll('.sw-page')].find(p=>Math.abs(p.getBoundingClientRect().left)<5);const i=p&&p.querySelector('.arch img');return i?i.naturalWidth:0})()")
    t=await pg.inner_text('#view')
    print('foto offline lebar:',w,'| teks ok:', 'Ji' in t, '| ralat:',errs)
    ok = st==0 and w>0 and not errs
    await b.close()
  srv.terminate(); print('LULUS' if ok else 'GAGAL')
asyncio.run(main())
