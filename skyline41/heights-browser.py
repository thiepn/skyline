from pathlib import Path
from playwright.sync_api import sync_playwright
import json, hashlib
R=Path(__file__).parent
base=(R/'skyline4-heights.html').read_text().replace('if(testMode)window.__sky4=','window.__sky4=').replace('updateHud();requestAnimationFrame(frame);','updateHud();')
s=(R/'test.js').read_text();cross=s[s.index('function cross('):s.index('function run()')];s=(R/'climbs-test.js').read_text();climb=s[s.index('function climbEdge('):s.index('const q=player(world);')]
args=['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']
def seeded(raw,store):return raw.replace('<body>','<body><script>window.__store='+json.dumps(store)+';Object.defineProperty(window,"localStorage",{configurable:true,get(){return {getItem:k=>window.__store[k]??null,setItem:(k,v)=>{window.__store[k]=String(v)}}}});</script>',1)
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',headless=False,args=args)
 errors=[];requests=[];page=b.new_page(viewport={'width':1100,'height':700});page.on('pageerror',lambda e:errors.append(str(e)));page.on('request',lambda r:requests.append(r.url));legacy={'skyline-v4-campaign-1':json.dumps({'version':1,'stages':[3,0,0,0,0,0],'discoveries':[0],'skills':[0],'active':0,'checkpoint':999999,'elapsed':24,'falls':0,'best':None,'complete':False}),'skyline-v3-best':'15.2','skyline-v2-settings':'{"sens":"1.0","quality":"0.8","sound":false}'}
 page.set_content(seeded(base,legacy),wait_until='load',timeout=120000);page.evaluate('()=>{window.cross='+cross+';window.climbEdge='+climb+';}');assert page.evaluate('__sky4.q.p.stages[0]===3 && __sky4.q.p.discoveries[0]===0 && __sky4.q.p.skills[0]===0 && __sky4.q.p.summits.length===0');print('PASS old save migration',flush=True)
 page.click('#openMap');assert page.locator('.climb-button').count()==18;page.screenshot(path=str(R/'heights-map.png'));page.locator('[data-climb="0"]').click();assert page.evaluate('__sky4.q.p.explore===0');assert page.locator('#play').inner_text()=='Continue climb'
 for i in range(18):
  st=page.evaluate('i=>{__sky4.travelExpedition(i);const q=__sky4.q,e=__sky4.world.expeditions[i],start=q.p.elapsed;for(let j=1;j<e.route.length;j++)climbEdge(q,e.route[j-1],e.route[j]);return {id:i,name:e.name,time:q.p.elapsed-start,summit:q.p.summits.includes(i),height:q.y};}',i);assert st['summit'],st;print('SUMMIT',st,flush=True)
  if i in (0,5,8,11,12,17):
   page.evaluate('()=>{const q=__sky4.q,e=__sky4.world.expeditions[q.p.explore];q.yaw=Math.atan2(-q.x,q.z);q.pitch=-.22;document.getElementById("menu").hidden=true;showHud(true);updateHud();drawMap(document.getElementById("minimap"),true);__sky4.render();}')
   page.screenshot(path=str(R/f'summit-{i}.png'));assert page.evaluate('__sky4.metrics().gl')==0
 # Physical cross-route travel, no position edits during edge traversals.
 page.evaluate('()=>{const q=__sky4.q,b=__sky4.world.skybridges[0],e=__sky4.world.expeditions[b.from];__sky4.travelExpedition(e.id);for(let i=1;i<=b.route[0].climbIndex;i++)climbEdge(q,e.route[i-1],e.route[i]);for(let i=1;i<b.route.length;i++)cross(q,b.route[i-1],b.route[i]);if(q.p.explore!==b.to||!q.p.discoveries.includes(b.route[Math.floor(b.route.length/2)].discovery))throw Error("Bridge progression failed");__sky4.save();}');print('PASS bridge discovery and expedition transition',flush=True)
 state=page.evaluate('__sky4.q.p');assert state['summits']==list(range(18)) and state['stages']==[3,0,0,0,0,0];assert page.evaluate('__sky4.metrics().gl')==0
 page.evaluate('()=>{showHud(false);document.getElementById("menu").hidden=false;updateHud();__sky4.render();}');page.screenshot(path=str(R/'heights-complete.png'))
 store=page.evaluate('window.__store');assert all(store[k]==v for k,v in legacy.items() );assert json.loads(store['skyline-v4-heights-1'])['summits']==list(range(18));page.close()
 page=b.new_page(viewport={'width':900,'height':600});page.on('pageerror',lambda e:errors.append(str(e)));page.on('request',lambda r:requests.append(r.url));page.set_content(seeded(base,store),wait_until='load',timeout=120000);assert page.evaluate('__sky4.q.p.summits.length===18 && __sky4.q.p.explore!==null && currentRoof(__sky4.q).id===__sky4.q.p.exploreCheckpoint');assert page.locator('#menuSummits').inner_text()=='18/18';print('PASS reload adapter summit checkpoint, all original relay/discovery/skill data retained',flush=True)
 assert not errors,errors;assert not requests,requests;print('PASS zero page errors/network requests',flush=True);b.close()
