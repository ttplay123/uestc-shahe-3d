import test from 'node:test';
import assert from 'node:assert/strict';
import {places,match,data,d2,basis} from '../src/places.js';
import {canWalk,routeFrom,contains,sampleRoute} from '../src/routes.js';
import {standing,scenicTree} from '../src/entrances.js';
import {rear,atRear,hallLocal,doorFraction,tables,splitRearWall,overDoor,inHall} from '../src/hall.js';
import {dining,stair,walkHeight} from '../src/activity.js';
import {tunnelWorld} from '../src/passage.js';
import {advance,runningSpeed,walkingSpeed,followCamera,cameraCeiling} from '../src/walking.js';
import grove from '../src/grove.json' with {type:'json'};

test('The coffee bar, Shuyi and the rear entrance have independent addresses and walkable approaches',()=>{
 for(const [id,aliases] of Object.entries({
   L03:['瑞幸咖啡','瑞幸','luckin','阳光小卖部','易购'],
   L07:['奶茶店','书亦','烧仙草','阳光餐厅后门奶茶店'],
   L08:['后门','阳光后门','阳光餐厅后门']
 })){
   const site=places[id];
   assert.equal(site.name,data.landmarks[id][0]);
   aliases.forEach(alias=>assert.equal(match(alias)[0]?.id,id,alias));
   assert.ok(canWalk(standing[id].pos));
   assert.ok(canWalk(site.entry));
   const route=routeFrom('G00',id);
   assert.deepEqual(route.points.at(-1),site.entry);
   const mapped=routeFrom('G00',id,true);
   assert.ok(mapped.altered&&mapped.gap===0);
 }
 assert.equal(match('新华文体办公').length,0);
 const visit=routeFrom('L07','L08');
 assert.ok(visit.length>6&&visit.length<14);
 for(let i=0;i<=visit.length;i+=.1)assert.ok(canWalk(sampleRoute(visit,i).p));
 assert.ok(hallLocal(places.L07.xy)[0]>0);
 assert.ok(!grove.filter(scenicTree).some(p=>contains(p,rear.ring)))
});
test('Cainiao is on the residence side of the road, faces the footpath and clears the dorm entrance',()=>{
 const site=data.edits.station,block=places.A06.b.rings[0][0],{nodes}=data.network;
 const a=nodes[222],b=nodes[223];
 const side=([x,y])=>(x-a[0])*(b[1]-a[1])-(y-a[1])*(b[0]-a[0]);
 for(const point of site.ring){
   assert.ok(side(point)*side(places.A06.xy)>0);
   assert.ok(!contains(point,block))
 }
 for(const p of block)assert.ok(!contains(p,site.ring));
 assert.ok(d2(block[0],site.center)<9);
 assert.ok(d2(places.L01.entry,site.center)<6);
 assert.ok(side(basis(site.center,site.az)(0,10))*side(places.A06.xy)<0);
 const r=routeFrom('A06','L01');
 for(let i=0;i<r.length;i+=.12)assert.ok(canWalk(sampleRoute(r,i).p))
});
test('The opening is cut once in the rear wall. There is no access through glass, seats or the counter',()=>{
 let holes=0;
 for(const [idx,,polys] of data.solid){
   if(data.buildings[idx].id!=='A15')continue;
   for(const poly of polys){
     const [ring]=splitRearWall(poly);
     for(let i=1;i<ring.length;i++)if(overDoor(ring[i-1],ring[i]))holes++;
   }
 }
 assert.equal(holes,1);
 for(let v=-11.5;v<10;v+=.08)assert.ok(canWalk(atRear(0,v)));
 for(const u of [-3,-2,-1.5,1.5,2,3])assert.ok(!canWalk(atRear(u,0)));
 assert.ok(!canWalk(atRear(0,-12.4)));
 for(const [u,v] of tables)assert.ok(!canWalk(atRear(u,v)));
 assert.equal(doorFraction(atRear(0,6)),0);
 for(const v of [-1,0,1])assert.equal(doorFraction(atRear(0,v)),1);
 for(const v of [-3,3])assert.ok(doorFraction(atRear(0,v))>.2&&doorFraction(atRear(0,v))<.9)
});
test('Walking and running are normalized and can cross the threshold in both directions',()=>{
 const start=atRear(0,9),angle=-rear.az;
 for(const [fast,velocity] of [[false,walkingSpeed],[true,runningSpeed]]){
   const straight=advance(start,angle,1,0,1,fast),diagonal=advance(start,angle,1,1,.4,fast);
   assert.ok(Math.abs(d2(start,straight)-velocity)<.001);
   assert.ok(Math.abs(d2(start,diagonal)-velocity*.4)<.001);
   const p=advance(start,angle,1,0,14/velocity,fast);
   assert.ok(inHall(p)&&d2(p,atRear(0,-5))<.01);
   assert.ok(d2(advance(p,angle,-1,0,14/velocity,fast),start)<.01)
 }
 assert.ok(runningSpeed>=2*walkingSpeed);
 const hit=advance(atRear(-3.1,5),angle,1,0,1.4,true);
 assert.ok(!inHall(hit)&&canWalk(hit));
 const desk=advance(atRear(0,-3),angle,0,1,1,true);
 assert.ok(Math.abs(hallLocal(desk)[0])<2)
});
test('Follow mode respects the stair, tunnel roof and the door canopy',()=>{
 for(const v of [0,1,3,5,-1,-2,-4,-8]){
   const cam=followCamera(atRear(0,v),-rear.az,0);
   assert.ok(cam&&cam.y<=cameraCeiling(cam.pt)+.001);
   assert.ok(canWalk(cam.pt,true))
 }
 const angle=-stair.az;
 const up=advance(dining(stair.u,stair.foot+1),angle,1,0,1.39,true);
 assert.ok(walkHeight(up)>4.4);
 assert.ok(followCamera(up,angle,.23));
 const rail=advance(dining(stair.u,stair.foot-2),angle,0,1,.91,true);
 assert.ok(d2(dining(stair.u,stair.foot-2),rail)<stair.width/2);
 const tunnelCam=followCamera(tunnelWorld(53),1.91,-.4);
 assert.ok(tunnelCam&&tunnelCam.y< -1.8);
 assert.ok(tunnelCam.y>walkHeight(tunnelCam.pt)+.9)
});
