const assert=require('node:assert/strict');const {makeWorld}=require('./world.js'),{indexWorld,blank,player,step,travel,validateSave,currentRoof,DT}=require('./game.js');
const world=indexWorld(makeWorld());
// Physics input controller. No position edits during traversals: target centers and
// actual collision landings, not timed teleports or scripted objective increments.
function cross(q,a,b){let jumped=false,frames=0;const axis=Math.abs(b.x-a.x)>Math.abs(b.z-a.z)?'x':'z',dir=Math.sign(b[axis]-a[axis]),edge=axis==='x'?(dir>0?a.b:a.a):(dir>0?a.r:a.l),half=axis==='x'?b.w/2:b.d/2;
 for(;frames<600;frames++){const dx=b.x-q.x,dz=b.z-q.z,dist=Math.hypot(dx,dz),vToward=(dx*q.vx+dz*q.vz)/Math.max(dist,.001);q.yaw=Math.atan2(dx,-dz);
  const roof=currentRoof(q);if(roof?.id===b.id&&dist<.65&&Math.hypot(q.vx,q.vz)<1.2)return frames;
  if(q.y<a.t-3&&roof?.id!==b.id&&q.y<b.t-3)break;
  let input={f:1,sprint:true};
  if(!jumped&&q.ground&&roof?.id===a.id){if(dir*(edge-q[axis])<.95){input.jump=true;jumped=true;}}
  if(!q.ground&&jumped){const predicted=dist-vToward*Math.max(.06,Math.min(.5,(q.vy+Math.sqrt(Math.max(0,q.vy*q.vy+42*Math.max(0,q.y-b.t))))/21));if(predicted<-.5||dist<1.6){input.f=-1;input.sprint=false;}else if(dist<half+1.4){input.sprint=false;}}
  if(roof?.id===b.id){input.sprint=false;input.f=dist>.65?Math.min(1,dist*.45):0;}
  // If a narrow connecting beam is landed on, continue toward destination.
  if(q.ground&&roof&&roof.id!==a.id&&roof.id!==b.id&&roof.kind==='bridge'){input.jump=dist>1.8;input.sprint=false;}
  step(q,input);
 }
 throw Error(`Traversal failed ${a.id}->${b.id}: ${JSON.stringify({x:q.x,y:q.y,z:q.z,vx:q.vx,vy:q.vy,vz:q.vz,roof:currentRoof(q)?.id,jumped,frames,a:[a.x,a.t,a.z],b:[b.x,b.t,b.z]})}`);
}
function run(){const q=player(world);let total=0;for(let di=0;di<6;di++){travel(q,di);const d=world.districts[di],start=q.p.elapsed;for(let i=1;i<d.route.length;i++){total+=cross(q,d.route[i-1],d.route[i]);}assert.equal(q.p.stages[di],12);console.log(d.name,'complete', (q.p.elapsed-start).toFixed(2), 'seconds',q.stats.jumps,'jumps cumulative');}assert(q.p.complete);console.log('Campaign',q.p.elapsed,total,q.stats,q.p);return q;}
if(require.main===module)run();module.exports={cross,run,world};
