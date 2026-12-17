import { mkdtempSync, copyFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
const base=mkdtempSync(join(tmpdir(),'skyline-regress-'));
try {
 for(const name of ['regression-v11.cjs','skyline-v3.html','skyline-v4.html','skyline-v5.html']) copyFileSync('tests/legacy/'+name,join(base,name));
 for(const input of ['classic','bridge','marina','marina-three','marina-pbr','marina-pbr-three','marina-environment','marina-harbor','marina-surfaces','marina-assets','marina-runtime','marina-runtime-served','marina-premium','marina-release']) {
  copyFileSync('public/'+input+'.html',join(base,'skyline-v11.html'));
  console.log('=== '+input+' regression ===');
  const r=spawnSync(process.execPath,['regression-v11.cjs'],{cwd:base,stdio:'inherit'});
  if(r.error||r.status!==0) throw r.error||Error(input+' regression failed: '+r.status);
 }
} finally {rmSync(base,{recursive:true,force:true})}
