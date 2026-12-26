import test from 'node:test';
import assert from 'node:assert/strict';
import {approachingDoor,closedDoors,estimatedDoors} from '../src/closed-doors.js';
import {standing} from '../src/entrances.js';
import {basis,d2,lerpXY} from '../src/places.js';
import {canWalk,routeFrom,mealLoop} from '../src/routes.js';
import {groundLevel,steering,runningSpeed} from '../src/walking.js';

test('Every closed door is reachable and ignores idle, outward and parallel gestures',()=>{
 for(const door of closedDoors){
   const at=basis(door.pt,door.az);
   let ok=false;
   for(let v=.44;v<1.9;v+=.09){
     const p=at(0,v),height=groundLevel(p);
     if(!canWalk(p)||approachingDoor(p,-door.az,height)!==door)continue;
     ok=true;
     for(const angle of [null,undefined,Math.PI-door.az,Math.PI/2-door.az,-Math.PI/2-door.az]){
       assert.notEqual(approachingDoor(p,angle,height),door,door.name)
     }
     assert.notEqual(approachingDoor(at(door.width*.5+1.1,v),-door.az,height),door);
     assert.notEqual(approachingDoor(p,-door.az,height+4.6),door)
   }
   assert.ok(ok,door.name);
   assert.notEqual(approachingDoor(at(0,3.3),-door.az,door.level),door)
 }
});

test('Unsurveyed named entrances can be approached from the walking start',()=>{
 assert.ok(estimatedDoors.some(d=>d.id==='A07'));
 assert.ok(!estimatedDoors.some(d=>d.id==='A33'));
 assert.equal(closedDoors.filter(d=>d.id==='A33').length,3);
 for(const {id,center,az} of estimatedDoors){
   const start=standing[id].pos,steer=steering();
   assert.ok(canWalk(start),id);
   let point=start,heading;
   const frames=Math.ceil((d2(start,center)/runningSpeed+.25)*30);
   for(let i=0;i<frames;i++)({point,heading}=steer.drive(point,-az,1,0,1/30,true));
   assert.equal(approachingDoor(point,heading,groundLevel(point))?.id,id)
 }
});

test('Keyboard and stick keep the original approach heading when stopped at a closed door',()=>{
 for(const id of ['A58','A44','B10','L03','L13','L05','男洗手间','女洗手间']){
   const door=closedDoors.find(d=>d.id===id);
   for(const stick of [false,true]){
     const steer=steering();
     let p=basis(door.pt,door.az)(0,1.79);
     assert.ok(canWalk(p),id);
     for(let frame=0;frame<8;frame++){
       const {point,heading}=steer.drive(p,-door.az,1,0,.049,true,false,stick);
       assert.equal(approachingDoor(point,heading,groundLevel(point))?.id,id);
       p=point
     }
     assert.ok(canWalk(p));
     assert.equal(steer.drive(p,-door.az,0,0,.03,false).heading,null)
   }
 }
});

test('Passable dining entrances and the library loop do not issue indoor alerts',()=>{
 for(const route of [mealLoop(),...['A15','L14'].flatMap(a=>[routeFrom(a,'L08'),routeFrom('L08',a)]),routeFrom('L11','B09'),routeFrom('B09','L11')]){
   for(const seg of route.segments)for(let i=0;i<=seg.len;i+=.23){
     const p=lerpXY(seg.from,seg.to,i/seg.len);
     assert.equal(approachingDoor(p,seg.yaw,groundLevel(p)),undefined)
   }
 }
});
