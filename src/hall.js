import {basis,data,d2,indexById,lerpXY} from './places.js';
import {dining} from './activity.js';
import {gui,guiDoors} from './gui.js';

// +v points out of the rear door. Distances along the hall increase toward the main entrance.
export const rear=data.edits.rear;
const {center,az}=rear,c=Math.cos(az),s=Math.sin(az);
export const atRear=basis(center,az);
export function hallLocal([x,y]){
 const dx=x-center[0],dy=y-center[1];
 return [dx*c+dy*s,dx*s-dy*c]
}
const facade=indexById.A15.rings[0][0].slice(0,2);
const near=hallLocal(facade[0]),far=hallLocal(facade[1]);
const [frontX,frontV]=hallLocal(dining(0,2.1));
const face=lerpXY(...facade,(frontX-near[0])/(far[0]-near[0]));
const front={wall:facade,center:face,az:Math.atan2(facade[1][1]-facade[0][1],facade[1][0]-facade[0][0]),width:4.8};
const length=-hallLocal(face)[1];
export const hall={left:-22.1,right:9.45,length,frontX,exit:-frontV,opening:3.08,lintel:3.08};
export const aisle=t=>frontX*t/hall.exit;
export const along=(t,x=0)=>atRear(aisle(t)+x,-t);
export const indoorPortals={A15:dining(0,2.1),L08:rear.center};
export const tables=[],pillars=[],counters=[];
// Keep a continuous sight line between the offset doors, with cross aisles between seating bays.
for(let row=0;row<19;row++){
 if([4,9,14].includes(row))continue;
 const t=3.65+3.4*row;
 for(const side of [-1,1])for(const offset of [3.94,7.68,11.42,15.16]){
   const x=aisle(t)+side*offset;
   if(x>=hall.left+3.95&&x<=hall.right-3.95)tables.push([x,-t])
 }
}
for(let row=0;row<6;row++){
 const t=7.05+10.2*row;
 for(const side of [-1,1]){
   const x=aisle(t)+side*5.81;
   if(x>hall.left+3.55&&x<hall.right-3.55)pillars.push([x,-t])
 }
}
for(const side of [-1,1])for(const t of [17,35,53]){
 counters.push({side,x:side===1?hall.right-1.39:hall.left+1.39,t})
}
export function inHall(p){
 const [x,v]=hallLocal(p);
 return x>hall.left&&x<hall.right&&v<0&&(-v<hall.length||Math.abs(x-frontX)<hall.opening/2&&-v<hall.exit)
}
export function hallSpace(p,camera=false){
 const [x,v]=hallLocal(p),t=-v,r=camera?.16:.42;
 if(x<hall.left||x>hall.right||v>3.12||t>hall.exit+1)return;
 if(v>=-.38-r){
   if(Math.abs(x)<rear.width/2+.25&&v<.45+r)return Math.abs(x)<hall.opening/2-r;
   if(Math.abs(Math.abs(x)-3.19)<.15+r&&Math.abs(v-2.58)<.16+r)return false;
   return
 }
 if(t>length-.35-r){
   const half=t<hall.exit-r-.12?2.26:hall.opening/2;
   if(Math.abs(x-frontX)<half-r)return true;
   if(t<length)return false;
   if(Math.abs(x-frontX)<9.34+r&&t<hall.exit+.46+r)return false;
   return
 }
 if(x<hall.left+.26+r||x>hall.right-.26-r)return false;
 for(const [a,b] of pillars)if(Math.abs(x-a)<.35+r&&Math.abs(v-b)<.35+r)return false;
 for(const bar of counters)if(Math.abs(t-bar.t)<5.65+r&&Math.abs(x-bar.x)<1.4+r)return false;
 if(camera||Math.abs(x-aisle(t))<2.1)return true;
 return !tables.some(([a,b])=>Math.abs(x-a)<.97+r&&Math.abs(v-b)<1.03+r)
}
export function doorFraction(p,origin=rear.center){
 if(!p)return 0;
 const t=Math.min(1,Math.max(0,(4.55-d2(p,origin))/2.55));
 return t*t*(3-2*t)
}
// The OSM floor-height sections share vertical faces. Only their upper portions separate the volumes.
const spans=new Map();
for(const [idx,,polys] of data.solid){
 if(data.buildings[idx].id!=='A15')continue;
 for(const [ring] of polys)for(let i=1;i<ring.length;i++){
   const pair=[ring[i-1],ring[i]],key=pair.map(p=>p.join(',')).sort().join('|');
   spans.set(key,spans.has(key)?pair:null)
 }
}
const joints=[...spans.values()].filter(Boolean);
const matches=([a,b],p,q)=>d2(a,p)<.01&&d2(b,q)<.01||d2(a,q)<.01&&d2(b,p)<.01;
const doors=[rear,front,...guiDoors].map(({wall,center,width,az,id})=>{
 const f=basis(center,az);
 return {wall,a:f(-width/2,0),b:f(width/2,0),lintel:['B09','L11'].includes(id)?gui.lintel:hall.lintel}
});
export function openWalls(poly){
 const ring=poly[0],result=[ring[0]];
 for(let i=1;i<ring.length;i++){
   const p=ring[i-1],q=ring[i];
   const door=doors.find(d=>matches(d.wall,p,q));
   if(door){
     const {a,b}=door;
     if(d2(p,a)<d2(p,b))result.push(a,b);else result.push(b,a)
   }
   result.push(q)
 }
 return [result,...poly.slice(1)]
}
export function partitionHeight(p,q){
 if(joints.some(edge=>matches(edge,p,q)))return 4.22;
 const door=doors.find(({a,b})=>matches([a,b],p,q));
 if(door)return door.lintel;
 return 0
}
