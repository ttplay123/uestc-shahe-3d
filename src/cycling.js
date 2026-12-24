import {angle,approach,clamp,smooth} from './motor.js';
import {tyreLift} from './ground-contact.js';
import {structuralLevel,indoorAxis} from './walking.js';
import {cycleSpace,onCampus} from './routes.js';
import {parking,nearbyCycle} from './bike-parking.js';
import {inArcade} from './stand-plan.js';
import {onBridge,nearExit} from './crossings.js';
import {inCovered} from './covered.js';
import {sportAt} from './field-plan.js';
import {gates} from './north-grid.js';
import {tunnelLocal,tunnel} from './passage.js';

const TAU=Math.PI*2,spinRadius=.336,wheelbase=1.058;
export const cruise=6.4,rapid=9;
const portals=Object.values(gates);
const between=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
function at(p,yaw,z,x=0){
 const c=Math.cos(yaw),s=Math.sin(yaw);
 return [p[0]+z*s-x*c,p[1]+z*c+x*s]
}
function roll(b,dt){
 const s=Math.sin(b.yaw),c=Math.cos(b.yaw);
 function tyre(d){
   const p=[b.bikePoint[0]+s*d,b.bikePoint[1]+c*d];
   return Math.max(.007+tyreLift(p[0],p[1],s,c),structuralLevel(p)+.005)
 }
 const front=tyre(.539),rear=tyre(-.519);
 b.grade=Math.atan2(front-rear,wheelbase);
 b.height=(.519*front+.539*rear)/wheelbase+spinRadius*(1-Math.cos(b.grade));
 // The frame follows both wheels, while the rider absorbs the impact
 // through elbows and hips. No periodic or random camera shake.
 const target=b.height-.049;
 if(!dt)b.eyeBase=target;
 else b.eyeBase+=-Math.expm1(-dt*21)*(target-b.eyeBase);
 if(Math.abs(target-b.eyeBase)<.0003)b.eyeBase=target;
 b.compression=clamp(target-b.eyeBase,-.029,.047)
}
const walkingOnly='前方是步行区域，请下车';
const tooClose='前方有障碍，请转向或下车';
const chooseSpot='空间不足，请移到宽一些的路面再取车';

export function pedestrianZone(p){
 if(p[2]||indoorAxis(p)!==undefined||inArcade(p)||inCovered(p))return true;
 const h=structuralLevel(p);
 if(h<-.002||h>.117||onBridge(p)||nearExit(p,1.1))return true;
 const [u,v]=tunnelLocal(p);
 if(u>-.35&&u<tunnel.len+.35&&Math.abs(v)<tunnel.halfWidth+.04)return true;
 if(portals.some(({center:[x,y]})=>(p[0]-x)**2+(p[1]-y)**2<1.45**2))return true;
 return !!sportAt(p)||!onCampus(p)
}
const clear=p=>cycleSpace(p)&&!pedestrianZone(p);
// Three overlapping body disks cover the 1.72 m silhouette. Even at
// top speed, both axle probes move by less than 12 cm per substep.
export function canRide(p,yaw){
 return !p[2]&&clear(p)&&clear(at(p,yaw,.544))&&clear(at(p,yaw,-.538))
}
function aisle(a,b){
 const n=Math.ceil(Math.hypot(a[0]-b[0],a[1]-b[1])/.17);
 for(let i=1;i<=n;i++)if(!clear(between(a,b,i/n)))return false;
 return true
}

