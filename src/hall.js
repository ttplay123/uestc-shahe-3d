import {body} from './posture.js';
import {basis,data,d2,indexById,lerpXY} from './places.js';
import {frontPoint as dining,stair} from './activity.js';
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
const sideX=hallLocal(data.landmarks.L14[1])[0];
const rightDoor={...front,center:lerpXY(...facade,(sideX-near[0])/(far[0]-near[0])),width:4.08};
export const hall={left:far[0]+.36,right:near[0]-.18,length,frontX,sideX,exit:-frontV,opening:3.08,lintel:3.08};
// Control lines on the approved 1152 × 1548 plan. Local +x runs to the
// diner's left on entering, t runs from the north door towards the plaza.
export const X=u=>u<=490?frontX+(490-u)*(hall.right-frontX)/400:
 u<=741?(741-u)*frontX/251:(u-741)*hall.left/267;
export const T=y=>(y-180)*length/1102;
export const planPoint=(u,y)=>atRear(X(u),-T(y));
export const link={north:T(555),south:T(716),vestibule:T(293),curtain:T(285),turn:T(835)};
// The side facing the serving windows is on the right when leaving by the rear exit.
export const washWall=X(774),washWidth=1.24,stepDepth=.56;
export const washrooms=[
 {name:'男洗手间',t:1.74,color:'#295979'},
 {name:'女洗手间',t:4.91,color:'#963f5c'}
].map(r=>({...r,center:atRear(washWall,-r.t),az:az+Math.PI/2}));
export const rack={x:X(685)-.46,t:T(731),w:.75,d:1.56};
export const aisle=t=>t>link.turn?frontX:0;
export const along=(t,x=0)=>atRear(aisle(t)+x,-t);
export const indoorPortals={A15:dining(0,2.1),L08:rear.center,L14:rightDoor.center};
export const entranceDoors=[
 {id:'A15',pt:indoorPortals.A15,az:stair.az,opening:hall.opening},
 {id:'L14',pt:rightDoor.center,az:front.az,opening:2.68}
];
export const tables=[],pillars=[],counters=[],dividers=[],screens=[],floors=[];
const fixtures=spatialIndex(4),seating=spatialIndex(4);
function rect(u,y,b,z){
 const x0=X(u),x1=X(b),t0=T(y),t1=T(z);
 return {x:(x0+x1)/2,t:(t0+t1)/2,w:Math.abs(x0-x1),d:Math.abs(t0-t1)}
}
function solid(item){
 const {x,t,w,d}=item;
 fixtures.box(atRear(x,-t),az,w,d);
 return item
}
const floor=(...a)=>floors.push(rect(...a));
floor(696,180,774,293);
floor(141,293,799,555);
floor(685,555,799,591);
floor(685,591,1008,716);
floor(90,716,1008,1038);
floor(324,1038,1008,1282);
function panel(u,y,b,z,kind='wall'){
 const item=rect(u,y,b,z);
 item.w=Math.max(item.w,.22);item.d=Math.max(item.d,.22);
 dividers.push(solid({...item,kind}))
}
panel(696,180,696,293,'exit');
// The two recesses are rendered separately. The step and door frames stay solid.
solid({x:washWall+stepDepth/2,t:link.vestibule/2,w:stepDepth,d:link.vestibule});
solid(rack);
panel(141,293,696,293);
panel(774,293,799,293);
panel(141,293,141,555);
panel(141,555,685,555);
panel(685,555,685,716,'green');
panel(799,546,799,591);
panel(785,591,799,591);
// The wall ends at window 16. Its return must not meet the bakery's short arm.
panel(785,591,785,654);
panel(90,716,685,716);
panel(90,716,90,739);
panel(90,1017,90,1038);
panel(90,1038,324,1038);
panel(324,1038,324,1282);
panel(593,295,680,377,'returns');
panel(590,1054,642,1158,'returns');
// Face is expressed in plan directions, always towards the customer.
function bar(u,y,b,z,face,name,color,kind='window'){
 const r=rect(u,y,b,z);
 const angle=az+({up:0,down:Math.PI,left:Math.PI/2,right:-Math.PI/2})[face];
 const horizontal=face==='up'||face==='down';
 counters.push(solid({...r,angle,face,name,color,kind,len:horizontal?r.w:r.d,depth:horizontal?r.d:r.w}))
}
bar(141,492,304,555,'up','自选餐','#789d53');
bar(304,492,482,555,'up','酱香拌面','#ad4837');
bar(482,492,685,555,'up','米线','#e9dfbf');
bar(799,293,856,415,'left','荤素拼餐','#aa4336');
bar(799,415,856,546,'left','盖饭','#ede3be');
bar(410,716,546,781,'down','山林自选区','#188957');
bar(546,716,685,781,'down','自选餐','#188957');
bar(799,591,946,654,'down','山林拌菜','#f4eddd','16');
bar(946,627,1008,914,'left','炒饭','#f1e7cf','13');
bar(946,914,1008,1087,'left','阳光早餐','#457484');
bar(946,1087,1008,1279,'left','特色面食','#b64433');
bar(324,1038,418,1129,'right','小吃','#a3432b');
bar(324,1129,418,1279,'right','誉淳豆语','#ae2732','drink');
// Both runs face diners. The long glass case and the left row share the same front line.
bar(785,716,799,781,'left','熊猫糕升','#d9c291','island');
bar(799,764,905,781,'down','熊猫糕升','#d9c291','island');
const bevelStart=planPoint(904,654),bevelEnd=planPoint(946,696);
export const bevel={
 center:lerpXY(bevelStart,bevelEnd,.5),width:d2(bevelStart,bevelEnd),
 angle:Math.atan2(bevelEnd[1]-bevelStart[1],bevelEnd[0]-bevelStart[0])
};
fixtures.box(basis(bevel.center,bevel.angle)(0,-.62),bevel.angle,bevel.width,1.24);

