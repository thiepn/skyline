"""Real WebGL2 and full physics-input campaign in Chromium; controlled storage adapter."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import json, hashlib, time
R=Path(__file__).parent
base=(R/'skyline4-aurelia.html').read_text()
# Expose the test interface without suppressing real storage writes, freeze only RAF.
base=base.replace('if(testMode)window.__sky4=','window.__sky4=').replace('updateHud();requestAnimationFrame(frame);','updateHud();')
source=(R/'test.js').read_text();cross=source[source.index('function cross('):source.index('function run()')]
args=['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']
def seeded(raw,store):
 return raw.replace('<body>','<body><script>window.__store='+json.dumps(store)+';Object.defineProperty(window,"localStorage",{configurable:true,get(){return {getItem:k=>window.__store[k]??null,setItem:(k,v)=>{window.__store[k]=String(v)}}}});</script>',1)
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',headless=False,args=args)
 page=b.new_page(viewport={'width':1100,'height':700});errors=[];requests=[];page.on('pageerror',lambda e:errors.append(str(e)));page.on('request',lambda r:requests.append(r.url));legacy={'skyline-v3-best':'15.2','skyline-v4-mastery':'4','skyline-v2-settings':'{"sens":"1.0","quality":"0.8","sound":false}'}
 page.set_content(seeded(base,legacy),wait_until='load',timeout=120000);page.evaluate("()=>{window.cross4="+cross.strip()+";}");page.evaluate('__sky4.render()');assert page.evaluate('__sky4.metrics().gl')==0
 # Verify temporal stability with exact camera/time and framebuffer.
 a=page.locator('#scene').screenshot();page.evaluate('__sky4.render()');c=page.locator('#scene').screenshot();assert a==c,'static canvas changed';print('PASS static scene pixel-stable, sha256',hashlib.sha256(a).hexdigest(),flush=True)
 # Actual input-driven physical jumps, with no intermediate position edits.
 for i in range(6):
  a=page.evaluate('i=>{__sky4.travel(i);const q=__sky4.q,d=__sky4.world.districts[i];let start=q.p.elapsed;for(let j=1;j<=35;j++)cross4(q,d.route[j-1],d.route[j]);return {district:d.name,stages:q.p.stages[i],time:q.p.elapsed-start};}',i);assert a['stages']==6,a;print('MID',a,flush=True)
  page.evaluate('()=>{const q=__sky4.q,d=__sky4.world.districts[q.p.active],s=d.route[35],n=d.route[36];q.yaw=Math.atan2(n.x-s.x,-(n.z-s.z));q.pitch=-.10;document.getElementById("menu").hidden=true;showHud(true);updateHud();drawMap(document.getElementById("minimap"),true);__sky4.render();}')
  page.screenshot(path=str(R/f'district-{i}.png'));assert page.evaluate('__sky4.metrics().gl')==0
  a=page.evaluate('i=>{const q=__sky4.q,d=__sky4.world.districts[i];for(let j=36;j<d.route.length;j++)cross4(q,d.route[j-1],d.route[j]);return {district:d.name,stages:q.p.stages[i],total:q.p.elapsed,jumps:q.stats.jumps};}',i);assert a['stages']==12,a;print('DONE',a,flush=True)
 state=page.evaluate('__sky4.q.p');assert state['complete'] and state['stages']==[12]*6 and 530<state['elapsed']<560;print('PASS full browser campaign',json.dumps(state),flush=True)
 page.evaluate('()=>{document.getElementById("menu").hidden=false;showHud(false);updateHud();__sky4.render();}');page.screenshot(path=str(R/'complete.png'));page.click('#openMap');page.screenshot(path=str(R/'completed-map.png'));page.click('#closeMap');assert page.locator('#play').inner_text()=='Explore Aurelia'
 # Re-enter the starting district after completion and physically move; the completion time freezes.
 page.evaluate('()=>{__sky4.travelEntry(0);const q=__sky4.q,x=q.x,t=q.p.elapsed;for(let j=0;j<20;j++)__sky4.step({f:1});if(!(q.x>x+.2&&q.p.elapsed===t&&q.p.complete))throw Error("Free exploration failed");__sky4.save();}');print('PASS free exploration and entry replay',flush=True)
 store=page.evaluate('window.__store');assert all(store[k]==v for k,v in legacy.items());assert json.loads(store['skyline-v4-campaign-1'])['complete'];page.close()
 # Recreate document with values written by actual game functions, verify resume.
 page=b.new_page(viewport={'width':900,'height':600});page.on('pageerror',lambda e:errors.append(str(e)));page.on('request',lambda r:requests.append(r.url));page.set_content(seeded(base,store),wait_until='load',timeout=120000);assert page.evaluate('__sky4.q.p.complete && __sky4.q.p.stages.every(v=>v===12)');assert page.locator('#play').inner_text()=='Explore Aurelia';assert page.evaluate('__sky4.q.p.best')==state['best'];print('PASS controlled save/reload and legacy key isolation',flush=True)
 # Skill map buttons lead to actual accessible skill courtyards.
 page.click('#openMap');page.locator('#districtList .district-row').first.get_by_role('button',name='Skill',exact=True).click();assert page.evaluate('__sky4.q.skillVisit')==0;page.evaluate('()=>{document.getElementById("menu").hidden=true;showHud(true);updateHud();__sky4.render();}');page.screenshot(path=str(R/'skill-court.png'));assert page.evaluate('__sky4.metrics().gl')==0
 print('PASS skill travel',flush=True);assert not errors,errors;assert not requests,requests;print('PASS zero page errors/network requests',flush=True);b.close()
