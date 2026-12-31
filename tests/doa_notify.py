"""Maklumkan pengirim + ubah masa didoakan. (asal: Kiriman doa ikut penerima: pautan setiap ahli membawa nama ahli itu (?u=), doa disimpan dengan 'to'.
Ketua nampak semua + label 'Untuk' + tapis; isteri nampak doa melalui pautannya sahaja (termasuk rahsia);
doa lama tanpa penerima → ketua tetapkan, kemudian penerima nampak."""
import asyncio, json, subprocess, urllib.parse, os
from playwright.async_api import async_playwright
from _tu import SITES, serve, login

ROOT = os.path.dirname(os.path.abspath(__file__))
FAM = "[{n:'Aziz',g:'m',kid:false},{n:'Nor Zulaikha',g:'f',kid:false},{n:'Umar',g:'m',kid:true}]"
async def main():
  d, code, now, pre, post = SITES['sample']; srv, url = serve(d); fails = []
  gas = subprocess.Popen(['node', os.path.join(ROOT, 'doa_server.js')], stdout=subprocess.PIPE, text=True)
  api = gas.stdout.readline().split()[1]
  def check(c, msg):
    print(('ok   ' if c else 'FAIL ') + msg)
    if not c: fails.append(msg)
  try:
    async with async_playwright() as p:
      b = await p.chromium.launch()
      async def phone(me):
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, timezone_id='Asia/Riyadh')
        pg = await ctx.new_page(); await pg.route('**/api.open-meteo.com/**', lambda r: r.abort())
        errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto(f'{url}?now={now.replace("+", "%2B")}&doaapi={urllib.parse.quote(api, safe="")}#home'); await login(pg, code)
        await pg.evaluate(f"S.family={FAM}; S.headName='Aziz'; profSet({me}); save(); render(); 0"); await pg.wait_for_timeout(200)
        return ctx, pg, errs
      async def sync(pg):
        await pg.evaluate("DOA_LAST=0; doaSync(true)"); await pg.wait_for_function("!DOA_BUSY", timeout=10000); await pg.wait_for_timeout(150)
      async def link(pg):
        await pg.evaluate("go('doa')"); await pg.wait_for_function("document.querySelector('#doaLinkTxt') && document.querySelector('#doaLinkTxt').textContent.includes('doa.html')", timeout=5000)
        return await pg.inner_text('#doaLinkTxt')
      async def send(lk, n, h, priv=False):
        c = await b.new_context(); s = await c.new_page(); await s.goto(lk); await s.wait_for_timeout(250)
        await s.fill('#n', n); await s.fill('#h', h)
        if priv: await s.check('#p')
        await s.click('#go'); await s.wait_for_selector('#ok:not([hidden])', timeout=8000); await c.close()

      A, pa, ea = await phone(0)
      await pa.evaluate("go('doa')"); await pa.wait_for_timeout(150); await pa.click('#doaNew')
      la = await link(pa); m = await pa.evaluate("S.doa.m")
      c = await b.new_context(); s = await c.new_page(); await s.goto(la); await s.wait_for_timeout(250)
      await s.fill('#n', 'Pak Long'); await s.fill('#h', 'Doakan anak saya lulus.')
      if await s.locator('#w').count(): await s.fill('#w', '0129876543')
      await s.click('#go'); await s.wait_for_selector('#ok:not([hidden])', timeout=8000); await c.close()
      await sync(pa); await pa.evaluate("S.doa.tab='belum'; go('doa')"); await pa.wait_for_timeout(200)
      check(await pa.locator('[data-doatab="maklum"]').count() == 0, 'tiada tab "Belum dimaklumkan" sebelum didoakan')
      await pa.locator('.doait').first.click(); await pa.wait_for_timeout(200)
      await pa.click('#sheetBody [data-doapl]'); await pa.click('#sheetBody [data-doadone]'); await pa.wait_for_timeout(250)
      wa = await pa.get_attribute('#sheetBody [data-doawa]', 'href') or ''
      check('wa.me/60129876543' in wa, f'butang Maklumkan pengirim ke nombornya ({wa[:40]})')
      await pa.evaluate("closeSheet(); render()"); await pa.wait_for_timeout(150)
      check('1' in await pa.inner_text('[data-doatab="maklum"]'), 'tab "Belum dimaklumkan · 1" muncul selepas didoakan')
      await pa.click('[data-doatab="maklum"]'); await pa.wait_for_timeout(150)
      check(await pa.locator('.doait').count() == 1, 'tab Belum dimaklumkan: 1 doa')
      await pa.locator('.doait').first.click(); await pa.wait_for_timeout(200)
      # ubah masa didoakan
      await pa.click('#sheetBody [data-doaedt]'); await pa.wait_for_timeout(150)
      v = await pa.input_value('#doaEdtIn'); check(len(v) == 16, f'kotak tarikh/masa diisi masa sekarang ({v})')
      await pa.fill('#doaEdtIn', v[:11] + '05:30'); await pa.click('#sheetBody [data-doaedtsave]'); await pa.wait_for_timeout(200)
      at = await pa.evaluate("Object.values(S.doa.mk)[0].at")
      check(at.endswith('02:30:00.000Z') and at[:10] == v[:10], f'masa didoakan disimpan 5:30 pagi waktu Saudi ({at})')
      check('5:30' in await pa.inner_text('#sheetBody'), 'sheet tunjuk masa baru')
      # maklumkan melalui WhatsApp
      async with pa.context.expect_page() as pop: await pa.click('#sheetBody [data-doawa]')
      await (await pop.value).close(); await pa.wait_for_timeout(600)
      check(await pa.locator('#sheetBody .doantask').count() == 1, 'lepas tekan WhatsApp, app tanya "Dah hantar mesej?"')
      await pa.click('#sheetBody .doantask [data-doant]'); await pa.wait_for_timeout(200)
      check('sudah dimaklumkan' in (await pa.inner_text('#sheetBody')).lower(), 'rekod "Pengirim sudah dimaklumkan" + tarikh')
      await pa.evaluate("closeSheet(); render()"); await pa.wait_for_timeout(150)
      check(await pa.locator('.doait').count() == 0, 'tab Belum dimaklumkan kini kosong')
      nt = await pa.evaluate("JSON.stringify(S.doa.nt)")
      # telefon kedua: terima masa yang diubah dari pelayan
      W, pw, ew = await phone(1)
      await pw.evaluate("go('doa/sambung')"); await pw.wait_for_timeout(150)
      await pw.fill('#doaPaste', f'jejakdoa1.{m}'); await pw.click('#doaPasteGo'); await pw.wait_for_timeout(300)
      await sync(pa); await sync(pw)
      at2 = await pw.evaluate("(Object.values(S.doa.mk)[0]||{}).at||''")
      check(at2 == at, f'telefon lain terima masa didoakan yang diubah ({at2})')
      check(not ea and not ew, f'tiada ralat halaman {ea} {ew}')
      await b.close()
  finally:
    gas.kill(); srv.terminate()
  print('SEMUA LULUS' if not fails else f'GAGAL: {fails}')
  if fails: raise SystemExit(1)
asyncio.run(main())
