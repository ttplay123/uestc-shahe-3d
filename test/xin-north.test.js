import test from 'node:test';
import assert from 'node:assert/strict';
import {PerspectiveCamera} from 'three';
import {xin,data,d2,places} from '../src/places.js';
import {approachingDoor,closedDoors} from '../src/closed-doors.js';
import {routeFrom,canWalk} from '../src/routes.js';
import {advance,groundLevel,footLevel,followCamera,runningSpeed,walkingSpeed} from '../src/walking.js';
import {canRide,cycleAt} from '../src/cycling.js';
import {parking} from '../src/bike-parking.js';
import {northCycles,flights,terrace,deckRails,trail,shed,tankFrame} from '../src/xin-north-plan.js';
import {lookoutRoads,streetSection,streetRibbon} from '../src/xin-layout.js';
import {boundaryNotice} from '../src/xin-boundary.js';
import {plan as P,ends,wcWindow as wc,dormAt,home} from '../src/xin3-plan.js';
import {dormVisibility} from '../src/xin3-view.js';
import {outerWalls} from '../src/xin3-hall.js';
import {stairs} from '../src/xin3-stairs.js';
import {wetArea} from '../src/xin3-wet.js';
import {F} from '../src/xin3-kit.js';

const {row,drive,international,four,palmEnd}=xin.north;
const {nodes}=data.network;
const deck=xin.lookout;
const yaw=(a,b)=>Math.atan2(b[0]-a[0],b[1]-a[1]);
const near=(a,b,t=.0001)=>assert.ok(Math.abs(a-b)<t,a+' vs '+b);

function bothWays(points,camera=false){
 for(const run of [true,false])for(const way of [points,[...points].reverse()]){
   let p=way[0];
   assert.ok(canWalk(p));
   for(const q of way.slice(1)){
     const theta=yaw(p,q);
     if(camera){
       const lens=followCamera(p,theta,-.12);
       assert.ok(lens.dist>1&&canWalk(lens.pt,true)&&lens.y>groundLevel(lens.pt)+1)
     }
     p=advance(p,theta,1,0,d2(p,q)/(run?runningSpeed:walkingSpeed),run);
     assert.ok(d2(p,q)<.012,'stuck near '+row.local(p)+' on the way to '+row.local(q))
   }
 }
}

test('The international dorm opens across the grey court, not towards Xin 3. Both lobbies are reachable',()=>{
 for(const [id,face,sign] of [['B03',international,-1],['B02',four,1]]){
   const [x,z]=row.local(face.center),[u,v]=row.local(places[id].entry);
   assert.ok((u-x)*sign>2.4&&Math.abs(v-z)<.08);
   const doors=closedDoors.filter(d=>d.id===id);
   assert.equal(doors.length,1);
   const p=advance(face.at(0,4),-face.az,1,0,1.3,true);
   assert.equal(approachingDoor(p,-face.az,groundLevel(p)),doors[0]);
   assert.ok(!approachingDoor(p,Math.PI-face.az,groundLevel(p)));
   assert.ok(!canWalk(face.center))
 }
 assert.ok(!approachingDoor(palmEnd.at(0,1.58),-palmEnd.az));
 for(const [a,b] of [['B06','B03'],['B03','B02'],['B02','B04']])bothWays(routeFrom(a,b).points)
});

test('The drive goes around the palm island to a solid end wall. The tank and shed are not portals',()=>{
 const path=drive.map(i=>nodes[i]);
 bothWays(path);
 assert.ok(!canWalk(tankFrame.center)&&!canWalk(row.at(shed.x,shed.z)));
 const heading=-row.az-Math.PI/2;
 const p=advance(path.at(-1),heading,1,0,2,true);
 const gap=row.local(p)[0]-row.local(xin.north.blindStart)[0];
 assert.ok(gap>.32&&gap<.77);
 assert.equal(boundaryNotice(p,heading)?.name,'欣苑边界');
 assert.ok(!boundaryNotice(p,heading+Math.PI))
});

test('Walk between the trees past the laundry. The narrowing path and camera can return from the thicket',()=>{
 const path=trail.slice(0,-1).map(([z,x])=>row.at(x,z));
 bothWays([nodes[drive[8]],...path],true);
 const [end,x]=trail.at(-1),forward=Math.PI-row.az;
 for(const offset of [-.21,0,.21]){
   const p=advance(path.at(-1),forward+offset,1,0,2,true);
   const [,z]=row.local(p);
   assert.ok(z<end&&z>end-1.2);
   assert.match(boundaryNotice(p,forward)?.message,/原路返回/);
   assert.ok(!boundaryNotice(p,forward+Math.PI));
   assert.ok(canWalk(p))
 }
 for(let u=x-3;u<x+3;u+=.09)assert.ok(!canWalk(row.at(u,end+.53)))
});

