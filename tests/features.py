"""Per-group feature switches (trip.json "features"): the sample group (Jejak defaults: til/route/cd/jurnal/tasbih ON,
lesson/card/qr/fx OFF) and ujian-9 (no "features" = everything ON) on the same site."""
import asyncio, sys
from playwright.async_api import async_playwright
from _tu import SITES, serve, login

async def main():
  d, code, now, pre, *_ = SITES['sample']; code9, now9 = SITES['trip9'][1], SITES['trip9'][2]; srv, url = serve(d); fails = []
  def check(c, msg):
    print(('ok   ' if c else 'FAIL ') + msg)
    if not c: fails.append(msg)
  try:
    async with async_playwright() as p:
      b = await p.chromium.launch()
      async def open_(c, n):
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, timezone_id='Asia/Riyadh'); pg = await ctx.new_page(); await pg.route('**/api.open-meteo.com/**', lambda r: r.abort())
        errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto(f'{url}?now={n.replace("+", "%2B")}#home'); await login(pg, c); await pg.wait_for_timeout(500); return ctx, pg, errs
      ctx, pg, errs = await open_(code, now)
      nav = await pg.evaluate("[...document.querySelectorAll('#bnav a')].map(a=>a.dataset.go)")
      check('tilawah' in nav and len(nav) == 7, f'sample: Tilawah tab in nav {nav}')
      check(await pg.evaluate("jejakOn() && !document.querySelector('.refl') && ![...document.querySelectorAll('[data-jx=share]')].length && document.querySelectorAll('.jtile').length===3"), 'sample: Jejak page has route map + 3 tiles, no lesson card, no share tile')
      await pg.evaluate("go('more')"); await pg.wait_for_timeout(200)
      t = await pg.evaluate("[...document.querySelectorAll('.tiles .tile')].map(a=>a.dataset.go)")
      check('jurnal' in t and 'kongsi' not in t, f'sample: Lagi has Jurnal, no Kongsi app {t}')
      await pg.evaluate("go('kongsi')"); await pg.wait_for_timeout(200)
      check(not await pg.evaluate("!!document.querySelector('.til-qr, #qrBox, .qrbig, canvas.qr')") and 'Kongsi app' not in await pg.inner_text('#view'), 'sample: #kongsi falls back (QR off)')
      check(await pg.evaluate("RM()===true"), 'sample: fx off → animations treated as reduced motion')
      check(not errs, f'sample: no page errors {errs}'); await ctx.close()
      ctx, pg, errs = await open_(code, pre)
      check(await pg.evaluate("!!document.querySelector('#cdl, .cd-live, .cdl')") or 'BERLEPAS' in (await pg.inner_text('#view')).upper(), 'sample pre-trip: live countdown (cd on)')
      await ctx.close()
      ctx, pg, errs = await open_(code9, now9)
      nav = await pg.evaluate("[...document.querySelectorAll('#bnav a')].map(a=>a.dataset.go)")
      check('tilawah' in nav, 'ujian-9 (no switches): everything on, Tilawah in nav')
      check(await pg.evaluate("document.querySelectorAll('.jtile').length===4 && !!document.querySelector('.refl')"), 'ujian-9: Jejak page with lesson card and 4 tiles')
      await pg.evaluate("go('more')"); await pg.wait_for_timeout(200)
      t = await pg.evaluate("[...document.querySelectorAll('.tiles .tile')].map(a=>a.dataset.go)")
      check('kongsi' in t, 'ujian-9: Kongsi app tile')
      check(not errs, f'ujian-9: no page errors {errs}'); await ctx.close()
      await b.close()
  finally: srv.terminate()
  print('LULUS' if not fails else f'GAGAL ({len(fails)})'); sys.exit(1 if fails else 0)
asyncio.run(main())
