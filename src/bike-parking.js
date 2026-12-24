import {northCycles} from './xin-north-plan.js';
import {bikes} from './library-layout.js';
import {cycles} from './loop-layout.js';
import {cycles as south} from './south-layout.js';
import {cycleRow} from './north-land-plan.js';
import {gateBikes} from './west-layout.js';
import {shopCycles} from './east-plan.js';

export const racks=[...bikes,...cycles,...cycleRow,...gateBikes,...south,...shopCycles,...northCycles];
export const fleetColors=[0xffba08,0x329ade,0xffb718,0x485565,0x18b5dd,0x11ac94];

// A single local loan. The original collider and the instance are retired
// together. Dropping a bike never changes a route or its shared URL.
let home=null,parked=null,version=0;
export const parking={
 get parked(){return parked},
 get revision(){return version},
 borrow(bike){
   if(bike&&bike!==parked){
     if(home)home.away=false;
     home=bike;
     if(home)home.away=true
   }
   parked=null;version++
 },
 park(p,yaw,type,height,phase,grade=0){
   parked={p:[...p],az:Math.PI/2-yaw,type,height,phase,grade};version++
 },
 reset(){
   if(home)home.away=false;
   home=parked=null;version++
 }
};

export function parkedObstacle([x,y],r){
 if(!parked)return false;
 const {p,az}=parked,dx=x-p[0],dy=y-p[1];
 if(Math.abs(dx)>2||Math.abs(dy)>2)return false;
 const s=Math.sin(az),c=Math.cos(az);
 return Math.max(0,Math.abs(dx*c+dy*s)-.82)**2+
        Math.max(0,Math.abs(dy*c-dx*s)-.19)**2<r*r
}

export function nearbyCycle([x,y],yaw){
 let best=null,score=Infinity;
 const s=Math.sin(yaw),c=Math.cos(yaw);
 function consider(b){
   if(b.away)return;
   const u=b.p[0]-x,v=b.p[1]-y;
   if(Math.abs(u)>2.6||Math.abs(v)>2.6)return;
   const d=Math.hypot(u,v),forward=u*s+v*c;
   if(d>2.6||forward<-.55&&d>1.43)return;
   const cost=d-.46*forward+(b===parked?-.55:0);
   if(cost<score){best=b;score=cost}
 }
 if(parked)consider(parked);
 for(const b of racks)consider(b);
 return best
}