test('Two flights have a level landing and matching treads. Only the stair reaches the roof deck',()=>{
 const {h,steps,tread,landing,top,front}=terrace;
 near(flights[0].end-flights[1].start,landing);
 for(const {start,base} of flights)for(let i=0;i<steps;i++){
   const p=deck.at(0,start-(i+.5)*tread);
   near(groundLevel(p),base+h*(i+.5)/(2*steps));
   near(footLevel(p),base+h*(i+1)/(2*steps))
 }
 for(let v=flights[1].start+.02;v<flights[0].end;v+=.08)near(groundLevel(deck.at(0,v)),h/2);
 for(const x of [-1.05,0,1.05]){
   bothWays([14,flights[0].start,flights[0].end,flights[1].start,top,front-3,-17].map(z=>deck.at(x,z)),true)
 }
 for(const [x,z,u,v] of deckRails)for(let i=0;i<=50;i++){
   const p=deck.at(x+(u-x)*i/50,z+(v-z)*i/50);
   assert.ok(!canWalk(p)&&!canWalk(p,true))
 }
 const edge=deck.at(0,terrace.edge+.69);
 assert.match(boundaryNotice(edge,-deck.az)?.message,/台阶返回/);
 assert.ok(!boundaryNotice(edge,Math.PI-deck.az));
 for(const x of [-6.18,-5.53,-4.63,-3.46]){
   const p=advance(deck.at(x,2),-deck.az,1,0,2,true);
   const [,z]=deck.local(p);
   assert.ok(z>front&&z<front+1&&canWalk(p));
   assert.equal(groundLevel(p),0);
   assert.match(boundaryNotice(p,-deck.az)?.message,/卷帘/);
   assert.ok(!boundaryNotice(p,Math.PI-deck.az))
 }
});

test('Both road bends below the lookout join edge to edge, including the outside pavement',()=>{
 let bends=0;
 for(const a of lookoutRoads)for(const [left,right] of [[a.radius,-a.radius],[a.radius+2.31,a.radius+.18]]){
   const points=streetRibbon(a,left,right);
   assert.equal(points.length,4);
   assert.ok(points.every(p=>p.length===2&&p.every(Number.isFinite)));
   // The shared cut is oblique. The width is normal to each road.
   for(const [i,p] of points.entries())near(a.face.local(p)[1],i<2?left:right)
 }
 for(const a of lookoutRoads)for(const b of lookoutRoads){
   if(d2(a.face.at(a.to,0),b.face.at(b.from,0))>.001)continue;
   for(const offset of [-a.radius,a.radius,a.radius+2.31]){
     const p=streetSection(a,a.to,offset),q=streetSection(b,b.from,offset);
     near(d2(p,q),0);
     near(a.face.local(p)[1],offset);near(b.face.local(q)[1],offset)
   }
   bends++
 }
 assert.equal(bends,2)
});

test('The bikes in the court and by the tank can be reached, borrowed and returned',()=>{
 assert.ok(northCycles.length>=7);
 for(const bike of northCycles){
   const [x,z]=row.local(bike.p);
   const p=z>40?row.at(x,z-1.7):row.at(x+1.7,z+.32);
   assert.ok(canWalk(p)&&!canWalk(bike.p));
   assert.equal(cycleAt(p,yaw(p,bike.p)),bike);
   try{
     parking.borrow(bike);
     assert.ok(canWalk(bike.p)&&canRide(bike.p,Math.PI/2-bike.az))
   }finally{parking.reset()}
   assert.ok(!canWalk(bike.p))
 }
});

test('The end-wall sash has an open half and a privacy leaf. Both sides keep the campus visible on every floor',()=>{
 const closed=dormVisibility();
 const cam=new PerspectiveCamera(67,.51,.04,1500);
 for(let n=1;n<=P.floors;n++){
   const boxes=[],d={box:(...args)=>boxes.push(args),rod(){},shade(){},panel(){},hoop(){},movable:build=>build()};
   outerWalls(d,n,{box(){}});
   for(const e of ends){
     wetArea(d,n,e);
     const gap=wc.center+e.s*wc.width*.25,leaf=2*wc.center-gap;
     // Trace a horizontal eye-level ray through the cut, including the tiled lining.
     const covered=v=>boxes.filter(([x,z,y,w,h,t])=>Math.abs(x-e.outer)<w/2+.18&&
       Math.abs(z-v)<t/2&&Math.abs(y-1.56)<h/2);
     assert.equal(covered(gap).length,0);
     assert.ok(covered(leaf).some(b=>b[7]===F.privacy));
     const p=dormAt(e.X(1.23),gap,n);
     assert.ok(canWalk(p)&&!canWalk(dormAt(e.outer,gap,n)));
     cam.position.set(p[0],groundLevel(p)+1.56,-p[1]);
     cam.rotation.set(0,home.az+Math.PI/2*e.s,0,'YXZ');
     assert.equal(closed(cam),false)
   }
 }
});

test('Each turning landing has a horizontal ceiling light fixed to the next slab or top ceiling',()=>{
 for(const e of ends)for(let n=1;n<=P.floors;n++){
   const lamps=[];
   stairs({box(){},panel(){},hoop(){},shade(){},rod(a,b,w,c,type){if(type===F.lamp)lamps.push([a,b])}},n,e);
   if(n===P.floors){assert.equal(lamps.length,0);continue}
   const soffit=P.rise+(n===P.floors-1?P.ceiling:P.rise/2-.158);
   assert.ok(lamps.length);
   for(const [a,b] of lamps){
     near(a[0],e.stairs);near(a[0],b[0]);near(a[1],b[1]);
     assert.ok(a[1]>P.back+.45&&a[1]<P.landing-.45&&a[2]<soffit&&b[2]>soffit-.11)
   }
 }
});
