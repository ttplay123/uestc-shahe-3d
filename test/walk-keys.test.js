import test from 'node:test';
import assert from 'node:assert/strict';
import {walkKeys,heldTurn} from '../src/walk-keys.js';
import {makeMotor,WALK,angle} from '../src/motor.js';
import {steering} from '../src/walking.js';
import {canWalk} from '../src/routes.js';
import {dormAt,home,plan,ends,floorOf} from '../src/xin3-plan.js';

const rad=Math.PI/180;
const close=(a,b,epsilon=1e-8)=>assert.ok(Math.abs(a-b)<epsilon,a+' vs '+b);
const rates=[12,15,24,30,60,90,120,144];
const flat=(p,yaw,f,s,dt)=>[p[0]+Math.sin(yaw)*dt*WALK,p[1]+Math.cos(yaw)*dt*WALK];

test('Timed pivot includes the partial frames at both ends and never moves the feet',()=>{
 for(const hz of rates)for(const [code,sign] of [['KeyA',-1],['ArrowLeft',-1],['KeyD',1],['ArrowRight',1]]){
   for(const [ms,deg] of [[8,.16],[50,1],[100,2],[200,7.25],[300,19],[500,49],[2320/3,90],[4120/3,180],[3000,424]]){
     const keys=walkKeys(),motor=makeMotor(flat),p=[1,2],start=-1.7;
     motor.follow(true);
     let yaw=start;
     const frame=time=>{
       const out=motor.keyboard(p,yaw,keys.sample(time),1/hz,true);
       assert.equal(out.point,p);
       assert.equal(out.heading,null);
       assert.equal(out.receipt.real,0);
       yaw=out.yaw;
       close(out.receipt.yaw,yaw);
       close(motor.sight(yaw),yaw)
     };
     keys.change(code,true,43.2);
     for(let t=1000/hz;t<43.2+ms;t+=1000/hz)frame(t);
     keys.change(code,false,43.2+ms);
     frame(44+ms);
     close(yaw,start+sign*deg*rad);
     assert.equal(keys.moving,false);
     assert.equal(keys.sample(ms+250).active,false);
     const rest=motor.drive(p,yaw,0,0,1/hz,false);
     assert.equal(rest.yaw,yaw);assert.equal(rest.point,p)
   }
 }
});

test('Aliases do not double rotation, opposing keys cancel and focus loss discards a turn',()=>{
 const k=walkKeys();
 k.change('KeyD',true,10);
 k.change('KeyD',true,60);
 k.change('ArrowRight',true,140);
 k.change('KeyD',false,190);
 close(k.sample(310).turn,19*rad);
 k.change('KeyA',true,510);
 close(k.sample(540).turn,30*rad);
 close(k.sample(840).turn,0);
 k.change('ArrowRight',false,850);
 k.change('KeyA',false,900);
 close(k.sample(925).turn,-rad);
 k.change('KeyA',true,971);k.change('KeyA',false,1011);
 k.change('KeyD',true,1015);k.change('KeyD',false,1075);
 close(k.sample(1100).turn,.4*rad);
 k.change('KeyD',true,1200);k.change('KeyW',true,1250);
 k.change('ShiftLeft',true,1280);assert.equal(k.sprint,true);
 k.reset();assert.equal(k.moving,false);assert.equal(k.sprint,false);
 assert.deepEqual(k.sample(60000),{forward:0,turn:0,active:false});
 k.change('KeyA',true,60100);k.change('KeyA',false,60150);
 close(k.sample(60155).turn,-rad)
});

