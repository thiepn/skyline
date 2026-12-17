"""Controlled storage adapter: real game read/write/finish functions, not browser-origin persistence."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import json
R=Path(__file__).parent
args=['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']
initial={'skyline-v3-best':'55.5','skyline-v4-mastery':'2','skyline-v5-horizons':'1','skyline-v6-flow':'1','skyline-v2-settings':json.dumps({'sens':'1.4','vol':'0.3','quality':'0.6','shadows':False,'reduced':True})}
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',headless=False,args=args)
 for mode in ['write','read','denied']:
  page=b.new_page(viewport={'width':480,'height':360});errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
  html=(R/('rc1.html' if mode=='read' else 'skyline3-rc1.html')).read_text();html=html.replace("if(new URLSearchParams(location.search).get('test')==='1')window.__skyline=","window.__skyline=").replace('respawn(true);requestAnimationFrame(frame);','respawn(true);')
  # Disable the test-mode write suppression by leaving the real testMode expression unchanged.
  seed=initial if mode!='read' else saved
  inject='<script>const store06='+json.dumps(seed)+';Object.defineProperty(window,"localStorage",{configurable:true,get(){'+('throw new Error("denied");' if mode=='denied' else 'return {getItem:k=>store06[k]??null,setItem:(k,v)=>{store06[k]=String(v)}};')+'}});</script>'
  html=html.replace('<script>',inject+'<script>',1)
  page.set_content(html,wait_until='load',timeout=120000)
  if mode=='denied':assert page.locator('#saveStatus').is_visible();page.select_option('#quality','0.6');page.evaluate('__skyline.render()')
  else:
   state=page.evaluate('__skyline.state()');assert state['best']==(55.5 if mode=='write' else 42.25) and state['masteryBest']==(2 if mode=='write' else 3),state
   assert page.input_value('#quality')==('0.6' if mode=='write' else '0.8')
   if mode=='write':
    page.select_option('#quality','0.8');page.evaluate('()=>{elapsed=42.25;collected=new Set([1,2,3]);discovered=new Set([1,2]);flowDone=new Set([0,1]);finish();}');saved=page.evaluate('store06');assert saved['skyline-v3-best']=='42.25' and saved['skyline-v4-mastery']=='3' and saved['skyline-v5-horizons']=='2' and saved['skyline-v6-flow']=='2';assert json.loads(saved['skyline-v2-settings'])['quality']=='0.8'
   else:assert state['horizonsBest']==2 and state['flowBest']==2
  assert not errors,errors;print(json.dumps({'mode':mode,'state':page.evaluate('__skyline.state()'),'errors':errors}),flush=True);page.close()
 b.close()
