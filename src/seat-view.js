import {angle,clamp,smooth} from './motor.js';
import {lensSpace} from './routes.js';
import {guiSpace} from './gui.js';
import {gallery,guiOutdoorBlocked} from './gui-terrace.js';
import {foodSpace} from './food-plan.js';
import {diningLens} from './video-rooms.js';
import {librarySpace} from './library-plan.js';
import {cameraCeiling,footLevel} from './walking.js';

const mix=(a,b,t)=>a+(b-a)*t;
const turn=(a,b,t)=>a+angle(b-a)*t;
const shift=(p,yaw,d)=>[p[0]+Math.sin(yaw)*d,p[1]+Math.cos(yaw)*d,...p.slice(2)];

// A seated character is *inside* the footprint of the selected chair.
// The arm may sweep above it, not through a window or a wall. The high
// library pass includes panes, piers, all full-height stacks and doors.
function sweep(p,yaw,seat){
 const max=seat.kind==='stand'?2.13:2.38;
 let length=0,limit=Infinity,clear=false;
 for(let i=1;i<=34;i++){
   const d=max*i/34,point=shift(p,yaw,-d);
   if(seat.area==='library'){
     if(!librarySpace(point,true,.118))break
   }else if(seat.area==='feng'||seat.area==='apron'){
     if(!diningLens(point,.114))break
   }else if(seat.area==='terrace'){
     if(!gallery(point)||guiOutdoorBlocked(point,.105,true))break
   }else if(seat.area==='gui'){
     if(!guiSpace(point,true,-.04,true))break
   }else if(seat.area==='xibei'){
     if(!foodSpace(point,true,-.02,true))break
   }else if(!lensSpace(point,-.047)){
     if(clear||d>(seat.kind==='booth'?.85:.59))break;
     continue
   }
   clear=true;
   const h=cameraCeiling(point);
   if(h<seat.floor+seat.h+1)break;
   limit=Math.min(limit,h);
   length=d
 }
 return {length,limit}
}

// Select one stable angle on entry. Near a wall, prefer a free side of
// the chair to zooming into the student's head or flipping every frame.
export function seatAngle(seat,from){
 let yaw=seat.yaw,best=-Infinity;
 const stand=seat.kind==='stand';
 // The 5F timber chair faces into the shower aisle. Keep the door
 // jamb and wall hooks behind the camera rather than over the face.
 if(seat.area==='dorm')return seat.yaw+Math.PI;
 for(const offset of [0,.73,-.73,1.21,-1.21,1.69,-1.69,2.21,-2.21,2.63,-2.63,Math.PI]){
   const a=seat.yaw+offset;
   const {length}=sweep(seat.p,a,seat);
   const score=Math.min(2.13,length)-Math.abs(angle(a-from))*.185-
      (stand?Math.abs(offset)*.57:Math.abs(Math.abs(offset)-.89)*.23);
   if(score>best){yaw=a;best=score}
 }
 return yaw
}

// Keep the original legal standing point throughout. The model and its
// pivot turn, settle and return together, even on a different stair tread.
export function sitDown(seat,origin,yaw,pitch,third){
 const state={seat,origin,t:0,age:0,leaving:false,look:0,
   startYaw:yaw,startPitch:pitch,startH:footLevel(origin),
   chase:seatAngle(seat,yaw),manual:0,tilt:0};
 updateSeat(state,0,third);
 return state
}
export function lookAround(state,dx,dy,third){
 state.manual=third?angle(state.manual+dx):clamp(state.manual+dx,-1.975,1.975);
 state.tilt=clamp(state.tilt+dy,-.807,.96)
}
export function updateSeat(s,dt,third){
 s.age+=dt;
 s.t=clamp(s.t+(s.leaving?-dt/.56:dt/.697),0,1);
 const {seat,t,origin,startYaw}=s;
 const f=smooth(0,.894,t),u=smooth(.01,1,t);
 s.yaw=turn(startYaw,seat.yaw,smooth(0,.721,t));
 s.point=[mix(origin[0],seat.p[0],f),mix(origin[1],seat.p[1],f),...origin.slice(2)];
 s.height=mix(s.startH,seat.floor,f);
 s.heading=turn(startYaw,(third?s.chase:seat.yaw)+s.manual,u);
 s.pitch=mix(s.startPitch,(third?-.184:-.121)+s.tilt,u);
 s.look=s.manual*u;
 s.moving=t<1||s.leaving;
 return !s.leaving||t>0
}

export function seatLens(s,third,portrait,previous,dt){
 const {point,heading,pitch,seat,t,height}=s;
 const prev=previous?.third===third&&dt>0?previous:null;
 const k=smooth(.27,.98,t),eyes=height+mix(1.55,seat.h+.808,k);
 const result={third,point,field:portrait?75:third?59:74,eye:eyes,
    tilt:pitch,incline:0,coverage:1,dist:0,changing:s.moving};
 if(!third){
   result.point=shift(point,s.yaw,.113*k);
   return result
 }
 const {length,limit}=sweep(point,heading,seat);
 const more=prev?length-prev.dist:0;
 const dist=more>.004?length-more*Math.exp(-dt*9):length;
 result.dist=dist;
 result.point=shift(point,heading,-dist);
 const far=smooth(.28,.891,dist),view=clamp(.216-pitch,-.33,1.12);
 const y=eyes-.34*far+dist*Math.tan(view);
 const cap=Math.min(limit,cameraCeiling(result.point));
 const target=Math.min(cap,Math.max(height+1.16,y));
 result.eye=prev?Math.min(cap,mix(target,prev.eye,Math.exp(-dt*17))):target;
 const down=Math.atan2(eyes-.34*far-result.eye,Math.max(.1,dist));
 result.tilt=mix(pitch,down,far);
 result.coverage=smooth(.42,.638,dist);
 result.obscured=dist<.5;
 result.changing||=length-dist>.004||Math.abs(result.eye-target)>.002;
 if(!result.changing)result.eye=target;
 return result
}
