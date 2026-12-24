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
      # ---- nama dibuang/digabung di satu telefon TIDAK kembali semula selepas sync ----
      A2=await phone("S.family=[{n:'Aziz Mohamad',g:'m',kid:false,id:'p0'},{n:'Nor Zulaikha Che Mohamad',g:'f',kid:false,id:'p1'},{n:'Umar',g:'m',kid:true,id:'p2'}]; save(); profSet(0); "
                     "S.money=[{amt:9,cur:'SAR',cat:'makan',who:1,note:'isteri (A2)',at:'2026-12-22T01:00:00Z'}]; save()")
      Z2=await phone("S.family=[{n:'Nor Zulaikha Che Mohamad',g:'f',kid:false,id:'q0'},{n:'Nor Zulaikha',g:'f',kid:false,id:'q1'},{n:'Umar',g:'m',kid:true,id:'q2'}]; save(); profSet(1); "
                     "S.money=[{amt:4,cur:'SAR',cat:'makan',who:1,note:'isteri (Z2)',at:'2026-12-22T02:00:00Z'}]; save(); location.hash='#settings'; render()")
      await Z2.evaluate("document.querySelector('[data-fopt=\"0\"]').click(); 0"); await Z2.wait_for_timeout(200); await Z2.evaluate("document.querySelector('[data-fmerge=\"0|1\"]').click(); 0"); await Z2.wait_for_timeout(200)
      check(await Z2.evaluate("S.family.map(f=>f.n).join()")=='Nor Zulaikha,Umar', 'isteri gabung "Nor Zulaikha Che Mohamad" → "Nor Zulaikha"')
      for _ in range(3):
        pz=await Z2.evaluate("JSON.stringify(clPack())"); await A2.evaluate(f"syMerge({pz}); 0")
        pa=await A2.evaluate("JSON.stringify(clPack())"); await Z2.evaluate(f"syMerge({pa}); 0")
      fa=await A2.evaluate("S.family.map(f=>f.n).join()"); fz=await Z2.evaluate("S.family.map(f=>f.n).join()")
      check('Che Mohamad' not in fa and 'Che Mohamad' not in fz and fa==fz and fa.startswith('Aziz Mohamad') and sorted(fa.split(','))==['Aziz Mohamad','Nor Zulaikha','Umar'], f'selepas 3 kali sync: nama lama tidak kembali di mana-mana telefon ({fa} | {fz})')
      for nm,pg in (('Aziz',A2),('isteri',Z2)):
        mo=await pg.evaluate("S.money.map(m=>m.note+'→'+(S.family[m.who]||{}).n).sort().join(' | ')")
        check(mo=='isteri (A2)→Nor Zulaikha | isteri (Z2)→Nor Zulaikha', f'{nm}: belanja isteri dari kedua-dua telefon kini milik "Nor Zulaikha" ({mo})')
      # tukar nama di telefon Aziz: Umar → Umar Aziz (tidak jadi dua orang)
      await A2.bring_to_front(); await A2.evaluate("location.hash='#settings'; render(); 0"); 
      await A2.wait_for_selector('[data-fn]', state='attached'); ui=await A2.evaluate("S.family.findIndex(f=>f.n==='Umar')")
      await A2.fill(f'[data-fn="{ui}"]','Umar Aziz'); await A2.click('#famSave'); await A2.wait_for_timeout(200)
      for _ in range(2):
        pa=await A2.evaluate("JSON.stringify(clPack())"); await Z2.evaluate(f"syMerge({pa}); 0")
        pz=await Z2.evaluate("JSON.stringify(clPack())"); await A2.evaluate(f"syMerge({pz}); 0")
      fa=await A2.evaluate("S.family.map(f=>f.n).join()"); fz=await Z2.evaluate("S.family.map(f=>f.n).join()")
      check(fa==fz and fa.count('Umar')==1 and 'Umar Aziz' in fa, f'tukar nama tersebar, tiada pendua ({fa} | {fz})')
      # ahli dibuang tersebar
      await A2.bring_to_front(); await A2.evaluate("location.hash='#settings'; render(); 0"); await A2.wait_for_selector('#famAdd'); await A2.click('#famAdd'); await A2.wait_for_timeout(200); ti=await A2.evaluate("S.family.length-1")
      await A2.fill(f'[data-fn="{ti}"]','Tok Wan'); await A2.click('#famSave'); pa=await A2.evaluate("JSON.stringify(clPack())"); await Z2.evaluate(f"syMerge({pa}); 0")
      check('Tok Wan' in await Z2.evaluate("S.family.map(f=>f.n).join()"), 'ahli baru sampai ke telefon isteri')
      await Z2.bring_to_front(); await Z2.evaluate("location.hash='#settings'; render(); 0"); i=await Z2.evaluate("S.family.findIndex(f=>f.n==='Tok Wan')")
      await Z2.click(f'[data-fopt="{i}"]'); await Z2.click(f'#modal.on [data-fdel="{i}"]'); await Z2.wait_for_timeout(200)
      for _ in range(2):
        pz=await Z2.evaluate("JSON.stringify(clPack())"); await A2.evaluate(f"syMerge({pz}); 0")
        pa=await A2.evaluate("JSON.stringify(clPack())"); await Z2.evaluate(f"syMerge({pa}); 0")
      check('Tok Wan' not in await A2.evaluate("S.family.map(f=>f.n).join()") and 'Tok Wan' not in await Z2.evaluate("S.family.map(f=>f.n).join()"), 'ahli dibuang di telefon isteri → hilang juga di telefon Aziz (tidak kembali)')
      # ---- C2: tukar nama kepada nama yang sudah ada → digabung terus, tiada rekod "dibuang" untuk nama sebenar ----
      C=await phone("S.family=[{n:'Nor Zulaikha Che Mohamad',g:'f',kid:false,id:'c0'},{n:'Nor Zulaikha',g:'f',kid:false,id:'c1'}]; save(); profSet(1); S.money=[{amt:2,cur:'SAR',cat:'makan',who:0,at:'cm'}]; save(); location.hash='#settings'; render()")
      await C.bring_to_front(); await C.wait_for_selector('[data-fn="0"]', state='attached'); await C.fill('[data-fn="0"]','Nor Zulaikha'); await C.click('#famSave'); await C.wait_for_timeout(300)
      st=await C.evaluate("({fam:S.family.map(f=>f.n).join(), g:JSON.stringify(S.famGone||{}), m:(S.family[S.money[0].who]||{}).n})")
      check(st['fam']=='Nor Zulaikha' and 'nor zulaikha"' not in st['g'].replace('che mohamad"','') and st['m']=='Nor Zulaikha', f'tukar nama jadi pendua → digabung, nama sebenar selamat ({st})')
      # ---- H1: tekan Simpan tanpa ubah nama tidak "menghidupkan semula" nama dibuang ----
      await C.evaluate("S.famGone={'umar lama':{at:1, to:'Umar'}}; S.family.push({n:'Umar',g:'m',kid:true}); save(); render(); 0"); await C.wait_for_selector('[data-fn="1"]', state='attached')
      await C.fill('[data-fn="1"]','Umarx'); await C.fill('[data-fn="1"]','Umar'); await C.click('#famSave'); await C.wait_for_timeout(200)
      check('back' not in await C.evaluate("JSON.stringify(S.famGone)"), 'Simpan tanpa perubahan nama: tiada rekod "kembali" palsu')
      # ---- H3: telefon baru taip nama penuh di skrin keluarga, kemudian terima keluarga dari telefon ketua ----
      N=await phone("S.family=[{n:'Nor Zulaikha Che Mohamad',g:'f',kid:false}]; save(); syLowStamp('family'); profSet(0)")
      pa=await A2.evaluate("JSON.stringify(clPack())"); await N.evaluate(f"syMerge({pa}); 0")
      fn=await N.evaluate("S.family.map(f=>f.n).join()"); fa=await A2.evaluate("S.family.map(f=>f.n).join()")
      check(fn==fa and 'Che Mohamad' not in fn, f'telefon baru: nama yang ditaip di skrin keluarga tidak ditambah ke keluarga ({fn})')
      check(not errs, 'tiada ralat JS '+'; '.join(errs[:3]))
      await b.close()
  finally: srv.terminate()
  print('\nSEMUA OK' if not fails else f'\n{len(fails)} GAGAL'); sys.exit(1 if fails else 0)
asyncio.run(main())
