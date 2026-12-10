#!/usr/bin/env python3
"""Bina PWA Jejak Umrah ke folder docs/ (untuk GitHub Pages).
   docs/index.html · docs/foto · docs/fonts · docs/icons · sw.js · manifest · assets.json · version.json
Guna:  python3 build_pwa.py           (tambah --single untuk dist/Jejak_Umrah.html satu fail, foto dibenamkan)
"""
import base64, hashlib, io, json, math, os, re, shutil, sys
from PIL import Image, ImageDraw, ImageFilter
R=os.path.dirname(os.path.abspath(__file__)); S=os.path.join(R,'src'); D=os.path.join(R,'docs')
rd=lambda f: open(os.path.join(S,f),encoding='utf-8').read()
JS=['core.js','data_ziarah1.js','data_ziarah2.js','data_ziarah3.js','data_places.js','data_trip.js','data_atlas.js','data_check.js','data_kredit.js',
    'app_wx.js','app_today.js','app_plan.js','app_places.js','app_kids.js','app_more.js','app_settings.js','app_check.js','app_ckmode.js','app_swipe.js','pwa.js']
FONTS=[('Fraunces','normal',500,'fraunces-latin-500-normal.woff2'),('Fraunces','normal',700,'fraunces-latin-700-normal.woff2'),('Fraunces','italic',500,'fraunces-latin-500-italic.woff2'),
       ('Source Sans 3','normal',400,'source-sans-3-latin-400-normal.woff2'),('Source Sans 3','italic',400,'source-sans-3-latin-400-italic.woff2'),('Source Sans 3','normal',600,'source-sans-3-latin-600-normal.woff2'),('Source Sans 3','normal',700,'source-sans-3-latin-700-normal.woff2'),
       ('IBM Plex Mono','normal',500,'ibm-plex-mono-latin-500-normal.woff2'),('IBM Plex Mono','normal',600,'ibm-plex-mono-latin-600-normal.woff2'),
       ('Amiri','normal',400,'amiri-arabic-400-normal.woff2'),('Amiri','normal',700,'amiri-arabic-700-normal.woff2')]
APP_VER=re.search(r"const APP_VER = '([^']+)'",rd('core.js')).group(1)
SINGLE='--single' in sys.argv

def used_fotos():
  src=''.join(rd(f) for f in ['data_ziarah1.js','data_ziarah2.js','data_ziarah3.js','data_places.js','data_atlas.js'])
  # hanya foto tempat dalam jadual + peta atlas
  trip=rd('data_trip.js'); ids=set(re.findall(r"'([a-z0-9-]+)'", ' '.join(re.findall(r"places:\[([^\]]*)\]",trip))))
  want=set()
  for m in re.finditer(r"Z\(\{id:'([^']+)'[^\n]*?f:'([^']*)'",src):
    if m.group(1) in ids and m.group(2): want.add(m.group(2))
  want|=set(re.findall(r'"img":"([^"]+)"',rd('data_atlas.js')))
  return sorted(want)

def font_css(prefix):
  return ''.join("@font-face{font-family:'%s';font-style:%s;font-weight:%d;src:url(%s) format('woff2');font-display:swap}"%(f,s,w,prefix(fn)) for f,s,w,fn in FONTS)

def icon(size, maskable=False):
  W=size*4; im=Image.new('RGBA',(W,W),(0,0,0,0))
  bg=Image.new('RGBA',(W,W)); gd=ImageDraw.Draw(bg)
  for y in range(W):
    t=y/W; gd.line([(0,y),(W,y)],fill=(int(36+(23-36)*t),int(94+(58-94)*t),int(71+(44-71)*t),255))
  mask=Image.new('L',(W,W),0); ImageDraw.Draw(mask).rounded_rectangle([0,0,W-1,W-1],radius=0 if maskable else int(W*.22),fill=255)
  im.paste(bg,(0,0),mask); d=ImageDraw.Draw(im)
  s=.34 if maskable else .40; cx=cy=W/2; R1=W*s; R2=R1*.72
  pts=[]
  for i in range(16):
    a=math.pi/8*i-math.pi/2; r=R1 if i%2==0 else R2; pts.append((cx+r*math.cos(a), cy+r*math.sin(a)))
  sh=Image.new('RGBA',(W,W),(0,0,0,0)); ImageDraw.Draw(sh).polygon([(x+W*.012,y+W*.02) for x,y in pts],fill=(0,0,0,90)); im.alpha_composite(sh.filter(ImageFilter.GaussianBlur(W*.02)))
  d=ImageDraw.Draw(im); d.polygon(pts,fill=(217,180,91,255))
  d.ellipse([cx-R1*.36,cy-R1*.36,cx+R1*.36,cy+R1*.36],fill=(31,77,58,255))
  d.ellipse([cx-R1*.17,cy-R1*.17,cx+R1*.17,cy+R1*.17],fill=(244,236,221,255))
  return im.resize((size,size),Image.LANCZOS)

