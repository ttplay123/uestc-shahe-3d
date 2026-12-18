import * as T from 'three';
import {mechanicalPlant} from './xin-plant.js';
import {gardens} from './xin-garden.js';
import {communityRoom} from './xin-community.js';
import {xinPaths} from './xin-paths.js';
import {xinFronts} from './xin-fronts.js';
import {xinEntrance} from './xin-entrance.js';
import {xinDetails} from './xin-details.js';
import {xinPortal} from './xin-portal.js';
import {xinNeighbours} from './xin-neighbours.js';
import {guiRoom} from './gui-room.js';
import {guiStreet} from './gui-street.js';
import {guiFront} from './gui-front.js';
import {guiGallery} from './gui-gallery.js';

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
 const badges=[],rims=[],mirrors=[],bricks=[];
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
 const drawKit={...kit,draw,rod,crest,disc,rims,pitch,mirrors,bricks};
 drawKit.plant=mechanicalPlant(drawKit);
 xinNeighbours(drawKit);
 const doors=guiRoom(scene,drawKit);
 guiStreet(scene,drawKit);
 guiFront(drawKit);
 guiGallery(scene,drawKit);
 xinPaths(scene,drawKit);
 xinFronts(drawKit);
 communityRoom(scene,drawKit);
 gardens(scene,drawKit);
 xinEntrance(drawKit,scene);
 xinDetails(drawKit);
 xinPortal(drawKit,scene);
 drawKit.plant.finish();
 finishBatch(bricks,new T.BoxGeometry(),brickVeneer());
 finishBatch(badges,new T.CircleGeometry(1,24),new T.MeshLambertMaterial(),false);
 finishBatch(rims,new T.TorusGeometry(1,.071,5,18),new T.MeshLambertMaterial(),false);
 finishBatch(mirrors,new T.BoxGeometry(),new T.MeshPhongMaterial({
   color:'#edf4f7',envMap:kit.reflection,reflectivity:.59,shininess:63,
   combine:T.MixOperation,transparent:true,opacity:.72,depthWrite:false
 }),false);
 return doors
}

// One generated running-bond texture, tiled in metres on every wall. Keep
// the courses the same size on the broad gable and the window mullions.
function brickVeneer(){
 const c=document.createElement('canvas').getContext('2d');
 c.canvas.width=c.canvas.height=512;
 c.fillStyle='#b7a89d';c.fillRect(0,0,512,512);
 for(let j=0;j<48;j++)for(let i=-1;i<16;i++){
   const x=32*i+(j%2)*16,y=j*512/48;
   const v=Math.round(Math.sin(i*26.7+j*49.25)*11+Math.sin(j*78-i*23.9)*7);
   c.fillStyle='rgb('+(202+v)+','+(124+v)+','+(100+v)+')';
   c.fillRect(x+.5,y+.5,31.07,9.72);
   c.fillStyle='#542a2447';c.fillRect(x,y+.5,31,.93)
 }
 const map=new T.CanvasTexture(c.canvas);
 map.colorSpace=T.SRGBColorSpace;map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=4;
 const m=new T.MeshLambertMaterial({map});
 m.onBeforeCompile=shader=>{
   shader.vertexShader=shader.vertexShader.replace('#include <uv_vertex>',`
     #include <uv_vertex>
     vec3 dims=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
     vMapUv=uv*vec2(abs(normal.x)>.5?dims.z:dims.x,abs(normal.y)>.5?dims.z:dims.y)/3.84;
   `)
 };
 return m
}
