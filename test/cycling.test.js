import test from 'node:test';
import assert from 'node:assert/strict';
import {mountBike,dismountBike,brakeToRest,cycleAt,pedalStep,canRide,cruise,rapid} from '../src/cycling.js';
import {racks,parking,parkedObstacle} from '../src/bike-parking.js';
import {canWalk} from '../src/routes.js';
import {dormAt} from '../src/xin3-plan.js';
import {food} from '../src/food-plan.js';
import {deck} from '../src/crossings.js';
import {tunnelWorld} from '../src/passage.js';
import {walkKeys} from '../src/walk-keys.js';
import {SPRINT} from '../src/motor.js';
import {walkLens} from '../src/walk-lens.js';

function frames(b,n,keys={},dt=1/60){
 for(let i=0;i<n;i++)pedalStep(b,dt,keys);
 return b
}
const fresh=(p=[130,-207],yaw=1.309)=>mountBike(p,yaw,null,true).bike;
const close=(a,b,eps=1e-6)=>assert.ok(Math.abs(a-b)<eps,a+' vs '+b);
test.afterEach(()=>parking.reset());

test('Cruise beats sprint. Releasing the pedals freewheels, brake stops without turning or reversing',()=>{
 const b=fresh(),start=b.point;
 frames(b,140,{throttle:1});
 assert.equal(b.speed,cruise);
 assert.ok(cruise>SPRINT&&rapid>cruise);
 const {phase,wheel,metres}=b;
 frames(b,24);
 assert.equal(b.phase,phase);
 assert.notEqual(b.wheel,wheel);
 assert.ok(b.speed>0&&b.speed<cruise&&b.metres>metres);
 close(Math.sin(b.wheel),Math.sin(b.metres/.336));
 frames(b,140,{throttle:1,fast:true});
 assert.equal(b.speed,rapid);
 const pre=b.metres;
 frames(b,91,{brake:true,throttle:1});
 assert.equal(b.speed,0);assert.ok(b.metres-pre<4.3);
 close(b.point[0],start[0]+Math.sin(b.yaw)*b.metres);
 close(b.point[1],start[1]+Math.cos(b.yaw)*b.metres);
 close(b.yaw,1.309);close(b.foot,1,.001);
 const keys=walkKeys();keys.view(false,0);keys.change('ArrowDown',true,0);
 assert.equal(keys.braking,true);
 assert.equal(keys.sample(640).turn,0)
});
test('Both turns bank into the curve and unwind without steering drift. Dragging the camera does not steer',()=>{
 for(const sign of [1,-1]){
   const b=fresh();
   frames(b,102,{throttle:1});
   const a=b.yaw;b.look=sign*1.42;
   frames(b,21,{throttle:1,looking:true});
   close(b.yaw,a);close(b.look,sign*1.42);
   frames(b,20,{throttle:1,steering:sign});
   assert.ok(sign*(b.yaw-a)>.2&&sign*b.steer>.05&&sign*b.lean>.12);
   assert.ok(Math.abs(b.lean)<=.39);
   const heading=b.yaw;
   frames(b,75,{throttle:1});
   close(heading,b.yaw);close(b.lean,0);close(b.steer,0);close(b.look,0)
 }
});
test('A fast rider stops at the main building steps, even on a slow device. Both wheels stay legal',()=>{
 for(const dt of [1/144,1/60,.09,.12]){
   const b=fresh([130,-207],0);
   for(let i=0;i<7/dt;i++){
     pedalStep(b,dt,{throttle:1,fast:true});assert.ok(canRide(b.point,b.yaw))
   }
   assert.equal(b.speed,0);
   assert.match(b.message,/步行/);
   assert.ok(b.metres>22&&b.metres<24.5);
   const d=b.metres;
   frames(b,30,{throttle:1},dt);
   close(b.metres,d);
   assert.equal(dismountBike(b),undefined);
   frames(b,45);
   assert.ok(b.done&&canWalk(b.point));parking.reset()
 }
});
test('Rack loan removes just the selected solid, parks beside the player, and can be picked up again',()=>{
 assert.ok(racks.length>=250);
 const start=[-53.26714,-192.028],yaw=.2493;
 const source=cycleAt(start,yaw);assert.ok(source&&!canWalk(source.p));
 const b=mountBike(start,yaw,source).bike;
 assert.equal(b.type,source.type);assert.ok(source.away);
 assert.equal(racks.filter(b=>b.away).length,1);
 frames(b,160,{throttle:1});
 assert.ok(!b.boarding&&b.metres>6);
 dismountBike(b);assert.ok(b.stopping);
 frames(b,100);
 assert.ok(b.done&&canWalk(b.point));
 assert.ok(!canWalk(b.bikePoint)&&parkedObstacle(b.bikePoint,.337));
 const parked=cycleAt(b.point,b.yaw);assert.equal(parked,parking.parked);
 const rejoin=mountBike(b.point,b.yaw,parked).bike;
 assert.deepEqual(rejoin.bikePoint,b.bikePoint);
 assert.ok(!parking.parked&&canWalk(b.bikePoint));
 parking.reset();
 assert.ok(!source.away&&!canWalk(source.p));
 assert.equal(racks.filter(b=>b.away).length,0)
});
test('An immediate second tap finishes the step over the frame, leaves the feet clear and preserves the view',()=>{
 const {bike:b}=mountBike([130,-207],1.309);
 assert.ok(b.boarding);
 dismountBike(b);
 frames(b,39);
 assert.ok(b.leaving);
 b.look=-1.1;
 frames(b,44);
 assert.ok(b.done&&canWalk(b.point)&&parking.parked);
 close(b.look,-1.1)
});
test('No joining from a dorm, restaurant, store, tunnel, overpass or off-map link',()=>{
 for(const p of [dormAt(0,-.64,1),dormAt(1,-5.98,5),food.at(10.6,1),[-322.25624,-131.96382],
   tunnelWorld(10),deck.at(12,0),[999,999],[130,-207,3]]){
   assert.ok(!canRide(p,0));
   assert.ok(!mountBike(p,0).bike);
   assert.ok(!mountBike(p,0,null,true).bike)
 }
});
test('A ride link cannot inject speed, a lost focus cancels momentum, eye and chase remain independent',()=>{
 const b=fresh();assert.ok(!b.speed);
 frames(b,95,{throttle:1});b.look=.8;
 brakeToRest(b);const before=b.point;
 frames(b,25);assert.deepEqual(before,b.point);close(b.look,.8);
 const stance={bike:b,eye:1.55},view=third=>walkLens(b.point,b.yaw,-1.19,third,stance,null,0);
 const fp=view(false),tp=view(true);
 assert.ok(fp.tilt>=-.796&&fp.eye>1.45&&fp.eye<1.65);
 assert.ok(tp.dist>4.5&&tp.coverage===1);
 assert.equal(walkLens(b.point,b.yaw,-1.19,false,{eye:1.55},null,0).tilt,-1.19)
});
test('Straight-line integration stays consistent across refresh rates and never loses speed on a zero-time redraw',()=>{
 for(const hz of [12,24,60,120]){
   const b=frames(fresh(),hz*4,{throttle:1,fast:true},1/hz);
   close(b.metres,rapid*4-rapid**2/(2*4.6),.004);
   pedalStep(b,0);assert.equal(b.speed,rapid);
   close(b.foot,0);close(b.yaw,1.309)
 }
});
