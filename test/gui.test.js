import {body} from '../src/posture.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {data,places,d2,match,list,lerpXY} from '../src/places.js';
import {canWalk,canChooseVia,routeFrom,sampleRoute,turns,contains} from '../src/routes.js';
import {standing} from '../src/entrances.js';
import {gui,guiDoors,guiSeats,guiPillars,alongGui,guiLocal,inGui,marketCourt,inAlley} from '../src/gui.js';
import {openWalls,partitionHeight,doorFraction} from '../src/hall.js';
import {advance,groundLevel,footLevel,walkingSpeed,runningSpeed,followCamera,cameraCeiling} from '../src/walking.js';
import {apron,bays,cycads,gallery,outdoorSeats,pots,shopfronts,forecourt} from '../src/gui-terrace.js';
import {approachingDoor} from '../src/closed-doors.js';
import {roadLines} from '../src/xin-layout.js';
import {portal,tunnel,tunnelLocal,tunnelWorld} from '../src/passage.js';

test('The Xinjiang shop faces the plaza from the detached white house. The cart is to the left on the same frontage',()=>{
 const shop=data.edits.services.find(s=>s.id==='A14'),grill=data.edits.grill;
 const left=data.buildings.find(b=>b.id==='A14');
 assert.equal(contains(shop.center,left.rings[0][0])||left.rings[0][0].some((p,i,r)=>i&&Math.abs(d2(p,shop.center)+d2(r[i-1],shop.center)-d2(p,r[i-1]))<1e-5),true);
 assert.equal(shop.facade,'A14');assert.equal(shop.parent,'A12');
 assert.equal(places.A13.name,'后勤中心');
 assert.ok(Math.abs(Math.cos(shop.az-.3315))<.22);
 assert.ok(Math.abs(grill.az-shop.az)<1e-6);
 const dx=grill.center[0]-shop.center[0],dy=grill.center[1]-shop.center[1];
 const along=dx*Math.cos(shop.az)+dy*Math.sin(shop.az),out=dx*Math.sin(shop.az)-dy*Math.cos(shop.az);
 assert.ok(-along-grill.width/2>1.55&&-along+grill.width/2<4.26);
 assert.ok(out>grill.depth/2&&out<1.13);
 assert.ok(d2(places.A14.entry,shop.center)<3.5);
 assert.ok(!canWalk(grill.center)&&!canWalk(grill.center,true));
 assert.ok(canWalk(standing.A14.pos)&&canWalk(places.A14.entry));
 for(const s of ['风华小餐厅','新疆菜','烤串'])assert.equal(match(s)[0].id,shop.id);
 assert.equal(match('桂苑门')[0].id,'L11');
 assert.equal(match('欣苑大门')[0].id,'G04');
 assert.notEqual(places.L11.entry,places.G04.entry)
});
test('Three facades have open lintels and closed flanks. Service counters, benches and pillars are solid',()=>{
 let cuts=0;
 for(const [i,,polys] of data.solid){
   if(data.buildings[i].id!=='B09')continue;
   for(const poly of polys){
     const [ring]=openWalls(poly);
     for(let k=1;k<ring.length;k++)if(partitionHeight(ring[k-1],ring[k])===gui.lintel)cuts++
   }
 }
 assert.equal(cuts,3);
 for(const door of guiDoors){
   assert.equal(doorFraction(door.center,door.center),1);
   assert.equal(doorFraction(door.at(0,5),door.center),0);
   assert.ok(canWalk(door.center));
   for(const side of [-1,1]){
     assert.ok(!canWalk(door.at(side*2.35,.12)));
     assert.ok(door.id!=='L11'||!canWalk(door.at(side*3.81,2.32)))
   }
 }
 for(const [t,x] of [...guiSeats,...guiPillars]){
   const p=alongGui(t,x);assert.ok(inGui(p));assert.ok(!canWalk(p)&&!canWalk(p,true))
 }
});
test('Guiyuan entrance steps, threshold and both covered aisles can be walked in either direction',()=>{
 const {facade:f,wing,corner,bevel,height,depth,count,foot}=apron;
 const treads=new Set();
 let previous=0;
 for(let z=foot+.04;z>=-4;z-=.02){
   const p=f.at(0,z),level=groundLevel(p);
   assert.ok(canWalk(p)&&Math.abs(level-previous)<.011);
   if(z<foot&&z>depth){
     treads.add(footLevel(p).toFixed(3));
     assert.ok(footLevel(p)>=level-.001&&footLevel(p)-level<=height/count+.001)
   }
   previous=level
 }
 assert.equal(treads.size,4);
 for(const v of [1.36,1.46,1.56]){
   const joint=f.at(corner+bevel*v,v);
   assert.ok(d2(joint,wing.at(-bevel*v,v))<.0001);
   const path=[wing.at(apron.start+1,v),joint,f.at(0,v),f.at(22.45,v)];
   for(const run of [false,true])for(const points of [path,[...path].reverse(),[f.at(0,7),f.at(0,-4)],[f.at(0,-4),f.at(0,7)]]){
     let p=points[0];
     for(const q of points.slice(1)){
       const yaw=Math.atan2(q[0]-p[0],q[1]-p[1]);
       const end=advance(p,yaw,1,0,d2(p,q)/(run?runningSpeed:walkingSpeed),run);
       assert.ok(d2(q,end)<.001);
       if(points.length>2){
         for(let i=0;i<=20;i++){
           const loc=lerpXY(p,q,i/20),view=followCamera(loc,yaw,0);
           assert.ok(gallery(loc)&&groundLevel(loc)===height);
           assert.ok(canWalk(view.pt,true)&&view.y<=cameraCeiling(view.pt)+.001)
         }
       }
       p=end
     }
   }
 }
});
test('The fixed window, single red storefront, seating and railing are solid on the surveyed sides',()=>{
 const {facade:f,wing,depth}=apron;
 assert.deepEqual(shopfronts.map(s=>s.face),[wing,wing,f]);
 assert.ok(shopfronts[0].hi<shopfronts[1].lo&&shopfronts[1].hi<0);
 assert.ok(shopfronts[2].lo>14&&shopfronts[2].name.includes('江湖爆炒')&&shopfronts[2].name.includes('铁板食堂'));
 for(const key of ['欣苑里小火锅','南北小味','江湖爆炒','铁板食堂'])assert.equal(match(key)[0].id,'B09');
 for(const x of [3.4,5.3,6.4,8.67]){
   const pos=f.at(x,1.41);
   assert.ok(!approachingDoor(pos,-f.az,groundLevel(pos)));
   const stop=advance(pos,-f.az,1,0,1,true);
   assert.ok(f.local(stop)[1]>.45+body.street-.001&&!inGui(stop))
 }
 const blocked=p=>assert.ok(!canWalk(p)&&!canWalk(p,true),p.toString());
 for(const {face,lo,hi,posts} of bays){
   for(const x of posts)blocked(face.at(x,depth-.17));
   blocked(face.at((lo+hi)/2,depth-.11))
 }
 for(const [face,x,z] of outdoorSeats)blocked(face.at(x,z));
 for(const x of pots)blocked(f.at(x,depth+.38));
 for(const x of cycads)blocked(f.at(x,depth+.66));
 for(const {face,lo,hi} of shopfronts)blocked(face.at((lo+hi)/2,.5));
 const {nodes}=data.network;
 for(const [ids,,kind] of roadLines){
   if(kind!=='slabs')continue;
   for(let j=1;j<ids.length;j++){
     const a=nodes[ids[j-1]],b=nodes[ids[j]];
     for(let i=0;i<=50;i++){
       const pt=lerpXY(a,b,i/50);
       if(ids===gui.marketPath){
         assert.ok(contains(pt,marketCourt)||inAlley(pt),'market paving at '+pt);
         continue
       }
       assert.ok(contains(pt,forecourt)||Math.min(d2(pt,nodes[82]),d2(pt,nodes[87]))<2.94,'paving at '+pt)
     }
   }
 }
});
test('Holding forward on either side walks or runs through Guiyuan to daylight with an unobstructed camera',()=>{
 for(const id of ['B09','L11']){
   const {pos,target}=standing[id],dir=Math.atan2(target[0]-pos[0],target[1]-pos[1]);
   for(const speed of [walkingSpeed,runningSpeed]){
     let p=pos,inside=false;
     for(let j=0;j<600;j++){
       p=advance(p,dir,1,0,.073,speed===runningSpeed);
       const [t,x]=guiLocal(p);
       assert.ok(canWalk(p)&&Math.abs(x)<.04);
       if(inGui(p))inside=true;
       const cam=followCamera(p,dir,.035);
       assert.ok(canWalk(cam.pt,true)&&cam.y<=cameraCeiling(cam.pt)+.001);
       if(t>.1&&t<gui.length-.12)assert.ok(cam.dist>3.75,id+' '+t);
       if(id==='B09'?t>gui.length+4.1:t< -5.5)break
     }
     assert.ok(inside);
     assert.ok(id==='B09'?guiLocal(p)[0]>gui.length+4:guiLocal(p)[0]<-5.45)
   }
 }
 for(const x of [-1,-.6,0,.6,1])for(let t=-8;t<gui.length+6.5;t+=.08)assert.ok(canWalk(alongGui(t,x)),x+' '+t)
});
test('All three entrances allow routes from the same starting point in each direction',()=>{
 for(const via of ['gate','gui','tunnel']){
   for(const [a,b] of [['G03','B00'],['B00','G03']]){
     const r=routeFrom(a,b,false,via);
     assert.equal(r.via,via);
     assert.equal(r.segments.some(s=>s.tunnel),via==='tunnel');
     assert.equal(r.segments.some(s=>s.kind==='guiHall'),via==='gui');
     assert.equal(r.points.includes(places.G04.entry),via==='gate');
     assert.equal(r.segments.some(s=>s.kind==='bridge'),via!=='tunnel');
     if(via==='gui')assert.ok(turns(r).some(s=>s.text.includes(a==='G03'?'院内门':'临街门')));
     let p=places[a].entry;
     for(const seg of r.segments){
       const len=d2(seg.from,seg.to);
       p=advance(p,seg.yaw,1,0,len/runningSpeed,true);
       assert.ok(d2(p,seg.to)<.01,[via,a,seg.from,seg.to,p].join(' '));
       for(let x=0;x<seg.len;x+=.17)assert.ok(canWalk(sampleRoute(r,seg.start+x).p))
     }
   }
 }
 assert.ok(routeFrom('L11','B09').segments.some(s=>s.kind==='guiHall'));
 assert.ok(!routeFrom('L11','B09',true).segments.some(s=>s.kind==='guiHall'));
 assert.ok(!routeFrom('G03','B00',true,'gui').segments.some(s=>s.infer));
 assert.ok(list.every(p=>canWalk(p.entry)))
});

