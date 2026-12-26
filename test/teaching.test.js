import test from 'node:test';
import assert from 'node:assert/strict';
import clip from 'polygon-clipping';
import {PerspectiveCamera} from 'three';
import {teachingVisibility} from '../src/teaching-view.js';
import {main,angle,places,d2,topOf} from '../src/places.js';
import {canWalk,cycleSpace} from '../src/routes.js';
import {advance,groundLevel,footLevel,structuralLevel,cameraCeiling} from '../src/walking.js';
import {walkLens} from '../src/walk-lens.js';
import {teachingAt,teachingLevels,secondLayer,teachingSurface} from '../src/teaching-plan.js';
import {faculty,wingInfo,spine} from '../src/faculty-plan.js';
import {firstHall,firstUpper} from '../src/first-plan.js';
import {second,bHall,bPoint} from '../src/second-plan.js';
import {shift,within} from '../src/teaching-grid.js';
import {standing} from '../src/entrances.js';
import {teachingDiagram} from '../src/teaching-map.js';
import {closedDoors} from '../src/closed-doors.js';
import {seats,seatAt} from '../src/campus-seats.js';
import {chairFrame} from '../src/seat-space.js';
import {sitDown,updateSeat} from '../src/seat-view.js';

const routes={
 "01": [[2.125,11.84],[2.125,-3],[0,-5],[0,-12.32]],
 "M1":[[-114,-9.22],[114,-9.22]],
 "M3":[[-99.23,7.9],[-99.23,-78.55]],
 "M7":[[99.23,8],[99.23,-78.6]],
 "A1":[[146.1,34.23],[146.1,52.04],[159.8,52.04],[162.665,48.16],[162.665,37.319],[169.505,37.319],[169.505,49.3],[198.2,49.3],[199.61,46.291],[205.58,46.291],[205.58,48.499],[198.011,48.499],[198.011,28.8]],
 "Apron":[[132,52.04],[161,52.04],[165.34,47.33],[198.011,47.33],[198.011,33.513],[209,33.513]],
 "A3":[[198.011,30.13],[198.011,48.499],[205.58,48.499],[205.58,46.291],[199.61,46.291],[199.61,42.541],[204.89,42.541]],
 "B1":[bHall(0,-6),bHall(0,11.085),bHall(8.34,11.085),...[ [31.31,48.17],[42.45,48.17],[47.965,44.61],[47.965,15.96],[15.5,15.96],[15.5,32.1] ].map(p=>bPoint(...p)),bHall(-8,11.085),bHall(0,11.085),bHall(0,0)],
 "Bwest":[[-4,21.09],[15.5,21.09],[15.5,28.95],[.78,28.95]].map(p=>bPoint(...p)),
 "Bsouth":[[42.45,68.8],[42.45,48.17],[62.61,48.17]].map(p=>bPoint(...p)),
 "Byard":[bHall(0,15),bHall(0,30),bPoint(33.5,26),bPoint(29,24.77),bPoint(24.535,23.92),bPoint(22.12,21.511),bPoint(15.5,21.511)],
 "Bpatio":[[42.45,48],[42.511,45.85],[41.03,45],[41.03,42.91],[40.907,39]].map(p=>bPoint(...p))
}
for(const {x,s,backX,rear,edge,back} of wingInfo){
 routes[s+'-short']=[[s*(edge+4),rear],[s*99.23,rear],[s*99.23,-9.22],[s*45,-9.22]];
 for(const d of [1,-1]){
  const a=x+3.654*d,b=back+1.33;
  routes[s+'-'+d]=[[x,7],[x,-9.22],[a,-9.22],[a,b],[backX-1.397,b],[backX-1.397,back-12.41]]
 }
}

