"""Ujian swipe: butang ‹ ›, jalur hari, label & tangkap layar setiap halaman."""
import asyncio, subprocess, sys, time, os
from playwright.async_api import async_playwright
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
NOW='2026-12-29T07:12:00%2B03:00'
async def main():
  srv=subprocess.Popen([sys.executable,'-m','http.server','8127','-d',os.path.join(R,'docs')],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL); time.sleep(1)
  errs=[]
  async with async_playwright() as p:
    b=await p.chromium.launch(); ctx=await b.new_context(viewport={'width':390,'height':844},device_scale_factor=1.5,timezone_id='Asia/Riyadh',has_touch=True)
    pg=await ctx.new_page(); await pg.route('**/api.open-meteo.com/**', lambda r: r.abort()); pg.on('pageerror',lambda e: errs.append(str(e)))
    await pg.goto(f'http://localhost:8127/?now={NOW}#home'); await pg.wait_for_timeout(500)
    await pg.evaluate("S.pwaHideInstall=1;save();render()"); await pg.wait_for_timeout(300)
    async def shot(n): await pg.screenshot(path=f'/tmp/shots/s_{n}.png')
    async def lbl(id): return await pg.evaluate(f"(document.getElementById('lbl-{id}')||{{}}).textContent")
    async def overflow(): return await pg.evaluate("[...document.querySelectorAll('.sw-page')].filter(p=>{const r=p.getBoundingClientRect();return r.left>-5&&r.left<50}).map(p=>p.scrollHeight-p.clientHeight)[0]")
    await shot('home1'); print('home', await lbl('home'), 'overflow', await overflow())
    await pg.click('[data-swstep="home|1"]'); await pg.wait_for_timeout(700); await shot('home2'); print('home ›', await lbl('home'), 'overflow', await overflow())
    await pg.evaluate("location.hash='#plan'"); await pg.wait_for_timeout(600); await shot('plan_sum'); print('plan', await lbl('plan'),'overflow', await overflow())
    await pg.click('[data-swstep="plan|1"]'); await pg.wait_for_timeout(700); await shot('plan_det'); print('plan ›', await lbl('plan'))
    await pg.click('[data-swstep="plan|1"]'); await pg.wait_for_timeout(700); await shot('plan_map'); print('plan ›', await lbl('plan'),'overflow', await overflow())
    await pg.click('.dsc[data-d="9"]'); await pg.wait_for_timeout(900); await shot('plan_d9'); print('strip 9', await lbl('plan'))
    await pg.click('[data-dtab="wx"]'); await pg.wait_for_timeout(300); await shot('plan_d9wx')
    await pg.click('[data-dtab="act"]')
    # todo toggle keeps position
    await pg.click('[data-dtab="todo"]'); await pg.click('.dpane.on [data-todo]'); await pg.wait_for_timeout(500); print('after todo', await lbl('plan'))
    await pg.click('[data-dtab="act"]')
    await pg.evaluate("location.hash='#places'"); await pg.wait_for_timeout(600); await shot('places'); print('places', await lbl('places'),'overflow', await overflow())
    await pg.evaluate("location.hash='#place/jiranah/3'"); await pg.wait_for_timeout(600); await shot('place1'); print('place', await lbl('place'),'overflow', await overflow())
    await pg.click('[data-swstep="place|1"]'); await pg.wait_for_timeout(700); print('place ›', await lbl('place'))
    await pg.click('.sw-page:nth-child(9) [data-stamp]') if False else None
    await pg.evaluate("location.hash='#place/jiranah/3'"); await pg.wait_for_timeout(500)
    await pg.click('[data-more="jiranah"]'); await pg.wait_for_timeout(400); await shot('place_more'); await pg.click('#closeSheet')
    await pg.evaluate("location.hash='#check'"); await pg.wait_for_timeout(600); await shot('check1'); print('check', await lbl('check'))
    await pg.click('[data-swstep="check|1"]'); await pg.wait_for_timeout(700); await shot('check2'); print('check ›', await lbl('check'))
    # touch swipe simulation via scrollLeft
    await pg.evaluate("document.getElementById('sw-check').scrollLeft=document.getElementById('sw-check').clientWidth*2"); await pg.wait_for_timeout(600); print('check scroll', await lbl('check'))
    await b.close()
  srv.terminate(); print('ralat:', errs or 'tiada')
asyncio.run(main())
