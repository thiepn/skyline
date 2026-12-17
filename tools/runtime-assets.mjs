import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
const sha=b=>createHash('sha256').update(b).digest('hex');
// Synchronous accidental-corruption check. The build and network loader also verify SHA-256.
export function fingerprint08(bytes){let h=2166136261;for(const b of bytes)h=Math.imul(h^b,16777619);return h>>>0;}
export function decode08(bytes,triangles,hash){
 if(!(bytes instanceof Uint8Array)||bytes.length<16||fingerprint08(bytes)!==hash)throw Error('Asset checksum mismatch');
 const d=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength),n=d.getUint32(4,true),k=d.getUint32(8,true),t=d.getUint32(12,true);
 if(d.getUint32(0,true)!==0x314d4b53||!n||t!==triangles||k!==t*3||bytes.length!==16+n*24+k*4+t)throw Error('Invalid SKM1 layout');
 const vertices=new Float32Array(k*6),ids=bytes.subarray(16+n*24+k*4);
 for(let i=0;i<k;i++){const j=d.getUint32(16+n*24+i*4,true);if(j>=n)throw Error('Invalid SKM1 index');for(let a=0;a<6;a++)vertices[i*6+a]=d.getFloat32(16+j*24+a*4,true);}
 if(!vertices.every(Number.isFinite)||!ids.every(id=>id<=8))throw Error('Invalid SKM1 values');return {vertices,ids};
}
// Preserve ordered triangles and flat normals: only exact GPU attribute tuples may share indices.
export function index08(normalMesh,ids,chunks){
 if(normalMesh.length!==ids.length*9)throw Error('Misaligned attributes');
 const data=new Float32Array(normalMesh.length),materials=new Uint8Array(ids.length),indices=new Uint32Array(ids.length);
 const bits=new Uint32Array(normalMesh.buffer,normalMesh.byteOffset,normalMesh.length);let unique=0;
 for(const c of chunks){const seen=new Map();for(let i=c.start;i<c.start+c.count;i++){const off=i*9,key=ids[i]+':'+bits.subarray(off,off+9).join(',');let j=seen.get(key);if(j===undefined){j=unique++;seen.set(key,j);data.set(normalMesh.subarray(off,off+9),j*9);materials[j]=ids[i];}indices[i]=j;}}
 return {data:data.subarray(0,unique*9),materials:materials.subarray(0,unique),indices,unique};
}
export function runtimePreview(html,dir='public/asset-first',{embed=true}={}){
 if(html.includes('SKYLINE_RUNTIME_08'))throw Error('Runtime preview already applied');
 const manifest=JSON.parse(readFileSync(dir+'/manifest.json','utf8'));
 const files=manifest.instances.map(m=>{const b=readFileSync(dir+'/'+m.name);if(b.length!==m.bytes||sha(b)!==m.sha256)throw Error('Invalid source asset '+m.name);return {name:m.name,kind:m.kind,pivot:m.pivot,triangles:m.triangles,hash:fingerprint08(b),data:embed?b.toString('base64'):null};});
 const textureHashes=manifest.textures.map(m=>{const b=readFileSync(dir+'/'+m.path);if(b.length!==m.bytes||sha(b)!==m.sha256)throw Error('Invalid source texture '+m.path);return fingerprint08(b);});
 const once=(a,b)=>{if(html.split(a).length!==2)throw Error('Runtime anchor invalid: '+a.slice(0,100));html=html.replace(a,()=>b)};
 once('function asset07(kind,pivot,fn){const start=vertices.length/18;fn();const end=vertices.length/18;if(end<=start)throw Error(\'Empty asset\');assetSpans07.push({kind,pivot,start,end});}',`// SKYLINE_RUNTIME_08
${fingerprint08.toString()}\n${decode08.toString()}\n${index08.toString()}
let bundle08=null;try{if(window.parent!==window)bundle08=window.parent.__skylineRuntime08||null;}catch{}
const embedded08=${JSON.stringify(files)},textureHashes08=${JSON.stringify(textureHashes)};
const runtime08={loaded:0,external:0,fallback:0,textures:0,indexed:false,unique:0,gpuBytes:0,reason:'',released:false};
function bytes08(s){const raw=atob(s),a=new Uint8Array(raw.length);for(let i=0;i<a.length;i++)a[i]=raw.charCodeAt(i);return a;}
function asset07(kind,pivot,fn){const start=vertices.length/18,m=embedded08[assetSpans07.length];let decoded=null;
 try{if(!m||m.kind!==kind||!pivot.every((v,i)=>v===m.pivot[i]))throw Error('Asset placement mismatch');let ext=bundle08?.files?.[m.name];if(ext){try{decoded=decode08(new Uint8Array(ext),m.triangles,m.hash);runtime08.external++;}catch{}}if(!decoded){if(!m.data)throw Error('External asset unavailable');decoded=decode08(bytes08(m.data),m.triangles,m.hash);}}
 catch(e){runtime08.fallback++;runtime08.reason=String(e);}
 if(decoded){for(let i=0;i<decoded.vertices.length;i++)vertices.push(decoded.vertices[i]);for(let i=0;i<decoded.ids.length;i++)triangleMaterials07.set(start+i,decoded.ids[i]);runtime08.loaded++;}else fn();
 const end=vertices.length/18;if(end<=start)throw Error('Empty asset');assetSpans07.push({kind,pivot,start,end});}
`);
 once('function makeMaterialAtlas(encoded){const raw=atob(encoded),pixels=new Uint8Array(raw.length);for(let i=0;i<raw.length;i++)pixels[i]=raw.charCodeAt(i);',`let textureSlot08=0;function makeMaterialAtlas(encoded){const slot=textureSlot08++;let pixels=null;try{const ext=bundle08?.textures?.[slot];if(ext){const a=new Uint8Array(ext);if(a.length===2097152&&fingerprint08(a)===textureHashes08[slot]){pixels=a;runtime08.textures++;}}}catch{}if(!pixels)pixels=bytes08(encoded);`);
 once('const materialBuffer07=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,materialBuffer07);g.bufferData(g.ARRAY_BUFFER,materialIDs07,g.STATIC_DRAW);triangleMaterials07.clear();const buf=g.createBuffer(),skybuf=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,buf);g.bufferData(g.ARRAY_BUFFER,withNormals(staticMesh),g.STATIC_DRAW);staticMesh=null;vertices.length=0;',`const normalMesh08=withNormals(staticMesh);let materialBuffer07=null,buf=null,indexBuffer08=null;const skybuf=g.createBuffer();
function upload08(target,data){const b=g.createBuffer();if(!b)throw Error('Buffer allocation failed');try{g.bindBuffer(target,b);g.bufferData(target,data,g.STATIC_DRAW);if(g.getError()!==0)throw Error('Buffer upload failed');return b;}catch(e){g.deleteBuffer(b);throw e;}}
function release08(){for(const b of [buf,materialBuffer07,indexBuffer08])if(b)g.deleteBuffer(b);buf=materialBuffer07=indexBuffer08=null;}
try{if(!isGL2)throw Error('Indexed runtime requires WebGL2');const mesh=index08(normalMesh08,materialIDs07,chunks);const bytes=mesh.data.byteLength+mesh.materials.byteLength+mesh.indices.byteLength;if(bytes>=normalMesh08.byteLength+materialIDs07.byteLength)throw Error('Indexing not beneficial');buf=upload08(g.ARRAY_BUFFER,mesh.data);materialBuffer07=upload08(g.ARRAY_BUFFER,mesh.materials);indexBuffer08=upload08(g.ELEMENT_ARRAY_BUFFER,mesh.indices);runtime08.indexed=true;runtime08.unique=mesh.unique;runtime08.gpuBytes=bytes;}
catch(e){release08();runtime08.reason=String(e);buf=upload08(g.ARRAY_BUFFER,normalMesh08);materialBuffer07=upload08(g.ARRAY_BUFFER,materialIDs07);runtime08.unique=totalVertices;runtime08.gpuBytes=normalMesh08.byteLength+materialIDs07.byteLength;}
function drawStatic08(start,count){if(runtime08.indexed){g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,indexBuffer08);g.drawElements(g.TRIANGLES,count,g.UNSIGNED_INT,start*4);}else g.drawArrays(g.TRIANGLES,start,count);}
triangleMaterials07.clear();staticMesh=null;vertices.length=0;embedded08.length=0;bundle08=null;materialIDs07=null;window.addEventListener('pagehide',e=>{if(!e.persisted&&!runtime08.released){release08();g.deleteTexture(materialAlbedo);g.deleteTexture(materialNormal);runtime08.released=true;} });`);
 // The normal stream is held only during startup (not a retained lexical constant).
 once('const normalMesh08=withNormals(staticMesh);','let normalMesh08=withNormals(staticMesh);');
 once('materialIDs07=null;window.addEventListener','materialIDs07=null;normalMesh08=null;window.addEventListener');
 once('g.drawArrays(g.TRIANGLES,0,totalVertices);','drawStatic08(0,totalVertices);');
 once('g.drawArrays(g.TRIANGLES,b.start,b.count);','drawStatic08(b.start,b.count);');
 once('metrics:()=>({materialCounts07:', 'metrics:()=>({runtime08:{...runtime08},materialCounts07:');
 return html;
}
