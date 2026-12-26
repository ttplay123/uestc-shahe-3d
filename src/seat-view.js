import {xin} from './places.js';
import {shopSpace} from './market-plan.js';
import {hallSpace} from './hall.js';
import {seatingMotion,sampleMotion} from './seat-motion.js';
import {angle,clamp,smooth} from './motor.js';
import {lensSpace} from './routes.js';
import {guiSpace,inAlley} from './gui.js';
import {gallery,guiOutdoorBlocked} from './gui-terrace.js';
import {foodSpace} from './food-plan.js';
import {diningLens} from './video-rooms.js';
import {teachingSpace} from './teaching-plan.js';
import {librarySpace} from './library-plan.js';
import {cameraCeiling,footLevel} from './walking.js';

const mix=(a,b,t)=>a+(b-a)*t;
const turn=(a,b,t)=>a+angle(b-a)*t;
const shift=(p,yaw,d)=>[p[0]+Math.sin(yaw)*d,p[1]+Math.cos(yaw)*d,...p.slice(2)];

// A seated character is *inside* the footprint of the selected chair.
// The arm may sweep above it, not through a window or a wall. The high
// library pass includes panes, piers, all full-height stacks and doors.
function sweep(p,yaw,seat,stop=Infinity){
 const max=seat.kind==='stand'?2.13:2.38;
 let length=0,limit=Infinity,clear=false;
 for(let i=1;i<=34;i++){
   const d=max*i/34,point=shift(p,yaw,-d);
   if(seat.area==='teaching'){
     if(!teachingSpace(point,.112,false,seat.owner))break
   }else if(seat.area==='library'){
     if(!librarySpace(point,true,.118))break
   }else if(seat.area==='feng'||seat.area==='apron'){
     if(!diningLens(point,.114))break
   }else if(seat.area==='terrace'){
     if(!gallery(point)||guiOutdoorBlocked(point,.105,true))break
   }else if(seat.area==='gui'){
     if(!guiSpace(point,true,-.04,true))break
   }else if(seat.area==='xibei'){
     if(!foodSpace(point,true,-.02,true))break
   }else if(seat.area==='market'){
     if(!shopSpace(...xin.store.local(point),.113,null,true))break
   }else if(seat.area==='hall'){
     if(!hallSpace(point,true,-.047))break
   }else if(seat.area==='alley'){
     if(!inAlley(point))break
   }else if(seat.area==='club'){
     if(xin.club.local(point)[1]<.57)break
   }else if(!lensSpace(point,-.047)){
     if(clear||d>(seat.kind==='booth'?.85:.59))break;
     continue
   }
   clear=true;
   const h=cameraCeiling(point);
   if(h<seat.floor+seat.h+1)break;
   limit=Math.min(limit,h);
   length=d;
   if(d>=stop)break
 }
 return {length,limit}
}

// A clear view of the final cushion alone isn't enough: the shortest
// turn can go through a wall while the hand is on the backrest. Score
// the actual approach and pull just once, before the first step. Never
// auto-switch sides during the animation or during its reverse.
function cameraPath(seat,plan,from){
 const start=sweep(plan.world(plan.start),from,seat).length;
 const tight=start<1.08,duration=Math.min(tight?.396:.916,plan.aligned+.327);
 const path=[],probe={seat,plan};
 const add=time=>{
   probe.time=time;sampleMotion(probe);
   path.push([probe.point,time])
 };
 for(const time of [.114,.195,.271,.354,.452,.566,.691,.812,.955])add(Math.min(time,plan.duration));
 for(const f of plan.frames){
   if(f.phase==='lower')add(f.at-.27);
   if(f.at<.932||f.phase==='settle')continue;
   const [prev,t]=path.at(-1),p=plan.world(f.p);
   if(t<.955||Math.hypot(prev[0]-p[0],prev[1]-p[1])>.077)add(f.at)
 }
 return {path,duration,tight}
}

