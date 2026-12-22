import test from 'node:test';
import assert from 'node:assert/strict';
import {RUN,SPRINT,WALK} from '../src/motor.js';
import {outerSprint} from '../src/posture.js';
import {groundLevel,roomToRun,steering,stickAxes} from '../src/walking.js';
import {canWalk} from '../src/routes.js';
import {d2} from '../src/places.js';
import {food} from '../src/food-plan.js';
import {gates,site,st} from '../src/north-grid.js';
import {track} from '../src/field-plan.js';
import {east,printShop,streetPosts} from '../src/east-plan.js';
import {gymFace} from '../src/west-layout.js';

const towards=(a,b)=>Math.atan2(b[0]-a[0],b[1]-a[1]);
const start=track.at(-34,6),goal=track.at(36,6),heading=towards(start,goal);
function runner(p=start,yaw=heading){
 const motor=steering(),outer=outerSprint();
 motor.follow(true);
 function tick(dt,{run=true,turn=0,forward=1,touch=false,pace=1}={}){
   const [x,z]=stickAxes(0,-32,32);
   const result=touch?motor.drive(p,yaw,-z,x,dt,outer.update(1,dt),false,true,pace):
     motor.keyboard(p,yaw,{forward,turn},dt,run,pace);
   const speed=d2(result.point,p)/dt;
   assert.ok(canWalk(result.point));
   assert.ok(Math.abs(result.receipt.real-speed)<1e-7);
   assert.ok(speed<=SPRINT+1e-6);
   yaw=result.yaw;
   p=result.point;
   return speed
 }
 return {tick,motor,get point(){return p},get yaw(){return yaw}}
}

test('Sustained forward running accelerates on grass, wide roads and the newly widened gym lane',()=>{
 for(const [a,b] of [[start,goal],[site(118,143),site(118,172)],
   [gymFace.at(-36.18,-49.6),gymFace.at(-36.18,0)]]){
   const heading=towards(a,b);
   for(const hz of [12,30,60,120]){
     const r=runner(a,heading);
     let speed=0;
     for(let i=0;i<2*hz;i++){
       speed=r.tick(1/hz);
       if((i+1)/hz<=.6)assert.ok(speed<RUN+1e-6)
     }
     assert.ok(Math.abs(speed-6)<1e-5);
     assert.ok(Math.abs(d2(a,r.point)-9.57)<.08);
     assert.ok(Math.abs(d2(a,r.point)+d2(r.point,b)-d2(a,b))<1e-7)
   }
 }
});
test('Touch outer ring reaches the same top speed without a new button or steering drift',()=>{
 const r=runner();
 for(let i=0;i<150;i++){
   const speed=r.tick(1/60,{touch:true});
   if(i<22)assert.ok(speed<WALK+1e-6);
   if(i>=128)assert.ok(speed>SPRINT-.001);
   assert.ok(Math.abs(r.yaw-heading)<1e-7)
 }
 assert.ok(d2(start,r.point)>10.6)
});
test('Release, ordinary walking, reverse, crouching, and steering do not carry a sprint',()=>{
 for(const opts of [{run:false},{forward:-1},{pace:.52},{turn:.015}]){
   const r=runner();
   for(let i=0;i<130;i++)r.tick(1/60);
   for(let i=0;i<85;i++){
     const speed=r.tick(1/60,opts);
     if(i>18)assert.ok(speed<=(opts.run===false?WALK:RUN*(opts.pace??1))+1e-6)
   }
   r.motor.release();
   for(let i=0;i<33;i++)assert.ok(r.tick(1/60)<RUN+1e-6)
 }
});
test('No fast tier indoors, in the arcade, on steps, or between readers',()=>{
 for(const p of [food.at(9.699,3.42),st(14,13.42),printShop.at(printShop.door,7.25),
   gates.C.at(0,-3),east.at(east.walk,1.7),east.at(-east.walk,2.3)]){
   assert.ok(canWalk(p));
   for(let i=0;i<8;i++)assert.equal(roomToRun(p,i*Math.PI/4),false)
 }
});
test('A runner brakes before the flush C turnstile and between bollards even on a slow frame',()=>{
 const {C}=gates;
 // The straight 20 m run-up is on the track side. The exterior meets
 // the campus wall after 15 m, so exercise its shorter sprint separately.
 for(const [a,b] of [[C.at(.062,20),C.at(.062,0)],[site(121.41,181),site(121.41,199.86)]]){
   const r=runner(a,towards(a,b));
   let peak=0,ordinary=0;
   for(let i=0;i<58;i++){
     const speed=r.tick(.09);
     peak=Math.max(peak,speed);
     if(d2(b,r.point)<3.35){
       assert.ok(speed<RUN+.001);
       ordinary++
     }
   }
   assert.ok(peak>5.99&&ordinary>10);
   assert.ok(d2(a,r.point)>d2(a,b)+1)
 }
 for(const x of C.lanes){
   const a=C.at(x,-13.5),b=C.at(x,0),runnerIn=runner(a,towards(a,b));
   let peak=0;
   for(let i=0;i<47;i++){
     const v=runnerIn.tick(.09);
     peak=Math.max(peak,v);
     if(d2(b,runnerIn.point)<3.35)assert.ok(v<RUN+.001)
   }
   assert.ok(peak>RUN+.5&&C.local(runnerIn.point)[1]>1)
 }
 const stop=streetPosts[2],begin=site(120.69,181);
 const r=runner(begin,towards(begin,stop));
 for(let i=0;i<60;i++){
   r.tick(.09);
   assert.ok(d2(stop,r.point)>.34)
 }
 assert.equal(groundLevel(r.point),0)
});
