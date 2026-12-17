// Same-origin, all-or-nothing download. The child renderer independently checks its pinned fingerprints.
export async function loadRuntimeBundle08(base, timeout=8000){
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),timeout),root=new URL('asset-first/',base);
 const fetchFile=async path=>{const response=await fetch(new URL(path,root),{signal:controller.signal,credentials:'same-origin',redirect:'error'});if(!response.ok)throw Error('Asset HTTP '+response.status);return response;};
 try{
  const m=await (await fetchFile('manifest.json')).json();
  if(m.version!==1||m.meshFormat!=='SKM1 little-endian'||m.instances?.length!==25||m.textures?.length!==2)throw Error('Invalid asset manifest');
  const meshNames=new Set(),files=Object.create(null),textures=[];
  const jobs=m.instances.map((x,i)=>{if(!/^(house|pine|sailboat)-\d{3}\.skm$/.test(x.name)||meshNames.has(x.name)||!Number.isInteger(x.bytes)||x.bytes<=16||x.bytes>200000)throw Error('Invalid mesh entry');meshNames.add(x.name);return {path:x.name,bytes:x.bytes,sha256:x.sha256,store:b=>files[x.name]=b};});
  m.textures.forEach((x,i)=>{if(x.path!==['albedo.rgba','normal.rgba'][i]||x.width!==1024||x.height!==512||x.format!=='RGBA8'||x.bytes!==2097152)throw Error('Invalid texture entry');jobs.push({path:x.path,bytes:x.bytes,sha256:x.sha256,store:b=>textures[i]=b});});
  let next=0;async function worker(){while(next<jobs.length){const j=jobs[next++];if(!/^[a-f0-9]{64}$/.test(j.sha256))throw Error('Invalid asset digest');const b=await (await fetchFile(j.path)).arrayBuffer();if(b.byteLength!==j.bytes)throw Error('Asset size mismatch');const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b)),v=>v.toString(16).padStart(2,'0')).join('');if(digest!==j.sha256)throw Error('Asset digest mismatch');j.store(b);}}
  await Promise.all(Array.from({length:6},worker));return {files,textures};
 }finally{clearTimeout(timer);controller.abort();}
}
