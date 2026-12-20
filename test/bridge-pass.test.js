import {body} from '../src/posture.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {d2,lerpXY} from '../src/places.js';
import {canWalk,contains} from '../src/routes.js';
import {advance,groundLevel,footLevel,followCamera,cameraCeiling,walkingSpeed,runningSpeed} from '../src/walking.js';
import {bridge,deck,surface,travelSurface,pavementLayer,stairGuards,pierStations,local} from '../src/crossings.js';
import {west,westNotice,pavementRails,frontageEnd,gateBikes,bridgeTreePit,streetLine,monument,gymFace,
  stoneFace,stoneProfile,glassLine,planterEdge} from '../src/west-layout.js';
import {westSurfaces} from '../src/west-surface-plan.js';
import {schoolName} from '../src/west-gym.js';
import {inscriptionGeometry} from '../src/west-monument.js';

const pavement=(x,z)=>travelSurface(west.at(x,z),0);
const yaw=(a,b)=>Math.atan2(b[0]-a[0],b[1]-a[1]);
const roads=[
 [[80,.53],[32,4.45],[27,3.3],[0,3.55],[0,-7]],
 [[80,-5.63],[32,-1.62],[29,1.8],[23,3],[0,3.55],[0,-7]],
 [[43,-2.6],[43,3.45]]
];

test('Both paths from Admissions and the high opening across the stairs stay at street level in either direction',()=>{
 for(const path of roads)for(const route of [path,[...path].reverse()])for(const speed of [walkingSpeed,runningSpeed]){
   let p=pavement(...route[0]);
   for(const coord of route.slice(1)){
     const target=pavement(...coord),len=d2(p,target),n=Math.ceil(len/.19),heading=yaw(p,target);
     for(let j=0;j<n;j++){
       p=advance(p,heading,1,0,len/n/speed,speed===runningSpeed);
       assert.ok(canWalk(p)&&canWalk(p,true));
       assert.equal(groundLevel(p),0);assert.equal(footLevel(p),0)
     }
     assert.ok(d2(p,target)<.001,'blocked near '+west.local(p))
   }
 }
 const p=pavement(80,.53),heading=yaw(p,pavement(32,4.45));
 for(const error of [-.05,-.025,0,.025,.05]){
   const end=advance(p,heading+error,1,0,84/runningSpeed,true);
   assert.ok(west.local(end)[0]<0&&canWalk(end)&&groundLevel(end)===0)
 }
});

test('Bridge, ground and underpass retain independent heights, obstructions and camera clearance',()=>{
 const road=pavement(65,1.27),tunnel=road.slice(0,2);
 assert.equal(road[2],pavementLayer);assert.equal(groundLevel(road),0);
 assert.ok(canWalk(tunnel)&&groundLevel(tunnel)<-4);
 const high=pavement(43,0),above=surface(high.slice(0,2));
 assert.ok(groundLevel(above)>4&&canWalk(above));
 assert.ok(canWalk(high)&&groundLevel(high)===0&&cameraCeiling(high)>3);
 const low=pavement(65,-1.57),under=low.slice(0,2),stairs=surface(under);
 assert.ok(canWalk(under)&&groundLevel(under)<-4);
 assert.ok(stairs[2]===1&&canWalk(stairs)&&groundLevel(stairs)>1.9);
 assert.ok(!canWalk(low)&&!canWalk(low,true));
 assert.ok(!canWalk([...west.at(0,3),pavementLayer]),'a stale ground tag cannot create a floor elsewhere');
 const floor=p=>[...p,pavementLayer];
 assert.ok(!canWalk(floor(deck.from))&&canWalk(surface(deck.from)));
 for(const {leg,path} of stairGuards){
   if(leg.n===3)for(const t of pierStations(leg))assert.ok(!canWalk(floor(leg.at(t,0))));
   for(let i=1;i<path.length;i++)for(let j=0;j<=10;j++){
     const p=leg.at(...lerpXY(path[i-1],path[i],j/10));
     assert.ok(!canWalk(floor(p))&&!canWalk(floor(p),true));
     if(Math.abs(local(leg,p)[1])<1.25)assert.ok(canWalk(surface(p)))
   }
   for(let u=leg.end-1;u<=leg.end+1;u+=.08){
     const p=surface(leg.at(u,0));
     for(const dir of [0,Math.PI]){
       const cam=followCamera(p,Math.PI/2-leg.az+dir,-.08);
       assert.ok(canWalk(cam.pt,true)&&cam.y>groundLevel(cam.pt)+.42&&cam.y>=1.1);
       assert.ok(cam.y<=cameraCeiling(cam.pt)+.001)
     }
   }
 }
 for(const p of [high,road,pavement(59,-1.14),pavement(49.62,1.2)])for(let k=0;k<32;k++){
   const c=followCamera(p,k*Math.PI/16,-.17);
   assert.ok(canWalk(c.pt,true)&&groundLevel(c.pt)>=0&&c.y>1.2);
   assert.ok(c.y<=cameraCeiling(c.pt)+.001)
 }
});

