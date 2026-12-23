"""Telefon dengan susunan keluarga berbeza (isteri letak nama sendiri dahulu) — gabung ikut nama:
susunan sama di kedua-dua telefon, belanja/amanah/tugasan/tilawah tetap milik orang yang betul, ketua = Aziz (ikut nama)."""
import asyncio, sys, json
from playwright.async_api import async_playwright
from _tu import SITES, serve, login
async def main():
  d,*_=SITES['sample']; srv,url=serve(d); fails=[]; errs=[]
  def check(c,m):
    print(('ok   ' if c else 'FAIL ')+m)
    if not c: fails.append(m)
  try:
    async with async_playwright() as p:
      b=await p.chromium.launch()
      async def phone(setup):
        ctx=await b.new_context(viewport={'width':390,'height':844}); pg=await ctx.new_page(); pg.on('pageerror',lambda e: errs.append(str(e)))
        for pat in ['**/api.open-meteo.com/**','**/script.google.com/**','**/ocr/**']: await pg.route(pat, lambda r: r.abort())
        await pg.goto(url+'?now=2026-12-24T09:00:00%2B08:00&doaapi=none#home'); await login(pg); await pg.evaluate("SY_USER=true; 0"); await pg.evaluate(setup+"; 0"); return pg
      A=await phone("S.family=[{n:'Aziz',g:'m',kid:false,id:'p0'},{n:'Nor Zulaikha',g:'f',kid:false,id:'p1'},{n:'Umar',g:'m',kid:true,id:'p2'}]; save(); profSet(0); "
                    "S.money=[{amt:10,cur:'SAR',cat:'makan',who:1,note:'untuk isteri (A)',at:'2026-12-20T01:00:00Z'},{amt:5,cur:'SAR',cat:'makan',who:2,note:'Umar (A)',at:'2026-12-20T02:00:00Z'}]; save()")
      await A.wait_for_timeout(50)
      Z=await phone("S.family=[{n:'Nor Zulaikha',g:'f',kid:false,id:'zz'},{n:'Aziz',g:'m',kid:false,id:'za'},{n:'Umar',g:'m',kid:true,id:'zu'}]; save(); profSet(0); "
                    "S.money=[{amt:7,cur:'SAR',cat:'makan',who:0,by:0,note:'isteri beli (Z)',at:'2026-12-21T01:00:00Z'}]; S.duit=[{id:'dz',n:'Kak Yah',rm:30,tujuan:'sedekah',bal:{},by:0}]; S.salam=[{id:'sz',n:'Ros',by0:0}]; "
                    "S.ckWho={'x1':0,'x2':2}; S.til.p={zz:{pos:40,log:[{d:'2026-12-21',a:0,b:40}],kh:[]}}; save()")
      check(await Z.evaluate("[headIdx(), isHead()]")==[1,False], 'telefon isteri: ketua = Aziz (ikut nama), bukan orang pertama dalam senarai')
      pa=await A.evaluate("JSON.stringify(clPack())"); pz=await Z.evaluate("JSON.stringify(clPack())")
      await A.evaluate(f"syMerge({pz}); 0"); pa2=await A.evaluate("JSON.stringify(clPack())"); await Z.evaluate(f"syMerge({pa2}); 0")
      for nm,pg in (('Aziz',A),('isteri',Z)):
        st=await pg.evaluate("""(()=>{ const N=i=>(S.family[i]||{}).n; return {fam:S.family.map(f=>f.n).join(','),
          money:S.money.map(m=>m.note+'→'+N(m.who)).sort().join(' | '), duit:N(S.duit[0]&&S.duit[0].by), salam:N(S.salam[0]&&S.salam[0].by0),
          ck:N(S.ckWho.x1)+','+N(S.ckWho.x2), til:(()=>{ const i=S.family.findIndex(f=>f.n==='Nor Zulaikha'); return (S.til.p[S.family[i].id]||{}).pos; })(),
          me:N(S.me), head:N(headIdx())}; })()""")
        check(set(st['money'].split(' | '))=={'isteri beli (Z)→Nor Zulaikha','untuk isteri (A)→Nor Zulaikha','Umar (A)→Umar'}, f'{nm}: belanja milik orang yang betul ({st["money"]})')
        check(st['duit']=='Nor Zulaikha' and st['salam']=='Nor Zulaikha' and st['ck']=='Nor Zulaikha,Umar', f'{nm}: amanah/salam/tugasan milik orang yang betul ({st["duit"]},{st["salam"]},{st["ck"]})')
        check(st['til']==40, f'{nm}: progres tilawah isteri kekal ({st["til"]})')
        check(st['head']=='Aziz', f'{nm}: ketua Aziz ({st["head"]})')
        print('     ', nm, st['fam'], 'me=', st['me'])
      fa=await A.evaluate("S.family.map(f=>f.n).join()"); fz=await Z.evaluate("S.family.map(f=>f.n).join()")
      check(fa==fz=='Aziz,Nor Zulaikha,Umar', f'susunan keluarga sama di kedua-dua telefon, ketua di atas ({fa} | {fz})')
      check(await A.evaluate("(S.family[S.me]||{}).n")=='Aziz' and await Z.evaluate("(S.family[S.me]||{}).n")=='Nor Zulaikha', '"siapa saya" kekal betul di kedua-dua telefon')
      check(await Z.evaluate("isHead()")==False and await A.evaluate("isHead()")==True, 'selepas sync: hanya telefon Aziz ketua')
      check(not errs, 'tiada ralat JS '+'; '.join(errs[:3]))
      await b.close()
  finally: srv.terminate()
  print('\nSEMUA OK' if not fails else f'\n{len(fails)} GAGAL'); sys.exit(1 if fails else 0)
asyncio.run(main())
