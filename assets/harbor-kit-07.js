// Phase 07 authored material IDs. Geometry remains identical to Phase 05.
function harborHouse05(x,z,w,d,h,style){
 const y=-23,top=y+h,trim=paint07(0,[.94,.86,.72]),base=paint07(1,[[.80,.62,.44],[.77,.44,.30],[.91,.80,.62],[.78,.74,.57]][style]),wood=paint07(4,[[.16,.33,.31],[.24,.39,.33],[.22,.33,.44],[.35,.24,.18]][style]),iron=paint07(7,[.12,.16,.17]);
 const key=Math.floor(Math.abs(x*13+z*7));
 box(x,y,z,w,h,d,base);box(x,y,z,w+.10,1.05,d+.10,paint07(0,[.62,.55,.44]));
 profileBand(x,top-.43,z,w,d,[[0,.03],[.09,.12],[.19,.12],[.24,.24],[.43,.24]],trim);
 const a=x-w/2-.23,b=x+w/2+.23,l=z-d/2-.23,r=z+d/2+.23,hh=1+w*.17;
 const tile=paint07(2,[.66+.055*(style%2),.29+.022*style,.18+.015*style]);
 quad([a,top,l],[a,top,r],[x,top+hh,r],[x,top+hh,l],tile,.98);quad([b,top,r],[b,top,l],[x,top+hh,l],[x,top+hh,r],tile,.83);
 tri([a,top,l],[b,top,l],[x,top+hh,l],base);tri([b,top,r],[a,top,r],[x,top+hh,r],base);
 // Rounded ridge caps, and distinct tile courses close to the camera.
 for(let t=l;t<r;t+=1.3){const e=Math.min(r,t+1.3);for(let i=0;i<5;i++){let p=i*Math.PI/5,q=(i+1)*Math.PI/5;quad([x+.12*Math.cos(p),top+hh+.12*Math.sin(p),t],[x+.12*Math.cos(q),top+hh+.12*Math.sin(q),t],[x+.12*Math.cos(q),top+hh+.12*Math.sin(q),e],[x+.12*Math.cos(p),top+hh+.12*Math.sin(p),e],tile, .94+.04*Math.cos(p));}}
 box(x+w*.24,top,z+d*.19,.68,hh+.75,.68,trim);box(x+w*.24,top+hh+.69,z+d*.19,.87,.13,.87,tile);
 function facade(axis,side,span){
  const front=axis==='z',px=front?x:x+side*w/2,pz=front?z+side*d/2:z;
  const {p,rect,block}=faceKit(px,y,pz,axis,side);
  const bays=Math.max(2,Math.floor(span/2.5)),step=span/bays;
  const floorCount=Math.max(2,Math.floor((h-1.6)/3.2)),floorH=(h-1.6)/floorCount;
  // Continuous stone sill band; selectively varied window types, shutters and balconies.
  for(let f=0;f<floorCount;f++){
   const yy=1.20+f*floorH;
   if(f===0||f===floorCount-1)rect(-span/2,yy-.20,span/2,yy-.10,.025,trim);
   for(let j=0;j<bays;j++){
    const u=(j+.5)*step-span/2,wide=Math.min(.57,step*.24),H=Math.min(1.86,floorH*.66),arch=(style+j+f)%3!==0,cy=H-(arch?wide:0),bal=front&&f>0&&f<floorCount-1&&(j+key)%3===0&&f%2===1;
    const R=(a,b,c,d,o,col)=>rect(u+a,yy+b,u+c,yy+d,o,col);
    if(f<Math.max(1,floorCount-3)){R(-wide-.10,-.04,wide+.10,H+.08,.031,trim);R(-wide,0,wide,H,.048,paint07(5,[.09,.20,.23]));R(-.024,.08,.024,H-.04,.065,trim);R(-wide-.45,.04,-wide-.13,H-.04,.06,wood);R(wide+.13,.04,wide+.45,H-.04,.06,wood);continue;}
    R(-wide-.11,-.06,wide+.11,cy+.04,.031,trim);R(-wide,0,wide,cy,.048,paint07(5,[.075,.15,.18]));
    if(arch)for(let k=0;k<6;k++){let a=k*Math.PI/6,b=(k+1)*Math.PI/6;const q=(rr,t,o)=>p(u+rr*Math.cos(t),yy+cy+rr*Math.sin(t),o);tri(p(u,yy+cy,.048),q(wide,a,.048),q(wide,b,.048),paint07(5,[.075,.15,.18]));quad(q(wide,a,.061),q(wide+.11,a,.061),q(wide+.11,b,.061),q(wide,b,.061),trim,.92+.04*(k%3));}
    else R(-wide-.12,cy,wide+.12,cy+.14,.06,trim);
    R(-wide+.045,.09,wide-.045,cy-.06,.055,paint07(5,[.15,.26,.30]));R(-.024,.08,.024,cy,.07,trim);R(-wide,cy*.56-.022,wide,cy*.56+.022,.07,trim);
    R(-wide-.14,-.14,wide+.14,-.04,.18,trim);quad(p(u-wide-.14,yy-.04,.02),p(u+wide+.14,yy-.04,.02),p(u+wide+.14,yy-.04,.18),p(u-wide-.14,yy-.04,.18),trim);
    for(let s of [-1,1]){const L=s*(wide+.30),open=(key+j+f+s)%4!==0;const sw=open?.22:.18;R(L-sw,.04,L+sw,cy-.05,.075,wood);for(let k=1;k<=3;k++)R(L-sw+.025,k*cy/4,L+sw-.025,k*cy/4+.022,.081,paint07(4,[.095,.19,.18]));}
    if(bal){block(u,yy-.19,.28,2*wide+.50,.16,.64,trim);const U=wide+.17;R(-U,.73,U,.79,.60,iron);R(-U,.10,U,.14,.60,iron);for(let k=0;k<6;k++){let t=-U+2*U*k/5;R(t-.016,.14,t+.016,.73,.60,iron);}for(let s of [-1,1])quad(p(u+s*U,yy+.73,.06),p(u+s*U,yy+.73,.60),p(u+s*U,yy+.79,.60),p(u+s*U,yy+.79,.06),iron);}
    if(front&&f===0&&j===Math.floor(bays/2)&&key%2===0){withMaterial07(8,()=>awning11(px+u,y+yy+H+.20,pz,1.75,.65,'z',side,wood));}
   }
  }
 }
 facade('z',1,w);facade('x',x<0?1:-1,d);
}
function harborTree05(x,y,z,h){
 // Umbrella pine: asymmetrical branching and broad, layered foliage, rather than cone-like silhouettes.
 const fork=[x+.05*h,y+.52*h,z-.035*h];twig11([x,y,z],fork,.046*h,paint07(4,[.33,.24,.15]));
 for(let i=0;i<5;i++){let a=i*2.399+x*.08,rr=h*(.18+(i%2)*.05),b=[x+rr*Math.cos(a),y+h*(.73+.035*(i%3)),z+rr*Math.sin(a)];twig11(fork,b,h*.022,paint07(4,[.36,.27,.18]));leafMass11(...b,h*.23,h*.105,h*.22,paint07(6,[.20+(i%3)*.035,.33+(i%3)*.035,.18]),a);}
 leafMass11(x,y+h*.90,z,h*.23,h*.12,h*.21,paint07(6,[.26,.39,.19]),x*.1);
}
function harborBoat05(x,z,style){
 const y=-25.85,paint=paint07(4,style%2?[.16,.36,.43]:[.67,.34,.23]),deck=paint07(4,[.64,.49,.32]);
 const sections=[[-2.25,.04],[-1.60,.66],[0,.94],[1.60,.78],[2.30,.42]];
 for(let i=1;i<sections.length;i++){let [a,r]=sections[i-1],[b,s]=sections[i];for(let k of [-1,1]){quad([x+k*r*.67,y-.31,z+a],[x+k*s*.67,y-.31,z+b],[x+k*s,y+.23,z+b],[x+k*r,y+.23,z+a],paint);quad([x+k*r,y+.23,z+a],[x+k*s,y+.23,z+b],[x+k*s*.93,y+.29,z+b],[x+k*r*.93,y+.29,z+a],paint07(4,[.94,.86,.70]));}quad([x-r*.93,y+.29,z+a],[x+r*.93,y+.29,z+a],[x+s*.93,y+.29,z+b],[x-s*.93,y+.29,z+b],deck);}
 box(x,y+.28,z+.7,.88,.25,1.15,paint07(4,[.86,.80,.64]));column(x,y+.28,z-.2,.045,4.4,paint07(4,[.37,.29,.19]),6);
 // Slightly curved sail panels, independently shaded and stitched visually.
 for(let i=0;i<6;i++){let a=i/6,b=(i+1)/6;const p=(t,u)=>[x+.10*Math.sin(t*Math.PI)*u,y+.43+4.14*t,z-.2+u*(1-t)*2.3];quad(p(a,0),p(a,1),p(b,1),p(b,0),paint07(8,[.91,.85,.69]),.93+.055*Math.sin(i));}
 twig11([x,y+.42,z-.2],[x,y+.42,z+2.10],.036,paint07(4,[.36,.27,.18]));
}
