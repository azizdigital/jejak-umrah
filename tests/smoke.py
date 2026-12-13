"""Smoke test: unlock with the group code, open every screen (BM & EN) for the 12-day sample and the 9-day
synthetic trip at 3 viewports, collect console/page errors and bad output, save screenshots.
Run: node tests/build_fixtures.js && python3 tests/smoke.py"""
import asyncio, sys
from playwright.async_api import async_playwright
from _tu import SITES, VIEWPORTS, SHOTS, serve, login, bad_output

BASE = ['home','plan','places','check','check/pack','check/leg','kids','kids/pasport','more','contacts','hotel','meet','lost','money','weather','remind','gifts','gifts/titip','tu','settings','jurnal','kongsi']

async def site(b, key, errs):
  d, code, now, pre, post = SITES[key]; srv, url = serve(d)
  try:
    for vw, vh in VIEWPORTS:
      for lang in (['bm', 'en'] if vw == 390 else ['bm']):
        ctx = await b.new_context(viewport={'width': vw, 'height': vh}, device_scale_factor=1, timezone_id='Asia/Riyadh', locale='ms-MY', service_workers='block')
        pg = await ctx.new_page(); await pg.route('**/api.open-meteo.com/**', lambda r: r.abort())
        tag = f'[{key} {vw}x{vh} {lang}]'
        pg.on('console', lambda m, tag=tag: m.type == 'error' and 'ERR_FAILED' not in m.text and 'Failed to load resource' not in m.text and errs.append(f'{tag} console: {m.text}'))
        pg.on('pageerror', lambda e, tag=tag: errs.append(f'{tag} pageerror: {e}'))
        pg.on('response', lambda r, tag=tag: r.status >= 400 and errs.append(f'{tag} HTTP {r.status} {r.url}'))
        await pg.goto(f'{url}?now={now.replace("+", "%2B")}#home')
        await login(pg, code)
        await pg.evaluate(f"S.lang='{lang}';S.pwaHideInstall=1;save();$('#bnav').innerHTML=navHTML();render()")
        info = await pg.evaluate("({n:DAYS.length, fl:TRIP.flights.map(f=>f.id), pl:tripPlaceIds().slice(0,4), segs:jSegs().map(s=>s.f+'>'+s.t)})")
        routes = BASE + [f'day/{i}' for i in range(1, info['n'] + 1)] + [f'flight/{f}' for f in info['fl']] + [f'place/{p}' for p in info['pl']] + [f'atlas/{i}' for i in (1, 3, info['n'])]
        if vw == 390 and lang == 'bm': print(key, 'days', info['n'], 'flights', info['fl'], 'route', ' '.join(info['segs']))
        for r in routes:
          await pg.evaluate(f"location.hash='#{r}'"); await pg.wait_for_timeout(450 if vw == 390 else 120)
          html = await pg.inner_html('#view')
          if not html.strip(): errs.append(f'{tag} {r}: empty view')
          bo = bad_output(html)
          if bo: errs.append(f'{tag} {r}: {bo} in output')
          if vw == 390 or r in ('home', 'plan', 'kids'):
            await pg.screenshot(path=f'{SHOTS}/{key}_{vw}_{lang}_{r.replace("/", "_")}.png')
        # share card renders for every option + pre/post states on the home screen
        await pg.evaluate("location.hash='#home'"); await pg.wait_for_timeout(150)
        n = await pg.evaluate("(async()=>{ const o=shareOpts(); for(const m of o.slice(0,3)){ const c=await renderShareCard(m); if(!c||c.width!==1080) throw new Error('card'); } return o.length; })()")
        if vw == 390 and lang == 'bm':
          c = await pg.evaluate("renderShareCard(shareOpts()[0]).then(c=>c.toDataURL('image/png'))")
          import base64; open(f'{SHOTS}/{key}_sharecard.png', 'wb').write(base64.b64decode(c.split(',')[1]))
        await ctx.close()
    for label, t in (('pre', pre), ('post', post)):
      ctx = await b.new_context(viewport={'width': 390, 'height': 844}, timezone_id='Asia/Riyadh', service_workers='block'); pg = await ctx.new_page()
      await pg.route('**/api.open-meteo.com/**', lambda r: r.abort())
      pg.on('pageerror', lambda e, label=label: errs.append(f'[{key} {label}] pageerror: {e}'))
      await pg.goto(f'{url}?now={t.replace("+", "%2B")}#home'); await login(pg, code)
      await pg.evaluate("S.pwaHideInstall=1;save();render()"); await pg.wait_for_timeout(300)
      for r in ('home', 'plan', 'kids', 'jurnal'):
        await pg.evaluate(f"location.hash='#{r}'"); await pg.wait_for_timeout(150)
        bo = bad_output(await pg.inner_html('#view'))
        if bo: errs.append(f'[{key} {label}] {r}: {bo}')
        await pg.screenshot(path=f'{SHOTS}/{key}_{label}_{r}.png')
      await pg.evaluate("location.hash='#home'"); await pg.wait_for_timeout(100)
      await pg.evaluate("(async()=>{ for(const m of shareOpts().slice(0,2)) await renderShareCard(m); })()")
      await ctx.close()
  finally: srv.terminate()

async def main():
  errs = []
  async with async_playwright() as p:
    b = await p.chromium.launch()
    for key in (sys.argv[1:] or SITES): await site(b, key, errs)
    await b.close()
  print('\n'.join(errs) or 'TIADA RALAT'); print(len(errs), 'isu'); sys.exit(1 if errs else 0)
asyncio.run(main())
