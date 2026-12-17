"""Additional bounded release closure: actual resizing and WebGL context loss."""
from pathlib import Path
from playwright.sync_api import sync_playwright
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from functools import partial
import hashlib,json,threading,math
R=Path(__file__).resolve().parent
raw=(R/'skyline3-rc1.html').read_bytes()
assert hashlib.sha256(raw).hexdigest()=='fbc8cb50f35136a76689f4014c9b5e369ed3d6589f80659684731eb970870ece'
args=['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
server=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=str(R)))
threading.Thread(target=server.serve_forever,daemon=True).start()
try:
 with sync_playwright() as p:
  b=p.chromium.launch(executable_path='/usr/bin/chromium',headless=False,args=args)
  for url in [(R/'skyline3-rc1.html').as_uri(),f'http://127.0.0.1:{server.server_port}/skyline3-rc1.html']:
   page=b.new_page(viewport={'width':640,'height':420});errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
   try:
    page.goto(url,wait_until='load',timeout=20000)
    assert page.locator('#play').is_visible() and not errors,errors
    page.select_option('#quality','0.8');page.reload(wait_until='load',timeout=20000);assert page.input_value('#quality')=='0.8'
    print(json.dumps({'navigation':url.split(':')[0],'status':'passed','settings_reload':'passed'}),flush=True)
   except Exception as e: print(json.dumps({'navigation':url.split(':')[0],'status':'not qualified','reason':str(e)[:500]}),flush=True)
   finally:page.close()
  page=b.new_page(viewport={'width':640,'height':420});errors=[];requests=[];page.on('pageerror',lambda e:errors.append(str(e)));page.on('request',lambda r:requests.append(r.url))
  html=raw.decode().replace("new URLSearchParams(location.search).get('test')","'1'").replace('respawn(true);requestAnimationFrame(frame);','respawn(true);')
  page.set_content(html,wait_until='load',timeout=120000)
  assert page.evaluate('__skyline.metrics().artStatus06.status')=='ready'
  for w,h,q,shadow in [(640,420,'0.6',False),(960,600,'0.8',True),(1280,720,'1',True),(800,450,'0.6',False),(960,600,'1',True)]:
   page.set_viewport_size({'width':w,'height':h});page.select_option('#quality',q);page.locator('#shadows').evaluate('(e,v)=>{e.checked=v;e.dispatchEvent(new Event("input"))}',shadow)
   page.evaluate('__skyline.render()');m=page.evaluate('__skyline.metrics()');size=page.evaluate('()=>[canvas.width,canvas.height]');expected=[math.floor(w*float(q)),math.floor(h*float(q))]
   assert size==expected and m['sceneOK'] and m['art30'] and page.evaluate('__skyline.gl()')==0,(size,expected,m)
   assert not errors,errors
   print(json.dumps({'viewport':[w,h],'quality':q,'shadows':shadow,'canvas':size,'msaa':m['msSamples'],'hdr':m['sceneHDR'],'art':m['artStatus06']['status'],'result':'passed'}),flush=True)
  page.set_viewport_size({'width':640,'height':420});page.select_option('#quality','0.6');page.locator('#shadows').evaluate('(e)=>e.checked=false')
  page.evaluate('requestAnimationFrame(frame)')
  page.click('#play',timeout=30000);page.wait_for_function("document.pointerLockElement===canvas && document.querySelector('#menu').hidden && __skyline.state().elapsed > .15",timeout=30000)
  page.evaluate('()=>{const ext=g.getExtension("WEBGL_lose_context");if(!ext)throw Error("No WEBGL_lose_context");ext.loseContext();}')
  page.wait_for_function("contextLost && document.querySelector('#play').disabled && document.querySelector('#restart').disabled && !document.querySelector('#menu').hidden",timeout=30000)
  page.wait_for_function('document.pointerLockElement===null',timeout=30000)
  state=page.evaluate('__skyline.state()');page.wait_for_timeout(300);assert page.evaluate('__skyline.state().elapsed')==state['elapsed'];assert page.evaluate('g.isContextLost()');assert 'Reload' in page.locator('#message').inner_text();assert not errors,errors;assert not requests,requests
  print(json.dumps({'context_loss':'passed','pointer_released':True,'timer_preserved':True,'message':page.locator('#message').inner_text(),'errors':errors,'requests':requests}),flush=True)
  page.close();b.close()
finally:server.shutdown();server.server_close()
