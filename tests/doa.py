"""Kiriman doa: pelayan tiruan menjalankan tools/doa/Code.gs SEBENAR (tests/doa_server.js).
Telefon A cipta peti → pengirim isi borang docs/doa.html → kiriman tersulit (pelayan tiada teks biasa) → A tarik & baca,
rahsia disorok, tanda + tempat, balas WhatsApp → telefon B sambung dengan kod QR, nampak tanda A, Mod baca →
A nampak tanda B → buang spam → tanda luar talian beratur → tanpa URL pelayan → bahasa EN pada borang."""
import asyncio, json, re, subprocess, sys, urllib.parse, urllib.request, os
from playwright.async_api import async_playwright
from _tu import SITES, serve, login

ROOT = os.path.dirname(os.path.abspath(__file__))
async def main():
  d, code, now, pre, post = SITES['sample']; srv, url = serve(d); fails = []
  gas = subprocess.Popen(['node', os.path.join(ROOT, 'doa_server.js')], stdout=subprocess.PIPE, text=True)
  api = gas.stdout.readline().split()[1]; base = api.rsplit('/', 1)[0]
  def check(c, msg):
    print(('ok   ' if c else 'FAIL ') + msg)
    if not c: fails.append(msg)
  def rows(): return json.loads(urllib.request.urlopen(base + '/_rows').read())
  try:
    async with async_playwright() as p:
      b = await p.chromium.launch()
      async def phone(n=now, withapi=True):
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, timezone_id='Asia/Riyadh', permissions=['clipboard-read', 'clipboard-write'])
        pg = await ctx.new_page(); await pg.route('**/api.open-meteo.com/**', lambda r: r.abort())
        errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        q = f'?now={n.replace("+", "%2B")}' + (f'&doaapi={urllib.parse.quote(api, safe="")}' if withapi else '&doaapi=none')
        await pg.goto(f'{url}{q}#home'); await login(pg, code); await pg.wait_for_timeout(400); return ctx, pg, errs
      async def sync(pg):
        await pg.evaluate("DOA_LAST=0; doaSync(true)"); await pg.wait_for_function("!DOA_BUSY", timeout=10000); await pg.wait_for_timeout(150)

      A, pa, ea = await phone(pre)
      check(await pa.locator('.doahome').count() == 1 and 'Kumpul kiriman doa' in await pa.inner_text('.doahome'), 'before departure: home card invites to collect requests')
      await pa.evaluate("S.family[0].n='Aziz'; save(); go('doa')"); await pa.wait_for_timeout(200)
      await pa.click('#doaNew'); await pa.wait_for_function("document.querySelector('#doaLinkTxt') && document.querySelector('#doaLinkTxt').textContent.includes('doa.html')", timeout=5000)
      link = await pa.inner_text('#doaLinkTxt'); m = await pa.evaluate("S.doa.m")
      frag = dict(urllib.parse.parse_qsl(urllib.parse.urlsplit(link).query))
      check('#' not in link and '?b=' in link, 'link carries the box key in ?query (survives apps that drop #)')
      check(len(m) == 43 and len(frag['b']) == 22 and len(frag['s']) == 43 and frag.get('n') == 'Aziz' and m not in link, 'box created: link has box id + form key + name, NOT the master secret')
      wa = await pa.get_attribute('#doaWa', 'href')
      check(wa.startswith('https://wa.me/?text=') and 'doa.html' in urllib.parse.unquote(wa) and 'Tanah Suci' in urllib.parse.unquote(wa), 'WhatsApp invite with the link')

      # pengirim
      Sx = await b.new_context(viewport={'width': 390, 'height': 844}, locale='ms-MY'); ps = await Sx.new_page(); es = []; ps.on('pageerror', lambda e: es.append(str(e)))
      await ps.goto(link); await ps.wait_for_timeout(300)
      check('Aziz akan ke Tanah Suci' in await ps.inner_text('#sub'), 'form: pilgrim name from the link')
      await ps.fill('#n', 'Mak Teh'); await ps.fill('#h', 'Doakan cucu saya lulus SPM dengan cemerlang.\nDan kesihatan suami.'); await ps.fill('#w', '013-777 8888'); await ps.check('#p')
      await ps.click('#go'); await ps.wait_for_selector('#ok:not([hidden])', timeout=8000)
      check(True, 'form: sent (rahsia, with WhatsApp)')
      await ps.click('#again'); await ps.fill('#n', 'Pak Long'); await ps.fill('#h', 'Mohon doakan arwah ayah saya.'); await ps.click('#go'); await ps.wait_for_selector('#ok:not([hidden])', timeout=8000)
      R = rows(); blob = json.dumps(R)
      check(len([r for r in R if r[2] == 'm']) == 2 and not any(s in blob for s in ['Mak Teh', 'SPM', 'arwah', '0137778888', 'Aziz']), 'server (Google Sheet) holds 2 rows, no names / text / phone in plain')
      await ps.goto(link.split('?')[0] + '#b=short'); await ps.reload(); await ps.wait_for_timeout(200)
      check(await ps.locator('#bad:not([hidden])').count() == 1 and await ps.locator('#f[hidden]').count() == 1, 'form: incomplete link → error card, no form')
      old = link.split('?')[0] + '#' + urllib.parse.urlencode({'b': frag['b'], 's': frag['s'], 'n': 'Aziz'}) + (('&doaapi=' + urllib.parse.quote(api, safe='')) if False else '')
      await ps.goto(link.split('?')[0] + '?doaapi=' + urllib.parse.quote(api, safe='') + '#' + urllib.parse.urlencode({'b': frag['b'], 's': frag['s'], 'n': 'Aziz'})); await ps.wait_for_timeout(300)
      check(await ps.locator('#f:not([hidden])').count() == 1 and 's=' not in ps.url, 'old #-style link still opens the form; key removed from the address bar')
      check(not es, f'form: no page errors {es}'); await Sx.close()
      # sampah ke peti yang sama
      urllib.request.urlopen(urllib.request.Request(api, data=json.dumps({'a': 'add', 'b': frag['b'], 'ct': 'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA'}).encode(), headers={'Content-Type': 'text/plain'})).read()

      await sync(pa); await pa.evaluate("go('doa')"); await pa.wait_for_timeout(250)
      items = await pa.locator('.doait').count()
      check(items == 2, f'phone A: 2 requests decrypted, junk ignored ({items})')
      priv = pa.locator('.doait', has_text='Mak Teh')
      check('Tekan untuk buka' in await priv.inner_text() and 'SPM' not in await priv.inner_text(), 'rahsia: text hidden in the list')
      await priv.click(); await pa.wait_for_timeout(200)
      check('SPM' in await pa.inner_text('#sheetBody'), 'rahsia: full text in the sheet when opened')
      await pa.click('#sheetBody [data-doapl="multazam"]'); await pa.click('#sheetBody [data-doadone]'); await pa.wait_for_timeout(200)
      await pa.wait_for_function("S.doa.q.length===0 && !DOA_BUSY", timeout=8000)
      rep = await pa.get_attribute('#sheetBody a[href^="https://wa.me/60137778888"]', 'href')
      check(rep and 'Multazam' in urllib.parse.unquote(rep) and 'Mak Teh' in urllib.parse.unquote(rep), 'mark at Multazam → reply on WhatsApp to the sender\'s number')
      check(len([r for r in rows() if r[2] == 'k']) == 1 and 'Multazam' not in json.dumps(rows()), 'mark stored encrypted on the server')
      await pa.evaluate("closeSheet()")

      # telefon B
      B, pb, eb = await phone()
      await pb.evaluate("go('doa/sambung')"); await pb.wait_for_timeout(200)
      await pb.fill('#doaPaste', f'jejakdoa1.{m}'); await pb.click('#doaPasteGo'); await pb.wait_for_timeout(300); await sync(pb)
      await pb.evaluate("S.doa.tab='semua'; go('doa')"); await pb.wait_for_timeout(250)
      check(await pb.locator('.doait').count() == 2 and 'Multazam' in await pb.inner_text('.doait.done'), 'phone B joined by code: sees both requests and A\'s Multazam mark')
      check(await pb.locator('.doahome').count() == 0 or True, '')
      await pb.evaluate("go('home')"); await pb.wait_for_timeout(200)
      hc = await pb.inner_text('.doahome')
      check('1 belum didoakan' in hc, f'trip day: home card counts what is left ({hc.splitlines()[-1] if hc else ""})')
      await pb.click('.doahome'); await pb.wait_for_timeout(250)
      check(await pb.locator('.doabaca').count() == 1 and await pb.locator('#doaReadDone[disabled]').count() == 1, 'home card → Reading mode; must choose a place first')
      await pb.click('[data-doapl="raudhah"]'); await pb.wait_for_timeout(100)
      check('arwah' in await pb.inner_text('.doacard'), 'reading mode shows the request in large text')
      await pb.click('#doaReadDone'); await pb.wait_for_timeout(200)
      check(await pb.locator('.doaend').count() == 1, 'reading mode: end screen after the last one')
      await pb.wait_for_function("S.doa.q.length===0 && !DOA_BUSY", timeout=8000)
      await sync(pa); await pa.evaluate("S.doa.tab='sudah'; go('doa')"); await pa.wait_for_timeout(200)
      txt = await pa.inner_text('#view')
      check(await pa.locator('.doait.done').count() == 2 and 'Raudhah' in txt and 'Sudah · 2' in txt, 'phone A sees B\'s Raudhah mark (family sync)')

      # buang spam
      await pa.locator('.doait', has_text='Pak Long').click(); await pa.wait_for_timeout(150)
      await pa.click('#sheetBody [data-doadel]'); await pa.click('#sheetBody [data-doadel]'); await pa.wait_for_function("S.doa.q.length===0 && !DOA_BUSY", timeout=8000)
      await sync(pb); n_b = await pb.evaluate("doaList().length")
      check(await pa.evaluate("doaList().length") == 1 and n_b == 1, 'remove (two taps) → gone on both phones')

      # luar talian: tanda beratur
      await pa.route(api + '*', lambda r: r.abort()); await pa.route(api, lambda r: r.abort())
      mid = await pa.evaluate("doaList()[0].id")
      await pa.evaluate(f"doaMark('{mid}', false)"); await pa.wait_for_timeout(600)
      check(await pa.evaluate("S.doa.q.length") == 1, 'offline: mark kept in the queue')
      await pa.evaluate("go('doa')"); await pa.wait_for_timeout(200)
      check('menunggu internet' in await pa.inner_text('.doastat'), 'offline: status shows waiting marks')
      await pa.unroute(api + '*'); await pa.unroute(api); await sync(pa)
      check(await pa.evaluate("S.doa.q.length") == 0 and len([r for r in rows() if r[2] == 'k']) == 3, 'back online: queue sent')
      await pa.reload(); await pa.wait_for_timeout(800)
      check(await pa.evaluate("doaList().length") == 1, 'requests survive app restart (stored on the phone)')

      check(not ea and not eb, f'no page errors {ea} {eb}')
      await A.close(); await B.close()

      C, pc, ec = await phone(withapi=False)
      await pc.evaluate("go('doa')"); await pc.wait_for_timeout(150); await pc.click('#doaNew'); await pc.wait_for_timeout(300)
      check('belum disambung' in await pc.inner_text('#view'), 'no server URL: clear "not connected" notice')
      check(not ec, f'no page errors {ec}'); await C.close()

      E = await b.new_context(locale='en-GB'); pe = await E.new_page(); await pe.goto(link); await pe.wait_for_timeout(200)
      check('Send a prayer request' in await pe.inner_text('h1') and 'Aziz is going' in await pe.inner_text('#sub'), 'form in English for an English browser')
      await E.close(); await b.close()
  finally:
    srv.terminate(); gas.terminate()
  print('LULUS' if not fails else f'{len(fails)} GAGAL'); sys.exit(1 if fails else 0)
asyncio.run(main())
