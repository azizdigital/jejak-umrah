"""Ujian Tilawah: data mushaf, butang tambah, sambutan juz/khatam, rekod 3 unit, pemasa, sasaran & pelan pulih,
kod kongsi (WhatsApp + QR) antara 2 telefon, mod anak & lencana, sandaran JSON. Guna: python3 tests/tilawah.py"""
import asyncio, os, subprocess, sys, time, json
from playwright.async_api import async_playwright
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(R,'tests')); from _tu import SITES, login
DOCS, CODE = SITES['sample'][0], SITES['sample'][1]
ok=[]; bad=[]
def check(name, cond, info=''):
  (ok if cond else bad).append(name + ('' if cond else f'  → {info}'))
async def newpage(b, now, errs, tag):
  ctx=await b.new_context(viewport={'width':390,'height':844},timezone_id='Asia/Riyadh',accept_downloads=True)
  pg=await ctx.new_page(); await pg.route('**/api.open-meteo.com/**', lambda r: r.abort())
  pg.on('pageerror',lambda e: errs.append(f'[{tag}] pageerror: {e}'))
  pg.on('console',lambda m: m.type=='error' and 'ERR_FAILED' not in m.text and errs.append(f'[{tag}] console: {m.text}'))
  await pg.goto(f'http://localhost:8124/?now={now}#tilawah'); await login(pg, CODE); await pg.wait_for_timeout(300)
  await pg.evaluate("go('tilawah')"); await pg.wait_for_timeout(300)
  return ctx, pg
