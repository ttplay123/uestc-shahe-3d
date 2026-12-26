import {data,lerpXY} from './places.js';
import {spatialIndex} from './solids.js';
import {courtFrame,grid,site,gates,st,span,gymBarrier,gymReturn,limit,frame,offset} from './north-grid.js';

// The high side of the retaining kerb is the entire playing surface.
// This is a relative rise estimated from the brick approach, not GPS altitude.
export const grade=.78;
export const track=grid(-116.23,136.8,1.231);
export const netLine=51;
// The two D-shaped aprons are red. Turf ends just beyond the back nets.
export const laneGeometry={turfEnd:netLine+3,radius:34.88,bend:43.42,trackWidth:9.87,footballHalfWidth:32.78};

const solids=spatialIndex(10);
export const fieldBlocked=solids.blocked;
export const fences=[],ramps=[],barrels=[],tables=[],frames=[],exercise=[],lights=[];
const {A,B,C,F}=gates;
for(const {center,az} of data.edits.courts)frames.push(frame(center,az));
const [outer,inner]=frames;
const splitEdge=(f,side)=>f.at(-14.32,side*9.29);
for(const sign of [-1,1]){
 solids.box(track.at(sign*(netLine+1.73),0),track.az,.076,7.39);
 for(const t of [-1,1])solids.box(track.at(sign*(netLine+.864),3.66*t),track.az,1.85,.075)
}
const end=(gate,k)=>gate.at(k*gate.half,0);
export const sideA=[end(A,1),site(-12,180.2),site(11.7,180.1),site(17.12,173.1),site(17.49,61.86),
 site(-70.42,61.56),site(-72.14,59.11),site(-78.71,58.13),site(-79.48,64.15),site(-91.28,64.08),site(-91.26,48.91),site(-152,49.58),site(-172.6,65.3),C.at(-9.35,0),end(C,-1)];
export const sideC=[end(C,1),st(0,5.16),st(0,0),st(106,0),site(-145.7,207.4),end(B,-1)];
export const sideB=[end(B,1),site(-132.48,216.76),site(-129.7,226.2),site(-78.21,246.39),
 splitEdge(outer,-1),splitEdge(outer,1),splitEdge(inner,-1),splitEdge(inner,1),site(-50.18,192.1),end(A,-1)];
export const plateau=[...sideA,...sideC,...sideB];
// C is level with the street. The grade changes on the broad infield
// apron behind the turnstile. Its triangles are used by the feet, camera
// and rendered pavement so that even diagonal approaches stay continuous.
const left=sideA.at(-1),right=sideC[0],lo=C.at(-C.half,1.65),hi=C.at(C.half,1.65);
const west=lerpXY(left,sideA.at(-2),.34),east=lerpXY(right,sideC[1],.71);
const backLeft=C.at(-6.35,7.94),backRight=C.at(1.95,7.94);
const bottom=new Set([left,right,lo,hi]);
export const fieldTop=[...sideA.slice(0,-1),west,backLeft,backRight,...sideC.slice(2),...sideB];
export const apronC=[[west,left,lo],[west,lo,backLeft],[left,lo,hi],[left,hi,right],
 [lo,hi,backRight],[lo,backRight,backLeft],[hi,sideC[2],backRight],[hi,east,sideC[2]],[hi,right,east],
 [east,sideC[1],sideC[2]]];
