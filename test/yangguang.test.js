import test from 'node:test';
import assert from 'node:assert/strict';
import {data,d2,places,lerpXY} from '../src/places.js';
import {atRear,hall,hallLocal,tables,planPoint as p,counters,dividers,link,diningWindows,indoorPortals} from '../src/hall.js';
import {canWalk,routeFrom,turns} from '../src/routes.js';
import {advance,walkingSpeed,runningSpeed,followCamera} from '../src/walking.js';
import {standing} from '../src/entrances.js';

test('The fourth survey has outward counter faces, paired seats and clear adjacent aisles',()=>{
 const island=counters.filter(c=>c.kind==='island');
 assert.deepEqual(island.map(c=>c.face),['left','down']);
 assert.equal(tables.filter(t=>t[3]===2).length,2);
 for(const u of [797,856])assert.equal(canWalk(p(u,896)),false);
 for(const v of [830,845])for(let u=490;u<925;u+=3)assert.ok(canWalk(p(u,v)),u+' '+v);
 for(const u of [741,789,850])assert.ok(!canWalk(p(u,953)));
 assert.ok(!canWalk(p(925,770))&&!canWalk(p(925,770),true));
 assert.ok(canWalk(p(925,807)));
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

test('Both directions between the right and rear doors follow the aisle by window 13',()=>{
 const {sideDoor,sideCross,sideTurn,turnB,rear}=data.edits.hall;
 const path=[sideDoor,sideCross,sideTurn,turnB,rear].map(i=>data.network.nodes[i]);
 for(const reverse of [false,true]){
   const route=reverse?routeFrom('L08','L14'):routeFrom('L14','L08');
   assert.deepEqual(route.points.slice(1,-1),reverse?[...path].reverse():path);
   const directions=turns(route).map(d=>d.text).filter(s=>/^[左右]转/.test(s));
   assert.equal(directions.length,2);
   assert.match(directions[0],reverse?/左转.*13 号窗口/:/左转.*L 形打餐台/);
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
