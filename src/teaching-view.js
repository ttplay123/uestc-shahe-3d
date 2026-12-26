import * as T from 'three';
import {main,south} from './places.js';
import {faculty} from './faculty-plan.js';
import {firstHall,firstUpper} from './first-plan.js';
import {shift} from './teaching-grid.js';

// Cull the outdoor scene only if *every* opening is outside the camera
// frustum or screened by an opaque wall. A view along the full 200 m
// axis, through a rear vestibule or down the open stair stays intact.
// Teaching 2's open-air court deliberately keeps the outdoor pass.
export const teachingLayer=6;
function openings(levels){
 const windows=[],walls=[];
 function opening({x,z,a,w,y,H}){
   const corners=[],bounds=new T.Box3();
   for(const sign of [-1,1]){
     const [u,v]=shift(x,z,a,sign*(w/2+.18),0),[X,Z]=main(u,v);
     for(const h of [y-.14,H+.19]){
       corners.push({x:u,z:v,h});
       bounds.expandByPoint(new T.Vector3(X,h,-Z))
     }
   }
   windows.push({corners,bounds:bounds.expandByScalar(.16)})
 }
 for(const l of levels){
   for(const d of l.doors)if(!d.internal)opening({...d,H:d.y+4.6});
   for(const f of l.walls){
     if(f.kind.endsWith('Glass')||f.kind==='window')opening(f);
     else if(!f.decor&&f.w>.8&&f.H>f.y+2.14&&['ivory','paint','stone','greyWall','exchange'].includes(f.kind)){
       walls.push({...f,c:Math.cos(f.a),s:Math.sin(f.a)})
     }
   }
 }
 return {windows,walls}
}
function blocked(w,corners,x,z,y){
 const dx=x-w.x,dz=z-w.z;
 const depth=dx*w.s+dz*w.c;
 if(Math.abs(depth)<.29)return false;
 const along=dx*w.c-dz*w.s;
 for(const p of corners){
   const u=p.x-w.x,v=p.z-w.z,d=u*w.s+v*w.c;
   if(depth*d>=0)return false;
   const t=depth/(depth-d),height=y+t*(p.h-y);
   if(height<w.y+.037||height>w.H-.037)return false;
   if(Math.abs(along+t*(u*w.c-v*w.s-along))>w.w*.5-.08)return false
 }
 return true
}

export function teachingVisibility(){
 const central=openings([faculty]),exchange=openings([firstHall,firstUpper]);
 const frustum=new T.Frustum(),matrix=new T.Matrix4();
 return camera=>{
   const {x:X,y,z:Z}=camera.position;
   if(y<.71||y>10||X< -15||X>344||Z<48||Z>254)return false;
   const [x,z]=south.axis.local([X,-Z]);
   let l,layout;
   if(x<112&&x> -112&&z<10){
     l=faculty;layout=central
   }else if(x>145&&x<207&&z>35&&z<64){
     l=y>5.42?firstUpper:firstHall;layout=exchange
   }else return false;
   const f=l.at(x,z);
   if(!f||f.shaft||f.outside||y<f.y+.2||y>f.cap-.16)return false;
   camera.updateMatrixWorld();
   frustum.setFromProjectionMatrix(matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
   for(const {bounds,corners} of layout.windows){
     if(!frustum.intersectsBox(bounds))continue;
     if(!layout.walls.some(w=>blocked(w,corners,x,z,y)))return false
   }
   return true
 }
}
