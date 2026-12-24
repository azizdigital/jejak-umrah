"""Ketua keluarga nampak semua; ahli nampak milik sendiri (Senarai, Dokumen, Amanah, Belanja/Budget, Tilawah, Hari Ini);
Tetapan › Lihat semua ahli (sahkan 2 kali); tukar ketua; setup keluarga pantas untuk jemaah baru."""
import asyncio, sys
from playwright.async_api import async_playwright
from _tu import SITES, serve, login
FAM="[{n:'Aziz',g:'m',kid:false},{n:'Nor Zulaikha',g:'f',kid:false},{n:'Umar',g:'m',kid:true}]"
SEED=("S.money=[{amt:100,cur:'SAR',cat:'makan',who:0,note:'A',at:'2026-12-28T10:00:00Z'},{amt:40,cur:'SAR',cat:'makan',who:1,note:'Z',at:'2026-12-28T11:00:00Z'}];"
      "S.duit=[{id:'d0',n:'Pak Long',rm:50,tujuan:'sedekah',done:false,bal:{},by:0},{id:'d1',n:'Kak Yah',rm:30,tujuan:'sedekah',done:false,bal:{},by:1}];"
      "S.salam=[{id:'s0',n:'Kawan Aziz',by0:0},{id:'s1',n:'Kawan Zu',by0:1},{id:'s2',n:'Dari Pautan',src:'doa'}]; save()")
