"""Phase 03 derivative of pinned Phase 02. No changes to the simulation or source GLB."""
from pathlib import Path
import base64, hashlib, json, shutil, tempfile, subprocess, sys
import numpy as np
import vtk
from vtk.util.numpy_support import numpy_to_vtk, numpy_to_vtkIdTypeArray
R=Path(__file__).resolve().parent
sha=lambda p: hashlib.sha256(p.read_bytes()).hexdigest()
assert sha(R/'skyline3-marina.html')=='52ecdbade36bf2faa963fc8d61898c9fa18c6d7a4867d66f82fc3bb3faac9c8a'
assert sha(R/'bundle.json')=='15dcf3a4a14974572f85554511a6c8e3f245cedf00af209c7af4188321de0893'
assert sha(R/'rc1.html')=='95f36ad2158d6d98408323bf46874fe7d0c064739fe8397e7a6a7a2516e8202f'
b64=lambda a:base64.b64encode(a.tobytes()).decode()
bundle=json.loads((R/'bundle.json').read_text())
meshes=[]; indices=[]; offset=0
for m in bundle['groups']:
    v=np.frombuffer(base64.b64decode(m['vertices']),dtype='<f4').reshape(-1,8)
    i=np.frombuffer(base64.b64decode(m['indices']),dtype='<u4').reshape(-1,3)
    assert np.isfinite(v).all() and i.max()<len(v)
    meshes.append((v,i)); indices.append(i.astype(np.int64)+offset);offset+=len(v)
# Actual triangle visibility bake using the original imported meshes, not image-space noise.
p=np.concatenate([v[:,:3] for v,i in meshes]); tri=np.concatenate(indices)
points=vtk.vtkPoints();points.SetData(numpy_to_vtk(p,deep=True));cells=vtk.vtkCellArray();cells.SetData(numpy_to_vtkIdTypeArray(np.arange(0,3*len(tri)+1,3,dtype=np.int64),deep=True),numpy_to_vtkIdTypeArray(tri.ravel(),deep=True));poly=vtk.vtkPolyData();poly.SetPoints(points);poly.SetPolys(cells)
locator=vtk.vtkStaticCellLocator();locator.SetDataSet(poly);locator.BuildLocator()
# Identical positions/normals (including UV seams) receive identical baked visibility.
keys=np.concatenate([v[:,:6] for v,i in meshes]); unique,inv=np.unique(keys,axis=0,return_inverse=True)
visibility=np.empty(len(unique),dtype=np.float32); t=vtk.reference(0.);sub=vtk.reference(0);cell=vtk.reference(0);hit=[0.,0.,0.];pc=[0.,0.,0.]
for j,row in enumerate(unique):
    pos=row[:3].astype(float); n=row[3:6].astype(float);n/=max(np.linalg.norm(n),1e-8)
    axis=np.array([0.,1.,0.]) if abs(n[1])<.9 else np.array([1.,0.,0.]);u=np.cross(n,axis);u/=max(np.linalg.norm(u),1e-8);v=np.cross(n,u)
    start=pos+n*.035; blocked=0.
    for k in range(8):
        z=np.sqrt((k+.5)/8);a=k*2.399963229728653;d=n*z+(u*np.cos(a)+v*np.sin(a))*np.sqrt(1-z*z)
        if locator.IntersectWithLine(start,start+d*3.0,1e-5,t,hit,pc,sub,cell): blocked+=max(0.,1-float(t))**.75
    visibility[j]=max(.32,1-.80*blocked/8)
    if j%20000==0:print('AO vertices',j,len(unique),flush=True)
vis=visibility[inv];offset=0; groups=0; gpu=0
for m,(v,i) in zip(bundle['groups'],meshes):
    ao=vis[offset:offset+len(v)];offset+=len(v)
    # Stable material index buffer, partitioned by centroid. Bounds cover complete triangles.
    center=v[i,:3].mean(axis=1);grid=np.floor(center[:,[0,2]]/24).astype(int)
    if len(i)<600:grid[:]=0
    order=np.lexsort((grid[:,1],grid[:,0]));ordered=i[order];g=grid[order];splits=np.r_[0,np.flatnonzero(np.any(g[1:]!=g[:-1],axis=1))+1,len(i)]
    ranges=[]
    for lo,hi in zip(splits[:-1],splits[1:]):
        q=v[ordered[lo:hi],:3].reshape(-1,3);ranges.append(dict(start=int(lo)*3,count=int(hi-lo)*3,min=q.min(0).tolist(),max=q.max(0).tolist()))
    data=np.column_stack([v,ao]).astype('<f4');m['vertices']=b64(data);m['indices']=b64(ordered.astype('<u4'));m['ranges']=ranges;groups+=len(ranges);gpu+=data.nbytes+ordered.nbytes
    # Source maps contain absolute roughness and zero blue. Preserve authored scalar metallic.
    if m['tex'][2]>=0:m['rough']=1.0
    m['glass']=int(m['name'] in ('Deep window glass','Lighthouse lens'))
    m['leaf']=int('leaf' in m['name'].lower() or m['name'] in ('Pine light','Bougainvillea'))
bundle['report'].update(geometry_bytes=gpu,ao_vertices=len(unique),ao_rays=len(unique)*8,ao_min=float(visibility.min()),ao_mean=float(visibility.mean()),spatial_ranges=groups)
# Generate the same RC1-derived build using the exact Phase 02 builder in a temporary directory.
with tempfile.TemporaryDirectory() as tmp:
    D=Path(tmp)
    for name in ['rc1.html','build.py']:shutil.copyfile(R/name,D/name)
    (D/'bundle.json').write_text(json.dumps(bundle,separators=(',',':')))
    (D/'renderer.js').write_text((R/'renderer31.js').read_text())
    build=(D/'build.py').read_text();anchor='for(const [x,z,w,d] of scenicFootings30)box(x,-27,z,w+.15,4,d+.15,[.63,.57,.45]);'
    assert build.count(anchor)==1
    # Connect outer legacy houses into two continuous low-lying waterfront terraces.
    build=build.replace(anchor,anchor+'''\nfor(const side of [-1,1]){const xx=side*57;box(xx,-30,-15,24,6.65,78,paint07(0,[.61,.56,.46]));box(xx,-23.35,-15,24.5,.20,78.5,paint07(3,[.73,.67,.54]));box(side*47,-27,-15,2.1,3.55,78.5,paint07(0,[.66,.61,.52]));for(let zz=-50;zz<=20;zz+=7){box(side*45.9,-27,zz,.42,3.55,.65,paint07(0,[.60,.55,.44]));}}''')
    (D/'build.py').write_text(build);subprocess.run([sys.executable,str(D/'build.py')],check=True)
    html=(D/'skyline3-marina.html').read_text()
    def once(a,b):
        global html
        assert html.count(a)==1,a[:100];html=html.replace(a,b,1)
    once('MARINA ART PREVIEW','MARINA · COASTAL REFINEMENT')
    (R/'skyline3-marina-r3.html').write_text(html)
(R/'bundle-r3.json').write_text(json.dumps(bundle,separators=(',',':')))
(R/'refine-report.json').write_text(json.dumps(bundle['report'],indent=2));print(json.dumps(bundle['report'],indent=2),flush=True)
