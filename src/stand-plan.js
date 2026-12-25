import {st,standLocal,stand,limit} from './north-grid.js';
import {arcade,turnWall,shortRail,washDoors,flank,hall} from './stand-layout.js';
import {grade,poolWall,within} from './field-plan.js';
import {spatialIndex} from './solids.js';

// A layer is needed only where spectators are walking over the arcade.
// For a saved link the same local point can mean either side of the slab.
export const standLayer=3,front=3.96,rear=7.56;
const up=spatialIndex(),down=spatialIndex();
const box=(set,x,t,X,T)=>set.box(st((x+X)/2,(t+T)/2),stand.az,X-x,T-t);
export const rows=10,run=.84,aisle=3.1,top=aisle+rows*run,edge=16.7;
export const sections=[
 [12.15,28.7,0,'blue'],[30.85,43.05,0,'gold'],[45.2,63.3,6,'dark'],
 [65.45,77.65,0,'gold'],[79.8,103.6,0,'blue']
];
// Each shell sits on the riser behind its own footway.
export const toeSpace=.223;
export const rowHeight=i=>front+(i+1)*(rear-front)/rows;
// Single source for both the molded shells and their interaction points.
export function standSeats(put){
 for(const [x,X,first,key] of sections){
   const count=Math.floor((X-x-.28)/.556);
   for(let row=first;row<rows;row++)for(let i=0;i<count;i++){
     const u=x+.14+(X-x-.28)*(i+.5)/count;
     put(u,aisle+run*(row+.5)+.08,rowHeight(row),key,i,row)
   }
 }
}
export const steps=[[10.12,12.15],[28.7,30.85],[43.05,45.2],[63.3,65.45],[77.65,79.8],[103.6,106]];
export const towers=[8.6,28.3,46.2,63.4,81.5,103.5];
export const walkPads=[
 [29.2,-4.7,32.55,0,front],[10.12,0,106,aisle,front],[8.18,top,106,edge,rear],
 [6.14,-.23,10.12,1.96,5.49],[3.985,8.68,8.18,10.96,3.66],[1.92,1.12,6.14,3.1,1.83]
];
// Four parallel runs with three reversals. Both the steps and the rails
// take their exact endpoints from these records. Last run opens at grade.
export const flights=[
 {x:32.55,t:-4.7,X:39.42,T:-1.96,h:front,H:grade,n:19,along:true},
 {x:8.18,t:1.96,X:10.12,T:top,h:5.49,H:rear,n:14},
 {x:6.14,t:1.96,X:8.18,T:8.68,h:5.49,H:3.66,n:12},
 {x:3.985,t:3.1,X:6.14,T:8.68,h:1.83,H:3.66,n:12},
 {x:1.92,t:3.1,X:3.985,T:8.68,h:1.83,H:0,n:12}
];
export const balustrades=[
 [10.12,0,29.2,0,front],[32.55,0,106,0,front],
 [29.2,0,29.2,-4.7,front],[29.2,-4.7,32.55,-4.7,front],[32.55,-1.96,32.55,0,front],
 [8.18,edge,106,edge,rear],[8.18,top,8.18,edge,rear],[106,top,106,edge,rear],
 [106,0,106,aisle,front],[10.12,0,10.12,aisle,front],
 [6.14,-.23,10.12,-.23,5.49],[6.14,-.23,6.14,1.96,5.49],[10.12,-.23,10.12,1.96,5.49],
 [3.985,8.68,3.985,10.96,3.66],[3.985,10.96,8.18,10.96,3.66],[8.18,8.68,8.18,10.96,3.66],
 [1.92,1.12,6.14,1.12,1.83],[1.92,1.12,1.92,3.1,1.83],[6.14,1.12,6.14,3.1,1.83],[2.46,.04,2.46,2.36,1.83]
];
for(const {x,t,X,T,h,H,along} of flights){
 for(const i of along?[t,T]:[x,X])balustrades.push(along?[x,i,X,i,h,H]:[i,t,i,T,h,H])
}
for(const x of [10.12,106])balustrades.push([x,aisle,x,top,front,rear]);
for(const [x,t,X,T] of balustrades)box(up,Math.min(x,X)-.044,Math.min(t,T)-.044,Math.max(x,X)+.044,Math.max(t,T)+.044);
// Walk along the front of a row from the stepped aisles. Keep the
// seat shells solid even if a long frame spans an entire gap. The narrow
// part is above the ankles, so use the foot lane, not the outdoor radius.
function rowAt(s,t){
 if(t<aisle||t>=top)return;
 const row=Math.floor((t-aisle)/run);
 for(const [l,r,first] of sections)if(s>=l&&s<=r&&row>=first)
   return {row,l,r,first,gap:t-aisle-row*run}
}
export function standGuide(p,q){
 if(p[2]!==standLayer)return q;
 const [u,v]=standLocal(p),[s,t]=standLocal(q);
 if(Math.abs(s-u)<Math.abs(t-v)*.85)return q;
 const row=rowAt(s,t)??rowAt(s,v);
 if(!row||row.gap>.324)return q;
 const line=aisle+row.row*run+.117;
 if(Math.abs(v-line)>.21)return q;
 const shift=Math.min(Math.abs(s-u)*.46,Math.abs(line-v));
 return st(s,v+Math.sign(line-v)*shift)
}
// No sideways step through the tall side of the empty centre.
for(const x of [45.21,63.29])box(up,x-.031,aisle+.51,x+.031,aisle+6*run-.31);
for(const x of towers)box(up,x-.64,12.44,x+.64,13.78);
// On the ground floor the diagonal is the outside of a wedge-shaped
// room. Its inside face ends at the turn, leaving the entire passage free.
const {mouth,inner,outer,left,right,end,glassEnd}=arcade;
down.polygon(turnWall);
down.box(shortRail.center,shortRail.az,shortRail.len,.082);
for(const p of [turnWall[0],st(.42,10.6244)])down.box(p,stand.az,.22,.23);
export const baseRooms=[
 [10.12,0,106,9.97],[mouth,8.68,10.12,9.97],
 [right,9.97,glassEnd,end],[glassEnd,9.97,106,18.12],[39.6,-2.58,66.4,0]
];
for(const r of baseRooms)box(down,...r);
let start=mouth;
for(const [x,X] of washDoors){
 box(down,start,9.97,x,inner);
 box(down,x,9.97,X,10.38);
 start=X
}
box(down,start,9.97,right,inner);
box(down,29.2,-4.7,39.42,0);
box(down,0,0,10.12,8.68);
// Folded gate leaves stand against the jambs, outside the walking line.
for(const x of [1.92,3.985])box(down,x-.074,8.68,x+.074,8.86);
export const panelTank={s:1.005,t:2.07,w:1.57,d:1.86};
export const roundTank={s:5,t:-.04,r:.768};
const {s,t,w,d}=panelTank;
box(down,s-w/2,t-d/2,s+w/2,t+d/2);
down.disc(st(roundTank.s,roundTank.t),roundTank.r);
const band=(s,t)=>s>=-5.6&&s<=107&&t>=-6&&t<=22.8;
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
 if(test(s,t,10.12,aisle,106,top)){
  if(s>=45.2&&s<=63.3&&t<aisle+6*run)return front;
  const a=rowAt(s,t);
  if(a){
   return rowHeight(a.gap<toeSpace?a.row-1:a.row)
  }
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
 if(h>grade+.27||t<=-1.96&&s>=32.55||test(s,t,1.92,3.1,3.985,8.68))
   return [q[0],q[1],standLayer]
}
export function standHeight(p,feet=false){
 if(p[2]===standLayer)return terrace(...standLocal(p),feet)
}
export function standSpace(p,r,eye=false){
 const upper=p[2]===standLayer;
 const [s,t]=standLocal(p);
 if(!band(s,t))return upper?false:undefined;
 if(upper){
   if(terrace(s,t)===undefined||up.blocked(p,r))return false;
   // A full retaining wall supports the first occupied central row.
   // Bound the lower plaza at its face, including the railing foot.
   if(s>=45.2&&s<=63.3&&t>=aisle+6*run-.374&&t<aisle+6*run)return false;
   const a=rowAt(s,t);
   if(eye||!a)return true;
   return a.gap>=.012&&a.gap<=toeSpace-.001
 }
 if(s>39.415&&s<40.24&&t>-4.7+r+.05&&t< -1.96-r-.05)return true;
 if(s<3.985-r-.074&&s>1.92+r+.074&&t>=8.68&&t<=9.26)return true;
 if(down.blocked(p,r))return false;
}
export function standCeiling(p){
 const [s,t]=standLocal(p);
 if(!band(s,t))return;
 if(p[2]===standLayer){
   if(s<6.14&&t>=1.12&&t<=8.68)return 5.85;
   return 10.46
 }
 if(underRoof(s,t))return 3.13
}
const underRoof=(s,t)=>test(s,t,mouth,9.97,right,outer)||test(s,t,left,outer,right,end)||
 test(s,t,.42,8.68,mouth,flank(s));
export const inArcade=p=>p[2]!==standLayer&&underRoof(...standLocal(p));
export function standInfo(p){
 const [s,t]=standLocal(p);
 if(p[2]===standLayer)return s<10.12?'看台侧梯':t<0?'看台正面小梯':'西操场看台';
 // The HUD keeps the last known location between named areas. Refresh it
 // on the other side of the lane rather than leaving visitors "inside" the club.
 if(s>34&&s<hall.far+5&&t>18.12&&t<89.2&&!within(p,poolWall)){
   if(t>=48.73&&s<88)return '羽毛球馆旁草坪';
   if(t>=hall.inner&&s>=hall.far&&t<=hall.outer)return '羽毛球馆 · 泳池一侧';
   if(t>hall.outer&&t<=48.73)return '羽毛球馆外侧';
   if(s>=hall.near&&t<hall.inner)return '羽毛球馆与看台之间'
 }
 if(!band(s,t))return;
 if(underRoof(s,t))return s>=left?'健身俱乐部门外':s<mouth?'看台侧梯口':'看台下檐廊'
}
