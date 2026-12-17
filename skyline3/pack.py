"""Convert the checksum-pinned R2 GLB to a self-contained native renderer bundle."""
import base64, hashlib, io, json, struct, sys
from pathlib import Path
import numpy as np
from PIL import Image
ROOT=Path(__file__).parent
p=ROOT/'Marina_di_Aurelia.glb'; raw=p.read_bytes()
assert hashlib.sha256(raw).hexdigest()=='9e5af47f1a53024d6a84fdf5b5d5da31d27cec7ae52c9e02737b8dc788644525'
n=struct.unpack_from('<I',raw,12)[0]; d=json.loads(raw[20:20+n]); binary=raw[28+n:]
def view(i):
 v=d['bufferViews'][i]; o=v.get('byteOffset',0);return binary[o:o+v['byteLength']]
def acc(i):
 a=d['accessors'][i]; dt={5126:'<f4',5125:'<u4',5123:'<u2'}[a['componentType']]; k={'VEC3':3,'VEC2':2,'SCALAR':1}[a['type']];assert 'byteStride' not in d['bufferViews'][a['bufferView']];return np.frombuffer(view(a['bufferView']),dtype=dt,count=a['count']*k,offset=a.get('byteOffset',0)).reshape(-1,k)
def b64(b):return base64.b64encode(b).decode()
coll=json.loads((ROOT/'collision.json').read_text()); protected=[]
for s in coll['solids']:
 if s['tag']=='ferry':continue
 protected.append([s['a']-.65,s['y'] if s['tag']!='roof' else s['t']-.15,s['l']-.65,s['b']+.65,s['t']+3.1,s['r']+.65])
for f in coll['ferries']:protected.append([f['x']-f['amp']-2,f['y']-.35,f['z']-2,f['x']+f['amp']+2,f['y']+3.1,f['z']+2])
# Protect the free air between main/branch platforms as well as standing volumes.
for chain in [coll['route'][:6],coll['branches'][:5]]:
 for a,b in zip(chain,chain[1:]):protected.append([min(a['x'],b['x'])-1.6,min(a['y'],b['y'])-.2,min(a['z'],b['z'])-1.6,max(a['x'],b['x'])+1.6,max(a['y'],b['y'])+3.4,max(a['z'],b['z'])+1.6])
parts={}; omitted=[]; kept=[]; nodes={}
for node in d['nodes']:
 if 'mesh' not in node:continue
 name=node['name'].split(' | ')[0]; prim=d['meshes'][node['mesh']]['primitives'][0]; A=prim['attributes']; P=acc(A['POSITION']).copy(); N=acc(A['NORMAL']); U=acc(A['TEXCOORD_0']); I=acc(prim['indices']).reshape(-1,3)
 T=np.array(node.get('matrix',np.eye(4).T.ravel()),dtype=float).reshape(4,4).T;assert np.allclose(T[:3,:3],np.eye(3));P+=T[:3,3].astype('f4'); nodes.setdefault(name,[]).append((prim['material'],P,N,U,I))
for name,meshes in nodes.items():
 if name=='00_Sea':omitted.append([name,'native sea retained']);continue
 route=name.startswith(('10_Route_','11_Branch_'))
 if not route:
  # Whole scenic objects are rejected if their bounds intersect standing/traversal air.
  lo=np.min([p.min(0) for _,p,_,_,_ in meshes],0); hi=np.max([p.max(0) for _,p,_,_,_ in meshes],0)
  if any(np.all(hi>=b[:3]) and np.all(lo<=b[3:]) for b in protected):omitted.append([name,'protected traversal envelope']);continue
 else:
  ix=int(name.split('_')[-1]); roof=(coll['route'] if name.startswith('10') else coll['branches'])[ix]['y']
 for m,P,N,U,I in meshes:
  if route:
   # Keep RC1 roof deck and all visible route cues. Only import the lower facade.
   low=np.max(P[I,1],axis=1)<roof-.12
   # Remove lower facade triangles intruding into other standing or ferry volumes.
   bounds_min=P[I].min(axis=1);bounds_max=P[I].max(axis=1)
   owner=(coll['route'] if name.startswith('10') else coll['branches'])[ix]
   own=[owner['x']-owner['w']/2-.65,roof-.15,owner['z']-owner['d']/2-.65,owner['x']+owner['w']/2+.65,roof+3.1,owner['z']+owner['d']/2+.65]
   for b in protected:
    if np.allclose(b,own):continue
    low &= ~(np.all(bounds_max>=b[:3],axis=1)&np.all(bounds_min<=b[3:],axis=1))
   # Main route deck uses the R2 authored top UVs, 7 mm above the frozen deck.
   # Preserve native branch color and all original markings (above 7 mm).
   deck=(name.startswith('10') and d['materials'][m]['name']=='Travertine paving')
   top=np.all(np.abs(P[I,1]-roof)<.0001,axis=1) if deck else np.zeros(len(I),bool)
   if np.any(top):
    q=P.copy();q[np.unique(I[top]),1]+=.007
    a=np.concatenate([q,N,U],axis=1).astype('<f4');parts.setdefault(m,[]).append(a[I[top]].reshape(-1,8))
   I=I[low]
  if not len(I):continue
  # Reindex exact position, normal, UV tuples per material; preserve all face order.
  a=np.concatenate([P,N,U],axis=1).astype('<f4');parts.setdefault(m,[]).append(a[I].reshape(-1,8))
 kept.append(name)
textures=[]; tex_lookup={}
def texture(info,kind):
 if not info:return -1
 i=d['textures'][info['index']]['source'];size=256 if kind=='base' else 128
 im=Image.open(io.BytesIO(view(d['images'][i]['bufferView']))).convert('RGBA').resize((size,size),Image.Resampling.LANCZOS);b=im.tobytes();key=(size,hashlib.sha256(b).hexdigest())
 if key not in tex_lookup:tex_lookup[key]=len(textures);textures.append({'size':size,'data':b64(b)})
 return tex_lookup[key]
groups=[]; total=0; gpu=0
for m,arrays in sorted(parts.items()):
 a=np.concatenate(arrays);_,first,inv=np.unique(a.view('<u4'),axis=0,return_index=True,return_inverse=True);v=a[first];idx=inv.astype('<u4'); mat=d['materials'][m];pbr=mat['pbrMetallicRoughness']; t=[texture(pbr.get('baseColorTexture'),'base'),texture(mat.get('normalTexture'),'normal'),texture(pbr.get('metallicRoughnessTexture'),'orm'),texture(mat.get('occlusionTexture'),'orm')]
 groups.append(dict(name=mat['name'],color=pbr.get('baseColorFactor',[1,1,1,1])[:3],rough=pbr.get('roughnessFactor',1),metal=pbr.get('metallicFactor',1),tex=t,vertices=b64(v.tobytes()),indices=b64(idx.tobytes()),count=len(idx)));total+=len(idx)//3;gpu+=v.nbytes+idx.nbytes
report=dict(source_sha256=hashlib.sha256(raw).hexdigest(),objects=kept,omitted=omitted,triangles=total,groups=len(groups),texture_count=len(textures),geometry_bytes=gpu,texture_bytes=sum(t['size']**2*4 for t in textures))
(ROOT/'bundle.json').write_text(json.dumps({'groups':groups,'textures':textures,'report':report},separators=(',',':')));(ROOT/'pack-report.json').write_text(json.dumps(report,indent=2));print(json.dumps(report,indent=2))
