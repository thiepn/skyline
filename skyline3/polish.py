"""Phase 05: exact parent, flush gameplay-object facing, selective map optimization."""
from pathlib import Path
import hashlib,json,base64
import numpy as np
R=Path(__file__).resolve().parent
sha=lambda p: hashlib.sha256(p.read_bytes()).hexdigest()
assert sha(R/'skyline3-marina-r4.html')=='1473d29ed8c9d709c544dd630ec1f84c7953b8a06175c91961bd0dde868805de'
assert sha(R/'bundle-r4.json')=='5cc5b809055aa1c3ccad2ec525f7f3ae8a09c9d4883e13939becdd54133b3a44'
assert sha(R/'rc1.html')=='95f36ad2158d6d98408323bf46874fe7d0c064739fe8397e7a6a7a2516e8202f'
# Retain 512px paving and roof albedo. Other base colors and normal/ORM maps
# use smaller mips, with linear-light albedo filtering and normalized normals.
bundle=json.loads((R/'bundle-r4.json').read_text()); roles={}
for m in bundle['groups']:
    for role,i in zip(('base','normal','orm','ao'),m['tex']):
        if i>=0:roles.setdefault(i,set()).add(role)
old_bytes=bundle['report']['texture_bytes']; retained={3,15}
for i,t in enumerate(bundle['textures']):
    n=t['size'];a=np.frombuffer(base64.b64decode(t['data']),np.uint8).reshape(n,n,4).astype(np.float32)/255
    role=roles[i];target=n if i in retained else n//2
    if 'base' in role:
        a[:,:,:3]=a[:,:,:3]**2.2
        mean=a[:,:,:3].mean((0,1),keepdims=True)
        a[:,:,:3]=mean+(a[:,:,:3]-mean)*(.60 if i==3 else .66)
    if n!=target:
        a=a.reshape(target,2,target,2,4).mean((1,3))
    if 'base' in role:a[:,:,:3]=np.maximum(a[:,:,:3],0)**(1/2.2)
    if 'normal' in role:
        v=a[:,:,:3]*2-1;v[:,:,:2]*=.62;v/=np.maximum(np.linalg.norm(v,axis=2,keepdims=True),1e-8);a[:,:,:3]=v*.5+.5
    t['size']=target;t['data']=base64.b64encode(np.clip(np.rint(a*255),0,255).astype(np.uint8).tobytes()).decode()
bundle['report']['texture_bytes']=sum(t['size']**2*4 for t in bundle['textures'])
bundle['report']['previous_texture_bytes']=old_bytes
packed=json.dumps(bundle,separators=(',',':'));(R/'bundle-r5.json').write_text(packed)
s=(R/'skyline3-marina-r4.html').read_text()
def once(a,b):
    global s
    assert s.count(a)==1,a[:120];s=s.replace(a,b,1)
