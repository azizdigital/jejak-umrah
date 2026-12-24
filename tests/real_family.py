"""Senario sebenar keluarga Aziz melalui SYNC ONLINE (butang Sync sekarang, pelayan = Code.gs sebenar):
telefon isteri ada pendua "Nor Zulaikha Che Mohamad"; telefon Aziz pula mengeja isteri "Nor Zulaikha Che Mohamad".
Isteri buang pendua itu → selepas beberapa kali Sync sekarang, nama itu hilang di SEMUA telefon dan tidak kembali;
rekod tidak hilang; tanda "belum di-sync" hilang selepas sync."""
import asyncio, sys, os, json, subprocess, urllib.parse, urllib.request
from playwright.async_api import async_playwright
from _tu import SITES, serve, login
ROOT=os.path.dirname(os.path.abspath(__file__)); M='q8w5HgV1o2mI3c4X9yZt0lR7aKdF6eB1nP2sQ3uJ4vA'
async def main():
  d,*_=SITES['sample']; srv,url=serve(d); fails=[]; errs=[]
  gas=subprocess.Popen(['node', os.path.join(ROOT,'doa_server.js')], stdout=subprocess.PIPE, text=True); api=gas.stdout.readline().split()[-1]
  def check(c,m):
    print(('ok   ' if c else 'FAIL ')+m)
    if not c: fails.append(m)
  q=f"?now=2026-12-24T09:00:00%2B08:00&doaapi={urllib.parse.quote(api, safe='')}"
  try:
    async with async_playwright() as p:
      b=await p.chromium.launch()
      async def phone(setup, who):
        ctx=await b.new_context(viewport={'width':390,'height':844}); pg=await ctx.new_page(); pg.on('pageerror',lambda e: errs.append(who+': '+str(e)))
        await pg.route('**/api.open-meteo.com/**', lambda r: r.abort())
        await pg.goto(url+q+'#home'); await login(pg); await pg.evaluate("SY_USER=true; "+setup+"; 0"); return pg
      async def syncNow(pg):
        await pg.bring_to_front(); await pg.evaluate("location.hash='#sync'; render(); 0"); await pg.wait_for_selector('#clNow', timeout=15000)
        await pg.click('#clNow'); await pg.wait_for_timeout(200); await pg.wait_for_function("!CL.busy", timeout=20000); await pg.wait_for_timeout(200)
      fam = lambda pg: pg.evaluate("S.family.map(f=>f.n).join(', ')")
      A=await phone(f"S.family=[{{n:'Aziz Mohamad',g:'m',kid:false}},{{n:'Nor Zulaikha Che Mohamad',g:'f',kid:false}},{{n:'Umar',g:'m',kid:true}}]; save(); profSet(0); S.doa.m='{M}'; "
                    "S.money=[{amt:50,cur:'SAR',cat:'makan',who:1,note:'untuk isteri',at:'2026-12-20T01:00:00Z'}]; save()", 'Aziz')
      await A.evaluate("location.hash='#sync'; render(); 0"); await A.wait_for_selector('#clOn', timeout=10000); await A.click('#clOn'); await A.click('#clOn'); await A.wait_for_selector('#clNow', timeout=15000)
      Z=await phone(f"S.family=[{{n:'Nor Zulaikha Che Mohamad',g:'f',kid:false}},{{n:'Nor Zulaikha',g:'f',kid:false}},{{n:'Umar',g:'m',kid:true}}]; save(); profSet(1); S.doa.m='{M}'; "
                    "S.money=[{amt:7,cur:'SAR',cat:'makan',who:1,note:'isteri beli',at:'2026-12-21T01:00:00Z'}]; save()", 'Isteri')
      await syncNow(Z); await syncNow(A)
      print('     selepas sync pertama:', await fam(A), '|', await fam(Z))
      # isteri BUANG pendua (seperti yang dibuat pengguna)
      await Z.bring_to_front(); await Z.evaluate("location.hash='#settings'; render(); 0"); i=await Z.evaluate("S.family.findIndex(f=>f.n==='Nor Zulaikha Che Mohamad')")
      await Z.evaluate(f"document.querySelector('[data-fopt=\"{i}\"]').click(); 0"); await Z.wait_for_timeout(200); await Z.evaluate(f"document.querySelector('#modal.on [data-fdel=\"{i}\"]').click(); 0"); await Z.wait_for_timeout(200)
      check('Che Mohamad' not in await fam(Z), 'isteri buang "Nor Zulaikha Che Mohamad" di telefonnya')
      for r in range(3):
        await syncNow(Z); await syncNow(A)
      fa=await fam(A); fz=await fam(Z); print('     selepas 3 pusingan:', fa, '|', fz)
      check('Che Mohamad' not in fa and 'Che Mohamad' not in fz, 'nama dibuang hilang di SEMUA telefon selepas Sync sekarang')
      check(fa==fz, 'senarai keluarga sama di kedua-dua telefon')
      mo=await A.evaluate("S.money.map(m=>m.note+'→'+((S.family[m.who]||{}).n||'(tiada)')).sort().join(' | ')")
      check(mo=='isteri beli→Nor Zulaikha | untuk isteri→Nor Zulaikha', f'rekod belanja isteri kekal (dipindah ke "Nor Zulaikha") — {mo}')
      check(await A.evaluate("headIdx()===S.family.findIndex(f=>f.n==='Aziz Mohamad') && isHead()") and not await Z.evaluate("isHead()"), 'ketua = Aziz di semua telefon')
      for nm,pg in (('Aziz',A),('Isteri',Z)):
        await pg.evaluate("location.hash='#sync'; render(); 0"); await pg.wait_for_selector('#clCard')
        check('belum di-sync' not in await pg.inner_text('#clCard'), f'{nm}: tiada tanda "belum di-sync" selepas sync')
      await Z.evaluate("S.money.push({amt:1,cur:'SAR',cat:'makan',who:1,note:'baru',at:'2026-12-22T01:00:00Z'}); save(); render(); 0")
      check('belum di-sync' in await Z.inner_text('#clCard'), 'perubahan baru: tanda "belum di-sync" muncul')
      await syncNow(Z); check('belum di-sync' not in await Z.inner_text('#clCard'), '…dan hilang selepas Sync sekarang')
      check(not errs, 'tiada ralat JS '+'; '.join(errs[:3]))
      await b.close()
  finally: srv.terminate(); gas.terminate()
  print('\nSEMUA OK' if not fails else f'\n{len(fails)} GAGAL'); sys.exit(1 if fails else 0)
asyncio.run(main())
