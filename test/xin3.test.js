import test from 'node:test';
import assert from 'node:assert/strict';
import {d2} from '../src/places.js';
import {canWalk} from '../src/routes.js';
import {advance,groundLevel,footLevel,followCamera,cameraCeiling,walkingSpeed,runningSpeed} from '../src/walking.js';
import {approachingDoor} from '../src/closed-doors.js';
import {standing} from '../src/entrances.js';
import {plan as P,dormAt as at,ends,home,rooms,fixtures,fittings,storey,stalls,showers,
 floorOf,dormNotice,dormPace,dormSurface,insideDorm,dormLocation} from '../src/xin3-plan.js';

const toward=(p,q)=>Math.atan2(q[0]-p[0],q[1]-p[1]);
const describe=p=>home.local(p).map(x=>x.toFixed(3))+' on '+floorOf(p)+'F';
function walk(p,x,v,run=false){
 const q=at(x,v),yaw=toward(p,q);
 for(let i=0;i<1150;i++){
   const d=d2(p,q);
   if(d<.001)return p;
   const speed=(insideDorm(p)?dormPace(p):1)*(run?runningSpeed:walkingSpeed);
   const next=advance(p,yaw,1,0,Math.min(.068,d/speed),run);
   assert.ok(d2(next,q)<d-.0001,'Stopped at '+describe(p)+' toward '+[x,v]);
   assert.ok(canWalk(next));
   assert.ok(Math.abs(groundLevel(p)-groundLevel(next))<.24,'jump from '+describe(p)+' to '+describe(next));
   assert.ok(Math.abs(groundLevel(next)-footLevel(next))<.18);
   assert.ok(cameraCeiling(next)>groundLevel(next)+1.72);
   p=next
 }
 assert.fail('walk timed out')
}
test('Xin 3 front entrance and 116 are aligned. Only the main entrance opens to the court',()=>{
 const atDoor=at(0,.69);
 assert.equal(approachingDoor(atDoor,-home.az,.64),undefined);
 for(const run of [true,false]){
   let p=walk(standing.B06.pos,0,P.axis,run);
   assert.equal(groundLevel(p),.64);
   const wall=advance(p,-home.az,1,0,1,run);
   assert.equal(dormNotice(wall,-home.az)?.name,'欣3 · 116 值班员');
   assert.ok(home.local(wall)[1]>P.top);
   p=walk(p,0,5.12,run);
   assert.equal(insideDorm(p),false);assert.equal(groundLevel(p),0)
 }
 for(const x of [-1.1,.95])assert.ok(!canWalk(at(x,-2.58)));
 assert.ok(!canWalk(at(0,.11,2)));
 assert.ok(!canWalk(at(0,-1.74,2)))
});
test('Both staircases support full uninterrupted ascents, descents, mid-flight reversals and a closed fire door',()=>{
 for(const {stairs:x} of ends)for(const run of [true,false]){
   let p=at(0,P.axis);
   const left=x-.84,right=x+.84;
   const go=(x,z)=>{p=walk(p,x,z,run)};
   go(left,P.axis);go(left,-11.12);
   assert.equal(groundLevel(p),P.basement);
   assert.match(dormNotice(p,-home.az).name,/消防/);
   go(left,P.axis);
   for(let n=1;n<=5;n++){
     go(right,P.axis);go(right,-8.93);go(right,-8.14);
     go(right,-10.95);go(left,-10.95);
     assert.equal(groundLevel(p),storey(n)+P.rise/2);
     go(left,P.axis);assert.equal(floorOf(p),n+1);
     assert.equal(groundLevel(p),storey(n+1));
     assert.ok(!canWalk(at(x,-8.15,n)))
   }
   assert.ok(!canWalk(at(right,-8.3,6)));
   for(let n=6;n>=2;n--){
     go(left,-10.92);go(right,-10.92);go(right,P.axis);
     assert.equal(floorOf(p),n-1);
     assert.equal(groundLevel(p),storey(n-1));
     go(left,P.axis)
   }
 }
});
test('Each storey retains all five wing doors, the closed courtyard door, and the boundary beyond 45',()=>{
 const x=(P.wing+P.windows)*.5;
 for(let n=1;n<=6;n++){
   const all=rooms[n-1];
   assert.equal(new Set(all.map(o=>o.no)).size,39);
   assert.equal(all.find(o=>o.no===100*n+16).door,0);
   assert.ok(Math.abs(all.find(o=>o.no===100*n+3).door-ends[1].stairs+.85)<.01);
   let p=walk(at(0,P.axis,n),x,P.axis);
   for(const room of all.filter(o=>o.wall==='wing')){
     p=walk(p,x,room.door);
     assert.ok(!canWalk(at(P.wing-.12,room.door,n)));
     assert.ok(!canWalk(at(P.windows-.15,room.door,n)));
     assert.match(dormNotice(at(P.wing+.59,room.door,n),-home.az-Math.PI/2).name,new RegExp(room.no))
   }
   p=walk(p,x,17.44);
   assert.match(dormNotice(p,Math.PI-home.az).message,/欣2/);
   assert.ok(!canWalk(at(x,18.1,n)));
   assert.ok(!canWalk(at(P.windows-.08,P.side,n),true))
 }
});
test('All twelve wet areas, the three shower bays and five stalls use the same footprints as their furnishings',()=>{
 for(let n=1;n<=6;n++){
   assert.equal(ends.reduce((v,e)=>v+fittings(n,e).washers.length,0),3);
   for(const [j,e] of ends.entries()){
     const {X,wash}=e;
     const furniture=fixtures[n-1][j];
     assert.equal(furniture.filter(it=>it.name==='chair').length,Number(n===5&&j===1));
     assert.equal(furniture.filter(it=>it.name==='washer').length,j?1:2);
     for(const o of furniture)assert.ok(!canWalk(at(o.x,o.v,n)),o.name);
     const start=at(wash,P.axis,n);
     let p=walk(start,wash,-10.62);
     assert.match(dormLocation(p),/洗漱间/);
     p=walk(p,wash,P.curtain);p=walk(p,X(4.31),P.curtain);
     for(const z of showers){
       p=walk(p,X(4.31),z-.57);p=walk(p,X(5.52),z-.57);
       assert.match(dormLocation(p),/淋浴室/);
       p=walk(p,X(4.31),z-.57)
     }
     p=walk(p,X(4.31),P.curtain);p=walk(p,wash,P.curtain);
     assert.ok(!canWalk(at(X(4.08),P.top,n)));
     p=walk(p,wash,P.axis);p=walk(p,X(1.41),P.axis);p=walk(p,X(1.41),-.65);
     assert.match(dormLocation(p),/厕所/);
     for(const k of [3,1]){
       p=walk(p,X(1.41),stalls[k]+.53);p=walk(p,X(2.89),stalls[k]+.53);
       assert.ok(Math.abs(groundLevel(p)-storey(n)-.132)<.001);
       p=walk(p,X(1.41),stalls[k]+.53)
     }
   }
 }
});
test('Trailing camera and walking surfaces stay inside the same floor even through the turn',()=>{
 for(const e of ends)for(const n of [1,2,5,6]){
   for(const [x,z] of [[e.stairs,P.axis],[e.stairs-.82,-8.7],[e.stairs+.82,-9.12],[e.stairs,-10.86],[e.wash,-8.46],[e.wash,-2.3],[e.X(4.01),-8.58]]){
     const p=at(x,z,n);if(!canWalk(p))continue;
     const h=groundLevel(p);
     assert.equal(floorOf(dormSurface(p.slice(0,2),h)),n);
     for(let i=0;i<16;i++){
       const f=followCamera(p,i*Math.PI/8,-.12);
       assert.ok(canWalk(f.pt,true));
       assert.ok(f.y<cameraCeiling(f.pt)+.001);
       assert.ok(f.y>groundLevel(f.pt)+.15,'under floor near '+describe(p));
     }
   }
 }
});
