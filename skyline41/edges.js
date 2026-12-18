const {world}=require('./test.js'),{player,step,currentRoof,DT}=require('./game.js');
// Search feasible input timings, then return the actual successful run. No positional
// changes between launch and landing; every trial starts at the source roof center.
function solveEdge(a,b){const yaw=Math.atan2(b.x-a.x,-(b.z-a.z)),dx=Math.sin(yaw),dz=-Math.cos(yaw),dist=Math.hypot(b.x-a.x,b.z-a.z);
 for(const sprint of [false,true])for(const run of [0,12,24,36,48,60,72])for(const brake of [0,18,30,42,54,66,84,108])for(const coast of [0,-1]){
  const q=player(world);Object.assign(q,{x:a.x,y:a.t,z:a.z,yaw,ground:true,coyote:.13});let jumped=false,walk=false;
  for(let t=0;t<240;t++){
   const at=currentRoof(q);if(at?.id===b.id&&t>0){for(let z=0;z<42;z++)step(q,{});if(currentRoof(q)?.id===b.id)return {sprint,run,brake,coast,frames:t+42};break;}
   if(q.y<Math.min(a.t,b.t)-2.5)break;
   const f=t<run?1:t-run<brake?1:coast;
   step(q,{f,sprint,jump:t===run});
  }
 }
 // Short lower links can also be walked directly without jumping.
 for(const sprint of [false,true]){const q=player(world);Object.assign(q,{x:a.x,y:a.t,z:a.z,yaw,ground:true,coyote:.13});for(let t=0;t<300;t++){const d=(b.x-q.x)*dx+(b.z-q.z)*dz;step(q,{f:d>.3?1:0,sprint});if(currentRoof(q)?.id===b.id&&Math.abs(d)<.8)return {walk:true,sprint,frames:t};if(q.y<Math.min(a.t,b.t)-2.5)break;}}
 return null;
}
const results=[];if(require.main===module){for(const [a,b,k] of world.links.filter(x=>x[2]==='cross'||x[2]==='bridge'))for(const [x,y] of [[a,b],[b,a]]){let r=solveEdge(world.byId.get(x),world.byId.get(y));results.push({a:x,b:y,type:k,pass:!!r,...r});if(!r)console.log('FAIL',k,x,y,world.byId.get(x).t,world.byId.get(y).t);}console.log('SUMMARY',results.length,results.filter(x=>x.pass).length);require('fs').writeFileSync(__dirname+'/edge-results.json',JSON.stringify(results,null,2));}module.exports={solveEdge};
