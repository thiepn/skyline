"""Actual WebGL2 startup fault injection; test-only instrumentation tracks handles."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import json,re
R=Path(__file__).parent
base=(R/'skyline3-rc1.html').read_text().replace("new URLSearchParams(location.search).get('test')","'1'").replace('respawn(true);requestAnimationFrame(frame);','respawn(true);')
args=['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',headless=False,args=args)
 for mode in ['corrupt-texture','corrupt-mesh','texture-allocation','buffer-allocation','shader-compile','index-failure','decode-compat','lifecycle']:
  page=b.new_page(viewport={'width':480,'height':360});errors=[];requests=[];page.on('pageerror',lambda e:errors.append(str(e)));page.on('request',lambda r:requests.append(r.url));html=base
  # Track created art resources and prove their handles are deleted in failure cases.
  anchor='const buffers=[],textures=[];let p=null;'
  assert html.count(anchor)==1
  html=html.replace(anchor,anchor+'window.artHandles06={buffers:[],textures:[],program:null};')
  html=html.replace('textures.push(t);g.bindTexture','textures.push(t);window.artHandles06.textures.push(t);g.bindTexture',1).replace('buffers.push(b);g.bindBuffer','buffers.push(b);window.artHandles06.buffers.push(b);g.bindBuffer',1).replace('p=program(vs,fs);const loc=', 'p=program(vs,fs);window.artHandles06.program=p;const loc=',1)
  if mode in ('corrupt-texture','corrupt-mesh'):
   i=html.index('const art30=prepareArt30(');j=html.index(');let removed30=0;',i);part=html[i:j]
   m=list(re.finditer(r'"'+('data' if mode=='corrupt-texture' else 'vertices')+r'":"([A-Za-z0-9+/=]+)"',part))[1];k=i+m.start(1);html=html[:k]+('A' if html[k]!='A' else 'B')+html[k+1:]
  if mode=='texture-allocation':html=html.replace('function tex(size,bytes){const t=g.createTexture();','function tex(size,bytes){const t=textures.length===2?null:g.createTexture();',1)
  if mode=='buffer-allocation':html=html.replace('function buffer(target,bytes){const b=g.createBuffer();','function buffer(target,bytes){const b=buffers.length===2?null:g.createBuffer();',1)
  if mode=='shader-compile':html=html.replace('p=program(vs,fs);','p=program(vs,fs+"\\nINVALID_SHADER");',1)
  if mode=='index-failure':html=html.replace('indexBuffer08=upload08(g.ELEMENT_ARRAY_BUFFER,mesh.indices);','throw Error("Injected index failure");',1)
  if mode=='decode-compat':html=html.replace('if(typeof Uint8Array.fromBase64==="function")','if(false)',1)
  page.set_content(html,wait_until='load',timeout=120000);page.select_option('#quality','0.6');page.uncheck('#shadows');page.evaluate('__skyline.render()');m=page.evaluate('__skyline.metrics()');assert m['sceneOK'] and page.evaluate('__skyline.gl()')==0,(mode,m)
  failed=mode in ['corrupt-texture','corrupt-mesh','texture-allocation','buffer-allocation','shader-compile']
  if failed:
   assert m['art30'] is None and m['totalVertices']==899742 and m['facingCount05']==0,(mode,m)
   assert page.evaluate('()=>{const h=window.artHandles06;return h.buffers.every(b=>!g.isBuffer(b))&&h.textures.every(t=>!g.isTexture(t))&&(!h.program||!g.isProgram(h.program));}'),mode
  else:
   assert m['art30'] and m['totalVertices']==750228 and m['facingCount05']==22,(mode,m)
   assert m['artStatus06']['decodedBytes']==13999824
   if mode=='index-failure':assert not m['runtime08']['indexed']
  if mode=='lifecycle':
   assert page.evaluate('()=>{const h=window.artHandles06;window.dispatchEvent(new PageTransitionEvent("pagehide",{persisted:true}));return h.buffers.every(b=>g.isBuffer(b))&&h.textures.every(t=>g.isTexture(t))&&g.isProgram(h.program)&&!runtime08.released;}')
   assert page.evaluate('()=>{const h=window.artHandles06;window.dispatchEvent(new PageTransitionEvent("pagehide",{persisted:false}));return h.buffers.every(b=>!g.isBuffer(b))&&h.textures.every(t=>!g.isTexture(t))&&!g.isProgram(h.program)&&runtime08.released;}')
  assert not errors,errors;assert not requests,requests
  print(json.dumps({'mode':mode,'status':m['artStatus06'],'nativeVertices':m['totalVertices'],'indexed':m['runtime08']['indexed'],'errors':errors,'requests':requests}),flush=True);page.close()
 b.close()
