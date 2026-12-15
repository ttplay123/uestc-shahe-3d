import {basis,data,d2} from './places.js';

// The local +v axis points out of the north entrance. Furniture and collisions share this frame.
export const rear=data.edits.rear;
const {center,az,width,wall}=rear,c=Math.cos(az),s=Math.sin(az);
export const atRear=basis(center,az);
export function hallLocal([x,y]){
 const dx=x-center[0],dy=y-center[1];
 return [dx*c+dy*s,dx*s-dy*c]
}
export const hall={width:17.8,length:14.9,opening:3.08,lintel:3.08,counter:12.78};
export const tables=[];
for(const side of [-1,1])for(const u of [3.1,6.68])for(const v of [-3.04,-6.38,-9.72])tables.push([side*u,v]);
export function inHall(p){
 const [x,v]=hallLocal(p);
 return v<0&&v>-hall.length&&Math.abs(x)<hall.width/2;
}
// An undefined result leaves points outside the hall to the normal campus collision check.
export function hallSpace(p,camera=false){
 const [x,v]=hallLocal(p),u=Math.abs(x),r=camera?.12:.25;
 if(u>hall.width/2||v< -hall.length||v>.55)return;
 if(v>-.3-r)return u<hall.opening/2-r;
 if(v< -hall.counter+.58+r||u>hall.width/2-.25-r)return false;
 if(camera)return true;
 return !tables.some(([a,b])=>Math.abs(x-a)<.97+r&&Math.abs(v-b)<1.03+r)
}
export function doorFraction(p){
 if(!p)return 0;
 const [u,v]=hallLocal(p);
 const t=Math.min(1,Math.max(0,(4.55-Math.hypot(u*.93,v))/2.55));
 return t*t*(3-2*t)
}
// Split just the measured wall span, retaining the original roof, floor and facade UVs.
export function splitRearWall(poly){
 const ring=poly[0];
 for(let i=1;i<ring.length;i++){
   const a=ring[i-1],b=ring[i];
   if(!wall.every(pt=>d2(pt,a)<.01||d2(pt,b)<.01))continue;
   const half=Math.sign(hallLocal(a)[0])*width/2;
   const cut=ring.slice();
   cut.splice(i,0,atRear(half,0),atRear(-half,0));
   return [cut,...poly.slice(1)]
 }
 return poly
}
export function overDoor(p,q){
 const [u,v]=hallLocal(p),[x,y]=hallLocal(q);
 return Math.abs(v)<.01&&Math.abs(y)<.01&&Math.max(Math.abs(u),Math.abs(x))<width/2+.01
}
