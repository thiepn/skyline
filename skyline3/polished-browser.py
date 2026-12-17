from pathlib import Path
from playwright.sync_api import sync_playwright
import json, math, sys, os
root=Path(__file__).parent
views=[('start',0,0,2,0,-.08),('harbor',16,-4,28,math.atan2(14,10),-.12),('facade',16,-10,28,math.atan2(14,10),-.12),('checkpoint',5,2,-30,math.pi,.0),('slidegate',6.8,2,-29.3,0,-.10),('wallrun',10,2.5,-36,math.pi/2,-.08)]
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',headless=False,args=['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
 for name,path in [('parent',root/'skyline3-marina-r4.html'),('polished',root/'skyline3-marina-r5.html')]:
  page=b.new_page(viewport={'width':960,'height':600});errors=[];requests=[];page.on('pageerror',lambda e:errors.append(str(e)));page.on('console',lambda m:print('console:',m.text[:300],flush=True) if m.type in ['error','warning'] else None);page.on('request',lambda r:requests.append(r.url))
  html=path.read_text().replace("new URLSearchParams(location.search).get('test')","'1'").replace('respawn(true);requestAnimationFrame(frame);','respawn(true);')
  page.set_content(html,wait_until='load',timeout=120000);print(name,'initial',page.evaluate('__skyline.metrics()'),flush=True)
  for v,x,y,z,yaw,pitch in views:
   page.evaluate("document.querySelector('#menu').style.display='none'; __skyline.set("+json.dumps(dict(x=x,y=y,z=z,yaw=yaw,pitch=pitch))+"); __skyline.render()")
   page.screenshot(path=str(root/f'{name}-{v}.png'),timeout=120000);assert page.evaluate('__skyline.gl()')==0; print(v, json.dumps(page.evaluate('__skyline.metrics().art30')),flush=True)
  print(name,'final',json.dumps(page.evaluate('__skyline.metrics()')),'errors',errors,'requests',requests,flush=True);assert not errors;assert not requests
  assert page.evaluate('__skyline.metrics().art30!==null'); assert page.evaluate('__skyline.metrics().sceneOK')
  if name=='polished':assert page.evaluate('__skyline.metrics().facingCount05')==22
  page.close()
 b.close()
