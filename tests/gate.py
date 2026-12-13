"""Group-code gate (many groups live at once): wrong code → error; right code (any case/spaces/dashes) → that group's app;
a second code opens a different group; offline restart from cache; changed group data + same code → silent re-decrypt;
group removed/archived (404) → keeps the cached schedule; switching group offers to clear old data; Settings → log out."""
import asyncio, sys
from playwright.async_api import async_playwright
from _tu import SITES, SHOTS, serve, login

async def main():
  d, code, now, *_ = SITES['sample']; code9 = SITES['trip9'][1]; srv, url = serve(d); fails = []
  def check(c, msg):
    print(('ok   ' if c else 'FAIL ') + msg)
    if not c: fails.append(msg)
  try:
    async with async_playwright() as p:
      b = await p.chromium.launch()
      for vw, vh, lang in ((375, 667, 'bm'), (390, 844, 'en'), (768, 1024, 'bm')):
        ctx = await b.new_context(viewport={'width': vw, 'height': vh}, timezone_id='Asia/Riyadh'); pg = await ctx.new_page(); await pg.route('**/api.open-meteo.com/**', lambda r: r.abort())
        errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto(f'{url}?now={now.replace("+", "%2B")}#home')
        await pg.wait_for_selector('#gCode')
        if lang == 'en': await pg.click('#gLang'); await pg.wait_for_selector('#gCode')
        check(await pg.evaluate("document.body.classList.contains('locked') && getComputedStyle(document.querySelector('.bnav')).display==='none'"), f'{vw}: locked, no app chrome before unlock')
        check('JEJAK UMRAH' in (await pg.inner_text('#gate')).upper() and 'MUQMEEN' not in (await pg.inner_text('#gate')).upper(), f'{vw}: code screen shows Jejak Umrah, no agency names before a code')
        await pg.screenshot(path=f'{SHOTS}/gate_{vw}_{lang}.png')
        await login(pg, 'WRONG1', expect_ok=False)
        check(await pg.evaluate("document.querySelector('#gMsg').classList.contains('err')"), f'{vw}: unknown code shows error')
        await login(pg, 'mq-27 12')
        check(await pg.evaluate("localStorage.getItem('jejakUmrah.code')==='MQ2712' && !!localStorage.getItem('jejakUmrah.trip') && DAYS.length===12"), f'{vw}: unlocked with normalised code, cached')
        check(await pg.evaluate("Object.keys(localStorage).every(k=>k.startsWith('jejakUmrah.'))"), f'{vw}: only jejakUmrah.* storage keys')
        check(not errs, f'{vw}: no page errors {errs}')
        await ctx.close()
      ctx = await b.new_context(viewport={'width': 390, 'height': 844}, timezone_id='Asia/Riyadh'); pg = await ctx.new_page(); await pg.route('**/api.open-meteo.com/**', lambda r: r.abort())
      await pg.goto(f'{url}?now={now.replace("+", "%2B")}#home'); await login(pg, code9)
      check(await pg.evaluate("DAYS.length===9"), 'second code opens a different group (9 days) on the same site')
      await ctx.close()
      ctx = await b.new_context(viewport={'width': 390, 'height': 844}, timezone_id='Asia/Riyadh'); pg = await ctx.new_page(); await pg.route('**/api.open-meteo.com/**', lambda r: r.abort())
      await pg.goto(f'{url}?now={now.replace("+", "%2B")}#home'); await login(pg, code)
      await pg.route('**/g/*.json', lambda r: r.abort()); await pg.reload(); await pg.wait_for_timeout(700)
      check(await pg.evaluate("!document.body.classList.contains('locked') && DAYS.length===12"), 'restart offline opens instantly from cache')
      await pg.unroute('**/g/*.json')
      await pg.evaluate("localStorage.setItem('jejakUmrah.tripId','old-build')"); await pg.reload(); await pg.wait_for_timeout(2500)
      check(await pg.evaluate("!document.body.classList.contains('locked') && localStorage.getItem('jejakUmrah.tripId')!=='old-build'"), 'changed group data + same code → silent re-decrypt')
      await pg.route('**/g/*.json', lambda r: r.fulfill(status=404, body='')); await pg.evaluate("localStorage.setItem('jejakUmrah.tripId','old-build')"); await pg.reload(); await pg.wait_for_timeout(1500)
      check(await pg.evaluate("!document.body.classList.contains('locked') && DAYS.length===12"), 'group archived (404) → keeps the cached schedule')
      await pg.unroute('**/g/*.json')
      await pg.evaluate("S.stamp={haram:'2026-12-28T00:00:00Z'}; save(); location.hash='#settings'"); await pg.wait_for_timeout(300)
      pg.on('dialog', lambda dg: asyncio.ensure_future(dg.accept()))
      await pg.click('#tripOut'); await pg.wait_for_timeout(400)
      check(await pg.evaluate("document.body.classList.contains('locked') && !localStorage.getItem('jejakUmrah.code') && !!localStorage.getItem('jejakUmrah.v1')"), 'Settings → log out locks, keeps personal data')
      await login(pg, code9); await pg.wait_for_timeout(900)
      check(await pg.evaluate("DAYS.length===9 && !!document.querySelector('#ngClear')"), 'switch to another group → offer to clear old group data')
      await pg.click('#ngClear'); check(await pg.evaluate("Object.keys(S.stamp).length===0"), 'old group stamps cleared')
      await b.close()
  finally: srv.terminate()
  print('LULUS' if not fails else f'GAGAL ({len(fails)})'); sys.exit(1 if fails else 0)
asyncio.run(main())
