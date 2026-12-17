"""Verify the complete derivative asset contract, with no lossy geometry changes."""
from pathlib import Path
import base64,json,hashlib
import numpy as np
R=Path(__file__).resolve().parent
old=json.loads((R/'bundle.json').read_text());new=json.loads((R/'bundle-r3.json').read_text())
assert old['textures']==new['textures']
assert old['report']['objects']==new['report']['objects'] and old['report']['omitted']==new['report']['omitted']
assert len(old['groups'])==len(new['groups'])==28
seen={};nr=nt=0
for a,b in zip(old['groups'],new['groups']):
    assert a['name']==b['name'] and a['count']==b['count'] and a['tex']==b['tex'] and a['metal']==b['metal'] and a['color']==b['color']
    v=np.frombuffer(base64.b64decode(a['vertices']),dtype='<f4').reshape(-1,8)
    q=np.frombuffer(base64.b64decode(b['vertices']),dtype='<f4').reshape(-1,9)
    assert v.tobytes()==q[:,:8].copy().tobytes() and np.isfinite(q).all()
    assert np.all((q[:,8]>=np.float32(.32))&(q[:,8]<=1))
    for row in q:
        k=row[:6].tobytes(); x=row[8].tobytes(); assert seen.setdefault(k,x)==x
    i=np.frombuffer(base64.b64decode(a['indices']),dtype='<u4').reshape(-1,3)
    j=np.frombuffer(base64.b64decode(b['indices']),dtype='<u4').reshape(-1,3)
    sort=lambda x:x[np.lexsort((x[:,2],x[:,1],x[:,0]))].tobytes()
    assert sort(i)==sort(j)
    end=0
    for r in b['ranges']:
        assert r['start']==end and r['count']>0 and r['count']%3==0
        end+=r['count'];p=q[j.ravel()[r['start']:end],:3]
        assert np.array_equal(p.min(0),np.array(r['min'],dtype='f4')) and np.array_equal(p.max(0),np.array(r['max'],dtype='f4'));nr+=1
    assert end==b['count'];nt+=end//3
assert nr==new['report']['spatial_ranges'] and nt==61584
assert (R/'collision.json').read_bytes()==(R/'collision-baseline.json').read_bytes()
assert hashlib.sha256((R/'rc1.html').read_bytes()).hexdigest()=='95f36ad2158d6d98408323bf46874fe7d0c064739fe8397e7a6a7a2516e8202f'
print(f'PASS {nt} ordered triangle tuples (multiset), {nr} complete spatial ranges, original UV/normal/position bytes, textures, material identity, collision capture, shared AO seams and RC1 checksum')
