"""v3.0 direct: telefon yang pernah guna versi lama (v1.x / v2.x dengan kod rombongan) direset SEKALI.
Semua data app dipadam KECUALI peti Kiriman doa; kemudian app terus terbuka tanpa kod. Selepas itu data baru kekal."""
import asyncio, json, sys
from playwright.async_api import async_playwright
from _tu import SITES, serve, login

OLD = {'lang': 'bm', 'family': [{'n': 'Aziz', 'g': 'm', 'kid': False}], 'til': {'p': {'1': 1}, 'remote': {}, 'tab': 0},
       'journal': {'1': 'nota lama'}, 'tripId': 'MQ2712|2026-12-27',
       'doa': {'m': 'peti-ujian-123', 'nm': 'Aziz & keluarga', 'it': {'k1': {'n': 'Mak Long', 'h': 'Doakan kesihatan', 'w': '', 'p': False, 'l': 'bm', 'at': '2026-12-14T10:00:00Z'}},
               'mk': {}, 'dl': {}, 'q': [], 'at': '', 'pl': '', 'tab': 'belum'}}
async def main():
  d, _, now, *_ = SITES['sample']; srv, url = serve(d); fails = []
  def check(c, m):
    print(('ok   ' if c else 'FAIL ') + m)
    if not c: fails.append(m)
  try:
    async with async_playwright() as p:
      b = await p.chromium.launch(); ctx = await b.new_context(viewport={'width': 390, 'height': 844}); pg = await ctx.new_page()
      await pg.route('**/api.open-meteo.com/**', lambda r: r.abort())
      errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
      await pg.goto(url + 'version.json')   # origin sahaja, app belum jalan
      await pg.evaluate("""o => { localStorage.clear(); localStorage.setItem('jejakUmrah.v1', JSON.stringify(o));
        localStorage.setItem('jejakUmrah.code','MQ2712'); localStorage.setItem('jejakUmrah.trip','{"x":1}'); localStorage.setItem('jejakUmrah.tripId','abc');
        localStorage.setItem('temanUmrah.v1','{"keep":1}'); }""", OLD)
      await pg.goto(f'{url}?now={now.replace("+", "%2B")}#home'); await login(pg)
      st = await pg.evaluate("JSON.parse(localStorage.getItem('jejakUmrah.v1')||'{}')")
      keys = await pg.evaluate("Object.keys(localStorage)")
      check(not await pg.evaluate("!!document.querySelector('#gCode')"), 'tiada skrin kod rombongan')
      tb=(await pg.inner_text('.topbar')).upper(); check(await pg.evaluate("DAYS.length") == 12 and 'JEJAK UMRAH' in tb and 'MUQMEEN' not in tb, 'jadual 12 hari terus dibuka, bar atas jenama Jejak Umrah sahaja')
      check(st.get('doa', {}).get('m') == 'peti-ujian-123' and 'k1' in st['doa'].get('it', {}), 'peti doa + kiriman lama dikekalkan')
      check(st.get('family', [{}])[0].get('n', '') == '' and not st.get('journal') and '1' not in (st.get('til', {}).get('p') or {}), 'nama, jurnal & Tilawah lama dikosongkan')
      check(not any(k in keys for k in ('jejakUmrah.code', 'jejakUmrah.trip', 'jejakUmrah.tripId')), 'kunci kod/trip v2 dibuang')
      check('temanUmrah.v1' in keys, 'data app lain (Teman Umrah) tidak disentuh')
      check(await pg.evaluate("localStorage.getItem('jejakUmrah.r3')") == '1', 'tanda reset ditulis')
      await pg.goto(f'{url}?now={now.replace("+", "%2B")}#doa'); await login(pg)
      check('Mak Long' in await pg.inner_text('#view'), 'Kiriman doa lama nampak dalam app')
      await pg.evaluate("S.family[0].n='Aziz'; save()"); await pg.reload(); await login(pg)
      check(await pg.evaluate("S.family[0].n") == 'Aziz', 'reset hanya sekali: data baru kekal selepas buka semula')
      check(not errs, 'tiada ralat JS: ' + '; '.join(errs[:3]))
      await b.close()
  finally: srv.terminate()
  print('\n' + ('SEMUA LULUS' if not fails else f'{len(fails)} GAGAL')); sys.exit(1 if fails else 0)
asyncio.run(main())