export const courtLevel=p=>bottom.has(p)?.042:grade;
export const fieldRim=[...sideA.slice(0,-1),west,left,right,east,...sideC.slice(1),...sideB];
const apronFaces=apronC.map(([a,b,c])=>{
 const u=b[0]-a[0],v=b[1]-a[1],s=c[0]-a[0],t=c[1]-a[1],det=u*t-v*s;
 const h=p=>bottom.has(p)?0:grade;
 return ([x,y])=>{
   const p=((x-a[0])*t-(y-a[1])*s)/det,q=((y-a[1])*u-(x-a[0])*v)/det;
   if(p>=-1e-7&&q>=-1e-7&&p+q<=1.0000001)return grade*limit((h(a)*(1-p-q)+h(b)*p+h(c)*q)/grade)
 }
});
function chain(points,kind,base=0,h=2.3,thickness=.105){
 for(let i=1;i<points.length;i++){
  const a=points[i-1],b=points[i],f=span(a,b);
  fences.push({a,b,f,kind,base,h});
  solids.box(f.center,f.az,f.len+.076,thickness)
 }
}
chain(sideA.slice(0,4),'pale',grade,2.25);
chain(sideA.slice(3,6),'basket',grade,2.46);
chain(sideA.slice(5),'pale',grade,2.61);
chain(sideC.slice(0,2),'pale',grade,2.53);
chain(sideC.slice(3),'pale',grade,2.53);
chain(sideB.slice(0,3),'pale',grade,2.48);
chain(sideB.slice(2,4),'chain',grade,5.03);
chain(sideB.slice(3),'pale',grade,2.43);
for(const f of frames){
 // The rail along the track follows the two roofs, not the slanted
 // line between their ends. The outer openings only lead to padel.
 const a=f.at(13.86,-9.29),b=f.at(13.86,9.29);
 chain([splitEdge(f,-1),a,f.at(13.86,-1.39)],'pale',0,2.49);
 chain([f.at(13.86,1.39),b,splitEdge(f,1)],'pale',0,2.49);
 for(const s of [-1,1]){
   solids.box(f.at(10*s,0),f.az,.117,10.15);
   for(const z of [-5,5])solids.box(f.at(5.46*s,z),f.az,9.14,.126)
 }
}
// Short removable railing separates games, not an extra outside gate.
chain([site(-44.93,164.25),site(-45.34,140),site(-45.58,119)],'low',grade,1.07);
chain([site(-46,112),site(-46.26,101),site(-57,100.3)],'low',grade,1.07);
chain(gymBarrier.slice(0,2),'sliding',0,2.75);
chain(gymBarrier.slice(1),'stop',0,2.75);
chain(gymReturn,'belowStair',0,2.26);
const southWest=site(-163.73,-14.08),northWest=site(-163.41,39.48);
// The blue walkway starts at the iron gate. Its infield edge meets the
// last fence at the same point in the renderer, the paving cut and the map.
const southEast=site(-79.11,-14.55),northEast=site(-78.93,38.48);
const walkEnd=lerpXY(southEast,northEast,(32.9+14.55)/(38.48+14.55));
export const pitchTurf=[end(F,-1),site(-163.61,11.38),southWest,southEast,walkEnd];
export const pitchWalk=[walkEnd,northEast,northWest,end(F,1),pitchTurf[0]];
export const pitchFence=[...pitchTurf,...pitchWalk.slice(1,-1)];
chain(pitchFence,'chain',0,4.88);
// A31 in the old data is the covered touchline passage, not a solid building.
export const passage=span(site(-160.93,35.38),site(-80.1,34.35));
for(let i=-5;i<=5;i++)solids.disc(passage.at(i*7.9,-2.42),.084);
export const teamSeats=Array.from({length:4},(_,i)=>-33.3+i*20);
for(const x of teamSeats)solids.box(passage.at(x,-1.87),passage.az,3.65,.564);
export const pitchDoors=[];
const uprights=data.edits.pitches.map(({center,az})=>frame(center,az));
for(const f of uprights){
 const a=f.at(21.6,-9.04),b=f.at(21.6,9.04);
 const entrance=offset(f,21.6,5.91);
 pitchDoors.push(entrance);
 chain([a,f.at(21.6,4.73)],'chain',0,4.55);
 chain([f.at(21.6,7.09),b],'chain',0,4.55);
 for(const sign of [-1,1]){
  for(const k of [-1,1])solids.box(f.at(sign*19.73,1.5*k),f.az,1.16,.10);
  solids.box(f.at(sign*20.26,0),f.az,.10,3.14)
 }
}
// A covered service strip runs past the four corner openings. Behind
// each goal the fence is continuous up to the two neighbouring corners.
const divider=(i,x)=>span(uprights[i-1].at(x,9.04),uprights[i].at(x,-9.04)).center;
const ends=(f,x,k)=>f.at(x,11.79*k);
const row=x=>[ends(uprights[0],x,-1),...[1,2,3].map(i=>divider(i,x)),ends(uprights[3],x,1)];
const baseline=row(-21.6),sideline=row(21.6);
chain(baseline,'chain',0,4.55);
for(let i=1;i<4;i++)chain([baseline[i],sideline[i]],'chain',0,4.66);
for(const [i,f] of uprights.entries()){
 chain([sideline[i],f.at(21.6,-9.04)],'chain',0,4.55);
 chain([f.at(21.6,9.04),sideline[i+1]],'chain',0,4.55)
}
for(const [k,f] of Object.entries(gates)){
 if(k==='F')continue;
 const len=k==='A'?23.6:B.approach,half=k==='A'?2.35:1.42;
 if(f!==C)ramps.push({f,len,half,k});
 if(k!=='B'){
  for(const x of k==='A'?[-2.145,-.715,.715,2.145]:C.posts){
   barrels.push({f,k,x});solids.box(f.at(x,0),f.az,k==='C'?.16:.26,.58);
   // The comb folds against its post on the field side. Keep that
   // narrow strip clear when entering from the track as well.
   if(f===C)solids.box(f.at(x,C.arm/2),f.az,.054,C.arm+.038)
  }
 }
 for(const sign of [-1,1]){
  solids.box(f.at(sign*f.half,0),f.az,.13,f===C?.61:.19);
  // Ground rises behind low cheeks on the outside of the opening.
  if(f!==C)solids.box(f.at(sign*(half+.043),-len*.416),f.az,.11,len*.838)
 }
}
solids.box(A.at(-4.02,-.63),A.az,3.08,3.45);
solids.box(A.at(3.41,-5.62),A.az,.42,4.2);
for(const z of [166.9,174.7])for(const x of [-20.6,-13.3,-6.0,1.3,8.6]){
 const f=grid(x,z);
 tables.push(f);solids.box(f.center,f.az,2.74,1.53)
}
export const poolRings=[];
for(const [k,[ring]] of data.grounds){
 if(k!=='swimming_pool')continue;
 // Keep the long edge on x, with the deeper 50 m pool closest to the stands.
 const long=ring.slice(1).map((b,i)=>span(ring[i],b)).sort((a,b)=>b.len-a.len);
 const center=span(long[0].center,long[1].center).center;
 const side=long[0].az;
 const az=Math.cos(side)>.0?side:side+Math.PI;
 const g=frame(center,az);
 const w=long[0].len,d=long[2].len;
 poolRings.push({...g,w,d});
 solids.box(center,az,w+1.3,d+1.3)
}
const poolWall=[[-236.61,212.27],[-230,193.66],[-199,204.65],[-194.52,206.52],[-141.8,224.82],
 [-155.72,261.44],[-207.23,243.16],[-201.9,224.05],[-236.61,212.27]].map(p=>site(...p));
