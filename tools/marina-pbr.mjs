import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import vm from 'node:vm';
import {createHash} from 'node:crypto';
import {deflateSync} from 'node:zlib';
const sha=b=>createHash('sha256').update(b).digest('hex');
export function pbrPreview(html){
 if(html.includes("const marinaStart=vertices.length;"))throw Error("PBR preview already generated");
 const once=(a,b)=>{if(html.split(a).length!==2)throw Error('PBR anchor missing/ambiguous: '+a.slice(0,80));html=html.replace(a,()=>b)};
 once('marinaLighthouse02();','const marinaStart=vertices.length; marinaLighthouse02(); const marinaEnd=vertices.length;');
 once('function tiledHouse(x,z,w,d,h,style){',readFileSync('assets/marina-facades-02b.js','utf8')+'\nfunction tiledHouse(x,z,w,d,h,style){marinaFacade02b(x,z,w,d,h,style);');
 if(html.includes('skylineBridge.init('))once('skylineBridge.init({document,sourceCanvas:canvas,staticMesh,chunks,moving:',`const replacement=skylineBridge.replacementVertexCount;if(replacement!==undefined&&replacement!==(marinaEnd-marinaStart)/6)throw Error('Marina asset vertex count mismatch');const visual=replacement===undefined?{out:staticMesh,chunks}:partitionMesh(vertices.slice(0,marinaStart).concat(vertices.slice(marinaEnd)));skylineBridge.init({document,sourceCanvas:canvas,staticMesh:visual.out,chunks:visual.chunks,moving:`);
 return html;
}
export function captureLighthouse(html){
 let src=html.match(/<script>([\s\S]*?)<\/script>/)[1];const anchor='const marinaEnd=vertices.length;';if(src.split(anchor).length!==2)throw Error('Capture anchor');
 src=src.replace(anchor,anchor+'window.landmark=new Float32Array(vertices.slice(marinaStart,marinaEnd));throw new Error("LANDMARK_CAPTURE_DONE");');
 const ctx={document:{querySelector:()=>({getContext:()=>({})})},window:{},Math,atob,URLSearchParams,location:{search:''}};
 vm.createContext(ctx);try{vm.runInContext(src,ctx)}catch(e){if(e.message!=='LANDMARK_CAPTURE_DONE')throw e}
 const data=ctx.window.landmark;if(!data||data.length%18||!data.every(Number.isFinite))throw Error('Invalid landmark stream');return data;
}
const materials=[['Limestone',0,.86],['Patinated copper',.65,.53],['Ironwork',.7,.45],['Glazing',.15,.22],['Vegetation',0,.92],['Timber',0,.85]];
const linear=c=>c<=.04045?c/12.92:((c+.055)/1.055)**2.4;
function material(r,g,b,y){if(g>r*1.1&&b>r*1.08&&y>5.9&&y<8.5)return 3;if(g>r*1.12&&b>r*1.08&&y>=8.5)return 1;if(r<.28&&g<.3&&b<.3)return 2;if(g>r*1.14&&g>b*1.25)return 4;if(r>g*1.12&&g>b*1.15&&r<.6)return 5;return 0;}
function crc32(buf){let c=-1;for(const b of buf){c^=b;for(let i=0;i<8;i++)c=(c>>>1)^((c&1)?0xedb88320:0)}return(c^-1)>>>0;}
function pngNormal(){const n=64,raw=Buffer.alloc(n*(1+n*3));const h=(x,y)=>.45*Math.sin(x*2*Math.PI/n*7)*Math.sin(y*2*Math.PI/n*5)+.22*Math.cos((x+y)*2*Math.PI/n*13);for(let y=0;y<n;y++)for(let x=0;x<n;x++){const dx=(h(x+1,y)-h(x-1,y))*.28,dy=(h(x,y+1)-h(x,y-1))*.28,l=Math.hypot(dx,dy,1),i=y*(1+3*n)+1+3*x;raw[i]=Math.round(127.5*(1-dx/l));raw[i+1]=Math.round(127.5*(1-dy/l));raw[i+2]=Math.round(127.5*(1+1/l));}const chunk=(t,b)=>{const a=Buffer.from(t),head=Buffer.alloc(4),tail=Buffer.alloc(4);head.writeUInt32BE(b.length);tail.writeUInt32BE(crc32(Buffer.concat([a,b])));return Buffer.concat([head,a,b,tail])};const hdr=Buffer.alloc(13);hdr.writeUInt32BE(n);hdr.writeUInt32BE(n,4);hdr[8]=8;hdr[9]=2;return Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),chunk('IHDR',hdr),chunk('IDAT',deflateSync(raw)),chunk('IEND',Buffer.alloc(0))]);}
export function makeGLB(data){
 const groups=materials.map(()=>({p:[],n:[],c:[],uv:[]}));
 for(let i=0;i<data.length;i+=18){const a=[...data.slice(i,i+3)],b=[...data.slice(i+6,i+9)],c=[...data.slice(i+12,i+15)],u=b.map((v,k)=>v-a[k]),v=c.map((v,k)=>v-a[k]);let n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],l=Math.hypot(...n);n=l>1e-8?n.map(x=>x/l):[0,1,0];const group=groups[material(data[i+3],data[i+4],data[i+5],(a[1]+b[1]+c[1])/3)];const axis=Math.abs(n[1])>.7?1:Math.abs(n[0])>Math.abs(n[2])?0:2;
  for(let j=0;j<3;j++){const k=i+j*6,p=[data[k],data[k+1],data[k+2]];group.p.push(...p);group.n.push(...n);group.c.push(...[data[k+3],data[k+4],data[k+5]].map(linear));group.uv.push(...(axis===1?[p[0],p[2]]:axis===0?[p[2],p[1]]:[p[0],p[1]]));}}
 const doc={asset:{version:'2.0',generator:'SKYLINE 02B deterministic original asset exporter'},scene:0,scenes:[{nodes:[0]}],nodes:[{name:'Marina lighthouse',mesh:0}],meshes:[{primitives:[]}],materials:materials.map(([name,metallicFactor,roughnessFactor],i)=>({name,doubleSided:true,pbrMetallicRoughness:{baseColorFactor:[1,1,1,1],metallicFactor,roughnessFactor},...(i===0||i===1||i===5?{normalTexture:{index:0,scale:i===0?.45:.2}}:{})})),bufferViews:[],accessors:[],buffers:[],images:[],textures:[{source:0,sampler:0}],samplers:[{magFilter:9729,minFilter:9987,wrapS:10497,wrapT:10497}],extras:{sourceVertices:data.length/6,sourceSHA256:sha(Buffer.from(data.buffer,data.byteOffset,data.byteLength))}};
 const pieces=[];let offset=0;function view(buf,target){const i=doc.bufferViews.length;doc.bufferViews.push({buffer:0,byteOffset:offset,byteLength:buf.length,...(target?{target}:{})});pieces.push(buf);offset+=buf.length;const pad=(4-offset%4)%4;if(pad){pieces.push(Buffer.alloc(pad));offset+=pad}return i;}
 function attr(arr,dim,bounds=false){const f=Float32Array.from(arr),bufferView=view(Buffer.from(f.buffer),34962),a={bufferView,componentType:5126,count:f.length/dim,type:dim===2?'VEC2':'VEC3'};if(bounds){a.min=Array(dim).fill(Infinity);a.max=Array(dim).fill(-Infinity);for(let i=0;i<f.length;i++){a.min[i%dim]=Math.min(a.min[i%dim],f[i]);a.max[i%dim]=Math.max(a.max[i%dim],f[i]);}}doc.accessors.push(a);return doc.accessors.length-1;}
 groups.forEach((g,i)=>{if(g.p.length)doc.meshes[0].primitives.push({attributes:{POSITION:attr(g.p,3,true),NORMAL:attr(g.n,3),COLOR_0:attr(g.c,3),TEXCOORD_0:attr(g.uv,2)},material:i,mode:4})});
 doc.images.push({bufferView:view(pngNormal()),mimeType:'image/png'});doc.buffers.push({byteLength:offset});let json=Buffer.from(JSON.stringify(doc)),pad=(4-json.length%4)%4;json=Buffer.concat([json,Buffer.alloc(pad,32)]);const bin=Buffer.concat(pieces),header=Buffer.alloc(12),jh=Buffer.alloc(8),bh=Buffer.alloc(8);header.write('glTF');header.writeUInt32LE(2,4);header.writeUInt32LE(28+json.length+bin.length,8);jh.writeUInt32LE(json.length);jh.write('JSON',4);bh.writeUInt32LE(bin.length);bh.write('BIN\0',4);return Buffer.concat([header,jh,json,bh,bin]);
}
export function generatePBR(html){const data=captureLighthouse(html),glb=makeGLB(data);mkdirSync('public/models',{recursive:true});writeFileSync('public/models/marina-lighthouse.glb',glb);writeFileSync('public/models/marina-lighthouse.json',JSON.stringify({vertexCount:data.length/6,sha256:sha(glb),sourceSHA256:sha(Buffer.from(data.buffer,data.byteOffset,data.byteLength))},null,2)+'\n');return {vertices:data.length/6,sha256:sha(glb),bytes:glb.length};}