async def main():
  d,_,now,*_=SITES['sample']; srv,url=serve(d); fails=[]; errs=[]
  def check(c,m):
    print(('ok   ' if c else 'FAIL ')+m)
    if not c: fails.append(m)
  async def page(ctx):
    pg=await ctx.new_page(); pg.on('pageerror',lambda e: errs.append(str(e)))
    for pat in ['**/api.open-meteo.com/**','**/script.google.com/**','**/ocr/**']: await pg.route(pat, lambda r: r.abort())
    return pg
  async def go(pg,h,sel): await pg.evaluate(f"location.hash='#{h}'"); await pg.wait_for_selector(sel); await pg.wait_for_timeout(150)
  try:
    async with async_playwright() as p:
      b=await p.chromium.launch()
      # ---- telefon isteri (ahli) ----
      ctx=await b.new_context(viewport={'width':390,'height':844}); pg=await page(ctx)
      await pg.goto(f'{url}?now=2026-12-28T20:00:00%2B03:00#home'); await login(pg)
      await pg.evaluate(f"S.family={FAM}; profSet(1); {SEED}; render(); 0"); await pg.wait_for_timeout(200)
      check(await pg.evaluate("[headIdx(), isHead(), restricted()]")==[0,False,True], 'isteri: ketua = Aziz, telefon ini ahli (terhad)')
      await go(pg,'check','.ck2')
      check(not await pg.query_selector('.ck2for') and await pg.evaluate("ck2For()")=='1', 'Senarai isteri: tiada pilihan orang lain, hanya milik sendiri')
      await go(pg,'money','#mSave'); t=await pg.inner_text('#view')
      check('40.00' in t and '100.00' not in t and 'Lihat semua ahli' in t, 'Belanja isteri: rekod sendiri sahaja + nota paparan')
      await go(pg,'budget','.h1'); check('Lihat semua ahli' in await pg.inner_text('#view'), 'Budget isteri: nota paparan milik sendiri')
      check(await pg.evaluate("S.money.length")==2, 'rekod orang lain tidak hilang (cuma tersorok)')
      await go(pg,'amanah/duit','.amseg'); t=await pg.inner_text('#view')
      check('Kak Yah' in t and 'Pak Long' not in t, 'Amanah duit isteri: yang dia masukkan sahaja')
      await go(pg,'amanah/salam','.amseg'); t=await pg.inner_text('#view')
      check('Kawan Zu' in t and 'Dari Pautan' in t and 'Kawan Aziz' not in t, 'Amanah salam isteri: miliknya + salam dari pautan')
      check(await pg.evaluate("vtPeople().join()")=='1,fam' and await pg.evaluate("[vtVis({who:'0'}),vtVis({who:'1'}),vtVis({who:VT_SHARED})].join()")=='false,true,true', 'Dokumen isteri: diri sendiri + Bersama sahaja')
      await go(pg,'tilawah/keluarga','#view .h1'); t=await pg.inner_text('#view')
      check('Nor Zulaikha' in t and 'Umar' not in t, 'Tilawah keluarga isteri: kad sendiri sahaja')
      await go(pg,'home','.th-row'); t=await pg.evaluate("amanahHomeCard()"); check('1 amanah duit' in t and 'RM 30' in t.replace('RM30','RM 30'), f'Hari Ini isteri: kad amanah kira miliknya sahaja')
      # rekod baru ditanda siapa masukkan
      await go(pg,'amanah/salam','#salAdd'); await pg.fill('#salN','Jiran'); await pg.click('#salAdd'); await pg.wait_for_timeout(200)
      check(await pg.evaluate("S.salam.find(x=>x.n==='Jiran').by0")==1, 'salam baru ditanda milik isteri')
      # Lihat semua ahli (sahkan 2 kali)
      await go(pg,'settings','[data-viewall]'); await pg.click('[data-viewall="1"]'); await pg.wait_for_selector('#modal.on [data-viewallyes]')
      check(await pg.evaluate("VIEWALL")==False, 'Lihat semua: belum dibuka sebelum sahkan')
      await pg.click('[data-viewallyes]'); await pg.wait_for_timeout(200); check(await pg.evaluate("VIEWALL"), 'sahkan kali kedua: paparan semua dibuka')
      await go(pg,'money','#mSave'); t=await pg.inner_text('#view'); check('100.00' in t and 'Lihat semua ahli' not in t, 'Belanja: semua rekod selepas buka')
      await go(pg,'check','.ck2for'); check(True, 'Senarai: pilihan orang muncul semula')
      await go(pg,'settings','[data-viewall="0"]'); await pg.click('[data-viewall="0"]'); await pg.wait_for_timeout(150); check(not await pg.evaluate("VIEWALL"), 'Kembali ke milik saya')
      await pg.evaluate("VIEWALL=true; 0"); await pg.reload(); await login(pg); await pg.wait_for_timeout(300)
      check(await pg.evaluate("restricted()"), 'tutup/buka semula app: kembali milik sendiri')
      await ctx.close()
      # ---- telefon ketua ----
      ctx=await b.new_context(viewport={'width':390,'height':844}); pg=await page(ctx)
      await pg.goto(f'{url}?now=2026-12-28T20:00:00%2B03:00#home'); await login(pg)
      await pg.evaluate(f"S.family={FAM}; profSet(0); {SEED}; render(); 0")
      await go(pg,'money','#mSave'); t=await pg.inner_text('#view'); check('100.00' in t and '40.00' in t, 'Ketua: Belanja semua ahli')
      await go(pg,'check','.ck2for'); check(True, 'Ketua: Senarai ada pilihan semua ahli')
      await go(pg,'settings','[data-headchange]'); check('Ketua keluarga' in await pg.inner_text('#view'), 'Tetapan ketua: kad Ketua keluarga')
      await pg.click('[data-headchange]'); await pg.wait_for_selector('#modal.on [data-headpick]')
      check(not await pg.query_selector('[data-headpick="2"]'), 'anak tidak boleh jadi ketua')
      await pg.click('[data-headpick="1"]'); await pg.wait_for_selector('[data-headyes]'); check(await pg.evaluate("headIdx()")==0, 'tukar ketua: belum berubah sebelum sahkan')
      await pg.click('[data-headyes="1"]'); await pg.wait_for_timeout(200)
      check(await pg.evaluate("[headIdx(), restricted()]")==[1,True], 'sahkan: isteri jadi ketua, telefon Aziz kini terhad')
      check(any('head' in k for k in await pg.evaluate("Object.keys(syFlat(S))")), 'ketua keluarga disync ke keluarga')
      await go(pg,'money','.restnote'); check(True, 'telefon Aziz kini tunjuk nota milik sendiri')
      await pg.evaluate("S.head=0; save(); 0")
      # padam ahli: indeks ketua dikemas kini
      await pg.evaluate("S.head=2; save(); 0"); await go(pg,'settings','[data-fopt="1"]'); await pg.click('[data-fopt="1"]'); await pg.click('#modal.on [data-fdel="1"]'); await pg.wait_for_timeout(150)
      check(await pg.evaluate("S.head")==1, 'buang ahli: indeks ketua dianjak')
      await ctx.close()
      # ---- jemaah baru: setup keluarga pantas ----
      ctx=await b.new_context(viewport={'width':390,'height':844}); pg=await page(ctx)
      await pg.goto(f'{url}?now=2026-12-20T09:00:00%2B08:00#home'); await login(pg, profile=False)
      await pg.wait_for_selector('#profView .profsetup'); check('Siapa dalam keluarga anda?' in await pg.inner_text('#profView'), 'jemaah baru: skrin setup keluarga')
      await pg.click('[data-psgo]'); await pg.wait_for_timeout(150); check(await pg.query_selector('.profsetup'), 'tiada nama: tidak boleh teruskan')
      await pg.fill('[data-psn="0"]','Hassan'); await pg.fill('[data-psn="1"]','Aminah'); await pg.click('[data-psdel="2"]'); await pg.wait_for_timeout(100)
      check(await pg.input_value('[data-psn="0"]')=='Hassan' and not await pg.query_selector('[data-psn="2"]'), 'buang ahli ke-3, nama ditaip kekal')
      await pg.click('[data-psadd]'); await pg.fill('[data-psn="2"]','Ali'); await pg.click('[data-psgo]'); await pg.wait_for_selector('#profView [data-profpick]')
      t=await pg.inner_text('#profView'); check('Siapa anda di telefon ini?' in t and 'Ali' in t and not await pg.query_selector('[data-profclose]'), 'teruskan: tanya "Siapa anda"')
      check(await pg.evaluate("S.family.map(f=>f.n+':'+(f.kid?1:0)).join()")=='Hassan:0,Aminah:0,Ali:1', 'keluarga disimpan (Ali = anak)')
      await pg.click('[data-profpick="0"]'); await pg.wait_for_timeout(200); check(await pg.evaluate("[S.me, S.meSet, isHead()]")==[0,True,True], 'Hassan dipilih dan jadi ketua')
      await ctx.close()
      check(not errs, 'tiada ralat JS '+'; '.join(errs[:3]))
      await b.close()
  finally: srv.terminate()
  print('\nSEMUA OK' if not fails else f'\n{len(fails)} GAGAL'); sys.exit(1 if fails else 0)
asyncio.run(main())
