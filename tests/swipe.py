"""Swipe test: ‹ › buttons, day strip, labels, page count (1 + 3×days) for the 12-day sample and the 9-day trip."""
import asyncio, sys
from playwright.async_api import async_playwright
from _tu import SITES, SHOTS, VIEWPORTS, serve, login

async def run(b, key, vw, vh, errs):
  d, code, now, *_ = SITES[key]; srv, url = serve(d)
  try:
    ctx = await b.new_context(viewport={'width': vw, 'height': vh}, device_scale_factor=1, timezone_id='Asia/Riyadh', has_touch=True, service_workers='block')
    pg = await ctx.new_page(); await pg.route('**/api.open-meteo.com/**', lambda r: r.abort()); pg.on('pageerror', lambda e: errs.append(f'[{key} {vw}] {e}'))
    await pg.goto(f'{url}?now={now.replace("+", "%2B")}#home'); await login(pg, code)
    await pg.evaluate("S.pwaHideInstall=1;save();render()"); await pg.wait_for_timeout(300)
    N = await pg.evaluate("DAYS.length")
    async def lbl(id): return await pg.evaluate(f"(document.getElementById('lbl-{id}')||{{}}).textContent")
    async def overflow(): return await pg.evaluate("[...document.querySelectorAll('.sw-page')].filter(p=>{const r=p.getBoundingClientRect();return r.left>-5&&r.left<50}).map(p=>p.scrollHeight-p.clientHeight)[0]")
    def expect(c, m):
      if not c: errs.append(f'[{key} {vw}] {m}')
    pre = f'{SHOTS}/swipe_{key}_{vw}'
    h0 = await lbl('home'); await pg.click('[data-swstep="home|1"]'); await pg.wait_for_timeout(700); h1 = await lbl('home')
    expect(h0 != h1, f'home swipe label did not change ({h0})'); await pg.screenshot(path=f'{pre}_home2.png')
    await pg.click('[data-swstep="home|1"]'); await pg.wait_for_timeout(700); await pg.screenshot(path=f'{pre}_home_jejak.png')
    await pg.evaluate("location.hash='#plan'"); await pg.wait_for_timeout(600)
    pages = await pg.evaluate("document.querySelectorAll('#sw-plan .sw-page').length"); expect(pages == 1 + 3 * N, f'plan pages {pages} != {1+3*N}')
    chips = await pg.evaluate("document.querySelectorAll('.dstrip .dsc').length"); expect(chips == N + 1, f'day strip {chips} != {N+1}')
    await pg.click('.dsc[data-d="0"]'); await pg.wait_for_timeout(800); await pg.screenshot(path=f'{pre}_plan_trip.png')
    await pg.click(f'.dsc[data-d="{N}"]'); await pg.wait_for_timeout(900); l = await lbl('plan'); expect(l.startswith(('Hari', 'Day')) and str(N) in l, f'strip last day label {l}')
    await pg.click('[data-swstep="plan|1"]'); await pg.wait_for_timeout(700); await pg.screenshot(path=f'{pre}_plan_last_det.png')
    await pg.click('[data-swstep="plan|1"]'); await pg.wait_for_timeout(700); await pg.click('[data-swstep="plan|1"]'); await pg.wait_for_timeout(700)
    expect(await pg.evaluate("SW.plan.i") == 3 * N, 'cannot swipe past last page')
    await pg.click('.dsc[data-d="2"]'); await pg.wait_for_timeout(900); await pg.click('[data-dtab="todo"]'); await pg.click('.dpane.on [data-todo]'); await pg.wait_for_timeout(400)
    expect((await lbl('plan')).endswith(('Ringkasan', 'Summary')), 'todo toggle moved the swiper'); await pg.click('[data-dtab="act"]')
    await pg.evaluate("location.hash='#places'"); await pg.wait_for_timeout(600); await pg.screenshot(path=f'{pre}_places.png')
    R = await pg.evaluate("plGroups().length"); await pg.click(f'[data-swstep="places|1"]'); await pg.wait_for_timeout(700)
    pid = await pg.evaluate("tripPlaceIds()[0]")
    await pg.evaluate(f"location.hash='#place/{pid}'"); await pg.wait_for_timeout(600); await pg.screenshot(path=f'{pre}_place.png')
    await pg.click(f'[data-more="{pid}"]'); await pg.wait_for_timeout(400); await pg.click('#closeSheet')
    await pg.evaluate("location.hash='#check'"); await pg.wait_for_timeout(600)
    await pg.click('[data-swstep="check|1"]'); await pg.wait_for_timeout(700); expect((await lbl('check')) in ('Barang', 'Packing'), 'check swipe')
    await pg.evaluate("document.getElementById('sw-check').scrollLeft=document.getElementById('sw-check').clientWidth*2"); await pg.wait_for_timeout(600)
    expect((await lbl('check')) in ('Hari bertolak', 'Travel days'), 'check scroll swipe')
    await pg.evaluate("location.hash='#kids'"); await pg.wait_for_timeout(500)
    expect(await pg.evaluate("document.querySelectorAll('.daychips .chip').length") == N, 'kids day chips')
    await pg.screenshot(path=f'{pre}_kids.png')
    print(f'{key} {vw}x{vh}: days {N}, plan pages {pages}, regions {R}, overflow {await overflow()}')
    await ctx.close()
  finally: srv.terminate()

async def main():
  errs = []
  async with async_playwright() as p:
    b = await p.chromium.launch()
    for key in SITES:
      for vw, vh in VIEWPORTS: await run(b, key, vw, vh, errs)
    await b.close()
  print('\n'.join(errs) or 'ralat: tiada'); sys.exit(1 if errs else 0)
asyncio.run(main())
