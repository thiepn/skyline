"""Independent derivative integrity and collision-envelope verification."""
from pathlib import Path
import hashlib,json,base64,struct
import numpy as np
R=Path(__file__).resolve().parent
sha=lambda p: hashlib.sha256(p.read_bytes()).hexdigest()
assert sha(R/'rc1.html')=='95f36ad2158d6d98408323bf46874fe7d0c064739fe8397e7a6a7a2516e8202f'
assert sha(R/'skyline3-marina-r3.html')=='86087b5b1d21ebcef514fc85d8cd3f95f42d1cf836f51cdfa1c5e9e25d2cc57a'
assert (R/'collision-baseline.json').read_bytes()==(R/'collision.json').read_bytes()
coll=json.loads((R/'collision.json').read_text()); protected=[]
for s in coll['solids']:
    if s['tag']=='ferry':continue
    protected.append([s['a']-.65,s['y'] if s['tag']!='roof' else s['t']-.15,s['l']-.65,s['b']+.65,s['t']+3.1,s['r']+.65])
for f in coll['ferries']:protected.append([f['x']-f['amp']-2,f['y']-.35,f['z']-2,f['x']+f['amp']+2,f['y']+3.1,f['z']+2])
for chain in [coll['route'][:6],coll['branches'][:5]]:
    for a,b in zip(chain,chain[1:]):protected.append([min(a['x'],b['x'])-1.6,min(a['y'],b['y'])-.2,min(a['z'],b['z'])-1.6,max(a['x'],b['x'])+1.6,max(a['y'],b['y'])+3.4,max(a['z'],b['z'])+1.6])
raw=(R/'Marina_di_Aurelia_R4.glb').read_bytes(); assert raw[:4]==b'glTF';length=struct.unpack_from('<I',raw,12)[0];gltf=json.loads(raw[20:20+length]);binary=raw[28+length:]
assert len(raw)==struct.unpack_from('<I',raw,8)[0]
new=json.loads((R/'bundle-r4.json').read_text());old=json.loads((R/'bundle-unbaked-r4.json').read_text());report=json.loads((R/'replacement-report-r4.json').read_text());assert new['report']['source_sha256']==sha(R/'Marina_di_Aurelia_R4.glb')
assert new['textures']==old['textures'] and new['report']['objects']==old['report']['objects']
assert len(report['selected'])==len(report['accepted'])==10
bounds={}
for node in gltf['nodes']:
    if 'mesh' not in node:continue
    name=node['name'].split(' | ')[0]
    if not name.startswith('24_Legacy_'):continue
    p=gltf['meshes'][node['mesh']]['primitives'][0];acc=gltf['accessors'][p['attributes']['POSITION']];view=gltf['bufferViews'][acc['bufferView']];pos=np.frombuffer(binary,dtype='<f4',count=acc['count']*3,offset=view.get('byteOffset',0)+acc.get('byteOffset',0)).reshape(-1,3)
    t=np.array(node.get('matrix',np.eye(4).ravel()),dtype=float).reshape(4,4).T;assert np.allclose(t[:3,:3],np.eye(3));pos=pos+t[:3,3]
    k=int(name.split('_')[-1]);lo,hi=pos.min(0),pos.max(0)
    if k in bounds:lo=np.minimum(lo,bounds[k][0]);hi=np.maximum(hi,bounds[k][1])
    bounds[k]=(lo,hi)
for i in report['accepted']:
    lo,hi=bounds[i];assert not any(np.all(hi>=b[:3]) and np.all(lo<=b[3:]) for b in protected),i
    row=next(x for x in report['selected'] if x[0]==i);assert np.allclose((lo[[0,2]]+hi[[0,2]])/2,[row[1],row[2]],atol=.8)
seen={};triangles=ranges=0;geometry=0
for a,b in zip(old['groups'],new['groups']):
    assert a['name']==b['name'] and a['count']==b['count'] and a['tex']==b['tex']
    p=np.frombuffer(base64.b64decode(a['vertices']),dtype='<f4').reshape(-1,8);v=np.frombuffer(base64.b64decode(b['vertices']),dtype='<f4').reshape(-1,9)
    i=np.frombuffer(base64.b64decode(a['indices']),dtype='<u4').reshape(-1,3);j=np.frombuffer(base64.b64decode(b['indices']),dtype='<u4').reshape(-1,3)
    assert p.tobytes()==v[:,:8].copy().tobytes() and np.isfinite(v).all() and j.max()<len(v)
    assert np.allclose(np.linalg.norm(v[:,3:6],axis=1),1,atol=.002)
    assert np.all((v[:,8]>=np.float32(.32))&(v[:,8]<=1))
    sort=lambda x:x[np.lexsort((x[:,2],x[:,1],x[:,0]))].tobytes()
    assert sort(i)==sort(j)
    end=0
    for r in b['ranges']:
        assert r['start']==end and r['count']>0 and r['count']%3==0
        end+=r['count'];p=v[j.ravel()[r['start']:end],:3]
        assert np.array_equal(p.min(0),np.array(r['min'],dtype='f4')) and np.array_equal(p.max(0),np.array(r['max'],dtype='f4'));ranges+=1
    assert end==b['count'];triangles+=end//3;geometry+=v.nbytes+j.nbytes
    for row in v:
        k=row[:6].tobytes();x=row[8].tobytes();assert seen.setdefault(k,x)==x
assert triangles==new['report']['triangles'] and ranges==new['report']['spatial_ranges'] and geometry==new['report']['geometry_bytes']
for t in new['textures']:assert len(base64.b64decode(t['data']))==t['size']**2*4
print('PASS',triangles,'imported triangles;',ranges,'spatial ranges;',len(bounds),'protected outer replacements; unchanged pre-bake vertex attributes and triangle tuples; AO continuity; complete texture data; frozen collision and RC1 digests')
