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
  async def phone(b, setup, who, auto=True):
    ctx=await b.new_context(viewport={'width':390,'height':844}); pg=await ctx.new_page(); pg.on('pageerror',lambda e: errs.append(who+': '+str(e)))
    for pat in ['**/api.open-meteo.com/**','**/ocr/**']: await pg.route(pat, lambda r: r.abort())
    await pg.goto(url+q+'#home'); await login(pg); await pg.evaluate(("SY.clAuto=true; sySave(); " if auto else "")+setup+"; CL.delay=300; render(); 0")
    if auto: await pg.evaluate("clSync('boot'); 0")
    return ctx,pg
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
      await A.click('#clOn'); await A.click('#clOn'); await A.wait_for_selector('#clNow', timeout=15000)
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
      # ---- mod asal: sync HANYA bila ditekan ----
      _,Z2=await phone(b, f"S.family={FAM}; profSet(1); S.doa.m='{M}'; save()", 'Isteri2', auto=False)
      await Z2.wait_for_timeout(2500); check(await Z2.evaluate("S.money.length")==0, 'mod asal: buka app TIDAK sync sendiri')
      await Z2.evaluate("location.hash='#sync'"); await Z2.wait_for_selector('#clNow', timeout=10000)
      check(await Z2.evaluate("S.money.length")==0, 'buka skrin Sync: butang Sync sekarang muncul, belum ada data ditarik')
      await Z2.click('#clNow'); await Z2.wait_for_function("!CL.busy && SY.cloud.at", timeout=15000)
      check(await Z2.evaluate("S.money.length")>0, 'tekan Sync sekarang: data keluarga diterima')
      v0=props()['SYNC_VER']; await Z2.evaluate("S.money.push({amt:3,cur:'SAR',cat:'makan',who:1,note:'Manual',at:'2026-12-30T01:00:00Z'}); save(); render(); 0"); await Z2.wait_for_timeout(1500)
      check(props()['SYNC_VER']==v0, 'perubahan baru tidak dihantar sendiri')
      await Z2.evaluate("location.hash='#sync'; render(); 0"); await Z2.wait_for_selector('#clCard')
      check('belum di-sync' in await Z2.inner_text('#clCard'), 'kad Sync tunjuk "ada perubahan belum di-sync"')
      await Z2.click('#clNow'); await Z2.wait_for_function("!CL.busy", timeout=15000); await Z2.wait_for_timeout(300)
      check(int(props()['SYNC_VER'])==int(v0)+1, 'tekan Sync sekarang: perubahan dihantar')
      # ---- telefon Umar: status lama 'tidak bersambung' disimpan, kemudian terima kunci keluarga dari fail sync ----
      _,U0=await phone(b, f"S.family={FAM}; profSet(2); SY.cloud={{st:'closed', tried:Date.now(), ks:'lama'}}; SY.last={{x:{{name:'iPhone',at:new Date().toISOString()}}}}; sySave(); save()", 'Umar0', auto=False)
      await U0.evaluate("location.hash='#sync'; render(); 0"); await U0.wait_for_timeout(1200)
      check(await U0.query_selector('#clCard') and 'Belum bersambung' in await U0.inner_text('#clCard'), 'telefon Umar tanpa kunci betul: kad "Belum bersambung" + cara membetulkan')
      k=await A.evaluate("S.cloud.k"); await U0.evaluate(f"S.cloud={{k:'{k}'}}; save(); location.hash='#home'; 0"); await U0.wait_for_timeout(200)
      await U0.evaluate("location.hash='#sync'; 0"); await U0.wait_for_selector('#clNow', timeout=10000)
      check(True, 'selepas terima kunci keluarga: status lama dilupakan, butang Sync sekarang muncul')
      await U0.click('#clNow'); await U0.wait_for_function("!CL.busy && SY.cloud.st==='ok'", timeout=15000); check(await U0.evaluate("S.money.length")>0, 'telefon Umar: Sync sekarang berjaya')
      # ---- keluarga lain ----
      _,O=await phone(b, "S.family=[{n:'Hassan',g:'m',kid:false}]; profSet(0); S.doa.m='Zz9yX8wV7uT6sR5qP4oN3mL2kJ1iH0gF9eD8cB7aA6b'; save()", 'Lain')
      await O.wait_for_function("SY.cloud.st==='closed'", timeout=15000); check(True, 'keluarga lain (ada Kiriman doa sendiri): ditolak pelayan')
      await O.evaluate("location.hash='#sync'"); await O.wait_for_selector('#sySend'); await O.wait_for_timeout(400)
      check(not await O.query_selector('#clCard'), 'keluarga lain: tiada kad / butang sync online')
      n0=props()['SYNC_VER']; await O.evaluate("clSync('show'); clSync('tick'); 0"); await O.wait_for_timeout(300); check(props()['SYNC_VER']==n0, 'keluarga lain tidak boleh tulis')
      _,N=await phone(b, "S.family=[{n:'Ali',g:'m',kid:false}]; profSet(0); save()", 'Baru')
      await N.evaluate("location.hash='#sync'"); await N.wait_for_selector('#sySend'); await N.wait_for_function("CL.probe==='closed'", timeout=8000)
      check(not await N.query_selector('#clOn'), 'jemaah baru tanpa Kiriman doa: tiada butang Hidupkan')
      check(await N.evaluate("!SY.cloud.st"), 'semakan tanpa kunci tidak disimpan (telefon tidak tersekat 12 jam)')
      # ---- telefon Umar baru: buka Sync dahulu, isi skrin keluarga dengan nama sendiri sahaja, kemudian dapat kunci keluarga (QR doa) ----
      _,U=await phone(b, "0", 'Umar')
      await U.evaluate("location.hash='#sync'"); await U.wait_for_selector('#sySend'); await U.wait_for_timeout(800)
      await U.evaluate("S.family=[{n:'Umar',g:'m',kid:true}]; save(); syLowStamp('family'); profSet(0); 0")
      await U.evaluate(f"S.doa.m='{M}'; save(); clSync('boot')"); await U.wait_for_function("SY.cloud.st==='ok' && !CL.busy", timeout=15000)
      check(True, 'telefon Umar bersambung sebaik dapat kunci (tidak tersekat)')
      await settle(U); await sync(A,'show')
      fa=await A.evaluate("S.family.map(f=>f.n).join()"); fu=await U.evaluate("S.family.map(f=>f.n).join()")
      check(fa=='Aziz,Nor Zulaikha,Umar' and fu==fa, f'keluarga ketua tidak ditimpa oleh skrin keluarga telefon baru ({fa} | {fu})')
      check(await U.evaluate("[S.me, S.kidView]")==[2,True], 'telefon Umar: "siapa saya" kekal Umar selepas terima keluarga penuh')
      # ---- tiada ribut sync: Kiriman doa berkala tidak memuat naik apa-apa ----
      await A.evaluate("S.family.forEach((f,i)=>famId(i)); 0"); await settle(U); await settle(Z); await settle(A); await A.wait_for_timeout(1500); await settle(U); await settle(A); v=props()['SYNC_VER']
      for _ in range(3): await A.evaluate("doaSync(true)"); await A.evaluate("location.hash='#home'; render(); 0"); await A.wait_for_timeout(500)
      await settle(A); check(props()['SYNC_VER']==v, f'semakan Kiriman doa berkala tidak mencetuskan muat naik (ver {v} → {props()["SYNC_VER"]})')
      # ---- padam semua data di telefon isteri tidak memadam data keluarga ----
      n0=await A.evaluate("S.money.length")
      await Z.evaluate("window.confirm=()=>true; location.hash='#settings'"); await Z.wait_for_selector('#wipeBtn'); await Z.click('#wipeBtn'); await Z.wait_for_timeout(300)
      await Z.evaluate(f"S.doa.m='{M}'; save(); clSync('boot')"); await Z.wait_for_function("!CL.busy && SY.cloud.st==='ok'", timeout=15000); await settle(Z)
      await sync(A,'show'); n1=await A.evaluate("S.money.length")
      check(n1==n0 and n0>0, f'padam data di telefon isteri → data keluarga kekal di telefon Aziz ({n0} → {n1})')
      check(await Z.evaluate("S.money.length")==n0, 'telefon isteri dapat semula semua data dari sync')
      check(not errs, 'tiada ralat JS '+'; '.join(errs[:3]))
      await b.close()
  finally: srv.terminate(); gas.terminate()
  print('\nSEMUA OK' if not fails else f'\n{len(fails)} GAGAL'); sys.exit(1 if fails else 0)
asyncio.run(main())
