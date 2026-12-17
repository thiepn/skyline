import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {harborPreview} from '../tools/harbor.mjs';
test('harbor generation deterministic and fail closed',()=>{const b=readFileSync('public/marina-environment.html','utf8'),p=readFileSync('public/marina-harbor.html','utf8');assert.equal(harborPreview(b),p);assert.throws(()=>harborPreview(p));assert.throws(()=>harborPreview('bad'));assert.equal(p.slice(p.indexOf('const worldVS=')),b.slice(b.indexOf('const worldVS=')));});
