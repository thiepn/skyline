from pathlib import Path
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=__import__('os').environ.get('CHROMIUM_PATH','/usr/bin/chromium'),headless=False,args=['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
 page=b.new_page(viewport={'width':960,'height':600});errors=[];requests=[];page.on('pageerror',lambda e: errors.append(str(e)));page.on('request',lambda r:requests.append(r.url))
 src=Path('./skyline-v11.html').read_text().replace("new URLSearchParams(location.search).get('test')","'1'").replace('</script>','window.__audioProbe=()=>({state:audio?.state,ambient:!!ambGain,wind:!!windGain,volume:master?.gain.value});</script>')
 page.set_content(src,wait_until='load',timeout=20000);page.select_option('#quality','0.6');page.wait_for_timeout(1200)
 print('initial',page.evaluate('!!window.__skyline'),errors,flush=True)
 page.click('#play');page.wait_for_timeout(1000);print('start',page.evaluate('document.pointerLockElement===document.querySelector("canvas")'),flush=True)
 before=page.evaluate('__skyline.state()');page.keyboard.down('w');page.keyboard.down('Shift');page.wait_for_timeout(1200);page.keyboard.up('w');page.keyboard.up('Shift');after=page.evaluate('__skyline.state()');print('moved',before['z'],after['z'],flush=True)
 page.keyboard.press('p');page.wait_for_timeout(500);print('paused',page.evaluate('!document.querySelector("#menu").hidden'),flush=True);t=page.evaluate('__skyline.state().elapsed');page.wait_for_timeout(400);print('paused timer unchanged',t==page.evaluate('__skyline.state().elapsed'),flush=True)
 page.click('#play');page.wait_for_timeout(1000);print('resumed',page.evaluate('document.pointerLockElement===document.querySelector("canvas")'),flush=True);print('audio',page.evaluate('__audioProbe()'),flush=True)
 page.keyboard.press('p');page.wait_for_timeout(500);print('errors',errors,'requests',requests,flush=True);b.close()
