import {clamp} from './motor.js';
import {followCamera,groundLevel,reach,cameraCeiling,dormApproach} from './walking.js';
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
 const grade=room&&!journey?stairPitch(position,yaw)*(third?.82:.48):0;
 const incline=damp(prev?.incline,grade,9);
 const angle=pitch+incline;
 const boom=third?followCamera(position,yaw,angle,reach,stance,prev,dt):null;
 const fov=third?(portrait?72:55)+11*dormApproach(position):portrait?80:70;
 const target=boom?.y??groundLevel(position)+stance.eye;
 const limit=boom?.limit??cameraCeiling(position);
 // Keep the requested pitch in first person. A wall or a rotating
 // character cannot steer or roll the eye. Never filter through a beam.
 const eye=Math.min(limit,damp(prev?.eye,Math.min(target,limit),third?16:24));
 const tilt=third?damp(prev?.tilt,boom.pitch,19):angle;
 const field=damp(prev?.field,fov,8,.012);
 return {third,eye,tilt,incline,field,point:boom?.pt??position,dist:boom?.dist??0,
   changing:changing||!!boom?.extending}
}
