import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {captureAssets07,pack07,unpack07} from './asset-first.mjs';
import {runtimePreview} from './runtime-assets.mjs';
const sha=b=>createHash('sha256').update(b).digest('hex');
// Original Phase 06 maps are retained at the same resolution; this variant adds restrained aged color to stone and clay.
export function agedAtlases09(atlases){const albedo=Buffer.from(atlases.albedo),normal=Buffer.from(atlases.normal);if(albedo.length!==2097152||normal.length!==albedo.length)throw Error('Atlas size');for(const id of [0,1,2])for(let y=0;y<256;y++)for(let x=0;x<256;x++){const u=((x-16+224)%224+.5)/224,v=((y-16+224)%224+.5)/224,k=((Math.floor(id/4)*256+y)*1024+id%4*256+x)*4;const a=Math.sin(2*Math.PI*(3*u+2*v))*Math.cos(2*Math.PI*(2*u-5*v)),b=Math.sin(2*Math.PI*(11*u+7*v))*Math.cos(2*Math.PI*9*v),f=id===2?.045*a+.022*b:.025*a+.012*b;for(let c=0;c<3;c++)albedo[k+c]=Math.max(0,Math.min(255,Math.round(albedo[k+c]*(1+f*(1-c*.16)))));}return {albedo,normal};}
export function premiumSource09(html,atlases){
 if(html.includes('SKYLINE_PREMIUM_09'))throw Error('Premium already applied');const once=(a,b)=>{if(html.split(a).length!==2)throw Error('Premium anchor: '+a.slice(0,100));html=html.replace(a,()=>b)};
 once('function harborHouse05(x,z,w,d,h,style){','// SKYLINE_PREMIUM_09\n'+readFileSync('assets/premium-kit-09.js','utf8')+'\nfunction harborHouse05(x,z,w,d,h,style){');
 once('box(x,y,z,w,h,d,base);','quay09(x,z,w,d);box(x,y,z,w,h,d,base);');
 const old='quad([a,top,l],[a,top,r],[x,top+hh,r],[x,top+hh,l],tile,.98);quad([b,top,r],[b,top,l],[x,top+hh,l],[x,top+hh,r],tile,.83);\n tri([a,top,l],[b,top,l],[x,top+hh,l],base);tri([b,top,r],[a,top,r],[x,top+hh,r],base);';
 once(old,'roof09(x,z,w,d,top,hh,style,a,b,l,r,tile,base);');
 once('for(let t=l;t<r;t+=1.3){const e=Math.min(r,t+1.3);','for(let t=l+(style%2?Math.min(1.7,d*.20):0);t<r-(style%2?Math.min(1.7,d*.20):0);t+=1.3){const e=Math.min(r-(style%2?Math.min(1.7,d*.20):0),t+1.3);');
 // Contrasting stone corner treatment concentrated at top and bottom.
 once("facade('z',1,w);facade('x',x<0?1:-1,d);",`facade('z',1,w);facade('x',x<0?1:-1,d);
 for(const i of [-1,1])for(const j of [-1,1])for(let f=0;f<Math.floor(h/2.2);f++){if(f>1&&f<Math.floor(h/2.2)-3)continue;const yy=y+f*2.2,xx=x+i*w/2,zz=z+j*d/2,hh=Math.min(1.08,h-f*2.2);quad([xx+i*.026,yy,zz],[xx+i*.026,yy,zz-j*.28],[xx+i*.026,yy+hh,zz-j*.28],[xx+i*.026,yy+hh,zz],trim);quad([xx,yy,zz+j*.026],[xx-i*.28,yy,zz+j*.026],[xx-i*.28,yy+hh,zz+j*.026],[xx,yy+hh,zz+j*.026],trim);}
 `);
 once('harborTree05(x+side*6,-23,z+5,treeH)','pine09(x+side*6,-23,z+5,treeH)');
 // Keep every prior watercraft position and silhouette; add deck cabin, dark window and rigging.
 once('twig11([x,y+.42,z-.2],[x,y+.42,z+2.10],.036,paint07(4,[.36,.27,.18]));',`twig11([x,y+.42,z-.2],[x,y+.42,z+2.10],.036,paint07(4,[.36,.27,.18]));
 box(x,y+.42,z+.68,.62,.30,.75,paint07(8,[.90,.84,.72]));box(x,y+.51,z+1.06,.46,.12,.02,paint07(5,[.12,.25,.30]));twig11([x,y+4.5,z-.2],[x,y+.4,z-2.18],.015,paint07(7,[.30,.30,.26]));twig11([x,y+4.5,z-.2],[x,y+.4,z+2.14],.015,paint07(7,[.30,.30,.26]));`);
 const atlas=/const materialAlbedo=makeMaterialAtlas\('[A-Za-z0-9+/=]+'\),materialNormal=makeMaterialAtlas\('[A-Za-z0-9+/=]+'\);/g;if([...html.matchAll(atlas)].length!==1)throw Error('Premium atlas anchor');html=html.replace(atlas,()=>`const materialAlbedo=makeMaterialAtlas('${atlases.albedo.toString('base64')}'),materialNormal=makeMaterialAtlas('${atlases.normal.toString('base64')}');`);return html;
}
export function generatePremium09(base,atlases,dir='public/premium'){
 const maps=agedAtlases09(atlases),source=premiumSource09(base,maps),c=captureAssets07(source);mkdirSync(dir,{recursive:true});let rawBytes=0,packedBytes=0;
 const instances=c.spans.map((s,i)=>{const data=c.vertices.slice(s.start*18,s.end*18),ids=Array.from({length:s.end-s.start},(_,j)=>c.materials.get(s.start+j)??255),packed=pack07(data,ids),decoded=unpack07(packed),name=`${s.kind}-${String(i).padStart(3,'0')}.skm`;writeFileSync(dir+'/'+name,packed);rawBytes+=data.length*4+ids.length;packedBytes+=packed.length;return {name,kind:s.kind,pivot:s.pivot,triangles:ids.length,uniqueVertices:decoded.unique,bytes:packed.length,sha256:sha(packed)};});
 const textures=Object.entries(maps).map(([name,data])=>{const path=name+'.rgba';writeFileSync(dir+'/'+path,data);return{path,width:1024,height:512,format:'RGBA8',bytes:data.length,sha256:sha(data)}});
 const manifest={version:1,meshFormat:'SKM1 little-endian',rawBytes,packedBytes,instances,textures};writeFileSync(dir+'/manifest.json',JSON.stringify(manifest,null,2)+'\n');return {source,html:runtimePreview(source,dir),manifest,vertices:c.vertices.length/6};
}
