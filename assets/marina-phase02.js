// Original SKYLINE 2.0 Marina art source. Visual geometry only; no collision or RNG calls.
function marinaLighthouse02(){
 const x=37,z=4,stone=[.84,.77,.64],iv=[.96,.91,.79],copper=[.24,.42,.39],iron=[.13,.19,.19];
 const point=(r,a,y)=>[x+r*Math.cos(a),y,z+r*Math.sin(a)];
 const ring=(r1,r2,y1,y2,c,n=48)=>{for(let j=0;j<n;j++){let a=j*2*Math.PI/n,b=(j+1)*2*Math.PI/n;quad(point(r1,a,y1),point(r1,b,y1),point(r2,b,y2),point(r2,a,y2),c,.92+.08*Math.cos(a-2.2));}};
 const profile=(levels,c)=>{for(let j=1;j<levels.length;j++)ring(levels[j-1][0],levels[j][0],levels[j-1][1],levels[j][1],c)};
 // A stepped harbour bastion and a tapered limestone tower, individually laid ashlar courses.
 box(x,-23,z,14,1.9,14,[.67,.59,.47]);box(x,-21.1,z,13.7,.32,13.7,iv);
 box(x,-20.78,z,10.6,1.08,10.6,stone);box(x,-19.70,z,10.9,.18,10.9,iv);
 const radius=y=>3.76-(y+19.52)*.052;
 for(let k=0;k<37;k++){let y=-19.52+k*.665,Y=y+.665,r=radius(y),R=radius(Y);ring(r-.035,R-.035,y,Y,[.53,.48,.39]);
  for(let j=0;j<24;j++){let a=(j+(k%2)*.5)*Math.PI/12+.009,b=a+Math.PI/12-.018;
   let c=[.83,.77,.66].map(v=>v*(.96+.05*Math.sin(k*7.1+j*2.7)));quad(point(r,a,y+.017),point(r,b,y+.017),point(R,b,Y-.017),point(R,a,Y-.017),c,.94+.06*Math.cos(a-2.2));}}
 // Radial slit windows, recessed dark glazing and limestone jambs.
 for(let k=0;k<5;k++){let y=-16.3+k*4.25,a=-Math.PI*.82+(k%2)*.65,r=radius(y)+.025;
  const p=(u,v,o=0)=>[x+(r+o)*Math.cos(a)-u*Math.sin(a),y+v,z+(r+o)*Math.sin(a)+u*Math.cos(a)];
  quad(p(-.23,0),p(.23,0),p(.23,1.25),p(-.23,1.25),[.10,.17,.19]);
  for(let j=0;j<12;j++){let t=j*Math.PI/12,b=(j+1)*Math.PI/12;tri(p(0,1.25),p(.23*Math.cos(t),1.25+.23*Math.sin(t)),p(.23*Math.cos(b),1.25+.23*Math.sin(b)),[.10,.17,.19]);quad(p(.23*Math.cos(t),1.25+.23*Math.sin(t),.025),p(.34*Math.cos(t),1.25+.34*Math.sin(t),.025),p(.34*Math.cos(b),1.25+.34*Math.sin(b),.025),p(.23*Math.cos(b),1.25+.23*Math.sin(b),.025),iv);}
  for(let s of [-1,1])quad(p(s*.23,0,.03),p(s*.34,0,.03),p(s*.34,1.25,.03),p(s*.23,1.25,.03),iv);
  quad(p(-.39,-.07,.06),p(.39,-.07,.06),p(.39,0,.06),p(-.39,0,.06),iv);}
 profile([[2.48,5.08],[2.65,5.22],[2.65,5.40],[3.32,5.58],[3.32,5.83],[3.05,5.98],[2.36,5.98]],iv);
 disc(x,5.98,z,3.05,stone,48);
 for(let j=0;j<24;j++){let a=j*Math.PI/12,b=(j+1)*Math.PI/12;twig11(point(3.04,a,5.98),point(3.04,a,6.85),.035,iron);twig11(point(3.04,a,6.82),point(3.04,b,6.82),.038,iron);twig11(point(3.04,a,6.16),point(3.04,b,6.16),.022,iron);}
 // Twelve glazed bays beneath a patinated copper cupola; opaque glass is intentional in Classic.
 for(let j=0;j<12;j++){let a=j*Math.PI/6,b=(j+1)*Math.PI/6,r=2.18;
  quad(point(r,a,6.08),point(r,b,6.08),point(r,b,8.35),point(r,a,8.35),[.20+.035*(j%3),.35+.03*(j%3),.39+.03*(j%3)]);
  for(let h of [6.8,7.56])twig11(point(r,a,h),point(r,b,h),.035,iron);
  twig11(point(r,a,6.04),point(r,a,8.40),.075,iron);
  let m=(a+b)/2;twig11(point(r*Math.cos(Math.PI/12),m,6.04),point(r*Math.cos(Math.PI/12),m,8.4),.027,iron);}
 profile([[2.18,8.34],[2.54,8.43],[2.67,8.58],[2.67,8.78],[2.49,8.87]],iv);
 const roof=[[2.49,8.87],[2.29,9.24],[1.94,9.70],[1.52,10.08],[1.03,10.35],[.52,10.52],[.20,10.56]];
 profile(roof,copper);for(let j=0;j<16;j++){let a=j*Math.PI/8;for(let i=1;i<roof.length;i++)twig11(point(roof[i-1][0]+.018,a,roof[i-1][1]+.015),point(roof[i][0]+.018,a,roof[i][1]+.015),.025,[.31,.48,.43]);}
 profile([[.25,10.53],[.26,10.70],[.11,10.83],[.11,11.31],[.22,11.40],[.04,11.63]],[.68,.49,.21]);
 for(let s of [-1,1]){box(x+s*5.2,-20.78,z,1.15,.42,8,iv);olive11(x+s*5.2,-20.36,z+3.8,2.7);olive11(x+s*5.2,-20.36,z-3.8,2.35);}
}
function marinaPaving02(){
 // Inset roof paving: 3 mm above deck, below the existing route markings. No raised obstacles.
 for(const p of [...route,...branches,...terraces,...expansion].filter(p=>p.z>=-26)){
  const a=p.x-p.w/2+.24,b=p.x+p.w/2-.24,l=p.z-p.d/2+.24,r=p.z+p.d/2-.24,Y=p.y+.003;
  const cols=Math.ceil((b-a)/.76),rows=Math.ceil((r-l)/.76),dx=(b-a)/cols,dz=(r-l)/rows;
  const base=p.theme===0?[.78,.65,.49]:route.includes(p)?[.84,.70,.53]:[.53,.68,.59];
  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){let x=a+i*dx,z=l+j*dz,c=base.map(v=>v*(.95+.07*Math.sin(i*12.7+j*9.1+p.x)));quad([x+.013,Y,z+.013],[x+dx-.013,Y,z+.013],[x+dx-.013,Y,z+dz-.013],[x+.013,Y,z+dz-.013],c);}
 }
}
