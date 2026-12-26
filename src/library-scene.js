import * as T from 'three';
import {Reflector} from 'three/examples/jsm/objects/Reflector.js';
import {chairInstance} from './chair-rig.js';
import {at,libFloor,local,library,base,L,rearGate,wet} from './library-furniture.js';
import {insideLibrary,wcPanels} from './library-plan.js';
import {panelLines} from './xin3-panels.js';
import {bladeProfile,shutter} from './library-entrance.js';
import {libraryAreas} from './library-design.js';
import {distantLibrary} from './library-far.js';
import {finishId,finishes,punchedSteel} from './library-material.js';
import {unpackLibrary} from './library-mesh.js';
import {paintPages,plateKey} from './library-graphics.js';

const up=new T.Vector3(0,1,0);
const taskLayer=5;
function plaqueBatch(records,book,parent){
 const bins=[];
 for(const item of records){
   const [,x,d,y,w,h,a]=item,u=Math.cos(a)*w/2,v=Math.sin(a)*w/2;
   const e=book.entries.get(plateKey(item)),tilt=item[12]||0;
   const dy=Math.cos(tilt)*h/2,dx=-Math.sin(tilt)*h/2*Math.sin(a),dz=-Math.sin(tilt)*h/2*Math.cos(a);
   const z=bins[e.page]??={xyz:[],idx:[],uv:[]};
   const i=z.xyz.length/3;
   z.xyz.push(x-u-dx,y-dy,-d+v-dz,x+u-dx,y-dy,-d-v-dz,x+u+dx,y+dy,-d-v+dz,x-u+dx,y+dy,-d+v+dz);
   z.uv.push(e.u,e.v,e.u+e.du,e.v,e.u+e.du,e.v+e.dv,e.u,e.v+e.dv);
   z.idx.push(i,i+1,i+2,i,i+2,i+3)
 }
 bins.forEach(({xyz,idx,uv},page)=>{
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
   g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
   g.setIndex(idx);
   const mesh=new T.Mesh(g,book.materials[page]);
   mesh.name='标识与书脊';parent.add(mesh)
 })
}
function surfaceBatch(polys,mat,parent){
 const pos=[],norm=[],rgb=[],finish=[],c=new T.Color();
 for(const [,points,z,h,col,mode] of polys){
   const path=new T.Shape(points.map(([x,d])=>new T.Vector2(x,d)));
   const geometry=new T.ExtrudeGeometry(path,{depth:h,bevelEnabled:false,steps:1});
   geometry.rotateX(-Math.PI/2);geometry.translate(0,z-h,0);
   const p=geometry.attributes.position;
   pos.push(...p.array);norm.push(...geometry.attributes.normal.array);
   c.set(col);
   for(let i=0;i<p.count;i++){rgb.push(c.r,c.g,c.b);finish.push(finishId(mode))}
   geometry.dispose()
 }
 const g=new T.BufferGeometry();
 for(const [key,a,size] of [['position',pos,3],['normal',norm,3],['color',rgb,3],['finish',finish,1]])g.setAttribute(key,new T.Float32BufferAttribute(a,size));
 const m=new T.Mesh(g,mat);
 m.name='异形板与花池';m.castShadow=true;parent.add(m)
}
function createGeometry(low){
 const cube=new T.BoxGeometry(),rod=new T.CylinderGeometry(1,1,1,low?7:10),ball=new T.IcosahedronGeometry(.5,low?0:1);
 const foot=new T.PlaneGeometry(1,1).rotateX(-Math.PI/2);
 const wing=new T.ExtrudeGeometry(new T.Shape(bladeProfile.map(([x,y])=>new T.Vector2(x,y))),
   {depth:1,steps:1,bevelEnabled:false}).translate(0,0,-.5);
 return {b:cube,c:rod,o:ball,s:foot,r:rod,glass:cube,punched:new T.PlaneGeometry(),'k:flap':wing,'k:knob':ball}
}
function instantiate(z,kit){
 const g=new T.Group(),labels=[],polys=[],batches=new Map(),moving=[];
 g.name=z.name;
 const {materials:mat,proto}=kit;
 for(const a of z.items){
   if(a[0]==='l'){labels.push(a);continue}
   if(a[0]==='p'){polys.push(a);continue}
   const kind=a[0]==='m'?'m:'+a[1]:a[0]==='r'&&a[10]?'b':a[8]==='glass'||a[8]==='punched'?a[8]:
     a[0]==='k'?a[1]==='flap'||a[1]==='knob'?'k:'+a[1]:a[10]==='glass'?'k:glass':'k':a[0];
   if(!batches.has(kind))batches.set(kind,[]);
   batches.get(kind).push(a)
 }
 if(labels.length)plaqueBatch(labels,kit.graphics(),g);
 if(polys.length)surfaceBatch(polys,mat.fittings,g);
 const obj=new T.Object3D(),c=new T.Color(),v=new T.Vector3();
 const reset=(x,d,h,w,b,t,a=0,r=0)=>{
   obj.position.set(x,h,-d);obj.rotation.set(r,a,0,'YXZ');obj.scale.set(w,t,b)
 };
 for(const [kind,arr] of batches){
   const part=kind.startsWith('m:'),shade=kind==='s',dynamic=kind.startsWith('k');
   const geo=part?kit.parts()[kind.slice(2)]:(proto[kind]||proto.b).clone();
   const material=kind==='punched'?punchedSteel(rearGate):
     kind.includes('glass')?mat.glass:shade?mat.blob:part?mat.fittings:mat.regular;
   const mesh=new T.InstancedMesh(geo,material,arr.length);
   mesh.name=z.name+' / '+kind;
   const styles=new Float32Array(arr.length);
   if(!part)geo.setAttribute(shade?'alpha':'finish',new T.InstancedBufferAttribute(styles,1));
   arr.forEach((p,i)=>{
     let color,mode;
     if(part)reset(p[2],p[3],p[4],p[6],p[7],p[8],p[5]);
     else if(shade){
       reset(p[1],p[2],p[3],p[4],p[5],1,p[7]);
       styles[i]=p[6]
     }else if(dynamic){
       reset(p[3],p[4],p[5],p[6],p[7],p[8],p[11]);color=p[9];mode=p[10]
     }else if(p[0]==='r'){
       const [,x,d,h,X,D,Y,r,col,m,sq]=p,b=sq?2*r:r;
       v.set(X-x,Y-h,d-D);
       reset((x+X)/2,(d+D)/2,(h+Y)/2,b,b,v.length());
       obj.quaternion.setFromUnitVectors(up,v.normalize());
       color=col;mode=m
     }else{
       reset(p[1],p[2],p[3],p[4],p[5],p[6],p[9],p[10]);color=p[7];mode=p[8]
     }
     obj.updateMatrix();mesh.setMatrixAt(i,obj.matrix);
     if(p.chair)chairInstance(kit.root,at(p.chair.x,p.chair.d,z.n),mesh,i);
     if(color){styles[i]=finishId(mode);mesh.setColorAt(i,c.set(color))}
   });
   if(dynamic){
     mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
     moving.push([mesh,arr]);
     mesh.computeBoundingSphere();mesh.boundingSphere.radius+=2
   }
   if(mesh.instanceMatrix.usage===T.DynamicDrawUsage&&!dynamic){
     mesh.computeBoundingSphere();mesh.boundingSphere.radius+=.8
   }
   if(shade)mesh.renderOrder=1;
   if(kind.includes('glass'))mesh.renderOrder=3;
   if(kind==='punched')mesh.renderOrder=4;
   if((z.role==='skin'||z.role==='roof')&&kind==='b')mesh.castShadow=true;
   g.add(mesh)
 }
 g.traverse(o=>o.layers.enable(taskLayer));
 kit.root.add(g);
 let idle=false;
 const atGate=p=>p&&Math.abs(Math.abs(p[0])-L.entry)<3.52&&p[1]>-2.24&&p[1]<3.79;
 function move(point,eye){
   // Freeze the entrance matrices at rest while the visitor is upstairs
   // or away. On leaving the activation area, do one reset to close them.
   if(z.role==='hall'){
     const away=!atGate(point)&&!atGate(eye);
     if(idle&&away)return;
     idle=away;
     if(away)point=eye=null
   }
   for(const [mesh,list] of moving){
     let dirty=false;
     list.forEach((a,i)=>{
       const [,kind,id,x,d,h,w,b,t]=a;
       if(kind==='stall'||kind==='knob'){
         const door=wcPanels[z.n][Math.floor(id/3)][id%3],s=id>=3?1:-1;
         if(a.saved===door.progress)return;
         a.saved=door.progress;
         const [q0,u0,q1,u1]=panelLines(door)[0];
         const angle=Math.atan2(u1-u0,(q0-q1)*s);
         if(kind==='stall')reset(-(q0+q1)*s/2,(u0+u1)/2,h,w,b,t,angle);
         else reset(-q1*s-.063*Math.cos(angle)+s*.043*Math.sin(angle),u1-.063*Math.sin(angle)-s*.043*Math.cos(angle),h,w,b,t,angle)
       }else{
         const [progress,X,D,Z,W,B,T,A,vx,vy,vz]=shutter(a,point,eye);
         if(a.saved===progress)return;
         a.saved=progress;
         reset(X,D,Z,W,B,T,A);
         if(vy!==undefined)obj.quaternion.setFromUnitVectors(up,v.set(vx,vy,vz).normalize())
       }
       obj.updateMatrix();mesh.setMatrixAt(i,obj.matrix);dirty=true
     });
     if(dirty)mesh.instanceMatrix.needsUpdate=true
   }
 }
 return {g,move:moving.length?move:null}
}

