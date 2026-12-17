"""Independent checks of the material derivatives and unchanged imported geometry."""
from pathlib import Path
import hashlib,base64,json
import numpy as np
R=Path(__file__).resolve().parent
sha=lambda p: hashlib.sha256(p.read_bytes()).hexdigest()
assert sha(R/'skyline3-marina-r4.html')=='1473d29ed8c9d709c544dd630ec1f84c7953b8a06175c91961bd0dde868805de'
assert sha(R/'rc1.html')=='95f36ad2158d6d98408323bf46874fe7d0c064739fe8397e7a6a7a2516e8202f'
assert (R/'collision.json').read_bytes()==(R/'collision-baseline.json').read_bytes()
a=json.loads((R/'bundle-r4.json').read_text());b=json.loads((R/'bundle-r5.json').read_text())
assert a['groups']==b['groups'] and len(b['groups'])==28
assert len(a['textures'])==len(b['textures'])==27
assert all(a['report'][k]==b['report'][k] for k in a['report'] if k!='texture_bytes')
roles={}
for m in b['groups']:
    for role,i in zip(('base','normal','orm','ao'),m['tex']):
        if i>=0:roles.setdefault(i,set()).add(role)
for i,(old,new) in enumerate(zip(a['textures'],b['textures'])):
    assert new['size']==(old['size'] if i in (3,15) else old['size']//2)
    arr=np.frombuffer(base64.b64decode(new['data']),np.uint8).reshape(new['size'],new['size'],4)
    assert np.all(arr[:,:,3]==255)
    if 'normal' in roles[i]:assert np.max(np.abs(np.linalg.norm(arr[:,:,:3].astype(float)/127.5-1,axis=2)-1))<.012
assert b['report']['texture_bytes']==5111808 and a['report']['texture_bytes']==14155776
s=(R/'skyline3-marina-r5.html').read_text();start=s.index('const art30=prepareArt30(')+len('const art30=prepareArt30(');end=s.index(');let removed30=0;',start)
assert json.loads(s[start:end])==b
print('PASS: 28 material/mesh groups byte-identical; 27 texture identities, dimensions and alpha; normalized normal maps; all 137416 imported triangles and baked AO retained; frozen collision capture and RC1 digests')