test('The kerb, frontage ends, bikes and tree pit are solid and leave room to turn back',()=>{
 for(const {face} of pavementRails){
   for(let x=-face.len/2;x<=face.len/2;x+=.17){
     const p=[...face.at(x,0),pavementLayer];
     assert.ok(!canWalk(p)&&!canWalk(p,true))
   }
 }
 for(const {p} of gateBikes)assert.ok(!canWalk(p));
 for(const p of bridgeTreePit)assert.ok(!canWalk(p));
 assert.ok(!westNotice(west.at(41,-51),-west.az),'do not prompt on the campus side of the worksite');
 for(const [a,b,name] of [[[85,-1],[94,-1],'漫游边界'],[[56,-12],[56,-18],'漫游边界'],
   [[53,.98],[53,7.8],'一环路'],[[27,0],[21,0],'西门门楼']]){
   const p=pavement(...a),heading=yaw(p,west.at(...b));
   const stop=advance(p,heading,1,0,2,true),[x,z]=west.local(stop);
   assert.ok(canWalk(stop)&&x<frontageEnd-body.street&&z<streetLine(x)-body.street);
   assert.equal(westNotice(stop,heading)?.name,name);
   assert.ok(!westNotice(stop,heading+Math.PI));
   const back=advance(stop,heading+Math.PI,1,0,1.9/runningSpeed,true);
   assert.ok(canWalk(back)&&d2(stop,back)>1.86)
 }
 for(const {leg} of stairGuards)for(const sign of [-1,1]){
   const p=pavement(...west.local(leg.at(leg.end-1.3,sign*(bridge.width/2+.421))));
   for(const speed of [.008,.12,1]){
     const end=advance(p,Math.PI/2-leg.az,speed,-sign*.34*speed,1/90,false);
     assert.ok(canWalk(end)&&d2(p,end)<=Math.hypot(speed,.34*speed)*walkingSpeed/90+1e-6)
   }
 }
});

test('Walkable ground below the school flights has exactly one continuous surface',()=>{
 const parts=Object.values(westSurfaces).flat();
 for(let x=30.67;x<frontageEnd;x+=.53)for(let z=-14.93;z<streetLine(x);z+=.39){
   const p=pavement(x,z);
   if(p[2]!==pavementLayer||!canWalk(p))continue;
   const count=parts.filter(([ring,...holes])=>contains(p,ring)&&holes.every(h=>!contains(p,h))).length;
   assert.equal(count,1,'paving at '+[x,z])
 }
});

test('West stonework turns across the gym frontage and all six recessed characters follow its sloping plane',()=>{
 const {base,top,back,recess}=stoneProfile;
 const turn=(monument.az-gymFace.az)*180/Math.PI;
 assert.ok(turn>18&&turn<27);
 assert.ok(stoneFace(base)-stoneFace(top)>.56&&stoneFace(top)>back);
 for(const point of [...planterEdge,...glassLine,monument.center])assert.ok(!canWalk(point));
 const {granite,pigment}=inscriptionGeometry(schoolName());
 const letters=new Set();
 let area=0,triangles=0;
 for(const g of [granite,pigment.toNonIndexed()]){
   const {position:p,uv}=g.attributes;
   for(let i=0;i<p.count;i++){
     const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
     assert.ok([x,y,z,uv.getX(i),uv.getY(i)].every(Number.isFinite));
     if(g!==granite){
       letters.add(Math.round(x/(monument.len*.097)+2.5));
       assert.ok(Math.abs(stoneFace(y)-recess-z)<1e-6)
     }else assert.ok(Math.abs(stoneFace(y)-z)<1e-6||Math.abs(z-back)<1e-6);
     if(i%3===0){
       const projected=((p.getX(i+1)-x)*(p.getY(i+2)-y)-(p.getY(i+1)-y)*(p.getX(i+2)-x))*.5;
       area+=Math.max(0,projected);triangles++
     }
   }
 }
 assert.equal(letters.size,6);assert.ok(triangles>1000&&triangles<4000);
 assert.ok(Math.abs(area-monument.len*(top-base))<1e-5,'the pigment must exactly fill the cutouts')
});
