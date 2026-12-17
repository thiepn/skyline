"""Direct native RC rendering comparison and real keyboard/mouse interaction.
Controlled page fallback is explicitly reported if navigation is blocked.
"""
from pathlib import Path
from playwright.sync_api import sync_playwright
import json, os, math, time, threading, sys
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from functools import partial

ROOT=Path.cwd()
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
server=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=str(ROOT/'native-dist')))
threading.Thread(target=server.serve_forever,daemon=True).start()
url=f'http://127.0.0.1:{server.server_port}/'
args=['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']
views=[('facade',16,-10,28,math.atan2(14,10),-.12),('harbor',16,-4,28,math.atan2(14,10),-.12),('shore',-16,-4,28,math.atan2(-14,10),-.12),('course',0,0,2,0,-.08)]
try:
 with sync_playwright() as p:
  browser=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH','/usr/bin/chromium'),headless=False,args=args)
  for name in ([] if '--controls-only' in sys.argv else ['marina-premium','marina-release']):
   page=browser.new_page(viewport={'width':960,'height':600});errors=[];requests=[];page.on('pageerror',lambda e:errors.append(str(e)));page.on('request',lambda r:requests.append(r.url))
   html=(ROOT/'public'/f'{name}.html').read_text().replace("new URLSearchParams(location.search).get('test')","'1'")
   if name=='marina-premium':
    anchor='const mesh=index08(normalMesh08,materialIDs07,chunks);';assert html.count(anchor)==1
    html=html.replace(anchor,'const started10=performance.now();'+anchor+'runtime08.indexMs10=performance.now()-started10;')
   assert html.count('respawn(true);requestAnimationFrame(frame);')==1
   html=html.replace('respawn(true);requestAnimationFrame(frame);','respawn(true);')
   t=time.monotonic();page.set_content(html,wait_until='load',timeout=90000);startup=(time.monotonic()-t)*1000
   page.select_option('#quality','1');page.evaluate('__skyline.render()');assert page.evaluate('__skyline.metrics().sceneOK')
   for name_view,x,y,z,yaw,pitch in views:
    page.evaluate("document.querySelector('#menu').style.display='none'; __skyline.set("+json.dumps(dict(x=x,y=y,z=z,yaw=yaw,pitch=pitch))+ "); __skyline.render()")
    page.wait_for_timeout(200);page.screenshot(path=f'evidence/10-{name}-{name_view}.png',timeout=90000)
    assert page.evaluate('__skyline.gl()')==0
   page.select_option('#quality','0.6',force=True);page.locator('#shadows').evaluate('(e)=>e.checked=false');page.evaluate('__skyline.render()')
   assert page.evaluate('__skyline.gl()')==0;assert not errors,errors;assert not requests,requests
   print(json.dumps({'comparison':name,'controlledLoadMs':startup,'metrics':page.evaluate('__skyline.metrics()'),'errors':errors,'requests':requests}),flush=True);page.close()
  page=browser.new_page(viewport={'width':640,'height':420});errors=[];requests=[];page.on('pageerror',lambda e:errors.append(str(e)));page.on('request',lambda r:requests.append(r.url))
  mode='http'
  try:
   page.goto(url+'?test=1',wait_until='load',timeout=60000)
  except Exception as e:
   print('HTTP navigation unavailable:',str(e),flush=True);page.close();page=browser.new_page(viewport={'width':640,'height':420});errors.clear();requests.clear();page.on('pageerror',lambda e:errors.append(str(e)));page.on('request',lambda r:requests.append(r.url))
   mode='controlled'
   html=(ROOT/'native-dist'/'index.html').read_text().replace("new URLSearchParams(location.search).get('test')","'1'")
   page.set_content(html,wait_until='load',timeout=90000)
  start_box=page.locator('#play').bounding_box();assert start_box and start_box['y']>=0 and start_box['y']+start_box['height']<=420,start_box
  page.select_option('#quality','0.6');page.uncheck('#shadows');page.locator('#play').scroll_into_view_if_needed();page.wait_for_timeout(400)
  assert page.evaluate('__skyline.metrics().sceneOK');assert page.evaluate('__skyline.metrics().runtime08.loaded')==25
  page.screenshot(path='evidence/10-release-menu.png',timeout=90000)
  page.click('#play');page.wait_for_function("document.pointerLockElement===document.querySelector('#c') && document.querySelector('#menu').hidden",timeout=15000)
  before=page.evaluate('__skyline.state()');page.keyboard.down('w');page.keyboard.down('Shift');page.wait_for_timeout(650);page.keyboard.up('w');page.keyboard.up('Shift');after=page.evaluate('__skyline.state()')
  assert after['z']<before['z']-.1 and after['elapsed']>before['elapsed'],(before,after)
  page.mouse.move(350,220);page.wait_for_timeout(100)
  page.keyboard.press('p');page.wait_for_function("!document.querySelector('#menu').hidden",timeout=15000)
  paused=page.evaluate('__skyline.state()');page.wait_for_timeout(500);assert page.evaluate('__skyline.state().elapsed')==paused['elapsed']
  page.click('#play');page.wait_for_function("document.pointerLockElement===document.querySelector('#c') && document.querySelector('#menu').hidden",timeout=15000)
  # Reset from a stationary starting checkpoint rather than a naturally falling player.
  page.keyboard.press('p');page.wait_for_function("!document.querySelector('#menu').hidden",timeout=15000)
  page.click('#restart');page.wait_for_function("document.pointerLockElement===document.querySelector('#c') && document.querySelector('#menu').hidden",timeout=15000)
  initial=page.evaluate('__skyline.state()');assert initial['falls']==0,initial
  page.keyboard.press('r');page.wait_for_function('__skyline.state().falls===1',timeout=15000)
  checkpoint=page.evaluate('__skyline.state()');assert checkpoint['cp']==initial['cp'],(initial,checkpoint)
  page.keyboard.press('p');page.wait_for_function("!document.querySelector('#menu').hidden",timeout=15000)
  page.click('#restart');page.wait_for_function("document.pointerLockElement===document.querySelector('#c') && document.querySelector('#menu').hidden",timeout=15000);page.keyboard.press('p');page.wait_for_function("!document.querySelector('#menu').hidden",timeout=15000);assert page.evaluate('__skyline.state().falls')==0
  assert page.evaluate('__skyline.gl()')==0;assert not errors,errors
  print(json.dumps({'controlMode':mode,'pointerLock':True,'movement':True,'pauseTimer':True,'resume':True,'checkpointReset':True,'restart':True,'errors':errors,'requests':requests,'state':page.evaluate('__skyline.state()')}),flush=True)
  # The test hook suppresses writes. Exercise real browser storage separately on an HTTP origin if available.
  if mode=='http':
   page.goto(url,wait_until='load',timeout=90000);page.select_option('#quality','0.8');page.uncheck('#shadows');page.reload(wait_until='load',timeout=90000);assert page.input_value('#quality')=='0.8';assert not page.is_checked('#shadows');print('Real HTTP settings persistence passed',flush=True)
  browser.close()
finally:
 server.shutdown();server.server_close()