def jpg(path, mw):
  im=Image.open(path).convert('RGB')
  if im.width>mw: im=im.resize((mw,round(im.height*mw/im.width)),Image.LANCZOS)
  b=io.BytesIO(); im.save(b,'JPEG',quality=72,optimize=True,progressive=True); return b.getvalue()

fotos=used_fotos()
js='\n'.join(rd(f) for f in JS)
if SINGLE:
  emb={'foto':{}}
  for f in fotos:
    p=os.path.join(R,'media/foto',f)
    if os.path.exists(p): emb['foto'][f]='data:image/jpeg;base64,'+base64.b64encode(jpg(p,900 if f.startswith('z-') else 1100)).decode()
  css=rd('style.css').replace('/*__FONTFACE__*/',font_css(lambda fn:'data:font/woff2;base64,'+base64.b64encode(open(os.path.join(R,'media/font',fn),'rb').read()).decode()))
  html=rd('index.html').replace('/*__CSS__*/',css).replace('/*__EMBED__*/','window.NO_PWA=1;window.EMBED='+json.dumps(emb)+';').replace('/*__JS__*/',js)
  os.makedirs(os.path.join(R,'dist'),exist_ok=True); out=os.path.join(R,'dist','Jejak_Umrah.html'); open(out,'w',encoding='utf-8').write(html)
  print(out, round(len(html.encode())/1024),'KB ·',len(emb['foto']),'foto'); sys.exit()

if os.path.isdir(D): shutil.rmtree(D)
for d in ['foto','icons','fonts']: os.makedirs(os.path.join(D,d))
h8=lambda b: hashlib.sha1(b).hexdigest()[:10]
assets=[]
def add(rel,data):
  open(os.path.join(D,rel),'wb').write(data); assets.append({'p':rel,'s':len(data),'h':h8(data)})
missing=[]
for f in fotos:
  p=os.path.join(R,'media/foto',f)
  if not os.path.exists(p): missing.append(f); continue
  add('foto/'+f, jpg(p, 900 if f.startswith('z-') else 1200))
for n,sz,mk in [('icon-192.png',192,False),('icon-512.png',512,False),('maskable-512.png',512,True),('apple-touch-icon.png',180,True),('favicon-32.png',32,False)]:
  b=io.BytesIO(); im=icon(sz,mk)
  if n=='apple-touch-icon.png': im=im.convert('RGB')
  im.save(b,'PNG'); open(os.path.join(D,'icons',n),'wb').write(b.getvalue())
for f in [x[3] for x in FONTS]+['OFL.txt']: shutil.copy(os.path.join(R,'media/font',f),os.path.join(D,'fonts',f))

