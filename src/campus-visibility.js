import * as T from 'three';
import {span,site,stand} from './north-grid.js';
import {gymFace} from './west-layout.js';
import {hallSide} from './stand-layout.js';
import {food} from './food-plan.js';

// All occluders are deliberately inset from an opaque, ground-to-eaves
// section. No inference from a map footprint, a glass shopfront, or a
// closed-looking doorway. Open passages stay open to the eye as well.
const screens=[];
function wall(a,b,top,bottom=.14){
 const f=span(a,b);
 screens.push({f,top,bottom,c:Math.cos(f.az),s:Math.sin(f.az)})
}
function solid(at,l,t,r,b,h){
 wall(at(l,t),at(l,b),h);wall(at(r,t),at(r,b),h);
 wall(at(l,t),at(r,t),h);wall(at(l,b),at(r,b),h)
}
solid(gymFace.at,-31,-49,31,-.71,15.04);
const halfHall=hallSide.len/2-.39;
solid(hallSide.at,-halfHall,-16.81,halfHall,-.51,3.45);
// Only the kitchens and the upstairs slab occlude. Clear sightlines
// through the hall and the two banks of entrance glass must stay open.
solid(site,146,150.6,184.2,169.1,8.93);
solid(site,174.3,127.9,186.8,152,8.93);
wall(site(129,127.3),site(187.2,127.3),9.28,4.64);
wall(site(129,169.72),site(185,169.72),9.28,4.64);
solid(site,-60.1,-80.52,35.49,-67.32,15.21);
solid(site,20.81,-80.51,35.55,-50.21,15.23);
solid(site,-60.12,-80.32,-44.45,-50,15.27);
solid(site,-62.14,-13.17,-26.73,4.14,11.46);
solid(site,-54.31,27.03,10.78,44,44.81);
solid(site,-53.91,21.13,-42.12,28,44.81);
wall(stand.at(38,-13.6),stand.at(104,-13.6),6.81,4.14);
wall(food.at(.04,-7.66),food.at(.04,7.67),4.09,.71);
wall(food.at(.21,-7.76),food.at(12.34,-7.76),4.12,.71);

