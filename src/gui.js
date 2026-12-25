import {body} from './posture.js';
import {data,d2,xin} from './places.js';
import {spatialIndex} from './solids.js';
import {gallery,patioLevel,guiOutdoorBlocked,apron} from './gui-terrace.js';

// t goes from the courtyard door to the street, x is on the visitor's right.
// The two outside faces are oblique. Keep the aisle aligned with the doors.
const source=data.edits.gui;
const {street,court,side}=source;
const {hall,roadside,sideX,sideT,streetLimit}=xin.guiFront;
const length=d2(court.center,street.center);
export const gui={...source,axis:hall.az,length,opening:4.08,lintel:3.39,sideX,sideT,
 alleyWall:sideX-4.21,deadEnd:sideT+5,level:apron.height,ceiling:4.2};
export const alongGui=(t,x=0)=>hall.at(t,x),guiLocal=hall.local;
export const guiDoors=[street,court,side].map(d=>({...d,...xin.frame(d.center,d.az),opening:d===side?2.78:gui.opening}));
export const doorLocal=(d,p)=>d.local(p);
const [road,front]=guiDoors;
const shape=data.buildings.find(b=>b.id==='B09').rings[0][0];
export const footprint=shape.map(guiLocal);
export function rearExtent(x){
 if(x>=footprint[3][1])return length+x*Math.tan(road.az-hall.az-Math.PI/2);
 const i=x<footprint[2][1]?1:2;
 const [t1,x1]=footprint[i],[t2,x2]=footprint[i+1];
 return t1+(t2-t1)*(x-x1)/(x2-x1)
}
// In plan the end of the dining terrace cuts across the return path
// obliquely. Fill that triangle at the same level as the tables, then
// roll down to courtyard grade. The opening beside the tanks ends at bikes.
const endA=guiLocal(apron.wing.at(apron.start,0)),endB=guiLocal(apron.wing.at(apron.start,apron.depth));
export const joinEdge={a:endA,b:endB,base:-11.72};
export const spur={lo:-7.82,hi:-5.54,far:-29.05,back:-32.39};
export const grade=t=>Math.min(1,Math.max(0,(t-joinEdge.base)/(endB[0]-joinEdge.base)));
export const spurGrade=x=>Math.min(1,Math.max(0,(x-spur.far)/(gui.alleyWall-spur.far)));
export function atLanding(t,x){
 if(t<joinEdge.base||t>endA[0]||x<gui.alleyWall||x>endB[1])return false;
 const fraction=t>endB[0]?(t-endA[0])/(endB[0]-endA[0]):grade(t);
 return x<=gui.sideX+fraction*(endB[1]-gui.sideX)+.001
}
// Paving fans out from the head of the side ramp, meeting the building
// corner and the landing in front of the market without covering the steps.
export const marketCourt=[[-11.72,-20.15],[-11.81,-15.37],[-20.81,-12.96],
 [-32.83,-15.49],[-39.66,-18.2],[-42.22,-31.97],[-37.45,-34.12],[-34.24,-30.41],
 [-29.68,-26.72],[-9.44,-36.05],[-2.03,-34.17],[-2.03,-24.36],[-11.72,-24.36]
].map(([t,x])=>alongGui(t,x));
// The counter at the street door continues around a shallow bend into
// the last open bay. All users of the frontage share these two segments.
export const buffet={start:2.35,bend:11.96,end:19.58,t:21.36,back:23.17};
// Tiled pier overlapping the backs of both counters at the oblique joint.
export const buffetPier={x:19.8,t:buffet.back+.15,w:.94,d:1.41};
export const buffetEdge=x=>buffet.t+(buffet.back-buffet.t)*Math.max(0,x-buffet.bend)/(buffet.end-buffet.bend);
export const buffetRuns=[],guiSeats=[],guiPillars=[],fixtures=[];
export const bakery={x:-6.31,t:2.64,width:6.31,depth:1.48,wall:2.11};
// The poster ends just before the side-door jamb. A tray cart fills the
// space between its left edge and the wall behind the pastry counter.
export const returnDesk={x:-19.18,t:4.64,span:2.78,depth:1.86};
const cartEnd=returnDesk.t-returnDesk.span/2;
export const trayCart={x:-19.05,t:(bakery.wall+cartEnd)/2,span:cartEnd-bakery.wall,depth:1.98};
export const endStalls=[['sichuan',3.86],['noodle',2.76],['roast',3.35],['rice',2.16],['set',2.61]];
const solids=spatialIndex(4),dining=spatialIndex(4);
function solid(x,t,w,d){solids.box(alongGui(t,x),hall.az,d,w)}
function fitting(kind,x,t,w,d){fixtures.push({kind,x,t,w,d});solid(x,t,w,d)}
function row(x,t,blue=false){
 const low=(a,b,w,d)=>dining.box(alongGui(b,a),hall.az,d,w);
 guiSeats.push([t,x,blue]);low(x,t,.773,1.549);
 for(const i of [-1,1])for(const s of [-1,1])low(x+.625*s,t+.472*i,.415,.426)
}
// Leave a straight cross-aisle to the side door and a full circuit around the
// blue chair island. Keep the same footprints at both rendering quality levels.
for(const x of [-15.14,-12.82,-10.50,-8.18,-5.86,-3.54]){
 for(const t of [9.97,11.96,13.95,16.84,18.83,20.82]){
   if(t<rearExtent(x-1)-1.02)row(x,t)
 }
}
// The photographer sat between the pastry display and the return desk,
// facing the side door. Maintain passages at both ends and between groups.
for(const x of [-15.78,-13.43,-11.08,-8.08,-5.87,-3.66]){
 row(x,5.54);
 if(x< -10)row(x,3.55)
}
for(const x of [3.76,5.97,8.18,11.31,13.52,15.73]){
 for(const t of [12.06,14.23,16.4,18.57])row(x,t,t>14.3||x>8.3)
}
for(const [x,t] of [[-11.93,15.41],[-3.33,15.41],[-3.33,8.95],[2.55,11.74],[9.75,13.3],[9.75,18.36],[17.04,18.36]]){
 guiPillars.push([t,x]);solid(x,t,.68,.68)
}
fitting('microwave',-2.68,15.41,.61,.64);
for(const [key,{x,t,depth,span}] of [['return',returnDesk],['cart',trayCart]])fitting(key,x,t,depth,span);
fitting('sideSteps',-18.39,15.31,3.38,8.18);
fitting('escalator',8.55,2.21,11.52,4.5);
fitting('bakery',bakery.x,bakery.t,bakery.width,bakery.depth);
fitting('clay',3.62,6.46,1.48,4);
fitting('south',12.16,7.81,15.66,1.3);
const endLength=endStalls.reduce((total,[,w])=>total+w,0);
fitting('east',20.2,buffet.back-endLength/2,1.38,endLength);
for(const [from,to,key] of [[buffet.start,buffet.bend,'buffet'],[buffet.bend,buffet.end,'greenMeal']]){
 const dt=buffetEdge(to)-buffetEdge(from),dx=to-from;
 const angle=Math.atan2(dt,dx)-Math.PI/2,w=Math.hypot(dx,dt),d=1.39;
 const x=(from+to)/2-.675*Math.cos(angle),t=buffetEdge((from+to)/2)-.675*Math.sin(angle);
 const f=xin.frame(alongGui(t,x),hall.az+angle);
 const ring=[[-1,-1],[-1,1],[1,1],[1,-1]].map(([u,v])=>f.at(u*w/2,v*d/2));
 const section={kind:'buffet',x,t,w,d,key,f,ring};
 buffetRuns.push(section);fixtures.push(section);
 solids.box(f.center,f.az,w,d)
}
// Small open bays at the two jambs. The microwave, chairs, return desk,
// trays, partitions, rails and front of each serving counter stop the camera.
solid(2.53,1.24,.44,1.46);
solid(2.72,2.93,.29,2.42);
solid(-15.08,bakery.wall,11.24,.25);
solid(buffetPier.x,buffetPier.t,buffetPier.w,buffetPier.d);
for(const [x,t,w,d] of [[-24.2,7.06,.32,11.07],[-22.25,12.47,4.32,.19],
 [-23.82,5.27,.87,3.83],[-23.73,2.25,.96,1.92],[-23.25,11.93,1.84,.92],
 [-20.74,11.91,.96,1.1],[-26.58,-2.31,5.06,7.28],[-26.566,-8.232,4.47,.821],
 [-30.76,-4.93,2.52,5.73],[-24.21,-9.01,.17,.17],[-20.204,-8.973,.72,1.198],[-24.12,-5.42,.19,.19],[-20.18,-4.44,.19,.19]]){
 solid(x,t,w,d)
}
// A metal cabinet and a small seat stand between the plant rack and the
// blind end, against the ochre wall facing the exit. Keep the aisle open.
export const alleyCabinet={t:7.817,x:gui.alleyWall+.502,w:.832,d:.66};
const cabinet=alleyCabinet;
solid(cabinet.x,cabinet.t,cabinet.d+.058,cabinet.w);
solid(gui.alleyWall+.561,7.182,.492,.422);
for(const u of [-3.81,3.81])solids.box(road.at(u,2.32),road.az,.42,.42);
solids.box(road.at(-7.13,1.1),road.az,1.96,.64);
export const guiBlocked=(p,r,above=false)=>solids.blocked(p,r)||!above&&dining.blocked(p,r);
const near=([x,y])=>x>=-326&&x<=-215&&y>=-211&&y<=-105;
export function inGui(p){
 if(!near(p))return false;
 const [t,x]=guiLocal(p);
 if(x<sideX||x>20.88||t>rearExtent(x)||front.local(p)[1]>0)return false;
 if(x< -2.94&&t<bakery.wall+.1)return false;
 if(x>2.78&&t<8.45||x>=buffet.start&&t>buffetEdge(x)+.1)return false;
 return true
}
export function inAlley(p){
 const [t,x]=guiLocal(p);
 return t>=-11.72&&t<=gui.deadEnd&&x>=gui.alleyWall&&x<sideX
}
export const guiFlights=[
 {name:'有滋有味餐厅 · 楼梯与扶梯',message:'桂苑二楼暂未开放',at:[2.79,2.48]},
 {name:'桂苑餐厅 · 侧门楼梯',message:'桂苑二楼暂未开放',at:[-18.39,11.22]}
];
export function nearGuiFlight(p){
 if(!inGui(p))return;
 const [t,x]=guiLocal(p);
 if(x>.68&&x<3.1&&t>.48&&t<4.48)return guiFlights[0];
 if(x< -16.38&&t>9.04&&t<11.48)return guiFlights[1]
}
const junctionNotice={name:'桂苑侧门',message:'左转经过热泵机组，可回到院内'};
const endNotice={name:'桂苑侧巷',message:'前方不通，请原路返回'};
const streetNotice={name:'桂苑临街门',message:'此处到达边界，沿盲道往回可到欣苑大门'};
// Give directions only on approach, never when moving parallel to the wall.
export function guiNotice(p,heading){
 if(!near(p))return;
 const flight=nearGuiFlight(p);
 if(flight||!Number.isFinite(heading))return flight;
 if(inAlley(p)){
   const [t,x]=guiLocal(p);
   if(t>gui.deadEnd-1.85&&Math.sin(heading+hall.az)>.52)return endNotice;
   if(Math.abs(t-sideT)<1.63&&x<sideX-1.41&&Math.cos(heading+hall.az)>.51)return junctionNotice
 }
 const [u,v]=roadside.local(p);
 if(u>streetLimit-1.58&&u<streetLimit+.23&&v>0&&v<11.79&&Math.sin(heading+roadside.az)>.52)return streetNotice
}
export function guiZone(p){
 if(!near(p))return;
 const [u,z]=guiLocal(p);
 if(u>=spur.lo&&u<=spur.hi&&z<gui.alleyWall&&z>spur.back)return '桂苑 · 电动车棚';
 if(inAlley(p)){
   const [t]=guiLocal(p);
   return t>gui.sideT+1.84?'桂苑侧巷 · 此处不通':t>5.58?'桂苑餐厅侧门':t>1.07?'桂苑侧巷 · 花架与洗手池':'桂苑侧巷 · 热泵机组'
 }
 if(!inGui(p))return;
 const [t,x]=guiLocal(p);
 if(x< -15.82&&t<10)return '桂苑餐厅 · 侧门';
 if(x< -2.25)return '桂苑餐厅 · 左侧就餐区';
 if(x>2.25)return '桂苑餐厅 · 右侧就餐区';
 return '桂苑餐厅 · 一楼'
}
export function guiSpace(p,eye,padding=0,above=false){
 if(!near(p))return;
 const r=eye?.16+padding:inGui(p)?body.radius:body.street;
 if(guiOutdoorBlocked(p,r,above)||guiBlocked(p,r,above))return false;
 const [t,x]=guiLocal(p),[u,v]=roadside.local(p);
 // Only the gap in each facade is passable, including from outside.
 for(const door of guiDoors){
   const [a,b]=door.local(p);
   if(Math.abs(b)>.52+r)continue;
   if(Math.abs(a)<door.opening/2-r)return true;
   if(Math.abs(a)<door.width/2+1+r)return false
 }
 if(v>0&&u> -41.15&&u<streetLimit+2.5){
   if(u>streetLimit-r&&v<12.4)return false;
   if(v<.49+r)return false;
   // The last handrail ends at u ≈ -5. Keep the broad paved landing
   // level and open all the way from the tactile strip to the stair axis.
   if(v<7.32||u> -4.39&&v<11.64-r)return true
 }
 if(t>=spur.lo&&t<=spur.hi&&x<=gui.alleyWall+r&&x>spur.far-1){
   return t>=spur.lo+r&&t<=spur.hi-r
 }
 if(atLanding(t,x)&&x>sideX)return true;
 if(inAlley(p)){
   if(t>=gui.deadEnd-r||x<=gui.alleyWall+r)return false;
   if(t>footprint[0][0]-.33&&x>sideX-.27-r)return false;
   return true
 }
 if(!inGui(p))return;
 if(t>rearExtent(x)-.29-r||x<sideX+.25+r||x>19.5-r)return false;
 if(front.local(p)[1]>-.33-r)return false;
 if(x< -2.87+r&&t<bakery.wall+.17+r||x>2.69-r&&t<8.51+r||x>buffet.start-.12-r&&t>buffetEdge(x)-r)return false;
 return true
}
export function guiLevel(p,feet=false){
 if(!near(p))return 0;
 const step=patioLevel(p,feet);
 if(step)return step;
 if(inGui(p))return gui.level;
 const [u,v]=road.local(p);
 if(v>=0&&v<=3.96&&Math.abs(u)<4.4)return gui.level*Math.max(0,1-v/3.96);
 const [t,x]=guiLocal(p);
 if(t>=spur.lo&&t<=spur.hi&&x<=gui.alleyWall&&x>=spur.far)return gui.level*spurGrade(x);
 if(inAlley(p)||atLanding(t,x))return gui.level*grade(t);
 return 0
}
export function guiCeiling(p){
 if(!near(p))return Infinity;
 let cap=Infinity;
 for(const d of guiDoors){
   const [u,v]=doorLocal(d,p);
   // Start lowering the eye on approach to the lintel. The field of
   // available headroom is continuous along the wall as well as across it.
   const gap=Math.max(0,Math.abs(u)-2.95,Math.abs(v)-.86);
   cap=Math.min(cap,gui.level+2.4+.76*gap);
   if(d===road)cap=Math.min(cap,3.15+.76*Math.max(0,Math.abs(u)-4.5,v-3.1,-v))
 }
 if(inAlley(p))return Math.min(cap,3.31);
 return Math.min(cap,gallery(p)?3.74:inGui(p)?gui.ceiling-.3:Infinity)
}
