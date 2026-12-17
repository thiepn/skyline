// Original periodic material atlas. No third-party assets or runtime network.
export const SIZE={width:1024,height:512,cell:256,gutter:16,core:224};
export const MATERIALS=['limestone','stucco','terracotta','paving','painted timber','glass','foliage','iron'];
const fract=x=>x-Math.floor(x),clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),wrap=(x,n)=>((x%n)+n)%n;
function hash(x,y,k){let n=Math.imul(x+131,0x9e3779b1)^Math.imul(y+271,0x85ebca77)^Math.imul(k+37,0xc2b2ae3d);n=Math.imul(n^(n>>>16),0x7feb352d);n=Math.imul(n^(n>>>15),0x846ca68b);return ((n^(n>>>16))>>>0)/4294967295;}
function noise(u,v,nx,ny,k){let x=u*nx,y=v*ny,i=Math.floor(x),j=Math.floor(y),a=fract(x),b=fract(y);a=a*a*(3-2*a);b=b*b*(3-2*b);const h=(s,t)=>hash(wrap(i+s,nx),wrap(j+t,ny),k);return (h(0,0)*(1-a)+h(1,0)*a)*(1-b)+(h(0,1)*(1-a)+h(1,1)*a)*b;}
function smooth(a,b,x){x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x);}
export function surface(id,u,v){u=fract(u);v=fract(v);const n=(x,y,k)=>noise(u,v,x,y,k+id*23);const broad=n(4,4,0)-.5,med=n(15,15,1)-.5,fine=n(65,65,2)-.5,grain=n(112,112,3)-.5;let lum=1,h=0,r=.8,tint=0;
 if(id===0||id===3){const rows=id===0?4:5,cols=id===0?3:5,j=Math.floor(v*rows),x=u*cols+(j%2&&id===0?.5:0),i=Math.floor(x);const edge=Math.min(fract(x),1-fract(x),fract(v*rows),1-fract(v*rows));const joint=smooth(.018,.052,edge+fine*.018),block=hash(wrap(i,cols),j,97+id)-.5;lum=.98+.11*block+.10*broad+.06*med+.045*fine-.24*(1-joint);h=.10*joint+.023*med+.012*fine+.006*grain;r=.83+.10*(1-joint)+.06*med;tint=.028*block;}
 else if(id===1){const mottled=n(7,11,4)-.5,patch=smooth(.50,.84,n(3,5,5));lum=.99+.13*broad+.11*mottled+.065*fine-.09*patch;h=.035*med+.018*fine+.009*grain;r=.84+.10*med;tint=.025*broad;}
 else if(id===2){const y=v*8,j=Math.floor(y),x=u*6+(j%2)*.5,edge=Math.min(fract(x),1-fract(x)),lap=smooth(.025,.12,fract(y)),ridge=.5+.5*Math.cos(fract(x)*Math.PI*2),variation=hash(wrap(Math.floor(x),6),j,61)-.5;lum=.89+.16*ridge+.09*variation+.06*med-.17*(1-lap)-.05*(1-smooth(.015,.065,edge));h=.16*ridge+.045*lap+.014*fine;r=.74+.10*med;tint=.035*variation;}
 else if(id===4){const fiber=n(42,3,7)-.5,thin=n(100,5,8)-.5,planks=smooth(.013,.05,Math.min(fract(u*4),1-fract(u*4)));lum=.99+.12*fiber+.055*thin+.08*broad-.17*(1-planks);h=.045*fiber+.012*thin+.032*planks;r=.65+.13*med;tint=.015*fiber;}
 else if(id===5){lum=1+.035*broad+.025*med;h=.002*med;r=.19+.05*med;tint=-.02;}
 else if(id===6){const veins=n(20,35,7)-.5;lum=.96+.14*broad+.12*med+.12*veins+.07*fine;h=.02*med+.017*fine;r=.88+.07*med;tint=.035*med;}
 else {lum=.98+.09*broad+.055*fine;h=.011*fine;r=.48+.13*med;tint=.008*broad;}
 return {lum,h,r:clamp(r,.13,.98),tint};
}
export function generateSurfaceAtlases(){const {width,height,cell,gutter,core}=SIZE,albedo=Buffer.alloc(width*height*4),normal=Buffer.alloc(albedo.length);const byte=x=>Math.round(clamp(x,0,1)*255);for(let id=0;id<8;id++){const ox=id%4*cell,oy=Math.floor(id/4)*cell;const tex=Array.from({length:core*core},(_,i)=>surface(id,(i%core+.5)/core,(Math.floor(i/core)+.5)/core));const at=(x,y)=>tex[wrap(y,core)*core+wrap(x,core)];for(let y=0;y<cell;y++)for(let x=0;x<cell;x++){let u=x-gutter,v=y-gutter,p=at(u,v),dx=(at(u+1,v).h-at(u-1,v).h)*1.6,dy=(at(u,v+1).h-at(u,v-1).h)*1.6,i=((oy+y)*width+ox+x)*4;albedo[i]=byte((p.lum+p.tint)*.88);albedo[i+1]=byte(p.lum*.88);albedo[i+2]=byte((p.lum-p.tint)*.88);albedo[i+3]=255;normal[i]=byte(.5-dx);normal[i+1]=byte(.5-dy);normal[i+2]=byte(p.r);normal[i+3]=255;}}return {albedo,normal};}
