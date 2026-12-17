import {readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
const sha=b=>createHash('sha256').update(b).digest('hex');
// Bounded normal/color packing and per-material indexing of the project's own GLB.
// Deliberately rejects unsupported source layouts rather than guessing.
export function indexGLB(input){
 if(input.toString('ascii',0,4)!=='glTF'||input.readUInt32LE(4)!==2||input.readUInt32LE(8)!==input.length)throw Error('Invalid GLB');
 const size=input.readUInt32LE(12),end=20+size;
 if(input.toString('ascii',16,20)!=='JSON'||input.toString('ascii',end+4,end+8)!=='BIN\0'||end+8+input.readUInt32LE(end)!==input.length)throw Error('Invalid chunks');
 const doc=JSON.parse(input.subarray(20,end)),bin=input.subarray(end+8),out=structuredClone(doc),pieces=[];
 if(doc.buffers.length!==1||doc.buffers[0].byteLength!==bin.length||doc.meshes.length!==1||doc.extensionsUsed?.length)throw Error('Unsupported source');
 out.bufferViews=[];out.accessors=[];let offset=0,sourceCount=0,uniqueCount=0;
 function put(bytes,target){const i=out.bufferViews.length;out.bufferViews.push({buffer:0,byteOffset:offset,byteLength:bytes.length,...(target?{target}:{})});pieces.push(bytes);offset+=bytes.length;const pad=(4-offset%4)%4;if(pad){pieces.push(Buffer.alloc(pad));offset+=pad}return i;}
 function bytesOf(i){const v=doc.bufferViews[i],start=v.byteOffset??0;if(v.buffer!==0||v.byteStride||start<0||start+v.byteLength>bin.length)throw Error('Unsupported buffer view');return bin.subarray(start,start+v.byteLength);}
 for(let k=0;k<doc.meshes[0].primitives.length;k++){
  const p=doc.meshes[0].primitives[k],q=out.meshes[0].primitives[k];
  if(p.indices!==undefined||p.mode!==4||p.targets||p.extensions)throw Error('Expected unindexed triangles');
  const attrs=Object.entries(p.attributes).map(([name,i])=>{const a=doc.accessors[i],stride={VEC2:8,VEC3:12}[a.type],bytes=bytesOf(a.bufferView);if(!stride||a.componentType!==5126||a.sparse||a.normalized||a.byteOffset||bytes.length!==a.count*stride)throw Error('Unsupported accessor');return {name,a,stride,bytes,rows:[]};});
  const count=attrs[0].a.count;if(!count||count%3||attrs.some(a=>a.a.count!==count))throw Error('Invalid triangle attributes');
  const map=new Map(),indices=[];for(let i=0;i<count;i++){
   const rows=attrs.map(a=>{const b=a.bytes.subarray(i*a.stride,(i+1)*a.stride);
    if(a.name==='NORMAL'){const q=[0,4,8].map(j=>Math.round(b.readFloatLE(j)*1e5)/1e5),len=Math.hypot(...q);if(!len)throw Error('Zero normal');const r=Buffer.alloc(12);q.forEach((v,j)=>r.writeFloatLE(v/len||0,j*4));return r;}
    if(a.name==='COLOR_0'){const r=Buffer.alloc(8);for(let j=0;j<3;j++){const v=b.readFloatLE(j*4);if(!(v>=0&&v<=1))throw Error('Invalid color');r.writeUInt16LE(Math.round(v*65535),j*2);}r.writeUInt16LE(65535,6);return r;}
    return b;});const key=rows.map(b=>b.toString('hex')).join(':');let n=map.get(key);
   if(n===undefined){n=map.size;map.set(key,n);rows.forEach((b,j)=>attrs[j].rows.push(b));}indices.push(n);
  }
  q.attributes={};for(const a of attrs){q.attributes[a.name]=out.accessors.length;out.accessors.push({...a.a,...(a.name==='COLOR_0'?{componentType:5123,type:'VEC4',normalized:true}:{}),count:map.size,bufferView:put(Buffer.concat(a.rows),34962)});}
  const wide=map.size>65535,ib=Buffer.alloc(indices.length*(wide?4:2));indices.forEach((n,i)=>wide?ib.writeUInt32LE(n,i*4):ib.writeUInt16LE(n,i*2));q.indices=out.accessors.length;out.accessors.push({bufferView:put(ib,34963),componentType:wide?5125:5123,count,type:'SCALAR',min:[0],max:[map.size-1]});sourceCount+=count;uniqueCount+=map.size;
 }
 for(const image of out.images??[]){if(image.bufferView===undefined||image.uri)throw Error('Expected embedded image');image.bufferView=put(bytesOf(image.bufferView));}
 out.buffers[0].byteLength=offset;out.extras={...out.extras,uniqueVertices:uniqueCount,indexedFromSHA256:sha(input)};
 let json=Buffer.from(JSON.stringify(out));json=Buffer.concat([json,Buffer.alloc((4-json.length%4)%4,32)]);const header=Buffer.alloc(28);header.write('glTF');header.writeUInt32LE(2,4);header.writeUInt32LE(28+json.length+offset,8);header.writeUInt32LE(json.length,12);header.write('JSON',16);header.writeUInt32LE(offset,20);header.write('BIN\0',24);
 const glb=Buffer.concat([header.subarray(0,20),json,header.subarray(20),...pieces]);return {glb,sourceCount,uniqueCount};
}
export function generateIndexed(){const root='public/models/marina-lighthouse',original=readFileSync(root+'.glb'),meta=JSON.parse(readFileSync(root+'.json','utf8'));if(sha(original)!==meta.sha256)throw Error('Original asset digest mismatch');const {glb,sourceCount,uniqueCount}=indexGLB(original);if(sourceCount!==meta.vertexCount||glb.length>=original.length)throw Error('Indexing budget failed');writeFileSync(root+'-indexed.glb',glb);writeFileSync(root+'-indexed.json',JSON.stringify({...meta,sha256:sha(glb),uniqueVertexCount:uniqueCount,originalSHA256:meta.sha256},null,2)+'\n');return {originalBytes:original.length,indexedBytes:glb.length,sourceCount,uniqueCount};}
