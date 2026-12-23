import {body} from '../src/posture.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {places,match,data,d2,basis} from '../src/places.js';
import {canWalk,routeFrom,contains,sampleRoute} from '../src/routes.js';
import {standing,scenicTree} from '../src/entrances.js';
import {rear,atRear,hallLocal,doorFraction,tables,pillars,counters,openWalls,partitionHeight,inHall,along,hall,indoorPortals} from '../src/hall.js';
import {dining,stair,walkHeight} from '../src/activity.js';
import {tunnelWorld} from '../src/passage.js';
import {porticos,porticoLocal,fronts} from '../src/porticos.js';
import {steering,footLevel,advance,runningSpeed,walkingSpeed,followCamera,cameraCeiling} from '../src/walking.js';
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
 assert.ok(visit.length>21&&visit.length<24);
 assert.ok(Math.abs(visit.length-d2(places.L08.entry,places.L07.entry))<.01);
 for(let i=0;i<=visit.length;i+=.1)assert.ok(canWalk(sampleRoute(visit,i).p));
 assert.ok(hallLocal(places.L07.xy)[0]>0);
 assert.ok(!grove.filter(scenicTree).some(p=>contains(p,rear.ring)))
});
test('Cainiao is on the residence side of the road, faces the footpath and clears the dorm entrance',()=>{
 const site=data.edits.station,block=places.A06.b.rings[0][0],{nodes}=data.network;
 const a=places.L01.entry,b=basis(a,site.az)(-9.7,0);
 const side=([x,y])=>(x-a[0])*(b[1]-a[1])-(y-a[1])*(b[0]-a[0]);
 for(const point of site.ring){
   assert.ok(side(point)*side(places.A06.xy)>0);
   assert.ok(!contains(point,block))
 }
 for(const p of block)assert.ok(!contains(p,site.ring));
 assert.ok(d2(block[0],site.center)>29&&d2(block[0],site.center)<41);
 assert.ok(d2(places.L01.entry,site.center)<6.6);
 assert.ok(side(basis(site.center,site.az)(0,10))*side(places.A06.xy)<0);
 const r=routeFrom('A06','L01');
 for(let i=0;i<r.length;i+=.12)assert.ok(canWalk(sampleRoute(r,i).p))
});
test('All three doors and the shared section walls open only under the ceiling. Furniture remains solid',()=>{
 let holes=0,joins=0;
 for(const [idx,,polys] of data.solid){
   if(data.buildings[idx].id!=='A15')continue;
   for(const poly of polys){
     const [ring]=openWalls(poly);
     for(let i=1;i<ring.length;i++){
       const h=partitionHeight(ring[i-1],ring[i]);
       if(h===hall.lintel)holes++;
       if(h>4)joins++
     }
   }
 }
 assert.equal(holes,3);
 assert.equal(joins,12);
 for(let v=-11.5;v<10;v+=.08)assert.ok(canWalk(atRear(0,v)));
 for(const u of [-3,-2,-1.5,1.5,2,3])assert.ok(!canWalk(atRear(u,0)));
 for(const [x,v] of pillars)assert.ok(!canWalk(atRear(x,v)));
 for(const {x,t} of counters)assert.ok(!canWalk(atRear(x,-t)));
 for(const point of Object.values(indoorPortals))assert.equal(doorFraction(point,point),1);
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
 assert.ok(Math.abs(hallLocal(desk)[0])<2.6)
});
test('Follow mode respects the stair, tunnel roof and the door canopy',()=>{
 for(const v of [0,1,3,5,-1,-2,-4,-8]){
   const cam=followCamera(atRear(0,v),-rear.az,0);
   assert.ok(cam&&cam.y<=cameraCeiling(cam.pt)+.001);
   assert.ok(canWalk(cam.pt,true))
 }
 const angle=-stair.az;
 const up=advance(dining(stair.u,stair.foot+1),angle,1,0,10.56/runningSpeed,true);
 assert.ok(walkHeight(up)>4.4);
 assert.ok(followCamera(up,angle,.23));
 const rail=advance(dining(stair.u,stair.foot-2),angle,0,1,.91,true);
 assert.ok(d2(dining(stair.u,stair.foot-2),rail)<stair.width/2);
 const tunnelCam=followCamera(tunnelWorld(53),1.91,-.4);
 assert.ok(tunnelCam&&tunnelCam.y< -1.8);
 assert.ok(tunnelCam.y>walkHeight(tunnelCam.pt)+.9)
});

