import * as T from 'three';
import {xinPaths} from './xin-paths.js';
import {xinFronts} from './xin-fronts.js';
import {xinEntrance} from './xin-entrance.js';
import {xinDetails} from './xin-details.js';
import {xinPortal} from './xin-portal.js';

export function buildXinyuan(scene,kit){
 const {plane,boxes,finishBatch}=kit;
 const axis=new T.Vector3(0,1,0),object=new T.Object3D();
 const vec=(f,[x,z,y])=>{const [a,b]=f.at(x,z);return new T.Vector3(a,y,-b)};
 const draw=f=>plane(f.center,f.az);
 function pitch(f,x,v,y,w,h,d,incline,color){
   object.position.copy(vec(f,[x,v,y]));
   object.rotation.set(0,f.az,incline,'YXZ');
   object.scale.set(w,h,d);object.updateMatrix();
   boxes.push([object.matrix.clone(),new T.Color(color)])
 }
 // Raked handrails, canopy ribs and rods use the same instance buffers as the facade.
 function rod(face,start,end,w,color,depth=w,list=boxes){
   const a=vec(face,start),b=vec(face,end);
   object.position.lerpVectors(a,b,.5);
   object.scale.set(w,a.distanceTo(b),depth);
   object.quaternion.setFromUnitVectors(axis,b.sub(a).normalize());
   object.updateMatrix();
   list.push([object.matrix.clone(),new T.Color(color)])
 }
 const badges=[],rims=[],mirrors=[];
 function disc(f,x,v,h,r,color,list=badges){
   const [a,b]=f.at(x,v);
   object.position.set(a,h,-b);object.scale.set(r,r,r);
   object.rotation.set(0,f.az,0);object.updateMatrix();
   list.push([object.matrix.clone(),new T.Color(color)])
 }
 function crest(f,x,v,h,r){
   disc(f,x,v,h,r,'#174a70');disc(f,x,v+.015,h,r*.92,'#f7f3dc');
   disc(f,x,v+.02,h,r*.88,'#285887');disc(f,x,v+.03,h,r*.64,'#ebe9d7');
   const q=draw(f);
   for(let i=-2;i<=2;i++){
     q(x+i*r*.17,v+.045,h-r*.04,r*.092,r*(.84-Math.abs(i)*.23),.014,'#295a86')
   }
 }
 const drawKit={...kit,draw,rod,crest,disc,rims,pitch,mirrors};
 xinPaths(scene,drawKit);
 xinFronts(drawKit);
 xinEntrance(drawKit,scene);
 xinDetails(drawKit);
 xinPortal(drawKit,scene);
 finishBatch(badges,new T.CircleGeometry(1,24),new T.MeshLambertMaterial(),false);
 finishBatch(rims,new T.TorusGeometry(1,.071,5,18),new T.MeshLambertMaterial(),false);
 finishBatch(mirrors,new T.BoxGeometry(),new T.MeshPhongMaterial({
   color:'#edf4f7',envMap:kit.reflection,reflectivity:.59,shininess:63,
   combine:T.MixOperation,transparent:true,opacity:.72,depthWrite:false
 }),false)
}
