// Seat anchors use the same frames, floor tags and layout lists as the
// rendered furniture. Heights are measured at the top of the cushion.
import {frame,grid,offset,st} from './north-grid.js';
import {library,at,base,L,interior,serviceSeats,chairAngle,benches,parasols,sides} from './library-furniture.js';
import {libraryPoint,plazaBenches} from './library-layout.js';
import {teachingLevels,teachingSpace} from './teaching-plan.js';
import {librarySpace} from './library-plan.js';
import {tables,inHall,atRear,rear as hallRear} from './hall.js';
import {guiSeats,alongGui,gui,inGui,inAlley} from './gui.js';
import {outdoorSeats,gallery} from './gui-terrace.js';
import {diningTables,entryY,videoRoom,outdoorSets} from './video-rooms.js';
import {food,room,inFood,fittings,longTables,booths} from './food-plan.js';
import {xin} from './places.js';
import {market,staffStools,insideMarket} from './market-plan.js';
import {dormAt,storey,fixtures,dormSpace} from './xin3-plan.js';
import {gardenSeats} from './academic-plan.js';
import {benches as northBenches} from './north-land-plan.js';
import {rear} from './rear-plan.js';
import {district} from './east-campus-plan.js';
import {teamSeats,passage} from './field-plan.js';
import {squareBeds,gardenHeight} from './garden-plan.js';
import {standSeats,standLayer} from './stand-plan.js';
import {lensSpace} from './routes.js';
import {groundLevel} from './walking.js';

const bin=1.6,gridKey=(x,y,layer)=>x+y*2048+(layer||0)*4194304;
const cells=new Map();
export const seats=[];
const toward=(p,q)=>Math.atan2(q[0]-p[0],q[1]-p[1]);
function add(area,p,face,floor,h,kind='bench',desk=0,options){
 const yaw=typeof face==='number'?face:toward(p,face);
 const chair={area,p,yaw,floor,h,kind,desk,id:seats.length,...options};
 seats.push(chair);
 const k=gridKey(Math.floor(p[0]/bin),Math.floor(p[1]/bin),p[2]);
 if(!cells.has(k))cells.set(k,[]);
 cells.get(k).push(chair)
}

