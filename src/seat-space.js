import {seatsNear} from './campus-seats.js';
import {teachingSpace} from './teaching-plan.js';
import {librarySpace} from './library-plan.js';
import {diningLens} from './video-rooms.js';
import {hallSpace} from './hall.js';
import {guiSpace} from './gui.js';
import {gallery,guiOutdoorBlocked} from './gui-terrace.js';
import {foodSpace} from './food-plan.js';
import {dormSpace} from './xin3-plan.js';
import {shopSpace} from './market-plan.js';
import {xin} from './places.js';
import {lensSpace} from './routes.js';

// Work in metres in a chair's frame. x is to the sitter's right, z
// forward under the desk. This includes the little irregular rotations
// of the actual Blender instances, and preserves the floor on every probe.
export function chairFrame({p,yaw}){
 const c=Math.cos(yaw),s=Math.sin(yaw);
 const world=([x,z])=>{
   const q=[p[0]+x*c+z*s,p[1]-x*s+z*c];
   if(p[2])q.push(p[2]);
   return q
 };
 const local=q=>[(q[0]-p[0])*c-(q[1]-p[1])*s,(q[0]-p[0])*s+(q[1]-p[1])*c];
 return {local,world}
}

// Half width, back and front extents, grip height, and grip depth.
// A stool without a back is pulled by its near edge, not thin air.
const shapes={
 wood:[.23,.261,.218,.869,-.236],grey:[.23,.266,.228,.8,-.237],
 slat:[.211,.255,.209,.854,-.223],bow:[.227,.231,.219,.735,-.158],
 stool:[.208,.218,.208,.959,-.188],wing:[.399,.501,.352],
 stand:[.231,.269,.275],bench:[.35,.31,.294],booth:[.393,.314,.295],
 patio:[.215,.215,.215],hall:[.328,.234,.195],gui:[.216,.22,.201],
 feng:[.215,.215,.207],apron:[.202,.196,.187],
 terrace:[.216,.234,.205,.861,-.208],xibei:[.185,.176,.176,.47,-.117],
 market:[.199,.171,.171,.967,-.135],dorm:[.199,.202,.202,.841,-.166],
 alley:[.207,.212,.209,.847,-.193],club:[.266,.252,.252,.879,-.212]
};
export function shape(s){
 if(s.area==='teaching')return [s.owner.w/2,s.owner.d/2,s.owner.d/2,s.h+(s.kind==='patio'?.389:.372),.042-s.owner.d/2];
 if(s.area==='plaza')return [.35,s.owner.d/2,s.owner.d/2];
 return s.kind==='booth'?shapes.booth:shapes[s.area]??shapes[s.kind]
}
export const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
export const lerp2=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
const outside=(x,z,w,b,f,r)=>Math.max(0,Math.abs(x)-w)**2+Math.max(0,-b-z,z-f)**2>=r*r;
const tableEdge={hall:.303,gui:.244,feng:.219,apron:.162,xibei:.143,terrace:.228};
export function seatSpace(seat){
 const {area,kind,owner,span}=seat,{local,world}=chairFrame(seat);
 const [w,b,f]=shape(seat);
 const room=area==='library';
 const neighbours=kind==='stand'||kind==='bench'||room&&kind!=='patio'?[]:seatsNear(seat,2.34).map(o=>{
   const [x,z]=local(o.p),a=o.yaw-seat.yaw,[u,v,t]=shape(o);
   return {x,z,c:Math.cos(a),s:Math.sin(a),u,v,t}
 });
 // The normal walker stays outside grouped furniture. During a sit we
 // resolve individual seat backs, table edges and the actual entry gap.
 function free([x,z],r){
   if(kind==='stand')return z>.138&&z<.766;
   const p=world([x,z]);
   if(area==='teaching')return !!teachingSpace(p,r,false,owner);
   if(room){
     if(!librarySpace(p,false,r,owner))return false;
     if(kind!=='patio')return true;
     if(x*x+(1.205-z)**2<(.816+r)**2)return false
   }else if(kind==='bench'){
     return lensSpace(p,r-.184)
   }else if(area==='gui'){
     if(!guiSpace(p,true,r-.16,true))return false
   }else if(area==='hall'){
     if(!hallSpace(p,true,r-.16))return false
   }else if(area==='terrace'){
     if(!gallery(p)||guiOutdoorBlocked(p,r,true))return false
   }else if(area==='feng'||area==='apron'){
     if(!diningLens(p,r))return false
   }else if(area==='xibei'){
     if(!foodSpace(p,true,r-.13,true))return false
   }else if(area==='dorm')return dormSpace(p,true,r);
   else if(area==='market')return shopSpace(...xin.store.local(p),r,owner);
   else if(area==='alley')return (x>-.225+r||z>.28+r)&&z>-.502+r;
   else if(area==='club')return z>-.452+r;
   for(const o of neighbours){
     const u=x-o.x,v=z-o.z;
     if(!outside(o.c*u-o.s*v,o.s*u+o.c*v,o.u,o.v,o.t,r))return false
   }
   if(kind==='dining'&&z+r>tableEdge[area]&&Math.abs(x)<.391+r)return false;
   if(kind==='booth'&&x*seat.end<.401+r&&z+r>(seat.desk>.8?.535:.32))return false;
   return true
 }
 const clear=(p,r,shift)=>{
   const x=p[0]-shift[0],z=p[1]-shift[1];
   if(kind==='stand')return free(p,r);
   if(span){
     if(!outside(x+(span[0]-span[1])/2,z,(span[0]+span[1])/2,b,f,r))return false
   }else if(kind==='booth'){
     if(x*seat.end<w+r&&z<f+r&&z>-b-r)return false
   }else if(kind==='patio'&&area!=='teaching'){
     if(x*x+z*z<(w+r)**2)return false
   }else if(!outside(x,z,w,b,f,r))return false;
   return free(p,r)
 };
 // Sample both outer runners and the back rail over the entire pull.
 // The front of a tucked chair can initially be under a desk.
 function canPull(delta,from=[0,0]){
   const front=Math.min(f-.04,(seat.edge??1)-.071);
   const n=Math.ceil(dist(from,delta)/.049);
   for(let i=1;i<=n;i++){
     const [x,z]=lerp2(from,delta,i/n);
     for(const k of [-1,0,1]){
       const u=x+k*(w-.041);
       if(!free([u,z-b+.041],.041)||!free([u,z+front],.041)||
         k&&!free([u,z-.037],.041))return false
     }
   }
   return true
 }
 return {world,local,free,canPull,clear,neighbours,w,b,f}
}

