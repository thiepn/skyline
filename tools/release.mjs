import {createHash} from 'node:crypto';
import {index08} from './runtime-assets.mjs';
const sha=s=>createHash('sha256').update(s).digest('hex');
// Collision-resolved typed hash table. Exact binary attributes and first-occurrence order
// are retained; unlike index08, there are no per-vertex string keys or Map allocations.
export function index10(normalMesh,ids,chunks){
 if(normalMesh.length!==ids.length*9)throw Error('Misaligned attributes');
 const data=new Float32Array(normalMesh.length),materials=new Uint8Array(ids.length),indices=new Uint32Array(ids.length);
 const bits=new Uint32Array(normalMesh.buffer,normalMesh.byteOffset,normalMesh.length),out=new Uint32Array(data.buffer);let unique=0,expected=0;
 let capacity=1,max=0;for(const c of chunks){if(c.start!==expected||!Number.isSafeInteger(c.count)||c.count<=0||c.count%3||c.count>ids.length-expected)throw Error('Invalid chunk range');expected+=c.count;max=Math.max(max,c.count);}
 if(expected!==ids.length)throw Error('Incomplete chunk ranges');while(capacity<max*2)capacity*=2;
 const table=new Uint32Array(capacity),mask=capacity-1;
 for(const c of chunks){table.fill(0);const end=c.start+c.count;for(let i=c.start;i<end;i++){
  const off=i*9,id=ids[i];let h=Math.imul(2166136261^id,16777619);
  for(let k=0;k<9;k++)h=Math.imul(h^bits[off+k],16777619);
  h=Math.imul(h^(h>>>16),0x7feb352d);h=Math.imul(h^(h>>>15),0x846ca68b);h=(h^(h>>>16))>>>0;
  let slot=h&mask,j;for(;;){const entry=table[slot];if(!entry){j=unique++;table[slot]=j+1;for(let k=0;k<9;k++)out[j*9+k]=bits[off+k];materials[j]=id;break;}
   j=entry-1;if(materials[j]===id){let k=0;while(k<9&&out[j*9+k]===bits[off+k])k++;if(k===9)break;}slot=(slot+1)&mask;
  }indices[i]=j;
 }}return {data:data.subarray(0,unique*9),materials:materials.subarray(0,unique),indices,unique};
}
export function releasePreview(html){
 if(sha(html)!=='9247f001c015a7cc08cc9b9996154442ef4f5e5f2d92150b815eb0587a7ea8cf')throw Error('Phase 09 baseline checksum mismatch');
 const once=(a,b)=>{if(html.split(a).length!==2)throw Error('Release anchor: '+a.slice(0,100));html=html.replace(a,()=>b)};
 once(index08.toString(),index10.toString());
 once('const mesh=index08(normalMesh08,materialIDs07,chunks);','const started10=performance.now();const mesh=index10(normalMesh08,materialIDs07,chunks);runtime08.indexMs10=performance.now()-started10;');
 once('<title>SKYLINE XI — Aurelia: Artisan City</title>','<title>SKYLINE 2.0 — Aurelia · Release candidate</title>');
 once('SKYLINE XI / AURELIA','SKYLINE 2.0 / AURELIA');
 once('SKYLINE<span> X</span>','SKYLINE<span> 2.0</span>');
 once('AURELIA / MEDITERRANEAN ROOFTOPS','AURELIA / MEDITERRANEAN ROOFTOPS · RC 1');
 once('<option value="1">High</option><option value="0.8">Balanced</option><option value="0.6">Fast</option>','<option value="1">High · 100%</option><option value="0.8">Balanced · 80%</option><option value="0.6">Fast · 60%</option>');
 const buttons='<div class="buttons"><button id="play">Start run</button><button id="restart" class="secondary">Restart</button></div>';
 once(buttons,'');
 once('</p><div class="legend">','</p>'+buttons+'<div class="legend">');
 once('Desktop keyboard & mouse · Native WebGL · No downloads or network dependencies after opening this file.','Desktop keyboard &amp; mouse · Native WebGL · Offline-ready. For lower GPU load choose Balanced or Fast and disable shadows.');
 return html;
}
