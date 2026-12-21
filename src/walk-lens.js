import {smooth} from './motor.js';
import {followCamera,groundLevel,reach,cameraCeiling,dormApproach} from './walking.js';
import {inFood} from './food-plan.js';
import {stairPitch,insideDorm} from './xin3-plan.js';

// Keep the viewpoint separate from the simulated feet and the student's
// animation. Only a third-person camera owns a trailing arm. A small floor
// transition (thresholds, WC platforms) must never be an eye-height step.
export function walkLens(position,yaw,pitch,third,stance,previous,dt,portrait=false,journey=false){
 const room=insideDorm(position);
 const prev=dt>0&&previous?.third===third?previous:null;
 let changing=false;
 function damp(start,target,rate,tolerance=.0006){
   if(start==null||!Number.isFinite(start))return target;
   const diff=(start-target)*Math.exp(-dt*rate);
   if(Math.abs(diff)<=tolerance)return target;
   changing=true;
   return target+diff
 }
 const grade=room&&!journey?stairPitch(position,yaw)*(third?.82:.87):0;
 const incline=damp(prev?.incline,grade,9);
 const angle=pitch+incline;
 const boom=third?followCamera(position,yaw,angle,reach,stance,prev,dt):null;
 const fov=third?(portrait?72:55)+11*Math.max(dormApproach(position),inFood(position)?.91:0):portrait?80:70;
 // In a confined corner even a legal camera can be INSIDE the skull.
 // Finish fading the actor before reaching the head, then ease the
 // viewpoint down to eye level. Never move the eye through the wall.
 const dist=boom?.dist??0;
 const roomForBack=smooth(.15,.78,dist);
 // A small hysteresis band prevents a flickering silhouette when
 // following a handrail. Never leave a half-transparent actor at rest.
 const obscured=dist<(prev?.obscured?.66:.555);
 const coverage=dist<=.49?0:Math.min(smooth(.49,.555,dist),damp(prev?.coverage,obscured?0:1,23,.01));
 const eyes=groundLevel(position)+stance.eye;
 const target=third?eyes+(boom.y-eyes)*roomForBack:eyes;
 const limit=boom?.limit??cameraCeiling(position);
 // Keep the requested pitch in first person. A wall or a rotating
 // character cannot steer or roll the eye. Never filter through a beam.
 const eye=Math.min(limit,damp(prev?.eye,Math.min(target,limit),third?16:24));
 const aim=third?angle+(boom.pitch-angle)*roomForBack:angle;
 const tilt=third?damp(prev?.tilt,aim,19):angle;
 const field=damp(prev?.field,fov,8,.012);
 return {third,eye,tilt,incline,field,point:boom?.pt??position,dist,coverage,obscured,
   changing:changing||!!boom?.extending}
}