// Test every segment, including shortcuts after a detour. No smoothing
// across a corner unless the swept footprint of the body fits there.
export function segment(a,b,open){
 const n=Math.max(1,Math.ceil(dist(a,b)/.039));
 for(let i=1;i<=n;i++)if(!open(lerp2(a,b,i/n)))return false;
 return true
}

export function approach(a,b,open,max=4.48){
 if(!open(b))return;
 if(segment(a,b,open))return [a,b];
 for(const bend of [[a[0],b[1]],[b[0],a[1]]]){
   if(open(bend)&&segment(a,bend,open)&&segment(bend,b,open))return [a,bend,b]
 }
 // Small bounded A* around this one seat, only for oblique approaches
 // blocked by a corner, another chair, or a continuous bench back.
 const step=.068,seen=new Map(),todo=[];
 function push(ix,iz,p,g,prev){
   const score=g+dist(p,b)*1.055;
   const v={ix,iz,p,g,score,prev};
   seen.set(iz*128+ix,v);
   let k=todo.length;
   while(k&&todo[k-1].score<score)k--;
   todo.splice(k,0,v)
 }
 push(0,0,a,0,null);
 while(todo.length&&seen.size<2740){
   const node=todo.pop(),{ix,iz,p,g}=node;
   if(seen.get(iz*128+ix)!==node)continue;
   if(dist(p,b)<.26&&segment(p,b,open)){
     const path=[b];let next=node;
     while(next){
       const last=path.at(-1);
       while(next.prev&&segment(next.prev.p,last,open))next=next.prev;
       path.push(next.p);next=next.prev
     }
     return path.reverse()
   }
   for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
     if(!i&&!j)continue;
     const x=ix+i,z=iz+j,key=z*128+x,h=g+step*(i*j?Math.SQRT2:1);
     const old=seen.get(key);
     if(h>max||old===false||old&&old.g<=h+.0001||Math.abs(x)>54||Math.abs(z)>41)continue;
     const q=[a[0]+x*step,a[1]+z*step];
     if(h+dist(q,b)>max)continue;
     if(!open(q)){seen.set(key,false);continue}
     if(!open(lerp2(p,q,.5)))continue;
     push(x,z,q,h,node)
   }
 }
}
