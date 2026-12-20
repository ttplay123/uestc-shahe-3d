import test from 'node:test';
import assert from 'node:assert/strict';
import {canWalk} from '../src/routes.js';
import {xin} from '../src/places.js';
import {alongGui as gui,gui as G} from '../src/gui.js';
import {along,atRear,hall,link} from '../src/hall.js';
import {angle} from '../src/motor.js';
import {body,posture} from '../src/posture.js';
import {steering,advance,groundLevel,cameraCeiling} from '../src/walking.js';
import {walkLens} from '../src/walk-lens.js';
import {home,dormAt as at,plan as P,ends,floorOf,stalls,showers,hallwayItems} from '../src/xin3-plan.js';

const N=-home.az,E=N+Math.PI/2,S=N+Math.PI,W=N-Math.PI/2;
const standing=posture().update(0);
const close=(a,b,tol=.0001)=>assert.ok(Math.abs(a-b)<tol,a+' vs '+b);

test('A held stick turn followed by a diagonal or continuous roll to Up never turns back',()=>{
 for(const fps of [15,30,60,120])for(const stick of [false,true])for(const side of [-1,1]){
   const drive=steering();drive.follow(true);
   let p=at(0,P.axis,4),yaw=N;
   function step(f,x,manual=false){
     const out=drive.drive(p,yaw,f,x,1/fps,false,manual,stick);
     assert.ok(Math.abs(angle(out.yaw-yaw))<=5.65/fps+.00001);
     yaw=out.yaw;p=out.point;
     return out
   }
   for(let j=0;j<fps*2;j++)step(0,side);
   const final=N+side*Math.PI/2;
   close(angle(yaw-final),0);
   close(angle(drive.sight(yaw)-final),0);
   for(let j=0;j<10;j++){
     const a=stick?(10-j)*Math.PI/20:Math.PI/4;
     const {heading}=step(Math.cos(a),side*Math.sin(a));
     close(angle(heading-final),0);close(angle(yaw-final),0)
   }
   for(let j=0;j<fps;j++)step(1,0);
   close(home.local(p)[1],P.axis);
   const manual=final+.19;
   drive.turn();yaw=manual;
   step(1,0,true);step(1,0);
   close(yaw,manual);close(drive.sight(yaw),manual)
 }
});

test('Returning to Up at the stair threshold keeps a right angle even when sprinting',()=>{
 for(const hz of [12,15,20,24,30,60,90,120,144])for(const e of ends)for(const s of [-1,1])for(const fast of [false,true]){
   const drive=steering(),dt=1/hz;
   drive.follow(true);
   const x=e.stairs-.84;
   let p=at(x,P.axis,6),yaw=N-s*Math.PI/2,frames=0;
   function step(f,r){
     const state=drive.drive(p,yaw,f,r,dt,fast,false,true);
     assert.ok(Math.abs(angle(state.yaw-yaw))<=5.65*dt+1e-7);
     assert.ok(++frames<hz*8);
     yaw=state.yaw;p=state.point
   }
   while(home.local(p)[1]>=P.top)step(0,s);
   close(angle(yaw-N),0,1e-7);
   while(home.local(p)[1]>P.landing)step(1,0);
   close(home.local(p)[0],x,1e-7);assert.equal(floorOf(p),5)
 }
});

test('A continuous sprint through the corner slows for the turn and resumes on the new axis',()=>{
 for(const hz of [12,15,20,24,30,60,90,120,144])for(const e of ends)for(const side of [-1,1]){
   const drive=steering(),dt=1/hz;
   drive.follow(true);
   const target=e.stairs-.84;
   let p=at(target+side*2.2,P.axis,6),yaw=N-side*Math.PI/2,frames=0;
   function step(f,r){
     const state=drive.drive(p,yaw,f,r,dt,true,false,true);
     assert.ok(++frames<hz*5&&canWalk(state.point));
     yaw=state.yaw;p=state.point
   }
   while((home.local(p)[0]-target)*side>0)step(1,0);
   const x=home.local(p)[0],speed=drive.receipt.speed;
   assert.ok(speed>4);
   while(home.local(p)[1]>=P.top)step(0,side);
   close(angle(yaw-N),0,1e-7);
   while(home.local(p)[1]>P.landing)step(1,0);
   close(home.local(p)[0],x,1e-7);
   close(drive.receipt.speed,speed);
   assert.equal(floorOf(p),5)
 }
});