const heights={wood:.4615,grey:.4695,bow:.473,slat:.4555,stool:.668};
const deskHeight={ledge:.978,round:.755};
for(const n of [1,2]){
 const {chairs,desks,tables}=interior[n];
 for(const c of chairs){
   const t=desks[c.id],edge=Math.max(Math.abs(c.x-t.x)-t.w/2,Math.abs(c.d-t.d)-t.b/2);
   add('library',at(c.x,c.d,n),-chairAngle(c,desks)-library.az,base(n),heights[c.kind],c.kind,deskHeight[t.kind]??.747,
     {loose:true,owner:c,edge,carrel:t.kind==='sideDesk'})
 }
 for(const c of tables)if(c.kind==='wing')add('library',at(c.x,c.d,n),-c.az-library.az,base(n),.45,'wing',0,{owner:c})
}
for(const c of serviceSeats)add('library',at(c.x,c.d),-c.az-library.az,base(1),heights[c.kind],c.kind,0,{loose:true,owner:c,edge:.638});
for(const b of benches)for(const t of [-.694,0,.694]){
 const [x,d]=b;
 add('library',at(x,d+t),at(x*.91,d+t),L.garden,.474,'bench',0,{owner:b,span:[1.2+Math.sign(x)*t,1.2-Math.sign(x)*t]})
}
for(const table of parasols)for(let i=0;i<8;i++){
 const [x,d]=table;
 const a=Math.PI*(i+.5)/4;
 add('library',at(x+1.205*Math.cos(a),d+1.205*Math.sin(a)),at(x,d),L.garden,.473,'patio',.788,{owner:table})
}
for(const [x,v,,count] of tables){
 const f=frame(atRear(x,v),hallRear.az+Math.PI/2);
 for(const u of count===2?[0]:[-.48,.48])for(const s of sides)add('hall',f.at(u,s*.723),f.at(u,0),.058,.455,'dining',.765)
}
for(const [t,x] of guiSeats)for(const a of sides)for(const b of sides){
 const u=t+.472*a;
 add('gui',alongGui(u,x+.625*b),alongGui(u,x),gui.level,.458,'dining',.80)
}
for(const [f,u,v] of outdoorSeats)for(const a of sides)for(const b of sides){
 const x=u+.404*a;
 add('terrace',f.at(x,v+.632*b),f.at(x,v),gui.level,.4815,'dining',.80,{loose:true,edge:.2285})
}
add('alley',alongGui(7.182,gui.alleyWall+.561),alongGui(7.182,gui.alleyWall+1),gui.level,.4675,'wood',0,{loose:true});
for(const [u,v] of diningTables){
 const f=grid(u,v);
 for(const a of sides)for(const b of sides)add('feng',f.at(.628*a,.357*b),f.at(0,.357*b),entryY,.455,'dining',.779)
}
for(const {x,z,kind} of fittings)if(kind==='stool'){
 const p=food.at(x,z);
 const f=longTables.reduce((a,b)=>Math.abs(a.local(p)[0])<Math.abs(b.local(p)[0])?a:b);
 add('xibei',p,x===.856?food.at(.401,z):f.at(0,f.local(p)[1]),room.floor,.47,'dining',.794,x===.856?null:{loose:true,edge:.19})
}
function openEnd(p,face,outlet){
 const a=toward(p,face);
 return {end:Math.sign((outlet[0]-p[0])*Math.cos(a)-(outlet[1]-p[1])*Math.sin(a))}
}
// A continuous booth has no internal aisle. Enter each cushion at its
// open end. Reaching for a spot by the window would cross other seats.
for(const {f,w,turn} of booths)for(const s of sides){
 const u=(turn?1:-1)*(w/2-.393);
 const p=f.at(u,s*.917),face=f.at(u,0);
 add('xibei',p,face,room.floor,.4965,'booth',.811,openEnd(p,face,f.at(2*u,s*.917)))
}
for(const s of sides){
 const p=food.at(9.82,6.49+s*.754),face=food.at(9.82,6.49);
 add('xibei',p,face,room.floor,.4965,'booth',.795,openEnd(p,face,food.at(8.72,6.49+s*.754)))
}
for(const stool of staffStools){
 const [x,v]=stool;
 add('market',xin.store.at(x,v),xin.store.at(x-1,v),market.level,.5315,'wood',0,{loose:true,owner:stool,edge:.408})
}
for(const x of [6.12,6.772])add('club',xin.club.at(x,.941),xin.club.at(x,1.9),.307,.4605,'wood',0,{loose:true});
for(const group of fixtures[4])for(const {x,v,name} of group)if(name==='chair')
 add('dorm',dormAt(x,v,5),dormAt(x,v-1,5),storey(5),.453,'wood',0,{loose:true});

function bench(area,f,w,floor,h=.4575,x=0,z=0){
 const count=Math.max(1,Math.floor(w/.65));
 for(let i=0;i<count;i++){
   const u=x+w*((i+.5)/count-.5);
   add(area,f.at(u,z),f.at(u,z+1),floor,h,'bench',0,{span:[x+w/2-u,u-x+w/2]})
 }
}
for(const f of gardenSeats)bench('academic',f,2.9,.048);
for(const {f,back} of northBenches)bench('north',f,f.len,0,back?.5075:.517);
for(const {f,length,base} of [...rear.seats,...district.seats])bench('campus',f,length,base);
for(const x of teamSeats)bench('team',passage,3.63,0,.4575,x,-1.87);
for(const {f,w,benchSides} of squareBeds)for(const i of benchSides)
 bench('garden',offset(f,0,0,i*Math.PI/2),w-.06,gardenHeight,.481,0,w/2-.181);
standSeats((u,t,h)=>add('stand',[...st(u,t),standLayer],st(u,t-1),h-.36,.464,'stand'));

// The blue four-place tables outside Fenghua are a combined Blender
// mesh, independent of the indoor bank. Match its two moulded pairs.
for(const [u,v] of outdoorSets){
 const f=grid(u,v);
 for(const x of [-.347,.347])for(const z of [-.547,.547])
   add('apron',f.at(x,z),f.at(x,0),entryY,.428,'dining',.775)
}

