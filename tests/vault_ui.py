"""Paparan Simpanan dokumen: susun ikut orang / jenis, gaya A/B/C, kepala orang + senarai semak umrah, lipat, tunjuk semua pasport,
PDF setiap orang / jenis / dokumen; pilihan paparan tidak disync; dokumen sedia ada tidak berubah."""
import asyncio, sys, os, base64
from playwright.async_api import async_playwright
from _tu import SITES, serve, login
FX=os.path.join(os.path.dirname(__file__),'fixtures_vault')
async def main():
  d,_,now,*_=SITES['sample']; srv,url=serve(d); fails=[]; errs=[]
  def check(c,m):
    print(('ok   ' if c else 'FAIL ')+m)
    if not c: fails.append(m)
  img=base64.b64encode(open(f'{FX}/passport.jpg','rb').read()).decode()
  try:
    async with async_playwright() as p:
      b=await p.chromium.launch(); pg=await (await b.new_context(viewport={'width':390,'height':844}, accept_downloads=True)).new_page(); pg.on('pageerror',lambda e: errs.append(str(e)))
      for pat in ['**/api.open-meteo.com/**','**/script.google.com/**','**/ocr/**']: await pg.route(pat, lambda r: r.abort())
      await pg.add_init_script("navigator.canShare=()=>false;")
      await pg.goto(f'{url}?now={now.replace("+","%2B")}#vault'); await login(pg); await pg.evaluate("document.dispatchEvent(new Event('pointerdown'))")
      await pg.evaluate("S.family[0].n='Aziz'; S.family[1].n='Siti'; S.family[2].n='Umar'; S.family[2].kid=true; save(); render()")
      await pg.wait_for_selector('#vtPinNew'); await pg.wait_for_timeout(500); await pg.fill('#vtPinNew','123456'); await pg.fill('#vtPinNew2','123456'); await pg.click('#vtCreate'); await pg.wait_for_selector('.vtbar')
      # dokumen dimasukkan tidak ikut susunan (macam pengguna sebenar)
      await pg.evaluate("""async(b64)=>{ const bytes=Uint8Array.from(atob(b64),c=>c.charCodeAt(0)); const mk=async(id,who,type,data,exp,at)=>{ const pid=await vtPutBlob(bytes); VT.idx.docs.push({id,who,type,label:'',exp:exp||'',note:'',at,pages:[{id:pid,mime:'image/jpeg',lbl:''}],data:data||[],face:null}); };
        await mk('d1','2','birth',[{k:'name',v:'UMAR BIN ABDULLAH'},{k:'dob',v:'2013-05-05'}],'',1);
        await mk('d2','0','ic',[{k:'name',v:'AZIZ MOHAMAD BIN ABDULLAH'},{k:'ic',v:'880315-14-5678'}],'',2);
        await mk('d3','1','passport',[{k:'name',v:'SITI AMINAH BINTI YUSOF'},{k:'pp',v:'A98765432'}],'2029-01-10',3);
        await mk('d4','0','passport',[{k:'name',v:'AZIZ MOHAMAD BIN ABDULLAH'},{k:'pp',v:'A12345678'}],'2031-04-01',4);
        await mk('d5','fam','marriage',[{k:'husband',v:'AZIZ'}],'',5);
        await mk('d6','2','passport',[{k:'pp',v:'A55555555'}],'2030-01-01',6);
        await mk('d7','fam','ticket',[{k:'ref',v:'ABC123'}],'',7);
        await vtSaveIdx(); render(); }""", img)
      await pg.wait_for_selector('.vtctl'); await pg.wait_for_timeout(300)
      order=await pg.evaluate("[...document.querySelectorAll('.vtcard[data-vtdoc]')].map(c=>c.dataset.vtdoc).join(',')")
      check(order=='d4,d2,d3,d6,d1,d7,d5', f'ikut orang: Ayah(pasport, IC) → Ibu → Anak(pasport, surat beranak) → Bersama(tiket, nikah) ({order})')
      heads=await pg.evaluate("[...document.querySelectorAll('.vtph .vtphn b')].map(b=>b.textContent).join(',')"); check(heads=='Aziz Saya,Siti Isteri,Umar Anak,Bersama (keluarga)', f'kepala setiap orang + hubungan ({heads})')
      full=await pg.inner_text('.vtperson >> nth=0'); check('Aziz Mohamad bin Abdullah' in full, 'kepala tunjuk nama penuh dari dokumen')
      need=await pg.evaluate("[...document.querySelectorAll('.vtperson')][0].querySelector('.vtneed').innerText"); check('2/5' in need, f'senarai semak umrah Ayah: pasport + tiket (bersama) = 2/5 ({need[:40]})')
      kid=await pg.evaluate("[...document.querySelectorAll('.vtperson')][2].querySelector('.vtneed').innerText"); check('Surat beranak' in kid and 'jika berkaitan' in kid, 'senarai semak anak: surat beranak & pengangkatan (jika berkaitan)')
      # ikut jenis
      await pg.click('[data-vtsort="type"]'); await pg.wait_for_timeout(200)
      order=await pg.evaluate("[...document.querySelectorAll('.vtcard[data-vtdoc]')].map(c=>c.dataset.vtdoc).join(',')")
      check(order=='d4,d3,d6,d2,d7,d1,d5', f'ikut jenis: semua pasport (Ayah, Ibu, Anak) → IC → tiket → surat beranak → nikah ({order})')
      # gaya
      for st,cls in [('list','vtr'),('grid','vtthumb'),('wallet','vtw')]:
        await pg.click(f'[data-vtstyle="{st}"]'); await pg.wait_for_timeout(150); n=await pg.evaluate(f"document.querySelectorAll('.vtcard.{cls}, .vtcard .{cls}').length"); check(n==7, f'gaya {st}: 7 dokumen ({n})')
      check(await pg.evaluate("S.vtUi.sort==='type' && S.vtUi.style==='wallet'"), 'pilihan paparan diingat')
      flat=await pg.evaluate("Object.keys(syFlat(S)).some(k=>k.includes('vtUi'))"); check(not flat, 'pilihan paparan tidak disync ke peranti lain')
      # lipat
      await pg.click('[data-vtsort="who"]'); await pg.click('[data-vtfold="0"]'); await pg.wait_for_timeout(150)
      check(await pg.evaluate("document.querySelector('.vtperson .vtbody').hidden && document.querySelectorAll('.vtcard[data-vtdoc]:not([hidden])').length"), 'lipat Ayah')
      vis=await pg.evaluate("[...document.querySelectorAll('.vtcard[data-vtdoc]')].filter(c=>c.offsetParent).length"); check(vis==5, f'dokumen Ayah disembunyi ({vis} kelihatan)')
      await pg.click('[data-vtfold="0"]')
      # buka dokumen: halaman 1 → 2 → Butiran
      await pg.evaluate("(async()=>{ const d=VT.idx.docs.find(x=>x.id==='d2'); d.pages.push({id:await vtPutBlob(await vtGetBlob(d.pages[0].id)), mime:'image/jpeg', lbl:'Belakang'}); d.pages[0].lbl='Depan'; await vtSaveIdx(); render(); })()"); await pg.wait_for_timeout(300)
      await pg.click('.vtcard[data-vtdoc="d2"]'); await pg.wait_for_selector('#vtView.on #vtvI')
      s1=await pg.inner_text('#vtView .vtvt span'); dots=await pg.evaluate("document.querySelectorAll('.vtdots i').length")
      await pg.click('#vtvNext'); await pg.wait_for_timeout(150); s2=await pg.inner_text('#vtView .vtvt span')
      await pg.click('#vtvNext'); await pg.wait_for_selector('.vtdet'); s3=await pg.inner_text('#vtView .vtvt span'); det=await pg.inner_text('.vtdet')
      check('Depan' in s1 and 'Belakang' in s2 and 'Butiran' in s3 and dots==3, f'buka dokumen: Depan → Belakang → Butiran ({s1} | {s2} | {s3}, {dots} titik)')
      check('880315-14-5678' in det and 'AZIZ' in det.upper(), 'halaman Butiran tunjuk nama & no. IC')
      check(await pg.evaluate("document.querySelector('#vtvNext').disabled"), 'Butiran ialah halaman terakhir')
      await pg.click('#vtvPrev'); await pg.wait_for_timeout(150); check('Belakang' in await pg.inner_text('#vtView .vtvt span'), 'leret balik ke halaman 2')
      await pg.click('#vtvClose')
      # tunjuk semua pasport
      await pg.click('.vtshowpp'); await pg.wait_for_selector('#vtView.on')
      seq=[]
      for k in range(3):
        seq.append(await pg.inner_text('#vtView .vtvt b'))
        if k<2: await pg.click('#vtvNext'); await pg.wait_for_timeout(150)
      check(seq==['Pasport · Aziz','Pasport · Siti','Pasport · Umar'], f'tunjuk semua pasport ikut turutan, tanpa halaman Butiran di tengah ({seq})')
      check(await pg.evaluate("document.querySelector('#vtvNext').disabled"), 'pasport terakhir: butang seterusnya tutup')
      async with pg.expect_download() as dl: await pg.click('#vtvPdf')
      pdf=open(await (await dl.value).path(),'rb').read(); check(pdf.startswith(b'%PDF') and pdf.count(b'/Type /Page ')+pdf.count(b'/Type /Page\n')>=1, 'PDF satu dokumen dari mod tunjuk')
      await pg.click('#vtvClose')
      # PDF setiap orang / jenis
      async with pg.expect_download() as dl: await pg.click('[data-vtpdfwho="2"]')
      f=await dl.value; pdf=open(await f.path(),'rb').read(); check('Umar' in f.suggested_filename and pdf.count(b'/DCTDecode')==2, f'PDF semua dokumen Umar ({f.suggested_filename})')
      await pg.click('[data-vtsort="type"]')
      async with pg.expect_download() as dl: await pg.click('[data-vtpdftype="passport"]')
      pdf=open(await (await dl.value).path(),'rb').read(); check(pdf.count(b'/DCTDecode')==3, 'PDF semua pasport')
      check(await pg.evaluate("VT.idx.docs.length")==7, 'dokumen sedia ada tidak berubah')
      # dokumen peribadi tersasar ke Bersama (nama ahli ditukar / digabung) → dikembalikan ikut nama pada dokumen
      r=await pg.evaluate("""async()=>{ S.family=[{n:'Aziz',g:'m'},{n:'Nor Zulaikha Che Mohamad',g:'f'},{n:'Umar',g:'m',kid:true}]; save();
        const bytes=new Uint8Array([1,2,3]); const pid=await vtPutBlob(bytes);
        VT.idx.docs.push({id:'z1',who:'fam',type:'passport',data:[{k:'name',v:'NOR ZULAIKHA BINTI CHE MOHAMAD'}],pages:[{id:pid,mime:'image/jpeg'}],at:9});
        VT.idx.docs.push({id:'z2',who:'fam',type:'ic',data:[{k:'name',v:'NOR ZULAIKHA BINTI CHE MOHAMAD'}],pages:[{id:pid,mime:'image/jpeg'}],at:10});
        const n=vtRepairOwners(); return {n, w:VT.idx.docs.filter(d=>d.id[0]==='z').map(d=>d.who).join(), m:VT.idx.docs.find(d=>d.id==='d5').who,
          byShort:vtWhoByName('Nor Zulaikha'), byFull:vtWhoByName('NOR ZULAIKHA CHE MOHAMAD'), none:vtWhoByName('Siti Aminah') }; }""")
      check(r['w']=='1,1' and r['m']=='fam', f'pasport & IC isteri di Bersama dikembalikan kepada "Nor Zulaikha Che Mohamad"; sijil nikah kekal Bersama ({r})')
      check(r['byShort']==1 and r['byFull']==1 and r['none']==-1, f'padanan nama pendek/penuh untuk dokumen dari telefon lain ({r})')
      check(not errs, 'tiada ralat JS '+'; '.join(errs[:3]))
      await b.close()
  finally: srv.terminate()
  print('\nSEMUA OK' if not fails else f'\n{len(fails)} GAGAL'); sys.exit(1 if fails else 0)
asyncio.run(main())