test('Stopping a committed turn finishes the look without taking another step. A drag cancels it',()=>{
 for(const cancel of [false,true]){
   const drive=steering();drive.follow(true);
   let p=at(0,P.axis,3),yaw=N;
   for(let i=0;i<12;i++)({point:p,yaw}=drive.drive(p,yaw,0,1,1/60,false));
   close(drive.sight(yaw),E);assert.ok(yaw<E-.5);
   drive.release();
   const manual=yaw-.23;
   if(cancel){drive.turn();yaw=manual}
   for(let j=0;j<64;j++){
     const state=drive.drive(p,yaw,0,0,1/60,false);
     assert.equal(state.point,p);yaw=state.yaw
   }
   close(yaw,cancel?manual:E);close(drive.sight(yaw),yaw)
 }
});

test('Corridor turn, full flight, landing turn, second flight and exit on both staircases',()=>{
 for(const e of ends)for(const descending of [false,true])for(const fps of [15,60])for(const fast of [false,true])for(const third of [true,false]){
   const dt=1/fps,motor=steering(),turn=descending?1:-1;
   const floor=descending?6:1;
   let p=at(e.stairs+turn*2.28,P.axis,floor),yaw=descending?W:E,lens;
   motor.follow(true);
   function frame(f,s){
     const out=motor.drive(p,yaw,f,s,dt,fast,false,fps===15);
     assert.ok(Math.abs(angle(out.yaw-yaw))<=dt*5.65+.0001);
     yaw=out.yaw;p=out.point;
     const next=walkLens(p,yaw,third?-.126:-.044,third,standing,lens,dt);
     assert.ok(canWalk(p)&&canWalk(next.point,true));
     assert.ok(next.eye<=cameraCeiling(next.point)+1e-6);
     assert.ok(Math.abs(next.tilt)<.72);
     if(!third){
       assert.equal(next.point,p);
       assert.equal(next.coverage,0);
       assert.ok(next.eye>groundLevel(p)+1.33&&next.eye<groundLevel(p)+1.78)
     }else if(next.coverage)assert.ok(next.dist>.49);
     if(lens)assert.ok(Math.abs(next.tilt-lens.tilt)<dt*3.3);
     lens=next
   }
   function leg(i,goal,expected,straight=false){
     const coord=()=>home.local(p)[i];
     const sign=Math.sign(goal-coord());
     for(let j=0;(goal-coord())*sign>.012;j++){
       assert.ok(j<fps*12,'blocked '+home.local(p)+' toward '+goal);
       frame(straight?1:0,straight?0:turn)
     }
     motor.release();
     for(let j=0;j<fps*.53;j++)frame(0,0);
     close(angle(yaw-expected),0,.004);
     close(angle(motor.receipt.yaw-yaw),0,.01)
   }
   leg(0,e.stairs-.84*turn,descending?W:E,true);
   leg(1,-11.02,N);
   leg(0,e.stairs+.84*turn,descending?E:W);
   leg(1,P.axis,S);
   assert.equal(floorOf(p),descending?5:2)
 }
});

test('Turn as soon as the half-landing starts, including the first few centimetres at the post',()=>{
 for(const e of ends)for(const n of [1,3,5])for(const dir of [-1,1])for(const fast of [true,false])for(const rate of [15,60]){
   for(const early of [.12,-.005,-.19,-.62]){
     const v=P.landing+early;
     let p=at(e.stairs-.84*dir,v,n+(dir>0&&early>0?1:0));
     assert.ok(canWalk(p));
     const start=groundLevel(p);
     for(let i=0;(home.local(p)[0]-e.stairs)*dir<.81;i++){
       assert.ok(i<rate*3,e.stairs+' '+n+' '+dir+' '+v+' at '+home.local(p));
       p=advance(p,dir===1?E:W,1,0,1/rate,fast);
       assert.ok(canWalk(p));
       const [x,z]=home.local(p);
       if(Math.abs(x-e.stairs)<.059)assert.ok(z<=P.landing-body.radius);
       close(groundLevel(p),start)
     }
     for(let i=0;home.local(p)[1]<P.axis-.04;i++){
       assert.ok(i<rate*7);
       p=advance(p,S,1,0,1/rate,fast);assert.ok(canWalk(p))
     }
     assert.equal(floorOf(p),dir>0?n:n+1)
   }
 }
});

