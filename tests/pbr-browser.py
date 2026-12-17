from pathlib import Path
from playwright.sync_api import sync_playwright
import json, os, math
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH','/usr/bin/chromium'),headless=False,args=['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
 for name in ['marina','marina-pbr']:
  page=b.new_page(viewport={'width':960,'height':600});errors=[];requests=[];page.on('pageerror',lambda e: errors.append(str(e)));page.on('request',lambda r:requests.append(r.url))
  html=Path('public/'+name+'.html').read_text().replace("new URLSearchParams(location.search).get('test')","'1'")
  page.set_content(html,wait_until='load',timeout=40000);page.select_option('#quality','0.6');page.wait_for_timeout(700)
  assert page.evaluate('!!window.__skyline');assert page.evaluate('__skyline.metrics().sceneOK')
  page.evaluate("document.querySelector('#menu').style.display='none'; __skyline.set({x:16,y:-4,z:28,yaw:Math.atan2(14,10),pitch:-0.12}); __skyline.render()")
  page.wait_for_timeout(450);page.screenshot(path='evidence/02b-target-'+name+'-marina-view.png')
  page.evaluate("__skyline.set({x:-16,y:-4,z:28,yaw:Math.atan2(-14,10),pitch:-0.12});__skyline.render()")
  page.wait_for_timeout(450);page.screenshot(path='evidence/02b-target-'+name+'-lighthouse-view.png')
  timings=page.evaluate('''() => {const g=document.querySelector('#c').getContext('webgl2');let samples=[];for(let i=0;i<5;i++){const t=performance.now();__skyline.render();g.finish();samples.push(performance.now()-t)}return samples}'''); metrics=page.evaluate('__skyline.metrics()');assert page.evaluate('__skyline.gl()')==0;assert not errors;assert not requests
  print(json.dumps({'mode':'controlled-page SwiftShader','name':name,'metrics':metrics,'synchronousRenderMilliseconds':timings,'errors':errors,'requests':requests}),flush=True);page.close()
 b.close()
