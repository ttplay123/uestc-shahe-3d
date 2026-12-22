import {gymFace,sideGate} from './west-layout.js';
import {offset,limit} from './north-grid.js';
import {spatialIndex} from './solids.js';

// Front faces the staff entrance. At the back the stair toes are at the
// corners and both flights climb inward, towards the smaller glazed door.
export const rearGym=offset(gymFace,.26,-50.105,Math.PI);
export const gymRise=4.32;
export const smallDoor=-14.46;
export const gymSides=[-1,1].map(s=>offset(gymFace,32.04*s,-25.04,s*Math.PI/2));
export const gymFlights=[
 [gymFace,1,6.35,20.01,24.11,9.98,4.64],
 [gymFace,-1,8.92,18.56,23.16,10.24,4.725],
 [rearGym,1,31.13,19.62,15.34,10.31,4.45],
 [rearGym,-1,29.24,20.47,16.44,10.22,4.55]
].map(([f,s,base,top,end,edge,width])=>{
 const length=Math.abs(top-base),dir=Math.sign(top-base);
 const rest=1.36,going=(length-rest)/27,pause=going*15;
 const breaks=[[0,pause,0,15],[pause,pause+rest,15,15],[pause+rest,length,15,27]];
 const x=t=>s*(base+dir*t),mid=(edge-width/2),landing=s*(top+end)/2;
 const level=(t,steps=false)=>{
   const progress=t<=pause?limit(t/pause)*15:15+limit((t-pause-rest)/(going*12))*12;
   return (steps?Math.ceil(progress-1e-6):progress)*gymRise/27
 };
 return {f,s,base,top,end,edge,width,mid,landing,dir,length,going,breaks,x,level}
});
const lower=spatialIndex(6);
for(const f of [gymFace,rearGym]){
 for(const s of [-1,1]){
   lower.box(f.at(s*(s<0?8.6:10.72),1.05),f.az,s<0?4.58:5.3,2.18);
   lower.box(f.at(s*(s<0?10.35:12.52),2.7),f.az,1.74,1.64);
 }
 lower.box(f.at(0,.33),f.az,63.3,.841)
}
for(const f of gymSides)lower.box(f.at(0,.51),f.az,50,1.3);
lower.box(rearGym.at(.68,3.718),rearGym.az,6.31,.771);
lower.box(rearGym.at(smallDoor,.965),rearGym.az,3.23,.75);
for(const s of [-1,1])lower.box(rearGym.at(smallDoor+s*1.744,2.39),rearGym.az,.17,2.78);
export const sideReaders=[-.68,.68,2.04];
export const sideLanes=[0,1.36];
for(const x of sideReaders)lower.box(sideGate.at(x,0),sideGate.az,.238,1.668);
for(const [x,z,w,d] of [[-1.64,0,1.668,2.97],[2.334,0,.413,2.94],[-1.717,-2.346,1.415,.734],
 [-2.876,-3.81,.087,.087],[.584,-3.81,.087,.087],[.584,-1.66,.087,.087],[-2.876,-1.66,.087,.087]]){
 lower.box(sideGate.at(x,z),sideGate.az,w,d)
}
// One source of truth for collision, camera, animated feet and visible
// steps. The flat turn is part of the upper floor, not a sloping shortcut.
function atFlight(p,r,read,steps){
 const [a,b]=gymFace.local(p);
 if(Math.abs(a)>33||b>11||b< -61.45||b<-.4&&b> -49.65)return;
 for(const l of gymFlights){
   const {f,s,base,end,dir,length,width,edge}=l;
   const [x,z]=f.local(p),t=(x*s-base)*dir;
   const total=Math.abs(end-base),inset=edge-width;
   if(t<-.066-r||t>total+.09+r||z<.6||z>edge+.108+r)continue;
   if(t<=length-r-.073&&z<inset-.108-r)continue;
   if(read){
     if(t<0||t>total||z>edge||z<inset&&t<length)continue;
     return l.level(t,steps)
   }
   if(t>total-.103-r||z>edge-.105-r||z<.99+r)return false;
   if(t<length+.076+r&&z<inset+.102+r)return false;
   return true
 }
}
function doorStep(p,steps){
 const [x,z]=rearGym.local(p);
 if(Math.abs(x-smallDoor)>1.697||z<.9||z>3.8)return 0;
 const t=limit((3.8-z)/1.54);
 return .56*(steps?Math.ceil(t*4)*.25:t)
}
export function gymSpace(p,r){
 if(p[0]<-311||p[0]>-146||p[1]<-148||p[1]>23)return;
 if(lower.blocked(p,r))return false;
 return atFlight(p,r,false)
}
export function gymHeight(p,steps=false){
 if(p[0]<-299||p[0]>-150||p[1]<-139||p[1]>23)return 0;
 return atFlight(p,0,true,steps)??doorStep(p,steps)
}
// At the rear stair the road also passes near the west pedestrian gate.
 // Use the stair mouth itself before applying a general proximity label.
export function gymApproach(p){
 if(p[0]<-311||p[0]>-146||p[1]<-148||p[1]>23)return false;
 return gymFlights.some(({f,s,base,dir,width,edge})=>{
   const [x,z]=f.local(p),t=(x*s-base)*dir;
   return t>=-3.6&&t<=0&&z>=edge-width&&z<=edge
 })
}
export function gymCeiling(p){
 const [x,z]=sideGate.local(p);
 if(Math.abs(x)<2.64&&Math.abs(z)<1.62)return 2.629;
 if(x> -3&&x<.668&&z< -1.34&&z> -3.96)return 2.22;
 const [u,v]=gymFace.local(p);
 if(u> -6.4&&u<8.34&&v>.14&&v<4.25)return 3.14
}
