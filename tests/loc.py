"""Saya di sini (feature "loc"): home card during the trip, #loc gets GPS and builds the WhatsApp/SMS message
(name, Maps link, Saudi time, accuracy, nearest place, meeting point), family names & numbers (#keluarga),
Mod Anak big button, Titik berkumpul button, switch OFF hides everything, permission denied shows help."""
import asyncio, sys, urllib.parse
from playwright.async_api import async_playwright
from _tu import SITES, serve, login

HARAM = {'latitude': 21.4227, 'longitude': 39.8259, 'accuracy': 12}
async def main():
  d, code, now, pre, post = SITES['sample']; srv, url = serve(d); fails = []
  def check(c, msg):
    print(('ok   ' if c else 'FAIL ') + msg)
    if not c: fails.append(msg)
  try:
    async with async_playwright() as p:
      b = await p.chromium.launch()
      async def open_(n, perm=True, vp=(390, 844)):
        ctx = await b.new_context(viewport={'width': vp[0], 'height': vp[1]}, timezone_id='Asia/Riyadh', geolocation=HARAM, permissions=['geolocation'] if perm else [])
        pg = await ctx.new_page(); await pg.route('**/api.open-meteo.com/**', lambda r: r.abort())
        errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto(f'{url}?now={n.replace("+", "%2B")}#home'); await login(pg, code); await pg.wait_for_timeout(500); return ctx, pg, errs
      ctx, pg, errs = await open_(now)
      check(await pg.locator('.lochome').count() == 1, 'trip day: "Saya di sini" card on Hari Ini')
      check(await pg.locator('.famprompt').count() == 1, 'names still Ayah/Ibu/Anak: rename prompt on Hari Ini')
      await pg.evaluate("go('keluarga')"); await pg.wait_for_timeout(250)
      await pg.fill('[data-fn="0"]', 'Aziz'); await pg.dispatch_event('[data-fn="0"]', 'change')
      await pg.fill('[data-fn="1"]', 'Siti'); await pg.dispatch_event('[data-fn="1"]', 'change')
      await pg.fill('[data-fp="1"]', '012-345 6789'); await pg.dispatch_event('[data-fp="1"]', 'change')
      await pg.fill('[data-fn="2"]', 'Umar'); await pg.dispatch_event('[data-fn="2"]', 'change')
      fam = await pg.evaluate("S.family.map(f=>[f.n,f.tel||''])")
      check(fam[0][0] == 'Aziz' and fam[1] == ['Siti', '0123456789'] and fam[2][0] == 'Umar', f'#keluarga: own names + phone saved {fam}')
      await pg.evaluate("go('home')"); await pg.wait_for_timeout(250)
      check(await pg.locator('.famprompt').count() == 0, 'rename prompt gone once a name is set')
      await pg.evaluate("go('tilawah')"); await pg.wait_for_timeout(250)
      chips = await pg.evaluate("[...document.querySelectorAll('.til-who .chip')].map(c=>c.textContent.trim())")
      check('Aziz' in chips and 'Siti' in chips and any('Umar' in c for c in chips) and await pg.locator('.til-who [data-go=keluarga]').count() == 1, f'Tilawah chips use own names + rename pencil {chips}')
      await pg.evaluate("go('loc')"); await pg.wait_for_function("LOC.st==='ok'", timeout=8000); await pg.wait_for_timeout(150)
      msg = await pg.inner_text('.locmsg')
      check('Saya di sini' in msg and 'Aziz' in msg and 'maps.google.com/?q=21.42270,39.82590' in msg and 'waktu Saudi' in msg and '±10 m' in msg, 'message: name, Maps link, Saudi time, accuracy')
      check('Dekat:' in msg, f'message: nearest place from the library ({[l for l in msg.splitlines() if "Dekat" in l]})')
      wa = await pg.get_attribute('[data-locsend="wa|1"]', 'href'); sms = await pg.get_attribute('[data-locsend="sms|1"]', 'href')
      check(wa.startswith('https://wa.me/60123456789?text=') and 'Aziz' in urllib.parse.unquote(wa), 'WhatsApp to Siti: wa.me/60123456789 with the message')
      check(sms.startswith('sms:+60123456789') and 'body=' in sms, 'SMS to Siti: sms:+60123456789 …body=')
      check((await pg.get_attribute('[data-locsend="wa|"]', 'href')).startswith('https://wa.me/?text='), 'WhatsApp — choose person (no number)')
      check(await pg.locator('[data-locsend="wa|0"]').count() == 0 and await pg.locator('.locnum').count() == 1, 'sender not in the list; Umar without number → "Tambah nombor" card')
      await pg.evaluate("go('meet')"); await pg.wait_for_timeout(200)
      await pg.fill('#mN', 'Pintu 79'); await pg.click('#mAdd'); await pg.wait_for_timeout(150)
      check(await pg.locator('#view [data-go=loc]').count() >= 1, 'Titik berkumpul: "Saya di sini" button')
      await pg.evaluate("go('loc')"); await pg.wait_for_timeout(300)
      check('Titik berkumpul kami: Pintu 79' in await pg.inner_text('.locmsg'), 'message: last meeting point')
      await pg.evaluate("go('kids')"); await pg.wait_for_timeout(200)
      check(await pg.locator('.kidlocbtn').count() == 1, 'Mod Anak: big "Saya terpisah" button')
      await pg.click('.kidlocbtn'); await pg.wait_for_timeout(300)
      km = await pg.inner_text('.locmsg')
      check('Umar di sini' in km and await pg.locator('.kidloc').count() == 1 and await pg.locator('#view [data-go=lost]').count() >= 1, 'kid mode: message in the child\'s name, big layout, "Saya sesat" card link')
      check(await pg.locator('[data-locsend="wa|1"]').count() == 1 and await pg.locator('[data-locsend="wa|0"]').count() == 0, 'kid mode: can send to Siti; Aziz has no number yet')
      await pg.evaluate("S.lang='en'; save(); go('loc')"); await pg.wait_for_timeout(250)
      check("I'm here" in await pg.inner_text('.locmsg') and 'Saudi time' in await pg.inner_text('.locmsg'), 'EN message')
      await pg.evaluate("S.lang='bm'; save()")
      await pg.screenshot(path='/tmp/jejak-shots/loc.png', full_page=True)
      await pg.evaluate("TRIP_RAW.features=Object.assign({},TRIP_RAW.features,{loc:false}); go('home')"); await pg.wait_for_timeout(250)
      check(await pg.locator('.lochome').count() == 0, 'switch OFF: no home card')
      await pg.evaluate("go('kids')"); await pg.wait_for_timeout(150); k0 = await pg.locator('.kidlocbtn').count()
      await pg.evaluate("go('meet')"); await pg.wait_for_timeout(150); m0 = await pg.locator('#view button[data-go=loc]').count()
      await pg.evaluate("go('loc')"); await pg.wait_for_timeout(150)
      check(k0 == 0 and m0 == 0 and await pg.locator('.locpos').count() == 0, 'switch OFF: no kids/meet buttons, #loc falls back')
      check(not errs, f'no page errors {errs}'); await ctx.close()
      ctx, pg, errs = await open_(pre)
      check(await pg.locator('.lochome').count() == 0, 'a week before departure: no home card')
      await ctx.close()
      ctx, pg, errs = await open_(post)
      check(await pg.locator('.lochome').count() == 0, 'after the trip: no home card'); await ctx.close()
      ctx, pg, errs = await open_(now, perm=False)
      await pg.evaluate("go('loc')"); await pg.wait_for_function("LOC.st==='err'", timeout=8000); await pg.wait_for_timeout(100)
      check('ditolak' in await pg.inner_text('.locpos') and await pg.locator('#locAgain').count() == 1, 'permission denied: help text + Cuba semula')
      check(not errs, f'denied: no page errors {errs}'); await ctx.close()
      await b.close()
  finally:
    srv.terminate()
  print('LULUS' if not fails else f'{len(fails)} GAGAL'); sys.exit(1 if fails else 0)
asyncio.run(main())