export {poolWall};
// The last corner returns into the side walls of the sheltered pool office.
chain([...poolWall.slice(0,5),site(-154.34,258.219)],'pool',0,2.38);
chain([site(-158.514,260.331),...poolWall.slice(6)],'pool',0,2.38);
export const lawnTennis=[[-128.05,230.09],[-58.98,257.77],[-72.2,291.73],[-141.85,264.49],[-128.05,230.09]].map(p=>site(...p));
chain(lawnTennis,'chain',0,5.24);
for(const f of frames){
 solids.box(f.center,f.az,.075,8.54);
 for(const x of [-11.5,-5.75,0,5.75,11.5])for(const sign of [-1,1])solids.disc(f.at(x,sign*6.8),.15)
}
// The exercise bays are parallel to the high green mesh behind the bend.
const rail=span(sideB[2],sideB[3]);
for(const [x,kind,w,d] of [[-24,'wheel',2.4,1.35],[-19,'step',2.7,1.48],[-13.6,'ladder',4,1.31],[-7.35,'bars',3.1,1.42],
 [-1.55,'parallel',3.36,1.31],[4.31,'parallel',3.36,1.31],[10.5,'bars',4.82,1.36],[17,'climb',4.33,1.41],[23.74,'bars',4.2,1.27]]){
 const f=offset(rail,x,2.25);exercise.push({f,kind,w,d});
 solids.box(f.center,f.az,w+.04,kind==='bars'?.17:d)
}
for(const [u,v,h,az] of [[-54,171,14,0],[-66.3,128,13,0],[-79.5,90,13,0],[-108,54,15,.8],[-155,61,15,1.65],[-172.2,114,15,2.8],[-124,219,13,-1],[-69.8,216,14,-1]]){
 const f=grid(u,v,az);lights.push({f,h});solids.disc(f.center,.19)
}
export function within(p,ring){
 const [x,y]=p;
 let inside=false;
 for(let i=0,j=ring.length-1;i<ring.length;j=i++){
  const [a,b]=ring[i],[u,v]=ring[j];
  if((b>y)!==(v>y)&&x<(u-a)*(y-b)/(v-b)+a)inside=!inside
 }
 return inside
}
export function fieldHeight(p){
 const [x,y]=p;
 if(x> -1||x< -260||y< -17||y>238)return 0;
 for(const {f,len,half} of ramps){
  if(Math.abs(x-f.center[0])>len+3||Math.abs(y-f.center[1])>len+3)continue;
  const [u,v]=f.local(p);
  if(Math.abs(u)<=half+.08&&v<.01&&v>=-len)return grade*limit(1+v/len)
 }
 if(Math.abs(x-C.center[0])<12&&Math.abs(y-C.center[1])<12){
   for(const height of apronFaces){
     const h=height(p);
     if(h!==undefined)return h
   }
 }
 return within(p,plateau)?grade:0
}
// Tyres sit on the painted / synthetic finishes above the slab. Use
// the same frames as the rendered courts, even where the survey polygons
// are skewed. On the C ramp the height of the apron is interpolated.
const basketball=data.grounds.filter(([k])=>k==='basketball').map(([,ring])=>courtFrame(ring[0]));
export function sportFinish(p,h){
 if(h>=grade-.0001){
   for(const f of basketball){
     if(Math.abs(p[0]-f.center[0])>17||Math.abs(p[1]-f.center[1])>17)continue;
     const [x,z]=f.local(p);
     if(Math.abs(x)<14.4&&Math.abs(z)<7.9)return h+.033
   }
   const [x,z]=track.local(p),g=laneGeometry;
   if(Math.hypot(Math.max(0,Math.abs(x)-g.bend),z)<g.radius+g.trackWidth)return h+.024;
   return h
 }
 if(h>0&&Math.abs(p[0]-C.center[0])<12&&Math.abs(p[1]-C.center[1])<12)return h+.042*(1-h/grade);
 if(p[0]<-53&&p[0]>-181&&p[1]>-79&&p[1]<25){
   if(within(p,pitchWalk))return .042;
   if(within(p,pitchTurf))return .024
 }
}
export function onPitch(p){return within(p,pitchFence)}

export function sportAt(q){
 if(within(q,poolWall))return 'S03';
 if(within(q,lawnTennis))return 'S04';
 if(onPitch(q))return 'S05';
 for(const f of frames){
   const [x,z]=f.local(q);
   if(Math.abs(x)<=13.86&&Math.abs(z)<=9.29)return 'S06'
 }
 if(within(q,plateau)||fieldHeight(q)>0)return 'S01'
}