export function cycleAt(p,yaw){
 const b=nearbyCycle(p,yaw);
 if(!b||pedestrianZone(p))return null;
 const d=Math.hypot(b.p[0]-p[0],b.p[1]-p[1]);
 // A row can be reached from either end of a bike, not through a wall.
 return aisle(p,between(p,b.p,Math.max(0,1-1.185/d)))?b:null
}
function readySpot(p,yaw,bike){
 if(bike&&bike===parking.parked){
   const dest=bike.p,heading=Math.PI/2-bike.az;
   if(aisle(p,dest)&&canRide(dest,heading))return [dest,heading]
 }
 const turns=bike?[0,Math.PI/2,-Math.PI/2,Math.PI]:[0];
 let fallback;
 for(const turn of turns){
   const a=yaw+turn;
   for(const [x,z] of [[-.56,0],[.56,0],[0,0],[-.36,-.47],[.36,-.47],[0,-.61],[0,.61]]){
     const q=at(p,a,z,x);
     if(!canRide(q,a)||!aisle(p,q))continue;
     if([1.02,1.57,2.08,2.62,3.13].every(d=>clear(at(q,a,d))))return [q,a];
     fallback??=[q,a]
   }
 }
 return fallback
}
function standingSide(p,center,yaw){
 const x=(center[0]-p[0])*Math.cos(yaw)+(p[1]-center[1])*Math.sin(yaw);
 return x<-.08?-1:1
}
function stepOff(p,yaw,side){
 for(const [x,z] of [[.73,0],[-.73,0],[.69,-.4],[-.69,-.4],[.6,.36],[-.6,.36],
                       [.59,0],[-.59,0],[0,-1.26],[0,1.26]]){
   const q=at(p,yaw,z,x*side);
   if(aisle(p,q))return q
 }
}

// The point follows the rider while getting on/off. The bike stays put.
// Shared views start at rest and must pass the same sweep as a local ride.
export function mountBike(p,theta,source=null,restore=false){
 if(pedestrianZone(p))return {message:'这里是步行区域，请到室外道路上取车'};
 const spot=restore?(canRide(p,theta)?[p,theta]:null):readySpot(p,theta,source);
 if(!spot)return {message:chooseSpot};
 const [center,yaw]=spot;
 parking.borrow(source);
 const t=restore?1:0;
 const bike={
   side:standingSide(p,center,yaw),yaw,point:p,bikePoint:center,sidePoint:p,type:source?.type??0,phase:source?.phase??2.14,
   pose:t,boarding:!restore,leaving:false,done:false,kickUp:t,height:.049,
   lean:0,grade:0,steer:0,power:0,braking:0,brakeLoad:0,speed:0,turn:0,metres:0,
   wheel:0,foot:1,look:angle(theta-yaw),effort:0,wait:0,message:'',
   scan:0,clearance:Infinity,warning:'',elapsed:0
 };
 roll(bike,0);
 return {bike}
}
export function dismountBike(b){
 if(b.leaving||b.stopping)return;
 if(b.speed>1.2||b.boarding){b.stopping=true;return}
 const q=stepOff(b.bikePoint,b.yaw,b.side);
 if(!q)return '两边空间不足，请挪到路边再下车';
 b.side=standingSide(q,b.bikePoint,b.yaw);
 b.leaving=true;b.sidePoint=q;b.wait=0;b.message='';
 b.speed=b.power=b.turn=b.steer=b.brakeLoad=0
}
export function brakeToRest(b){
 b.speed=b.power=b.turn=b.steer=b.braking=b.brakeLoad=b.effort=0;
 b.clearance=Infinity;b.scan=0
}
function transition(b,dt){
 const prev=b.pose;
 b.pose=approach(b.pose,b.leaving?0:1,dt/.58);
 const t=smooth(.04,.96,b.pose);
 b.point=between(b.sidePoint,b.bikePoint,t);
 b.kickUp=smooth(.16,.62,b.pose);
 if(b.boarding)b.look*=smooth(1,0,b.pose)/smooth(1,0,prev);
 if(b.pose===1)b.boarding=false;
 if(b.pose===0&&b.leaving){
   parking.park(b.bikePoint,b.yaw,b.type,b.height,b.phase,b.grade);
   b.done=true
 }
}

