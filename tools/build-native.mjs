import {mkdirSync,readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
// Called after tools/prepare.mjs. A minimal direct-entry distribution; no package installation.
const dir='native-dist',entries=[['marina-release.html','index.html'],['classic.html','classic.html']];
mkdirSync(dir,{recursive:true});const files=entries.map(([source,path])=>{const bytes=readFileSync('public/'+source);writeFileSync(dir+'/'+path,bytes);return{path,bytes:bytes.length,sha256:createHash('sha256').update(bytes).digest('hex')};});
writeFileSync(dir+'/manifest.json',JSON.stringify({version:'2.0-rc.1',renderer:'native WebGL',files},null,2)+'\n');
writeFileSync(dir+'/README.txt','SKYLINE 2.0 RC 1 (native WebGL)\nOpen index.html in a desktop browser for the release candidate, or classic.html for original V11. Serve this folder from a single stable origin to share records between builds. Browser file-origin local storage may differ by file. No network dependencies. This is a candidate, not an authorized production deployment.\n');
console.log('Native release package:',JSON.stringify(files));