// At a tight starting wall move away early. Long arcs still need time, so
// a carrel never forces a half-turn in the time of a small head movement.
function orbit(camera,arc,time){
 const duration=Math.max(camera.duration,Math.abs(arc)*(camera.tight?.301:.341));
 const u=clamp(time/duration,0,1);
 return mix(smooth(0,1,u),u*(2-u),camera.tight?.69:.278)
}

export function seatAngle(seat,from,plan){
 let yaw=seat.yaw,best=-Infinity;
 const stand=seat.kind==='stand',bench=seat.kind==='bench';
 // The 5F timber chair faces into the shower aisle. Keep the door
 // jamb and wall hooks behind the camera rather than over the face.
 if(seat.area==='dorm')return seat.yaw+Math.PI;
 const arcs=stand?[0,.73,-.73,1.21,-1.21]:
   bench?[Math.PI,2.21,-2.21,2.63,-2.63,1.69,-1.69,1.21,-1.21,0]:
   [0,.73,-.73,1.21,-1.21,1.49,-1.49,1.69,-1.69,1.935,-1.935,2.21,-2.21,2.63,-2.63,Math.PI];
 for(const offset of arcs){
   const a=seat.yaw+offset;
   const {length}=sweep(seat.p,a,seat);
   // Looking across the rail keeps both the hand and the chair in sight.
   const hand=plan?.entry?Math.cos(offset-plan.side*1.32)*.32:0;
   let score=Math.min(2.13,length)+hand-Math.abs(angle(a-from))*(bench?.32:.155)-
      (bench&&Math.abs(offset)<1.66?1:0)-
      (stand?Math.abs(offset)*.57:Math.abs(Math.abs(offset)-.89)*.23);
   if(length<1.34)score-=10;
   if(plan?.camera&&score>best&&!stand){
     const arc=angle(a-from);
     for(const [p,time] of plan.camera.path){
       const d=sweep(p,from+arc*orbit(plan.camera,arc,time),seat,1.72).length;
       score-=(Math.max(0,1.69-d)*.127+Math.max(0,1.17-d)*.64+Math.max(0,.77-d)*1.72)*
         (time<.28&&plan.camera.tight?.42:1);
       if(score<=best)break
     }
   }
   if(score>best){yaw=a;best=score}
 }
 return yaw
}

// Anticipate a pier, a shelf end or a window reveal instead of cutting the
// arm short in a single frame. Work in animation time so cancelling mid-pull
// retraces the same envelope. The live sweep still clips any manual orbit.
function frameArm(s){
 const {plan,startYaw,chase,seat}=s;
 const n=Math.ceil(plan.duration*(seat.kind==='bench'?13:25)),step=plan.duration/n;
 const stops=[],probe={seat,plan};
 for(let i=0;i<=n;i++){
   probe.time=i*step;sampleMotion(probe);
   const yaw=turn(startYaw,chase,orbit(plan.camera,angle(chase-startYaw),probe.time));
   const {length}=sweep(probe.point,yaw,seat);
   stops.push(length)
 }
 const speed=3.66*step;
 for(let i=n-1;i>=0;i--)stops[i]=Math.min(stops[i],stops[i+1]+speed);
 for(let i=1;i<=n;i++)stops[i]=Math.min(stops[i],stops[i-1]+(i*step<.53?speed*1.58:speed));
 return time=>{
   const f=clamp(time/step,0,n),i=Math.min(n-1,Math.floor(f));
   return mix(stops[i],stops[i+1],f-i)
 }
}

