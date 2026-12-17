// Verify the actual generated facing function against the actual frozen static box spans.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync('skyline3-marina-r5.html','utf8');let s=html.match(/<script>([\s\S]*?)<\/script>/)[1];
s=s.replace('const isGL2=','window.capture={facing05,solids,vertices};throw Error("CAPTURE");const isGL2=');
const ctx={document:{querySelector:()=>({getContext:()=>({})})},window:{},Math,atob,URLSearchParams,location:{search:''}};vm.createContext(ctx);
try{vm.runInContext(s,ctx)}catch(e){if(e.message!=='CAPTURE')throw e}
const {facing05,solids,vertices}=ctx.window.capture;assert.equal(facing05.length,22);
const fn=s.slice(s.indexOf('function emitFacing05(o){'),s.indexOf('if(art30){const drop='));
const quads=[];const emitCtx={Math,paint07:(id,c)=>c,quad:(a,b,c,d)=>quads.push([a,b,c,d]),facingCount05:0};vm.createContext(emitCtx);vm.runInContext(fn,emitCtx);
const equal=(a,b)=>Math.abs(a-b)<1e-8;
let panels=0;
for(const o of facing05){
 const {x,y,z,w,h,d,tag,start,end}=o,lo=[x-w/2,y,z-d/2],hi=[x+w/2,y+h,z+d/2];
 assert.equal(end-start,216);assert(solids.some(v=>v.tag===tag&&[v.a,v.y,v.l,v.b,v.t,v.r].every((v,i)=>equal(v,[...lo,...hi][i]))));
 const pts=[];for(let i=start;i<end;i+=6)pts.push(vertices.slice(i,i+3));for(let k=0;k<3;k++){assert(equal(Math.min(...pts.map(p=>p[k])),lo[k]));assert(equal(Math.max(...pts.map(p=>p[k])),hi[k]));}
 quads.length=0;emitCtx.emitFacing05(o);panels+=quads.length;const faces=Array.from({length:6},()=>[]);
 for(const q of quads){for(const p of q)for(let k=0;k<3;k++)assert(p[k]>=lo[k]-1e-8&&p[k]<=hi[k]+1e-8);const fixed=[];for(let k=0;k<3;k++){if(q.every(p=>equal(p[k],lo[k])))fixed.push([k,0]);if(q.every(p=>equal(p[k],hi[k])))fixed.push([k,1]);}assert.equal(fixed.length,1);const [axis,side]=fixed[0],uv=[0,1,2].filter(k=>k!==axis),mins=uv.map(k=>Math.min(...q.map(p=>p[k]))),maxs=uv.map(k=>Math.max(...q.map(p=>p[k])));assert(maxs.every((v,i)=>v>mins[i]));faces[axis*2+side].push({mins,maxs});}
 for(let f=0;f<6;f++){const uv=[0,1,2].filter(k=>k!==Math.floor(f/2));let area=0;for(let i=0;i<faces[f].length;i++){const a=faces[f][i];area+=(a.maxs[0]-a.mins[0])*(a.maxs[1]-a.mins[1]);for(let j=0;j<i;j++){const b=faces[f][j];assert([0,1].some(k=>Math.min(a.maxs[k],b.maxs[k])-Math.max(a.mins[k],b.mins[k])<1e-8));}}assert(equal(area,(hi[uv[0]]-lo[uv[0]])*(hi[uv[1]]-lo[uv[1]])));}
}
assert.equal(emitCtx.facingCount05,22);console.log(`PASS ${facing05.length} original solid spans, ${panels} replacement quads, exact six original planes, complete disjoint face coverage, original collider bounds`);
