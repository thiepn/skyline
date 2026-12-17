from pathlib import Path
from playwright.sync_api import sync_playwright
import json, os, math
views=[('facade',16,-10,28,math.atan2(14,10),-.12),('harbor',16,-4,28,math.atan2(14,10),-.12),('shore',-16,-4,28,math.atan2(-14,10),-.12),('course',0,0,2,0,-.08)]
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH','/usr/bin/chromium'),headless=False,args=['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
 for name in ['marina-harbor','marina-surfaces']:
  page=b.new_page(viewport={'width':960,'height':600});errors=[];requests=[];page.on('pageerror',lambda e: errors.append(str(e)));page.on('request',lambda r:requests.append(r.url))
  html=Path('public/'+name+'.html').read_text().replace("new URLSearchParams(location.search).get('test')","'1'")
  # Freeze automatic frames so matched camera captures do not compete with software GPU animation.
  assert html.count('respawn(true);requestAnimationFrame(frame);')==1
  html=html.replace('respawn(true);requestAnimationFrame(frame);','respawn(true);')
  page.set_content(html,wait_until='load',timeout=60000);page.select_option('#quality','1');page.evaluate('__skyline.render()')
  assert page.evaluate('!!window.__skyline');assert page.evaluate('__skyline.metrics().sceneOK')
  for view,x,y,z,yaw,pitch in views:
   page.evaluate("document.querySelector('#menu').style.display='none'; __skyline.set("+json.dumps(dict(x=x,y=y,z=z,yaw=yaw,pitch=pitch))+"); __skyline.render()")
   page.wait_for_timeout(300);page.screenshot(path='evidence/06-'+name+'-'+view+'.png',timeout=60000);assert page.evaluate('__skyline.gl()')==0
   metrics=page.evaluate('__skyline.metrics()');print(json.dumps({'name':name,'view':view,'metrics':metrics,'errors':errors,'requests':requests}),flush=True)
  page.select_option('#quality','0.6',force=True);page.locator('#shadows').evaluate('(e)=>e.checked=false');page.evaluate('__skyline.render()');assert page.evaluate('__skyline.gl()')==0
  assert not errors,errors;assert not requests,requests
  print(json.dumps({'name':name,'lowQualityNoShadows':True,'errors':errors,'requests':requests}),flush=True);page.close()
 b.close()
