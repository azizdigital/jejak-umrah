"""Shared helpers for Travelog Umrah Playwright tests: local server per site, group-code login."""
import os, subprocess, sys, time, socket
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SHOTS = '/tmp/travelog-shots'; os.makedirs(SHOTS, exist_ok=True)
# site key -> (docs dir, group code, a 'now' inside the trip, pre-trip now, post-trip now)
SITES = {
  'sample': (os.path.join(R, 'tests', 'out', 'site', 'docs'), 'MQ2712', '2026-12-29T07:12:00+03:00', '2026-12-20T09:00:00+08:00', '2027-01-09T10:00:00+08:00'),
  'trip9':  (os.path.join(R, 'tests', 'out', 'site', 'docs'), 'test 0903', '2027-03-12T09:30:00+03:00', '2027-03-01T09:00:00+08:00', '2027-03-20T10:00:00+08:00'),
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

async def login(pg, code, expect_ok=True):
  await pg.wait_for_selector('#gCode', timeout=8000)
  await pg.fill('#gCode', code); await pg.click('#gGo')
  if expect_ok: await pg.wait_for_function("!document.body.classList.contains('locked') && !!document.querySelector('#view').innerHTML", timeout=15000)
  else: await pg.wait_for_selector('#gCode.bad', timeout=15000)

def bad_output(html):
  return [w for w in ('undefined', 'NaN', '[object Object]', 'Invalid Date') if w in html]