// Keep the original legal standing point throughout. The model and its
// pivot turn, settle and return together, even on a different stair tread.
export function sitDown(seat,origin,yaw,pitch,third){
 const plan=seatingMotion(seat,origin,yaw);
 if(!plan)return;
 plan.camera=cameraPath(seat,plan,yaw);
 const state={seat,origin,plan,t:0,time:0,age:0,leaving:false,look:0,
   startYaw:yaw,startPitch:pitch,startH:footLevel(origin),
   chase:seatAngle(seat,yaw,plan),manual:0,tilt:0};
 updateSeat(state,0,third);
 return state
}
export function lookAround(state,dx,dy,third){
 state.manual=third?angle(state.manual+dx):clamp(state.manual+dx,-1.975,1.975);
 state.tilt=clamp(state.tilt+dy,-.807,.96)
}
export function updateSeat(s,dt,third){
 s.age+=dt;
 const {plan,seat,startYaw}=s;
 const before=s.point;
 s.time=clamp(s.time+dt*(s.leaving?-1.246:1),0,plan.duration);
 sampleMotion(s);
 s.distance=before&&s.walking?Math.hypot(s.point[0]-before[0],s.point[1]-before[1]):0;
 const walk=smooth(0,Math.max(.15,plan.walkEnd),s.time);
 const u=orbit(plan.camera,angle(s.chase-startYaw),s.time);
 s.height=mix(s.startH,seat.floor,walk);
 s.heading=third?turn(startYaw,s.chase,u)+s.manual*u:s.yaw+s.manual*u;
 // Follow the hand in first person, then the reading surface. The
 // carrel desk faces a close wall, unlike a table in an open room.
 const desk=seat.carrel?.372:seat.desk?.184:0;
 const gaze=third?-.202:-.121-s.grasp*(plan.top<.6?.83:.601)-desk*smooth(.25,.97,s.t);
 s.pitch=mix(s.startPitch,gaze+s.tilt,u);
 s.look=s.manual*u;
 return !s.leaving||s.time>0
}

export function seatLens(s,third,portrait,previous,dt){
 const {point,heading,pitch,seat,t,height}=s;
 const prev=previous?.third===third&&dt>0?previous:null;
 const k=smooth(.205,.98,t),eyes=height+mix(1.55,seat.h+.808,k)-s.eyeDrop*(third?.41:1);
 const result={third,point,field:portrait?75:third?59:74,eye:eyes,
    tilt:pitch,incline:0,coverage:1,dist:0,changing:s.moving};
 if(!third){
   result.point=shift(point,s.yaw,.113*k+.134*s.grasp);
   return result
 }
 const {length:reach,limit}=sweep(point,heading,seat);
 let length=reach;
 if(s.moving&&seat.kind!=='stand'&&Math.abs(s.manual)<.31){
   const arm=s.arm??=frameArm(s);
   length=Math.min(reach,mix(arm(s.time),reach,smooth(.042,.31,Math.abs(s.manual))))
 }
 const more=prev?length-prev.dist:0;
 const rate=s.time<.48&&s.plan.camera.tight?15:9;
 const dist=more>.004?length-more*Math.exp(-dt*rate):length;
 result.dist=dist;
 result.point=shift(point,heading,-dist);
 const far=smooth(.29,.63,dist),view=clamp(.216-pitch,-.33,1.12);
 // In carrels, frame the hand from above instead of zooming into a
 // shoulder. Keep the upper edge clear of the ceiling and window header.
 const close=far*(1-smooth(.96,1.96,dist))*smooth(-.12,.17,view);
 const focus=eyes-.34*far-.159*close;
 const y=focus+dist*Math.tan(view)+1.08*close;
 result.field+=close*8;
 const cap=Math.min(limit,cameraCeiling(result.point));
 const target=Math.min(cap,Math.max(height+1.16,y));
 result.eye=prev?Math.min(cap,mix(target,prev.eye,Math.exp(-dt*17))):target;
 const down=Math.atan2(focus-result.eye,Math.max(.1,dist));
 result.tilt=mix(pitch,down,far);
 result.coverage=smooth(.42,.638,dist);
 result.obscured=dist<.5;
 result.changing||=length-dist>.004||Math.abs(result.eye-target)>.002;
 if(!result.changing)result.eye=target;
 return result
}
