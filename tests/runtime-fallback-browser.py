"""Controlled browser integration of real verified bundle bytes, without HTTP navigation."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import base64, json, os
root=Path('public/asset-first');manifest=json.loads((root/'manifest.json').read_text())
def encoded(path,corrupt=False):
 data=bytearray(path.read_bytes())
 if corrupt:data[-1]^=1
 return base64.b64encode(data).decode()
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH','/usr/bin/chromium'),headless=False,args=['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
 for mode in ['external','corrupt','missing','index-failure']:
  page=b.new_page(viewport={'width':1000,'height':650});errors=[];requests=[];page.on('pageerror',lambda e: errors.append(str(e)));page.on('request',lambda r:requests.append(r.url))
  page.set_content('<!doctype html><body></body>')
  if mode!='missing':
   payload={'files':{m['name']:encoded(root/m['name'],mode=='corrupt' and m['name']=='house-000.skm') for m in manifest['instances']},'textures':[encoded(root/m['path'],mode=='corrupt' and i==1) for i,m in enumerate(manifest['textures'])]}
   page.evaluate('''p=>{const decode=s=>Uint8Array.from(atob(s),x=>x.charCodeAt(0)).buffer;window.__skylineRuntime08={files:Object.fromEntries(Object.entries(p.files).map(([k,v])=>[k,decode(v)])),textures:p.textures.map(decode)};}''',payload)
  body=Path('public/marina-runtime-served.html').read_text().replace("new URLSearchParams(location.search).get('test')","'1'")
  assert body.count('respawn(true);requestAnimationFrame(frame);')==1
  body=body.replace('respawn(true);requestAnimationFrame(frame);','respawn(true);')
  if mode=='index-failure':
   anchor='indexBuffer08=upload08(g.ELEMENT_ARRAY_BUFFER,mesh.indices);'
   assert body.count(anchor)==1;body=body.replace(anchor,"throw Error('Injected index allocation failure');")
  page.evaluate('''html=>{const f=document.createElement('iframe');f.style='width:960px;height:600px;border:0';f.srcdoc=html;f.addEventListener('load',()=>delete window.__skylineRuntime08,{once:true});document.body.append(f);}''',body)
  page.wait_for_function("document.querySelector('iframe')?.contentWindow?.__skyline && typeof window.__skylineRuntime08==='undefined'",timeout=60000)
  frame=page.frames[1];frame.evaluate("document.querySelector('#menu').style.display='none';__skyline.render()")
  metrics=frame.evaluate('__skyline.metrics()');r=metrics['runtime08'];assert frame.evaluate('__skyline.gl()')==0;assert metrics['sceneOK'];assert not errors,errors;assert not requests,requests
  if mode in ['external','index-failure']:assert r['external']==25 and r['textures']==2 and r['loaded']==25 and r['fallback']==0,r
  elif mode=='corrupt':assert r['external']==24 and r['fallback']==1 and r['textures']==1,r
  else:assert r['fallback']==25 and r['textures']==0 and r['loaded']==0,r
  assert r['indexed']==(mode!='index-failure');assert metrics['totalVertices']==886668
  lifecycle=frame.evaluate('''()=>{const buffers=[buf,materialBuffer07,indexBuffer08].filter(Boolean),textures=[materialAlbedo,materialNormal];window.dispatchEvent(new PageTransitionEvent('pagehide',{persisted:true}));const preserved=!runtime08.released&&buffers.every(b=>g.isBuffer(b))&&textures.every(t=>g.isTexture(t));window.dispatchEvent(new PageTransitionEvent('pagehide',{persisted:false}));return {preserved,released:runtime08.released&&buffers.every(b=>!g.isBuffer(b))&&textures.every(t=>!g.isTexture(t)),error:g.getError()};}''')
  assert lifecycle=={'preserved':True,'released':True,'error':0},lifecycle
  print(json.dumps({'mode':mode,'metrics':metrics,'errors':errors,'requests':requests,'lifecycle':lifecycle}),flush=True);page.close()
 b.close()
