import {basis,data,d2,indexById,lerpXY} from './places.js';
import {frontPoint as dining,stair,localStair} from './activity.js';
import {spatialIndex} from './solids.js';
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
const offset=hallLocal(dining(stair.u,0))[0];
const upstairs={...front,center:lerpXY(...facade,(offset-near[0])/(far[0]-near[0])),width:stair.width,id:'L05'};
const length=-hallLocal(face)[1];
export const hall={left:-22.1,right:9.45,length,frontX,exit:-frontV,opening:3.08,lintel:3.08};
export const aisle=t=>frontX*t/hall.exit;
export const along=(t,x=0)=>atRear(aisle(t)+x,-t);
export const indoorPortals={A15:dining(0,2.1),L08:rear.center};
// Local t is measured southward from the rear threshold. The two dining halls
// share a diagonal clear aisle but have independent furniture and column grids.
export const link={north:32.3,south:40.7,half:2.62,vestibule:5.45};
export function hallZone(p){
 if(!inHall(p))return '';
 const t=-hallLocal(p)[1];
 if(t<link.vestibule)return '阳光餐厅 · 后门通道';
 if(t<link.north)return '阳光餐厅 · 后厅';
 if(t<=link.south)return '美食休闲广场';
 return '阳光餐厅 · 前厅'
}
export const tables=[],pillars=[],counters=[],dividers=[],screens=[];
const fixtures=spatialIndex(4),seating=spatialIndex(4);
function panel(x,t,w,d,kind='wall'){
 dividers.push({x,t,w,d,kind});
 fixtures.box(atRear(x,-t),az,w,d)
}
for(const t of [link.north,link.south]){
 const x=aisle(t);
 panel((hall.left+x-link.half)/2,t,x-link.half-hall.left,.24,'opening');
 panel((hall.right+x+link.half)/2,t,hall.right-x-link.half,.24,'opening')
}
const cx=aisle(36.5);
panel(cx+3.62,36.5,.19,8.39,'green');
panel(cx-7,36.5,.21,8.39);
panel(-.42+2.61,2.82,.22,5.54,'exit');
panel(-.42-2.61,2.82,.22,5.54,'exit');
panel(hall.left/2-1.5,link.vestibule,-3-hall.left,.25);
panel((hall.right+2.18)/2,link.vestibule,hall.right-2.18,.25);
panel(-16.65,63.9,1.51,5.1,'returns');
const bar=(side,t,len,name,color,x=side===1?hall.right-1.39:hall.left+1.39)=>{
 counters.push({side,x,t,len,name,color});
 fixtures.box(atRear(x,-t),az,2.8,len)
};
bar(-1,11.6,10.6,'米线','#ede5ca');
bar(-1,22.7,11.4,'荤素拼餐','#ae4a38');
bar(1,12,10.6,'炒饭','#f1e5bc');
bar(1,23.25,11,'自选餐','#789d53');
bar(-1,36.5,7.64,'山林拌菜','#d5c3a9',cx-5.58);
bar(1,46,9.4,'拼菜','#e9e1cc');
bar(1,56.05,10.3,'特色面食','#cc5730');
bar(-1,46,9.65,'以称自选区','#16864c');
bar(-1,55.8,9.74,'自选套餐','#ac3928');
bar(-1,64.7,7.09,'台湾豆道','#be302c');
for(const t of [9.2,16.2,23.2,30.1,44,51,58,65]){
 for(const x of (t<32?[-15.5,-9.8,3.1]:[-16.65,-4.8,3.6])){
   if(Math.abs(x-aisle(t))<3||t>=58&&x>2||t>61&&x<-16)continue;
   pillars.push([x,-t]);
   fixtures.box(atRear(x,-t),az,.76,.76)
 }
}
for(const t of [7.4,11,14.4,18,21.4,25,28.35,42.35,45.75,49.2,52.7,56.15,59.8,63.18,66.7]){
 for(const x of [-16.32,-13.06,-9.8,-6.54,-3.28,0,3.26]){
   if(Math.abs(x-aisle(t))<3.79||t<11.7&&Math.abs(x)<2.4||t>=53&&x> -4||
      t>61&&x< -15||fixtures.blocked(atRear(x,-t),1.21))continue;
   tables.push([x,-t]);
   seating.box(atRear(x,-t),az,1.86,1.91)
 }
}
for(const [x,t,w] of [[-12.8,16.17,4.06],[-15,23.18,5.7],[3.11,23.18,4.46],[-14.7,51,5.63],[2.1,51,5.6],[-5.21,61.45,3.85]]){
 screens.push([x,t,w]);fixtures.box(atRear(x,-t),az,w,.2)
}
export function inHall(p){
 const [x,v]=hallLocal(p);
 if(x<=hall.left||x>=hall.right||v>=0||-v>hall.exit)return false;
 const [u,h]=localStair(p);
 if(h>1&&h<stair.glass+.1&&Math.abs(u)<stair.width/2+.31)return false;
 return -v<hall.length||Math.abs(x-frontX)<hall.opening/2
}
export function hallSpace(p,camera=false){
 const [x,v]=hallLocal(p),t=-v,r=camera?.16:.42;
 if(x<hall.left||x>hall.right||v>3.12||t>hall.exit+1)return;
 if(v>=-.38-r){
   if(Math.abs(x)<rear.width/2+.25&&v<.45+r)return Math.abs(x)<hall.opening/2-r;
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
 if(t>link.north&&t<link.south&&(x<cx-7||x>cx+3.6))return false;
 if(t<link.vestibule&&(x<-3||x>2.19))return false;
 return !fixtures.blocked(p,r)&&(camera||!seating.blocked(p,r))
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
const doors=[rear,front,upstairs,...guiDoors].map(({wall,center,width,az,id})=>{
 const f=basis(center,az);
 return {wall,a:f(-width/2,0),b:f(width/2,0),lintel:id==='L05'?3.46:['B09','L11'].includes(id)?gui.lintel:hall.lintel}
});
export function openWalls(poly){
 const ring=poly[0],result=[ring[0]];
 for(let i=1;i<ring.length;i++){
   const p=ring[i-1],q=ring[i];
   const cuts=doors.filter(d=>matches(d.wall,p,q)).flatMap(({a,b})=>[a,b]);
   result.push(...cuts.sort((a,b)=>d2(p,a)-d2(p,b)));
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