function mirror(root,low){
 let pane;
 const center=new T.Vector3(),front=new T.Vector3();
 return (camera,x,d,n,inside)=>{
   if(pane)pane.visible=false;
   if(!inside||n>2||Math.abs(x)<wet.x||d>L.end||d<wet.row+wet.pitch*3)return;
   const s=Math.sign(x),y=base(n)+1.551;
   center.set(s*wet.mirror,y,-wet.sink).applyMatrix4(root.matrixWorld).sub(camera.position);
   camera.getWorldDirection(front);
   if(center.dot(front)<-.61||center.lengthSq()>22)return;
   if(!pane){
     const w=low?256:512;
     pane=new Reflector(new T.PlaneGeometry(1.079,1.127),{color:0xaab3b6,textureWidth:w,textureHeight:Math.round(w*1.044),multisample:0,clipBias:.00008});
     pane.camera.layers.set(taskLayer);
     pane.getRenderTarget().texture.type=T.UnsignedByteType;
     pane.name='洗手台镜面';root.add(pane)
   }
   pane.rotation.y=s*Math.PI/2;
   pane.position.set(s*wet.mirror,y,-wet.sink);pane.visible=true
 }
}
export function libraryInterior(scene,low){
 const root=new T.Group();
 root.name='图书馆 · 四层与内花园';
 root.position.set(library.origin[0],0,-library.origin[1]);root.rotation.y=library.az;
 scene.add(root);root.updateMatrixWorld(true);
 const areas=libraryAreas(),zones=areas.concat(distantLibrary()),materials=finishes(low),reflect=mirror(root,low);
 let elements,atlas,last,eye;
 let painter;
 function paint(){
   if(!painter)painter=paintPages(areas.map(a=>a.record??=a.make()),low?1536:2048);
   const step=painter.next();
   if(!step.done)return;
   atlas=step.value;
   painter=null;
   atlas.materials=atlas.pages.map(page=>{
     const tex=new T.CanvasTexture(page);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=low?4:8;
     tex.generateMipmaps=true;tex.minFilter=T.LinearMipmapLinearFilter;
     return new T.MeshBasicMaterial({map:tex,alphaTest:.49})
   });
 }
 function graphics(){
   while(!atlas)paint();
   return atlas
 }
 const parts=()=>elements??=unpackLibrary(__LIBRARY_MESH__);
 const kit={materials,proto:createGeometry(low),parts,graphics,root};
 function show(zone,on,actor){
   if(on&&!zone.built){
     const record=zone.record??=zone.make();
     zone.built=instantiate(record,kit)
   }
   const it=zone.built;
   if(it){it.g.visible=on;if(on)it.move?.(actor,eye)}
 }
 // Queue the shared furniture, contact and gate programs alongside the
 // shell. The yard has no text atlas, and stays hidden until in range.
 for(const z of zones)if(['shell','skin','roof','yard'].includes(z.role)){
   show(z,true);
   if(z.role==='yard')show(z,false)
 }
 // Keep all work required for the view from the street out of the
 // camera interpolation. Other floors and washrooms can stay lazy.
 async function prepare(pause){
   for(const z of areas){
     z.record??=z.make();
     if(pause())await new Promise(resolve=>setTimeout(resolve,0))
   }
   while(!atlas){
     paint();
     if(pause())await new Promise(resolve=>setTimeout(resolve,0))
   }
   for(const z of zones)if(!z.built&&z.role!=='wet'){
     show(z,true);show(z,false);
     if(pause())await new Promise(resolve=>setTimeout(resolve,0))
   }
 }
 function update(camera){
   const [x,d]=local([camera.position.x,-camera.position.z]),h=camera.position.y;
   const here=insideLibrary(last),visitor=here?local(last):last&&Math.abs(d)<6?local(last):null;
   const n=here?libFloor(last):Math.max(1,Math.min(4,Math.floor((h+.133)/L.rise)+1));
   const reach=Math.hypot(x,Math.max(0,h-15),d-18);
   const close=reach<95,near=reach<71,court=reach<143;
   const hallView=here&&Math.abs(x)<8.7&&d>9&&d<22.5;
   for(const z of zones){
     const f=z.n,s=z.side,u=s*x;
     const current=f===n||Math.abs(base(f)+1.58-h)<2.86;
     const downstairs=hallView&&Math.abs(f-n)<=1;
     let on=true;
     switch(z.role){
       case 'stair':on=close;break;
       case 'yard':on=court;break;
       case 'farCourt':on=!court;break;
       case 'farGallery':on=!close;break;
       case 'farInterior':on=!near;break;
       case 'gallery':on=close;break;
       case 'hall':on=near&&(current||downstairs||!here&&d<13||here&&Math.abs(x)>L.core&&d>13&&h<10);break;
       case 'reading':case 'stacks':
         on=near&&(current||downstairs||!here||d>11&&Math.abs(x)<21);
         break;
       case 'tables':
         on=near&&(current||downstairs||!here&&Math.abs(h-base(f))<6.4)&&(u> -19||d<11.64);
         break;
       case 'wet':
         on=near&&current&&u>14&&d>28;break
     }
     show(z,on,visitor)
   }
   reflect(camera,x,d,n,here)
 }
 return {prepare,doors(p,v){last=p;eye=v?local(v):null},update,apply(value){materials.night.value=value}}
}
