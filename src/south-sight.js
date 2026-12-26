import * as T from 'three';
import {south,angle} from './places.js';

// Straight opaque sections INSIDE the measured footprints, below the
// lowest eave and behind the porches. Each screen works from either side.
// [axis of depth (0=x, 1=z), depth, left, right, top, bottom] in the main frame.
export const southScreens=[
 [1,-9.21,-108.22,108.51,16.41,5.55], [1,-3.61,-85.32,85.92,16.56,5.55],
 [1,-5.41,-30.21,30.25,21.07,5.55],
 [0,-97.18,-79.41,8.68,16.49,4.72], [0,99.14,-79.55,8.37,16.49,4.72],
 // Only the sealed back of the auditorium blocks the ground view.
 [1,61.07,172.51,206.22,10.27],
 [0,154.81,-46.25,-3.81,12.07,4.65], [0,148.65,-22.9,-3.85,24.39,4.65],
 [0,200.1,-31.8,16.12,12.07,4.65], [1,6.57,164.42,207.12,12.15,4.65],
 [1,14.05,164.66,182.49,24.34,4.65], [1,-4.62,144.36,181.76,24.22,4.65],
 [0,-183.65,-68.85,-5.53,16.84], [0,-152.1,11.65,24.51,33.42],
 [0,-161.24,11.91,53.52,15.07], [1,51.17,-216.12,-158.89,15.07]
];

const [cx,cy]=south.axis.center;
const c=Math.cos(angle),s=Math.sin(angle);
const worldToStreet=new T.Matrix4().set(
 c,0,-s,-c*cx-s*cy,
 s,0, c,-s*cx+c*cy,
 0,1, 0,0,
 0,0, 0,1
);
const local=new T.Matrix4(),bounds=new WeakMap();
function streetBounds(mesh){
 const cached=bounds.get(mesh);
 if(cached&&cached.world.equals(mesh.matrixWorld))return cached.box;
 const source=mesh.isInstancedMesh?mesh:mesh.geometry;
 if(!source.boundingBox)source.computeBoundingBox();
 const box=source.boundingBox.clone().applyMatrix4(local.multiplyMatrices(worldToStreet,mesh.matrixWorld));
 bounds.set(mesh,{box,world:mesh.matrixWorld.clone()});
 return box
}

// A wide, low batch often has an enormous bounding sphere. Project the
// conservative box instead. All eight corners must be behind the SAME
// solid wall. Evaluate each linear inequality at its least favourable end.
export function volume(screen,position,eyeHeight){
 const [i,z,left,right,top,base=0]=screen,eye=position[1-i],v=position[i]-z;
 if(Math.abs(v)<.5||Math.abs(v)>222||eyeHeight>top-.12)return;
 const range=Math.abs(v),l=(left-eye)/range,r=(right-eye)/range;
 const bottom=(base-eyeHeight)/range,high=(top-eyeHeight)/range;
 return ({min,max})=>{
   const minD=i?min.y:min.x,maxD=i?max.y:max.x;
   const near=v>0?z-maxD:minD-z;
   const far=v>0?z-minD:maxD-z;
   if(near<.65||max.z>top+near*high||min.z<base+(bottom>0?far:near)*bottom)return false;
   return (i?min.x:min.y)>left+l*(l>0?far:near)&&
          (i?max.x:max.y)<right+r*(r>0?near:far)
 }
}
export function southSight(eye){
 if(eye.y<.68||eye.y>11)return;
 const position=south.axis.local([eye.x,-eye.z]),[x,z]=position;
 if(x< -191||x>215||z< -82||z>124)return;
 const tests=southScreens.map(w=>volume(w,position,eye.y)).filter(Boolean);
 return [(_sphere,mesh)=>{
   const box=streetBounds(mesh);
   for(const behind of tests)if(behind(box))return true;
   return false
 }]
}
