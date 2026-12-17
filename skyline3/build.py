"""Deterministic opt-in preview. RC1 simulation and previous build are untouched."""
from pathlib import Path
import hashlib,json
R=Path(__file__).parent
s=(R/'rc1.html').read_text()
assert hashlib.sha256(s.encode()).hexdigest()=='95f36ad2158d6d98408323bf46874fe7d0c064739fe8397e7a6a7a2516e8202f'
def once(a,b):
 global s
 assert s.count(a)==1,a[:100];s=s.replace(a,b,1)
once('function tiledHouse(x,z,w,d,h,style){','const scenicFootings30=[];function tiledHouse(x,z,w,d,h,style){if(Math.abs(x)>=48&&z>=-50)scenicFootings30.push([x,z,w,d]);')
once('function roof(x,z,y,w,d,branch=false){','const roofSpans30=[];function roof(x,z,y,w,d,branch=false){const start30=vertices.length;')
once('return{x,z,y,w,d}}','roofSpans30.push({start:start30,end:vertices.length,x,z,y,w,d});return{x,z,y,w,d}}')
# Only replace below-deck legacy facade spans and visual-only waterfront assets, after successful GPU setup.
anchor='const totalVertices=vertices.length/6;'
code=(R/'renderer.js').read_text()+'\nconst art30=prepareArt30('+ (R/'bundle.json').read_text()+');let removed30=0;\n'+'''if(art30){const drop=new Uint8Array(vertices.length/18);const mark=(a,b)=>{for(let i=a/18;i<b/18;i++)drop[i]=1;};
const selected30=new Set([...route.slice(0,5),...branches.slice(0,4)].map(p=>p.x+','+p.z));
for(const r of roofSpans30)if(selected30.has(r.x+','+r.z))for(let i=r.start;i<r.end;i+=18)if(Math.max(vertices[i+1],vertices[i+7],vertices[i+13])<r.y-.13)drop[i/18]=1;
for(const a of assetSpans07)if(a.kind!=='sailboat'&&Math.abs(a.pivot[0])<48&&a.pivot[2]>=-45)mark(a.start*18,a.end*18);
mark(marinaStart,marinaEnd);
let write=0;const ids=new Map();for(let i=0;i<drop.length;i++){if(drop[i]){removed30+=3;continue;}const id=triangleMaterials07.get(i);if(id!==undefined)ids.set(write/18,id);for(let k=0;k<18;k++)vertices[write++]=vertices[i*18+k];}vertices.length=write;triangleMaterials07.clear();for(const [k,v] of ids)triangleMaterials07.set(k,v);
// Ground surviving legacy scenic houses near the new shoreline; no collider tags.
for(const [x,z,w,d] of scenicFootings30)box(x,-27,z,w+.15,4,d+.15,[.63,.57,.45]);
}\n'''
once(anchor,code+anchor)
once('drawStatic08(0,totalVertices);g.disableVertexAttribArray(loc);','drawStatic08(0,totalVertices);if(art30)art30.drawDepth(loc);g.disableVertexAttribArray(loc);')
once('g.enable(g.DEPTH_TEST);g.depthFunc(g.LEQUAL);g.depthMask(false);g.useProgram(sky);','if(art30){g.disableVertexAttribArray(pa);g.disableVertexAttribArray(ca);g.disableVertexAttribArray(na);art30.draw(vp,[x,eye,z],q);}g.enable(g.DEPTH_TEST);g.depthFunc(g.LEQUAL);g.depthMask(false);g.useProgram(sky);')
once('release08();g.deleteTexture(materialAlbedo);','release08();if(art30)art30.free();g.deleteTexture(materialAlbedo);')
once('metrics:()=>({runtime08:','metrics:()=>({art30:art30?{...art30.report,removedVertices:removed30}:null,runtime08:')
once('SKYLINE 2.0 — Aurelia · Release candidate','SKYLINE 3.0 — Marina vertical slice')
once('SKYLINE 2.0 / AURELIA','SKYLINE 3.0 / AURELIA')
once('SKYLINE<span> 2.0</span>','SKYLINE<span> 3.0</span>')
once('MEDITERRANEAN ROOFTOPS · RC 1','MARINA ART PREVIEW')
(R/'skyline3-marina.html').write_text(s);print(len(s),hashlib.sha256(s.encode()).hexdigest())