async def main():
  srv=subprocess.Popen([sys.executable,'-m','http.server','8124','-d',DOCS],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL); time.sleep(1)
  errs=[]
  try:
    async with async_playwright() as p:
      b=await p.chromium.launch()
      ctx,pg=await newpage(b,'2026-12-29T07:12:00+03:00',errs,'A')
      ev=pg.evaluate
      # 1. data mushaf
      d=await ev("[qPage(qGid(3,116)), qPage(QN), QJUZ.length, qPage(QJUZ[29]), qEndOfPage(21), qEndOfJuz(1), QSURAH[17][3], qSA(qGid(18,10)).a, QQ.length, qPages(QN), qPages(0)]")
      check('data: 3:116 di ms 65', d[0]==65, d); check('data: ayat akhir di ms 604', d[1]==604, d); check('data: juz 30 mula ms 582', d[3]==582, d)
      check('data: juz 1 tamat hujung ms 21', d[4]==d[5], d); check('data: nama surah 18 BM', d[6]=='Al-Kahf', d); check('data: 120 suku juz', d[8]==120, d)
      check('data: 604 ms penuh', d[9]==604 and d[10]==0, d)
      # 2. butang tambah (muka surat)
      await pg.click('[data-tilq="1"]'); await pg.click('[data-tilq="5"]')
      v=await ev("(()=>{const P=tp(famId(tilWho()));return [P.pos, readOn(P,todayISO()), P.log.length]})()")
      check('+1 lalu +5 → hujung ms 6', v[0]==await ev("qEndOfPage(6)") and abs(v[1]-6)<1e-6 and v[2]==2, v)
      check('bar Undo muncul', await pg.is_visible('#tilUndo.on'))
      await pg.click('[data-tilundo]'); v2=await ev("tp(famId(tilWho())).pos")
      check('Undo pulihkan kedudukan', v2==await ev("qEndOfPage(1)"), v2)
      # 3. sambutan juz bila juz 1 habis
      for _ in range(2): await pg.click('[data-tilq="10"]')
      await pg.wait_for_timeout(500); check('sambutan Juz 1 selesai', await pg.is_visible('.til-cel'), await pg.inner_text('#view'))
      t=await pg.inner_text('.til-cel'); check('teks sambutan', 'Juz 1' in t, t)
      await pg.click('[data-tilcelx]')
      # 4. unit juz: +¼ ke sempadan suku juz
      await pg.click('[data-tilunit="jz"]'); before=await ev("tp(famId(tilWho())).pos"); await pg.click('[data-tilq="1"]')
      v=await ev("(()=>{const P=tp(famId(tilWho()));return [P.pos, QQ.includes(P.pos)]})()"); check('+¼ juz berhenti di sempadan suku', v[1] and v[0]>before, v)
      big=await pg.inner_text('.til-sm b'); check('unit juz papar "Juz 2"', 'Juz 2' in big, big)
      # 5. unit surah & ayat: +5 ayat
      await pg.click('[data-tilunit="sr"]'); p0=await ev("tp(famId(tilWho())).pos"); await pg.click('[data-tilq="5"]')
      check('+5 ayat', await ev("tp(famId(tilWho())).pos")==p0+5)
      # 6. rekod surah & ayat (Al-Kahf 1–10)
      await ev("go('tilawah/rekod')"); await pg.wait_for_timeout(200)
      await pg.select_option('[data-rk="s"]','18'); await pg.wait_for_timeout(150)
      await pg.fill('[data-rk="a1"]','1'); await pg.fill('[data-rk="a2"]','10'); await pg.click('[data-rkpl="hotel"]'); await pg.fill('[data-rk="note"]','Ujian nota tadabbur'); await pg.click('[data-rkfav]')
      pk=await ev("tp(famId(tilWho())).pos"); note=await pg.inner_text('#rkNote'); check('nota luar urutan', 'luar urutan' in note, note)
      await pg.click('[data-rksave]'); await pg.wait_for_timeout(500)
      e=await ev("tp(famId(tilWho())).log.slice(-1)[0]"); g=await ev("[qGid(18,1)-1,qGid(18,10)]")
      check('rekod Al-Kahf 1–10', e['a']==g[0] and e['b']==g[1] and e['pl']=='hotel' and e['fav'] and e['note'] and e.get('x')==1, e)
      check('Al-Kahf tidak lompat kedudukan khatam & tiada sambutan', await ev("tp(famId(tilWho())).pos")==pk and not await pg.is_visible('.til-cel'))
      await pg.click('[data-tiltab="2"]'); txt=await pg.inner_text('#view'); check('Catatan papar nota', 'Ujian nota tadabbur' in txt, txt[:300])
      # 7. rekod muka surat dengan stepper
      await ev("go('tilawah/rekod')"); await pg.wait_for_timeout(200); await pg.click('[data-rkunit="pg"]')
      to0=int(await pg.inner_text('.til-step b')); await pg.click('[data-rkstep="1"]'); await pg.click('[data-rkstep="1"]')
      check('stepper +2', int(await pg.inner_text('.til-step b'))==to0+2)
      await pg.click('[data-rksave]'); await pg.wait_for_timeout(300)
      check('kedudukan = hujung ms dipilih', await ev("tp(famId(tilWho())).pos")==await ev(f"qEndOfPage({to0+2})"))
      # 8. pemasa → rekod dengan minit
      await ev("TS().timer={s:Date.now()-5*60000};save();render()"); await pg.click('[data-tiltab="0"]'); await pg.click('[data-tiltimer]'); await pg.wait_for_timeout(300)
      m=await pg.input_value('[data-rk="m"]'); check('pemasa isi 5 minit', m=='5', m)
      await ev("go('tilawah')"); await pg.wait_for_timeout(150)
      # 9. sasaran & pelan pulih
      await ev("go('tilawah/sasaran')"); await pg.wait_for_timeout(150); await pg.click('[data-tiltg="khatam"]')
      v=await ev("(()=>{const P=tp(famId(tilWho()));return [P.tg, tilBase(P)]})()"); check('sasaran khatam ≈ 60 ms/hari', v[0]=='khatam' and 55<v[1]<65, v)
      a=await ev("(()=>{const P=tp(famId(tilWho()));P.rec='spread';const x=tilPlan(P).target;P.rec='next';const y=tilPlan(P).target;P.rec='after';const z=tilPlan(P).target;P.rec='spread';return [x,y,z]})()")
      check('pelan pulih: esok-sahaja > agih-rata > lepas-balik', a[1]>a[0]>a[2], a)
      check('graf 12 hari', await pg.locator('.til-bars .bw').count()==12)
      # 10. kongsi: telefon B (isteri) hantar kod, telefon A baca
      ctxB,pgB=await newpage(b,'2026-12-29T13:40:00+03:00',errs,'B')
      await pgB.evaluate("S.family[0].n='Aziz';S.family[1].n='Siti';S.me=1;TS().who=null;save();render()")
      for _ in range(3): await pgB.click('[data-tilq="10"]')
      code=await pgB.evaluate("tilCode(1)"); check('kod bermula JUT1.', code.startswith('JUT1.') and len(code)<900, len(code))
      await pgB.evaluate("go('tilawah/kongsi/'+famId(1))"); await pgB.wait_for_timeout(200)
      qr=await pgB.evaluate("""(async()=>{ const svg=document.querySelector('.til-qr'); const s=new XMLSerializer().serializeToString(svg);
        const img=new Image(); img.src='data:image/svg+xml;base64,'+btoa(s); await img.decode(); const c=document.createElement('canvas'); c.width=c.height=400;
        const g=c.getContext('2d'); g.fillStyle='#fff'; g.fillRect(0,0,400,400); g.drawImage(img,0,0,400,400); const r=jsQR(g.getImageData(0,0,400,400).data,400,400); return r&&r.data; })()""")
      qa=await pgB.evaluate("(q)=>{const o=tilParse(q); return o && [o.n,o.pos,o.h.length]}", qr or ''); qb=await pgB.evaluate("(q)=>{const o=tilParse(q); return [o.n,o.pos,o.h.length]}", code)
      check('QR boleh diimbas (jsQR) & isinya sama dengan kod WhatsApp', qa==qb, [qa,qb])
      wa=await pgB.get_attribute('a[href^="https://wa.me/"]','href'); check('pautan WhatsApp ada kod', 'JUT1.' in (wa or ''), wa)
      await ev("S.family[0].n='Aziz';S.family[1].n='Siti';save();go('tilawah/imbas')"); await pg.wait_for_timeout(200)
      await pg.fill('#tilPaste', 'Assalamualaikum\n📖 Progres Tilawah — Siti\n'+code); await pg.click('[data-tilread]'); await pg.wait_for_timeout(150)
      check('teka nama → Siti', 'on' in (await pg.get_attribute('[data-tilto="1"]','class') or ''))
      await pg.click('[data-tilsave]'); await pg.wait_for_timeout(300)
      txt=await pg.inner_text('#view'); check('Keluarga papar progres Siti dari telefon lain', 'Siti' in txt and 'dikemas kini' in txt, txt[:400])
      f=await ev("tilFigs(1)"); check('angka Siti betul (30 ms hari ini)', f['src']=='remote' and round(f['today'])==30, f.get('today'))
      # 11. mod anak & lencana dalam Pasport Ziarah
      await ev("go('tilawah/anak/'+famId(2))"); await pg.wait_for_timeout(200)
      for s in ['112','113','114']:
        for _ in range(3): await pg.click(f'[data-tilks$="|{s}"]')
      lv=await ev("tp(famId(2)).kids"); check('3 bintang untuk 3 Qul', all(lv.get(s)==3 for s in ['112','113','114']), lv)
      await ev("go('kids/pasport')"); await pg.wait_for_timeout(200)
      on=await pg.locator('.badge.on', has_text='3 Qul').count(); check('lencana 3 Qul dalam Pasport', on==1, on)
      # 12. khatam
      await ev("(()=>{const P=tp(famId(tilWho()));P.pos=QN-3;P.unit='sr';save();go('tilawah')})()"); await pg.wait_for_timeout(200)
      await pg.click('[data-tilq="5"]'); await pg.wait_for_timeout(500)
      kh=await ev("tp(famId(tilWho())).kh.length"); check('khatam direkod + sambutan', kh==1 and await pg.is_visible('.til-cel'), kh)
      await pg.click('[data-tilcard="kh"]'); await pg.wait_for_timeout(300)
      check('kad khatam', await pg.is_visible('.til-kad'))
      async with pg.expect_download() as dl: await pg.click('[data-tilshare]')
      d=await dl.value; path=await d.path(); check('gambar kad dijana (PNG)', os.path.getsize(path)>20000, os.path.getsize(path))
      # 13. sandaran JSON memuatkan Tilawah
      async with pg.expect_download() as dl: await ev("go('settings')"); await pg.wait_for_timeout(200); await pg.click('#expBtn')
      j=json.load(open(await (await dl.value).path())); check('eksport JSON ada data Tilawah', 'til' in j['data'] and j['data']['til']['p'], list(j['data'].get('til',{}).keys()))
      # 14. Hari Ini ada kad Tilawah; selepas trip guna kalendar bulan
      await ev("go('home')"); await pg.wait_for_timeout(200); check('kad Tilawah di Hari Ini', await pg.locator('.til-home').count()>=1)
      ctxC,pgC=await newpage(b,'2027-01-20T09:00:00+08:00',errs,'C'); await pgC.evaluate("go('tilawah/keluarga')"); await pgC.wait_for_timeout(200)
      check('selepas trip: kalendar Januari', 'Jan 2027' in await pgC.inner_text('#view'))
      await pgC.evaluate("go('tilawah')"); await pgC.wait_for_timeout(200)
      check('selepas trip: sasaran rumah 4 ms', '4 MS/HARI' in await pgC.inner_text('.pill'), await pgC.inner_text('.pill'))
      for c in (ctx,ctxB,ctxC): await c.close()
      await b.close()
  finally: srv.terminate()
  print('\n'.join('✓ '+x for x in ok)); print('\n'.join('✗ '+x for x in bad)); print('\n'.join(errs))
  print(f'{len(ok)} lulus, {len(bad)} gagal, {len(errs)} ralat konsol'); sys.exit(1 if bad or errs else 0)
asyncio.run(main())
