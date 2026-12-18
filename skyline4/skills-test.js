const assert=require('node:assert/strict'),{world,cross}=require('./test.js'),{player,travelSkill,step,currentRoof}=require('./game.js');
function until(q,pred,input,max=1200){for(let i=0;i<max;i++){if(pred())return i;step(q,typeof input==='function'?input(i):input);}throw Error('Timed out: '+JSON.stringify({x:q.x,y:q.y,z:q.z,mode:q.mode,stats:q.stats,skill:q.skillVisit,roof:currentRoof(q)?.id}));}
const q=player(world);
travelSkill(q,0);until(q,()=>q.x>world.skills[0].center[0]-3.2,{f:1,sprint:true});until(q,()=>q.p.skills.includes(0),{f:1,sprint:true,crouch:true});assert(q.stats.slides>0);console.log('PASS slide',q.x,q.stats.slides);
function mantleTo(target){until(q,()=>q.x+0.65>target.a,{f:1});step(q,{f:1,jump:true});until(q,()=>currentRoof(q)?.id===target.id,{f:1});for(let i=0;i<25;i++)step(q,{});assert(currentRoof(q)?.id===target.id);}
travelSkill(q,1);mantleTo(world.byId.get(world.skills[1].goal));assert(q.p.skills.includes(1));console.log('PASS mantle',q.stats.mantles);
travelSkill(q,2);cross(q,world.byId.get(world.skills[2].start),world.byId.get(world.skills[2].goal));assert(q.p.skills.includes(2));console.log('PASS sprint gap',q.stats.jumps);
travelSkill(q,3);until(q,()=>q.p.skills.includes(3),{f:1},800);console.log('PASS balance',q.x);
travelSkill(q,4);for(const id of world.skills[4].parts)mantleTo(world.byId.get(id));assert(q.p.skills.includes(4));console.log('PASS belfry stair',q.stats.mantles);
travelSkill(q,5);until(q,()=>q.z>world.skills[5].z+1.50,{r:1});for(let i=0;i<24;i++)step(q,{});until(q,()=>q.x>world.skills[5].x+2.55,{f:1,sprint:true});step(q,{f:1,sprint:true,jump:true});until(q,()=>q.p.skills.includes(5),{f:1,sprint:true},180);assert(q.stats.wallruns>0);console.log('PASS wall run',q.stats.wallruns);
assert.equal(q.p.skills.length,6);console.log('6/6 optional skill courts physically passed');
