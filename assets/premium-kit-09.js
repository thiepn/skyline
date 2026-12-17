// Original visual-only Mediterranean quay kit; stable authored materials and no RNG/collider calls.
function quay09(x,z,w,d){
 const stone=paint07(0,[.72,.66,.55]),wet=paint07(0,[.43,.46,.39]),pave=paint07(3,[.75,.71,.60]),iron=paint07(7,[.16,.19,.19]);
 // Houses stand on visible masonry caissons instead of floating above the waterline.
 box(x,-27.1,z,w+.70,3.98,d+.70,wet);box(x,-25.15,z,w+.86,1.98,d+.86,stone);box(x,-23.18,z,w+1.25,.18,d+1.25,pave);
 // Waterfront apron on the seaward side, away from the playable course.
 const side=x>0?1:-1,sx=x+side*(w/2+1.12);
 box(sx,-26.35,z,1.70,3.17,d+.85,stone);box(sx,-23.18,z,1.86,.18,d+1.05,pave);
 for(const a of [-1,1]){const zz=z+a*(d/2-.45);column(sx,-23,zz,.095,.64,iron,8,.075);column(sx,-22.36,zz,.15,.08,iron,8);}
}
function roof09(x,z,w,d,top,hh,style,a,b,l,r,tile,base){
 // Individual overlapping courses; hipped ends on alternating buildings.
 const hip=(style%2)?Math.min(1.7,d*.20):0,rows=Math.max(7,Math.ceil(w/1.05));
 const shade=(k,s)=>.91+.08*Math.sin(k*2.39+style*1.7)+.035*s;
 for(const s of [-1,1])for(let k=0;k<rows;k++){
  const q=k/rows,t=(k+1)/rows;
  const p=(u,v,offset)=>[x+s*(w/2+.23)*(1-u),top+hh*u+offset,l+hip*u+v*(r-l-2*hip*u)];
  const y=k===rows-1?0:.025;
  quad(p(q,0,y),p(q,1,y),p(t,1,.025),p(t,0,.025),tile,shade(k,s));
  if(k>0)quad(p(q,0,-.025),p(q,1,-.025),p(q,1,.025),p(q,0,.025),tile,.68);
 }
 for(const e of [l,r]){const sign=e===l?1:-1;if(hip){tri([a,top,e],[b,top,e],[x,top+hh,e+sign*hip],tile,.83);}else{tri([a,top,e],[b,top,e],[x,top+hh,e],base);const col=paint07(7,[.22,.19,.16]);const zz=e+sign*-.018;for(let i=0;i<5;i++){const u=(i-2)*.11;quad([x+u-.035,top+.35,zz],[x+u+.035,top+.35,zz],[x+u+.035,top+.70,zz],[x+u-.035,top+.70,zz],col);}}}
}
function crown09(x,y,z,rx,ry,rz,col,phase){
 // Irregular overlapping crowns with finer silhouette than the legacy leaf masses.
 const p=(j,i)=>{const b=j*Math.PI/5,a=i*Math.PI/5,rr=1+.09*Math.sin(5*a+phase)*Math.sin(3*b+phase)+.045*Math.cos(7*a-2*b);return[x+rx*Math.sin(b)*Math.cos(a)*rr,y+ry*Math.cos(b)*rr,z+rz*Math.sin(b)*Math.sin(a)*rr]};
 for(let j=0;j<5;j++)for(let i=0;i<10;i++){
  const sh=.91+.105*Math.sin(i*2.1+j*1.6+phase);quad(p(j,i),p(j,i+1),p(j+1,i+1),p(j+1,i),col,sh);
 }
}
function pine09(x,y,z,h){
 const bark=paint07(4,[.38,.29,.19]),fol=paint07(6,[.22,.36,.19]),fol2=paint07(6,[.27,.40,.21]);
 // Stone planting pier connects roots to the scene and hides floating trunks.
 box(x,y-3.5,z,1.30,3.35,1.30,paint07(0,[.66,.61,.50]));column(x,y-.15,z,.87,.23,paint07(0,[.78,.71,.58]),12);
 const fork=[x+.06*h,y+.52*h,z-.035*h];twig11([x,y,z],fork,.046*h,bark);
 for(let i=0;i<4;i++){const a=i*2.399+x*.08,rr=h*(.20+(i%2)*.045),b=[x+rr*Math.cos(a),y+h*(.73+.025*(i%3)),z+rr*Math.sin(a)];twig11(fork,b,h*.022,bark);crown09(...b,h*.235,h*.12,h*.22,i%2?fol:fol2,a);}
 crown09(x,y+h*.89,z,h*.23,h*.12,h*.22,fol2,x*.1);
}
