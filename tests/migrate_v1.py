"""Upgrade path for phones that already run Jejak Umrah v1.x (public schedule, no code): same URL, the old app sees the
new build, reloads into the group-code app, and after the code every personal thing is still there (family names,
checklist ticks, passport stamps, journal, Tilawah). Old build dir: env JU_OLD_DOCS (default ../jejak-umrah/docs)."""
import asyncio, os, sys, threading, functools, http.server, socketserver
from playwright.async_api import async_playwright
from _tu import SITES
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OLD = os.environ.get('JU_OLD_DOCS', os.path.join(R, '..', 'jejak-umrah', 'docs')); NEW = SITES['sample'][0]; CODE = SITES['sample'][1]
ROOT = {'d': OLD}
class H(http.server.SimpleHTTPRequestHandler):
  def translate_path(self, p):
    p = p.split('?', 1)[0].split('#', 1)[0]; return os.path.join(ROOT['d'], p.lstrip('/')) if p != '/' else os.path.join(ROOT['d'], 'index.html')
  def end_headers(self): self.send_header('Cache-Control', 'no-cache'); super().end_headers()
  def log_message(self, *a): pass
async def main():
  if not os.path.exists(os.path.join(OLD, 'index.html')): sys.exit('old build not found: ' + OLD)
  srv = socketserver.ThreadingTCPServer(('127.0.0.1', 0), H); port = srv.server_address[1]; threading.Thread(target=srv.serve_forever, daemon=True).start()
  U = f'http://127.0.0.1:{port}/'; fails = []
  def check(c, msg):
    print(('ok   ' if c else 'FAIL ') + msg)
    if not c: fails.append(msg)
  async with async_playwright() as p:
    b = await p.chromium.launch(); ctx = await b.new_context(viewport={'width': 390, 'height': 844}, timezone_id='Asia/Riyadh')
    pg = await ctx.new_page(); await pg.route('**/api.open-meteo.com/**', lambda r: r.abort()); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    await pg.goto(U + '?now=2026-12-29T15:00:00%2B03:00#home'); await pg.wait_for_timeout(2500)
    ver_old = await pg.evaluate("APP_VER")
    await pg.evaluate("""(()=>{ S.family[0].n='Aziz'; S.family[1].n='Siti'; S.family[2].n='Umar'; S.stamp={haram:'2026-12-28T10:00:00Z', kaabah:'2026-12-28T10:05:00Z'};
      S.check={p1:true, k3:true}; S.money=[{a:25,c:'SAR',n:'Kurma',t:Date.now()}]; save();
      const P=tp(famId(1)); tilAdd(P,0,qEndOfPage(30),{pr:'subuh',pl:'haram',m:40,note:'Nota tadabbur lama'}); TS().p[famId(2)]=Object.assign(tp(famId(2)),{kids:{114:3,113:2}}); save(); })()""")
    before = await pg.evaluate("JSON.parse(localStorage.getItem('jejakUmrah.v1'))")
    check(ver_old.startswith('1.'), f'old app is v{ver_old}')
    await pg.wait_for_function("navigator.serviceWorker && navigator.serviceWorker.controller", timeout=15000)
    ROOT['d'] = NEW   # ---- publish the new build at the same URL ----
    await pg.reload(); await pg.wait_for_timeout(4000)
    for _ in range(3):
      if await pg.evaluate("typeof APP_VER!=='undefined' && APP_VER.startsWith('2.')"): break
      await pg.reload(); await pg.wait_for_timeout(3000)
    check(await pg.evaluate("APP_VER.startsWith('2.')"), 'phone moved to the new app by itself (v2)')
    check(await pg.evaluate("document.body.classList.contains('locked') && !!document.querySelector('#gCode')"), 'new app asks for the group code')
    await pg.fill('#gCode', CODE); await pg.click('#gGo'); await pg.wait_for_function("!document.body.classList.contains('locked')", timeout=15000); await pg.wait_for_timeout(800)
    after = await pg.evaluate("JSON.parse(localStorage.getItem('jejakUmrah.v1'))")
    check([f['n'] for f in after['family']] == ['Aziz', 'Siti', 'Umar'], 'family names kept')
    check(after['stamp'] == before['stamp'], 'passport stamps kept')
    check(after['check'] == before['check'], 'checklist ticks kept')
    check(after['money'] == before['money'], 'spending kept')
    check(after['til'] == before['til'], 'Tilawah data kept (log, notes, kids stars)')
    check(not await pg.evaluate("!!document.querySelector('#ngClear')"), 'no "clear old group" prompt for v1 users')
    await pg.evaluate("TS().who=famId(1); save(); go('tilawah')"); await pg.wait_for_timeout(400)
    check('30' in await pg.inner_text('.til-sm') or await pg.evaluate("tp(famId(1)).pos===qEndOfPage(30)"), 'Tilawah screen shows the old reading position')
    check(not errs, f'no page errors {errs[:3]}')
    await b.close()
  srv.shutdown()
  print('LULUS' if not fails else f'GAGAL ({len(fails)})'); sys.exit(1 if fails else 0)
asyncio.run(main())
