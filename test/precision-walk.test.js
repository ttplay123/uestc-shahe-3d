import test from 'node:test';
import assert from 'node:assert/strict';
import {d2,xin} from '../src/places.js';
import {canWalk} from '../src/routes.js';
import {body,posture} from '../src/posture.js';
import {steering,stickAxes,groundLevel,cameraCeiling} from '../src/walking.js';
import {walkLens} from '../src/walk-lens.js';
import {screenAxes} from '../src/walk-display.js';
import {home,dormAt as at,plan as P,ends,showers,stalls,dormSurface,storey} from '../src/xin3-plan.js';

const N=-home.az,E=N+Math.PI/2,S=N+Math.PI,W=N-Math.PI/2;
const pose=posture().update(0),market=xin.store;
const close=(a,b,tolerance=1e-7)=>assert.ok(Math.abs(a-b)<tolerance,a+' vs '+b);

test('A portrait screen turned clockwise keeps both thumb axes in landscape coordinates',()=>{
 for(const turned of [true,false])for(const [x,y] of [[0,-34],[0,34],[31,0],[-31,0],[-5,-20],[7,-23],[12,11]]){
   const [u,v]=screenAxes(...(turned?[-y,x]:[x,y]),turned);
   close(u,x);close(v,y);
   const [side,along]=stickAxes(u,v,30);
   if(Math.abs(x)<.34*Math.abs(y)){assert.equal(side,0);assert.equal(Math.sign(along),Math.sign(y))}
 }
});

test('Keep the stick down through four corners. Raw and filtered stick axes follow the same path',()=>{
 for(const hz of [15,30,60,120])for(const stick of [true,false])for(const fast of [true,false]){
   const motor=steering();
   const start=at(4.5,-5.56,3);
   let p=start;
   for(const [forward,side] of [[1,0],[0,1],[-1,0],[0,-1],[1,0]]){
     const dist=forward?.78:8.04;
     const origin=p;
     for(let i=0;d2(origin,p)<dist-.0001;i++){
       assert.ok(i<hz*8,'stuck');
       const [x,y]=stick?stickAxes(35*side+forward*7,-35*forward,31):[side,-forward];
       const dt=Math.min(1/hz,(dist-d2(origin,p))/((fast?2.69/.60:1.65)*.79));
       const r=motor.drive(p,N,-y,x,dt,fast,false,stick);
       assert.equal(r.yaw,N);assert.ok(canWalk(r.point));
       p=r.point;
       const [u,v]=home.local(p),[a,b]=home.local(origin);
       if(side)close(v,b);else close(u,a)
     }
   }
   close(home.local(p)[0],4.5);close(home.local(p)[1],-6.34);
   assert.equal(motor.drive(p,N,0,0,1/hz,fast).point,p)
 }
});

test('Sliding along either wall and reversing from a head-on contact never steers the lens',()=>{
 for(const hz of [15,60,120])for(const side of [1,-1]){
   const motor=steering(),yaw=side>0?N:S,dt=1/hz;
   let p=at(4,P.axis,2);
   for(let i=0;i<hz;i++)p=motor.drive(p,yaw,1,0,dt,true).point;
   const [x,v]=home.local(p);
   close(x,4);close(v,side>0?P.top+.074+body.radius:P.bottom-.074-body.radius,.002);
   const reverse=motor.drive(p,yaw,-1,0,dt,false);
   assert.equal(reverse.yaw,yaw);
   assert.ok((home.local(reverse.point)[1]-v)*side>0);
   p=reverse.point;
   for(let i=0;i<hz;i++){
     const r=motor.drive(p,yaw,1,side,dt,true,false,true);
     assert.equal(r.yaw,yaw);assert.ok(canWalk(r.point));
     assert.ok(home.local(r.point)[0]>home.local(p)[0]);p=r.point
   }
   assert.ok(home.local(p)[0]>5.6)
 }
});

