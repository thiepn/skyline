"""Run against a locally served Vite build; not executable without the pinned dependencies."""
import json, os, sys
from pathlib import Path
from playwright.sync_api import sync_playwright
root=sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:4173/'
url=root.rstrip('/')+'/?district=marina-pbr&renderer=three'
with sync_playwright() as p:
 opts={'headless':False,'args':['--no-sandbox']}
 if os.environ.get('CHROMIUM_PATH'):opts['executable_path']=os.environ['CHROMIUM_PATH']
 browser=p.chromium.launch(**opts);page=browser.new_page(viewport={'width':1280,'height':720})
 errors=[];requests=[];page.on('pageerror',lambda e:errors.append(str(e)));page.on('request',lambda r:requests.append(r.url))
 page.goto(url);iframe=page.frame_locator('iframe');overlay=iframe.locator('canvas[aria-hidden="true"]');overlay.wait_for(state='visible',timeout=60000)
 source=iframe.locator('#c');assert source.evaluate('(c)=>c.style.opacity')=='0'
 assert any(r.endswith('/models/marina-lighthouse-indexed.glb') for r in requests)
 assert any(r.endswith('/models/marina-lighthouse-indexed.json') for r in requests)
 assert not errors,errors
 # Sample browser RAF intervals: not a GPU benchmark and only comparable on the same machine/settings.
 samples=overlay.evaluate('''() => new Promise(resolve=>{let previous=performance.now(),a=[];const f=t=>{a.push(t-previous);previous=t;if(a.length===60)resolve(a);else requestAnimationFrame(f)};requestAnimationFrame(f)})''')
 Path('evidence').mkdir(exist_ok=True);page.screenshot(path='evidence/phase02b-live-three.png')
 overlay.evaluate("c=>c.dispatchEvent(new Event('webglcontextlost'))")
 overlay.wait_for(state='detached',timeout=15000);assert source.evaluate('(c)=>c.style.opacity')!='0';assert not errors,errors
 # Corrupted payload must fail closed before hiding the Classic canvas.
 page.route('**/models/marina-lighthouse-indexed.glb',lambda route:route.fulfill(status=200,body=b'invalid GLB',content_type='model/gltf-binary'))
 page.reload();iframe=page.frame_locator('iframe');iframe.locator('#c').wait_for(state='visible',timeout=60000)
 assert iframe.locator('canvas[aria-hidden="true"]').count()==0
 assert iframe.locator('#c').evaluate('(c)=>c.style.opacity')!='0'
 print(json.dumps({'liveThreeOverlay':True,'contextLossFallback':True,'corruptAssetFallback':True,'rafIntervalsMs':samples,'pageErrors':errors,'requests':requests}),flush=True);browser.close()
