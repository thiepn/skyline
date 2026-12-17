"""Direct indexed vs unindexed WebGL2 draw comparison, not a Three/PBR test."""
from pathlib import Path
import base64, json, os
from playwright.sync_api import sync_playwright
root=Path('public/models/marina-lighthouse')
payload=[base64.b64encode(Path(str(root)+suffix).read_bytes()).decode() for suffix in ['.glb','-indexed.glb']]
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH','/usr/bin/chromium'),headless=False,args=['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    page=browser.new_page();errors=[];page.on('pageerror',lambda e: errors.append(str(e)))
    page.set_content('<canvas width="480" height="480"></canvas>')
    result=page.evaluate('''payload=>{
      const gl=document.querySelector('canvas').getContext('webgl2',{antialias:false,preserveDrawingBuffer:true});if(!gl)throw Error('WebGL2 unavailable');
      const shader=(type,source)=>{let s=gl.createShader(type);gl.shaderSource(s,source);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s;};
      const prog=gl.createProgram();gl.attachShader(prog,shader(gl.VERTEX_SHADER,`#version 300 es
      in vec3 position;in vec3 normal;in vec4 color;out vec3 rgb;void main(){vec3 p=position-vec3(37.,-5.,4.);float x=.866*p.x-.5*p.z;float z=.5*p.x+.866*p.z;gl_Position=vec4(x/20.,(p.y+.22*z)/20.,-z/25.,1.);rgb=color.rgb*(.25+.75*max(dot(normal,normalize(vec3(.4,.8,.5))),0.));}`));
      gl.attachShader(prog,shader(gl.FRAGMENT_SHADER,`#version 300 es
      precision highp float;in vec3 rgb;out vec4 outColor;void main(){outColor=vec4(pow(clamp(rgb,0.,1.),vec3(1./2.2)),1.);}`));gl.linkProgram(prog);if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(prog));gl.useProgram(prog);gl.enable(gl.DEPTH_TEST);
      function draw(encoded){const bytes=Uint8Array.from(atob(encoded),c=>c.charCodeAt(0)),d=new DataView(bytes.buffer),n=d.getUint32(12,true),doc=JSON.parse(new TextDecoder().decode(bytes.subarray(20,20+n))),bin=bytes.subarray(28+n);gl.clearColor(.12,.17,.22,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);let count=0;
        for(const primitive of doc.meshes[0].primitives){let vao=gl.createVertexArray();gl.bindVertexArray(vao);let buffers=[];const bind=(i,target)=>{const a=doc.accessors[i],v=doc.bufferViews[a.bufferView],b=gl.createBuffer();buffers.push(b);gl.bindBuffer(target,b);gl.bufferData(target,bin.subarray(v.byteOffset,v.byteOffset+v.byteLength),gl.STATIC_DRAW);return a;};
          for(const [name,attr] of [['position','POSITION'],['normal','NORMAL'],['color','COLOR_0']]){let a=bind(primitive.attributes[attr],gl.ARRAY_BUFFER),loc=gl.getAttribLocation(prog,name);gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,a.type==='VEC4'?4:3,a.componentType,!!a.normalized,0,0);}
          if(primitive.indices!==undefined){const a=bind(primitive.indices,gl.ELEMENT_ARRAY_BUFFER);gl.drawElements(gl.TRIANGLES,a.count,a.componentType,0);count+=a.count;}else{const a=doc.accessors[primitive.attributes.POSITION];gl.drawArrays(gl.TRIANGLES,0,a.count);count+=a.count;}
          gl.bindVertexArray(null);gl.deleteVertexArray(vao);buffers.forEach(b=>gl.deleteBuffer(b));}
        gl.finish();const pix=new Uint8Array(480*480*4);gl.readPixels(0,0,480,480,gl.RGBA,gl.UNSIGNED_BYTE,pix);return {pix,count,error:gl.getError()};}
      const a=draw(payload[0]),b=draw(payload[1]);let max=0,changed=0,total=0,nonBackground=0;for(let i=0;i<a.pix.length;i++){const e=Math.abs(a.pix[i]-b.pix[i]);max=Math.max(max,e);total+=e;if(e)changed++;if(i%4===0&&a.pix[i]!==31)nonBackground++;}return {counts:[a.count,b.count],errors:[a.error,b.error],maxChannelDifference:max,changedChannels:changed,meanChannelDifference:total/a.pix.length,nonBackground};
    }''',payload)
    assert result['counts']==[45492,45492] and result['errors']==[0,0] and not errors
    assert result['nonBackground']>5000 and result['maxChannelDifference']<=2 and result['meanChannelDifference']<.01,result
    print(json.dumps(result));browser.close()