test('Navigation never replays a walking segment through a solid wall, in either direction',()=>{
 const checked=new Set();
 for(const {id:a} of list)for(const {id:b} of list){
   if(a===b)continue;
   for(const mapped of [false,true]){
     const variants=canChooseVia(a,b)?mapped?['','gate','tunnel']:['','gate','gui','tunnel']:[''];
     for(const via of variants){
       const route=routeFrom(a,b,mapped,via);
       if(via==='gate')assert.ok(route.points.includes(places.G04.entry));
       if(via==='gui')assert.ok(route.segments.some(s=>s.kind==='guiHall'));
       if(via==='tunnel')assert.ok(route.segments.some(s=>s.tunnel));
       for(const seg of route.segments){
         const key=seg.from+'>'+seg.to;
         if(checked.has(key))continue;
         checked.add(key);
         const n=Math.ceil(seg.len/.1);
         for(let i=0;i<=n;i++){
           const pos=sampleRoute(route,seg.start+seg.len*i/n).p;
           assert.ok(canWalk(pos),key+' at '+pos)
         }
       }
     }
   }
 }
});

test('At both tunnel mouths the side wall, column, handrail and end cap stop a sprint and camera sweep',()=>{
 for(const dir of [1,-1]){
   const along=d=>dir===1?d:tunnel.len-d;
   for(const side of [-1,1]){
     for(const d of [1.1,2.9,6.8,10,16.5]){
       const inside=tunnelWorld(along(d));
       const strike=advance(inside,Math.PI/2-tunnel.az,0,side,.65,true);
       assert.ok(Math.abs(tunnelLocal(strike)[1])<portal.rail-body.street);
       for(const eye of [false,true]){
         for(const w of [portal.rail,portal.post,portal.wall,portal.wall+portal.cap]){
           assert.ok(!canWalk(tunnelWorld(along(d),side*w),eye))
         }
       }
       const exterior=tunnelWorld(along(d),side*3.54);
       if(!canWalk(exterior))continue;
       const blocked=advance(exterior,Math.PI/2-tunnel.az,0,-side,.64,true);
       assert.ok(Math.abs(tunnelLocal(blocked)[1])>portal.wall+portal.cap+body.street-.001);
       for(let k=0;k<24;k++){
         const cam=followCamera(blocked,k*Math.PI/12,0);
         assert.ok(canWalk(cam.pt,true)&&cam.y>groundLevel(blocked)+1)
       }
     }
     const end=tunnelWorld(along(0),side*portal.wall);
     if(canWalk(end)){
       const p=advance(end,Math.PI/2-tunnel.az,dir,0,.76,true);
       assert.ok(dir*(tunnelLocal(p)[0]-along(0))<portal.setback-body.street)
     }
   }
 }
})
