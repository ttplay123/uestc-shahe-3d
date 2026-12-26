import {teachingAt,teachingPitch,teachingApproach} from './teaching-plan.js';
import {insideLibrary,libraryPitch} from './library-plan.js';
import {smooth} from './motor.js';
import {followCamera,groundLevel,reach,cameraCeiling,dormApproach,libraryApproach} from './walking.js';
import {tunnelLocal,levelAt,tunnel} from './passage.js';
import {inFood} from './food-plan.js';
import {stairPitch,insideDorm} from './xin3-plan.js';

// Aim along the flight, not individual edges under the two tyres.
function ridingPitch(p,yaw){
 const [u,v]=tunnelLocal(p);
 if(Math.abs(v)>tunnel.halfWidth||u<-.9||u>tunnel.len+.9)return 0;
 const side=1.42*Math.sin(yaw+tunnel.az);
 return Math.atan2(levelAt(u+side)-levelAt(u-side),2.84)
}
// Keep the viewpoint separate from the simulated feet and the student's
// animation. Only a third-person camera owns a trailing arm. A small floor
// transition (thresholds, WC platforms) must never be an eye-height step.
export function walkLens(position,yaw,pitch,third,stance,previous,dt,portrait=false,journey=false){
 const school=teachingAt(position),lib=insideLibrary(position),room=school||lib||insideDorm(position);
 const prev=dt>0&&previous?.third===third?previous:null;
 let changing=false;
 function damp(start,target,rate,tolerance=.0006){
   if(start==null||!Number.isFinite(start))return target;
   const diff=(start-target)*Math.exp(-dt*rate);
   if(Math.abs(diff)<=tolerance)return target;
   changing=true;
   return target+diff
 }
 const bike=stance.bike;
 const grade=bike?ridingPitch(position,yaw)*(third?.34:.68):room&&!journey?(school?teachingPitch(school,yaw):lib?libraryPitch(position,yaw):stairPitch(position,yaw))*(third?.82:.87):0;
 const incline=damp(prev?.incline,grade,9);
 const angle=bike&&!third?Math.max(pitch+incline,-.796):pitch+incline;
 const pace=bike?smooth(0,9,bike.speed):0;
 const boom=third?followCamera(position,yaw,angle,bike?4.7+.69*pace:reach,stance,prev,dt):null;
 const fov=bike?(third?(portrait?74:57):(portrait?84:79))+pace*5:third?(portrait?72:55)+11*Math.max(teachingApproach(position),libraryApproach(position),dormApproach(position),inFood(position)?.91:0):portrait?80:70;
 // In a confined corner even a legal camera can be INSIDE the skull.
 // Finish fading the actor before reaching the head, then ease the
 // viewpoint down to eye level. Never move the eye through the wall.
 const dist=boom?.dist??0;
 const roomForBack=smooth(.15,.78,dist);
 // A small hysteresis band prevents a flickering silhouette when
 // following a handrail. Never leave a half-transparent actor at rest.
 const obscured=dist<(prev?.obscured?.66:.555);
 const coverage=dist<=.49?0:Math.min(smooth(.49,.555,dist),damp(prev?.coverage,obscured?0:1,23,.01));
 const eyes=bike?(bike.eyeBase??bike.height-.049)+.049+1.524-.42*(1-Math.cos(bike.lean)):groundLevel(position)+stance.eye;
 const target=third?eyes+(boom.y-eyes)*roomForBack:eyes;
 const limit=boom?.limit??cameraCeiling(position);
 // Keep the requested pitch in first person. A wall or a rotating
 // character cannot steer or roll the eye. Never filter through a beam.
 const eye=Math.min(limit,damp(prev?.eye,Math.min(target,limit),third?16:24));
 const aim=third?angle+(boom.pitch-angle)*roomForBack:angle;
 const tilt=third?damp(prev?.tilt,aim,19):angle;
 const field=damp(prev?.field,fov,8,.012);
 let point=boom?.pt??position;
 if(!third&&bike){
   // Keep the horizon level while the rider shifts across the frame.
   const s=Math.sin(bike.yaw),c=Math.cos(bike.yaw),x=Math.sin(bike.lean)*1.11;
   const f=-.092+.147*smooth(-.11,-.74,angle);
   point=[position[0]+f*s+x*c,position[1]+f*c-x*s]
 }
 return {third,eye,tilt,incline,field,point,dist,coverage,obscured,
   changing:changing||!!boom?.extending}
}
