"""Sync peranti (manual .jejak): iPhone → iPad → telefon isteri dan balik; gabung ikut item (terbaru menang), padam diselaraskan,
data peranti (bahasa, 'siapa saya') tidak ditimpa, dokumen ikut sekali, peti doa, kata laluan diingat."""
import asyncio, sys, os
from playwright.async_api import async_playwright
from _tu import SITES, serve, login
FX=os.path.join(os.path.dirname(__file__),'fixtures_vault')
PW='KeluargaAziz2026'
async def main():
  d,_,now,*_=SITES['sample']; srv,url=serve(d); fails=[]; errs=[]
  def check(c,m):
    print(('ok   ' if c else 'FAIL ')+m)
    if not c: fails.append(m)
  async def dev(b):
    ctx=await b.new_context(viewport={'width':390,'height':844}, accept_downloads=True); pg=await ctx.new_page(); pg.on('pageerror',lambda e: errs.append(str(e)))
    await pg.route('**/api.open-meteo.com/**', lambda r: r.abort()); await pg.route('**/script.google.com/**', lambda r: r.abort()); await pg.route('**/ocr/**', lambda r: r.abort())
    await pg.add_init_script("navigator.canShare=()=>false;"); await pg.goto(f'{url}?now={now.replace("+","%2B")}#sync'); await login(pg); await pg.evaluate("document.dispatchEvent(new Event('pointerdown'))"); return pg
  async def send(pg, first=False, pin=None, docs=True):
    await pg.evaluate("location.hash='#sync'"); await pg.wait_for_selector('#sySend'); await pg.click('#sySend'); await pg.wait_for_selector('#syGo')
    if not docs: await pg.uncheck('#syDocs')
    if pin and await pg.query_selector('#syPin'): await pg.fill('#syPin', pin)
    if await pg.query_selector('#syP1'): await pg.fill('#syP1', PW); await pg.fill('#syP2', PW)
    async with pg.expect_download() as dl: await pg.click('#syGo')
    return await (await dl.value).path()
  async def recv(pg, path, pin=None, newpin=False, pw=True):
    await pg.evaluate("location.hash='#sync'"); await pg.wait_for_selector('#syRecvBtn'); await pg.click('#syRecvBtn'); await pg.wait_for_selector('#syFile', state='attached'); await pg.set_input_files('#syFile', path)
    await pg.wait_for_selector('#syOpen, #syMerge')
    if await pg.query_selector('#syP1') and pw: await pg.fill('#syP1', PW); await pg.click('#syOpen')
    await pg.wait_for_selector('#syMerge')
    if await pg.query_selector('#syRPin'): await pg.fill('#syRPin', pin)
    if newpin: await pg.fill('#syRPin2', pin)
    await pg.click('#syMerge'); await pg.wait_for_timeout(600)
  try:
    async with async_playwright() as p:
      b=await p.chromium.launch()
      A=await dev(b)   # iPhone Aziz
      await A.evaluate("""S.family[0].n='Aziz'; S.family[1].n='Siti'; S.family[2].n='Umar'; S.check={c1:true,c2:true}; S.money.push({amt:50,cur:'SAR',cat:'food',who:0,note:'kurma',at:'2026-12-28T05:00:00.000Z'});
        S.gifts.push({w:'Mak',i:'Sejadah',ok:false}); S.doa.m='BOXAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA'; S.doa.c='2026-12-10T00:00:00.000Z'; S.doa.it={d1:{t:'doakan saya',n:'Ali'}}; save();""")
      # dokumen di iPhone
      await A.evaluate("location.hash='#vault'"); await A.wait_for_selector('#vtPinNew'); await A.wait_for_timeout(600); await A.fill('#vtPinNew','111111'); await A.fill('#vtPinNew2','111111'); await A.click('#vtCreate'); await A.wait_for_selector('.vtbar')
      await A.click('[data-vtadd="0"] >> nth=0'); await A.click('[data-vtmanual]'); await A.click('[data-vttype="passport"]'); await A.fill('#vtExp','2031-01-01'); await A.set_input_files('[data-vtfile="img"]', f'{FX}/passport.jpg'); await A.wait_for_function("VT.add.pages.length==1"); await A.click('#vtSave'); await A.wait_for_function("VT.idx.docs.length==1")
      f1=await send(A); check(open(f1,'rb').read().startswith(b'JEJAKSYNC1\n') and b'kurma' not in open(f1,'rb').read(), 'fail sync tersulit')
      check(await A.evaluate("SY.pass")==PW, 'kata laluan keluarga diingat di iPhone')
      # iPad baru
      B=await dev(b); await B.evaluate("S.lang='en'; save()")
      await recv(B, f1, pin='222222', newpin=True)
      chooser=await B.query_selector('[data-syme]'); check(chooser is not None, 'iPad: tanya "siapa anda di peranti ini" kali pertama')
      await B.click('[data-syme="0"]')
      st=await B.evaluate("({fam:S.family.map(f=>f.n).join(','), c:S.check, m:S.money.length, g:S.gifts.length, box:S.doa.m, it:Object.keys(S.doa.it||{}), lang:S.lang, docs:VT.idx?VT.idx.docs.length:-1})")
      check(st['fam']=='Aziz,Siti,Umar' and st['c']=={'c1':True,'c2':True} and st['m']==1 and st['g']==1, f"iPad terima keluarga, checklist, belanja, hadiah ({st['fam']}, {st['m']})")
      check(st['box'].startswith('BOXA') and st['it']==['d1'], 'iPad terima peti Kiriman doa (boleh baca doa)')
      check(st['lang']=='en', 'bahasa iPad tidak ditimpa')
      check(st['docs']==1, 'iPad terima dokumen (PIN baru dicipta)')
      # perubahan serentak di kedua-dua peranti
      await B.wait_for_timeout(20); await B.evaluate("S.money.push({amt:20,cur:'SAR',cat:'trans',who:0,note:'teksi',at:'2026-12-29T05:00:00.000Z'}); delete S.check.c2; S.gifts[0].ok=true; S.custom.push({id:'u9',t:{bm:'Ubat',en:'Meds'},mine:true}); save();")
      await A.wait_for_timeout(20); await A.evaluate("S.money.push({amt:30,cur:'SAR',cat:'gift',who:1,note:'tasbih',at:'2026-12-29T06:00:00.000Z'}); S.check.c3=true; save();")
      await B.wait_for_timeout(30); await B.evaluate("S.money=S.money.filter(m=>m.note!=='kurma'); save();")   # padam di iPad
      await B.evaluate("S.hotelNote={mk:'Bilik 1207'}; save()")
      await A.wait_for_timeout(30); await A.evaluate("S.hotelNote={mk:'Bilik 1208'}; save()")   # iPhone ubah kemudian → menang
      f2=await send(B, docs=False)
      await recv(A, f2, pw=False)
      st=await A.evaluate("({notes:S.money.map(m=>m.note).join(','), c:S.check, gok:S.gifts.map(g=>g.ok), cu:S.custom.map(c=>c.id), h:S.hotelNote.mk, me:S.me, lang:S.lang})")
      check(st['notes']=='teksi,tasbih', f"belanja digabung & disusun, padam di iPad diselaraskan ({st['notes']})")
      check(st['c']=={'c1':True,'c3':True}, f"checklist: untick di iPad + tick baru di iPhone kedua-dua kekal ({st['c']})")
      check(st['gok']==[True] and st['cu']==['u9'], 'hadiah ditanda & item tambahan dari iPad diterima')
      check(st['h']=='Bilik 1208', 'konflik: perubahan iPhone yang lebih baru kekal')
      check(st['me']==0 and st['lang']=='bm', '"siapa saya" & bahasa iPhone tidak berubah')
      # telefon isteri: ada peti doa sendiri dibuat kemudian → peti iPhone (lebih awal) digunakan
      C=await dev(b); await C.evaluate("S.doa.m='BOXCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCC'; S.doa.c='2026-12-15T00:00:00.000Z'; save()")
      f3=await send(A, pin='111111')
      await recv(C, f3, pin='333333', newpin=True); await C.click('[data-syme="1"]')
      st=await C.evaluate("({box:S.doa.m, old:(S.doaOld||[]).map(o=>o.m.slice(0,4)), me:S.me, docs:VT.idx.docs.length, n:S.money.length})")
      check(st['box'].startswith('BOXA') and st['old']==['BOXC'], 'isteri: peti doa ikut peti yang dibuat dahulu, peti lama disimpan')
      check(st['me']==1 and st['docs']==1 and st['n']==2, 'isteri: pilih "Siti", terima dokumen & belanja')
      # padam dokumen di telefon isteri → diselaraskan ke iPhone
      await C.evaluate("(async()=>{ const d=VT.idx.docs[0]; VT.idx.docs=[]; VT.idx.del={[d.id]:Date.now()}; await vtSaveIdx(); })()"); await C.wait_for_timeout(200)
      f4=await send(C)
      await A.evaluate("location.hash='#sync'")
      await recv(A, f4, pw=False)
      check(await A.evaluate("VT.idx.docs.length")==0, 'padam dokumen di satu peranti diselaraskan')
      # terima semula fail lama tidak mengembalikan data lama
      await recv(A, f2, pw=False)
      st=await A.evaluate("({notes:S.money.map(m=>m.note).join(','), h:S.hotelNote.mk})"); check(st['notes']=='teksi,tasbih' and st['h']=='Bilik 1208', 'terima fail lama tidak menimpa data lebih baru')
      # telefon lama (data sebelum v3.2, tiada rekod masa) → peranti baru
      ctxL=await b.new_context(viewport={'width':390,'height':844}, accept_downloads=True)
      await ctxL.add_init_script("if(!sessionStorage.getItem('seed')){ sessionStorage.setItem('seed','1'); localStorage.setItem('jejakUmrah.r3','1'); localStorage.setItem('jejakUmrah.v1', JSON.stringify({family:[{n:'Aziz',g:'m',kid:false},{n:'Siti',g:'f',kid:false},{n:'Umar',g:'m',kid:true,id:'kidold'}], check:{lama:true}})); }")
      Lp=await ctxL.new_page(); Lp.on('pageerror',lambda e: errs.append(str(e))); await Lp.route('**/api.open-meteo.com/**', lambda r: r.abort()); await Lp.route('**/script.google.com/**', lambda r: r.abort()); await Lp.add_init_script("navigator.canShare=()=>false;")
      await Lp.goto(f'{url}?now={now.replace("+","%2B")}#sync'); await login(Lp)
      check(await Lp.evaluate("S.family[2].n")=='Umar', 'telefon lama: data asal kekal selepas naik taraf')
      await Lp.evaluate("SY.pass=''; sySave()"); fl=await send(Lp, docs=False)
      D=await dev(b); await recv(D, fl)
      check(await D.evaluate("S.family.map(f=>f.n).join(',')")=='Aziz,Siti,Umar' and await D.evaluate("S.check.lama")==True, 'peranti baru terima semua data dari telefon versi lama')
      # kata laluan salah
      await B.evaluate("SY.pass=''; sySave()"); await B.evaluate("location.hash='#sync'"); await B.wait_for_selector('#syRecvBtn'); await B.click('#syRecvBtn'); await B.wait_for_selector('#syFile', state='attached'); await B.set_input_files('#syFile', f4)
      await B.wait_for_selector('#syP1'); await B.fill('#syP1','salahsalah'); await B.click('#syOpen'); await B.wait_for_function("document.querySelector('#vtErr').textContent.length>0")
      check('salah' in (await B.inner_text('#vtErr')).lower() or 'wrong' in (await B.inner_text('#vtErr')).lower(), 'kata laluan salah ditolak')
      # fail sync juga boleh diterima dari skrin Simpanan dokumen
      check(not errs, 'tiada ralat JS '+'; '.join(errs[:3]))
      await b.close()
  finally: srv.terminate()
  print('\nSEMUA OK' if not fails else f'\n{len(fails)} GAGAL'); sys.exit(1 if fails else 0)
asyncio.run(main())
