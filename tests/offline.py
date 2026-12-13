"""Offline test: unlock, register SW, download every photo, cut the network, reload: the app opens from cache
(no code needed), the group file g/<gid>.json is served from the SW cache, place photos load. Both sites."""
import asyncio, sys
from playwright.async_api import async_playwright
from _tu import SITES, serve, login

async def run(b, key):
  d, code, now, *_ = SITES[key]; srv, url = serve(d)
  try:
    ctx = await b.new_context(viewport={'width': 390, 'height': 844}, timezone_id='Asia/Riyadh'); pg = await ctx.new_page()
    await pg.route('**/api.open-meteo.com/**', lambda r: r.abort())
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    await pg.goto(f'{url}?now={now.replace("+", "%2B")}#home'); await login(pg, code)
    await pg.wait_for_function("navigator.serviceWorker.controller!==null", timeout=15000)
    await pg.evaluate("localStorage.setItem('jejakUmrah.dlOptIn','1'); pwaDownload(true)")
    st = -1
    for _ in range(120):
      st = await pg.evaluate("pwaStatus().then(s=>s?s.need.length:-1)")
      if st == 0: break
      await pg.wait_for_timeout(500)
    caches = await pg.evaluate("caches.keys()")
    await ctx.set_offline(True); await pg.reload(); await pg.wait_for_timeout(1500)
    unlocked = await pg.evaluate("!document.body.classList.contains('locked') && DAYS.length>0")
    enc = await pg.evaluate("groupId(localStorage.getItem('jejakUmrah.code')).then(g=>fetch('g/'+g+'.json')).then(r=>r.ok).catch(()=>false)")
    pid = await pg.evaluate("tripPlaceIds().find(id=>zById(id).f && !zById(id).custom)")
    await pg.evaluate(f"location.hash='#place/{pid}'"); await pg.wait_for_timeout(900)
    w = await pg.evaluate("(()=>{const p=[...document.querySelectorAll('.sw-page')].find(p=>Math.abs(p.getBoundingClientRect().left)<5);const i=p&&p.querySelector('.arch img');return i?i.naturalWidth:0})()")
    ok = st == 0 and unlocked and enc and w > 0 and not errs and all(k.startswith('ju-') for k in caches)
    print(f'{key}: files left {st} · caches {caches} · offline unlocked {unlocked} · group file offline {enc} · photo {pid} width {w} · errors {errs} → {"LULUS" if ok else "GAGAL"}')
    await ctx.close(); return ok
  finally: srv.terminate()

async def main():
  async with async_playwright() as p:
    b = await p.chromium.launch(); res = [await run(b, k) for k in SITES]; await b.close()
  sys.exit(0 if all(res) else 1)
asyncio.run(main())
