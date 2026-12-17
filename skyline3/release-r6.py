"""Frozen Phase 05 to RC1: release branding and fail-closed art uploads."""
from pathlib import Path
import hashlib, json, base64
R=Path(__file__).resolve().parent
sha=lambda p: hashlib.sha256(p.read_bytes()).hexdigest()
assert sha(R/'skyline3-marina-r5.html')=='3dbab28a314e6d452c0d355a01e6fe9dd467f0d7fb850b819ee16d4ff09fd4be'
assert sha(R/'bundle-r5.json')=='997372df146843c95f3c865bcb776bf4046b51830148b107d82531d74a32a48c'
assert sha(R/'rc1.html')=='95f36ad2158d6d98408323bf46874fe7d0c064739fe8397e7a6a7a2516e8202f'
s=(R/'skyline3-marina-r5.html').read_text()
bundle=json.loads((R/'bundle-r5.json').read_text())
def once(a,b):
    global s
    assert s.count(a)==1,a[:120];s=s.replace(a,b,1)
def fnv(data):
    h=2166136261
    for n in data:h=((h^n)*16777619)&0xffffffff
    return h
# Hash exact binary payloads; not a cryptographic signature. Build inputs SHA-256 pinned.
for t in bundle['textures']:t['hash06']=fnv(base64.b64decode(t['data'],validate=True))
for m in bundle['groups']:
    for key in ('vertices','indices'):m[key+'Hash06']=fnv(base64.b64decode(m[key],validate=True))
packed=json.dumps(bundle,separators=(',',':'))
a=s.index('const art30=prepareArt30(')+len('const art30=prepareArt30(');b=s.index(');let removed30=0;',a)
assert json.loads(s[a:b])==json.loads((R/'bundle-r5.json').read_text())
s=s[:a]+packed+s[b:]
(R/'bundle-r6.json').write_text(packed)
once('function bytes08(s){const raw=atob(s),a=new Uint8Array(raw.length);','function bytes08(s){if(typeof Uint8Array.fromBase64==="function")return Uint8Array.fromBase64(s);const raw=atob(s),a=new Uint8Array(raw.length);')
once('function prepareArt30(bundle){\n if(!isGL2)return null;','''const artStatus06={status:'native fallback',reason:'WebGL2 required',decodedBytes:0,decodeMs:0,uploadMs:0};
function prepareArt30(bundle){
 if(!isGL2)return null;
 const started06=performance.now();
 function checked06(data,hash){const t=performance.now(),b=bytes08(data);let h=2166136261;for(let i=0;i<b.length;i++)h=Math.imul(h^b[i],16777619);if((h>>>0)!==hash)throw Error('Art payload checksum mismatch');artStatus06.decodedBytes+=b.length;artStatus06.decodeMs+=performance.now()-t;return b;}''')
once('const buffers=[],textures=[];let p=null;const free=()=>{for(const b of buffers)g.deleteBuffer(b);for(const t of textures)g.deleteTexture(t);if(p)g.deleteProgram(p);};','const buffers=[],textures=[];let p=null;const free=()=>{for(const b of buffers)g.deleteBuffer(b);for(const t of textures)g.deleteTexture(t);if(p)g.deleteProgram(p);buffers.length=textures.length=0;p=null;};')
# Shader objects are deleted after linking; a failed compile/link also releases its handles.
once('if(!g.getShaderParameter(a,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(a));return a}function program(v,f){let p=g.createProgram();g.attachShader(p,shader(g.VERTEX_SHADER,v));g.attachShader(p,shader(g.FRAGMENT_SHADER,f));g.linkProgram(p);if(!g.getProgramParameter(p,g.LINK_STATUS))throw Error(g.getProgramInfoLog(p));return p}', '''if(!g.getShaderParameter(a,g.COMPILE_STATUS)){const msg=g.getShaderInfoLog(a);g.deleteShader(a);throw Error(msg);}return a}function program(v,f){let p=g.createProgram(),vs=null,fs=null;try{if(!p)throw Error('Program allocation failed');vs=shader(g.VERTEX_SHADER,v);fs=shader(g.FRAGMENT_SHADER,f);g.attachShader(p,vs);g.attachShader(p,fs);g.linkProgram(p);if(!g.getProgramParameter(p,g.LINK_STATUS))throw Error(g.getProgramInfoLog(p));return p;}catch(e){if(p)g.deleteProgram(p);throw e;}finally{if(vs)g.deleteShader(vs);if(fs)g.deleteShader(fs);}}''')
once('const b=bytes08(t.data);if(b.length!==t.size*t.size*4)','const b=checked06(t.data,t.hash06);if(![128,256,512].includes(t.size)||b.length!==t.size*t.size*4)')
once('g.generateMipmap(g.TEXTURE_2D);return t;}\n const maps=bundle','g.generateMipmap(g.TEXTURE_2D);if(g.getError()!==0)throw Error("Art texture upload");return t;}\n const maps=bundle')
once('g.bufferData(target,bytes,g.STATIC_DRAW);return b;}\n const groups=bundle','g.bufferData(target,bytes,g.STATIC_DRAW);if(g.getError()!==0)throw Error("Art buffer upload");return b;}\n const groups=bundle')
once('const v=bytes08(m.vertices),i=bytes08(m.indices);','const v=checked06(m.vertices,m.verticesHash06),i=checked06(m.indices,m.indicesHash06);')
once('throw Error(\'Art mesh layout\');return {...m,','''throw Error('Art mesh layout');let end=0;for(const r of m.ranges){if(r.start!==end||!Number.isSafeInteger(r.count)||r.count<=0||r.count%3||r.min.length!==3||r.max.length!==3||!r.min.every((x,j)=>Number.isFinite(x)&&Number.isFinite(r.max[j])&&x<=r.max[j]))throw Error('Art spatial range');end+=r.count;}if(end!==m.count||m.tex.length!==4||!m.tex.every(x=>Number.isInteger(x)&&x>=-1&&x<maps.length))throw Error('Art material/range layout');return {...m,''')
once('const report={...bundle.report,drawnRanges:0,drawnTriangles:0};','artStatus06.status="ready";artStatus06.reason="";artStatus06.uploadMs=performance.now()-started06;const report={...bundle.report,drawnRanges:0,drawnTriangles:0};')
once("}catch(e){free();console.warn('Marina art disabled; RC1 scenery retained',e);return null;}","}catch(e){free();artStatus06.reason=String(e);artStatus06.uploadMs=performance.now()-started06;for(let i=0;i<16&&g.getError()!==0;i++){}console.warn('Marina art disabled; RC1 scenery retained',e);return null;}")
once('metrics:()=>({facingCount05,art30:', 'metrics:()=>({artStatus06:{...artStatus06},facingCount05,art30:')
once('MARINA · SUNLIT TERRACES','MARINA · SUNLIT TERRACES · RC 1')
once('<title>SKYLINE 3.0 — Marina vertical slice</title>','<title>SKYLINE 3.0 — Sunlit Terraces RC 1</title>')
(R/'skyline3-rc1.html').write_text(s)
print(json.dumps({'html_sha256':sha(R/'skyline3-rc1.html'),'bundle_sha256':sha(R/'bundle-r6.json'),'bytes':len(s.encode())},indent=2))
