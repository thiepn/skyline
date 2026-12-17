from pathlib import Path
from playwright.sync_api import sync_playwright
import json,os
source=Path('skyline-v11.html').read_text()
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH','/usr/bin/chromium'),headless=False,args=['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
 page=b.new_page(viewport={'width':960,'height':600},reduced_motion='reduce');errors=[];requests=[];page.on('pageerror',lambda e: errors.append(str(e)));page.on('request',lambda r:requests.append(r.url))
 def load(seed,fail=False):
  shim='<script>window.__testStore='+json.dumps(seed)+';Object.defineProperty(window,"localStorage",{configurable:true,value:{getItem:k=>'+('(()=>{throw Error("denied")})()' if fail else 'window.__testStore[k]??null')+',setItem:(k,v)=>'+('(()=>{throw Error("denied")})()' if fail else '{window.__testStore[k]=String(v)}')+'}});</script>'
  page.set_content(source.replace('<script>',shim+'<script>',1),wait_until='load')
 n=0
 def check(label,condition):
  global n
  assert condition,label
  n+=1;print('PASS',label,flush=True)
 seed={'skyline-v3-best':'23.45','skyline-v4-mastery':'6','skyline-v5-horizons':'4','skyline-v6-flow':'3','skyline-v2-settings':json.dumps({'sens':1.3,'vol':.25,'reduced':False,'shadows':True,'quality':'0.6'})}
 load(seed)
 check('legacy record keys and settings restored',page.evaluate('best===23.45&&masteryBest===6&&horizonsBest===4&&flowBest===3') and page.locator('#quality').input_value()=='0.6' and not page.locator('#reduced').is_checked())
 check('transient CPU mesh released',page.evaluate('vertices.length===0&&staticMesh===null&&totalVertices===836841'))
 page.evaluate('''()=>{elapsed=30;finish()}''');check('better existing records retained',page.evaluate('localStorage.getItem("skyline-v3-best")==="23.45"&&localStorage.getItem("skyline-v6-flow")==="3"'))
 page.evaluate('''()=>{respawn(true);elapsed=20;finish()}''');check('new best saved',page.evaluate('localStorage.getItem("skyline-v3-best")==="20"'))
 page.select_option('#quality','0.8');check('settings written',json.loads(page.evaluate('window.__testStore["skyline-v2-settings"]'))['quality']=='0.8')
 page.evaluate('''()=>{notice('OLD');respawn(true)}''');check('full restart clears stale notice',page.evaluate('toastTime===0&&$("#toast").style.opacity==="0"'))
 page.evaluate('''()=>{jbuf=.16;acc=.05;keys.add('KeyW');clearInput()}''');check('pause input clears pending jump and accumulator',page.evaluate('jbuf===0&&acc===0&&keys.size===0'))
 page.evaluate('''()=>{respawn(true);active=true;keys.add('KeyW');jbuf=.16;document.dispatchEvent(new Event('visibilitychange'));window.dispatchEvent(new Event('blur'))}''');check('blur stops simulation immediately',page.evaluate('!active&&jbuf===0&&keys.size===0&&!$("#menu").hidden'))
 page.locator('#sens').focus();page.keyboard.press('Shift+Tab');check('keyboard reverse focus wraps',page.evaluate('document.activeElement.id')=='restart');page.keyboard.press('Tab');check('keyboard forward focus wraps',page.evaluate('document.activeElement.id')=='sens')
 page.evaluate('''()=>{respawn(true);let original=g.drawArrays.bind(g);window.drawCount=0;g.drawArrays=(...args)=>{window.drawCount++;return original(...args)}}''');page.wait_for_timeout(18000);a=page.evaluate('drawCount');page.wait_for_timeout(1100);check('settled pause has no further draw calls',page.evaluate('drawCount')==a);page.select_option('#quality','0.6');page.wait_for_timeout(2200);check('quality change invalidates pause',page.evaluate('drawCount')>a)
 page.screenshot(path='skyline-v11-menu.png')
 # Context-loss test uses actual browser event and extension, if supported.
 page.evaluate('''()=>{let ext=g.getExtension('WEBGL_lose_context');if(ext)ext.loseContext();else canvas.dispatchEvent(new Event('webglcontextlost'))}''');page.wait_for_timeout(500);check('context-loss safe stop and visible recovery instructions',page.evaluate('contextLost&&!active&&$("#play").disabled&&$("#restart").disabled&&$("#message").textContent.includes("Reload")'))
 # New document to ensure no prior globals leak into next load.
 page.close();page=b.new_page(viewport={'width':600,'height':400},reduced_motion='reduce');page.on('pageerror',lambda e:errors.append(str(e)));page.on('request',lambda r:requests.append(r.url))
 load({'skyline-v3-best':'Infinity','skyline-v4-mastery':'2.5','skyline-v5-horizons':'-1','skyline-v6-flow':'NaN','skyline-v2-settings':'{"sens":"bad","vol":true,"reduced":"false","shadows":"false","quality":"oops"}'})
 check('malformed saves sanitized independently',page.evaluate('best===0&&masteryBest===0&&horizonsBest===0&&flowBest===0') and page.locator('#sens').input_value()=='1' and page.locator('#vol').input_value()=='0.45' and page.locator('#reduced').is_checked() and page.locator('#shadows').is_checked())
 check('short viewport menu scrolls within viewport',page.evaluate('''()=>{let a=document.querySelector('article'),r=a.getBoundingClientRect();return a.scrollHeight>a.clientHeight&&r.top>=0&&r.bottom<=innerHeight+1}'''))
 page.screenshot(path='skyline-v11-short-menu.png');page.close();page=b.new_page(viewport={'width':960,'height':600});page.on('pageerror',lambda e:errors.append(str(e)));page.on('request',lambda r:requests.append(r.url))
 load({},True);check('storage denial clearly surfaced without blocking play',page.evaluate('!$("#saveStatus").hidden&&!$("#play").disabled'));page.select_option('#quality','0.6');check('storage denial settings remain usable',page.locator('#quality').input_value()=='0.6');check('no runtime errors or external requests',not errors and not requests);print('RESULT',n,'0',flush=True);b.close()