css=rd('style.css').replace('/*__FONTFACE__*/',font_css(lambda fn:'fonts/'+fn))
tmp=rd('index.html').replace('/*__CSS__*/',css).replace('/*__JS__*/',js)
BUILD=f"{APP_VER}.{h8(tmp.encode())[:6]}"
head='''<link rel="manifest" href="manifest.webmanifest">
<link rel="apple-touch-icon" href="icons/apple-touch-icon.png">
<link rel="icon" type="image/png" sizes="32x32" href="icons/favicon-32.png">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="default">
<meta name="apple-mobile-web-app-title" content="Jejak Umrah">
</head>'''
html=tmp.replace('/*__EMBED__*/',f'window.APP_BUILD="{BUILD}";').replace('</head>',head,1)
open(os.path.join(D,'index.html'),'w',encoding='utf-8').write(html)
man={"name":"Jejak Umrah","short_name":"Jejak Umrah","description":"Teman perjalanan umrah peribadi — jadual, tempat ziarah, senarai semak & mod anak. Boleh digunakan tanpa internet.",
 "lang":"ms","start_url":"./","scope":"./","id":"./","display":"standalone","orientation":"portrait","background_color":"#F4ECDD","theme_color":"#1F4D3A",
 "icons":[{"src":"icons/icon-192.png","sizes":"192x192","type":"image/png"},{"src":"icons/icon-512.png","sizes":"512x512","type":"image/png"},{"src":"icons/maskable-512.png","sizes":"512x512","type":"image/png","purpose":"maskable"}],
 "categories":["travel","lifestyle"]}
open(os.path.join(D,'manifest.webmanifest'),'w',encoding='utf-8').write(json.dumps(man,ensure_ascii=False,indent=1))
open(os.path.join(D,'assets.json'),'w').write(json.dumps({'build':BUILD,'files':assets}))
open(os.path.join(D,'version.json'),'w').write(json.dumps({'build':BUILD,'app':APP_VER}))
open(os.path.join(D,'.nojekyll'),'w').write('')
CORE=['./','index.html','manifest.webmanifest','assets.json','version.json']+['fonts/'+x[3] for x in FONTS]+['icons/'+n for n in ['icon-192.png','icon-512.png','maskable-512.png','apple-touch-icon.png','favicon-32.png']]
sw=f"""/* Jejak Umrah service worker — dijana oleh build_pwa.py */
const BUILD='{BUILD}';
const CORE_CACHE='ju-core-'+BUILD, MEDIA_CACHE='ju-media';
const CORE={json.dumps(CORE)};
self.addEventListener('install',e=>{{ e.waitUntil(caches.open(CORE_CACHE).then(c=>c.addAll(CORE.map(u=>new Request(u,{{cache:'reload'}})))).then(()=>self.skipWaiting())); }});
self.addEventListener('activate',e=>{{ e.waitUntil((async()=>{{ for(const k of await caches.keys()) if(k.startsWith('ju-core-') && k!==CORE_CACHE) await caches.delete(k); await self.clients.claim(); }})()); }});
self.addEventListener('message',e=>{{ if(e.data==='SKIP_WAITING') self.skipWaiting(); }});
self.addEventListener('notificationclick',e=>{{ e.notification.close(); e.waitUntil(self.clients.matchAll({{type:'window'}}).then(l=>l.length?l[0].focus():self.clients.openWindow('./'))); }});
self.addEventListener('fetch',e=>{{
  const req=e.request; if(req.method!=='GET') return;
  const url=new URL(req.url); if(url.origin!==location.origin) return;
  const p=url.pathname;
  if(/\\/(assets|version)\\.json$/.test(p)){{ e.respondWith(fetch(req,{{cache:'no-store'}}).catch(()=>caches.match(req,{{ignoreSearch:true}}))); return; }}
  if(/\\/foto\\//.test(p)){{
    e.respondWith((async()=>{{ const c=await caches.open(MEDIA_CACHE); const hit=await c.match(req,{{ignoreSearch:true,ignoreVary:true}}); if(hit) return hit;
      try{{ const r=await fetch(req); if(r.ok && r.status===200) c.put(new Request(url.pathname),r.clone()); return r; }}catch(x){{ return new Response('',{{status:504}}); }} }})()); return;
  }}
  if(req.mode==='navigate'){{ e.respondWith(caches.match('index.html',{{cacheName:CORE_CACHE}}).then(r=>r||fetch(req)).catch(()=>caches.match('./'))); return; }}
  e.respondWith(caches.match(req,{{ignoreSearch:true}}).then(r=>r||fetch(req)));
}});
"""
open(os.path.join(D,'sw.js'),'w').write(sw)
tot=sum(a['s'] for a in assets)
print('docs/ siap · build',BUILD,'· index',round(len(html.encode())/1024),'KB ·',len(assets),'foto',round(tot/1e6,1),'MB', '· tiada fail:',missing)
