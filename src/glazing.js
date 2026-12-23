import * as T from 'three';
import {windows} from './windows.js';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';

// One instanced sash and one pane per bay. The original UV facade stays for the skyline.
function frame(columns,main){
 const parts=[];
 const bar=(x,y,z,w,h,d)=>parts.push(new T.BoxGeometry(w,h,d).translate(x,y,z));
 for(const s of [-1,1])bar(0,s*.487,.095,1.02,.036,.16);
 for(let i=0;i<=columns;i++)bar(i/columns-.5,0,.10,i%columns?.018:.029,1,.132);
 bar(0,.19,.09,1,.024,.121);
 if(main)bar(0,-.18,.09,1,.024,.121);
 bar(0,-.519,.142,1.048,.052,.29);
 return mergeGeometries(parts)
}
export function glazing(scene,low){
 const panes=new T.MeshPhongMaterial({specular:0x8799ab,shininess:45,emissive:0xffffff,emissiveIntensity:0});
 const trim=new T.MeshLambertMaterial(),o=new T.Object3D();
 const groups=[2,3,4].map(k=>{
   const bays=windows.filter(({style})=>style!=='limestone'&&style!=='court'&&(style==='main'?3:['cafe','hall'].includes(style)?4:2)===k);
   const frames=new T.InstancedMesh(frame(k,k===3),trim,bays.length);
   const glass=new T.InstancedMesh(new T.BoxGeometry(1,1,.038).translate(0,0,.049),panes,bays.length);
   for(const m of [frames,glass]){
     m.receiveShadow=true;m.frustumCulled=false;scene.add(m)
   }
   for(const [i,b] of bays.entries()){
     const [x,y]=b.center;
     o.position.set(x,b.y,-y);o.rotation.set(0,b.az,0);o.scale.set(b.w,b.h,1);o.updateMatrix();
     b.matrix=o.matrix.clone();
     b.tint=new T.Color(['#4b626b','#3e5362','#6c8087','#485b6a','#374d59'][i%5]);
     b.light=new T.Color(i%3===1?'#f5cc8e':i%7===2?'#a9bcc6':'#262b31')
   }
   return {bays,frames,glass,colour:new T.Color(k===3?'#faf6e9':'#bcc4c3')}
 });
 const last=new T.Vector3(1e4,0,0);
 let night=0;
 panes.onBeforeCompile=s=>{
   s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>',
     '#include <emissivemap_fragment>\ntotalEmissiveRadiance*=vColor.rgb;')
 };
 function update(camera){
   if(camera.position.distanceToSquared(last)<9)return;
   last.copy(camera.position);
   const d=(low?52:88)**2;
   for(const {bays,frames,glass,colour} of groups){
     let n=0;
     for(const b of bays){
       if((b.center[0]-last.x)**2+(b.center[1]+last.z)**2+(b.y-last.y)**2>d)continue;
       frames.setMatrixAt(n,b.matrix);glass.setMatrixAt(n,b.matrix);
       frames.setColorAt(n,colour);glass.setColorAt(n,b.tint.clone().lerp(b.light,night));n++
     }
     for(const m of [frames,glass]){
       m.count=n;m.visible=n>0;m.instanceMatrix.needsUpdate=true;
       if(m.instanceColor)m.instanceColor.needsUpdate=true
     }
   }
 }
 return {update,light(v){night=v;panes.emissiveIntensity=v*.86;last.set(1e4,0,0)}}
}
