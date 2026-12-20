import test from 'node:test';
import assert from 'node:assert/strict';
import {axes,moveKeys,posture,body,outerSprint,actionKey} from '../src/posture.js';
import {WALK,RUN,makeMotor} from '../src/motor.js';
import {canWalk} from '../src/routes.js';
import {dormAt,home,ends,showers,stalls,partitions,resetDorm,dormAction,useDormAction,animateDorm,
  dormSurface,stairPitch,plan as P} from '../src/xin3-plan.js';
import {inMotion,panelLines,panelLabel} from '../src/xin3-panels.js';
import {advance,followCamera,groundLevel,cameraCeiling,reach} from '../src/walking.js';

test('Physical controls and directional arrows use the same motion and action bindings',()=>{
 for(const [a,b] of [['KeyW','ArrowUp'],['KeyS','ArrowDown'],['KeyA','ArrowLeft'],['KeyD','ArrowRight']]){
   assert.ok(moveKeys.includes(a)&&moveKeys.includes(b));
   assert.deepEqual(axes(new Set([a])),axes(new Set([b])));
   assert.deepEqual(axes(new Set([a,b])),axes(new Set([a])))
 }
 assert.deepEqual(axes(new Set(['KeyS','ArrowLeft'])),[-1,-1]);
 assert.deepEqual(axes(new Set(['KeyW','ArrowDown','KeyA','ArrowRight'])),[0,0]);
 for(const [code,name,i] of [['KeyE','use',1],['KeyC','crouch',2],['Space','jump',3]]){
   for(const which of [code,'Digit'+i,'Numpad'+i])assert.equal(actionKey(which),name)
 }
});

test('Outer ring requires a deliberate hold, then releasing the stick cancels running',()=>{
 for(const rate of [15,30,60,120]){
   const edge=outerSprint(),h=1/rate;
   for(let i=0;i<rate;i++)assert.equal(edge.update(.92,h),false);
   for(let i=0;i<Math.floor(rate*.35);i++)assert.equal(edge.update(1,h),false);
   for(let i=0;i<Math.ceil(rate*.15);i++)edge.update(1,h);
   assert.equal(edge.update(.80,h),true);
   assert.equal(edge.update(.68,h),false);
   assert.equal(edge.update(1,h),false);
   edge.reset();assert.equal(edge.update(0,h),false)
 }
});

test('Turning, braking, sprint speed and slow crouched travel follow actual displacement',()=>{
 const advance=(p,yaw,f,s,dt)=>[p[0]+Math.sin(yaw)*dt*WALK,p[1]+Math.cos(yaw)*dt*WALK];
 for(const fps of [15,60,120]){
   const drive=makeMotor(advance);
   let p=[0,0];
   for(const [running,pace,target] of [[false,1,WALK],[true,1,RUN],[false,.52,WALK*.52]]){
     for(let i=0;i<fps;i++)p=drive.drive(p,0,1,0,1/fps,running,false,false,pace).point;
     assert.ok(Math.abs(drive.receipt.real-target)<.00001);
     assert.equal(p[0],0)
   }
   for(let i=0;i<fps;i++)p=drive.drive(p,0,0,0,1/fps,false).point;
   assert.equal(drive.receipt.real,0);
   drive.reset();assert.equal(drive.receipt,null)
 }
});

test('No double jump, tunnelling or ceiling penetration. Crouch has a smooth eye line',()=>{
 for(const hz of [15,30,60,120]){
   const pose=posture(),h=1/hz;
   assert.equal(pose.jump(1.76),false);
   for(const room of [Infinity,1.97]){
     let peak=0;
     assert.ok(pose.jump(room));assert.equal(pose.jump(room),false);assert.equal(pose.crouch(),false);
     for(let j=0;j<hz;j++){
       const a=pose.update(h,room);peak=Math.max(peak,a.lift);
       assert.ok(a.lift+body.height+.045<=room);
       assert.ok(a.eye>1.4);
     }
     assert.ok(Math.abs(peak-Math.min(.324,room-body.height-.068))<.009);
     assert.equal(pose.update(h).eye,body.eyes)
   }
   assert.ok(pose.crouch());let eye=body.eyes;
   for(let i=0;i<hz;i++){
     const v=pose.update(h);assert.ok(v.eye<=eye);eye=v.eye
   }
   assert.ok(pose.slow&&eye<1.16&&eye>1.07);
   assert.equal(pose.jump(1.74),false);
   assert.ok(pose.crouched);
   assert.ok(pose.jump());assert.ok(!pose.crouched);
   assert.equal(pose.jump(),false);
   let peak=0;
   for(let i=0;i<hz;i++){
     const a=pose.update(h);peak=Math.max(peak,a.lift);
     if(a.lift>0)assert.equal(a.amount,0);
     if(a.jumping)assert.equal(pose.jump(),false)
   }
   assert.ok(peak>.31&&peak<=.325);
   assert.equal(pose.update(h).eye,body.eyes);
   pose.crouch();pose.update(.08);pose.crouch();assert.ok(pose.jump());
   for(let i=0;i<hz;i++)pose.update(h);
   assert.equal(pose.slow,false);
   pose.jump();pose.update(.09);pose.reset();assert.equal(pose.update(h).eye,body.eyes);
 }
});

