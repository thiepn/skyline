"""Check exact Phase 05 content preservation and all release payload fingerprints."""
from pathlib import Path
import hashlib,base64,json
R=Path(__file__).resolve().parent
sha=lambda p: hashlib.sha256(p.read_bytes()).hexdigest()
assert sha(R/'skyline3-marina-r5.html')=='3dbab28a314e6d452c0d355a01e6fe9dd467f0d7fb850b819ee16d4ff09fd4be'
assert sha(R/'rc1.html')=='95f36ad2158d6d98408323bf46874fe7d0c064739fe8397e7a6a7a2516e8202f'
assert (R/'collision-baseline.json').read_bytes()==(R/'collision.json').read_bytes()
a=json.loads((R/'bundle-r5.json').read_text());b=json.loads((R/'bundle-r6.json').read_text())
s=(R/'skyline3-rc1.html').read_text();i=s.index('const art30=prepareArt30(')+len('const art30=prepareArt30(');j=s.index(');let removed30=0;',i);assert json.loads(s[i:j])==b
count=total=0
def check(d,k,hk):
    global count,total
    raw=base64.b64decode(d[k],validate=True);h=2166136261
    for n in raw:h=((h^n)*16777619)&0xffffffff
    assert d.pop(hk)==h;count+=1;total+=len(raw)
for t in b['textures']:check(t,'data','hash06')
for m in b['groups']:
    for key in ('vertices','indices'):check(m,key,key+'Hash06')
assert a==b and count==83 and total==13999824
print(f'PASS: {count} fingerprints, {total} raw bytes, exact original imported bundle and frozen collision capture')