const positions=[
 [at(0,.03),N],[at(0,-2.62),N],[at(.94,-2.58),N],[at(0,P.axis),E],[at(-4,-5.3),E],
 [market.at(-8.84,-10.29),-market.az],[market.at(-7,-5.58),-market.az],
 ...ends.flatMap(e=>[
  [at(e.stairs+.84,-8.44),N],[at(e.stairs+.395,-8.44),N],[at(e.stairs,-10.95),S],
  [at(e.stairs-.83,-10.97,0),N],[at(e.wash,-7.8,5),W],
  [at(e.X(1.4),stalls[2]+.49,5),W],[at(e.X(4.18),showers[1]-.58,5),W]
 ])
];
test('Turning through 360 degrees in a narrow space never swings overhead or past a solid',()=>{
 for(const [p,yaw] of positions){
   assert.ok(canWalk(p));let prev;
   for(let j=0;j<=360;j++){
     const lens=walkLens(p,yaw+j*Math.PI/180,-.126,true,pose,prev,1/60);
     assert.ok(canWalk(lens.point,true));
     assert.ok(lens.eye<=cameraCeiling(lens.point)+.00001);
     assert.ok(lens.tilt>-.72&&lens.tilt<.14);
     if(prev){
       assert.ok(Math.abs(lens.tilt-prev.tilt)<.021);
       assert.ok(Math.abs(lens.dist-prev.dist)<.112);
       assert.ok(Math.abs(lens.eye-prev.eye)<.058);
       assert.equal(lens.field,prev.field)
     }
     prev=lens
   }
 }
});
test('First person is independent of arm length and stance animation never pushes the eye through a ceiling',()=>{
 for(const [p,yaw] of positions)for(const portrait of [false,true]){
   const instance=posture(),height=groundLevel(p),cap=cameraCeiling(p);
   let prev=walkLens(p,yaw,.04,true,pose,null,0,portrait);
   for(let i=0;i<150;i++){
     if(i===4)instance.crouch();
     if(i===32)instance.jump(cap-height);
     const s=instance.update(1/60,cap-height);
     const lens=walkLens(p,yaw+i*.03,.04,false,s,prev,1/60,portrait);
     assert.equal(lens.point,p);assert.equal(lens.dist,0);
     assert.equal(lens.field,portrait?80:70);assert.ok(lens.eye<=cap&&lens.eye>height+1);
     if(i===0)close(lens.eye,height+body.eyes);
     else assert.ok(Math.abs(lens.eye-prev.eye)<.069);
     prev=lens
   }
 }
});
test('A settling lens crosses the lobby, then follows both flights and the low fire-door platform in either direction',()=>{
 for(const third of [true,false]){
   function track(pointAt,yaw,count){
     let previous;
     for(let j=0;j<count;j++){
       const p=pointAt(j);
       assert.ok(canWalk(p));
       const lens=walkLens(p,yaw,-.126,third,pose,previous,1/60);
       assert.ok(canWalk(lens.point,true));
       if(previous){
         assert.ok(Math.abs(lens.eye-previous.eye)<.055);
         assert.ok(Math.abs(lens.dist-previous.dist)<.125);
         assert.ok(Math.abs(lens.tilt-previous.tilt)<.025);
         assert.ok(Math.abs(lens.field-previous.field)<.16)
       }
       previous=lens
     }
   }
   track(j=>at(0,3-j*.025),N,360);
   track(j=>at(0,-6+j*.025),S,360);
   for(const e of ends)for(const [start,end,level,x] of [
     [-6,-11.27,storey(1),.84],[-11.27,-6,storey(1)+P.rise/2,-.84],
     [-6,-11.27,storey(1),-.84],[-11.27,-6,P.basement,-.84],[-11.27,-6,storey(1)+P.rise/2,.84]
   ]){
     let y=level;
     track(j=>{
       const p=dormSurface(at(e.stairs+x,start+(end-start)*j/269),y);
       y=groundLevel(p);return p
     },start>end?N:S,270)
   }
 }
});
