"""Ujian regresi audit: XSS dari kiriman doa / nama, paparan ahli tidak menyimpan salinan bertapis, fon input iPhone ≥16px."""
import asyncio, sys, json
from playwright.async_api import async_playwright
from _tu import SITES, serve, login
FAM="[{n:'Aziz',g:'m',kid:false},{n:'Nor Zulaikha',g:'f',kid:false},{n:'Umar',g:'m',kid:true}]"
X='<img src=x onerror="window.__xss=1">'
async def main():
  d,*_=SITES['sample']; srv,url=serve(d); fails=[]; errs=[]
  def check(c,m):
    print(('ok   ' if c else 'FAIL ')+m)
    if not c: fails.append(m)
  try:
    async with async_playwright() as p:
      b=await p.chromium.launch(); ctx=await b.new_context(viewport={'width':390,'height':844}, has_touch=True, is_mobile=True); pg=await ctx.new_page()
      pg.on('pageerror',lambda e: errs.append(str(e)))
      for pat in ['**/api.open-meteo.com/**','**/script.google.com/**','**/ocr/**']: await pg.route(pat, lambda r: r.abort())
      await pg.goto(f'{url}?now=2026-12-28T20:00:00%2B03:00&doaapi=none#home'); await login(pg)
      await pg.evaluate(f"S.family={FAM}; profSet(0); S.doa.it={{'11111111-1111-1111-1111-111111111111':{{n:{json.dumps(X)}, h:{json.dumps(X)}, w:'60123456789', p:false, s:true, l:'bm', at:'2026-12-28T10:00:00Z'}}}}; S.doa.mk={{'11111111-1111-1111-1111-111111111111':{{d:true, pl:{json.dumps(X)}, at:'2026-12-28T12:00:00Z', by:{json.dumps(X)}}}}}; S.family[1].n={json.dumps(X)}; save(); 0")
      await pg.evaluate("doaSheet('11111111-1111-1111-1111-111111111111'); 0"); await pg.wait_for_timeout(400)
      for h in ['doa','amanah/salam','check','settings','money','home','tilawah/keluarga']:
        await pg.evaluate(f"closeSheet(); location.hash='#{h}'"); await pg.wait_for_timeout(350)
      await pg.evaluate("location.hash='#check'"); await pg.wait_for_timeout(300)
      row=await pg.query_selector('.ck2row'); 
      if row:
        await pg.evaluate("S.ckFor='1'; render(); 0"); await pg.wait_for_timeout(200); r=await pg.query_selector('.ck2row')
        bb=await r.bounding_box(); await pg.mouse.move(bb['x']+40,bb['y']+15); await pg.mouse.down(); await pg.wait_for_timeout(700); await pg.mouse.up(); await pg.wait_for_timeout(300)
      check(not await pg.evaluate("window.__xss"), 'nama/hajat/tempat berbahaya dari kiriman doa & keluarga tidak dijalankan sebagai kod')
      # paparan ahli: save() semasa render tidak menyimpan salinan bertapis
      await pg.evaluate(f"S.family={FAM}; profSet(1); S.money=[{{amt:1,cur:'SAR',cat:'makan',who:0,at:'a'}},{{amt:2,cur:'SAR',cat:'makan',who:1,at:'b'}}]; S.duit=[{{id:'d0',n:'A',rm:1,tujuan:'sedekah',bal:{{}},by:0}}]; save(); 0")
      await pg.evaluate("const _o=VIEWS.money; VIEWS.__t=_o; 0")
      await pg.evaluate("location.hash='#money'"); await pg.wait_for_timeout(300)
      await pg.evaluate("masked({money:[]}, ()=>save()); 0"); await pg.wait_for_timeout(100)
      saved=await pg.evaluate("JSON.parse(localStorage.getItem('jejakUmrah.v1')).money.length")
      check(saved==2 and await pg.evaluate("S.money.length")==2, f'save() semasa paparan bertapis ditangguh — data penuh disimpan ({saved})')
      for h in ['budget','amanah/duit','home']:
        await pg.evaluate(f"location.hash='#{h}'"); await pg.wait_for_timeout(300)
      check(await pg.evaluate("JSON.parse(localStorage.getItem('jejakUmrah.v1')).duit.length")==1, 'paparan Amanah/Budget ahli tidak memadam duit orang lain dari storan')
      # fon input
      await pg.evaluate("location.hash='#money'"); await pg.wait_for_selector('#mA')
      fs=await pg.evaluate("[...document.querySelectorAll('input:not([type=checkbox]):not([type=radio]),select,textarea')].map(e=>parseFloat(getComputedStyle(e).fontSize))")
      check(fs and min(fs)>=16, f'input di iPhone ≥ 16px (tiada zum automatik) min={min(fs) if fs else None}')
      # ketik kiriman doa: buka butiran sahaja, bukan Teman Umrah
      await pg.evaluate(f"S.family={FAM}; profSet(0); S.doa.m='q8w5HgV1o2mI3c4X9yZt0lR7aKdF6eB1nP2sQ3uJ4vA'; S.doa.it={{'22222222-2222-2222-2222-222222222222':{{n:'Ali',h:'Doakan',w:'',p:false,s:false,l:'bm',at:'2026-12-28T10:00:00Z'}}}}; S.doa.mk={{}}; save(); window.__opened=[]; window.open=(u)=>{{ window.__opened.push(u); return null; }}; location.hash='#doa'; 0")
      await pg.wait_for_selector('[data-doaid]'); await pg.click('[data-doaid]'); await pg.wait_for_timeout(300)
      check(await pg.evaluate("window.__opened.length")==0 and await pg.query_selector('#modal.on'), 'ketik kiriman doa: butiran dibuka, Teman Umrah tidak dibuka')
      # buang ahli: rujukan ikut indeks dianjak
      await pg.evaluate("closeSheet(); S.family=[{n:'A',g:'m'},{n:'B',g:'f'},{n:'C',g:'m',kid:true}]; profSet(0); S.money=[{amt:1,cur:'SAR',cat:'makan',who:2,by:2,at:'m1'},{amt:1,cur:'SAR',cat:'makan',who:1,at:'m2'}]; S.duit=[{id:'d',n:'x',rm:1,tujuan:'sedekah',bal:{},by:2}]; S.salam=[{id:'s',n:'y',by0:2}]; S.ckWho={i1:2,i2:1}; S.ckNa={i3:{p:[1,2]}}; S.head=0; save(); location.hash='#settings'; 0")
      await pg.wait_for_selector('[data-fopt="1"]'); await pg.click('[data-fopt="1"]'); await pg.wait_for_selector('#modal.on [data-fdel="1"]'); await pg.click('#modal.on [data-fdel="1"]'); await pg.wait_for_timeout(200)
      st=await pg.evaluate("({m:S.money.map(m=>[m.who,m.by]), d:S.duit[0].by, s:S.salam[0].by0, w:S.ckWho, na:S.ckNa.i3.p, sh:S.vtShift})")
      check(st['m']==[[1,1],[None,None]] and st['d']==1 and st['s']==1 and st['w']=={'i1':1} and st['na']==[1] and st['sh']==[1], f'buang ahli B: rekod C dianjak ke indeks baharu ({st})')
      # data dari versi lama (family ikut kedudukan, tilawah satu unit) digabung dengan betul
      await pg.evaluate("S.family=[{n:'A',g:'m'},{n:'B',g:'f'}]; save(); 0")
      n=await pg.evaluate("""(()=>{ const SEPc=String.fromCharCode(31), k=(...a)=>a.join(SEPc); const R={state:{}, mt:{}};
        R.state[k('o:family','i:0')]=JSON.stringify({n:'A',g:'m'}); R.state[k('o:family','i:1')]=JSON.stringify({n:'B2',g:'f'}); R.state[k('o:family','i:2')]=JSON.stringify({n:'C',g:'m',kid:true});
        R.mt[k('o:family','i:1')]=Date.now()+5000; R.state[k('o:famGone','o:b')]=JSON.stringify({at:Date.now(), to:'B2'});
        R.state[k('o:til','o:p','o:p9')]=JSON.stringify({pos:30, log:[{d:'2026-12-28',a:0,b:30}], kh:[]}); R.mt[k('o:til','o:p','o:p9')]=Date.now()+5000;
        syMerge(R); return {fam:S.family.map(f=>f.n).join(), til:(S.til.p.p9||{}).pos, logs:((S.til.p.p9||{}).log||[]).length}; })()""")
      check(n=={'fam':'A,B2,C','til':30,'logs':1}, f'gabung data versi lama: keluarga & tilawah betul ({n})')
      # padam semua data: tiada tanda padam dihantar
      await pg.evaluate("window.confirm=()=>true; location.hash='#settings'"); await pg.wait_for_selector('#wipeBtn'); await pg.click('#wipeBtn'); await pg.wait_for_timeout(300)
      tomb=await pg.evaluate("(()=>{ const f=syFlat(S); return Object.keys(SY.mt).filter(p=>!(p in f)).length; })()")
      check(tomb==0, f'padam semua data: tiada tanda padam yang boleh memadam data keluarga ({tomb})')
      await pg.evaluate("S.meSet=true; profClose(); 0")
      # eksport data tidak membawa kunci rahsia
      await pg.evaluate("S.doa.m='q8w5HgV1o2mI3c4X9yZt0lR7aKdF6eB1nP2sQ3uJ4vA'; S.cloud={k:'SECRETKEY'}; save(); window.__dl=''; const _b=window.Blob; window.Blob=function(p,o){ window.__dl+=p.join(''); return new _b(p,o); }; location.hash='#settings'; 0")
      await pg.wait_for_selector('#expBtn'); await pg.click('#expBtn'); await pg.wait_for_timeout(200)
      dl=await pg.evaluate("window.__dl"); check(dl and 'q8w5HgV1' not in dl and 'SECRETKEY' not in dl, 'eksport JSON tidak mengandungi kunci Kiriman doa / sync')
      # keluarga: nama disimpan semasa menaip; gabung orang yang ditulis dua kali
      await pg.evaluate("S.family=[{n:'Nor Zulaikha Che Mohamad',g:'f',kid:false,id:'p0'},{n:'Nor Zulaikha',g:'f',kid:false,id:'p1'},{n:'Umar',g:'m',kid:true,id:'p2'}]; profSet(1); S.head=1; S.money=[{amt:3,cur:'SAR',cat:'makan',who:0,at:'x0'},{amt:4,cur:'SAR',cat:'makan',who:2,at:'x2'}]; S.til.p={p0:{pos:20,log:[{d:'2026-12-20',a:0,b:20}],kh:[]}}; save(); location.hash='#settings'; render(); 0")
      await pg.evaluate("document.querySelectorAll('[data-fn]').forEach(e=>e.value=''); 0"); await pg.click('#famSave'); await pg.wait_for_timeout(100)
      check(await pg.evaluate("S.family[0].n")=='Nor Zulaikha Che Mohamad', 'Simpan tidak menimpa nama dengan kotak lama yang tidak disentuh (cth. selepas sync)')
      await pg.evaluate("render(); 0")
      await pg.wait_for_selector('[data-fn="2"]'); await pg.fill('[data-fn="2"]','Umar Aziz'); await pg.wait_for_timeout(800)
      check(await pg.evaluate("S.family[2].n")=='Umar Aziz', 'nama keluarga disimpan semasa menaip (tanpa perlu keluar dari kotak)')
      await pg.fill('[data-fn="2"]','Umar'); await pg.click('#famSave'); await pg.wait_for_timeout(200)
      check(await pg.evaluate("S.family[2].n")=='Umar' and 'Disimpan' in await pg.inner_text('#famSaved'), 'butang Simpan menyimpan & menunjukkan "Disimpan"')
      await pg.click('[data-fopt="0"]'); await pg.wait_for_selector('[data-fmerge="0|1"]'); await pg.click('[data-fmerge="0|1"]'); await pg.wait_for_timeout(300)
      st=await pg.evaluate("({fam:S.family.map(f=>f.n).join(), me:S.family[S.me].n, money:S.money.map(m=>S.family[m.who].n).join(), til:(S.til.p.p1||{}).pos})")
      check(st=={'fam':'Nor Zulaikha,Umar','me':'Nor Zulaikha','money':'Nor Zulaikha,Umar','til':20}, f'gabung "Nor Zulaikha Che Mohamad" ke "Nor Zulaikha": rekod & tilawah dipindah ({st})')
      # buka Sync peranti: ketikan yang sama tidak membuka pemilih fail; ketikan biasa selepas itu masih boleh
      opened=[]; pg.on('filechooser', lambda fc: opened.append(1))
      await pg.evaluate("location.hash='#more'; 0"); await pg.wait_for_selector('[data-go="sync"]'); await pg.click('[data-go="sync"]'); await pg.wait_for_selector('#syRecvBtn'); await pg.wait_for_timeout(1500)
      check(not opened and not await pg.query_selector('#syFile'), 'buka Sync peranti: tiada pemilih fail di skrin (hanya butang Terima)')
      await pg.click('#syRecvBtn'); await pg.wait_for_selector('#modal.on label:has(#syFile)'); check(not opened, 'tekan Terima: sheet dibuka, pemilih fail belum dibuka')
      async with pg.expect_file_chooser(timeout=3000) as fc: await pg.click('label:has(#syFile)')
      check(True, 'tekan "Terima dari peranti lain" selepas itu: pemilih fail dibuka seperti biasa')
      check(not errs, 'tiada ralat JS '+'; '.join(errs[:3]))
      await b.close()
  finally: srv.terminate()
  print('\nSEMUA OK' if not fails else f'\n{len(fails)} GAGAL'); sys.exit(1 if fails else 0)
asyncio.run(main())