test('Forward and reverse trace a continuous arc and resume the chosen line on release',()=>{
 for(const sign of [-1,1])for(const f of [-1,1])for(const follow of [true,false]){
   let reference;
   for(const hz of [...rates].reverse()){
     const k=walkKeys(),motor=makeMotor(flat),dt=1/hz;
     const start=.124,code=sign===1?'KeyD':'ArrowLeft';
     motor.follow(follow);
     k.change(f===1?'KeyW':'ArrowDown',true,0);
     let p=[0,0],yaw=start;
     function step(t){
       const state=motor.keyboard(p,yaw,k.sample(t),dt,false);
       p=state.point;yaw=state.yaw;
       close(motor.sight(yaw),yaw);
       close(state.receipt.yaw,yaw);
       close(angle(state.heading-yaw-(f<0?Math.PI:0)),0);
       assert.equal(state.receipt.reverse,f<0)
     }
     for(let i=1;i<=hz;i++)step(i*1000/hz);
     k.change(code,true,1000);
     for(let i=1;i<=hz;i++){
       step(1000+i*1000/hz);
       close(yaw,start+sign*heldTurn(i/hz))
     }
     if(reference)assert.ok(Math.hypot(p[0]-reference[0],p[1]-reference[1])<.012);
     reference=p;
     k.change(code,false,2000);
     const [x,y]=p,stop=yaw;
     for(let i=1;i<=hz;i++)step(2000+i*1000/hz);
     close(yaw,stop);
     close(p[0]-x,f*WALK*Math.sin(yaw));close(p[1]-y,f*WALK*Math.cos(yaw))
   }
 }
});

test('A 100 ms correction along the sixth-floor corridor holds for 26 metres without auto alignment',()=>{
 for(const hz of rates)for(const dir of [-1,1]){
   const m=steering(),k=walkKeys();
   const east=Math.PI/2-home.az;
   let p=dormAt(-13,plan.axis,6),yaw=east+dir*2*rad;
   const code=dir>0?'KeyA':'KeyD';
   k.change(code,true,1);k.change(code,false,101);
   k.change('KeyW',true,102);
   for(let i=0;i<hz*21;i++){
     const state=m.keyboard(p,yaw,k.sample(103+i*1000/hz),1/hz,false);
     yaw=state.yaw;p=state.point;
     assert.ok(canWalk(p));close(yaw,east)
   }
   const [x,v]=home.local(p);assert.ok(x>13);
   assert.ok(Math.abs(v-plan.axis)<.003);
   k.change('ArrowRight',true,22000);k.change('ArrowRight',false,22050);
   const slight=m.keyboard(p,yaw,k.sample(22120),1/hz,false);
   close(slight.yaw,east+rad)
 }
});

test('Pivot at either stair, descend and turn twice without any strafe or overrun',()=>{
 for(const e of ends)for(const hz of [15,60,120])for(const run of [true,false]){
   const m=steering(),k=walkKeys(),dt=1/hz;
   const N=-home.az,x=e.stairs-.84;
   let p=dormAt(x,plan.axis,6),yaw=N-Math.PI/2,time=33;
   function turn(){
     const last=p;
     k.change('KeyD',true,time);
     const up=time+2320/3;
     function frame(){
       const state=m.keyboard(p,yaw,k.sample(time),dt,run);
       assert.equal(state.point,last);yaw=state.yaw
     }
     while(time+dt*1000<up){time+=dt*1000;frame()}
     k.change('KeyD',false,up);time=up+6;frame()
   }
   function walk(axis,goal){
     k.change('ArrowUp',true,time);
     const dir=Math.sign(goal-home.local(p)[axis]);
     for(let i=0;(goal-home.local(p)[axis])*dir>.005;i++){
       assert.ok(i<hz*8,'stuck at '+home.local(p));
       time+=dt*1000;
       const state=m.keyboard(p,yaw,k.sample(time),dt,run);
       close(state.yaw,yaw);p=state.point;
       assert.ok(canWalk(p))
     }
     k.change('ArrowUp',false,time);m.release()
   }
   turn();close(yaw,N);walk(1,plan.landing-.015);
   turn();close(yaw,N+Math.PI/2);walk(0,e.stairs+.84);
   turn();close(yaw,N+Math.PI);walk(1,plan.axis);
   assert.equal(floorOf(p),5)
 }
});

test('Keep W down through a sweeping quarter turn into either stair, walking or running',()=>{
 for(const run of [false,true])for(const e of ends)for(const sign of [-1,1])for(const hz of rates){
   const m=steering(),k=walkKeys(),N=-home.az;
   // Leave enough room for a wider arc at a run.
   const x=e.stairs-.84,dt=1/hz,offset=run?2:.74;
   let p=dormAt(x+sign*(offset+2.5),plan.axis,6),yaw=N-sign*Math.PI/2,time=0;
   function step(){
     time+=dt*1000;
     const out=m.keyboard(p,yaw,k.sample(time),dt,run);
     p=out.point;yaw=out.yaw;
     assert.ok(time<11000&&canWalk(p))
   }
   const key=sign===1?'KeyD':'ArrowLeft';
   k.change('KeyW',true,0);
   while((home.local(p)[0]-x)*sign>offset)step();
   const release=time+2320/3;
   k.change(key,true,time);
   while(time+dt*1000<release)step();
   k.change(key,false,release);
   while(home.local(p)[1]>plan.landing)step();
   close(yaw,N);close(home.local(p)[0],x,.22);assert.equal(floorOf(p),5)
 }
});

