"""Shared helpers for Jejak Umrah Playwright tests: local server per site, app ready."""
import os, subprocess, sys, time, socket
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SHOTS = '/tmp/jejak-shots'; os.makedirs(SHOTS, exist_ok=True)
# site key -> (docs dir, group code, a 'now' inside the trip, pre-trip now, post-trip now)
SITES = {
  'sample': (os.path.join(R, 'docs'), '', '2026-12-29T07:12:00+03:00', '2026-12-20T09:00:00+08:00', '2027-01-09T10:00:00+08:00'),
}
VIEWPORTS = [(375, 667), (390, 844), (768, 1024)]

def free_port():
  s = socket.socket(); s.bind(('127.0.0.1', 0)); p = s.getsockname()[1]; s.close(); return p

def serve(d):
  if not os.path.exists(os.path.join(d, 'index.html')): sys.exit(f'missing build in {d} — run: node tests/build_fixtures.js')
  port = free_port()
  srv = subprocess.Popen([sys.executable, '-m', 'http.server', str(port), '-b', '127.0.0.1', '-d', d], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
  for _ in range(50):
    try: socket.create_connection(('127.0.0.1', port), .2).close(); break
    except OSError: time.sleep(.1)
  return srv, f'http://127.0.0.1:{port}/'

async def login(pg, code=None, expect_ok=True, profile=True):
  """Direct version: no group code — just wait until the app has rendered."""
  await pg.wait_for_function("!document.body.classList.contains('locked') && !!document.querySelector('#view').innerHTML", timeout=15000)
  if profile:   # ujian lain: anggap profil telefon sudah dipilih (pemilik = ahli pertama)
    await pg.evaluate("if(!S.meSet){ S.meSet=true; save(); } if(typeof profClose==='function') profClose()")

def bad_output(html):
  return [w for w in ('undefined', 'NaN', '[object Object]', 'Invalid Date') if w in html]
