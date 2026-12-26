"""Simpanan dokumen: PIN, tersulit dalam IndexedDB, tambah ikut orang/jenis, tarikh luput, PDF cetak, mod tunjuk, kongsi .jejak ke telefon lain."""
import asyncio, sys, os, re
from playwright.async_api import async_playwright
from _tu import SITES, serve, login
FX=os.path.join(os.path.dirname(__file__),'fixtures_vault')
async def main():
  d,_,now,*_=SITES['sample']; srv,url=serve(d); fails=[]
  def check(c,m):
    print(('ok   ' if c else 'FAIL ')+m)
    if not c: fails.append(m)
  async def newpage(b):
    ctx=await b.new_context(viewport={'width':390,'height':844}, accept_downloads=True); pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e: errs.append(str(e)))
    await pg.route('**/api.open-meteo.com/**', lambda r: r.abort()); await pg.route('**/script.google.com/**', lambda r: r.abort())
    await pg.add_init_script("navigator.canShare=()=>false;")
    await pg.goto(f'{url}?now={now.replace("+","%2B")}#vault'); await login(pg); return ctx,pg,errs
  try:
    async with async_playwright() as p:
      b=await p.chromium.launch()
      ctx,pg,errs=await newpage(b)
      await pg.evaluate("S.family[0].n='Aziz'; S.family[1].n='Siti'; S.family[2].n='Umar'; save(); render()")
      await pg.wait_for_selector('#vtPinNew'); check(True,'skrin cipta PIN muncul')
      await pg.fill('#vtPinNew','123456'); await pg.fill('#vtPinNew2','654321'); await pg.click('#vtCreate')
      check('tidak sama' in await pg.inner_text('#vtErr'), 'PIN tidak sama ditolak')
      await pg.fill('#vtPinNew2','123456'); await pg.click('#vtCreate'); await pg.wait_for_selector('.vtbar')
      check(await pg.evaluate("!!VT.key"), 'simpanan dicipta & terbuka')
      # tambah IC Aziz (depan + belakang)
      await pg.click('[data-vtadd="0"] >> nth=0'); await pg.click('[data-vtmanual]'); await pg.wait_for_selector('[data-vtfile="img"]',state='attached')
      await pg.set_input_files('[data-vtfile="img"]', [f'{FX}/ic_front.jpg', f'{FX}/ic_back.jpg']); await pg.wait_for_function("VT.add && VT.add.pages.length==2")
      lbls=await pg.evaluate("VT.add.pages.map(p=>p.lbl)"); check(lbls==['Depan','Belakang'], f'IC: halaman dilabel Depan/Belakang ({lbls})')
      await pg.click('#vtSave'); await pg.wait_for_function("VT.idx.docs.length==1")
      # pasport Siti hampir luput (kurang 6 bulan selepas trip)
      await pg.click('[data-vtadd="1"] >> nth=0'); await pg.click('[data-vtmanual]'); await pg.click('[data-vttype="passport"]'); await pg.fill('#vtExp','2027-04-01')
      await pg.set_input_files('[data-vtfile="cam"]', f'{FX}/passport.jpg'); await pg.wait_for_function("VT.add.pages.length==1")
      await pg.click('#vtSave'); await pg.wait_for_function("VT.idx.docs.length==2")
      # surat pengangkatan Umar (PDF)
      await pg.click('[data-vtadd="2"] >> nth=0'); await pg.wait_for_selector('#modal.on [data-vtpdfin="2"]', state='attached')
      await pg.set_input_files('#modal.on [data-vtpdfin="2"]', f'{FX}/surat.pdf'); await pg.wait_for_function("VT.add && VT.add.pages.length==1 && VT.add.pages[0].mime==='application/pdf'")
      check(True, 'Tambah → "PDF (dari Files)": PDF terus dilampirkan dalam borang')
      await pg.click('[data-vttype="adopt"]'); await pg.wait_for_function("VT.add.pages.length==1")
      await pg.click('#vtSave'); await pg.wait_for_function("VT.idx.docs.length==3")
      await pg.wait_for_function("document.querySelectorAll('.vtcard').length==3", timeout=5000)
      txt=await pg.inner_text('#view')
      check('Perlu perhatian' in txt and '6 bulan' in txt, 'amaran pasport kurang 6 bulan selepas trip')
      check(await pg.evaluate("document.querySelectorAll('.vtcard').length")==3, '3 kad dokumen ikut orang')
      # data dalam IndexedDB tersulit (tiada JPEG / nama dalam bentuk biasa)
      raw=await pg.evaluate("""(async()=>{ const db=await vtDb(); const all=await new Promise(r=>{const q=db.transaction('kv').objectStore('kv').getAll(); q.onsuccess=()=>r(q.result)});
        let jpeg=0, txt=0; for(const v of all){ if(v&&v.ct){ const c=v.ct; if(c[0]===0xFF&&c[1]===0xD8) jpeg++; if(new TextDecoder().decode(c).includes('passport')) txt++; } } return {n:all.length, jpeg, txt, ls: Object.keys(localStorage).join(',')+JSON.stringify(localStorage)}; })()""")
      check(raw['n']>=6 and raw['jpeg']==0 and raw['txt']==0, f"IndexedDB tersulit ({raw['n']} rekod, tiada JPEG/teks terbuka)")
      check('ic_front' not in raw['ls'] and 'data:image' not in raw['ls'], 'tiada gambar dalam localStorage')
      # mod tunjuk pegawai
      await pg.click('.vtcard >> nth=0'); await pg.wait_for_selector('#vtView.on #vtvI')
      await pg.wait_for_function("document.querySelector('#vtvI').naturalWidth>0"); check(True, 'mod tunjuk: gambar dipapar skrin penuh')
      await pg.click('#vtvNext'); await pg.wait_for_function("document.querySelector('#vtView .vtvt span').textContent.includes('Belakang')"); check(True,'mod tunjuk: leret ke halaman Belakang')
      await pg.click('#vtvClose')
      # PDF
      await pg.click('#vtSelOn'); await pg.click('.vtcard >> nth=0'); await pg.click('.vtcard >> nth=1')
      async with pg.expect_download() as dl: await pg.click('#vtPdf')
      pth=await (await dl.value).path(); pdf=open(pth,'rb').read()
      check(pdf.startswith(b'%PDF') and pdf.count(b'/DCTDecode')==3 and b'%%EOF' in pdf[-10:], f'PDF dibuat ({len(pdf)//1024} KB, 3 gambar JPEG)')
      pages=len(re.findall(rb'/Type /Page\b', pdf)); check(pages==2, f'IC depan+belakang dalam 1 halaman, pasport 1 halaman ({pages} halaman)')
      m=re.search(rb'([\d.]+) 0 0 ([\d.]+) [\d.]+ [\d.]+ cm /Im0', pdf); w_mm=float(m.group(1))*25.4/72
      check(abs(w_mm-85.6)<0.5, f'IC dicetak saiz sebenar ({w_mm:.1f} mm lebar)')
      try:
        import pypdf, io; r=pypdf.PdfReader(io.BytesIO(pdf)); check(len(r.pages)==2, 'PDF dibaca oleh pypdf')
      except ImportError: pass
      # ICS
      ics=await pg.evaluate("vtIcs()"); check('TRIGGER:-P30D' in ics and 'DTSTART;VALUE=DATE:20270401' in ics, 'peringatan .ics 90/30 hari')
      # eksport ke isteri
      await pg.click('#vtShare'); await pg.wait_for_selector('#sySend'); check(True, 'butang Sync / kongsi buka skrin Sync peranti')
      # format fail dokumen sahaja (v3.2 awal) masih boleh diterima
      b64=await pg.evaluate("(async()=>{ const f=await vtExport('RahsiaKeluarga1'); const b=new Uint8Array(await f.arrayBuffer()); let s=''; for(let i=0;i<b.length;i+=32768) s+=String.fromCharCode.apply(null,b.subarray(i,i+32768)); return btoa(s); })()")
      import base64, tempfile; blob=base64.b64decode(b64); jejak=os.path.join(tempfile.mkdtemp(),'Dokumen.jejak'); open(jejak,'wb').write(blob)
      await pg.evaluate("location.hash='#vault'"); await pg.wait_for_selector('.vtbar')
      check(blob.startswith(b'JEJAKVAULT1\n') and b'passport' not in blob and b'\xff\xd8\xff' not in blob, f'fail .jejak tersulit ({len(blob)//1024} KB)')
      # kunci & PIN salah
      await pg.click('#vtLockBtn'); await pg.wait_for_selector('#vtPinIn')
      await pg.fill('#vtPinIn','000000'); await pg.wait_for_function("document.querySelector('#vtErr').textContent.includes('salah')")
      check(await pg.evaluate("!VT.key"), 'PIN salah tidak membuka')
      await pg.fill('#vtPinIn','123456'); await pg.wait_for_selector('.vtbar'); check(await pg.evaluate("VT.idx.docs.length")==3, 'PIN betul buka semula 3 dokumen')
      # auto kunci bila app ke latar belakang
      await pg.evaluate("VT.hiddenAt=Date.now()-120000; Object.defineProperty(document,'hidden',{value:false,configurable:true}); document.dispatchEvent(new Event('visibilitychange'))")
      try: await pg.wait_for_function("!VT.key && !!document.querySelector('#vtPinIn')", timeout=8000); locked=True
      except Exception: locked=False; print('   state:', await pg.evaluate("({key:!!VT.key, hash:location.hash, pin:!!document.querySelector('#vtPinIn')})"))
      check(locked, 'terkunci sendiri selepas app di latar belakang')
      # telefon isteri: terima
      ctx2,pg2,errs2=await newpage(b)
      await pg2.evaluate("S.family[0].n='Aziz'; S.family[1].n='Siti'; S.family[2].n='Umar'; save(); render()")
      await pg2.wait_for_selector('#vtPinNew'); await pg2.fill('#vtPinNew','246810'); await pg2.fill('#vtPinNew2','246810'); await pg2.click('#vtCreate'); await pg2.wait_for_selector('#vtImport',state='attached')
      await pg2.set_input_files('#vtImport', jejak); await pg2.fill('#vtImpPass','salah123'); await pg2.click('#vtImpGo')
      await pg2.wait_for_function("document.querySelector('#vtErr').textContent.length>0"); check('salah' in await pg2.inner_text('#vtErr'), 'isteri: kata laluan salah ditolak')
      await pg2.fill('#vtImpPass','RahsiaKeluarga1'); await pg2.click('#vtImpGo'); await pg2.wait_for_function("VT.idx && VT.idx.docs.length==3")
      who=await pg2.evaluate("VT.idx.docs.map(d=>d.type+':'+d.who).sort().join(',')"); check(who=='adopt:2,ic:0,passport:1', f'isteri terima 3 dokumen, orang betul ({who})')
      ok=await pg2.evaluate("(async()=>{ const d=VT.idx.docs.find(x=>x.type==='adopt'); const b=await vtGetBlob(d.pages[0].id); return new TextDecoder().decode(b.slice(0,8)); })()")
      check(ok.startswith('%PDF'), 'isteri: PDF surat pengangkatan utuh')
      await pg2.set_input_files('#vtImport', jejak); await pg2.fill('#vtImpPass','RahsiaKeluarga1'); await pg2.click('#vtImpGo'); await pg2.wait_for_timeout(1500)
      check(await pg2.evaluate("VT.idx.docs.length")==3, 'terima semula fail sama tidak menduakan')
      check(not errs and not errs2, 'tiada ralat JS '+'; '.join((errs+errs2)[:3]))
      await b.close()
  finally: srv.terminate()
  print('\nSEMUA OK' if not fails else f'\n{len(fails)} GAGAL'); sys.exit(1 if fails else 0)
asyncio.run(main())
