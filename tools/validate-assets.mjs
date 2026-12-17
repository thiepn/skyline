import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
const manifest=JSON.parse(readFileSync('assets/manifest.json','utf8')),ids=new Set();
for(const a of manifest.assets){
 if(ids.has(a.id)||!a.author||!a.license||!a.source||!a.attribution||!a.modifications||!/^[a-f0-9]{64}$/.test(a.sha256)||!/^[\w.-]+(?:\/[\w.-]+)*$/.test(a.path)||a.path.split('/').some(s=>s==='.'||s==='..'))throw Error('Invalid asset entry: '+a.id);
 ids.add(a.id);const actual=createHash('sha256').update(readFileSync('assets/'+a.path)).digest('hex');if(actual!==a.sha256)throw Error('Asset checksum mismatch: '+a.id);
 console.log('PASS',a.id,actual);
}