// A stone slab has two possible poses for each spot, but no back.
// Keep the existing seat IDs stable and select the edge before scoring.
for(const slab of plazaBenches){
 const {x,z,w,h,floor}=slab,n=Math.floor(w/.65);
 for(const side of sides)for(let i=0;i<n;i++){
   const t=w*((i+.5)/n-.5),u=x+t*side;
   add('plaza',libraryPoint(u,z),libraryPoint(u,z+side),floor,h,'bench',0,
     {owner:slab,span:[w/2-t,w/2+t]})
 }
}

// Only inspect the neighbouring bins when the interaction is locked.
for(const l of teachingLevels)for(const {p,face,floor,h,kind,desk,owner} of l.seats){
 const edge={shell:l.id==='A51'?.546:.504,staff:.35,patio:.631}[kind];
 add('teaching',p,face,floor,h,kind,desk,{owner,edge,loose:!!edge})
}

// Adjacent seats in the same row are obstacles even if they share a mesh.
export function seatsNear(seat,r){
 const [x,y,n]=seat.p,near=[];
 for(let i=Math.floor((x-r)/bin);i<=Math.floor((x+r)/bin);i++)
  for(let j=Math.floor((y-r)/bin);j<=Math.floor((y+r)/bin);j++){
   const batch=cells.get(gridKey(i,j,n));
   if(batch)for(const other of batch){
     if(other!==seat&&Math.abs(other.floor-seat.floor)<.26&&
       (other.p[0]-x)**2+(other.p[1]-y)**2<r*r)near.push(other)
   }
  }
 return near
}

const sameRoom={
 hall:inHall,gui:inGui,alley:inAlley,terrace:gallery,
 feng:p=>videoRoom(p)==='feng',apron:p=>!videoRoom(p),
 xibei:inFood,market:p=>insideMarket(...xin.store.local(p))
};

// Trace only to the near edge of the furniture. Shelves, desk tops,
// partitions and other chairs may all block the path to a reading seat.
function clear(p,seat,d){
 const {kind,area,p:q}=seat;
 if(sameRoom[area]&&!sameRoom[area](p))return false;
 const lib=area==='library',rad=kind==='wing'?.596:kind==='patio'?.381:kind==='bench'?.412:.329;
 const end=lib?d-rad:kind==='booth'?d-.657:d-.42;
 for(let r=.063;r<d-.046;r+=.076){
   const a=r/d,v=[p[0]+a*(q[0]-p[0]),p[1]+a*(q[1]-p[1])];
   if(p[2])v.push(p[2]);
   if(lib){
     if(!librarySpace(v,true,.063)||r<end&&!librarySpace(v,false,.043))return false
   }else if(area==='teaching'){
     if(!teachingSpace(v,.047,false,seat.owner))return false
   }else if(area==='dorm'?!dormSpace(v,true,.06):r<end&&!lensSpace(v,-.123))return false
 }
 return true
}

export function seatAt(p,yaw){
 if(!p)return;
 const x=Math.floor(p[0]/bin),y=Math.floor(p[1]/bin);
 let best=Infinity,result,ground;
 const sx=Math.sin(yaw),sy=Math.cos(yaw);
 for(let i=x-1;i<=x+1;i++)for(let j=y-1;j<=y+1;j++){
   const batch=cells.get(gridKey(i,j,p[2]));
   if(!batch)continue;
   for(const chair of batch){
     const {p:q,kind,floor}=chair;
     const dx=q[0]-p[0],dy=q[1]-p[1],d2=dx*dx+dy*dy;
     const reach=kind==='stand'?.75:kind==='wing'?1.32:1.15;
     if(d2>reach*reach)continue;
     const d=Math.sqrt(d2),dot=(dx*sx+dy*sy)/Math.max(.001,d);
     const slab=chair.area==='plaza';
     if(slab&&dx*Math.sin(chair.yaw)+dy*Math.cos(chair.yaw)>1e-6)continue;
     const score=d+(slab?.045:.53)*(1-dot);
     if(score>=best)continue;
     ground??=groundLevel(p);
     if(kind==='stand'){
       // Only sit in the row behind this footway, never through a backrest.
       if(Math.abs(ground-floor)>.205||dx*Math.sin(chair.yaw)+dy*Math.cos(chair.yaw)>-.12)continue
     }else if(Math.abs(ground-floor)>.31||!clear(p,chair,d))continue;
     result=chair;
     best=score
   }
 }
 return result
}
