from pathlib import Path
import hashlib,re,base64
from PIL import Image
import numpy as np
old=Path('skyline-v10.html').read_text();new=Path('skyline-v11.html').read_text()
for label,a,b in [('main route definition','const coords=','// Alternative routes'),('broad phase collision indexing','// Broad phase:','// Native WebGL'),('audio, save data and input','let audio=null','function overlap('),('movement and course progression','function overlap(','let roll=')]:
 assert old[old.index(a):old.index(b)]==new[new.index(a):new.index(b)],label
 print('PASS byte-identical',label)
for name,enc in zip(['material-albedo.png','material-normal-roughness.png'],re.findall(r"makeMaterialAtlas\('([A-Za-z0-9+/=]+)'\)",new)):
 raw=base64.b64decode(enc);arr=np.frombuffer(raw,np.uint8).reshape((512,1024,4));assert np.array_equal(arr,np.asarray(Image.open(name)))
 for i in range(8):
  row,col=divmod(i,4);tile=arr[row*256:(row+1)*256,col*256:(col+1)*256];core=tile[16:240,16:240];idx=np.arange(-16,240)%224;assert np.array_equal(tile,core[np.ix_(idx,idx)])
 print('PASS embedded atlas and all 8 gutters',name,hashlib.sha256(raw).hexdigest())
assert re.findall(r"makeMaterialAtlas\('([A-Za-z0-9+/=]+)'\)",old)==re.findall(r"makeMaterialAtlas\('([A-Za-z0-9+/=]+)'\)",new)
assert not re.search(r'<script[^>]+src=|<link[^>]+href=|\bfetch\(',new)
assert Path('authored-assets-v11.js').read_text() in new
print('PASS original embedded material maps retained; authored mesh kit embedded; no external script/link/fetch')