function walk(path,layer=0,record=false){
 let p=main(...path[0]);if(layer)p.push(layer);
 assert.ok(canWalk(p));
 let high=0,shaft=false;
 for(const dest of path.slice(1)){
   const q=main(...dest),yaw=Math.atan2(q[0]-p[0],q[1]-p[1]);
   let left=d2(p,q),lens;
   const limit=left*25+30;
   for(let j=0;j<limit&&left>.005;j++){
     const f=teachingAt(p)?.f;
     const speed=f?.shaft?.73:f?.step?.n?.87:1;
     const step=advance(p,yaw,1,0,Math.min(1/16,left/(1.65*speed)),false);
     assert.ok(canWalk(step)&&canWalk(step,true));
     assert.ok(Math.abs(groundLevel(step)-groundLevel(p))<.131);
     assert.ok(Math.abs(footLevel(step)-groundLevel(step))<.198);
     assert.ok(cameraCeiling(step)>groundLevel(step)+1.84);
     if(f?.shaft)shaft=true;
     if(record&&j%3===0){
       lens=walkLens(step,yaw,0,true,{eye:1.55},lens,3/16);
       assert.ok(canWalk(lens.point,true)&&lens.eye<=cameraCeiling(lens.point)+.001);
       assert.ok(Math.abs(lens.tilt)<.84);
       assert.ok(lens.eye>=groundLevel(lens.point)+.89)
     }
     high=Math.max(high,structuralLevel(step));
     if(d2(step,p)<.00002)break;
     p=step;left=d2(p,q)
   }
   assert.ok(left<.052,'stopped '+left+' m before '+dest)
 }
 return {p,shaft,high}
}
test('Nine entrance groups including two continuously open garden bays, three Teaching 2 routes, two Teaching 1 doors',()=>{
 for(const [l,n] of [[faculty,9],[second,3],[firstHall,2]]){
   const outside=l.doors.filter(d=>!d.internal);
   assert.equal(outside.length-(l===faculty?1:0),n);
   assert.equal(closedDoors.filter(o=>o.id===l.id).length,0);
   const {pos,target}=standing[l.id];
   const yaw=Math.atan2(target[0]-pos[0],target[1]-pos[1]);
   let p=pos;
   for(let i=0;i<400;i++){
     p=advance(p,yaw,1,0,1/23,false);
     if(teachingAt(p)?.lev===l&&!teachingAt(p).f.outside)break
   }
   assert.ok(teachingAt(p)?.lev===l&&!teachingAt(p).f.outside);
   for(const {x,z,a,group} of outside){
     for(const u of [-.297,0,.297])for(let j=-169;j<=180;j+=4){
       const p=main(...shift(x,z,a,u,j*.01));
       assert.ok(canWalk(p),'door '+x+' '+z+' at '+u+' '+j);
       if(j<0)assert.equal(cycleSpace(p),false);
       if(group==='garden')assert.ok(canWalk(main(x,z-8)))
     }
   }
 }
 assert.equal(faculty.doors.filter(o=>o.group==='garden').length,2);
 for(const o of faculty.objects.filter(o=>o.kind==='shutRear'))assert.equal(canWalk(main(o.x,o.z)),false);
 assert.equal(canWalk(main(0,1.58)),false);
 assert.equal(canWalk(main(0,-18.67)),false);
 assert.equal(places.A54.b.levels,2);
 assert.equal(topOf(places.A54.b),10.71)
});

for(const [name,path] of Object.entries(routes))test('Bidirectional recorded floor connection '+name,()=>{
 const a=walk(path,0,name==='A1'||name==='B1'||name==='M1');
 const b=walk(path.slice().reverse(),name==='A3'?secondLayer:0);
 assert.ok(!b.p[2]);
 if(['A1','A3'].includes(name)){
   assert.ok(a.shaft&&b.shaft);
   assert.equal(a.high,5.72);assert.equal(b.high,5.72);
   if(name==='A3')assert.equal(a.p[2],secondLayer)
 }
});
test('The three blue-glass lanes are clear all the way through the six folded leaves',()=>{
 const door=second.doors.find(o=>o.type==='blue'&&!o.internal);
 assert.equal(door.bays,3);assert.equal(door.hinges.length,6);
 for(const side of [-1,0,1]){
   const u=side*door.w/3;
   for(const offset of [-.48,0,.48]){
     const path=[-4,8].map(d=>bHall(u+offset,d));
     walk(path,0,true);walk(path.reverse(),0,true)
   }
 }
});

test('Each short-side approach stays paved out to the carriageway, across district seams',async()=>{
 const {south,north}= (await import('../src/campus-paving.js')).campusPaving;
 const paving=[...south.slabs,...south.asphalt,...north.asphalt];
 const covered=p=>paving.some(([r,...holes])=>within(...p,r)&&!holes.some(hole=>within(...p,hole)));
 for(const {s,edge,rear} of wingInfo)for(const z of [spine,rear]){
   for(const offset of [-1.67,-.48,0,.48,1.67])for(let i=0;i<=420;i++){
     const p=main(s*(edge+(129-edge)*i/420),z+offset);
     assert.ok(covered(p),'bare seam at '+p);
     if(Math.abs(offset)<1)assert.ok(canWalk(p),'blocked approach at '+p)
   }
 }
});

