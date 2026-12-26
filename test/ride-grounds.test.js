import test from 'node:test';
import assert from 'node:assert/strict';
import {gates,courtFrame,frame,site,st} from '../src/north-grid.js';
import {pitchDoors,grade,track,frames,fieldHeight,barrels,teamSeats,passage} from '../src/field-plan.js';
import {tunnel,tunnelWorld,tunnelLocal,levelAt,tunnelFlights,passageTyre,portal} from '../src/passage.js';
import {cameraCeiling,groundLevel} from '../src/walking.js';
import {canWalk,onCampus} from '../src/routes.js';
import {canRide,pedalStep,mountBike,dismountBike,cycleAt,rapid} from '../src/cycling.js';
import {parking} from '../src/bike-parking.js';
import {standLayer} from '../src/stand-plan.js';
import {pavementLayer} from '../src/crossings.js';
import {data} from '../src/places.js';
import {walkLens} from '../src/walk-lens.js';

const forward=Math.PI/2-tunnel.az;
const both=[-1,1],controls={throttle:1,fast:true};
const rider=(p,yaw)=>{
 const loan=mountBike(p,yaw,null,true);
 assert.ok(loan.bike,loan.message);
 return loan.bike
};
function across(b,ok,dt=.1,sec=12){
 for(let t=0;t<sec;t+=dt){
   pedalStep(b,dt,controls);
   assert.ok(canRide(b.point,b.yaw));
   if(ok(b))return
 }
 assert.fail('Stopped at '+b.point+' '+b.message)
}
test.afterEach(()=>parking.reset());

test('The two surveyed flights support an actual rolling wheel on each tread, landing and bottom',()=>{
 for(const [j,{count,steps,run,gap}] of tunnelFlights.entries()){
   const u=d=>j?tunnel.len-portal.setback-d:portal.setback+d;
   for(let i=0;i<count;i++)for(let k=0;k<steps;k++){
     const x=(run+gap)*i,d=x+run*(k+.5)/steps;
     const h=levelAt(u(d)),top=passageTyre(u(d),1,.336);
     assert.ok(top>=h-1e-8&&top<h+.069);
     assert.ok(passageTyre(u(x+(k+.1)*run/steps),1,.336)>h)
   }
   if(count>1)assert.ok(Math.abs(passageTyre(u(run+.92),1,.336)+tunnel.height/count)<1e-8)
 }
});

test('Both wheels traverse the underpass in either direction, including below both overhead crossings',()=>{
 for(const dir of both)for(const dt of [1/60,.12]){
   const start=dir>0?-4:tunnel.len+4;
   const b=rider(tunnelWorld(start),forward+(dir<0?Math.PI:0)+(dt>.1?.032:0));
   let chase,eye,flat=0;
   across(b,()=>{
     const [u,v]=tunnelLocal(b.point);
     assert.ok(Math.abs(v)<.39&&Math.abs(b.grade)<.45);
     const cam=walkLens(b.point,b.yaw,0,true,{bike:b},chase,dt);
     const fp=walkLens(b.point,b.yaw,0,false,{bike:b},eye,dt);
     for(const l of [cam,fp]){
       assert.ok(l.eye>groundLevel(l.point)+1.12);
       assert.ok(l.eye<=cameraCeiling(l.point)+.004)
     }
     const [lensU]=tunnelLocal(cam.point);
     if(lensU>=-.54&&lensU<=2.43||lensU>=tunnel.len-1.42&&lensU<=tunnel.len+.52){
       assert.ok(cam.eye<2.22,'portal fascia or lamp would hide the rider')
     }
     if(chase){
       assert.ok(Math.abs(cam.eye-chase.eye)<dt*3.3);
       assert.ok(Math.abs(cam.tilt-chase.tilt)<dt*.96);
       assert.ok(Math.abs(fp.eye-eye.eye)<dt*2.85)
     }
     chase=cam;eye=fp;
     if(u>48&&u<88){
       flat++;
       assert.equal(b.speed,rapid);
       assert.ok(!onCampus(b.point)&&b.height< -4.7&&!b.grass);
       assert.ok(b.front.level< -4.7&&b.rear.level< -4.7)
     }
     return dir>0?u>tunnel.len+1.7:u< -1.7
   },dt,38);
   assert.ok(flat>29)
 }
});

