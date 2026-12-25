import {bindChair} from './chair-rig.js';
import * as T from 'three';
import {Reflector} from 'three/examples/jsm/objects/Reflector.js';
import {plan as P,home,ends,storey,dormAt,insideDorm,floorOf} from './xin3-plan.js';
import {makeKit,dormRenderLayer,F} from './xin3-kit.js';
import {outerWalls,circulation} from './xin3-hall.js';
import {stairs,stairFacade} from './xin3-stairs.js';
import {wetArea,sinkMirror,screens,movingPartitions} from './xin3-wet.js';

const upper=P.floors,clamp=n=>Math.max(1,Math.min(upper,n));
const hallMirror={x:1.45,z:P.top+.158,w:1.563,h:1.862,y:1.273,az:0};
const local=p=>p&&home.local(p);

// A single reusable reflection target for the entrance and both washrooms
// on all six floors. Dorm geometry, lights and the third-person avatar are
// on layer 3. The rest of the campus is never drawn in this second pass.
function sharedMirror(root,low){
 let pane;
 const target=new T.Vector3(),back=new T.Vector3();
 return (camera,x,v,n,walk)=>{
   if(pane)pane.visible=false;
   if(!walk||!n)return;
   const side=ends.find(e=>e.D(x)<3.258&&v<P.top+.5);
   const m=side?sinkMirror(side):n===1&&Math.abs(x-1.45)<3.28&&v>P.top&&v<2?hallMirror:null;
   if(!m)return;
   const eye=camera.position;
   const [wx,wz]=home.at(m.x,m.z);
   target.set(wx,storey(n)+m.y,-wz).sub(eye);
   camera.getWorldDirection(back);
   if(target.dot(back)<-m.w*.42)return;
   if(!pane){
     const size=low?256:512;
     pane=new Reflector(new T.PlaneGeometry(1,1),{color:0x919b9c,textureWidth:size,textureHeight:size,multisample:0,clipBias:.00012});
     pane.getRenderTarget().texture.type=T.UnsignedByteType;
     pane.camera.layers.set(dormRenderLayer);
     pane.layers.enable(dormRenderLayer);
     pane.name='欣3 · 镜面';
     root.add(pane)
   }
   pane.position.set(m.x,storey(n)+m.y,m.z);
   pane.rotation.y=m.az;pane.scale.set(m.w,m.h,1);
   pane.visible=true
 }
}

export function xin3Building(scene,low){
 const root=new T.Group(),kit=makeKit(low),mirror=sharedMirror(root,low);
 root.name='欣苑 3 栋';
 root.position.set(home.center[0],0,-home.center[1]);root.rotation.y=home.az;scene.add(root);
 const floors=Array.from({length:upper},(_,i)=>{
   const n=i+1,level=new T.Group();
   level.position.y=storey(n);level.name='欣3 · '+n+'楼';root.add(level);
   const skin=kit.batch(level,'外墙与花窗'),back=kit.batch(level,'远景窗底');
   outerWalls(skin,n,back);
   for(const end of ends){
     stairFacade(skin,end.stairs,n);
     back.box(end.stairs,P.back+.181,1.58,3.372,3.17,.045,'#4c5759',F.privacy)
   }
   skin.finish();const blind=back.finish();
   let hall;
   const landings=[],wet=[];
   return (open,adjacent,x,v,eye,p)=>{
     if(open&&!hall){
       const d=kit.batch(level,'大厅与走廊');
       circulation(d,n);hall=d.finish()
     }
     blind.visible=!open;
     if(hall)hall.visible=open;
     for(const [i,e] of ends.entries()){
       const near=adjacent&&Math.abs(x-e.stairs)<(low?15:21)&&v<6;
       if(near&&!landings[i]){
         const d=kit.batch(level,e.left?'左楼梯':'右楼梯');
         stairs(d,n,e);landings[i]=d.finish()
       }
       if(landings[i])landings[i].visible=near;
       const here=open&&e.D(x)<(low?13:19)&&v<5;
       if(here&&!wet[i]){
         const d=kit.batch(level,e.left?'左侧卫浴':'右侧卫浴');
         const chair=wetArea(d,n,e),room=d.finish();
         if(chair){
           const {item,move}=chair;
           bindChair(root,dormAt(item.x,item.v,n),(dx,dz)=>move(dx,dz,0))
         }
         wet[i]={room,animate:screens(room,e),panels:movingPartitions(kit,room,n,e)}
       }
       if(wet[i]){
         wet[i].room.visible=here;
         if(here){wet[i].panels();wet[i].animate(p,eye)}
       }
     }
   }
 });
 let person=null,visitor=null,wasNear=false;
 function update(camera){
   const {x,y,z}=camera.position;
   const d2=(x-home.center[0])**2+(z+home.center[1])**2;
   const close=d2<(wasNear?70:65)**2&&y<25;
   if(!close&&!wasNear)return;
   wasNear=close;
   const point=[x,-z],eye=local(point),[u,v]=eye;
   const indoor=!!person&&insideDorm(person);
   const n=indoor?Math.max(1,floorOf(person)):clamp(Math.round((y-2.18)/P.rise)+1);
   const eyeFloor=clamp(Math.round((y-2.18)/P.rise)+1);
   const through=close&&(indoor||u>P.left-10&&u<P.right+10&&v>P.back-12&&v<22);
   for(let i=0;i<upper;i++){
     const current=through&&(n===i+1||eyeFloor===i+1||!indoor&&i===0);
     const adjacent=through&&(current||Math.abs(i+1-n)<=1||Math.abs(i+1-eyeFloor)<=1);
     const lookingThrough=adjacent&&indoor&&v<P.top+2.35&&ends.some(e=>Math.abs(u-e.stairs)<2.24);
     floors[i](current||lookingThrough,adjacent,u,v,eye,visitor)
   }
   const approach=person&&Math.abs(u)<1.67&&v>=0&&v<2;
   mirror(camera,u,v,eyeFloor,indoor||approach)
 }
 return {
   doors(p){person=p;visitor=p&&insideDorm(p)?local(p):null},
   update,
   apply(night){kit.night.value=night}
 }
}
