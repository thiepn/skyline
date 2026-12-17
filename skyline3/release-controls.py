from pathlib import Path
from playwright.sync_api import sync_playwright
import json,os
R=Path(__file__).parent
base=(R/'skyline3-rc1.html').read_text().replace("new URLSearchParams(location.search).get('test')","'1'")
args=['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',headless=False,args=args)
 for mode in ['controls','fallback']:
  page=b.new_page(viewport={'width':640,'height':420});errors=[];requests=[];page.on('pageerror',lambda e:errors.append(str(e)));page.on('request',lambda r:requests.append(r.url))
  html=base
  if mode=='fallback':html=html.replace('if(!isGL2)return null;','if(isGL2) return null;',1).replace('respawn(true);requestAnimationFrame(frame);','respawn(true);')
  page.set_content(html,wait_until='load',timeout=120000);page.select_option('#quality','0.6');page.locator('#shadows').evaluate('(e)=>{e.checked=false;e.dispatchEvent(new Event("input"))}')
  if mode=='controls':
   page.click('#play');page.wait_for_function("document.pointerLockElement===document.querySelector('#c') && document.querySelector('#menu').hidden",timeout=30000)
   start=page.evaluate('__skyline.state()');page.keyboard.down('w');page.keyboard.down('Shift');page.wait_for_function('__skyline.state().z < 1.3 && __skyline.state().elapsed > 0',timeout=30000);page.keyboard.up('w');page.keyboard.up('Shift');end=page.evaluate('__skyline.state()');assert end['elapsed']>start['elapsed'],(start,end)
   page.keyboard.press('p');page.wait_for_function("!document.querySelector('#menu').hidden",timeout=30000);paused=page.evaluate('__skyline.state().elapsed');page.wait_for_timeout(500);assert page.evaluate('__skyline.state().elapsed')==paused
   page.click('#restart');page.wait_for_function("document.pointerLockElement===document.querySelector('#c') && document.querySelector('#menu').hidden",timeout=30000);assert page.evaluate('__skyline.state().falls')==0
   page.keyboard.press('r');page.wait_for_function('__skyline.state().falls===1',timeout=30000);page.keyboard.press('p');page.wait_for_function("!document.querySelector('#menu').hidden",timeout=30000);assert page.evaluate('__skyline.metrics().art30!==null')
  else:
   page.evaluate('__skyline.render()');m=page.evaluate('__skyline.metrics()');assert m['art30'] is None and m['totalVertices']==899742,m
  assert page.evaluate('__skyline.gl()')==0;assert not errors,errors;assert not requests,requests
  print(json.dumps(dict(mode=mode,metrics=page.evaluate('__skyline.metrics()'),errors=errors,requests=requests)),flush=True);page.close()
 b.close()
