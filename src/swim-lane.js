import {grid,offset,uv} from './north-grid.js';

// s follows the tennis fence. h is positive towards the lane behind
// the partly open iron gate. The white leaves belong to the far end.
export const poolStreet=grid(-148.8,269.1,Math.asin(.349332));
export const P=(s,h)=>poolStreet.at(s,-h);
export const pu=(s,h)=>uv(P(s,h));
export const atLane=(s,h,a=0)=>offset(poolStreet,s,-h,a);
export const whiteGate={...atLane(78,1.305,Math.PI/2),half:3.165};
const {local,center,half}=whiteGate;
let dark=false,shut=false;
export const afterDark=()=>dark;
export const gateClosed=()=>shut;
const close=([x,y])=>Math.abs(x-center[0])<10&&Math.abs(y-center[1])<10;
export function setLaneLight(index,p){
 dark=index===2;
 return settleGate(p)
}
export function settleGate(p){
 if(dark===shut)return false;
 if(p&&close(p)){
   const [x,z]=local(p);
   // The leaves sweep two quarter-circles. Keep clearance for an
   // overhanging wheel, but release the centre of the road before
   // the rider has to back out of the whole rectangular approach.
   const lateral=half-Math.abs(x);
   if(lateral> -1.16&&z> -half-1.21&&z<1.21&&Math.hypot(lateral,z)<half+1.35)return false
 }
 shut=dark;return true
}
export function leafBlocked(p,r){
 if(!close(p))return false;
 const [x,z]=local(p);
 return shut?Math.abs(x)<half+r&&Math.abs(z)<.073+r:
    Math.abs(Math.abs(x)-half)<.073+r&&z<=r&&z>=-half-r
}
const locked={name:'泳池旁白门',message:'白门夜间上锁。请沿网球场原路返回，绕行操场。'};
const dormSide={name:'泳池旁白门',message:'白门夜间上锁。往阳光餐厅方向走，可从操场绕到泳池。'};
const opening={name:'泳池旁白门',message:'请稍微远离门扇，留出开门的空间。'};
const closing={name:'泳池旁白门',message:'白门即将上锁，请先通过或退到门外。'};
export function gateNotice(p){
 if(!close(p))return;
 if(dark!==shut)return dark?closing:opening;
 if(!shut)return;
 const [x,z]=local(p);
 if(Math.abs(x)<half+.6&&Math.abs(z)<6.55)return z>0?dormSide:locked
}
