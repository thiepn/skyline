/* SKYLINE 4 — original level design. One authoritative solid per rendered volume. */
const DISTRICTS=[
 {name:'Marina',subtitle:'The tidal promenade',color:[.26,.56,.58],wall:[.87,.76,.58],center:[-130,-76],pattern:'snake',w:12,h:6,theme:'dock',trials:['Harbor crossing','The salt warehouses','Sailmakers’ roofs','The lighthouse terrace']},
 {name:'Old Town',subtitle:'Alleys and balconies',color:[.76,.43,.29],wall:[.92,.71,.54],center:[0,-76],pattern:'columns',w:8,h:9,theme:'town',trials:['Copper alley','The shutter passage','Market heights','The clock court']},
 {name:'Terracotta',subtitle:'A city above the city',color:[.71,.32,.24],wall:[.89,.65,.49],center:[130,-76],pattern:'weave',w:9,h:8,theme:'roof',trials:['Ridge line','The long leap','Chimney court','Sunset ridge']},
 {name:'Cypress Gardens',subtitle:'Water and green terraces',color:[.36,.56,.29],wall:[.78,.80,.58],center:[-130,76],pattern:'spiral',w:8,h:9,theme:'garden',trials:['Olive walk','The reflecting pools','Cypress stair','Hanging gardens']},
 {name:'Bell Tower',subtitle:'Above the city',color:[.46,.44,.62],wall:[.83,.77,.66],center:[0,76],pattern:'spiral',w:8,h:9,theme:'tower',trials:['Lower galleries','The winding stair','Belfry approach','The crown']},
 {name:'Solstice Citadel',subtitle:'The final ascent',color:[.67,.52,.24],wall:[.88,.75,.53],center:[130,76],pattern:'weave',w:9,h:8,theme:'fort',trials:['The outer rampart','Broken arches','The high traverse','Solstice summit']}
];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t;
function makeWorld(){
 const solids=[],districts=[],relays=[],discoveries=[],links=[],nodes=[],skills=[];let uid=0;
 function block(x,z,w,d,y,t,kind,color,roof,extra={}){if(!(w>0&&d>0&&t>y))throw Error('Invalid volume');const s={id:uid++,x,z,w,d,a:x-w/2,b:x+w/2,l:z-d/2,r:z+d/2,y,t,kind,color,roof,...extra};solids.push(s);return s;}
 const ground=block(0,0,402,282,-2.8,0,'ground',[.72,.66,.54],[.74,.69,.58]);
 function path(w,h,pattern){let a=[];if(pattern==='spiral'){let l=0,r=w-1,t=0,b=h-1;while(l<=r&&t<=b){for(let x=l;x<=r;x++)a.push([x,t]);t++;for(let z=t;z<=b;z++)a.push([r,z]);r--;if(t<=b){for(let x=r;x>=l;x--)a.push([x,b]);b--;}if(l<=r){for(let z=b;z>=t;z--)a.push([l,z]);l++;}}}else if(pattern==='columns'){for(let x=0;x<w;x++)for(let j=0;j<h;j++)a.push([x,x%2?h-1-j:j]);}else if(pattern==='weave'){for(let z=0;z<h;z+=2)for(let j=0;j<w;j++){const x=z%4===0?j:w-1-j;a.push([x,z+j%2]);a.push([x,z+1-j%2]);}}else{for(let z=0;z<h;z++)for(let j=0;j<w;j++)a.push([z%2?w-1-j:j,z]);}return a;}
 for(let di=0;di<DISTRICTS.length;di++){
  const def=DISTRICTS[di],route=[],grid=path(def.w,def.h,def.pattern),pitchX=def.w===12?9.5:11.2,pitchZ=def.h===4?11.2:10.4;
  // Inward-facing entrances. District paths are unique cell paths; no duplicate volumes.
  const coord=(i,j)=>[def.center[0]+(i-(def.w-1)/2)*pitchX,def.center[1]+(j-(def.h-1)/2)*pitchZ*(di<3?-1:1)];
  let height=.65;
  for(let i=0;i<grid.length;i++){
   const [gx,gz]=grid[i],[x,z]=coord(gx,gz),leg=Math.floor(i/18),k=i%18;
   if(i){const delta=def.theme==='tower'?.45:def.theme==='fort'?[.75,.40,.65,.25,-.30,.65][i%6]:def.theme==='garden'?[.25,.55,-.25,.55,.15,.25][i%6]:def.theme==='roof'?[.62,.35,.72,-.35,.15,.50][i%6]:def.theme==='town'?[.50,.65,-.25,.75,.20,.50][i%6]:[.30,.55,.20,-.25,.55,.35][i%6];const slope=def.theme==='tower'?1:leg===1?-.30:def.theme==='dock'?.65:def.theme==='garden'?.8:1;height=Math.max(.65,height+delta*slope);}
   // Large relay terraces at 4/8/12; precision roofs elsewhere. Wide surfaces at turns.
   const marker=k===5||k===11||k===17,turn=i>0&&i<grid.length-1&&(grid[i-1][0]!==grid[i+1][0]&&grid[i-1][1]!==grid[i+1][1]);
   let w=marker||turn?7.8:6.4+(i%3)*.35,d=marker||turn?8.2:7.0+(i%4)*.26;
   if(def.theme==='roof'&&i%5===2&&!marker){w=5.8;d=6.9;}
   if(def.theme==='dock'&&i%4===1){w=8.0;d=8.2;}
   if(def.theme==='garden'&&i%4===2){w=7.6;d=7.5;}
   if(def.theme==='tower'&&i%6===4&&!marker){w=5.8;d=6.9;}
   if(def.theme==='fort'&&i%6===2&&!marker){w=6.0;d=7.6;}
   if(def.theme==='town'&&i%5===1){w=7.5;d=6.5;}
   const c=def.wall.map((v,j)=>clamp(v+(i%5-2)*.025,0,1)),top=def.theme==='garden'&&i%3===0?[.51,.64,.36]:def.theme==='roof'&&i%3!==0?[.77,.43,.30]:def.theme==='dock'&&i%4===1?[.65,.52,.36]:[.83,.77,.63];
   const s=block(x,z,w,d,0,+height.toFixed(3),'roof',c,top,{district:di,index:i,style:def.theme,turn});route.push(s);nodes.push(s);
   if(marker){const r={id:relays.length,district:di,trial:leg,index:i,stage:k===5?0:k===11?1:2,solid:s.id,x,z,y:s.t,name:def.trials[leg]};relays.push(r);s.relay=r.id;}
   if(i>0)links.push([route[i-1].id,s.id,'main']);
  }
  // Two discoverable cross routes per district. These live between nonconsecutive,
  // nearby roofs at similar elevation; a collision-checked new roof joins each pair.
  const candidates=[];
  for(let i=2;i<grid.length-3;i++)for(let j=i+3;j<grid.length;j++){
   const a=route[i],b=route[j],dist=Math.hypot(a.x-b.x,a.z-b.z),dy=Math.abs(a.t-b.t);
   if(dist>9&&dist<13&&dy<=3.0)candidates.push([i,j,dy+dist*.025]);
  }
  candidates.sort((a,b)=>a[2]-b[2]||a[0]-b[0]);let chosen=[];
  for(const [i,j] of candidates){if(chosen.length===3)break;if(chosen.some(k=>Math.abs(k-i)<2))continue;const a=route[i],b=route[j],horizontal=Math.abs(a.x-b.x)>Math.abs(a.z-b.z),gap=horizontal?Math.abs(a.x-b.x)-(a.w+b.w)/2:Math.abs(a.z-b.z)-(a.d+b.d)/2;if(gap<1.6)continue;
   const w=horizontal?Math.min(2.6,gap-.45):3.1,d=horizontal?3.1:Math.min(2.6,gap-.45),x=(a.x+b.x)/2,z=(a.z+b.z)/2;
   if(solids.some(s=>s!==ground&&x+w/2>s.a&&x-w/2<s.b&&z+d/2>s.l&&z-d/2<s.r))continue;
   const s=block(x,z,w,d,0,(a.t+b.t)/2,'cross',def.wall,[.68,.78,.70],{district:di,style:'garden'});links.push([a.id,s.id,'cross'],[s.id,b.id,'cross']);const discovery={id:discoveries.length,district:di,solid:s.id,x,z,y:s.t,name:['Lantern balcony','Hidden overlook','Secret terrace'][chosen.length]};discoveries.push(discovery);s.discovery=discovery.id;chosen.push(i);
  }
  // Narrow elevated links along selected main-route legs provide a change of pace.
  for(let i=1;i<grid.length;i++){if((i+di*2)%7!==0)continue;const a=route[i-1],b=route[i],horizontal=Math.abs(a.x-b.x)>Math.abs(a.z-b.z),gap=horizontal?Math.abs(a.x-b.x)-(a.w+b.w)/2:Math.abs(a.z-b.z)-(a.d+b.d)/2;if(gap<1.2)continue;
   const x=horizontal?(a.x+b.x)/2+Math.sign(b.x-a.x)*(a.w-b.w)/4:a.x,z=horizontal?a.z:(a.z+b.z)/2+Math.sign(b.z-a.z)*(a.d-b.d)/4;
   const w=horizontal?gap-.12:1.75,d=horizontal?1.75:gap-.12;
   if(solids.some(s=>s!==ground&&x+w/2>s.a&&x-w/2<s.b&&z+d/2>s.l&&z-d/2<s.r))continue;
   const s=block(x,z,w,d,0,Math.min(a.t,b.t),'bridge',def.wall,def.theme==='dock'?[.68,.52,.33]:[.79,.73,.60],{district:di,style:def.theme});links.push([a.id,s.id,'bridge'],[s.id,b.id,'bridge']);
  }
  // Ground-level district entry has a broad approach. Each district is reachable
  // from the shared walkable city plaza without a teleport or unlock wall.
  districts.push({...def,id:di,route,entry:route[0],relays:relays.filter(r=>r.district===di)});
 }
 // Six optional skill courts, all on the same walkable street foundation.
 for(const d of districts){const di=d.id,cx=d.center[0],z=di<3?-17:17,wall=d.wall,top=[.82,.76,.61],add=(x,Z,w,D,y,t,role)=>block(cx+x,z+Z,w,D,y,t,'skill',wall,top,{district:di,style:d.theme,skill:di,role});let start,goal,parts=[],type,description,name;
  if(di===0){name='Harbor slide';type='slide';description='Sprint along the pier and press C before the low lintel. Slide underneath it.';start=add(0,0,22,5,0,.65,'start');const lintel=add(2,0,3,5,1.66,2.1,'lintel');add(2,-2.84,3,.6,0,2.1,'support');add(2,2.84,3,.6,0,2.1,'support');parts=[lintel.id];goal=start;}
  if(di===1){name='Market mantle';type='mantle';description='Approach the high market ledge. Jump at the wall to mantle onto its roof.';start=add(-6,0,6,6,0,.65,'start');goal=add(.1,0,6,6,0,2.60,'goal');parts=[goal.id];}
  if(di===2){name='Terracotta long jump';type='sprint';description='Sprint across the takeoff roof and jump the wide gap. Land on the other roof.';start=add(-9,0,8,6,0,.65,'start');goal=add(4,0,6,6,0,.85,'goal');parts=[goal.id];}
  if(di===3){name='Garden balance';type='balance';description='Walk the narrow raised bridge from one terrace to the other without falling.';start=add(-11,0,6,6,0,.65,'start');const beam=add(0,0,15.8,1.2,0,.65,'beam');goal=add(11,0,6,6,0,.65,'goal');parts=[beam.id];}
  if(di===4){name='Belfry stair';type='stair';description='Mantle up the three successive high ledges to reach the bell platform.';start=add(-9,0,5,6,0,.65,'start');for(let i=1;i<=3;i++){goal=add(-9+5.10*i,0,5,6,0,.65+1.95*i,'step');parts.push(goal.id);}}
  if(di===5){name='Citadel wall run';type='wall';description='Move to the wall-side edge, sprint parallel to the wall, then jump and hold forward.';start=add(-10,0,7,5,0,.65,'start');const wallBlock=add(2,2.88,18,.70,0,5.6,'wall');goal=add(11,0,5,5,0,.65,'goal');parts=[wallBlock.id];}
  skills.push({id:di,district:di,name,type,description,start:start.id,goal:goal.id,parts,x:type==='slide'?cx-8:start.x,z,y:start.t,center:[cx,z]});
 }
 block(0,0,14,14,0,.24,'plaza',[.82,.74,.58],[.87,.80,.64],{style:'town'});
 return {solids,districts,relays,discoveries,skills,links,nodes,ground,byId:new Map(solids.map(s=>[s.id,s]))};
}
if(typeof module!=='undefined')module.exports={makeWorld,DISTRICTS,clamp,mix};
