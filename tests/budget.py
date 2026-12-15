"""Kad Budget: 3 tahap, orang/hari, ubah harga, keluar baris, banding Belanja; butang waktu; templat doa; jenama Jejak Umrah sahaja."""
import asyncio, sys
from playwright.async_api import async_playwright
from _tu import SITES, serve, login
async def main():
  d,_,now,*_=SITES['sample']; srv,url=serve(d); fails=[]
  def check(c,m):
    print(('ok   ' if c else 'FAIL ')+m)
    if not c: fails.append(m)
  try:
    async with async_playwright() as p:
      b=await p.chromium.launch(); pg=await b.new_page(viewport={'width':390,'height':844}); errs=[]; pg.on('pageerror',lambda e: errs.append(str(e)))
      await pg.route('**/api.open-meteo.com/**', lambda r: r.abort()); await pg.route('**/script.google.com/**', lambda r: r.abort())
      await pg.goto(f'{url}?now={now.replace("+","%2B")}#budget'); await login(pg)
      tot=lambda: pg.evaluate("Math.round(budCompute().tot)")
      mid=await tot(); await pg.click('[data-btier="low"]'); low=await tot(); await pg.click('[data-btier="high"]'); high=await tot()
      check(low<mid<high, f'tahap Jimat {low} < Sederhana {mid} < Selesa {high}')
      await pg.click('[data-btier="mid"]')
      n0=await pg.evaluate("budPeople().dm"); check(n0==5 and await pg.evaluate("budPeople().dd")==5, 'hari Makkah 5 & Madinah 5 dari jadual hotel')
      await pg.click('[data-bst="ad|1"]'); check(await tot()>mid, 'tambah dewasa naikkan jumlah')
      await pg.click('[data-bst="ad|-1"]'); check(await tot()==mid, 'kurang dewasa kembali asal')
      await pg.click('[data-bopen="ajwa"]'); await pg.fill('[data-bp="ajwa"]','100'); await pg.press('[data-bp="ajwa"]','Tab'); await pg.wait_for_timeout(200)
      l=await pg.evaluate("budCompute().lines.find(x=>x.it.id==='ajwa')"); check(l['p']==100 and l['custom'], 'ubah harga Ajwa disimpan')
      await pg.click('[data-bopen="ajwa"]') if not await pg.query_selector('[data-boff="ajwa"]') else None
      await pg.uncheck('[data-boff="ajwa"]'); await pg.wait_for_timeout(200)
      check(await pg.evaluate("budCompute().lines.find(x=>x.it.id==='ajwa').amt")==0, 'keluarkan baris dari budget')
      await pg.click('[data-breset="ajwa"]'); check(await tot()==mid, 'Ikut tahap pulihkan baris')
      await pg.evaluate("S.money=[{amt:110,cur:'SAR',cat:'food',who:0,at:new Date().toISOString()},{amt:110,cur:'RM',cat:'dates',who:0,at:new Date().toISOString()}]; S.rate=1.1; save(); render()")
      a=await pg.evaluate("budActual()"); check(round(a['by']['food'])==110 and round(a['by']['gift'])==100, 'belanja sebenar ikut kategori (RM ditukar ke SR)')
      check('BELANJA SEBENAR' in (await pg.inner_text('.bglance')).upper() and 'SR 210' in await pg.inner_text('.bglance'), 'ringkasan sekilas tunjuk belanja sebenar')
      await pg.evaluate("location.hash='#plan'"); await pg.wait_for_timeout(500)
      await pg.click('.tzt button[data-set="tzMode|KSA"]'); await pg.wait_for_timeout(300)
      t2=await pg.evaluate("document.querySelector('.arow .t2')?.textContent||''"); check(t2.startswith('MY '), f'pilih Saudi → masa kecil Malaysia ({t2})')
      await pg.click('.tzt button[data-set="tzMode|KL"]'); await pg.wait_for_timeout(300)
      t2=await pg.evaluate("document.querySelector('.arow .t2')?.textContent||''"); check(t2.startswith('KSA '), f'pilih Malaysia → masa kecil Saudi ({t2})')
      m=await pg.evaluate("S.doa.nm='Aziz & keluarga'; doaInvite()"); check(m.startswith('Assalamualaikum w.b.t.') and 'memohon ampun dan maaf' in m and 'Salam kasih daripada kami sekeluarga.' in m and m.index('memohon ampun')<m.index('pautan ini'), 'templat doa baru: salam, mohon maaf, kemudian pautan')
      m2=await pg.evaluate("S.doaTpl='Salam {nama}, maaf ya. {pautan} ok'; doaInvite()"); check(m2.startswith('Salam Aziz & keluarga, maaf ya.'), 'templat sendiri digunakan')
      check('MUQMEEN' not in (await pg.inner_text('.topbar')).upper() and 'MUQMEEN' not in (await pg.evaluate("footer()")).upper(), 'bar atas & kaki halaman tanpa Muqmeen')
      check(not errs, 'tiada ralat JS '+'; '.join(errs[:3]))
      await b.close()
  finally: srv.terminate()
  print('\n'+('SEMUA LULUS' if not fails else f'{len(fails)} GAGAL')); sys.exit(1 if fails else 0)
asyncio.run(main())
