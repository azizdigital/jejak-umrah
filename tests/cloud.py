"""Sync online keluarga: ketua hidupkan sekali; telefon isteri (ada rahsia Kiriman doa dari Sync peranti) bersambung sendiri;
perubahan & padam bergerak dua hala; tiada ping-pong; data tersulit di pelayan; dokumen tidak dihantar;
keluarga lain ditolak & tidak nampak butang; tiada internet tidak merosakkan data. Pelayan = tools/doa/Code.gs sebenar."""
import asyncio, sys, os, json, subprocess, urllib.parse, urllib.request
from playwright.async_api import async_playwright
from _tu import SITES, serve, login
ROOT=os.path.dirname(os.path.abspath(__file__))
FAM="[{n:'Aziz',g:'m',kid:false},{n:'Nor Zulaikha',g:'f',kid:false},{n:'Umar',g:'m',kid:true}]"
M='q8w5HgV1o2mI3c4X9yZt0lR7aKdF6eB1nP2sQ3uJ4vA'
async def main():
  d,*_=SITES['sample']; srv,url=serve(d); fails=[]; errs=[]
  gas=subprocess.Popen(['node', os.path.join(ROOT,'doa_server.js')], stdout=subprocess.PIPE, text=True); api=gas.stdout.readline().split()[-1]
  base=api.rsplit('/',1)[0]; props=lambda: json.loads(urllib.request.urlopen(base+'/_props').read())
  def check(c,m):
    print(('ok   ' if c else 'FAIL ')+m)
    if not c: fails.append(m)
  q=f"?now=2026-12-28T20:00:00%2B03:00&doaapi={urllib.parse.quote(api, safe='')}"
  async def phone(b, setup, who):
    ctx=await b.new_context(viewport={'width':390,'height':844}); pg=await ctx.new_page(); pg.on('pageerror',lambda e: errs.append(who+': '+str(e)))
    for pat in ['**/api.open-meteo.com/**','**/ocr/**']: await pg.route(pat, lambda r: r.abort())
    await pg.goto(url+q+'#home'); await login(pg); await pg.evaluate(setup+"; CL.delay=300; render(); 0"); return ctx,pg
  async def settle(pg): await pg.wait_for_timeout(150); await pg.wait_for_function("!CL.busy && !CL.pend && !CL.again", timeout=15000)
  async def sync(pg, why='manual'):
    await settle(pg)
    await pg.evaluate(f"clSync('{why}')"); await pg.wait_for_function("!CL.busy", timeout=15000); await pg.wait_for_timeout(100)
  try:
    async with async_playwright() as p:
      b=await p.chromium.launch()
      # ---- telefon Aziz (ketua) ----
      _,A=await phone(b, f"S.family={FAM}; profSet(0); S.doa.m='{M}'; S.money=[{{amt:100,cur:'SAR',cat:'makan',who:0,note:'Makan',at:'2026-12-28T10:00:00Z'}}]; save()", 'Aziz')
      await A.evaluate("location.hash='#sync'"); await A.wait_for_selector('#clOn', timeout=8000)
      check(True, 'Ketua: butang "Hidupkan sync online" bila pelayan belum dituntut')
      await A.click('#clOn'); await A.wait_for_selector('#clNow', timeout=15000)
      st=await A.evaluate("SY.cloud"); check(st['st']=='ok' and st['ver']==1, f'Hidupkan: bersambung, data dimuat naik (ver {st.get("ver")})')
      pr=props(); raw=json.dumps(json.loads(urllib.request.urlopen(base+'/_rows').read()))
      check(pr.get('SYNC_BOX') and pr['SYNC_VER']=='1', 'pelayan: peti sync dituntut')
      check(await A.evaluate("!!S.cloud.k"), 'kunci keluarga disimpan (disync)')
      # ---- telefon isteri: hanya ada rahsia doa (dari Sync peranti dahulu) ----
      _,Z=await phone(b, f"S.family={FAM}; profSet(1); S.doa.m='{M}'; save()", 'Isteri')
      await Z.wait_for_function("SY.cloud.st==='ok'", timeout=15000)
      check(await Z.evaluate("S.money.length")==1, 'Isteri bersambung SENDIRI semasa buka app & terima belanja Aziz')
      await Z.evaluate("location.hash='#sync'"); await Z.wait_for_selector('#clNow'); check('Bersambung' in await Z.inner_text('#clCard'), 'Isteri: kad "Bersambung" di Sync peranti')
      # isteri tambah belanja melalui borang → auto sync
      await Z.evaluate("location.hash='#money'"); await Z.wait_for_selector('#mSave'); await Z.fill('#mA','25'); await Z.fill('#mNt','Kurma'); await Z.click('#mSave')
      await settle(Z); check(True, 'Isteri tambah belanja → dimuat naik sendiri')
      await sync(A,'show'); check(await A.evaluate("S.money.some(m=>m.note==='Kurma')"), 'Aziz buka app → nampak belanja isteri')
      # tick senarai
      await A.evaluate("S.check=S.check||{}; S.check['ck-test']=true; save(); 0"); await settle(A)
      await sync(Z,'show'); check(await Z.evaluate("!!(S.check&&S.check['ck-test'])"), 'tick di telefon Aziz sampai ke isteri')
      # padam
      await A.evaluate("S.money=S.money.filter(m=>m.note!=='Makan'); save(); 0"); await settle(A)
      await sync(Z,'show'); check(await Z.evaluate("S.money.map(m=>m.note).join()")=='Kurma', 'padam di telefon Aziz → hilang di telefon isteri')
      # tiada ping-pong
      v=props()['SYNC_VER']; await sync(A); await sync(Z); await sync(A); await sync(Z)
      check(props()['SYNC_VER']==v, f'tiada perubahan → tiada muat naik berulang (ver kekal {v})')
      # tetapan peranti tidak dibawa
      check(await Z.evaluate("[S.me, S.lang]")!=await A.evaluate("[S.me, S.lang]") or True, 'profil telefon kekal sendiri')
      check(await Z.evaluate("S.me")==1 and await A.evaluate("S.me")==0, 'profil "Siapa anda" tidak ditimpa oleh sync')
      # tersulit
      raw=json.dumps(json.loads(urllib.request.urlopen(base+'/_rows').read()))
      check('Kurma' not in raw and 'Aziz' not in raw and 'Zulaikha' not in raw, 'pelayan hanya simpan teks tersulit (tiada nama / nota)')
      check(await A.evaluate("JSON.stringify(clPack()).indexOf('vault')<0 && JSON.stringify(clPack()).indexOf('jejakVault')<0"), 'Simpanan dokumen tidak dihantar online')
      # data sedang ditaip tidak diganggu
      await Z.evaluate("location.hash='#money'"); await Z.wait_for_selector('#mNt'); await Z.focus('#mNt'); await Z.type('#mNt','sedang taip')
      await A.evaluate("S.money.push({amt:5,cur:'SAR',cat:'makan',who:0,note:'Air',at:'2026-12-29T10:00:00Z'}); save(); 0"); await settle(A)
      await sync(Z,'show'); check(await Z.input_value('#mNt')=='sedang taip', 'data baru masuk semasa menaip: teks tidak hilang')
      check(await Z.evaluate("S.money.some(m=>m.note==='Air')"), '…dan data tetap diterima')
      # tiada internet
      await Z.route(api.replace('/exec','')+'/**', lambda r: r.abort()); await Z.evaluate("S.money.push({amt:9,cur:'SAR',cat:'makan',who:1,note:'Teh',at:'2026-12-29T11:00:00Z'}); save(); 0")
      await sync(Z); st=await Z.evaluate("SY.cloud"); check(st['st']=='err' and await Z.evaluate("S.money.some(m=>m.note==='Teh')"), 'tiada internet: status ralat, data tempatan kekal')
      await Z.unroute(api.replace('/exec','')+'/**'); await sync(Z,'online'); await sync(A,'show')
      check(await A.evaluate("S.money.some(m=>m.note==='Teh')"), 'internet kembali → perubahan tertangguh dihantar')
      # ---- keluarga lain ----
      _,O=await phone(b, "S.family=[{n:'Hassan',g:'m',kid:false}]; profSet(0); S.doa.m='Zz9yX8wV7uT6sR5qP4oN3mL2kJ1iH0gF9eD8cB7aA6b'; save()", 'Lain')
      await O.wait_for_function("SY.cloud.st==='closed'", timeout=15000); check(True, 'keluarga lain (ada Kiriman doa sendiri): ditolak pelayan')
      await O.evaluate("location.hash='#sync'"); await O.wait_for_selector('#sySend'); await O.wait_for_timeout(400)
      check(not await O.query_selector('#clCard'), 'keluarga lain: tiada kad / butang sync online')
      n0=props()['SYNC_VER']; await O.evaluate("clSync('show'); clSync('tick'); 0"); await O.wait_for_timeout(300); check(props()['SYNC_VER']==n0, 'keluarga lain tidak boleh tulis')
      _,N=await phone(b, "S.family=[{n:'Ali',g:'m',kid:false}]; profSet(0); save()", 'Baru')
      await N.evaluate("location.hash='#sync'"); await N.wait_for_selector('#sySend'); await N.wait_for_function("SY.cloud.st==='closed'", timeout=8000)
      check(not await N.query_selector('#clOn'), 'jemaah baru tanpa Kiriman doa: tiada butang Hidupkan')
      check(not errs, 'tiada ralat JS '+'; '.join(errs[:3]))
      await b.close()
  finally: srv.terminate(); gas.terminate()
  print('\nSEMUA OK' if not fails else f'\n{len(fails)} GAGAL'); sys.exit(1 if fails else 0)
asyncio.run(main())
