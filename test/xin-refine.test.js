import test from 'node:test';
import assert from 'node:assert/strict';
import {Vector3,Sphere,Scene,Mesh,BoxGeometry,MeshBasicMaterial} from 'three';
import {wallVolume,xinyuanOcclusion} from '../src/xin-occlusion.js';
import {xin,places,d2,lerpXY} from '../src/places.js';
import {canWalk,onCampus,routeFrom} from '../src/routes.js';
import {gui,guiZone,spur} from '../src/gui.js';
import {apron} from '../src/gui-terrace.js';
import {lockers,gardenEdge,parkedCars,bikeScreen,marketBeds,awningBeds,xinBlocked} from '../src/xin-layout.js';
import {boundarySpans,boundaryNotice} from '../src/xin-boundary.js';
import {advance,groundLevel,footLevel,runningSpeed,walkingSpeed} from '../src/walking.js';

const {gate,guiFront:{wing,hall},store}=xin;
const toward=(a,b)=>Math.atan2(b[0]-a[0],b[1]-a[1]);
function through(a,b,run){
 const p=advance(a,toward(a,b),1,0,d2(a,b)/(run?runningSpeed:walkingSpeed),run);
 assert.ok(d2(p,b)<.01,'stopped at '+p+' before '+b)
}

test('Bicycles and the two lobby signs stay outside the return paths, stair centre and turning space',()=>{
 const {home}=xin;
 for(const [x,z] of [[-1.83,1.21],[1.64,.98],[16.78,4.16],[.11,12.073],[26.4,4.16],[-18.89,35.262]]){
   for(const lens of [false,true])assert.ok(!canWalk(home.at(x,z),lens))
 }
 for(const z of [6.36,7.84,9.56,37.83,39.75]){
   const a=home.at(28.46,z),b=home.at(-25.64,z);
   through(a,b,true);through(b,a,false)
 }
 for(const f of [home,xin.one,xin.two]){
   const a=f.at(0,5.28),b=f.at(0,1.06);
   through(a,b,false);through(b,a,true)
 }
});

test('Only distant objects hidden completely behind a dorm screen can be skipped',()=>{
 const pos=(x,z,h=2)=>{
   const [a,b]=store.at(x,z);return new Vector3(a,h,-b)
 };
 const screen=[store,-11.95,3.7,16],eye=pos(0,6),hidden=wallVolume(screen,eye);
 assert.equal(wallVolume(screen,pos(0,-1)),undefined);
 for(const [x,z,h] of [[0,-45,2],[-30,-45,7],[-56,-30,11]])assert.ok(hidden(new Sphere(pos(x,z,h),.33)));
 for(const [x,z,h,r] of [[0,-12,2,1],[0,1,2,.4],[26,-32,2,.1],[-82,-30,2,.1],
    [0,-30,98,2],[0,-25,.12,2],[0,-30,-25,.1],[22,-30,2,1.7]])assert.ok(!hidden(new Sphere(pos(x,z,h),r)));
 const scene=new Scene();
 const box=(v,visible=true)=>{
   const o=new Mesh(new BoxGeometry(),new MeshBasicMaterial());
   o.visible=visible;o.position.copy(pos(0,v));o.geometry.computeBoundingSphere();scene.add(o);return o
 };
 const far=box(-39),off=box(-43,false),near=box(-4);
 scene.updateMatrixWorld();
 const view=xinyuanOcclusion(scene);
 view.conceal(eye);
 assert.ok(!far.visible&&!off.visible&&near.visible);
 view.restore();
 assert.ok(far.visible&&!off.visible&&near.visible);
 view.conceal(pos(0,6,50));
 assert.ok(far.visible&&!off.visible&&near.visible)
});

test('The open end of the tables joins the trellis at one level across the usable width',()=>{
 for(let z=.8;z<=2.81;z+=.2){
   const a=wing.at(apron.start+1,z),b=wing.at(apron.start-2,z);
   through(a,b,true);through(b,a,false);
   for(let t=0;t<1;t+=.04){
     const pt=lerpXY(a,b,t);
     assert.ok(canWalk(pt,true)&&canWalk(pt));
     assert.ok(Math.abs(groundLevel(pt)-apron.height)<.002);
     assert.equal(groundLevel(pt),footLevel(pt))
   }
 }
});

