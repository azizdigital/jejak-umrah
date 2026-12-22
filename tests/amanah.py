"""Amanah: salam kepada Rasulullah ﷺ (taip sendiri + dari pautan Kiriman doa), mod sampaikan, WhatsApp pengesahan;
duit daripada orang (tujuan, status, balas budi), dikaitkan dengan Budget & Belanja; kad di Hari Ini."""
import asyncio, json, subprocess, sys, urllib.parse, os
from playwright.async_api import async_playwright
from _tu import SITES, serve, login
ROOT=os.path.dirname(os.path.abspath(__file__))
async def main():
  d, code, now, pre, post = SITES['sample']; srv, url = serve(d); fails=[]; errs=[]
  gas = subprocess.Popen(['node', os.path.join(ROOT, 'doa_server.js')], stdout=subprocess.PIPE, text=True); api = gas.stdout.readline().split()[1]
  def check(c,m):
    print(('ok   ' if c else 'FAIL ')+m)
    if not c: fails.append(m)
  try:
    async with async_playwright() as p:
      b=await p.chromium.launch()
      ctx=await b.new_context(viewport={'width':390,'height':844}, timezone_id='Asia/Riyadh'); pg=await ctx.new_page(); pg.on('pageerror',lambda e: errs.append(str(e)))
      await pg.route('**/api.open-meteo.com/**', lambda r: r.abort())
      await pg.add_init_script("navigator.share=undefined;")
      await pg.goto(f'{url}?now={pre.replace("+","%2B")}&doaapi={urllib.parse.quote(api, safe="")}#home'); await login(pg, code); await pg.wait_for_timeout(300)
      await pg.evaluate("S.family=[{n:'Aziz',g:'m',kid:false},{n:'Nor Zulaikha',g:'f',kid:false},{n:'Umar',g:'m',kid:true}]; S.me=0; save(); go('doa')"); await pg.wait_for_timeout(200)
      await pg.click('#doaNew'); await pg.wait_for_function("document.querySelector('#doaLinkTxt') && document.querySelector('#doaLinkTxt').textContent.includes('doa.html')", timeout=5000)
      link=await pg.inner_text('#doaLinkTxt')
      # pengirim: salam sahaja, dan doa + salam
      Sx=await b.new_context(viewport={'width':390,'height':844}, locale='ms-MY'); ps=await Sx.new_page(); se=[]; ps.on('pageerror',lambda e: se.append(str(e)))
      await ps.goto(link); await ps.wait_for_timeout(300)
      check('Kirim salam saya kepada Rasulullah' in await ps.inner_text('#f'), 'borang pautan: pilihan "Kirim salam saya kepada Rasulullah ﷺ"')
      await ps.fill('#n','Mak Cik Ros'); await ps.click('#go'); await ps.wait_for_timeout(200)
      check(await ps.locator('#err:not([hidden])').count()==1, 'borang: tanpa hajat & tanpa salam ditolak')
      await ps.check('#s'); check(await ps.locator('#hopt:not([hidden])').count()==1, 'borang: hajat jadi pilihan bila kirim salam')
      await ps.fill('#w','013-111 2222'); await ps.click('#go'); await ps.wait_for_selector('#ok:not([hidden])', timeout=8000)
      await ps.click('#again'); await ps.fill('#n','Pak Abu'); await ps.fill('#h','Doakan kesihatan saya.'); await ps.check('#s'); await ps.click('#go'); await ps.wait_for_selector('#ok:not([hidden])', timeout=8000)
      check(not se, f'borang tiada ralat {se}'); await Sx.close()
      await pg.evaluate("DOA_LAST=0; doaSync(true)"); await pg.wait_for_function("!DOA_BUSY", timeout=10000); await pg.wait_for_timeout(200)
      dl=await pg.evaluate("doaList().map(x=>x.n)"); check(dl==['Pak Abu'], f'Kiriman doa: hanya yang ada hajat dalam senarai doa ({dl})')
      # Amanah › Salam
      await pg.evaluate("location.hash='#amanah/salam'"); await pg.wait_for_selector('.amhero')
      names=await pg.evaluate("S.salam.map(x=>x.n+':'+x.src)"); check(sorted(names)==['Mak Cik Ros:doa','Pak Abu:doa'], f'salam dari pautan masuk sendiri ({names})')
      await pg.fill('#salN','Kak Yati'); await pg.fill('#salNote','dan keluarga'); await pg.click('#salAdd'); await pg.wait_for_timeout(150)
      check(await pg.evaluate("S.salam.length")==3, 'tambah salam sendiri')
      await pg.click('[data-salmode]'); await pg.wait_for_selector('#salView.on')
      t=await pg.inner_text('#salView'); check('رَسُولَ' in t and 'مِنْ' in t and '1 / 3' in t, 'mod sampaikan: lafaz salam + nama, 1/3')
      await pg.click('[data-salnext="ok"]'); await pg.wait_for_timeout(100); check('2 / 3' in await pg.inner_text('#salView'), 'tanda disampaikan → nama seterusnya')
      await pg.click('[data-salall]'); await pg.wait_for_timeout(100); check('Semua salam disampaikan' in await pg.inner_text('#salView'), 'tanda semua')
      await pg.click('[data-salclose]'); await pg.wait_for_timeout(200)
      check(await pg.evaluate("S.salam.every(x=>x.ok && x.okAt)"), 'semua salam bertanda dengan masa')
      await pg.evaluate("window.__open=[]; window.open=(u)=>{ __open.push(u); return null; }; 0")
      await pg.click('[data-salmsg="'+await pg.evaluate("S.salam.find(x=>x.n==='Mak Cik Ros').id")+'"]'); await pg.wait_for_timeout(150)
      ol=await pg.evaluate("__open.map(String)"); href=ol[0] if len(ol)==1 else ""
      check('wa.me/60131112222' in href and 'Masjid%20Nabawi' in href, 'WhatsApp pengesahan ke Mak Cik Ros (no. dari borang)')
      # Duit
      await pg.evaluate("location.hash='#amanah/duit'"); await pg.wait_for_selector('[data-duitnew]')
      async def add(n,rmv,tuj,note='',tel=''):
        await pg.click('[data-duitnew]'); await pg.fill('#dN',n); await pg.fill('#dRm',str(rmv)); await pg.click(f'[data-dtuj="{tuj}"]')
        if note: await pg.fill('#dNote',note)
        if tel: await pg.fill('#dTel',tel)
        await pg.click('#dSave'); await pg.wait_for_timeout(150)
      await add('Pak Ngah',100,'belanja'); await add('Mak Long',50,'sedekah','sedekah di Masjidil Haram','019-333 4444'); await add('Abang Man',80,'beli','kurma Ajwa 1kg')
      s=await pg.evaluate("amDuitSum()"); check(s['total']==230 and s['belanja']==100 and s['left']==130 and s['todo']==2, f'jumlah: diterima 230, belanja sendiri 100, amanah baki 130 ({s})')
      # sampaikan amanah sedekah
      mid=await pg.evaluate("S.duit.find(d=>d.n==='Mak Long').id"); await pg.click(f'[data-duitopen="{mid}"] .amt'); await pg.wait_for_selector('[data-duitdone]')
      await pg.click('[data-dwhere="haram"]'); await pg.click('[data-duitdone]'); await pg.wait_for_timeout(200)
      m=await pg.evaluate(f"S.money.find(x=>x.amanah==='{mid}')"); check(m and m['amt']==50 and m['cur']=='MYR' and m['cat']=='sedekah', 'amanah disampaikan → direkod dalam Belanja (sedekah, RM)')
      check(await pg.evaluate("budActual().tot")==0, 'Belanja amanah tidak dikira dalam belanja peribadi (Budget)')
      wa=await pg.get_attribute('#modal [data-duittold]','href'); check(wa and 'wa.me/60193334444' in wa and 'Masjidil%20Haram' in wa and 'RM%2050' in wa, 'WhatsApp maklumkan Mak Long: RM 50, Masjidil Haram')
      await pg.evaluate("closeSheet()"); await pg.wait_for_timeout(100)
      # balas budi
      aid=await pg.evaluate("S.duit.find(d=>d.n==='Pak Ngah').id"); await pg.click(f'[data-duitbal="{aid}|ole"]'); await pg.wait_for_timeout(150)
      check(await pg.evaluate("S.gifts.some(g=>g.w==='Pak Ngah')") and await pg.evaluate(f"S.duit.find(d=>d.id==='{aid}').bal.ole"), 'balas budi: Ole-ole → Pak Ngah masuk senarai Ole-ole')
      # Budget
      await pg.evaluate("location.hash='#budget'"); await pg.wait_for_selector('.ambud'); bt=await pg.inner_text('.ambud')
      check('RM 100' in bt and 'RM 130' in bt and 'RM 50 disampaikan' in bt and 'RM 80 baki' in bt, f'Budget: tambahan wang saku RM 100, amanah RM 130 (50 disampaikan, 80 baki)')
      # tab Doa & Ole-ole dalam Amanah
      await pg.evaluate("location.hash='#amanah/doa'"); await pg.wait_for_timeout(200); check('Kiriman doa (pautan)' in await pg.inner_text('#view') and await pg.query_selector('#tAdd') is not None, 'tab Doa: Kiriman doa + doa titipan')
      await pg.evaluate("location.hash='#amanah/ole'"); await pg.wait_for_timeout(200); check(await pg.query_selector('#gAdd') is not None, 'tab Ole-ole')
      await pg.evaluate("location.hash='#more'"); await pg.wait_for_timeout(200); check('Amanah' in await pg.inner_text('#view'), 'tile Amanah di Lagi')
      check(not errs, 'tiada ralat JS '+'; '.join(errs[:3]))
      # kad Hari Ini semasa di Madinah
      C2=await b.new_context(viewport={'width':390,'height':844}); p2=await C2.new_page(); p2.on('pageerror',lambda e: errs.append(str(e))); await p2.route('**/api.open-meteo.com/**', lambda r: r.abort())
      mdate=await pg.evaluate("(DAYS.find(d=>dayCity(d)==='madinah')||{}).date")
      await p2.goto(f'{url}?now={mdate}T10:00:00%2B03:00&doaapi=none#home'); await login(p2, code)
      await p2.evaluate("S.salam=[{id:'s1',n:'Kak Yati',src:'app',ok:false,at:new Date().toISOString()}]; S.duit=[]; save(); render()"); await p2.wait_for_timeout(300)
      hc=await p2.inner_text('.amhome') if await p2.query_selector('.amhome') else ''; check('salam kepada Rasulullah' in hc, f'Hari Ini di Madinah: kad salam belum disampaikan ({mdate})')
      await b.close()
  finally: srv.terminate(); gas.terminate()
  print('\nSEMUA OK' if not fails else f'\n{len(fails)} GAGAL'); sys.exit(1 if fails else 0)
asyncio.run(main())
