import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {canWalk} from '../src/routes.js';
import {seats,seatAt} from '../src/campus-seats.js';
import {chairInstance,moveChair} from '../src/chair-rig.js';
import {chairFrame,seatSpace,segment,dist} from '../src/seat-space.js';
import {sitDown,updateSeat,lookAround,seatLens} from '../src/seat-view.js';
import {angle} from '../src/motor.js';

// Measured approach points expressed in each chair's own coordinate frame.
// Includes two nearly touching backs, a curtain, a glazed carrel, the
// terrace rail, a backless stool, a checkout, a bench and a bleacher.
const starts={
  0:[-.019,-.539],115:[-.028,-.574],146:[.528,-.189],152:[-.477,-.281],
  180:[-.031,-.574],217:[.697,.334],276:[.031,-.559],805:[.135,-.502],
  1076:[-.823,.108],1507:[.317,-.413],1568:[.502,.135],1572:[0,.52],
  1573:[0,.71],2021:[0,.383]
};
function start(id){
 const seat=seats[id],p=chairFrame(seat).world(starts[id]);
 const yaw=Math.atan2(seat.p[0]-p[0],seat.p[1]-p[1]);
 assert.ok(canWalk(p),'origin '+id);
 assert.equal(seatAt(p,yaw)?.id,seat.id,'selection '+id);
 const s=sitDown(seat,p,yaw,-.16,true);
 assert.ok(s,'no path '+id);
 return s
}
const close=(a,b,label='mismatch')=>assert.ok(Math.abs(a-b)<.00001,label+' '+a+' vs '+b);

test('Individual chairs clear their backs before the turn, a fixed seat stays put',()=>{
 const free=seats.filter(s=>s.loose);
 assert.equal(new Set(free.map(s=>s.p.join('/'))).size,free.length);
 const desk=start(276),glass=start(180),tight=start(146);
 for(const {seat,plan} of [desk,glass,tight]){
   const room=seatSpace(seat);
   assert.ok(!segment(plan.start,[0,0],p=>room.clear(p,plan.r,[0,0])));
   assert.ok(plan.entry.length>=2&&plan.delta[1]<-.22);
   const phases=plan.frames.map(f=>f.phase).filter((v,i,a)=>v&&a[i-1]!==v&&v!=='turn');
   assert.deepEqual(phases,['approach','grasp','pull','release','align','lower','settle'])
 }
 assert.ok(tight.plan.bend);
 assert.ok(Math.abs(tight.plan.bend.shift[0])>.36&&Math.abs(tight.plan.bend.shift[1])<.1);
 for(const id of [217,805,1573,2021]){
   const {seat,plan}=start(id);
   assert.ok(!seat.loose&&!plan.entry);
   assert.ok(plan.frames.every(f=>!f.draw&&!f.grip&&f.phase!=='settle'))
 }
});

test('Cancelling any leg reverses through the locked seat and restores a legal stand point',()=>{
 for(const id of [146,276,1076,1507,1573,2021]){
   const {frames}=start(id).plan;
   for(let i=1;i<frames.length;i++){
     const s=start(id),t=(frames[i-1].at+frames[i].at)*.5;
     updateSeat(s,t,true);
     const {point,chair,seat}=s;
     lookAround(s,.61,.2,true);
     updateSeat(s,0,true);
     assert.deepEqual(s.point,point);
     assert.deepEqual(s.chair,chair);
     s.leaving=true;
     let prev=point,moved=chair;
     for(let k=0;k<420;k++){
       const active=updateSeat(s,1/60,true);
       assert.equal(s.seat,seat);
       assert.ok(dist(prev,s.point)<.086&&dist(moved,s.chair)<.071,'jump on '+frames[i].phase);
       if(!active)break;
       prev=s.point;moved=s.chair
     }
     close(s.time,0);close(s.t,0);close(s.draw,0);close(s.grasp,0);
     close(dist(s.point,s.origin),0);assert.ok(canWalk(s.point));
     assert.deepEqual(s.chair,seat.p);
     close(angle(s.heading-s.startYaw),0);close(s.pitch,s.startPitch)
   }
 }
});

