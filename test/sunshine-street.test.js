import test from 'node:test';
import assert from 'node:assert/strict';
import {basis,places,match,data,d2} from '../src/places.js';
import {hallLocal,diningWindows} from '../src/hall.js';
import {fronts,standing} from '../src/entrances.js';
import {shops,az} from '../src/loop-layout.js';
import {routeFrom,canWalk} from '../src/routes.js';
import {advance,walkingSpeed,runningSpeed,groundLevel} from '../src/walking.js';
import {closedDoors,approachingDoor} from '../src/closed-doors.js';

const rear=['L07','L15','L16'],side=['L17','L18','L19','L04'];
const routeIds=r=>r.points.map(p=>data.network.nodes.indexOf(p));

test('Shop entrances follow the two photographed walls, from the rear door to the front window and Luckin',()=>{
 const ids=[...rear,...side];
 const titles=['书亦','炸鸡店','ATM','中国电信','校园小卖部','理发店','好邻居'];
 assert.deepEqual(titles.map(t=>match(t)[0].id),ids);
 for(const row of [rear,side]){
   const measured=row.map(id=>[...shops,...data.edits.shops].find(s=>s.id===id));
   const cross=row===side?1:0;
   let last;
   for(const shop of measured){
     assert.ok(Math.cos(shop.az-az-cross*Math.PI/2)>.999);
     const p=hallLocal(shop.center),mid=cross?-p[1]:p[0];
     if(last!==undefined){
       const gap=mid-shop.width/2-last;
       assert.ok(gap>=-.01&&gap<(shop.id==='L04'?3.2:.01),shop.id)
     }
     last=mid+shop.width/2
   }
 }
 const firstWindow=Math.min(...diningWindows.flatMap(w=>[w.a,w.b]).map(p=>-hallLocal(p)[1]));
 assert.ok(-hallLocal(places.L04.xy)[1]<firstWindow&&firstWindow<-hallLocal(places.L03.xy)[1]);
 const {network:{anchors},edits:{hall}}=data;
 const visits=['L08',...rear,...side].map(id=>anchors[id]);
 visits.splice(4,0,hall.shopCorner);
 assert.deepEqual(routeIds(routeFrom('L08','L04')),visits);
 assert.deepEqual(routeIds(routeFrom('L04','L03')),[anchors.L04,hall.frontCorner,anchors.L03]);
});

test('Dorm doors 13 and 14 face the dining hall and can be approached from the rear walk',()=>{
 for(const id of ['A11','A06']){
   const [center,a]=fronts[id];
   assert.ok(Math.cos(a-az-Math.PI)>.998);
   assert.ok(d2(basis(center,a)(0,2),places.L08.xy)<d2(center,places.L08.xy));
   assert.ok(d2(center,places[id].entry)<6);
   for(const seg of routeFrom('L08',id).segments){
     const p=advance(seg.from,seg.yaw,1,0,seg.len/runningSpeed,true);
     assert.ok(d2(p,seg.to)<.01)
   }
 }
 assert.ok(Math.abs(hallLocal(fronts.A11[0])[0])<.35);
});

test('Walking or sprinting into each street door stops at the correct named entrance',()=>{
 for(const id of [...rear,...side,'A11','A06']){
   const door=closedDoors.find(d=>d.id===id);
   assert.ok(door&&canWalk(standing[id].pos),id);
   for(const from of [places[id].entry,standing[id].pos]){
     const yaw=Math.atan2(door.pt[0]-from[0],door.pt[1]-from[1]);
     for(const speed of [walkingSpeed,runningSpeed]){
       const end=advance(from,yaw,1,0,(d2(from,door.pt)+.8)/speed,speed===runningSpeed);
       assert.ok(canWalk(end)&&!canWalk(door.pt),id);
       assert.equal(approachingDoor(end,yaw,groundLevel(end))?.id,id,id);
     }
   }
 }
});
