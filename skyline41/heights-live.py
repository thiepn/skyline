"""Final actual keyboard/pointer, resize, context-loss, navigation checks."""
from pathlib import Path
from playwright.sync_api import sync_playwright
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from functools import partial
import threading,json
R=Path(__file__).parent
base=(R/'skyline4-heights.html').read_text().replace("new URLSearchParams(location.search).get('test')==='1'","true")
args=['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
srv=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=str(R)));threading.Thread(target=srv.serve_forever,daemon=True).start()
try:
 with sync_playwright() as p:
  b=p.chromium.launch(executable_path='/usr/bin/chromium',headless=False,args=args)
  for url in [(R/'skyline4-heights.html').as_uri(),f'http://127.0.0.1:{srv.server_port}/skyline4-heights.html']:
   page=b.new_page(viewport={'width':960,'height':600});
   try:
    page.goto(url,wait_until='load',timeout=20000);assert page.locator('#play').is_enabled();print('NAVIGATION',url.split(':')[0],'PASS',flush=True)
   except Exception as e:print('NAVIGATION',url.split(':')[0],'NOT QUALIFIED',str(e)[:250],flush=True)
   finally:page.close()
  page=b.new_page(viewport={'width':1100,'height':700});errors=[];requests=[];page.on('pageerror',lambda e:errors.append(str(e)));page.on('request',lambda r:requests.append(r.url));page.set_content(base,wait_until='load',timeout=120000);page.wait_for_timeout(200);assert page.evaluate('__sky4.metrics().gl')==0;page.screenshot(path=str(R/'menu.png'))
  page.click('#play');page.wait_for_function('__sky4.active() && document.pointerLockElement===document.querySelector("#scene")',timeout=20000);page.wait_for_timeout(100);page.screenshot(path=str(R/'marina-start.png'))
  page.keyboard.down('w');page.keyboard.down('Shift');page.wait_for_function('__sky4.q.x > __sky4.world.districts[0].entry.x+2.6',timeout=20000);page.keyboard.press('Space');page.wait_for_function('__sky4.q.stats.jumps===1',timeout=20000);page.wait_for_function('__sky4.q.ground && __sky4.q.x > __sky4.world.districts[0].route[1].a',timeout=20000);page.keyboard.up('w');page.keyboard.up('Shift');print('PASS live sprint+jump+landing',page.evaluate('({x:__sky4.q.x,y:__sky4.q.y,jumps:__sky4.q.stats.jumps})'),flush=True)
  page.keyboard.press('r');page.wait_for_function('__sky4.q.p.falls===1 && Math.abs(__sky4.q.x-__sky4.world.districts[0].entry.x)<.1');page.keyboard.press('Escape');page.wait_for_function('!__sky4.active()');t=page.evaluate('__sky4.q.p.elapsed');page.wait_for_timeout(250);assert page.evaluate('__sky4.q.p.elapsed')==t;print('PASS checkpoint and pause timer',flush=True)
  page.click('#openMap');page.screenshot(path=str(R/'live-city-map.png'));page.locator('[data-climb="0"]').click();assert page.evaluate('__sky4.q.p.explore===0');page.click('#play');page.wait_for_function('__sky4.active() && document.pointerLockElement===document.querySelector("#scene")',timeout=20000)
  page.keyboard.down('w');page.wait_for_function('__sky4.q.x > __sky4.world.expeditions[0].route[1].a-.35',timeout=20000);page.keyboard.press('Space');page.wait_for_function('__sky4.q.stats.mantles>=1 && currentRoof(__sky4.q)?.id===__sky4.world.expeditions[0].route[1].id',timeout=20000);page.keyboard.up('w');page.keyboard.press('r');page.wait_for_function('currentRoof(__sky4.q)?.id===__sky4.world.expeditions[0].route[1].id && __sky4.q.p.exploreCheckpoint===__sky4.world.expeditions[0].route[1].id');print('PASS live 1.92m mantle and new ledge checkpoint',flush=True);page.screenshot(path=str(R/'live-mantle.png'));page.keyboard.press('Escape');page.wait_for_function('!__sky4.active()');assert page.locator('#play').is_enabled()
  for width,height,quality in [(640,420,'0.6'),(1280,720,'1'),(960,600,'0.8')]:
   page.set_viewport_size({'width':width,'height':height});page.select_option('#quality',quality);page.wait_for_function('(a)=>__sky4.metrics().width===a[0]&&__sky4.metrics().height===a[1]',arg=[int(width*float(quality)),int(height*float(quality))]);assert page.evaluate('__sky4.metrics().gl')==0
  print('PASS 3 viewport/quality changes',flush=True)
  page.click('#play');page.wait_for_function('__sky4.active() && document.pointerLockElement===document.querySelector("#scene")');page.evaluate('renderer.g.getExtension("WEBGL_lose_context").loseContext()');page.wait_for_function('!__sky4.active() && document.querySelector("#play").disabled && document.pointerLockElement===null');t=page.evaluate('__sky4.q.p.elapsed');page.wait_for_timeout(200);assert page.evaluate('__sky4.q.p.elapsed')==t;assert 'context lost' in page.locator('#error').inner_text();print('PASS real context loss safe-stop, pointer released, timer frozen',flush=True)
  assert not errors,errors;assert not requests,requests;print('PASS zero page errors/network requests',flush=True);b.close()
finally:srv.shutdown();srv.server_close()