test('The same input at 30 / 60 / 120 Hz and camera changes produces the same path',()=>{
 for(const id of [115,146,152,217,276,1507,2021]){
   const runs=[start(id),start(id),start(id)];
   for(let k=0;k<150&&runs[0].moving;k++){
     for(const [j,s] of runs.entries()){
       const n=2**j,third=j===0||k%31<13;
       if(j===2&&k%7===4)lookAround(s,.23,-.06,third);
       for(let i=0;i<n;i++)updateSeat(s,1/(n*30),third);
       close(dist(s.point,runs[0].point),0);close(dist(s.chair,runs[0].chair),0);
       close(s.t,runs[0].t);close(s.grasp,runs[0].grasp);
       close(angle(s.yaw-runs[0].yaw),0);
       if(!third){
         const pov=seatLens(s,false,false,null,0);
         assert.ok(pov.dist===0&&dist(pov.point,s.point)<.14);
         close(angle(s.heading-s.yaw-s.look),0)
       }
     }
   }
   for(const s of runs)assert.equal(s.phase,'seated')
 }
});

test('The automatic camera retains a view past the curtain, the partition and the checkout',()=>{
 for(const key of Object.keys(starts)){
   const s=start(+key);
   let prev;
   for(let i=0;i<280&&s.moving;i++){
     updateSeat(s,1/48,true);
     const lens=seatLens(s,true,false,prev,1/48);
     if(s.grasp>.61||s.t>.03)assert.ok(lens.coverage>.9,'occlusion '+key+' '+s.phase+' '+lens.dist);
     if(prev)assert.ok(Math.abs(lens.dist-prev.dist)<.51,'camera jump '+key+' '+s.phase);
     prev=lens
   }
   assert.ok(prev.dist>1.32&&s.phase==='seated')
 }
});

test('Only the selected instance, its shadow and late attachments move in a rotated room',()=>{
 const scene=new T.Scene(),group=new T.Group();
 group.rotation.y=.83;group.position.set(2,3,-4);scene.add(group);
 const mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshBasicMaterial(),4);
 group.add(mesh);
 for(let i=0;i<4;i++)mesh.setMatrixAt(i,new T.Matrix4().makeTranslation(6+i,.25*i,2));
 const get=i=>new T.Vector3().fromArray(mesh.instanceMatrix.array,i*16+12);
 const initial=mesh.instanceMatrix.array.slice(),at0=get(0);
 const s=start(146),p=s.seat.p;
 chairInstance(group,p,mesh,0);
 chairInstance(group,p,mesh,1);
 chairInstance(group,[...p.slice(0,2),22],mesh,2);
 updateSeat(s,s.plan.entering,true);
 moveChair(scene,s);
 chairInstance(group,p,mesh,3);
 const toWorld=d=>d.applyQuaternion(group.quaternion);
 const delta=toWorld(get(0).sub(at0));
 close(delta.x,s.chair[0]-p[0]);close(delta.z,p[1]-s.chair[1]);close(delta.y,0);
 assert.ok(delta.length()>.3);
 for(const i of [1,3])close(toWorld(get(i).sub(new T.Vector3().fromArray(initial,i*16+12))).distanceTo(delta),0);
 assert.deepEqual(mesh.instanceMatrix.array.slice(32,48),initial.slice(32,48));
 const version=mesh.instanceMatrix.version;
 moveChair(scene,s);assert.equal(mesh.instanceMatrix.version,version);
 for(const next of [null,start(805),{...s,draw:0}]){
   moveChair(scene,s);moveChair(scene,next);
   assert.deepEqual(mesh.instanceMatrix.array,initial)
 }
});