test('Walk and sprint through the two right-angle turns from either main entrance',()=>{
 for(const [from,to] of [['A15','L08'],['L08','A15'],['L14','L08'],['L08','L14']]){
   const r=routeFrom(from,to),outdoor=routeFrom(from,to,true);
   assert.ok(r.segments.filter(s=>s.kind==='diningHall').length>=4);
   assert.ok(!outdoor.segments.some(s=>s.kind==='diningHall'));
   const {turnA,turnB}=data.edits.hall;
   if(from==='A15'||to==='A15'){
     const ids=from==='A15'?[turnA,turnB]:[turnB,turnA];
     const yaw=i=>r.segments[i].yaw;
     for(const [j,id] of ids.entries()){
       const i=r.points.indexOf(data.network.nodes[id]);
       assert.ok(Math.abs(Math.sin(yaw(i)-yaw(i-1))-(j?-1:1))<.001)
     }
     assert.ok(r.length>97&&r.length<101);
   }
   for(let n=0;n<r.length;n+=.15)assert.ok(canWalk(sampleRoute(r,n).p),from+' '+n);
   for(const fast of [false,true]){
     let p=r.points[0];
     for(const s of r.segments){
       p=advance(p,s.yaw,1,0,s.len/(fast?runningSpeed:walkingSpeed),fast);
       assert.ok(d2(p,s.to)<.002,from+' to '+to+' at '+s.start);
       const cam=followCamera(p,s.yaw,0);
       assert.ok(canWalk(cam.pt,true)&&cam.y<=cameraCeiling(cam.pt)+.001)
     }
   }
 }
 for(let v=-4;v<hall.exit+4;v+=.22){
   for(const dx of [-.79,0,.79])assert.ok(canWalk(along(v,dx)),v+' '+dx)
 }
 assert.ok(!routeFrom('G00','A06').segments.some(s=>s.kind==='diningHall'))
});
test('The transverse food counter stops a sprint. The left bay is glazed, not a shortcut',()=>{
 const start=along(hall.exit+2),end=advance(start,Math.PI-rear.az,1,0,9,true);
 assert.ok(canWalk(end)&&-hallLocal(end)[1]>37.5&&-hallLocal(end)[1]<39);
 for(const t of [36,40,46,50])assert.equal(canWalk(atRear(hall.right-.08,-t)),false)
});
test('The library door stops a sprint, permits sliding and never loses a third-person camera',()=>{
 const site=porticos.find(s=>s.id==='A58'),a=site.az;
 const halt=advance(standing.A58.pos,-a,1,0,42.56/runningSpeed,true);
 const [u,v]=porticoLocal(site,halt);
 assert.ok(Math.abs(u)<.01&&v>=.44+body.street-.001&&v<.44+body.street+.13);
 assert.ok(Math.abs(footLevel(halt)-.954)<.001);
 assert.ok(d2(advance(halt,-a,1,0,1.2,true),halt)<.13);
 const drift=advance(halt,-a,1,1,4.8/runningSpeed,true),[x,z]=porticoLocal(site,drift);
 assert.ok(x>2.4&&z>.44+body.street-.001&&z<1.2);
 for(let j=0;j<72;j++){
   const cam=followCamera(halt,-a+j*Math.PI/36,.13);
   assert.ok(canWalk(cam.pt,true)&&Number.isFinite(cam.pitch)&&cam.y<cameraCeiling(cam.pt)+.0001);
   assert.ok(cam.dist>.17||cam.y>footLevel(halt)+2.27);
   assert.ok(cam.y>footLevel(halt)+1.7)
 }
 for(const entry of porticos){
   const f=basis(entry.origin,entry.az);
   assert.equal(canWalk(f(0,.35)),['A15','B09'].includes(entry.id),entry.id);
   for(const side of [-1,1])assert.ok(!canWalk(f(side*entry.post,entry.row)),entry.id);
 }
});
test('Stick travel with follow off keeps the lens fixed and stops on release',()=>{
 const start=standing.A58.pos;
 for(const [forward,side] of [[0,1],[0,-1],[-1,0],[1,-1],[1,1]]){
   const controller=steering();
   const base=-fronts.A58[1],bearing=base+Math.atan2(side,forward);
   let p=start,yaw=base;
   for(let i=0;i<120;i++){
     const out=controller.drive(p,yaw,forward,side,1/60,true);
     assert.ok(Math.abs(out.yaw-yaw)<.1);
     p=out.point;yaw=out.yaw
   }
   // Running includes a turn and a short acceleration from rest.
   assert.ok(d2(start,p)>runningSpeed*1.45&&d2(start,p)<runningSpeed*2);
   assert.ok(Math.abs(controller.receipt.real-runningSpeed)<.001);
   assert.equal(yaw,base);
   assert.ok(Math.cos(controller.receipt.yaw-bearing)>.9999);
   const moving=p;
   for(let j=0;j<20;j++)p=controller.drive(p,yaw,0,0,1/60,true).point;
   assert.equal(p,moving);
   assert.equal(controller.drive(p,yaw,0,0,1/60,true).point,p);
   controller.release();
   const next=controller.drive(p,yaw,1,0,.05,false);
   assert.ok(Math.abs(next.yaw-yaw)<.002)
 }
});