// This preview is only for braking comfort. It is never used as proof of
// clearance. The actual wheel sweep below is also run on dropped frames.
function scanAhead(b){
 const reach=Math.max(1.6,b.speed*b.speed/15+.91);
 b.clearance=Infinity;
 for(let i=.28;i<=reach;i+=.49){
   const q=at(b.bikePoint,b.yaw,.545+i);
   if(!clear(q)){
     b.clearance=i;
     b.warning=pedestrianZone(q)?walkingOnly:tooClose;
     break
   }
 }
 b.scan=.076
}
function tip(b,message){
 b.message=message;b.wait=1.55
}
function travel(b,h,throttle,steering,fast,brake){
 b.scan-=h;
 if(b.scan<=0)scanAhead(b);
 const turn=Math.abs(steering);
 const wanted=throttle*(fast?rapid:cruise);
 const limit=(fast?rapid:cruise)-(fast?4.75:2.15)*turn*turn;
 const stopping=Math.sqrt(Math.max(0,b.clearance-.39)*14.8);
 const braking=brake||b.speed>stopping||!!(throttle&&stopping===0);
 const target=brake?0:Math.min(limit,wanted,stopping);
 const pressing=throttle>0&&!braking&&b.speed<=target+.02;
 const rate=braking?9.8:target>b.speed?(fast?4.6:3.75):
   throttle?5.25:1.17+.13*b.speed;
 const next=approach(b.speed,target,h*rate);
 const v=(b.speed+next)/2;
 const omega=steering*(2.32-1.47*smooth(1.3,8.8,v));
 const a=b.yaw+h*omega,d=v*h;
 const q=at(b.bikePoint,b.yaw+h*omega*.5,d);
 let moved=false,turned=false;
 if(d>0||omega){
   if(canRide(q,a)){
     b.point=b.bikePoint=q;b.yaw=angle(a);
     moved=!!d;turned=!!omega
   }else if(omega&&canRide(b.bikePoint,a)){
     b.yaw=angle(a);turned=true
   }else if(omega&&v<1.4){
     // Rotate about either wheel to clear an adjacent wall at walking speed.
     for(const z of [.54,-.54]){
       const center=at(at(b.bikePoint,b.yaw,z),a,-z);
       if(!canRide(center,a))continue;
       b.point=b.bikePoint=center;b.yaw=angle(a);turned=true;break
     }
   }
 }
 if(moved){
   b.metres+=d;
   b.wheel=(b.wheel+d/spinRadius)%TAU;
   if(pressing)b.phase=(b.phase+d/(spinRadius*2.39))%TAU;
   b.clearance-=d
 }
 b.speed=moved?next:0;
 b.turn=turned?omega:0;
 if(turned&&Math.abs(omega)>.6)b.scan=Math.min(b.scan,.04);
 if(braking&&!brake&&throttle&&b.clearance<1.05)tip(b,b.warning);
 if(d&&!moved){
   b.scan=0;
   tip(b,pedestrianZone(at(q,a,.544))?walkingOnly:tooClose)
 }
 if(b.speed>1.1&&b.clearance>1.8)b.message='';
 b.power=pressing&&moved?throttle:0;
 b.brakeLoad=braking&&v>.14?1:0
}

export function pedalStep(b,dt,{throttle=0,steering=0,fast=false,brake=false,looking=false}={}){
 const time=clamp(dt,0,.12);
 if(!time)return true;
 b.elapsed+=time;
 b.wait=Math.max(0,b.wait-time);
 if(!b.wait)b.message='';
 if(b.boarding||b.leaving)transition(b,time);
 else{
   const count=Math.max(1,Math.ceil(time*90));
   for(let i=0;i<count;i++)travel(b,time/count,clamp(throttle,0,1),
     b.stopping?0:clamp(steering,-1,1),fast,brake||b.stopping);
   if(!looking&&(b.speed>.12||b.turn)){
     b.look*=Math.exp(-time*5.6);
     if(Math.abs(b.look)<.001)b.look=0
   }
   if(b.stopping&&b.speed<.45){
     b.stopping=false;
     const msg=dismountBike(b);
     if(msg)tip(b,msg)
   }
 }
 roll(b,time);
 let settling=!!b.compression;
 function ease(k,target,rate){
   const diff=(b[k]-target)*Math.exp(-time*rate);
   if(Math.abs(diff)<.0008)b[k]=target;
   else{b[k]=target+diff;settling=true}
 }
 ease('steer',clamp(Math.atan(b.turn*wheelbase/Math.max(b.speed,1.1)),-.52,.52),13);
 ease('foot',smooth(1.16,.08,b.speed),13);
 ease('effort',b.power,10);
 ease('braking',b.brakeLoad,12);
 // Bank into the curve; the head and chase camera stay level.
 const curve=Math.atan(b.speed*b.turn/9.81);
 ease('lean',clamp(curve*.72,-.39,.39)-.064*b.side*b.foot,8.9);
 return !!(b.boarding||b.leaving||b.stopping||b.speed||b.wait||settling)
}
