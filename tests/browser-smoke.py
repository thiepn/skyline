from playwright.sync_api import sync_playwright
from pathlib import Path
import os, json
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH','/usr/bin/chromium'),headless=False,args=['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
 page=b.new_page(viewport={'width':960,'height':600});errors=[];requests=[];page.on('pageerror',lambda e: errors.append(str(e)));page.on('request',lambda r:requests.append(r.url))
 url=Path('public/classic.html').resolve().as_uri()+'?test=1'
 try:
  page.goto(url,wait_until='load',timeout=40000)
  mode='local-file'
 except Exception as e:
  if 'ERR_BLOCKED_BY_ADMINISTRATOR' not in str(e): raise
  mode='controlled-page; local file navigation blocked'
  page.close();page=b.new_page(viewport={"width":960,"height":600});errors.clear();requests.clear();page.on("pageerror",lambda e: errors.append(str(e)));page.on("request",lambda r:requests.append(r.url))
  html=Path('public/classic.html').read_text().replace("new URLSearchParams(location.search).get('test')","'1'")
  page.set_content(html,wait_until='load',timeout=40000)
 page.select_option('#quality','0.6');page.wait_for_timeout(1500)
 print("probe",page.evaluate("!!window.__skyline"),errors,requests,flush=True)
 assert page.evaluate('!!window.__skyline'); metrics=page.evaluate('__skyline.metrics()');assert metrics['totalVertices']==836841 and metrics['sceneOK'];assert not errors;assert all(r.startswith('file:') for r in requests)
 print(json.dumps({'mode':mode,'metrics':metrics,'errors':errors,'requests':requests}),flush=True)
 page.screenshot(path='evidence/classic-smoke.png');b.close()
