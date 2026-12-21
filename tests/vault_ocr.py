"""OCR Simpanan dokumen: enjin dimuat dari repo sendiri (bukan internet luar), baca MRZ pasport → tarikh luput/no. pasport/IC, nombor IC, carian, salin, teks tersulit."""
import asyncio, sys, os
from playwright.async_api import async_playwright
from _tu import SITES, serve, login
FX=os.path.join(os.path.dirname(__file__),'fixtures_vault')
async def main():
  d,_,now,*_=SITES['sample']; srv,url=serve(d); fails=[]
  def check(c,m):
    print(('ok   ' if c else 'FAIL ')+m)
    if not c: fails.append(m)
  try:
    async with async_playwright() as p:
      b=await p.chromium.launch(); ctx=await b.new_context(viewport={'width':390,'height':844}, permissions=['clipboard-read','clipboard-write']); pg=await ctx.new_page(); errs=[]; ext=[]
      pg.on('pageerror',lambda e: errs.append(str(e)))
      def onreq(r):
        if not r.url.startswith(url.split('?')[0].rsplit('/',1)[0]) and not r.url.startswith('data:') and not r.url.startswith('blob:'): ext.append(r.url)
      ctx.on('request', onreq)
      await pg.route('**/api.open-meteo.com/**', lambda r: r.abort()); await pg.route('**/script.google.com/**', lambda r: r.abort())
      await pg.goto(f'{url}?now={now.replace("+","%2B")}#vault'); await login(pg)
      await pg.evaluate("S.family[0].n='Aziz'; S.family[1].n='Siti'; S.family[2].n='Umar'; save(); render()")
      await pg.wait_for_selector('#vtPinNew'); await pg.fill('#vtPinNew','123456'); await pg.fill('#vtPinNew2','123456'); await pg.click('#vtCreate'); await pg.wait_for_selector('.vtbar')
      await pg.click('[data-vtadd="0"] >> nth=0'); await pg.click('[data-vtmanual]'); await pg.click('[data-vttype="passport"]')
      await pg.set_input_files('[data-vtfile="cam"]', f'{FX}/passport_mrz.jpg'); await pg.wait_for_function("VT.add.pages.length==1"); await pg.click('#vtSave')
      await pg.wait_for_function("VT.idx.docs[0] && VT.idx.docs[0].ocr && VT.idx.docs[0].ocr.pages && Object.keys(VT.idx.docs[0].ocr.pages).length==1", timeout=180000)
      f=await pg.evaluate("VT.idx.docs[0].ocr.f||{}"); print('   MRZ:', f)
      check(f.get('pp')=='A12345678', 'MRZ: no. pasport A12345678 (digit semakan sah)')
      check(f.get('exp')=='2027-04-01' and await pg.evaluate("VT.idx.docs[0].exp")=='2027-04-01', 'MRZ: tarikh luput diisi auto 2027-04-01')
      check(f.get('dob')=='1988-03-15', 'MRZ: tarikh lahir 1988-03-15')
      check(f.get('ic')=='880315-14-5678', 'MRZ: no. IC dari pasport Malaysia')
      check('AZIZ' in (f.get('nama') or ''), f"MRZ: nama ({f.get('nama')})")
      await pg.wait_for_selector('.vtst.bad'); check(True, 'amaran 6 bulan muncul selepas tarikh diisi auto')
      # IC Siti
      await pg.click('[data-vtadd="1"] >> nth=0'); await pg.click('[data-vtmanual]'); await pg.set_input_files('[data-vtfile="img"]', f'{FX}/ic_text.jpg'); await pg.wait_for_function("VT.add.pages.length==1"); await pg.click('#vtSave')
      await pg.wait_for_function("VT.idx.docs[1] && VT.idx.docs[1].ocr && VT.idx.docs[1].ocr.nums", timeout=120000)
      nums=await pg.evaluate("VT.idx.docs[1].ocr.nums.map(n=>n.v)"); check('880315-14-5678' in nums, f'nombor IC dijumpai ({nums})')
      # carian
      await pg.wait_for_selector('#vtSearch'); await pg.fill('#vtSearch','8803151'); await pg.wait_for_timeout(200)
      vis=await pg.evaluate("[...document.querySelectorAll('.vtcard')].filter(c=>!c.hidden).length"); check(vis==2, f'cari nombor IC tanpa sengkang → 2 dokumen ({vis})')
      await pg.fill('#vtSearch','abdullah siti'); await pg.wait_for_timeout(200)
      vis=await pg.evaluate("[...document.querySelectorAll('.vtcard')].filter(c=>!c.hidden).length"); check(vis==1, f'cari "abdullah siti" → 1 dokumen ({vis})')
      await pg.fill('#vtSearch','zzzz'); await pg.wait_for_timeout(200); check(await pg.is_visible('#vtNoHit'), 'tiada padanan dipapar')
      await pg.fill('#vtSearch','')
      # helaian teks: salin nombor & semua
      await pg.click('.vtcard >> nth=0'); await pg.wait_for_selector('#vtvText'); await pg.click('#vtvText'); await pg.wait_for_selector('[data-vtcopy]')
      await pg.click('[data-vtcopy="A12345678"]'); clip=await pg.evaluate("navigator.clipboard.readText()"); check(clip=='A12345678', 'tekan nombor → disalin')
      await pg.evaluate("document.querySelectorAll('#modal details').forEach(d=>d.open=true)"); await pg.click('#vtCopyAll'); clip=await pg.evaluate("navigator.clipboard.readText()"); check('PASPORT' in clip.upper(), 'Salin semua teks')
      await pg.fill('#vtOcrTxt','Teks dibetulkan 990101-01-1234'); await pg.click('#vtOcrSave'); await pg.wait_for_timeout(300)
      check(await pg.evaluate("VT.idx.docs[0].ocr.edited && VT.idx.docs[0].ocr.nums.some(n=>n.v==='990101-01-1234')"), 'pembetulan teks disimpan & nombor dikira semula')
      raw=await pg.evaluate("""(async()=>{ const db=await vtDb(); const all=await new Promise(r=>{const q=db.transaction('kv').objectStore('kv').getAll(); q.onsuccess=()=>r(q.result)}); return all.some(v=>v&&v.ct&&new TextDecoder().decode(v.ct).includes('A12345678')) || JSON.stringify(localStorage).includes('A12345678'); })()""")
      check(not raw, 'teks OCR tersulit (tiada nombor pasport dalam bentuk biasa)')
      check(not ext, 'tiada sambungan ke luar (enjin dari repo sendiri) '+' '.join(ext[:3]))
      await pg.wait_for_timeout(500); cached=await pg.evaluate("(async()=>{ const c=await caches.open('ju-ocr'); return (await c.keys()).map(r=>r.url.split('/').pop()); })()")
      check('eng.traineddata.gz' in cached and any('lstm.wasm.js' in x for x in cached), f'enjin OCR disimpan untuk offline ({len(cached)} fail)')
      check(not errs, 'tiada ralat JS '+'; '.join(errs[:3]))
      await b.close()
  finally: srv.terminate()
  print('\nSEMUA OK' if not fails else f'\n{len(fails)} GAGAL'); sys.exit(1 if fails else 0)
asyncio.run(main())
