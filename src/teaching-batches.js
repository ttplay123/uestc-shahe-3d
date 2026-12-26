import * as T from 'three';
import {ink} from './teaching-kit.js';
import {chairInstance} from './chair-rig.js';
import atlas from './art/teaching-print.json' with {type:'json'};

const [W,H,plates]=atlas;
const pigment=new T.Color();
const up=new T.Vector3(0,1,0);
export function transform(item,obj){
 const {type,x,y,z,w,h,d,a,p,rx=0,rz=0}=item;
 obj.position.set(x,y,z);
 obj.scale.set(w,h,d);
 obj.rotation.set(rx,a,rz,'YXZ');
 if(type==='rod'){
   const dir=new T.Vector3(p[0]-x,p[2]-y,p[1]-z);
   obj.position.addScaledVector(dir,.5);
   obj.quaternion.setFromUnitVectors(up,dir.normalize())
 }
 obj.updateMatrix();
 return obj.matrix
}
export function extrusion(o){
 const roof=o.type==='slab';
 const path=loop=>loop.map(([u,v])=>new T.Vector2(u,roof?-v:v));
 const shape=new T.Shape(path(o.path));
 shape.holes=o.holes.map(contour=>new T.Path(path(contour)));
 const bevel=o.metal?Math.min(.0052,o.h*.139):0;
 const g=new T.ExtrudeGeometry(shape,{depth:o.h,bevelEnabled:!!bevel,bevelSegments:1,bevelSize:bevel,bevelThickness:bevel,curveSegments:1});
 if(roof)g.rotateX(-Math.PI/2);
 g.rotateY(o.a);g.translate(o.x,o.y,o.z);
 return g
}
// Compact all lettering and all non-rectangular floors in a zone into
// a single buffer. Furniture keeps the per-vertex finish from Blender.
function baked(group){
 const pos=[],norm=[],color=[],tex=[],surface=[];
 const face=new T.PlaneGeometry().toNonIndexed();
 const dummy=new T.Object3D();
 for(const o of group){
   const [type,tone]=ink(o.c);
   const sign=o.type==='sign';
   const g=sign?face.clone().applyMatrix4(transform(o,dummy)):extrusion(o);
   const {position:p,normal:n,uv}=g.attributes;
   let x,y,w,h;
   if(sign){
     [x,y,w,h]=plates[o.name];
     x+=1;y+=1;w-=2;h-=2
   }
   pigment.set('#'+tone);
   for(let j=0;j<p.count;j++){
     pos.push(p.getX(j),p.getY(j),p.getZ(j));
     norm.push(n.getX(j),n.getY(j),n.getZ(j));
     color.push(pigment.r,pigment.g,pigment.b);
     surface.push(type);
     if(sign)tex.push((x+w*uv.getX(j))/W,1-(y+h*(1-uv.getY(j)))/H);
     else tex.push(0,0)
   }
 }
 const geo=new T.BufferGeometry();
 for(const [k,values,stride] of [['position',pos,3],['normal',norm,3],['color',color,3],['finish',surface,1],['uv',tex,2]])
   geo.setAttribute(k,new T.Float32BufferAttribute(values,stride));
 return geo
}
function batches(shapes){
 const lists=new Map(),combined=[];
 for(const o of shapes){
   if(o.type==='sign'||o.path){combined.push(o);continue}
   const key=o.type==='part'?'p'+o.name:o.type==='post'?'c'+o.n:o.type==='rod'?'c8':o.type;
   if(!lists.has(key))lists.set(key,[]);
   lists.get(key).push(o);
   // The chair and its footprint move together. Fixed walls and desks
   // have their shadows in the baked field; grounded chairs don't.
   if(o.type==='part'&&o.p&&['shell','patio','staff'].includes(o.name)){
     if(!lists.has('glass'))lists.set('glass',[]);
     lists.get('glass').push({type:'contact',x:o.x,z:o.z,y:o.y+.014,a:o.a,rx:-Math.PI/2,
       w:.967,h:.966,d:1,c:'30:18181a',p:o.p})
   }
 }
 if(combined.length)lists.set('fixed',combined);
 return lists
}
function draw(root,items,material,base,fitting,fixed){
 const geo=new T.BufferGeometry();
 for(const [k,a] of Object.entries(base.attributes))geo.setAttribute(k,a);
 if(base.index)geo.setIndex(base.index);
 const size=geo.attributes.position.count;
 if(!geo.attributes.color)geo.setAttribute('color',new T.Uint8BufferAttribute(new Uint8Array(size*3).fill(255),3,true));
 if(!geo.attributes.uv)geo.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(size*2),2));
 if(!geo.attributes.finish)geo.setAttribute('finish',new T.Uint8BufferAttribute(new Uint8Array(size),1));
 const count=fixed?1:items.length;
 const mesh=new T.InstancedMesh(geo,material,count);
 const tones=new Float32Array(count*4),dummy=new T.Object3D();
 geo.setAttribute('dye',new T.InstancedBufferAttribute(tones,4));
 let moves=false;
 if(fixed)tones.set([1,1,1,0]);
 else for(let i=0;i<count;i++){
   const o=items[i],[style,color]=ink(o.c);
   pigment.set('#'+color).toArray(tones,i*4);
   tones[i*4+3]=style;
   mesh.setMatrixAt(i,transform(o,dummy));
   if(o.p&&(fitting||o.type==='contact')){
     chairInstance(root,o.p,mesh,i);moves=true
   }
 }
 mesh.computeBoundingSphere();if(moves)mesh.boundingSphere.radius+=.919;
 mesh.matrixAutoUpdate=false;
 return mesh
}
export function populate(root,group,materials,parts){
 const primitives=new Map();
 function prototype(key){
   if(!primitives.has(key)){
     const g=key.startsWith('p')?parts[key.slice(1)]:key[0]==='c'?
       new T.CylinderGeometry(.5,.5,1,Number(key.slice(1))):key==='glass'?new T.PlaneGeometry():
       key==='ball'?new T.SphereGeometry(.5,12,7):new T.BoxGeometry();
     if(!g)throw Error('Missing teaching fitting '+key);
     if(key==='c8'){
       const flat=g.toNonIndexed();flat.computeVertexNormals();
       primitives.set(key,flat);return flat
     }
     primitives.set(key,g)
   }
   return primitives.get(key)
 }
 const bins=new Map();
 for(const o of group.shapes){
   // Avoid one city-size instancing batch spanning all nine entrances.
   const k=group.id==='A51'?Math.abs(o.x)<14?'中':(o.x>0?'东':'西')+(Math.abs(o.x)>94?'端':'廊'):'';
   if(!bins.has(k))bins.set(k,[]);
   bins.get(k).push(o)
 }
 const zones=[];
 for(const [k,records] of bins){
   const container=new T.Group();
   container.name=group.label+' · '+(group.layer?2:1)+'F '+k;
   container.matrixAutoUpdate=false;root.add(container);
   const details=[];
   for(const [name,items] of batches(records)){
     const fixed=name==='fixed',fit=name[0]==='p';
     const base=fixed?baked(items):prototype(name);
     const mat=materials[name==='glass'?'transparent':'opaque'];
     const mesh=draw(root,items,mat,base,fit,fixed);
     mesh.name=container.name+' · '+name;
     if(fit)details.push(mesh);
     container.add(mesh)
   }
   zones.push({k,id:group.id,container,details})
 }
 return zones
}