test('Keyboard control takes over an unfinished stick turn and never resurrects its target',()=>{
 const motor=makeMotor(flat);
 motor.follow(true);
 const p=[0,0];
 const first=motor.drive(p,0,0,1,.081,false,false,true);
 const key=motor.keyboard(first.point,first.yaw,{forward:0,turn:-rad},.016,false);
 const rest=motor.drive(key.point,key.yaw,0,0,.07,false);
 close(rest.yaw,first.yaw-rad);close(motor.sight(rest.yaw),rest.yaw);
 const pad=motor.drive(rest.point,rest.yaw,1,0,.06,false,false,true);
 close(pad.yaw,rest.yaw);close(pad.heading,rest.yaw)
});

test('Third-person S and Down pivot exactly once, even when released before a frame',()=>{
 for(const key of ['KeyS','ArrowDown'])for(const hz of rates)for(const tap of [true,false]){
   const k=walkKeys(),m=makeMotor(flat);
   const dt=1/hz,p=[4,6],yaw0=-1.09;
   k.view(true,10);k.change(key,true,10);
   if(tap)k.change(key,false,15);
   let q=p,yaw=yaw0;
   for(let i=0;i<=hz*2;i++){
     const t=i*1000/hz;
     const input=k.sample(t+10);
     const state=m.keyboard(q,yaw,input,dt,false);
     assert.ok(!state.receipt.reverse);
     assert.equal(state.receipt.yaw,state.yaw);
     assert.ok(state.yaw-yaw>=-1e-9&&state.yaw-yaw<10*dt);
     q=state.point;yaw=state.yaw;
     if(t<=520||tap)assert.equal(q,p);
     if(t>520){
       close(yaw,yaw0+Math.PI);
       close((q[0]-p[0])*Math.cos(yaw0)-(q[1]-p[1])*Math.sin(yaw0),0)
     }
     if(!tap&&i===hz){
       k.change(key,true,t+10);
       k.change(key==='KeyS'?'ArrowDown':'KeyS',true,t+10);
       k.change(key,false,t+10)
     }
   }
   if(!tap)assert.ok((q[0]-p[0])*Math.sin(yaw0)+(q[1]-p[1])*Math.cos(yaw0)<-2);
   k.change('ArrowDown',false,2150);k.change('KeyS',false,2150);
   assert.equal(k.moving,false);
   k.change(key,true,2200);k.change(key,false,2230);
   close(k.sample(2740).turn,Math.PI);
   close(k.sample(2780).turn,0)
 }
});

test('First-person reverse, opposing inputs, manual look and focus changes cannot leave a latent pivot',()=>{
 const k=walkKeys();
 k.view(false,0);k.change('KeyS',true,0);
 assert.deepEqual(k.sample(700),{forward:-1,turn:0,active:true});
 k.view(true,800);
 assert.ok(k.sample(912).turn>0);
 k.view(false,930);
 assert.deepEqual(k.sample(1010),{forward:-1,turn:0,active:true});
 k.reset();k.view(true,1120);
 k.change('KeyW',true,1120);k.change('KeyS',true,1130);
 assert.equal(k.sample(1200).active,false);
 k.change('KeyW',false,1220);
 assert.ok(k.sample(1400).turn>0);
 k.interrupt();assert.equal(k.sample(1450).turn,0);
 k.change('KeyS',false,1460);
 k.change('KeyS',true,1520);k.reset();
 assert.deepEqual(k.sample(2300),{forward:0,turn:0,active:false});
 k.change('KeyA',true,2300);k.change('ArrowDown',true,2300);
 k.change('KeyA',false,2400);close(k.sample(2950).turn,-Math.PI-2*rad)
});
