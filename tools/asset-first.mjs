import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
import vm from 'node:vm';
import {MATERIALS07,LEGACY07} from '../assets/material-schema-07.mjs';
const sha=b=>createHash('sha256').update(b).digest('hex');
export function assetFirstPreview(html){
 if(html.includes('SKYLINE_ASSET_FIRST_07'))throw Error('Asset-first already applied');
 const once=(a,b)=>{if(html.split(a).length!==2)throw Error('Asset-first anchor invalid: '+a.slice(0,100));html=html.replace(a,()=>b)};
 once(readFileSync('assets/harbor-kit-05.js','utf8'),readFileSync('assets/harbor-kit-07.js','utf8'));
 once('function tri(a,b,c,col,shade=1){',`// SKYLINE_ASSET_FIRST_07
const materialColors07=new WeakMap(),triangleMaterials07=new Map(),assetSpans07=[];let activeMaterial07=255;
function paint07(id,color){if(!Number.isInteger(id)||id<0||id>8)throw Error('Invalid authored material');materialColors07.set(color,id);return color;}
function withMaterial07(id,fn){const old=activeMaterial07;activeMaterial07=id;try{return fn()}finally{activeMaterial07=old}}
function asset07(kind,pivot,fn){const start=vertices.length/18;fn();const end=vertices.length/18;if(end<=start)throw Error('Empty asset');assetSpans07.push({kind,pivot,start,end});}
function tri(a,b,c,col,shade=1){const id=activeMaterial07!==255?activeMaterial07:materialColors07.get(col);if(id!==undefined)triangleMaterials07.set(vertices.length/18,id);`);
 once('harborHouse05(x,z,w,d,h,style);return;','asset07("house",[x,-23,z],()=>harborHouse05(x,z,w,d,h,style));return;');
 once('harborTree05(x+side*6,-23,z+5,treeH);','asset07("pine",[x+side*6,-23,z+5],()=>harborTree05(x+side*6,-23,z+5,treeH));');
 once('harborBoat05(xx,zz,i)','asset07("sailboat",[xx,-25.85,zz],()=>harborBoat05(xx,zz,i))');
 // The partition keeps IDs paired with original triangles. Legacy and dynamic meshes use 255.
 once('b={data:[],min:[Infinity,Infinity,Infinity],max:[-Infinity,-Infinity,-Infinity]}','b={data:[],ids:[],min:[Infinity,Infinity,Infinity],max:[-Infinity,-Infinity,-Infinity]}');
 once('for(let j=0;j<18;j++)b.data.push(src[i+j]);','for(let j=0;j<18;j++)b.data.push(src[i+j]);b.ids.push(triangleMaterials07.get(i/18)??255);');
 once('let out=new Float32Array(src.length),chunks=[],pos=0;','let out=new Float32Array(src.length),ids=new Uint8Array(src.length/6),chunks=[],pos=0;');
 once('out.set(b.data,pos);chunks.push','out.set(b.data,pos);for(let j=0;j<b.ids.length;j++)ids.fill(b.ids[j],pos/6+j*3,pos/6+j*3+3);chunks.push');
 once('return{out,chunks}}','return{out,chunks,ids}}');
 once('let {out:staticMesh,chunks}=partitionMesh(vertices);','let {out:staticMesh,chunks,ids:materialIDs07}=partitionMesh(vertices);const materialCounts07=Array(9).fill(0);for(const id of materialIDs07)if(id!==255)materialCounts07[id]++;const materialBytes07=materialIDs07.byteLength;const materialBuffer07=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,materialBuffer07);g.bufferData(g.ARRAY_BUFFER,materialIDs07,g.STATIC_DRAW);triangleMaterials07.clear();');
 once("attribute vec3 normal;varying vec3 normalV;","attribute vec3 normal;attribute float materialId;varying float authoredMaterial;varying vec3 normalV;");
 once('c=col;normalV=normal;d=gl_Position.w;','c=col;normalV=normal;authoredMaterial=materialId;d=gl_Position.w;');
 once('precision highp float;varying vec3 normalV;','precision highp float;varying float authoredMaterial;varying vec3 normalV;');
 once('vec3 base=pow(max(c,vec3(.025)),vec3(2.0));','float explicitId=floor(authoredMaterial+.5);bool hasAuthored=explicitId<9.;if(hasAuthored){mat=min(explicitId,7.);vivid=step(7.5,explicitId);glass=1.-step(.1,abs(explicitId-5.));leaf=1.-step(.1,abs(explicitId-6.));}vec3 base=pow(max(c,vec3(.025)),vec3(2.0));');
 once('if(world.y>-25.95&&vivid<.5)','if((world.y>-25.95||hasAuthored)&&vivid<.5)');
 once('if(world.y<-25.95){','if(world.y<-25.95&&!hasAuthored){');
 once('vec2 tileUV=uv/(mat==0.?2.8:mat==2.?2.1:mat==3.?3.5:mat==4.?1.45:mat==6.?1.5:3.0);','vec2 tileUV=uv/('+MATERIALS07.slice(0,7).map(m=>`mat==${m.id}.?${Number.isInteger(m.scale)?m.scale+'.0':m.scale}:`).join('')+'3.0);');
 once("na=g.getAttribLocation(pr,'normal'),sa=","na=g.getAttribLocation(pr,'normal'),ma07=g.getAttribLocation(pr,'materialId'),sa=");
 once('g.vertexAttribPointer(na,3,g.FLOAT,false,36,24);let speed=','g.vertexAttribPointer(na,3,g.FLOAT,false,36,24);g.bindBuffer(g.ARRAY_BUFFER,materialBuffer07);g.enableVertexAttribArray(ma07);g.vertexAttribPointer(ma07,1,g.UNSIGNED_BYTE,false,1,0);g.bindBuffer(g.ARRAY_BUFFER,buf);let speed=');
 once('for(let p of [...ferries,...seals.filter((s,i)=>!collected.has(i))]){','g.disableVertexAttribArray(ma07);g.vertexAttrib1f(ma07,255);for(let p of [...ferries,...seals.filter((s,i)=>!collected.has(i))]){');
 once('metrics:()=>({isGL2,','metrics:()=>({materialCounts07:[...materialCounts07],materialBytes07,assetCount07:assetSpans07.length,isGL2,');
 return html;
}
// Capture the authored world before GPU upload; no simulation or DOM side effects.
export function captureAssets07(html){let src=html.match(/<script>([\s\S]*?)<\/script>/)[1];const anchor='const totalVertices=vertices.length/6;';if(src.split(anchor).length!==2)throw Error('Capture anchor');src=src.replace(anchor,'window.capture07={vertices,spans:assetSpans07,materials:triangleMaterials07};throw Error("ASSET_CAPTURE_07");'+anchor);const gl=new Proxy({}, {get:(_,k)=>k==='getShaderParameter'||k==='getProgramParameter'?()=>true:()=>({})});const ctx={document:{querySelector:()=>({getContext:()=>gl})},window:{},Math,atob,URLSearchParams,location:{search:''}};vm.createContext(ctx);try{vm.runInContext(src,ctx)}catch(e){if(e.message!=='ASSET_CAPTURE_07')throw e}if(!ctx.window.capture07)throw Error('No capture');return ctx.window.capture07;}
// SKM1: exact Float32 world-space vertex tuples, uint32 triangle indices, byte material per triangle.
// A recorded pivot permits placement by translation without baking a different mesh. No inferred IDs.
export function pack07(data,ids){if(data.length%18||ids.length!==data.length/18||!data.every(Number.isFinite)||!ids.every(id=>Number.isInteger(id)&&id>=0&&id<=8))throw Error('Invalid authored mesh');const f=Float32Array.from(data),vertices=[],indices=[],seen=new Map();for(let i=0;i<f.length;i+=6){const row=Array.from(f.subarray(i,i+6)),key=row.map(x=>Object.is(x,-0)?'-0':String(x)).join(',');let n=seen.get(key);if(n===undefined){n=vertices.length/6;seen.set(key,n);vertices.push(...row)}indices.push(n);}const head=Buffer.alloc(16);head.write('SKM1');head.writeUInt32LE(vertices.length/6,4);head.writeUInt32LE(indices.length,8);head.writeUInt32LE(ids.length,12);return Buffer.concat([head,Buffer.from(Float32Array.from(vertices).buffer),Buffer.from(Uint32Array.from(indices).buffer),Buffer.from(ids)]);}
export function unpack07(buf){if(buf.length<16||buf.toString('ascii',0,4)!=='SKM1')throw Error('Invalid SKM1');const n=buf.readUInt32LE(4),k=buf.readUInt32LE(8),t=buf.readUInt32LE(12);if(k!==t*3||buf.length!==16+n*24+k*4+t)throw Error('Invalid SKM1 size');const out=new Float32Array(k*6),ids=Uint8Array.from(buf.subarray(16+n*24+k*4));for(let i=0;i<k;i++){const j=buf.readUInt32LE(16+n*24+i*4);if(j>=n)throw Error('Invalid SKM1 index');for(let a=0;a<6;a++)out[i*6+a]=buf.readFloatLE(16+j*24+a*4);}if(!out.every(Number.isFinite)||!ids.every(id=>id<=8))throw Error('Invalid SKM1 contents');return{vertices:out,ids,unique:n};}
export function generateAssetPack07(html,atlases){const c=captureAssets07(html),dir='public/asset-first';mkdirSync(dir,{recursive:true});let rawBytes=0,packedBytes=0;const instances=c.spans.map((s,i)=>{const data=c.vertices.slice(s.start*18,s.end*18),ids=Array.from({length:s.end-s.start},(_,j)=>c.materials.get(s.start+j)??255),packed=pack07(data,ids),decoded=unpack07(packed);const name=`${s.kind}-${String(i).padStart(3,'0')}.skm`;writeFileSync(dir+'/'+name,packed);rawBytes+=data.length*4+ids.length;packedBytes+=packed.length;return {name,kind:s.kind,pivot:s.pivot,triangles:ids.length,uniqueVertices:decoded.unique,bytes:packed.length,sha256:sha(packed)};});const textures=Object.entries(atlases).map(([name,data])=>{const path=name+'.rgba';writeFileSync(dir+'/'+path,data);return{path,width:1024,height:512,format:'RGBA8',bytes:data.length,sha256:sha(data)}});const manifest={version:1,materials:MATERIALS07,legacyId:LEGACY07,meshFormat:'SKM1 little-endian',rawBytes,packedBytes,instances,textures};writeFileSync(dir+'/manifest.json',JSON.stringify(manifest,null,2)+'\n');return manifest;}
