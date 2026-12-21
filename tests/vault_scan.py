"""Imbas dokumen: banyak gambar → jenis, pemilik, butiran penuh, potong tepi, gambar wajah, IC depan+belakang digabung,
profil keluarga diisi jika kosong, tanya jika bercanggah; isi auto dalam borang sunting."""
import asyncio, sys, os
from playwright.async_api import async_playwright
from _tu import SITES, serve, login
FX=os.path.join(os.path.dirname(__file__),'fixtures_vault')
async def main():
  d,_,now,*_=SITES['sample']; srv,url=serve(d); fails=[]; errs=[]
  def check(c,m):
    print(('ok   ' if c else 'FAIL ')+m)
    if not c: fails.append(m)
  try:
    async with async_playwright() as p:
      b=await p.chromium.launch(); ctx=await b.new_context(viewport={'width':390,'height':844}); pg=await ctx.new_page(); pg.on('pageerror',lambda e: errs.append(str(e)))
      await pg.route('**/api.open-meteo.com/**', lambda r: r.abort()); await pg.route('**/script.google.com/**', lambda r: r.abort())
      await pg.goto(f'{url}?now={now.replace("+","%2B")}#vault'); await login(pg); await pg.evaluate("document.dispatchEvent(new Event('pointerdown'))")
      check(await pg.evaluate("S.family.every(f=>!f.n)"), 'mula: profil keluarga kosong')
      await pg.wait_for_selector('#vtPinNew'); await pg.wait_for_timeout(500); await pg.fill('#vtPinNew','123456'); await pg.fill('#vtPinNew2','123456'); await pg.click('#vtCreate'); await pg.wait_for_selector('.vtbar')
      files=[f'{FX}/{n}' for n in ['mykad_aziz.jpg','mykad_aziz_back.jpg','mykad_siti.jpg','passport_mrz.jpg','birth_umar.jpg']]
      await pg.set_input_files('input[data-scfiles=""][multiple]', files)
      await pg.wait_for_selector('#scSave', timeout=300000)
      G=await pg.evaluate("SCAN.groups.map(g=>({type:g.type, who:g.who, n:g.pages.length, face:!!g.face, crop:g.cropped, F:Object.fromEntries(g.fields.map(f=>[f.k,f.v])), exp:g.exp}))")
      for g in G: print('  ', g['type'], g['who'], g['n'], 'face' if g['face'] else '', 'crop' if g['crop'] else '', g['F'], g['exp'])
      check([g['type'] for g in G]==['ic','ic','passport','birth'], f"4 dokumen dikenal: IC, IC, pasport, surat beranak ({[g['type'] for g in G]})")
      ic=G[0]['F']
      check(G[0]['n']==2, 'IC depan & belakang digabung jadi satu dokumen')
      check(ic.get('name')=='AZIZ MOHAMAD BIN ABDULLAH' and ic.get('ic')=='880315-14-5678', 'IC: nama & no. IC')
      check('Kemaman' in (ic.get('addr') or '') and 'Terengganu' in (ic.get('addr') or ''), f"IC: alamat ({ic.get('addr')})")
      check(ic.get('dob')=='1988-03-15' and ic.get('pob')=='W.P. Kuala Lumpur' and ic.get('sex')=='Lelaki', 'IC: tarikh lahir, negeri lahir (kod 14 = KL), jantina dari no. IC')
      check(G[0]['face'] and G[0]['crop'], 'IC: tepi kad dipotong auto & gambar wajah diambil')
      check(G[1]['F'].get('name')=='SITI AMINAH BINTI YUSOF' and G[1]['F'].get('sex')=='Perempuan', 'IC isteri dibaca')
      pp=G[2]['F']; check(pp.get('pp')=='A12345678' and G[2]['exp']=='2027-04-01' and G[2]['face'], 'pasport: no., tarikh luput, gambar wajah')
      bc=G[3]['F']; check(bc.get('name')=='UMAR BIN ABDULLAH' and bc.get('dob')=='2013-05-05' and bc.get('ic')=='130505-14-0123' and bc.get('no')=='AB12345', f'surat beranak: nama, tarikh lahir, IC anak, no. daftar')
      check('ABDULLAH' in (bc.get('father') or '') and 'AMINAH' in (bc.get('mother') or ''), 'surat beranak: nama bapa & ibu')
      check([g['who'] for g in G]==['0','1','0','2'], f"pemilik auto: Aziz, isteri, Aziz (padan IC), Umar ({[g['who'] for g in G]})")
      await pg.click('#scSave'); await pg.wait_for_function("VT.idx.docs.length==4")
      fam=await pg.evaluate("S.family.map(f=>[f.n,f.g,!!f.kid])"); print('   family', fam)
      check(fam[0][0]=='Aziz' and fam[1][0]=='Siti Aminah' and fam[1][1]=='f' and fam[2][0]=='Umar' and fam[2][2], 'profil keluarga kosong diisi dari dokumen')
      await pg.wait_for_timeout(400); txt=await pg.inner_text('#view'); check('880315-14-5678' in txt, 'no. IC dipapar pada kad dokumen')
      # butiran dalam helaian teks
      icid=await pg.evaluate("VT.idx.docs.find(d=>d.type==='ic' && d.who==='0').id"); await pg.click(f'.vtcard[data-vtdoc="{icid}"]'); await pg.wait_for_selector('#vtvText'); await pg.click('#vtvText'); await pg.wait_for_selector('.scfacebig')
      check('TAMAN SERI KEMAMAN'.lower() in (await pg.inner_text('#modal')).lower(), 'helaian butiran tunjuk alamat & gambar wajah'); await pg.evaluate("closeSheet()")
      # bercanggah
      await pg.evaluate("S.family[1].n='Ani'; save(); render()"); await pg.wait_for_timeout(300)
      await pg.set_input_files('input[data-scfiles=""][capture]', f'{FX}/mykad_siti.jpg'); await pg.wait_for_selector('#scSave', timeout=120000)
      who=await pg.evaluate("SCAN.groups[0].who"); check(who=='1', f'IC isteri dipadan melalui no. IC dokumen sedia ada ({who})')
      await pg.click('#scSave'); await pg.wait_for_selector('[data-scpick]')
      check('Ani' in await pg.inner_text('#modal') and 'Siti Aminah' in await pg.inner_text('#modal'), 'data bercanggah: tanya nama mana nak guna')
      await pg.click('[data-scpick="0|doc"]'); await pg.click('#scConfGo'); await pg.wait_for_timeout(300)
      check(await pg.evaluate("S.family[1].n")=='Siti Aminah', 'pilih dari dokumen → profil dikemas kini')
      # borang sunting: isi auto
      await pg.click('[data-vtadd="2"] >> nth=0'); await pg.click('[data-vtmanual]'); await pg.click('[data-vttype="birth"]')
      await pg.set_input_files('[data-vtfile="img"]', f'{FX}/birth_umar.jpg'); await pg.wait_for_function("VT.add.pages.length==1")
      await pg.click('#scAutoFill'); await pg.wait_for_function("VT.add.data && VT.add.data.some(f=>f.k==='no' && f.v==='AB12345')", timeout=120000)
      check(True, 'borang: butang "Isi auto dari gambar" isi butiran')
      await pg.click('#vtSave'); await pg.wait_for_function("VT.idx.docs.length==6")
      check(await pg.evaluate("VT.idx.docs[5].data.some(f=>f.k==='father')"), 'butiran disimpan bersama dokumen')
      # sync/eksport bawa gambar wajah
      n=await pg.evaluate("(async()=>{ const p=await syVaultPack(); return Object.keys(p.blobs).length; })()"); check(n>=9, f'fail sync bawa halaman + gambar wajah ({n} fail)')
      raw=await pg.evaluate("""(async()=>{ const db=await vtDb(); const all=await new Promise(r=>{const q=db.transaction('kv').objectStore('kv').getAll(); q.onsuccess=()=>r(q.result)}); return all.some(v=>v&&v.ct&&new TextDecoder().decode(v.ct).includes('KEMAMAN')) || JSON.stringify(localStorage).includes('880315'); })()""")
      check(not raw, 'butiran (alamat, no. IC) tersulit — tiada dalam bentuk biasa')
      check(not errs, 'tiada ralat JS '+'; '.join(errs[:3]))
      await b.close()
  finally: srv.terminate()
  print('\nSEMUA OK' if not fails else f'\n{len(fails)} GAGAL'); sys.exit(1 if fails else 0)
asyncio.run(main())
