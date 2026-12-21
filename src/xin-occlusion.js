import * as T from 'three';
import {xin} from './places.js';

// An opaque stretch of a facade hides objects behind it, even if the camera
// sees sky or the next lane around one end. The margins stay inside the
// surveyed walls. No screen-size cutoffs, near/far changes or depth tricks.
const screens=[
 [xin.home,-27.5,27.5,15],[xin.one,-27.5,27.5,15],[xin.two,-27.5,27.5,15],
 [xin.backs[0],-27.5,27.5,15],[xin.backs[1],-29,29,13],
 [xin.store,-11.95,3.7,16],[xin.sign,-6.3,35.5,16]
];

// The four planes run through the eye and the edges of the wall.
// Distances are measured in wall coordinates, with +v towards the viewer.
// Leave 24 m of depth behind each face: this also preserves the entire
// interior seen through the shop opening and the glass beside it.
export function wallVolume([f,left,right,top],eye,range=69,side=26){
 const c=Math.cos(f.az),s=Math.sin(f.az),[a,b]=f.center;
 const [u,v]=f.local([eye.x,-eye.z]),y=eye.y;
 if(v<=.14||v>range||u<left-side||u>right+side)return;
 const l=left-u,r=u-right,low=-y,high=y-top;
 const L=Math.hypot(l,v),R=Math.hypot(r,v),B=Math.hypot(low,v),H=Math.hypot(high,v);
 return ({center:p,radius:d})=>{
   const dx=p.x-a,dz=p.z+b,z=dx*s+dz*c;
   if(z+d>=-24)return false;
   const x=dx*c-dz*s;
   return v*(x-left)+z*l>L*d&&v*(right-x)+z*r>R*d&&
      v*(top-p.y)+z*high>H*d&&v*p.y+z*low>B*d
 }
}

// Consider only static, top-level scenery. Movable groups, variable-count
// foliage, lights, camera helpers, and the map overlays are never affected.
// Each object is put back immediately, including after a failed GL draw.
export function xinyuanOcclusion(scene,extraWalls){
 const items=scene.children.filter(o=>o.isMesh&&o.frustumCulled&&!o.children.length&&
    !o.isSkinnedMesh&&(!o.isInstancedMesh||o.count===o.instanceMatrix.count));
 const hidden=[],sphere=new T.Sphere();
 function conceal(eye){
   const housing=eye.x<=-255&&eye.x>=-446&&eye.z>=53&&eye.z<=220&&eye.y>=.8&&eye.y<=5.7;
   const walls=extraWalls?.(eye)||[];
   if(housing)for(const screen of screens){
     const test=wallVolume(screen,eye);
     if(test)walls.push(test)
   }
   if(!walls.length)return;
   for(const o of items){
     if(!o.visible)continue;
     const bound=o.isInstancedMesh?o.boundingSphere:o.geometry.boundingSphere;
     if(!bound)continue;
     sphere.copy(bound).applyMatrix4(o.matrixWorld);
     for(const behind of walls)if(behind(sphere,o)){
       o.visible=false;hidden.push(o);break
     }
   }
 }
 function restore(){
   for(const object of hidden)object.visible=true;
   hidden.length=0
 }
 return {conceal,restore}
}
