import {body} from '../src/posture.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {data,d2,places,lerpXY,match} from '../src/places.js';
import {atRear,hall,hallLocal,tables,planPoint as p,counters,dividers,link,diningWindows,indoorPortals,washrooms,washWall,rack} from '../src/hall.js';
import {canWalk,routeFrom,turns} from '../src/routes.js';
import {advance,walkingSpeed,runningSpeed,followCamera} from '../src/walking.js';
import {standing} from '../src/entrances.js';

test('The bakery flanks the gallery and aligns with the opposite counter row',()=>{
 const island=counters.filter(c=>c.kind==='island');
 assert.deepEqual(island.map(c=>c.face),['left','down']);
 assert.deepEqual(counters.filter(c=>c.name==='熊猫糕升'),island);
 assert.equal(match('熊猫糕升')[0].id,'A15');
 const long=island[1],row=counters.find(c=>c.name==='山林自选区');
 assert.ok(long.len>island[0].len&&Math.abs(long.t+long.d/2-row.t-row.d/2)<.001);
 assert.ok(!canWalk(atRear(rack.x,-rack.t)));
 assert.equal(tables.filter(t=>t[3]===2).length,2);
 for(const u of [797,856])assert.equal(canWalk(p(u,896)),true);
 for(const u of [830,886]){
   const [x,v]=hallLocal(p(u,733));
   assert.ok(!canWalk(p(u,733))&&!canWalk(atRear(x+1.19,v)));
   assert.ok(canWalk(atRear(x,v+1.19)));
 }
 for(const v of [830,845])for(let u=490;u<925;u+=3)assert.ok(canWalk(p(u,v)),u+' '+v);
 for(const u of [741,789,850])assert.ok(canWalk(p(u,953)));
 for(const u of [792,825,891])assert.ok(!canWalk(p(u,773))&&!canWalk(p(u,773),true));
 for(let y=688;y<829;y+=3)assert.ok(canWalk(p(741,y)));
 assert.ok(!canWalk(p(925,673))&&!canWalk(p(925,673),true));
 assert.ok(canWalk(p(925,770)));
 for(const u of [186,256,350,477,612])assert.ok(!canWalk(p(u,509)));
 assert.equal(dividers.filter(d=>d.kind==='returns').length,2);
 assert.equal(counters.find(c=>c.name==='誉淳豆语').face,'right');
 assert.ok(link.north-link.vestibule<hall.length-link.south);
 assert.equal(diningWindows.length,2);
 for(const {a,b} of diningWindows){
   const wall=lerpXY(a,b,.5);
   assert.ok(!canWalk(wall)&&!canWalk(wall,true))
 }
});

test('The passage under the blue ceiling connects the gallery to windows 16 and 13 in both directions',()=>{
 for(const y of [687,696,705])for(const [u,v] of [[741,923],[923,741]]){
   const a=p(u,y),b=p(v,y),yaw=Math.atan2(b[0]-a[0],b[1]-a[1]);
   for(let i=0;i<=100;i++){
     const point=lerpXY(a,b,i/100);
     assert.ok(canWalk(point)&&canWalk(point,true),y+' at '+i)
   }
   for(const speed of [walkingSpeed,runningSpeed]){
     const end=advance(a,yaw,1,0,d2(a,b)/speed,speed===runningSpeed);
     assert.ok(d2(end,b)<.003)
   }
 }
 assert.ok(!canWalk(p(785,625))&&!canWalk(p(792,733)));
});

test('Mint tables occupy the open front bays and leave the cross aisles accessible',()=>{
 for(const u of [710,769,828])for(const y of [894,953]){
   const pos=p(u,y);
   assert.ok(tables.some(([x,v,c,n])=>c==='#9dccc0'&&n===4&&d2(atRear(x,v),pos)<.01));
   const [x,z]=hallLocal(pos);
   assert.ok(!canWalk(atRear(x+.96+body.radius,z))&&canWalk(atRear(x,z+1.38)))
 }
 for(const y of [835,1204])for(let u=490;u<=900;u+=2)assert.ok(canWalk(p(u,y)));
});

test('The rear vestibule contains both door recesses on the right beyond the curtain',()=>{
 const [outer,inner]=washrooms;
 assert.ok(washWall<0&&outer.name==='男洗手间'&&inner.name==='女洗手间');
 assert.ok(outer.t<inner.t&&inner.t<link.curtain-.9&&link.curtain<link.vestibule);
 for(const room of washrooms){
   assert.ok(!canWalk(room.center)&&!canWalk(room.center,true));
   assert.ok(canWalk(atRear(washWall+1.16,-room.t)))
 }
 for(let t=0;t<link.vestibule;t+=.12)for(const x of [-.89,0,.89])assert.ok(canWalk(atRear(x,-t)));
});

test('Both directions between the right and rear doors follow the aisle by window 13',()=>{
 const {sideDoor,sideCross,sideTurn,turnB,rear}=data.edits.hall;
 const path=[sideDoor,sideCross,sideTurn,turnB,rear].map(i=>data.network.nodes[i]);
 for(const reverse of [false,true]){
   const route=reverse?routeFrom('L08','L14'):routeFrom('L14','L08');
   assert.deepEqual(route.points.slice(1,-1),reverse?[...path].reverse():path);
   const directions=turns(route).map(d=>d.text).filter(s=>/^[左右]转/.test(s));
   assert.equal(directions.length,2);
   assert.match(directions[0],reverse?/左转.*13 号窗口/:/左转.*熊猫糕升.*L 形糕点柜/);
   assert.match(directions[1],reverse?/右转.*右侧门/:/右转.*美食休闲广场/);
 }
});

test('The third door opens to the same plaza and meets the front cross aisle',()=>{
 assert.ok(canWalk(standing.L14.pos));
 assert.ok(d2(places.L14.xy,indoorPortals.L14)<.04);
 for(const k of ['L14','A15','L08'])assert.ok(canWalk(indoorPortals[k]));
 const [x,v]=hallLocal(indoorPortals.L14);
 for(const side of [-1,1])assert.ok(!canWalk(atRear(x+side*1.62,v)));
 const r=routeFrom('L14','L08');
 for(const speed of [walkingSpeed,runningSpeed])for(const s of r.segments){
   const p=advance(s.from,s.yaw,1,0,s.len/speed,speed===runningSpeed);
   assert.ok(d2(p,s.to)<.005);
   for(let i=0;i<12;i++)assert.ok(canWalk(followCamera(p,i*Math.PI/6,-.05).pt,true))
 }
});
