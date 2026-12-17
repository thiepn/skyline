import { readFileSync,writeFileSync } from 'node:fs';
// All replacements are gated by the checksum in prepare.mjs, and must match exactly once.
export function marinaPreview(html,art=readFileSync('assets/marina-phase02.js','utf8')){
 const replace=(pattern,value)=>{const matches=html.match(new RegExp(pattern.source,pattern.flags.includes('g')?pattern.flags:pattern.flags+'g'));if(matches?.length!==1)throw Error('Marina anchor missing/ambiguous: '+pattern);html=html.replace(pattern,()=>value)};
 replace(/^\{let x=37,z=4;box\(x,-23,z,14,2,14,ochre\);[^\n]*\}$/m,art+'\nmarinaLighthouse02();');
 replace(/^\{let x=37,z=4;for\(let i=0;i<16;i\+\+\)\{let a=i\*Math.PI\/8,b=\(i\+1\)\*Math.PI\/8;column[^\n]*\}$/m,'// Replaced by Marina 02 lantern.');
 replace(/^\{let x=37,z=4; \/\/ lantern sill and roof cornice\n[^\n]*\}$/m,'// Replaced by Marina 02 cornice.');
 replace(/^\{let x=37,z=4;for\(let i=0;i<16;i\+\+\)\{let a=i\*Math.PI\/8,b=\(i\+1\)\*Math.PI\/8;quad[^\n]*\}$/m,'// Replaced by Marina 02 gallery.');
 replace(/function cityLandmarks11\(\)\{coastalLantern11\(\);/,'function cityLandmarks11(){');
 replace(/^cityLandmarks11\(\);$/m,'cityLandmarks11();\nmarinaPaving02();');
 return html;
}
if(import.meta.url===new URL(process.argv[1],'file:').href){writeFileSync('public/marina.html',marinaPreview(readFileSync('public/classic.html','utf8')));}