// A point behind a plane is occluded only if the ray through it hits
// the solid rectangle. Test the whole axis-aligned box, including the
// ends least favourable to the screen. This is conservative at corners.
function shadow({f,c,s,top,bottom},eye){
 const [u,v]=f.local([eye.x,-eye.z]),d=Math.abs(v);
 if(d<.29||d>198||Math.abs(u)>f.len/2+113)return;
 const sign=v>0?1:-1,x0=f.center[0],z0=-f.center[1];
 const left=-f.len/2,right=-left,lo=(left-u)/d,hi=(right-u)/d;
 const bot=(bottom-eye.y)/d,up=(top-eye.y)/d;
 const C=Math.abs(c),S=Math.abs(s);
 return ({x,y,z,a,b,e})=>{
   const dx=x-x0,dz=z-z0,along=dx*c-dz*s;
   const depth=-(dx*s+dz*c)*sign,r=a*S+e*C,half=a*C+e*S;
   const near=depth-r,far=depth+r;
   if(near<.36)return false;
   return y+b<top+up*(up>0?near:far)&&y-b>bottom+bot*(bot>0?far:near)&&
     along-half>left+lo*(lo>0?far:near)&&along+half<right+hi*(hi>0?near:far)
 }
}
function bounds(box,margin=.13){
 const {min:p,max:q}=box;
 return {x:(p.x+q.x)/2,y:(p.y+q.y)/2,z:(p.z+q.z)/2,
   a:(q.x-p.x)/2+margin,b:(q.y-p.y)/2+margin,e:(q.z-p.z)/2+margin}
}
const clip=new T.Matrix4(),frustum=new T.Frustum();
export function viewTest(camera){
 camera.updateMatrixWorld();
 frustum.setFromProjectionMatrix(clip.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
 const planes=frustum.planes;
 const eye=camera.position,opaque=[];
 if(eye.y>.22&&eye.y<48){
   for(const s of screens){
     const test=shadow(s,eye);
     if(test)opaque.push(test)
   }
 }
 return function isVisible(box){
   const {x,y,z,a,b,e}=box;
   for(let i=0;i<6;i++){
     const {constant,normal:n}=planes[i];
     if(n.x*x+n.y*y+n.z*z+constant+Math.abs(n.x)*a+Math.abs(n.y)*b+Math.abs(n.z)*e<0)return false
   }
   for(let i=0;i<opaque.length;i++)if(opaque[i](box))return false;
   return true
 }
}

// Keep each GPU draw call even for a street of twelve thousand slats.
// Within the draw, adjacent instances form small static runs. Only a
// change to the set of visible runs uploads an updated prefix. The
// complete matrices are restored for shadow and reflection captures.
export function staticPack(mesh,list){
 const g=mesh.geometry;
 if(list.length<119||mesh.material.transparent)return false;
 if(!g.boundingBox)g.computeBoundingBox();
 const bins=new Map(),box=new T.Box3(),all=new T.Box3();
 for(const item of list){
   const m=item[0],a=m.elements;
   const id=Math.floor(a[12]/10)*65536+Math.floor(a[14]/10)*64+Math.floor(a[13]/9);
   let bin=bins.get(id);
   if(!bin){bin={list:[],box:new T.Box3()};bins.set(id,bin)}
   bin.list.push(item);
   box.copy(g.boundingBox).applyMatrix4(m);bin.box.union(box)
 }
 if(bins.size<2)return false;
 const runs=[];
 let count=0;
 for(const {list,box} of bins.values()){
   all.union(box);
   const begin=count;
   for(const [m,c] of list){mesh.setMatrixAt(count,m);mesh.setColorAt(count++,c)}
   runs.push({box:bounds(box,.38),begin,end:count,visible:true})
 }
 mesh.boundingBox=all;mesh.boundingSphere=all.getBoundingSphere(new T.Sphere());
 const matrix=mesh.instanceMatrix,color=mesh.instanceColor;
 matrix.setUsage(T.DynamicDrawUsage);color.setUsage(T.DynamicDrawUsage);
 const transforms=matrix.array.slice(),colours=color.array.slice();
 for(const r of runs){
   r.transform=transforms.subarray(r.begin*16,r.end*16);
   r.colour=colours.subarray(r.begin*3,r.end*3)
 }
 mesh.userData.filterRuns=test=>{
   let changed=false;
   for(const r of runs){
     const next=!test||test(r.box);
     if(next!==r.visible){r.visible=next;changed=true}
   }
   if(!changed)return;
   let i=0;
   for(const r of runs)if(r.visible){
     matrix.array.set(r.transform,i*16);color.array.set(r.colour,i*3);
     i+=r.end-r.begin
   }
   mesh.count=i;
   if(i){
     for(const attr of [matrix,color]){
       attr.clearUpdateRanges();attr.addUpdateRange(0,i*attr.itemSize);attr.needsUpdate=true
     }
   }
 };
 return true
}

// Stream only visible terrain indices. All vertices remain in the same
// static GPU buffers; culling changes neither topology nor draw count.
// Bounds include every triangle vertex, even for long crossing edges.
export function groundPack(mesh){
 const g=mesh.geometry,index=g.index,pos=g.attributes.position;
 if(!index||index.count<2400)return;
 const tiles=new Map(),p=pos.array,id=index.array;
 let offset=0;
 for(let i=0;i<id.length;i+=3){
   const k=id[i]*3,key=Math.floor(p[k]/18)*1024+Math.floor(p[k+2]/18);
   let t=tiles.get(key);
   if(!t){
     t={count:0,box:new T.Box3()};tiles.set(key,t)
   }
   for(let j=i;j<i+3;j++){
     const a=id[j]*3;
     t.box.expandByPoint({x:p[a],y:p[a+1],z:p[a+2]})
   }
   t.count+=3
 }
 if(tiles.size<2)return;
 const all=new T.Box3(),runs=[],original=id.slice();
 for(const tile of tiles.values()){
   all.union(tile.box);tile.at=offset;
   runs.push({box:bounds(tile.box,.17),src:original.subarray(offset,offset+=tile.count),visible:true})
 }
 for(let i=0;i<id.length;i+=3){
   const k=id[i]*3,t=tiles.get(Math.floor(p[k]/18)*1024+Math.floor(p[k+2]/18));
   original[t.at++]=id[i];original[t.at++]=id[i+1];original[t.at++]=id[i+2]
 }
 id.set(original);mesh.boundingBox=all;
 index.setUsage(T.DynamicDrawUsage);g.setDrawRange(0,id.length);
 mesh.userData.filterRuns=test=>{
   let dirty=false;
   for(const run of runs){
     const show=!test||test(run.box);
     if(run.visible!==show){run.visible=show;dirty=true}
   }
   if(!dirty)return;
   let count=0;
   for(const run of runs)if(run.visible){
     id.set(run.src,count);count+=run.src.length
   }
   g.setDrawRange(0,count);
   if(count){
     index.clearUpdateRanges();index.addUpdateRange(0,count);index.needsUpdate=true
   }
 }
}

export function campusVisibility(scene){
 const packed=[],fixed=[],hidden=[];
 const box=new T.Box3();
 for(const o of scene.children){
   if(o.userData.filterRuns){packed.push({o,box:bounds(o.boundingBox,.5)});continue}
   if(!o.isMesh||o.children.length||!o.frustumCulled||o.isSkinnedMesh||
      o.isInstancedMesh&&o.count!==o.instanceMatrix.count||!o.visible)continue;
   // Static scenery only. Never cache bounds on a movable door,
   // articulated character or a path generated on demand.
   if(!o.userData.campusStatic&&!o.userData.key)continue;
   const source=o.isInstancedMesh?o:o.geometry;
   if(!source.boundingBox)source.computeBoundingBox();
   if(source.boundingBox.isEmpty())continue;
   o.updateMatrixWorld();
   box.copy(source.boundingBox).applyMatrix4(o.matrixWorld);
   fixed.push({o,box:bounds(box,.26),original:o.matrixWorld.clone()})
 }
 return {
   apply(test){
     for(const {o,box} of packed){
       if(!test){o.userData.filterRuns(null);continue}
       if(!o.visible)continue;
       if(test(box)){
         o.userData.filterRuns(test);
         if(o.isInstancedMesh?o.count:o.geometry.drawRange.count)continue
       }
       o.visible=false;hidden.push(o)
     }
     if(test)for(const {o,box,original} of fixed){
       if(o.visible&&original.equals(o.matrixWorld)&&!test(box)){
         o.visible=false;hidden.push(o)
       }
     }
   },
   restore(){
     for(const o of hidden)o.visible=true;
     hidden.length=0
   }
 }
}
