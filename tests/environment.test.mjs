import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {environmentPreview} from '../tools/environment.mjs';
const base=readFileSync('public/marina-pbr.html','utf8'),candidate=readFileSync('public/marina-environment.html','utf8');
test('environment is deterministic, fail closed, limited to renderer region',()=>{
 assert.equal(environmentPreview(base),candidate);assert.throws(()=>environmentPreview(candidate));assert.throws(()=>environmentPreview('invalid'));
 assert.equal(candidate.split('// SKYLINE_ENVIRONMENT_04')[0],base.slice(0,base.indexOf('const worldVS=')));
 assert.equal(candidate.slice(candidate.indexOf('const shadowTex=')),base.slice(base.indexOf('const shadowTex=')));
 assert.equal((candidate.match(/vec3\(-\.69,\.55,\.47\)/g)||[]).length,2);
 assert.ok(candidate.includes('let light=[-.69,.55,.47]'));
});
