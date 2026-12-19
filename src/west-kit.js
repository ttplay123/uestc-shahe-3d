import * as T from 'three';
import {foliage} from './xin-leaves.js';
import {prng} from './architecture.js';

// Granite, brushed paving and rain-streaked cladding. Generate a single
// small atlas for all of the instanced stone in this part of the street.
function granite(){
 const size=512,rand=prng(5791),c=document.createElement('canvas').getContext('2d',{willReadFrequently:true});
 c.canvas.width=c.canvas.height=size;
 c.fillStyle='#e4e3df';c.fillRect(0,0,size,size);
 for(let k=0;k<177;k++){
   const x=rand()*size,y=rand()*size,r=rand()*66+3;
   const blend=c.createRadialGradient(x,y,.01,x,y,r);
   blend.addColorStop(0,k%2?'#8d806823':'#55595113');blend.addColorStop(1,'#cec9b800');
   c.fillStyle=blend;c.fillRect(x-r,y-r,r*2,r*2)
 }
 for(let k=0;k<600;k++){
   const x=rand()*size,h=rand()*210;
   const streak=c.createLinearGradient(0,0,0,h);
   streak.addColorStop(0,'#47392b0c');streak.addColorStop(1,'#56473800');
   c.fillStyle=streak;c.fillRect(x,0,rand()*4+.31,h)
 }
 const img=c.getImageData(0,0,size,size);
 for(let k=0;k<img.data.length;k+=4){
   const v=(rand()-.46)*52-(rand()>.94?rand()*78:0);
   for(let j=0;j<3;j++)img.data[k+j]+=v
 }
 c.putImageData(img,0,0);
 const tex=new T.CanvasTexture(c.canvas);
 tex.colorSpace=T.SRGBColorSpace;tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=4;
 const mat=new T.MeshLambertMaterial({map:tex});
 mat.onBeforeCompile=shader=>{
   shader.vertexShader=shader.vertexShader.replace('#include <uv_vertex>',`
     #include <uv_vertex>
     vec3 size=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
     vec2 panel=abs(normal.y)>.5?size.xz:(abs(normal.x)>.5?size.zy:size.xy);
     vMapUv=vec2(uv.x,uv.y-1.)*panel/2.62;
   `)
 };
 return mat
}
export function kitForWest(kit){
 const {boxes,plane,low,reflection,finishBatch,localBatches}=kit;
 const stone=[],tubes=[],caps=[],glass=[],clear=[],shrubs=[],spheres=[],blooms=[],sprigs=[],sprays=[];
 const o=new T.Object3D(),up=new T.Vector3(0,1,0),rng=prng(31271);
 const draw=f=>plane(f.center||f.from,f.az);
 const point=(f,[x,z,y])=>{const [a,b]=f.at(x,z);return new T.Vector3(a,y,-b)};
 function save(batch,tint){
   o.updateMatrix();batch.push([o.matrix.clone(),new T.Color(tint)])
 }
 function rod(f,p,q,width,tint,list=tubes,depth=width){
   const a=point(f,p),b=point(f,q);
   o.position.lerpVectors(a,b,.5);
   o.scale.set(width,a.distanceTo(b),depth);
   o.quaternion.setFromUnitVectors(up,b.sub(a).normalize());
   save(list,tint)
 }
 // Sheared along its local X axis. Its vertical ends meet both landings
 // exactly, even where two consecutive spans have different grades.
 function incline(f,a,b,z,y,Y,h,d,tint,list=boxes){
   const m=new T.Matrix4().makeRotationY(f.az),[x,v]=f.at((a+b)/2,z);
   m.multiply(new T.Matrix4().set(b-a,0,0,0,Y-y,h,0,0,0,0,d,0,0,0,0,1));
   m.setPosition(x,(y+Y)/2,-v);list.push([m,new T.Color(tint)])
 }
 function oval(f,x,z,y,rx,ry,rz,tint,list=spheres){
   o.position.copy(point(f,[x,z,y]));o.rotation.set(0,f.az,0);
   o.scale.set(rx,ry,rz);save(list,tint)
 }
 function tuft(f,x,z,y,r,h,d,tint,flowers){
   oval(f,x,z,y,r,h,d,tint,shrubs);
   const n=Math.ceil((low?16:37)*Math.max(.46,Math.sqrt(r*d)));
   for(let i=0;i<n;i++){
     const a=rng()*Math.PI*2,u=rng()*1.71-.71,m=Math.sqrt(1-u*u);
     const s=1+rng()*.06;
     const pt=[x+r*s*Math.cos(a)*m,z+d*s*Math.sin(a)*m,y+h*s*u];
     o.position.copy(point(f,pt));o.rotation.set(rng()*3,rng()*6.28,rng()*3);
     const l=.041+.101*rng();
     o.scale.set(l,l*.38,l*.72);
     save(sprigs,new T.Color(tint).multiplyScalar(1.04+rng()*.83));
     if(flowers&&u>0&&rng()>.46){
       o.scale.set(.038,.031,.038);
       save(blooms,flowers[(rng()*flowers.length)|0])
     }
   }
 }
 // Fine details have no shadow contribution. Shrink them smoothly as
 // they go below a pixel, then stop submitting whole cells. Large shrubs,
 // coloured crowns, rails and all structural geometry remain at any range.
 const fine=[];
 function detailBatches(list,geometry,mat,near,far){
   const compile=mat.onBeforeCompile;
   mat.customProgramCacheKey=()=>'west-detail-'+near+'-'+far;
   mat.onBeforeCompile=(s,renderer)=>{
     compile.call(mat,s,renderer);
     s.vertexShader=s.vertexShader.replace('#include <project_vertex>',`
       transformed *= 1. - smoothstep(${near}.0,${far}.0,distance(cameraPosition,instanceMatrix[3].xyz));
       #include <project_vertex>
     `)
   };
   localBatches(list,geometry,mat,false,54,mesh=>{
     mesh.computeBoundingSphere();
     const {center,radius}=mesh.boundingSphere;
     fine.push({mesh,center,limit:(far+radius)**2})
   })
 }
 function update(camera){
   for(const {mesh,center,limit} of fine)mesh.visible=camera.position.distanceToSquared(center)<limit
 }
 function finish(){
   const flat=new T.MeshLambertMaterial(),unit=new T.BoxGeometry();
   localBatches(stone,unit,granite(),true,94);
   localBatches(tubes,new T.CylinderGeometry(.5,.5,1,low?6:9,1,true),flat,true,88);
   finishBatch(caps,new T.CylinderGeometry(.5,.5,1,low?10:16),flat);
   finishBatch(glass,unit,new T.MeshPhongMaterial({envMap:reflection,reflectivity:.32,shininess:52,combine:T.MixOperation}),false);
   finishBatch(clear,unit,new T.MeshPhongMaterial({envMap:reflection,reflectivity:.34,shininess:79,combine:T.MixOperation,
    transparent:true,opacity:.31,depthWrite:false}),false);
   finishBatch(spheres,new T.SphereGeometry(1,low?10:16,low?7:10),flat);
   localBatches(shrubs,new T.IcosahedronGeometry(1,low?0:1),foliage(kit.leaf),false,79);
   detailBatches(sprigs,new T.OctahedronGeometry(),new T.MeshLambertMaterial(),low?23:38,low?44:69);
   detailBatches(blooms,new T.IcosahedronGeometry(1,0),new T.MeshLambertMaterial(),68,120)
 }
 return {...kit,draw,rod,oval,tuft,incline,stone,tubes,caps,glass,clear,shrubs,spheres,blooms,sprigs,sprays,detailBatches,update,finish}
}
