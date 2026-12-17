// Original visual-only facade detailing, limited to nearby scenic houses.
function marinaFacade02b(x,z,w,d,h,style){
 if(Math.abs(x)>38||z<0||z>22)return;
 const y=-23,top=y+h,trim=[.89,.83,.70],stone=[.70,.63,.52],wood=[[.18,.34,.34],[.24,.39,.33],[.29,.40,.48],[.38,.29,.22]][style];
 const face=(axis,side,center,level)=>{
  const p=(u,v,o=.075)=>axis==='z'?[center+u,level+v,z+d/2+o]:[x+side*(w/2+o),level+v,center+u];
  const panel=(a,b,c,e,col,o)=>quad(p(a,c,o),p(b,c,o),p(b,e,o),p(a,e,o),col);
  for(const s of [-1,1]){panel(s*.47,s*.56,0,1.20,trim,.08);panel(s*.59,s*.85,.07,1.15,wood,.07);for(let i=0;i<3;i++)panel(s*.61,s*.83,.22+i*.28,.25+i*.28,[.12,.22,.21],.081);}
  for(let i=0;i<8;i++){const a=i*Math.PI/8,b=(i+1)*Math.PI/8;quad(p(.45*Math.cos(a),1.2+.45*Math.sin(a),.08),p(.56*Math.cos(a),1.2+.56*Math.sin(a),.08),p(.56*Math.cos(b),1.2+.56*Math.sin(b),.08),p(.45*Math.cos(b),1.2+.45*Math.sin(b),.08),trim);}
  panel(-.62,.62,-.09,-.02,stone,.09);panel(-.03,.03,.06,1.35,trim,.09);panel(-.40,.40,.58,.63,trim,.09);
 };
 for(let f=y+1.1;f<top-1.8;f+=3.1){for(let j=-w/2+1;j<w/2-.5;j+=2.2)face('z',1,x+j,f);for(let j=-d/2+1;j<d/2-.5;j+=2.2)face('x',x<0?1:-1,z+j,f);}
 // Three understated belt courses, no geometry on traversable roofs.
 for(let f=y+4;f<top-2;f+=6.2)box(x,f,z,w+.06,.075,d+.06,stone);
}