# Capture only the explicitly tagged, static gameplay boxes. Record after original box
# geometry emitted, before any artistic replacement. No physics or RNG modifications.
once("function box(x,y,z,w,h,d,c,tag=''){", "const facing05=[];function box(x,y,z,w,h,d,c,tag=''){const begin05=vertices.length;")
once("if(tag)solids.push({a,b,l,r,y,t,tag});}","if(tag)solids.push({a,b,l,r,y,t,tag});if(z>=-50&&['ledge','gate','wall','post','planter'].includes(tag))facing05.push({start:begin05,end:vertices.length,x,y,z,w,h,d,tag});}")
# Replace only the authored mesh bundle, preserving renderer and all source vertex bytes.
a=s.index('const art30=prepareArt30(')+len('const art30=prepareArt30(');b=s.index(');let removed30=0;',a)
assert json.loads(s[a:b])==json.loads((R/'bundle-r4.json').read_text());s=s[:a]+packed+s[b:]
# Surface subdivisions preserve exact outer planes: no protruding decoration or invisible blockers.
once('if(art30){const drop=', '''let facingCount05=0;
function emitFacing05(o){
 const {x,y,z,w,h,d,tag}=o,a=x-w/2,b=x+w/2,l=z-d/2,r=z+d/2,t=y+h;
 const stone=paint07(0,[.82,.78,.67]),trim=paint07(0,[.94,.89,.77]),teal=paint07(8,[.22,.49,.48]),deep=paint07(8,[.13,.34,.34]);
 const frame=tag==='wall'||tag==='gate'?deep:stone,panel=tag==='planter'?stone:tag==='post'?trim:teal;
 const side=(A,B,C,D,width)=>{const p=(u,v)=>A.map((n,k)=>n+(B[k]-n)*u+(D[k]-n)*v),q=(u,v,U,V,col)=>quad(p(u,v),p(U,v),p(U,V),p(u,V),col);
  if(tag==='post'||width<.32){quad(A,B,C,D,trim);return;}
  const m=Math.min(.18,.085/width),n=Math.min(.20,.10/h);
  q(0,0,1,n,frame);q(0,1-n,1,1,trim);q(0,n,m,1-n,frame);q(1-m,n,1,1-n,frame);
  q(m,n,1-m,1-n,panel);
 };
 side([a,y,l],[b,y,l],[b,t,l],[a,t,l],w);side([b,y,r],[a,y,r],[a,t,r],[b,t,r],w);
 side([a,y,r],[a,y,l],[a,t,l],[a,t,r],d);side([b,y,l],[b,y,r],[b,t,r],[b,t,l],d);
 quad([a,t,l],[b,t,l],[b,t,r],[a,t,r],trim);quad([a,y,r],[b,y,r],[b,y,l],[a,y,l],stone);
 facingCount05++;
}
if(art30){const drop=''')
once('let write=0;const ids=new Map();','for(const o of facing05){if(o.end-o.start!==216)throw Error("Gameplay box span");mark(o.start,o.end);}\nlet write=0;const ids=new Map();')
once('// Ground surviving legacy scenic houses near the new shoreline; no collider tags.','for(const o of facing05)emitFacing05(o);\n// Ground surviving legacy scenic houses near the new shoreline; no collider tags.')
# Art-only atmosphere: uniform set only when the imported renderer successfully initializes.
once('uniform sampler2D materialNormal;\nfloat hash','uniform sampler2D materialNormal;uniform float polish05;\nfloat hash')
once('float amount=(quality>.65?.88:.60)*det;','float amount=(quality>.65?.88:.60)*det*mix(1.,.57,polish05);')
once('vec2 bump=(nr.rg*2.-1.)*det*.90;','vec2 bump=(nr.rg*2.-1.)*det*mix(.90,.64,polish05);')
once('vec3 hemi=mix(vec3(.20,.17,.15),vec3(.25,.36,.53),n.y*.5+.5);','vec3 hemi=mix(mix(vec3(.20,.17,.15),vec3(.25,.36,.53),n.y*.5+.5),mix(vec3(.25,.21,.17),vec3(.30,.39,.51),n.y*.5+.5),polish05);')
once('uniform float bank;uniform float encodeScale;','uniform float bank;uniform float polish05;uniform float encodeScale;')
once('c=mix(c,vec3(1.05,.94,.82),veil*.56);','c=mix(c,vec3(1.05,.94,.82),veil*mix(.56,.23,polish05));')
once('const postLoc=g.getAttribLocation(post,','const polishWorld05=g.getUniformLocation(pr,"polish05"),polishSky05=g.getUniformLocation(sky,"polish05");const postLoc=g.getAttribLocation(post,')
once('g.useProgram(pr);g.uniform1f(worldOutput[0],sceneScale);','g.useProgram(pr);g.uniform1f(polishWorld05,art30?1:0);g.uniform1f(worldOutput[0],sceneScale);')
once('g.useProgram(sky);g.uniform1f(skyOutput[0],sceneScale);','g.useProgram(sky);g.uniform1f(polishSky05,art30?1:0);g.uniform1f(skyOutput[0],sceneScale);')
once('metrics:()=>({art30:', 'metrics:()=>({facingCount05,art30:')
once('MARINA · AURELIA WATERFRONT','MARINA · SUNLIT TERRACES')
# Compact UI, same controls, labels, semantics, persisted keys and record logic.
once('</style></head>', '''\n#hud{inset:16px;gap:8px}#hud>div{background:linear-gradient(145deg,#193c49c2,#193c495c);padding:10px 13px;border-radius:4px;box-shadow:none;min-width:139px}#hud>div:last-child{min-width:172px}#time{font-size:34px}#speed{font-size:17px}#seals,#landmarks,#flowStatus{font-size:9px;gap:4px;margin-top:5px}#hud small{letter-spacing:.10em}#menu article{border-radius:5px;border-top-color:#b99669}h1 span{color:#9e6949}#mode{color:#f3dda6}\n</style></head>''')
(R/'skyline3-marina-r5.html').write_text(s)
print(json.dumps({'texture_bytes_before':old_bytes,'texture_bytes_after':bundle['report']['texture_bytes'],'html_bytes':len(s.encode()),'sha256':sha(R/'skyline3-marina-r5.html'),'bundle_sha256':sha(R/'bundle-r5.json')},indent=2))
