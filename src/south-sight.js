import * as T from 'three';
import {south,angle} from './places.js';

// Straight opaque sections INSIDE the measured footprints, below the
// lowest eave and behind the porches. Each screen works from either side.
// [axis of depth (0=x, 1=z), depth, left, right, top] in the main frame.
export const southScreens=[
 [1,-9.21,-108.22,108.51,16.41], [1,-3.61,-85.32,85.92,16.56],
 [1,-5.41,-30.21,30.25,21.07],
 [0,-97.18,-79.41,8.68,16.49], [0,99.14,-79.55,8.37,16.49],
 [0,166.24,36.11,70.22,15.26], [0,147.11,44.28,62.95,12.25],
 [1,51.07,143.71,206.22,12.29],
 [0,154.81,-46.25,-3.81,12.07], [0,148.65,-22.9,-3.85,24.39],
 [0,200.1,-31.8,16.12,12.07], [1,6.57,164.42,207.12,12.15],
 [1,14.05,164.66,182.49,24.34], [1,-4.62,144.36,181.76,24.22],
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
 const [i,z,left,right,top]=screen,eye=position[1-i],v=position[i]-z;
 if(Math.abs(v)<.5||Math.abs(v)>222||eyeHeight>top-.12)return;
 const range=Math.abs(v),l=(left-eye)/range,r=(right-eye)/range;
 const bottom=-eyeHeight/range,high=(top-eyeHeight)/range;
 return ({min,max})=>{
   const minD=i?min.y:min.x,maxD=i?max.y:max.x;
   const near=v>0?z-maxD:minD-z;
   if(near<.65||max.z>top+near*high||min.z<near*bottom)return false;
   const far=v>0?z-minD:maxD-z;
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
