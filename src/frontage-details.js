import * as T from 'three';
import {streetGeometry} from './street-mesh.js';
import {basis} from './places.js';
import {uv} from './north-grid.js';

// Layout in the local frame of each real aperture. Anchor the downspouts
// between adjacent openings in the same floor stack. Never continue a
// vertical run through a surveyed door or an overhanging entrance.
const service=/^(A19|A22|A24|A26|A28|A35|A41|A64|A66|B05|B06|B07|B10|B12|B13|B18)$/;
const dorm=/^A0[1-6]$|^A11$/;
export const paneCount=(style,id)=>['cafe','hall','ribbon'].includes(style)?4:
 style==='main'||style==='sand'&&['A26','A64','A66'].includes(id)?3:2;
export function fittings(bays){
 const condenser=[],transom=[],rainPipe=[],pipeTie=[],drainElbow=[],securityGrid=[];
 const stacks=new Map();
 for(const b of bays){
   const {id,center,az,w,h,y,level,style,ground}=b;
   if(style==='ribbon'||level==null)continue;
   if(!dorm.test(id)&&!service.test(id))continue;
   const [x,z]=center,sig=Math.abs(Math.round(x*13-z*29+y*47));
   const at=basis(center,az),key=id+' '+x.toFixed(2)+' '+z.toFixed(2)+' '+az.toFixed(3);
   let column=stacks.get(key);
   if(!column){column=[];stacks.set(key,column)}
   column.push(b);
   const part=(u,v,base,width=1,scaleY=1,depth=1)=>({center:at(u,v),az,base,width,scaleY,depth});
   if(ground){
     if(id==='A26'||id==='A64'||id==='B12'||id==='B13')
       securityGrid.push(part(0,.134,y,w*.962,h*.978));
     continue
   }
   const hall=style==='hall';
   if(sig%9<2&&(!dorm.test(id)||id==='A04'||sig%2===0)){
     const columns=paneCount(style,id);
     const u=(sig%columns+.5)/columns-.5;
     transom.push(part(w*u,.144,y+h*.463,w/columns*.917,h*.256,h*.364))
   }
   // The old dormitories have their own surveyed clothes rails, AC
   // brackets and awnings. The large units at Medicine are paired by bay.
   if(dorm.test(id)||id==='A28'&&uv(center)[1]<-80.4&&level<3)continue;
   const room=style==='dorm',interval=room?3:id==='A24'||id==='A28'?4:6;
   if(sig%interval>=(room?2:1)||level===1&&sig%3===0)continue;
   if(hall){
     if(level>1)condenser.push(part(.989,.056,y-h*.5-.397,.833,.76,.89))
   }else if(room){
     condenser.push(part(.513,.055,y-h*.5-.407,.844,.826,.918))
   }else if(b.right>2.519){
     // A one metre pier between adjacent 2.73 m wide windows.
     condenser.push(part(1.912,.005,y-.521,.891,.916,.975))
   }
 }
 for(const col of stacks.values()){
   const g=col[0],last=col.at(-1);
   if(!g.ground||last.level<1||col.length!==last.level+1||g.left<g.pitch*.54||g.pitch-g.w<.488)continue;
   const [x,z]=g.center;
   if(Math.abs(Math.round(x*43+z*29))%4)continue;
   const base=.091,depth=g.style==='dorm'&&!dorm.test(g.id)?.498:.036;
   const center=basis(g.center,g.az)(-g.w*.538-.021,depth),az=g.az;
   const pitch=g.storey,run=pitch-.027;
   drainElbow.push({center,az,base});
   for(let i=0;i<col.length;i++){
     // Seal to the elbow and stop inside the upper parapet.
     const b=i?i*pitch:base+.399;
     const length={center,az,base:b,scaleY:i===col.length-1?run:(i+1)*pitch-b};
     rainPipe.push(length);
     if(depth>.4)pipeTie.push(length)
   }
 }
 return {condenser,transom,rainPipe,pipeTie,drainElbow,securityGrid,pull:[],closer:[],threshold:[],rainHood:[]}
}

// One draw call per hardware family, including the units fitted by
// hand to the library-facing canopies and to the Xin 5 supermarket.
// A distant condenser uses the same mount, outline and fan position.
export function serviceLOD(scene,low,schedule){
 const material=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
 const t=new T.Object3D();
 const batches=[];
 for(const [name,list] of Object.entries(schedule)){
   if(!list.length)continue;
   const create=key=>{
     const mesh=new T.InstancedMesh(streetGeometry(key),material,list.length);
     mesh.name='Elevation · '+key;mesh.frustumCulled=false;mesh.receiveShadow=true;
     mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);mesh.count=0;scene.add(mesh);
     return mesh
   };
   const near=create(name),distant=name==='condenser'?create('unitFar'):null;
   const entries=list.map(({center:[x,y],az,base,width=1,scaleY=1,depth=1})=>{
     t.position.set(x,base,-y);t.rotation.y=az;t.scale.set(width,scaleY,depth);t.updateMatrix();
     return {x,z:-y,y:base,dx:Math.sin(az),dz:Math.cos(az),m:t.matrix.clone()}
   });
   const far=({condenser:106,transom:56,securityGrid:45,closer:37,pull:66,threshold:51,rainHood:109})[name]||71;
   batches.push({entries,near,distant,reach:(far*(low?.68:1))**2})
 }
 const swap=(low?19:33)**2;
 return eye=>{
   for(const {entries,near,distant,reach} of batches){
     near.count=0;if(distant)distant.count=0;
     for(const o of entries){
       const x=eye.x-o.x,z=eye.z-o.z,d=x*x+z*z+(o.y-eye.y)**2;
       if(d>reach||x*o.dx+z*o.dz< -2.5)continue;
       const mesh=distant&&d>swap?distant:near;
       mesh.setMatrixAt(mesh.count++,o.m)
     }
     for(const mesh of [near,distant])if(mesh){
       mesh.visible=mesh.count>0;
       if(mesh.visible){
         mesh.instanceMatrix.clearUpdateRanges();
         mesh.instanceMatrix.addUpdateRange(0,mesh.count*16);
         mesh.instanceMatrix.needsUpdate=true
       }
     }
   }
 }
}
