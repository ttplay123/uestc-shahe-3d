import {smooth} from './motor.js';

// The same tilt is a useful facade view from nearby, but exposes several
// blocks of scenery outside the survey from the opening panorama.
// Bound the orbit about its target. Clamping Y alone changes the radius
// and can leave the camera pointing above the target until the next drag.
export function overviewTilt(distance,aspect){
 const phone=smooth(1.14,.62,aspect);
 const low=-10.44+14.44*smooth(93,156,distance);
 const mid=3*smooth(156,193,distance);
 const far=(6+4*phone)*smooth(179,275,distance);
 return (low+mid+far+6*smooth(315,625,distance))*Math.PI/180
}
export function frameOverview(camera,target){
 const p=camera.position,x=p.x-target.x,z=p.z-target.z;
 const r=p.distanceTo(target);
 const min=Math.max(1.4,target.y+r*Math.sin(overviewTilt(r,camera.aspect)));
 if(p.y>=min-1e-7)return false;
 const height=min-target.y,len=Math.hypot(x,z);
 if(len>1e-8&&r>Math.abs(height)){
   const k=Math.sqrt((r-height)*(r+height))/len;
   p.x=target.x+k*x;p.z=target.z+k*z
 }
 p.y=min;
 camera.lookAt(target);camera.updateMatrixWorld();
 return true
}
