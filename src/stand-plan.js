import {st,standLocal,stand,limit} from './north-grid.js';
import {grade} from './field-plan.js';
import {spatialIndex} from './solids.js';

// A layer is needed only where spectators are walking over the arcade.
// For a saved link the same local point can mean either side of the slab.
export const standLayer=3,front=3.96,rear=7.56;
const up=spatialIndex(),down=spatialIndex();
const box=(set,x,t,X,T)=>set.box(st((x+X)/2,(t+T)/2),stand.az,X-x,T-t);
export const rows=10,run=.84,aisle=3.1,top=aisle+rows*run,edge=16.7;
export const sections=[
 [10.75,28.7,0,'blue'],[30.85,43.05,0,'gold'],[45.2,63.3,6,'dark'],
 [65.45,77.65,0,'gold'],[79.8,103.6,0,'blue']
];
export const rowHeight=i=>front+(i+1)*(rear-front)/rows;
export const steps=[[7.2,10.75],[28.7,30.85],[43.05,45.2],[63.3,65.45],[77.65,79.8],[103.6,106]];
export const towers=[8.6,28.3,46.2,63.4,81.5,103.5];
export const walkPads=[
 [29.2,-4.7,32.55,0,front],[7.2,0,106,aisle,front],[4.81,top,106,edge,rear],
 [2.46,-.34,7.2,1.96,5.49],[.07,9.95,4.81,12.28,3.66],[-2.28,.04,2.46,2.36,1.83]
];
// Four parallel runs with three reversals. Both the steps and the rails
// take their exact endpoints from these records. Last run opens at grade.
export const flights=[
 {x:32.55,t:-4.7,X:39.42,T:-1.96,h:front,H:grade,n:19,along:true},
 {x:4.81,t:1.96,X:7.2,T:top,h:5.49,H:rear,n:14},
 {x:2.46,t:1.96,X:4.81,T:9.95,h:5.49,H:3.66,n:12},
 {x:.07,t:2.36,X:2.46,T:9.95,h:1.83,H:3.66,n:12},
 {x:-2.28,t:2.36,X:.07,T:9.95,h:1.83,H:0,n:12}
];
export const balustrades=[
 [7.2,0,29.2,0,front],[32.55,0,106,0,front],
 [29.2,0,29.2,-4.7,front],[29.2,-4.7,32.55,-4.7,front],[32.55,-1.96,32.55,0,front],
 [4.81,edge,106,edge,rear],[4.81,top,4.81,edge,rear],[106,top,106,edge,rear],
 [106,0,106,aisle,front],[7.2,0,7.2,aisle,front],
 [2.46,-.34,7.2,-.34,5.49],[2.46,-.34,2.46,1.96,5.49],[7.2,-.34,7.2,1.96,5.49],
 [.07,9.95,.07,12.28,3.66],[.07,12.28,4.81,12.28,3.66],[4.81,9.95,4.81,12.28,3.66],
 [-2.28,.04,2.46,.04,1.83],[-2.28,.04,-2.28,2.36,1.83],[2.46,.04,2.46,2.36,1.83]
];
for(const {x,t,X,T,h,H,along} of flights){
 for(const i of along?[t,T]:[x,X])balustrades.push(along?[x,i,X,i,h,H]:[i,t,i,T,h,H])
}
for(const x of [7.2,106])balustrades.push([x,aisle,x,top,front,rear]);
for(const [x,t,X,T] of balustrades)box(up,Math.min(x,X)-.044,Math.min(t,T)-.044,Math.max(x,X)+.044,Math.max(t,T)+.044);
for(const [x,X,i] of sections)box(up,x,aisle+i*run,X,top);
// Allow entry from the front edge of the unseated central platform,
 // but no sideways step through the full-height end of a stepped aisle.
