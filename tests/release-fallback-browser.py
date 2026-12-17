"""Exercise the final native RC's inherited fallback after the new indexer change."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import json, os, re
base=Path('public/marina-release.html').read_text().replace("new URLSearchParams(location.search).get('test')","'1'")
assert base.count('respawn(true);requestAnimationFrame(frame);')==1
base=base.replace('respawn(true);requestAnimationFrame(frame);','respawn(true);')
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH','/usr/bin/chromium'),headless=False,args=['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
 for mode in ['corrupt-asset','index-failure']:
  page=b.new_page(viewport={'width':640,'height':420});errors=[];requests=[];page.on('pageerror',lambda e:errors.append(str(e)));page.on('request',lambda r:requests.append(r.url))
  html=base
  if mode=='corrupt-asset':
   m=re.search(r'"data":"([A-Za-z0-9+/=]+)"',html);assert m
   i=m.start(1);html=html[:i]+('A' if html[i]!='A' else 'B')+html[i+1:]
  else:
   anchor='indexBuffer08=upload08(g.ELEMENT_ARRAY_BUFFER,mesh.indices);';assert html.count(anchor)==1
   html=html.replace(anchor,"throw Error('Injected index allocation failure');")
  page.set_content(html,wait_until='load',timeout=90000);page.select_option('#quality','0.6');page.uncheck('#shadows');page.evaluate('__skyline.render()')
  m=page.evaluate('__skyline.metrics()');r=m['runtime08'];assert m['sceneOK'] and m['totalVertices']==899742,m
  if mode=='corrupt-asset':assert r['loaded']==24 and r['fallback']==1 and r['indexed'],r
  else:assert r['loaded']==25 and not r['indexed'] and r['unique']==899742 and r['gpuBytes']==899742*37,r
  assert page.evaluate('__skyline.gl()')==0;assert not errors,errors;assert not requests,requests
  lifecycle=page.evaluate('''()=>{const buffers=[buf,materialBuffer07,indexBuffer08].filter(Boolean),textures=[materialAlbedo,materialNormal];window.dispatchEvent(new PageTransitionEvent('pagehide',{persisted:true}));const preserved=!runtime08.released&&buffers.every(b=>g.isBuffer(b))&&textures.every(t=>g.isTexture(t));window.dispatchEvent(new PageTransitionEvent('pagehide',{persisted:false}));return {preserved,released:runtime08.released&&buffers.every(b=>!g.isBuffer(b))&&textures.every(t=>!g.isTexture(t)),error:g.getError()};}''')
  assert lifecycle=={'preserved':True,'released':True,'error':0},lifecycle
  print(json.dumps({'mode':mode,'metrics':m,'errors':errors,'requests':requests,'lifecycle':lifecycle}),flush=True);page.close()
 b.close()