test('The two stair wells cannot open onto the wrong storey, and WC / classrooms stop at the wall',()=>{
 for(const [x,z,h] of [[169.505,41.93,1.16],[162.665,41.94,5.72],[201.05,46.3,1.16],[201.015,48.49,5.72]]){
   const at=teachingSurface(main(x,z),h)??main(x,z);
   assert.ok(!canWalk(at)||Math.abs(structuralLevel(at)-h)>3.2)
 }
 assert.equal(canWalk([...main(203,31.4),secondLayer]),false);
 assert.equal(firstUpper.objects.filter(o=>o.kind==='wc').length,1);
 assert.equal(canWalk([...main(205.766,42.541),secondLayer]),false);
 for(const {x,z} of second.objects.filter(o=>o.kind==='classroom'))assert.equal(canWalk(main(x,z)),false);
 for(const [x,z,n] of [[0,-9.22,0],[182,49,32],[167,-7,0],[198,41.9,0]]){
   const p=main(x,z);
   const info=teachingDiagram(n?[...p,n]:p,-angle);
   assert.ok(info?.title&&!info.plan.match(/undefined|NaN/))
 }
});
test('Turning toward an exterior door, the long axis or the open court keeps the campus in view',()=>{
 const camera=new PerspectiveCamera(68,1.71,.085,3600),indoors=teachingVisibility();
 function hidesOutside(x,z,degrees,layer=0){
   const p=main(x,z);if(layer)p.push(layer);
   camera.position.set(p[0],groundLevel(p)+1.533,-p[1]);
   camera.rotation.set(.035,angle-degrees*Math.PI/180,0,'YXZ');
   return indoors(camera)
 }
 assert.ok(hidesOutside(0,-8.78,0)); // facing the inscription
 assert.ok(!hidesOutside(0,-8.78,180));
 assert.ok(!hidesOutside(0,-8.78,90));
 assert.ok(!hidesOutside(0,-8.78,-90));
 for(const {backX,back} of wingInfo){
   assert.ok(!hidesOutside(backX-1.397,back+1.42,0))
 }
 assert.ok(hidesOutside(198.063,42.535,113,secondLayer));
 assert.ok(!hidesOutside(198.011,37.012,0));
 assert.ok(!hidesOutside(172.541,-11.65,45))
});
test('Shared floor edges have no horizontal overdraw, including all five courtyard stairs',()=>{
 const area=ring=>Math.abs(ring.reduce((a,p,i)=>a+p[0]*ring[(i+1)%ring.length][1]-p[1]*ring[(i+1)%ring.length][0],0))/2;
 for(const l of teachingLevels)for(const [i,f] of l.surfaces.entries())for(const g of l.surfaces.slice(0,i)){
   if(f.l>=g.r-.001||f.r<=g.l+.001||f.b<=g.t+.001||f.t>=g.b-.001)continue;
   const a=clip.intersection([f.ring],[g.ring]).reduce((a,p)=>a+area(p[0]),0);
   assert.ok(a<.00001,l.label+' '+f.name+' overlaps '+g.name)
 }
});
test('Each new public chair has a selectable sit and stand route with clearance',()=>{
 const all=seats.filter(c=>c.area==='teaching');
 assert.ok(all.length>=54);
 for(const seat of all){
   let trial;
   outer:for(const d of [.647,.83,1.02,1.13])for(const t of [0,4,2,6,1,3,5,7,3.5,2.5,5.5]){
     const a=t*Math.PI/4,p=chairFrame(seat).world([Math.sin(a)*d,Math.cos(a)*d]);
     if(!canWalk(p))continue;
     const yaw=Math.atan2(seat.p[0]-p[0],seat.p[1]-p[1]);
     if(seatAt(p,yaw)!==seat)continue;
     trial=sitDown(seat,p,yaw,.09,true);
     if(trial)break outer
   }
   assert.ok(trial,'inaccessible '+seat.kind+' '+seat.p.join('/'));
   for(let i=0;i<340&&trial.time<trial.plan.duration;i++)updateSeat(trial,1/30,true);
   assert.equal(trial.draw,0);
   assert.equal(trial.plan.frames.some(f=>f.draw===1),seat.loose);
   trial.leaving=true;
   for(let i=0;i<340;i++)if(!updateSeat(trial,1/30,true))break;
   assert.ok(canWalk(trial.point))
 }
});
