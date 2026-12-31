"""Kiriman doa ikut penerima: pautan setiap ahli membawa nama ahli itu (?u=), doa disimpan dengan 'to'.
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
      check(dict(urllib.parse.parse_qsl(urllib.parse.urlsplit(la).query)).get('u') == 'Aziz', 'pautan Aziz membawa penerima u=Aziz')
      W, pw, ew = await phone(1)
      await pw.evaluate("go('doa/sambung')"); await pw.wait_for_timeout(150)
      await pw.fill('#doaPaste', f'jejakdoa1.{m}'); await pw.click('#doaPasteGo'); await pw.wait_for_timeout(300)
      lw = await link(pw)
      check(dict(urllib.parse.parse_qsl(urllib.parse.urlsplit(lw).query)).get('u') == 'Nor Zulaikha', 'pautan isteri membawa penerima u=Nor Zulaikha')
      old = urllib.parse.urlunsplit(urllib.parse.urlsplit(la)._replace(query=urllib.parse.urlencode([(k, v) for k, v in urllib.parse.parse_qsl(urllib.parse.urlsplit(la).query) if k != 'u'])))

      await send(la, 'Pak Long', 'Doa untuk Aziz sahaja.')
      await send(lw, 'Kak Ros', 'Rahsia untuk Zulaikha.', priv=True)
      await send(lw, 'Mak Su', 'Doakan kesihatan mak.')
      await send(old, 'Tok Wan', 'Pautan lama tanpa penerima.')
      # pautan lama isteri (peti sendiri, tanpa ?u=), seperti yang sudah dikongsi sebelum kemas kini
      await pw.evaluate("(()=>{ const old=S.doa.m; S.doa.m=''; DOA_KM=''; })()")
      await pw.evaluate("go('doa')"); await pw.wait_for_timeout(150); await pw.click('#doaNew'); await pw.wait_for_function("document.querySelector('#doaLinkTxt') && document.querySelector('#doaLinkTxt').textContent.includes('doa.html')", timeout=5000)
      lwo = await pw.inner_text('#doaLinkTxt'); mw = await pw.evaluate("S.doa.m")
      q = [(k, v) for k, v in urllib.parse.parse_qsl(urllib.parse.urlsplit(lwo).query) if k != 'u']; q = [(k, 'Eika' if k == 'n' else v) for k, v in q]
      lwo = urllib.parse.urlunsplit(urllib.parse.urlsplit(lwo)._replace(query=urllib.parse.urlencode(q)))
      await send(lwo, 'Cik Yam', 'Melalui pautan lama Eika.')
      await send(lwo, 'Pak Mat', 'Satu lagi melalui Eika.')
      await pa.evaluate(f"S.doaOld=[{{m:'{mw}'}}]; save()")   # peti isteri sampai ke telefon ketua melalui sync keluarga
      await pw.evaluate(f"S.doaOld=[{{m:'{mw}'}}]; S.doa.m='{m}'; DOA_KM=''; save()")

      await sync(pa); await pa.evaluate("S.doa.tab='semua'; go('doa')"); await pa.wait_for_timeout(250)
      check(await pa.locator('.doait').count() == 6, 'ketua nampak semua 6 doa')
      t = (await pa.inner_text('#view')).lower()
      check('untuk: aziz' in t and 'untuk: nor zulaikha' in t and 'untuk siapa?' in t, 'setiap doa berlabel penerima; doa lama "Untuk siapa?"')
      await pa.screenshot(path='/tmp/doa_ketua.png', full_page=True)
      check(await pa.locator('.doabx[open]').count() == 1, 'kad "Pautan yang sudah dikongsi" terbuka (ada pautan belum dipadankan)')
      await pa.fill('#doaBxPaste', lwo); await pa.click('#doaBxGo'); await pa.wait_for_timeout(200)
      check(await pa.locator('.doabxrow.hi').count() == 1 and 'eika' in (await pa.inner_text('.doabxrow.hi')).lower(), 'tampal pautan "Eika" → pautan dikenal pasti, minta pilih penerima')
      await pa.click('.doabxrow.hi [data-doabx="Nor Zulaikha"]'); await pa.wait_for_timeout(200)
      t2 = (await pa.inner_text('#view')).lower()
      check(t2.count('untuk: nor zulaikha') == 4, f'2 doa melalui pautan Eika kini berlabel Nor Zulaikha ({t2.count("untuk: nor zulaikha")})')
      await pa.click('[data-doaf="Nor Zulaikha"]'); await pa.wait_for_timeout(150)
      check(await pa.locator('.doait').count() == 4, 'ketua tapis "Nor Zulaikha" → 4 doa')
      await pa.click('[data-doaf="?"]'); await pa.wait_for_timeout(150)
      check(await pa.locator('.doait').count() == 1, 'tapis "Belum ditetapkan" → 1 doa lama')
      await pa.locator('.doait').first.click(); await pa.wait_for_timeout(200)
      check(await pa.locator('#sheetBody [data-doaas]').count() == 4, 'ketua boleh tetapkan penerima doa lama (3 ahli + Keluarga)')
      await pa.click('#sheetBody [data-doaas="Nor Zulaikha"]'); await pa.wait_for_timeout(200)
      asg = await pa.evaluate("JSON.stringify(S.doa.as)"); abx = await pa.evaluate("JSON.stringify(S.doa.bx)")
      check('Nor Zulaikha' in asg, 'penetapan disimpan (S.doa.as, ikut sync keluarga)')
      await pa.evaluate("S.doa.f=''; render()")

      await sync(pw); await pw.evaluate("S.doa.tab='semua'; go('doa')"); await pw.wait_for_timeout(250)
      tw = await pw.inner_text('#view')
      check(await pw.locator('.doait').count() == 2 and 'Pak Long' not in tw and 'Tok Wan' not in tw and 'Cik Yam' not in tw, 'isteri nampak 2 doa melalui pautan baharunya (pautan lama belum sampai padanan ketua)')
      await pw.screenshot(path='/tmp/doa_isteri.png')
      check(await pw.locator('[data-doaf]').count() == 0, 'isteri tiada tapis (bukan ketua)')
      await pw.locator('.doait', has_text='Kak Ros').click(); await pw.wait_for_timeout(200)
      check('Rahsia untuk Zulaikha' in await pw.inner_text('#sheetBody'), 'isteri boleh baca doa rahsia untuknya')
      await pw.evaluate(f"closeSheet(); S.doa.as={asg}; S.doa.bx={abx}; render()"); await pw.wait_for_timeout(200)
      tw2 = await pw.inner_text('#view'); check('Tok Wan' in tw2 and 'Cik Yam' in tw2 and 'Pak Mat' in tw2, 'selepas ketua padankan & sync, doa lama + doa pautan Eika muncul di telefon isteri')
      hid = await pw.evaluate("(()=>{ const id=Object.keys(S.doa.it).find(k=>S.doa.it[k].n==='Pak Long'); doaSheet(id); return document.querySelector('#modal.on')?1:0; })()")
      check(hid == 0, 'isteri tak boleh buka doa Aziz walaupun melalui id')
      # --- ketua tugaskan pembaca ---
      await pa.evaluate("S.family[1].tel='0123456789'; save(); S.doa.tab='semua'; S.doa.f=''; go('doa')"); await pa.wait_for_timeout(200)
      await pa.locator('.doait', has_text='Pak Long').click(); await pa.wait_for_timeout(200)
      check(await pa.locator('#sheetBody [data-doard]').count() == 3, 'ketua nampak pilihan "Minta ahli bacakan" (3 ahli)')
      await pa.click('#sheetBody [data-doard="Nor Zulaikha"]'); await pa.wait_for_timeout(150)
      await pa.click('#sheetBody [data-doard="Umar"]'); await pa.wait_for_timeout(150)
      wa = await pa.get_attribute('#sheetBody a[href*="wa.me"]', 'href') or ''
      check('wa.me/60123456789' in wa and 'Pak%20Long' in wa, f'butang WhatsApp ke nombor isteri dengan senarai doa ({wa[:60]})')
      await pa.evaluate("closeSheet()")
      await pa.locator('.doait', has_text='Kak Ros').click(); await pa.wait_for_timeout(200)
      await pa.click('#sheetBody [data-doard="Umar"]'); await pa.wait_for_timeout(150); await pa.evaluate("closeSheet(); render()"); await pa.wait_for_timeout(150)
      tk = (await pa.inner_text('#view')).lower()
      check('bacakan: nor zulaikha, umar' in tk and 'tugasan bacaan' in tk, 'senarai ketua tunjuk "Bacakan: …" + kad Tugasan bacaan')
      rd = await pa.evaluate("JSON.stringify(S.doa.rd)")
      await pa.screenshot(path='/tmp/doa_tugas_ketua.png', full_page=True)
      # telefon isteri (selepas sync keluarga)
      await pw.evaluate(f"S.doa.rd={rd}; S.doa.tab='belum'; go('home')"); await pw.wait_for_timeout(250)
      check(await pw.locator('[data-doatask]').count() >= 1, 'kad "doa ditugaskan kepada anda" di Hari Ini isteri')
      await pw.locator('[data-doatask]').first.click(); await pw.wait_for_timeout(300)
      tw3 = await pw.inner_text('#view')
      check('Pak Long' in tw3 and await pw.locator('[data-doatab="tugas"].on').count() == 1, 'tekan kad → tab "Tugasan saya" dengan doa Pak Long')
      check(await pw.locator('.doait').count() == 1, 'tab Tugasan saya: 1 doa')
      await pw.screenshot(path='/tmp/doa_tugas_isteri.png', full_page=True)
      # telefon Umar (kanak-kanak): nampak doa ditugaskan, termasuk rahsia
      U, pu, eu = await phone(2)
      await pu.evaluate(f"S.doa=JSON.parse(JSON.stringify({await pw.evaluate('JSON.stringify(S.doa)')})); S.doa.rd={rd}; S.doa.tab='tugas'; save(); go('doa')"); await pu.wait_for_timeout(250)
      tu = await pu.inner_text('#view')
      check(await pu.locator('.doait').count() == 2 and 'Pak Long' in tu and 'Kak Ros' in tu and 'Mak Su' not in tu, 'Umar: 2 tugasan sahaja (Pak Long + Kak Ros rahsia)')
      await pu.locator('.doait', has_text='Kak Ros').click(); await pu.wait_for_timeout(200)
      check('Rahsia untuk Zulaikha' in await pu.inner_text('#sheetBody'), 'Umar boleh baca doa rahsia yang ditugaskan kepadanya')
      check(await pu.locator('#sheetBody [data-doard]').count() == 0, 'Umar tak boleh ubah tugasan (bukan ketua)')
      await pu.click('#sheetBody [data-doapl]'); await pu.wait_for_timeout(100); await pu.click('#sheetBody [data-doadone]'); await pu.wait_for_timeout(200)
      await pu.evaluate("go('home')"); await pu.wait_for_timeout(200)
      check(await pu.locator('[data-doatask]').count() == 1 and '1 doa' in await pu.inner_text('[data-doatask]'), 'lepas tanda sudah, kad Umar tinggal 1 doa')
      check(not eu, f'tiada ralat telefon Umar {eu}')
      # --- pilih banyak sekali gus ---
      await pa.evaluate("S.doa.tab='semua'; S.doa.f=''; go('doa')"); await pa.wait_for_timeout(200)
      await pa.click('[data-doasel="on"]'); await pa.wait_for_timeout(150)
      await pa.locator('.doait', has_text='Mak Su').click(); await pa.locator('.doait', has_text='Tok Wan').click(); await pa.locator('.doait', has_text='Cik Yam').click(); await pa.wait_for_timeout(150)
      check(await pa.locator('#modal.on').count() == 0 and await pa.locator('.doait.sel').count() == 3, 'mod pilih: tekan kad memilih (tak buka sheet), 3 dipilih')
      await pa.screenshot(path='/tmp/doa_pilih.png')
      await pa.click('[data-doaselrd="Umar"]'); await pa.wait_for_timeout(150)
      ok3 = await pa.evaluate("['Mak Su','Tok Wan','Cik Yam'].every(n=>{ const id=Object.keys(S.doa.it).find(k=>S.doa.it[k].n===n); return doaReaders(id).includes('Umar'); })")
      check(ok3, '3 doa ditugaskan kepada Umar sekali tekan')
      await pa.click('[data-doaselrd="Umar"]'); await pa.wait_for_timeout(150)
      no3 = await pa.evaluate("['Mak Su','Tok Wan','Cik Yam'].every(n=>{ const id=Object.keys(S.doa.it).find(k=>S.doa.it[k].n===n); return !doaReaders(id).includes('Umar'); })")
      check(no3, 'tekan nama sekali lagi → Umar dibuang dari ketiga-tiga')
      await pa.click('[data-doasel="all"]'); await pa.wait_for_timeout(150)
      check(await pa.locator('.doait.sel').count() == await pa.locator('.doait').count(), 'Pilih semua → semua kad dalam paparan dipilih')
      await pa.click('[data-doasel="off"]'); await pa.wait_for_timeout(150)
      check(await pa.locator('.doaselbar').count() == 0 and await pa.locator('.doait.sel').count() == 0, 'Siap → keluar mod pilih')
      check(not ea and not ew, f'tiada ralat halaman {ea} {ew}')
      await b.close()
  finally:
    gas.kill(); srv.terminate()
  print('SEMUA LULUS' if not fails else f'GAGAL: {fails}')
  if fails: raise SystemExit(1)
asyncio.run(main())