for(const [xs,ys] of [
 [[301,470],[320,433]],[[179,326],[823,936]],[[850,910],[668]],
 [[706,853],[1005]],[[541],[904,1005]],[[682,869],[1122]]
]){
 for(const u of xs)for(const y of ys){
   const x=X(u),t=T(y);
   pillars.push([x,-t]);fixtures.box(atRear(x,-t),az,.79,.79)
 }
}
for(const y of [348.5,405]){
 const {x,t,w}=rect(155,y,279,y);
 screens.push([x,t,w]);fixtures.box(atRear(x,-t),az,w,.22)
}
function seats(xs,ys,colour,places=4){
 for(const u of xs)for(const y of ys){
   const x=X(u),v=-T(y),w=places===2?1.02:1.83;
   tables.push([x,v,colour,places]);
   seating.box(atRear(x,v),az+Math.PI/2,w+.03,1.94)
 }
}
const mint='#9dccc0',wood='#cfa978';
seats([186,256],[320,377,433],mint);
seats([348,419,516],[320,433],wood);
seats([516],[377],wood);
seats([585,651],[433],wood);
seats([143,216,290,363],[762,824],'#c3b6db');
seats([143,216,290,363],[935,994],'#b1ccdf');
seats([830,886],[733],mint,2);
// Continue the mint seating through the open bays, leaving the column line
// and both east-west aisles clear of chairs.
seats([582,647],[894,953,1005],mint);
seats([710,769,828],[894,953],mint);
seats([777],[1005],mint);
seats([716,777,838],[1054,1103,1152],mint);
seats([578,641,704,767,830],[1245],mint);

function onFloor(x,t) {
 return floors.some(r=>Math.abs(x-r.x)<=r.w/2+.001&&Math.abs(t-r.t)<=r.d/2+.001)
}
export function inHall(p){
 const [x,v]=hallLocal(p),t=-v;
 if(x<hall.left||x>hall.right||t<0||t>hall.exit)return false;
 return onFloor(x,t)||t>=length&&Math.abs(x-frontX)<2.25
}
export function hallZone(p){
 if(!inHall(p))return '';
 const t=-hallLocal(p)[1];
 if(t<link.vestibule)return '阳光餐厅 · 后门通道';
 if(t<link.north)return '阳光餐厅 · 后厅';
 if(t<=link.south&&hallLocal(p)[0]>=X(785))return '美食休闲广场';
 return '阳光餐厅 · 前厅'
}
export function hallSpace(p,camera=false,padding=0){
 const [x,v]=hallLocal(p),t=-v,r=camera?.16+padding:body.radius;
 if(x<hall.left-.3||x>hall.right+.3||v>1.4||t>hall.exit+1.2)return;
 if(t<.38+r){
   if(Math.abs(x)<rear.width/2+.3&&v<.45+r)return Math.abs(x)<hall.opening/2-r;
   return
 }
 if(t>length-.47-r){
   if(Math.abs(x-sideX)<2.4+r&&t<length+.54+r)return Math.abs(x-sideX)<entranceDoors[1].opening/2-r;
   const half=t<hall.exit-r-.12?2.22:hall.opening/2;
   if(Math.abs(x-frontX)<half-r)return true;
   if(t<length)return false;
   if(Math.abs(x-frontX)<9.34+r&&t<hall.exit+.46+r)return false;
   return
 }
 if(!onFloor(x,t))return;
 if(x<hall.left+.18+r||x>hall.right-.17-r)return false;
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
const doors=[rear,front,rightDoor,upstairs,...guiDoors].map(({wall,center,width,az,id})=>{
 const f=basis(center,az);
 return {wall,a:f(-width/2,0),b:f(width/2,0),lintel:id==='L05'?3.46:['B09','L11','L21'].includes(id)?gui.lintel:hall.lintel}
});
// The dining bay faces the court-side street across two OSM wall sections.
export const diningWindows=[];
const exterior=indexById.A15.rings[0][0];
for(let i=1;i<exterior.length;i++){
 const wall=[exterior[i-1],exterior[i]];
 const [a,b]=wall.map(hallLocal);
 if(Math.min(a[0],b[0])<hall.right||Math.max(a[0],b[0])>hall.right+.55)continue;
 const first=Math.max(T(739),Math.min(-a[1],-b[1]));
 const last=Math.min(T(1017),Math.max(-a[1],-b[1]));
 if(last-first<.1)continue;
 const point=t=>lerpXY(...wall,(-t-a[1])/(b[1]-a[1]));
 const A=point(first),B=point(last);
 diningWindows.push({wall,a:A,b:B,lintel:3.83})
}
doors.push(...diningWindows);
export function openWalls(poly){
 const ring=poly[0],result=[ring[0]];
 for(let i=1;i<ring.length;i++){
   const p=ring[i-1],q=ring[i];
   const cuts=doors.filter(d=>matches(d.wall,p,q)).flatMap(({a,b})=>[a,b]);
   result.push(...cuts.filter(c=>d2(c,p)>.001&&d2(c,q)>.001).sort((a,b)=>d2(p,a)-d2(p,b)));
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
