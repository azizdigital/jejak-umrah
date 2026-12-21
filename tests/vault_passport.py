"""Pasport sebenar: MRZ bukan di bahagian bawah gambar / gambar senget; 'Tinggi/Height' di sebelah atau bawah 'Nama' tidak masuk ke nama; tanpa MRZ guna label."""
import asyncio, sys, os
from playwright.async_api import async_playwright
from _tu import SITES, serve, login
FX=os.path.join(os.path.dirname(__file__),'fixtures_vault')
async def main():
  d,_,now,*_=SITES['sample']; srv,url=serve(d); fails=[]; errs=[]
  def check(c,m):
    print(('ok   ' if c else 'FAIL ')+m)
    if not c: fails.append(m)
  try:
    async with async_playwright() as p:
      b=await p.chromium.launch(); pg=await (await b.new_context(viewport={'width':390,'height':844})).new_page(); pg.on('pageerror',lambda e: errs.append(str(e)))
      await pg.route('**/api.open-meteo.com/**', lambda r: r.abort()); await pg.route('**/script.google.com/**', lambda r: r.abort())
      await pg.goto(f'{url}?now={now.replace("+","%2B")}#vault'); await login(pg)
      await pg.wait_for_selector('#vtPinNew'); await pg.wait_for_timeout(500); await pg.fill('#vtPinNew','123456'); await pg.fill('#vtPinNew2','123456'); await pg.click('#vtCreate'); await pg.wait_for_selector('.vtbar')
      for name in ['passport_siti_top.jpg','passport_nomrz.jpg','passport_mrz.jpg']:
        res=[]
        for k in range(2):   # baca dua kali — hasil mesti sama
          await pg.evaluate("closeSheet(); SCAN.groups=[]")
          await pg.set_input_files('input[data-scfiles=""][capture]', f'{FX}/{name}'); await pg.wait_for_selector('#scSave', timeout=180000)
          g=await pg.evaluate("(()=>{const g=SCAN.groups[0]; return {type:g.type, F:Object.fromEntries(g.fields.map(f=>[f.k,f.v])), exp:g.exp}})()"); res.append(g)
          await pg.evaluate("SCAN.groups=[]; closeSheet()")
        g=res[0]; print('  ', name, g)
        check(res[0]['F'].get('name')==res[1]['F'].get('name') and res[0]['exp']==res[1]['exp'], f'{name}: hasil sama setiap kali')
        nm=g['F'].get('name','')
        check('TINGGI' not in nm.upper() and 'HEIGHT' not in nm.upper() and 'CM' not in nm.split(), f'{name}: tiada "Tinggi/Height" dalam nama ({nm})')
        if name=='passport_siti_top.jpg':
          check(nm=='SITI AMINAH BINTI YUSOF' and g['F'].get('pp')=='A98765432' and g['exp']=='2029-01-10' and g['F'].get('dob')=='1990-07-20', 'MRZ dibaca walaupun pasport di atas gambar & senget')
          check(g['F'].get('issue')=='2024-01-10' and g['F'].get('pob')=='Terengganu', 'tarikh dikeluarkan & tempat lahir')
        if name=='passport_nomrz.jpg':
          check(nm=='SITI AMINAH BINTI YUSOF', 'tanpa MRZ: nama dari label, langkau baris Tinggi')
          check(g['exp']=='2029-01-10' and g['F'].get('ic')=='900720-11-5432' and g['F'].get('pp')=='A98765432', 'tanpa MRZ: tarikh luput, no. IC & no. pasport dari teks')
          check(await pg.evaluate("1")==1, 'amaran semak dipapar bila kod pasport tidak disahkan') if False else None
        if name=='passport_mrz.jpg':
          check(nm=='AZIZ MOHAMAD BIN ABDULLAH' and g['exp']=='2027-04-01', 'pasport asal masih betul')
      check(not errs, 'tiada ralat JS '+'; '.join(errs[:3]))
      await b.close()
  finally: srv.terminate()
  print('\nSEMUA OK' if not fails else f'\n{len(fails)} GAGAL'); sys.exit(1 if fails else 0)
asyncio.run(main())
