import { assetFirstPreview, generateAssetPack07 } from './asset-first.mjs';
import { surfacePreview, surfaceMetadata } from './surfaces.mjs';
import { generateSurfaceAtlases } from '../assets/surface-kit-06.mjs';
import { harborPreview } from './harbor.mjs';
import { environmentPreview } from './environment.mjs';
import { generateIndexed } from './optimize-glb.mjs';
import { pbrPreview, generatePBR } from './marina-pbr.mjs';
import { marinaPreview } from './marina-preview.mjs';
import { readFileSync, readdirSync, writeFileSync, mkdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
const expected='094a52519af04ffa3aaea261caf791e467ceb76a7d8785b927dacd5554050771';
const names=readdirSync('classic/parts').filter(n=>/^\d{3}\.txt$/.test(n)).sort();
if(names.length!==22||names.some((n,i)=>n!==String(i).padStart(3,'0')+'.txt')) throw Error('Classic source parts incomplete');
const bytes=Buffer.concat(names.map(n=>readFileSync('classic/parts/'+n)));
if(createHash('sha256').update(bytes).digest('hex')!==expected)throw Error('Classic checksum mismatch');
const html=bytes.toString('utf8');
mkdirSync('public',{recursive:true});writeFileSync('public/classic.html',bytes);
const match=html.match(/<script>([\s\S]*?)<\/script>/);if(!match)throw Error('Classic script missing');
const source=match[1],lines=source.split('\n');
// Readable compatibility source boundaries. Shared lexical scope is intentional until engine extraction.
const sections=[['bootstrap',0,4],['world',4,206],['collision',206,210],['legacy-renderer',210,249],['audio',249,251],['runtime',251,270],['physics-and-course',270,293],['frame-and-hud',293,lines.length]];
mkdirSync('generated/legacy',{recursive:true});for(const [name,start,end] of sections)writeFileSync('generated/legacy/'+name+'.js',lines.slice(start,end).join('\n'));
if(sections.map(([name])=>readFileSync('generated/legacy/'+name+'.js','utf8')).join('\n')!==source)throw Error('Compatibility source split failed');
let bridge=html;
function injectOnce(anchor,addition){if(bridge.split(anchor).length!==2)throw Error('Missing or ambiguous anchor: '+anchor.slice(0,100));bridge=bridge.replace(anchor,anchor+addition);}
injectOnce("'use strict';",`\nconst skylineBridge=(()=>{try{return window.parent!==window?window.parent.__skylineRenderer||null:null}catch{return null}})();let skylinePreview=false;\nfunction skylineFallback(e){skylinePreview=false;try{skylineBridge?.dispose()}catch{}console.warn('Three preview disabled; using Classic',e)}\n`);
injectOnce('let {out:staticMesh,chunks}=partitionMesh(vertices);',`if(skylineBridge)try{skylineBridge.init({document,sourceCanvas:canvas,staticMesh,chunks,moving:[...ferries.map((f,i)=>({id:'ferry-'+i,data:new Float32Array(f.mesh)})),...seals.map((f,i)=>({id:'seal-'+i,data:new Float32Array(f.mesh)}))]});skylinePreview=true}catch(e){skylineFallback(e)}`);
injectOnce('let vp=mult(proj,view);',`if(skylinePreview)try{skylineBridge.frame({view,projection:proj,width:w,height:h,shadows:$('#shadows').checked,elapsed,moving:[...ferries.map((p,i)=>({id:'ferry-'+i,x:p.px,y:p.y,z:p.z,visible:true})),...seals.map((p,i)=>({id:'seal-'+i,x:p.x,y:p.y+.42+.12*Math.sin(elapsed*3+p.x),z:p.z,visible:!collected.has(i)}))]});return}catch(e){skylineFallback(e)}`);
writeFileSync('public/bridge.html',bridge);
writeFileSync('public/marina.html',marinaPreview(html));
writeFileSync('public/marina-three.html',marinaPreview(bridge));
const pbr=pbrPreview(marinaPreview(html));writeFileSync('public/marina-pbr.html',pbr);writeFileSync('public/marina-pbr-three.html',pbrPreview(marinaPreview(bridge)));console.log('PBR asset:',generatePBR(pbr));console.log('Indexed asset:',generateIndexed());
const environment=environmentPreview(pbr);writeFileSync('public/marina-environment.html',environment);
const harbor=harborPreview(environment);writeFileSync('public/marina-harbor.html',harbor);
const surfaces=generateSurfaceAtlases(),surface=surfacePreview(harbor,surfaces);writeFileSync('public/marina-surfaces.html',surface);console.log('Surface atlas:',surfaceMetadata(surfaces));
const assetFirst=assetFirstPreview(surface);writeFileSync('public/marina-assets.html',assetFirst);const pack07=generateAssetPack07(assetFirst,surfaces);console.log('Asset pack:',pack07.instances.length,pack07.rawBytes,pack07.packedBytes);
if(process.argv.includes('--export')){mkdirSync('exports',{recursive:true});writeFileSync('exports/skyline-classic.html',bytes);writeFileSync('exports/skyline-marina-preview.html',marinaPreview(html));writeFileSync('exports/skyline-marina-pbr-preview.html',pbr);writeFileSync('exports/skyline-marina-environment.html',environment);writeFileSync('exports/skyline-marina-harbor.html',harbor);writeFileSync('exports/skyline-marina-surfaces.html',surface);writeFileSync('exports/skyline-marina-assets.html',assetFirst);}
console.log('Verified and prepared Classic:',expected,'('+bytes.length+' bytes)');