for(const x of [45.21,63.29])box(up,x-.031,aisle+.51,x+.031,aisle+6*run);
for(const x of towers)box(up,x-.64,12.44,x+.64,13.78);
// The closed rooms under the rake. The arcade is continuous from the last
// landing to the left turn, with the gym recessed into the long rear wall.
export const baseRooms=[
 [7.2,0,30.9,8.42],[4.95,11.92,30.9,18.12],[35.55,0,106,18.12],
 [30.9,0,35.55,8.42],[39.6,-2.58,66.4,0],[.08,16.28,4.95,18.12]
];
for(const r of baseRooms)box(down,...r);
box(down,29.2,-4.7,39.42,0);
box(down,-2.28,0,.1,9.95);
box(down,0,0,7.4,9.95);
// Only the short side passage has a railing. The covered walkway
// to the fitness club is still open between the two slender supports.
box(down,.067,9.95,.32,10.19);
box(down,.08,11.94,.414,12.285);
box(down,.13,12.23,.23,16.29);
// Coordinates here are (s,t), as on the stair landings.
export const panelTank={s:-3.06,t:1.255,w:1.34,d:2.21};
export const roundTank={s:1.14,t:-.73,r:.596};
const {s,t,w,d}=panelTank;
box(down,s-w/2,t-d/2,s+w/2,t+d/2);
down.disc(st(roundTank.s,roundTank.t),roundTank.r);
const band=(s,t)=>s>=-5.6&&s<=107&&t>=-6&&t<=19.05;
const test=(s,t,x,y,X,Y)=>s>=x&&s<=X&&t>=y&&t<=Y;
const rise=(a,b,u,n,feet)=>{
 const t=limit(u);
 return a+(b-a)*(feet?(a<b?Math.ceil(t*n):Math.floor(t*n))/n:t)
};
export function terrace(s,t,feet=false){
 for(const {x,t:z,X,T,h,H,n,along} of flights){
  if(test(s,t,x,z,X,T))return rise(h,H,along?(s-x)/(X-x):(t-z)/(T-z),n,feet)
 }
 for(const [x,z,X,T,h] of walkPads)if(test(s,t,x,z,X,T))return h;
 if(test(s,t,7.2,aisle,106,top)){
  if(s>=45.2&&s<=63.3&&t<aisle+6*run)return front;
  return rise(front,rear,(t-aisle)/(top-aisle),rows*2,feet)
 }
}
// Only the two stair feet can change levels. A camera underneath a
// balcony must never jump to the row of seats directly overhead.
export function standSurface(q,h){
 const [s,t]=standLocal(q);
 if(!band(s,t))return;
 const z=terrace(s,t);
 if(z===undefined)return;
 if(h>grade+.27||t< -1.96&&s>32.54||s<.07&&t>=2.36)
   return [q[0],q[1],standLayer]
}
export function standHeight(p,feet=false){
 if(p[2]===standLayer)return terrace(...standLocal(p),feet)
}
export function standSpace(p,r){
 const upper=p[2]===standLayer;
 const [s,t]=standLocal(p);
 if(!band(s,t))return upper?false:undefined;
 if(upper)return terrace(s,t)!==undefined&&!up.blocked(p,r);
 if(s>39.415&&s<40.24&&t>-4.7+r+.05&&t< -1.96-r-.05)return true;
 if(s<.07-r-.03&&s> -2.28+r+.03&&t>=9.95&&t<=10.6)return true;
 if(down.blocked(p,r))return false;
}
export function standCeiling(p){
 const [s,t]=standLocal(p);
 if(!band(s,t))return;
 if(p[2]===standLayer){
   if(s<2.46&&t>1.99&&t<9.99)return 5.77;
   return 10.46
 }
 if(test(s,t,-.2,8.28,35.78,18.31))return 3.13
}
export const inArcade=p=>{
 const [s,t]=standLocal(p);
 return p[2]!==standLayer&&test(s,t,-.3,8.35,35.82,18.23)
};
export function standInfo(p){
 const [s,t]=standLocal(p);
 if(p[2]===standLayer)return s<7.2?'看台侧梯':t<0?'看台正面小梯':'西操场看台';
 if(!band(s,t))return;
 if(inArcade(p))return s>30.9?'健身俱乐部门外':'看台下檐廊'
}