test('Tunnel walls stay solid and the loan can be parked, recovered and restored at its underground height',()=>{
 for(const u of [4,11,66,101,118]){
   for(const s of both){
     const b=rider(tunnelWorld(u),forward+s*Math.PI/2);
     for(let i=0;i<33;i++)pedalStep(b,.11,controls);
     assert.ok(Math.abs(tunnelLocal(b.point)[1])<1.86&&!b.speed)
   }
   const b=rider(tunnelWorld(u),forward);
   dismountBike(b);
   for(let i=0;i<6;i++)pedalStep(b,.11);
   assert.ok(b.done&&canWalk(b.point));
   const parked=cycleAt(b.point,b.yaw);
   assert.ok(parked&&parked===parking.parked&&parked.height<-.24);
   const ride=mountBike(b.point,b.yaw,parked).bike;
   assert.deepEqual(ride.bikePoint,b.bikePoint);
   assert.equal(ride.height,b.height)
 }
 for(const h of [1,pavementLayer])assert.ok(!canRide([...tunnelWorld(66),h],forward));
 assert.ok(!canRide(tunnelWorld(59,6),forward))
});

test('Every portal and turnstile lane works in both directions, including less than perfect approaches',()=>{
 for(const [id,f] of Object.entries(gates))for(const x of f.lanes)for(const dir of both){
   for(const shift of [0,.225,-.225]){
     const p=f.at(x+shift,dir<0?8:id==='A'?-27:-8);
     const b=rider(p,Math.PI-f.az+(dir<0?Math.PI:0)-.19*shift);
     across(b,b=>dir*f.local(b.point)[1]>6.6);
     if(id!=='F'&&dir>0)assert.ok(fieldHeight(b.point)>.5)
   }
 }
 for(const {f,x} of barrels)assert.ok(!canRide(f.at(x,0),Math.PI-f.az));
 assert.ok(!canRide([...st(25,1),standLayer],0));
 assert.ok(!canRide(frames[0].at(7,2),0))
});

test('Ride the track and all ten basketball courts, with no clipping through the hoops',()=>{
 for(const [sport,[rim]] of data.grounds){
   if(sport!=='basketball')continue;
   const f=courtFrame(rim);
   for(const sign of both){
     const b=rider(f.at(0,6*sign),-f.az+(sign<0?Math.PI:0));
     across(b,b=>f.local(b.point)[1]*sign< -5);
     assert.ok(b.height>grade+.032);
     assert.ok(!canRide(f.at(sign*14.84,0),0))
   }
 }
 const b=rider(track.at(-38,39),Math.PI/2-track.az);
 across(b,b=>track.local(b.point)[0]>37);
 assert.ok(b.height>grade+.023);
 assert.ok(!canRide(track.at(52.73,0),0))
});

test('The five-a-side entry leads through the covered walkway to each of four playable pitches',()=>{
 assert.equal(pitchDoors.length,4);
 for(const f of pitchDoors){
   for(const sign of both){
     const b=rider(f.at(sign>0?-9:3.8,0),Math.PI/2-f.az+(sign>0?0:Math.PI));
     across(b,b=>sign*f.local(b.point)[0]>(sign>0?3.7:9));
   }
   assert.ok(!canRide(f.at(0,1.69),0))
 }
 for(const {center,az} of data.edits.pitches){
   const f=frame(center,az);
   assert.ok(canRide(center,0));
   assert.ok(!canRide(f.at(20.26,0),Math.PI/2-az))
 }
 for(const x of teamSeats)assert.ok(!canRide(passage.at(x,-1.87),0));
 assert.ok(!canRide(site(-182,232),0))
});
