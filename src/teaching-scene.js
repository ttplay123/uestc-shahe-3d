import * as T from 'three';
import {main,angle,south} from './places.js';
import {unpackLibrary} from './library-mesh.js';
import {teachingLevels} from './teaching-plan.js';
import {teachingLayer} from './teaching-view.js';
import {design} from './teaching-design.js';
import {teachingMaterials} from './teaching-material.js';
import {populate} from './teaching-batches.js';

// A single low-resolution reflection of the current building only.
// The camera and its clip height follow the nearest occupied deck. The
// contribution fades through a stairwell or crossing an exterior sill.
// Touch devices have the same baked light pools with no extra scene pass.
function floorMirror(root,uniforms,low){
 const camera=new T.PerspectiveCamera(),forward=new T.Vector3();
 const {reflectionVP,reflection,reflected,plane}=uniforms;
 const target=low?null:new T.WebGLRenderTarget(576,352,{
   generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,magFilter:T.LinearFilter,
   type:T.UnsignedByteType,depthBuffer:true,stencilBuffer:false
 });
 // Output to a linear target has a different GL program from direct
 // display. Compile both while the player's loading screen is active.
 function prepare(renderer,prime){
   if(!target)return;
   const saved=renderer.getRenderTarget();
   try{
     renderer.setRenderTarget(target);
     return renderer.compileAsync(root,camera).then(()=>prime(root))
   }finally{
     renderer.setRenderTarget(saved)
   }
 }
 function render(renderer,eye,flying,x,z){
   const h=eye.position.y;
   plane.value.y=0;
   if(low||flying||h>10.112||h<.429||x< -111||x>209||z< -81||z>65)return;
   const region=x<120?0:z<25?3:h>5.566?2:1;
   const level=teachingLevels[region],f=level.at(x,z);
   if(!f||f.outside||f.shaft||f.ramp||f.material==='yard')return;
   const y=f.step?(f.step.Y+f.y)*.5:f.y;
   const strength=T.MathUtils.smoothstep(h-y,.069,.474)*(1-T.MathUtils.smoothstep(h-y,3.25,4.377));
   if(strength<=0)return;
   camera.position.copy(eye.position);camera.position.y=2*y-h;
   forward.set(0,0,-1).applyQuaternion(eye.quaternion);forward.y*=-1;
   camera.up.set(0,1,0).applyQuaternion(eye.quaternion);camera.up.y*=-1;
   camera.lookAt(forward.add(camera.position));
   camera.updateMatrixWorld(true);
   camera.near=eye.near;camera.far=eye.far;
   camera.projectionMatrix.copy(eye.projectionMatrix);
   camera.projectionMatrix.elements[0]*=.873;
   camera.projectionMatrix.elements[5]*=.873;
   reflectionVP.value.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
   plane.value.x=y;
   reflected.value=1;reflection.value=null;
   const old=renderer.getRenderTarget(),needs=renderer.shadowMap.needsUpdate;
   try{
     renderer.shadowMap.needsUpdate=false;
     renderer.setRenderTarget(target);
     renderer.render(root,camera)
   }finally{
     renderer.setRenderTarget(old);
     renderer.shadowMap.needsUpdate=needs;
     reflected.value=0
   }
   reflection.value=target.texture;
   plane.value.y=strength
 }
 return {prepare,render}
}
export async function teachingInterior(scene,low,images){
 const root=new T.Group(),origin=main(0,0);
 root.name='主楼 · 第一教学楼 · 第二教学楼';
 root.position.set(origin[0],0,-origin[1]);
 root.rotation.y=angle;
 scene.add(root);root.updateMatrixWorld(true);
 const ready=teachingMaterials(low,images),parts=unpackLibrary(__TEACHING_MESH__);
 const records=teachingLevels.map(design),materials=await ready;
 const zones=records.flatMap(record=>populate(root,record,materials,parts));
 root.traverse(o=>o.layers.enable(teachingLayer));
 const mirror=floorMirror(root,materials.uniforms,low);
 function update(camera,renderer,flying){
   const [x,z]=south.axis.local([camera.position.x,-camera.position.z]),h=camera.position.y;
   const here=x>135&&x<212&&z<67&&z> -50&&h<11;
   const first=here&&z>=25;
   const main=x<118&&x> -117&&z> -84&&z<10&&h<6;
   for(const {k,container,details,id} of zones){
     let distant=false;
     if(id==='A51'){
       // Shelled doors remain visible from all streets, including
       // through the garden and all the way along the central axis.
       const end=k.endsWith('端'),u=k==='中'?0:(k.startsWith('西')?-1:1)*(end?100:54);
       const distance=Math.hypot(Math.max(0,Math.abs(x-u)-(end?14:k==='中'?14:51)),Math.max(0,Math.abs(z+(end?35:9))-(end?47:12)),h-3);
       container.visible=main||distance<285;
       distant=distance>78&&!main
     }else{
       const distance=Math.hypot(x-176,z-(id==='A54'?48:-14),h-5);
       container.visible=distance<318;
       distant=distance>92&&!(id==='A54'?first:here&&!first)
     }
     if(container.visible)for(const mesh of details)mesh.visible=!distant
   }
   if(renderer)mirror.render(renderer,camera,flying,x,z)
 }
 return {update,prepare:mirror.prepare,apply(value){materials.uniforms.night.value=value}}
}