test('A grazing path in either direction clears every umbrella rack and water pack on 2F–6F',()=>{
 for(let n=2;n<=6;n++)for(const item of hallwayItems[n-1])for(const sign of [-1,1])for(const bias of [0,.24,1])for(const fast of [true,false]){
   const upper=item.v<P.axis;
   const v=upper?P.top+.075+body.radius:P.bottom-.075-body.radius;
   let p=at(item.x-1.6*sign,v,n);
   assert.ok(canWalk(p));assert.ok(!canWalk(at(item.x,item.v,n)));
   const yaw=N+Math.atan2(sign,bias*(upper?1:-1));
   const rate=fast?15:60;
   for(let j=0;(home.local(p)[0]-item.x)*sign<.68;j++){
     assert.ok(j<rate*5,'caught on '+item.name+' '+home.local(p));
     const q=advance(p,yaw,1,0,1/rate,fast);
     assert.ok(canWalk(q)&&floorOf(q)===n);
     const [x,z]=home.local(q);
     assert.ok(z>P.top&&z<P.bottom);
     assert.ok((x-home.local(p)[0])*sign>=-1e-8);
     p=q
   }
 }
});

test('A small miss rounds a wet-room jamb, while an adjacent room remains sealed',()=>{
 for(const e of ends)for(const sign of [1,-1])for(const dir of [1,-1]){
   const p=at(e.wash+sign*.51,P.axis,4);
   const v=home.local(advance(p,dir===1?N:S,1,0,1.4,false))[1];
   assert.ok(dir===1?v<P.top:v>P.bottom);
   const away=at(e.wash+e.s*1.53,P.axis,4);
   const wall=home.local(advance(away,dir===1?N:S,1,0,1.4,false))[1];
   assert.ok(wall>P.top&&wall<P.bottom)
 }
});

test('Close third-person shots never draw the interior of the head, including by the fire door',()=>{
 let tight=0,visible=0;
 for(const e of ends)for(const p of [at(e.stairs-.37,-8.86),at(e.stairs-.79,-10.34,0),at(e.stairs-1.23,-11.19,0),
   at(e.X(4.18),showers[1]-.58,5),at(e.X(1.46),stalls[2]+.49,5),at(4,P.bottom-.348,6)]){
   assert.ok(canWalk(p));
   for(const pitch of [-1.14,-.126,.49]){
     let old=null;
     for(let i=0;i<180;i++){
       const view=walkLens(p,N+i*Math.PI/90,pitch,true,standing,old,1/60);
       assert.ok(canWalk(view.point,true));
       if(view.dist<=.49){assert.equal(view.coverage,0);tight++}
       if(view.coverage===1){assert.ok(view.dist>=.555);visible++}
       old=view
     }
   }
 }
 assert.ok(tight>0&&visible>0)
});

test('A one-degree pan clears dining room headers, shop awning and porch without a sudden arm collapse',()=>{
 for(const p of [at(0,2.3),xin.store.at(0,0),xin.store.at(0,2),
    gui(G.length),gui(9.8,3.5),gui(7.45,G.sideX),gui(7.45,-22.1),gui(0),
    atRear(0,0),along(hall.length),along(link.south+.9)]){
   assert.ok(canWalk(p));
   let prev=null;
   for(let i=0;i<=360;i++){
     const lens=walkLens(p,i*Math.PI/180,-.126,true,standing,prev,1/60);
     if(prev){
       assert.ok(Math.abs(lens.dist-prev.dist)<.15);
       assert.ok(Math.abs(lens.eye-prev.eye)<.09);
       assert.ok(Math.abs(lens.tilt-prev.tilt)<.04)
     }
     prev=lens
   }
 }
});