test('Every stall remains operable against its front and back wall, including during a jump',()=>{
 resetDorm();
 const items=partitions.flat(2);
 assert.equal(items.length,96);assert.equal(new Set(items.map(k=>k.key)).size,96);
 assert.ok(items.every(item=>!item.progress&&!item.open));
 const stops=[...showers.map(v=>[v-.58,4.18]),...stalls.map(v=>[v+.49,1.46])];
 for(let n=1;n<=6;n++)for(const e of ends)for(const [z,d] of stops){
   const p=dormAt(e.X(d),z,n),yaw=e.s*Math.PI/2-home.az;
   const part=dormAction(p,yaw),pose=posture();
   assert.ok(part);assert.ok(pose.jump(cameraCeiling(p)-groundLevel(p)));
   let spot=p;
   for(let i=0;i<74;i++){
     pose.update(1/60);spot=advance(spot,yaw,1,0,1/60,true);
     assert.ok(canWalk(spot)&&e.D(home.local(spot)[0])<part.d)
   }
   assert.equal(dormAction(spot,yaw),part);
   assert.equal(useDormAction(spot,yaw),true);
   assert.ok(inMotion(part)&&panelLabel(part).includes('正在'));
   for(let k=0;k<8;k++)animateDorm(1/15,spot);
   assert.ok(items.every(o=>o.open===(o===part)));
   const inside=advance(spot,yaw,1,0,2,true);
   assert.ok(e.D(home.local(inside)[0])>part.d+.75);
   assert.equal(dormAction(inside,yaw),part);
   if(part.kind==='door')assert.ok(e.D(home.local(inside)[0])<P.wcBack-.077-body.radius+.001);
   assert.equal(useDormAction(inside,yaw),true);
   for(let k=0;k<8;k++)animateDorm(1/15,inside);
   assert.equal(part.progress,0);
   assert.equal(useDormAction(inside,yaw+Math.PI),true);
   for(let k=0;k<8;k++)animateDorm(1/15,inside);
   const mid=dormAt(e.X(part.d),z,n);
   assert.ok(canWalk(mid));assert.equal(useDormAction(mid,yaw),false);
   assert.ok(part.open);assert.equal(part.progress,1);
   assert.equal(useDormAction(inside,yaw),true);
   animateDorm(.04,inside);
   resetDorm();assert.ok(!inMotion(part)&&!part.open&&!part.progress)
 }
});

test('Both halves of the WC door stay connected and fold into the stall without changing width',()=>{
 for(const end of partitions[0])for(const item of end.filter(o=>o.kind==='door')){
   for(let j=0;j<=20;j++){
     const [a,b]=panelLines(item,j/20);
     assert.deepEqual(a.slice(2),b.slice(0,2));
     for(const l of [a,b]){
       assert.ok(l[0]>=item.d&&l[2]>=item.d);
       assert.ok(Math.abs(Math.hypot(l[2]-l[0],l[3]-l[1])-item.length/2)<1e-7)
     }
   }
 }
});

test('Stair rail and ceiling never force a tread-sized jolt in either flight, going up or down',()=>{
 for(const e of ends)for(const n of [1,3,5])for(const side of [1,-1])for(const direction of [1,-1]){
   const towardsWindow=direction>0,yaw=(towardsWindow?0:Math.PI)-home.az;
   const x=e.stairs+side*.84;
   let arm=reach,prior=null,p=dormAt(x,towardsWindow?-5.95:-11.27,towardsWindow&&side<0?n+1:n),tilt=0;
   for(let j=0;j<=266;j++){
     const v=towardsWindow?-5.95-j*.02:-11.27+j*.02;
     const oldLevel=groundLevel(p);
     p=dormSurface(dormAt(x,v),oldLevel);
     assert.ok(canWalk(p));
     assert.ok(Math.abs(groundLevel(p)-oldLevel)<.013);
     tilt+=(stairPitch(p,yaw)-tilt)*.16;
     const lens=followCamera(p,yaw,tilt-.126,Math.min(reach,arm+5.25/60));arm=lens.dist;
     assert.ok(lens.y<=cameraCeiling(lens.pt)+1e-6);
     if(prior){
       assert.ok(Math.abs(lens.y-prior.y)<.05);
       assert.ok(Math.abs(lens.pitch-prior.pitch)<.035);
       assert.ok(Math.abs(lens.dist-prior.dist)<.04)
     }
     prior=lens
   }
 }
});

test('One continuous gesture never carries old heading, collision or body turn into forward travel',()=>{
 const advance=(p,yaw,f,s,dt)=>[p[0]+Math.sin(yaw)*dt*WALK,p[1]+Math.cos(yaw)*dt*WALK];
 for(const hz of [15,30,60,120])for(const a of [0,Math.PI/2,-2.31,9.2])for(const sign of [-1,1]){
   for(const assist of [true,false]){
     const motor=makeMotor(advance);
     motor.follow(assist);
     let yaw=a,p=[0,0];
     const move=(f,s,manual=false)=>{
       const result=motor.drive(p,yaw,f,s,1/hz,true,manual,true);
       const angle=Math.atan2(result.point[0]-p[0],result.point[1]-p[1]);
       if(f===1&&s===0){assert.equal(result.yaw,yaw);assert.ok(Math.cos(yaw-angle)>1-1e-10)}
       p=result.point;yaw=result.yaw
     };
     for(let i=0;i<hz;i++)move(1,0);
     for(const frames of [Math.ceil(.15*hz),hz*2]){
       const old=yaw;
       for(let i=0;i<frames;i++)move(0,sign);
       if(assist&&frames>hz)assert.ok(Math.cos(yaw-old-sign*Math.PI/2)>.999);
       if(!assist)assert.equal(yaw,old);
       for(let i=0;i<hz;i++)move(1,0);
       for(let i=0;i<hz;i++){
         yaw+=sign*.037;motor.turn(sign*.037);move(1,0,true)
       }
       for(let i=0;i<hz;i++)move(1,0);
       move(0,-sign);
       const stop=motor.drive(p,yaw,0,0,1/hz,false);
       assert.equal(stop.yaw,yaw);assert.equal(stop.point,p)
     }
   }
 }
});