test('Landscaping and the pump surround bound a short accessible scooter spur, not a passage to the street',()=>{
 for(const [frame,beds] of [[hall,marketBeds],[store,awningBeds]])for(const bed of beds){
   const mean=bed.reduce((p,a)=>p.map((x,i)=>x+a[i]/bed.length),[0,0]);
   for(const pt of [mean,...bed]){
     assert.ok(xinBlocked(frame.at(...pt),.16));
     assert.ok(!canWalk(frame.at(...pt)))
   }
 }
 for(let i=1;i<bikeScreen.length;i++){
   const a=hall.at(...bikeScreen[i-1]),b=hall.at(...bikeScreen[i]);
   for(let f=0;f<=1;f+=.02)assert.ok(!canWalk(lerpXY(a,b,f),true))
 }
 for(const u of [-7.18,-6.8,-6.56]){
   const a=hall.at(u,-22),b=hall.at(u,-28.5);
   through(a,b,true);through(b,a,false);
   assert.match(guiZone(b),/电动车棚/);
   assert.ok(groundLevel(b)<.13&&groundLevel(a)===gui.level);
   const stop=advance(a,-hall.az,1,0,2,true);
   assert.ok(Math.abs(hall.local(stop)[1]-spur.far)<.22)
 }
});

test('Empty spaces extend past the former boundary, actual vehicles and the wall behind them stay solid',()=>{
 for(const {u,v} of parkedCars){
   for(const eye of [true,false])assert.ok(!canWalk(gardenEdge.at(u,v),eye));
   assert.ok(onCampus(gardenEdge.at(u,v)))
 }
 for(const x of [28.8,53.3]){
   const a=gardenEdge.at(x,3.15),b=gardenEdge.at(x,-2.41);
   assert.ok(onCampus(b)&&canWalk(b));
   through(a,b,false);through(b,a,true);
   assert.ok(!canWalk(gardenEdge.at(x,-5.03),true));
   assert.ok(!boundaryNotice(a,-gardenEdge.az));
   assert.equal(boundaryNotice(gardenEdge.at(x,-3.04),-gardenEdge.az)?.name,'欣苑边界')
 }
});

test('Pass the yellow corner bank before the long white bank when walking into Xinyuan',()=>{
 const faces=lockers.map(([face,w,brand])=>({v:gate.local(face.center)[1],face,brand})).sort((a,b)=>a.v-b.v);
 assert.deepEqual(faces.map(r=>r.brand),['meituan','meituan','taobao']);
 for(const {face} of faces){
   assert.ok(!canWalk(face.center)&&!canWalk(face.center,true));
   assert.ok(canWalk(face.at(0,1.16)))
 }
 const points=[[-4.34,-4.81],[-4.34,3.38],[-2.61,4.66],[-2.61,14.59]].map(p=>gate.at(...p));
 for(let i=1;i<points.length;i++)through(points[i-1],points[i],true)
});

test('Every reachable section of the perimeter has a physical stop and an approach-only notice',()=>{
 let checked=0;
 for(const {kind,f,az,half} of boundarySpans){
   if(half<1)continue;
   assert.ok(!canWalk(f.center,true),kind);
   for(const sign of [1,-1]){
     const p=f.at(0,1.91*sign);
     if(!canWalk(p))continue;
     const yaw=-az+(sign<0?Math.PI:0);
     assert.equal(boundaryNotice(p,yaw)?.name,'欣苑边界');
     for(const turn of [null,yaw+Math.PI])assert.ok(!boundaryNotice(p,turn));
     // At a short corner, moving along one fence can lead straight to the next.
     if(half>2.62)assert.ok(!boundaryNotice(p,yaw+Math.PI/2));
     const stop=advance(p,yaw,1,0,1.4,true);
     assert.ok(canWalk(stop)&&sign*f.local(stop)[1]>.42);
     checked++
   }
 }
 assert.ok(checked>12);
 assert.ok(boundaryNotice(gate.at(38.7,-7.1),Math.PI/2-gate.az).message.includes('大门'));
 for(const id of ['L02','G04','B09','B05','B06','L06','T01','B18','L20']){
   assert.ok(!boundaryNotice(places[id].entry,-gate.az),id)
 }
});

test('The new beds and railings leave the three return routes, shop approach and active gates clear',()=>{
 for(const [a,b,via] of [['L21','L02'],['G04','L06'],['T01','B06'],['L02','L20'],['L02','B06'],
       ['G03','L02','gate'],['G03','L02','gui'],['A58','L02','tunnel']]){
   for(const [i,j] of [[a,b],[b,a]]){
     const trip=routeFrom(i,j,false,via);
     for(const {from,to,yaw,len} of trip.segments){
       for(let n=0;n<len;n+=.4){
         const p=lerpXY(from,to,n/len);
         assert.ok(!boundaryNotice(p,yaw),'unexpected warning on '+i+' to '+j+' at '+p)
       }
     }
   }
 }
});
