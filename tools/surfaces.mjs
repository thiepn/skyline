import {createHash} from 'node:crypto';
import {generateSurfaceAtlases} from '../assets/surface-kit-06.mjs';
const sha=b=>createHash('sha256').update(b).digest('hex');
export function surfacePreview(html,atlases=generateSurfaceAtlases()){
 if(html.includes('SKYLINE_SURFACES_06'))throw Error('Surface preview already applied');
 const once=(a,b)=>{if(html.split(a).length!==2)throw Error('Surface anchor invalid: '+a.slice(0,100));html=html.replace(a,()=>b)};
 const atlas=/const materialAlbedo=makeMaterialAtlas\('[A-Za-z0-9+/=]+'\),materialNormal=makeMaterialAtlas\('[A-Za-z0-9+/=]+'\);/g;
 if([...html.matchAll(atlas)].length!==1)throw Error('Surface atlas anchor invalid');
 html=html.replace(atlas,()=>`// SKYLINE_SURFACES_06\nconst materialAlbedo=makeMaterialAtlas('${atlases.albedo.toString('base64')}'),materialNormal=makeMaterialAtlas('${atlases.normal.toString('base64')}');`);
 once('g.generateMipmap(g.TEXTURE_2D);return t;}','g.generateMipmap(g.TEXTURE_2D);if(typeof g.TEXTURE_MAX_LEVEL===\'number\')g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MAX_LEVEL,4);return t;}');
 const start=html.indexOf('const worldVS='),end=html.indexOf('const sky=',start);if(start<0||end<=start)throw Error('Surface shader boundary');
 let shader=html.slice(start,end);
 const replace=(a,b)=>{if(shader.split(a).length!==2)throw Error('Surface shader anchor invalid: '+a.slice(0,100));shader=shader.replace(a,()=>b);};
 replace('float glass=step(c.r,c.b*.73)*step(c.g,.46)*(1.-step(.42,c.r));float leaf=step(c.r*1.16,c.g)*step(c.b*1.15,c.g)*step(c.g,.63);float tile=step(c.g*1.42,c.r)*step(c.b*1.65,c.r)*step(.18,c.g)*smoothstep(.15,.55,top)*(1.-step(.985,top));float wood=step(c.r*1.20,c.g)*step(.20,c.b)*step(c.b,c.g*1.55)*(1.-glass)*(1.-leaf);float vivid=step(.49,sat)*step(.60,max(max(c.r,c.g),c.b));',
 'float peak=max(max(c.r,c.g),c.b);float vivid=max(step(.49,sat)*step(.60,peak),step(.40,sat)*step(.59,peak)*step(.10,c.b)*step(c.r*.72,c.b));float glass=step(c.r*1.25,c.b)*step(c.r*1.15,c.g)*step(c.g,.40)*step(c.b,.43)*(1.-step(.72,top));float leaf=step(c.r*1.19,c.g)*step(c.b*1.26,c.g)*step(c.g,.63);float tile=step(c.g*1.40,c.r)*step(c.b*1.65,c.r)*step(.16,c.g)*smoothstep(.13,.45,top)*(1.-step(.985,top));float wood=step(.085,sat)*step(peak,.55)*(1.-glass)*(1.-leaf)*(1.-step(.72,top));');
 replace('float mat=1.;if(c.r>.45&&c.g>c.r*.76&&c.b<c.r*.88)mat=0.;if(top>.74)mat=3.;if(tile>.5)mat=2.;if(wood>.5&&top<.72)mat=4.;if(glass>.5)mat=5.;if(leaf>.5)mat=6.;if(max(max(c.r,c.g),c.b)<.24)mat=7.;',
 'float mat=1.;if(c.r>.50&&c.g>c.r*.84&&c.b>c.r*.60&&c.b<c.r*.91)mat=0.;if(top>.74)mat=3.;if(tile>.5)mat=2.;if(wood>.5)mat=4.;if(glass>.5)mat=5.;if(leaf>.5)mat=6.;if(peak<.22&&sat<.09)mat=7.;');
 replace('float det=1.-smoothstep(19.,76.,d);','float det=1.-smoothstep(22.,88.,d);');
 replace('vec2 tileUV=uv/(mat==2.?1.55:mat==4.?1.10:mat==6.?1.35:2.55);','vec2 tileUV=uv/(mat==0.?2.8:mat==2.?2.1:mat==3.?3.5:mat==4.?1.45:mat==6.?1.5:3.0);');
 replace('float amount=(quality>.65?.80:.55)*det+.14;vec3 rel=tex*1.22;base*=mix(vec3(1.),rel,amount);rough=nr.b;mott=tex.g;',
 'float amount=(quality>.65?.88:.60)*det;vec3 rel=tex/0.88;base*=mix(vec3(1.),rel,amount);rough=mix(.82,nr.b,det);mott=tex.g;float wall=(1.-step(.74,top))*(1.-step(1.5,mat));float patina=fbm(uv*vec2(.45,.17));float damp=1.-smoothstep(-22.8,-19.,world.y);base*=1.-wall*det*(.10*smoothstep(.57,.84,patina)+.14*damp);');
 replace('vec2 bump=(nr.rg*2.-1.)*det*.66;','vec2 bump=(nr.rg*2.-1.)*det*.90;');
 replace('vec3 bit=top>.7?vec3(0.,0.,1.):vec3(0.,1.,0.);bit=normalize(bit-n*dot(n,bit));','vec3 axisV=top>.7?vec3(0.,0.,1.):vec3(0.,1.,0.);vec3 bit=normalize(cross(n,t));bit*=dot(bit,axisV)<0.?-1.:1.;');
 replace('if(glass>.5){rough=.25;base+=vec3(.010,.020,.027);}if(leaf>.5)rough=.91;',
 'if(glass>.5&&vivid<.5){rough=.20;float fresnel=pow(1.-clamp(dot(n,view),0.,1.),4.);base+=mix(vec3(.012,.024,.036),vec3(.10,.19,.27),fresnel*.68);}if(leaf>.5)rough=.89;');
 replace('(.06+.20*glass)','(.055+.25*glass*(1.-vivid))');
 replace('float fres=pow(1.-clamp(dot(view,wn),0.,1.),4.);','float fres=.02+.98*pow(1.-clamp(dot(view,wn),0.,1.),5.);');
 replace('float glint=pow(max(0.,dot(reflect(-sun,wn),view)),115.);','float glint=pow(max(0.,dot(reflect(-sun,wn),view)),150.);');
 return html.slice(0,start)+shader+html.slice(end);
}
export function surfaceMetadata(a){return {albedoSHA256:sha(a.albedo),normalSHA256:sha(a.normal),bytes:a.albedo.length+a.normal.length,width:1024,height:512,channels:4};}
