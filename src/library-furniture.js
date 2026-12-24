// Library coordinates are measured facing the front from the plaza.
// +x is right, +d is into the hall. Heights are in metres, y up in Three.
// The original portico API uses the opposite sign for its outward normal.
import {library,libraryPoint,localLibrary} from './library-layout.js';
export {library};
export const L={
 floor:.954,rise:4.14,storeys:4,lid:3.66,roof:17.45,
 side:32,corner:16.6,tip:25.88,front:-9.26,
 inner:18.8,glass:21,back:45,backRail:49.16,sideGate:32.75,
 end:42.42,bath:37.1,walk:11.4,rail:13.76,core:5.6,
 start:14.08,landing:19.06,stairEnd:22,split:2.605,steps:12,
 entry:5.22,gate:.44,channel:1.18,threshold:-.44,portal:1.68,
 garden:.136,low:16.43,first:22.4,last:27.9,flights:6,bookDoor:25.15
};
export const at=(x,d,n=1)=>{
 const p=libraryPoint(x,-d);
 if(n>1)p.push(20+n);
 return p
};
export const local=p=>{const [x,v]=localLibrary(p);return [x,-v]};
export const base=n=>L.floor+(n-1)*L.rise;
export const libLayer=k=>Number.isInteger(k)&&k>=22&&k<=24;
export const libFloor=p=>libLayer(p[2])?p[2]-20:1;
export const nearLibrary=p=>!!p&&p[0]>-119&&p[0]<-35&&p[1]>-253&&p[1]<-165;
export const sides=[-1,1];
// Furniture is listed once for the rendering, collision and locator layers.
// Blender seats face +d at zero yaw. Both banks must face the tabletop
// even when only one of the two longitudinal seats is present.
export function furniture(n){
 const desks=[],chairs=[],tables=[],pillars=[],shelves=[],booths=[],lounges=[];
 function desk(x,d,kind='oak',turn=false,len=2.22,seats=3,mode=0){
   const depth=kind==='round'?1.06:kind==='reader'?1.21:kind==='ledge'?.529:1.01;
   const w=turn?depth:len,b=turn?len:depth,az=turn?Math.PI/2:0;
   const id=desks.length;
   const item={x,d,w,b,kind,az,len,id,mode};
   desks.push(item);tables.push({...item});
   for(const sign of mode?[mode]:sides){
     for(let i=0;i<seats;i++){
       const z=(i-(seats-1)/2)*len/seats;
       const off=sign*(depth*.5+.247+(id*7+i*13)%6*.017);
       const face=turn?(sign>0?Math.PI/2:-Math.PI/2):(sign>0?Math.PI:0);
       chairs.push({x:x+(turn?off:z),d:d+(turn?-z:off),kind:kind==='metal'||kind==='round'?'grey':'wood',
         az:face,id})
     }
   }
 }
 if(n===1)for(const s of sides){
   // V03 29-31 and P59–60 show end-on desks on the history wall side.
   // V04 7-21 shows the other orientation and the glass booths at the far end.
   for(const x of [8.96,11.89,14.82,17.75,20.68,23.61,26.54,29.58]){
     if(x<28||s<0)desk(s*x,5.97,'oak',s<0)
   }
   for(const x of [11.86,14.78,17.7,20.55,25.52,28.6]){
     if(x<28||s<0)desk(s*x,9.92,'oak',s<0)
   }
   // P63 and V03 36.7 s: low displays at the entrance, wing chairs around
   // small tables, a clear aisle, then a counter against the street windows.
   tables.push({x:s*8.317,d:1.754,w:.971,b:1.553,kind:'display'});
   for(const x of [11.184,14.277]){
     const d=2.786;
     lounges.push([x*s,d]);tables.push({x:s*x,d,w:.696,b:.696,kind:'tea'});
     for(const j of sides)tables.push({x:s*x+.939*j,d,w:.842,b:.839,kind:'wing'})
   }
   desk(s*10.23,.478,'ledge',false,2.675,3,1);
   desk(s*13.972,.478,'ledge',false,1.464,2,1);
   shelves.push({x:16.186*s,d:2.195,w:.429,b:2.561,kind:'low'});
   for(const x of [7.83,12.91])pillars.push([s*x,3.84,.52,.57]);
   // Small round tables against the blue curtains, with individual chairs
   // before/after the tabletop along the direction of travel, never across.
   for(const [i,d] of [13.65,16.34,19.02,21.72,28.26,30.94,33.62,35.98].entries())
     desk(s*21.76,d,'round',false,1.06,1,i%2?-1:0);
   shelves.push({x:s*13.08,d:3.844,w:8.36,b:.49,kind:'show'});
   shelves.push({x:s*28.07,d:12.07,w:7.5,b:.59,kind:'show'});
   for(let j=0;j<26;j++){
     const d=12.99+j*.815+(j>=4?.995:0)+(j>=17?1.06:0);
     shelves.push({x:s*27.72,d,w:7.62,b:.796,kind:'compact',s,j})
   }
   if(s>0)for(let i=0;i<3;i++){
     const d=5.292+2.48*i;
     booths.push(d);desk(30.82,d,'reader',true,1.72,2,-1)
   }
 }
 if(n===2){
   for(const s of sides){
     // Middle room: dark wooden square tables parallel to the red band.
     for(const x of [1.93,5.33])desk(x*s,2.04,'reader',false,1.68,2);
     desk(4.94*s,9.11,'reader',false,1.71,2);
     shelves.push({x:5.51*s,d:10.971,w:2.99,b:.435,kind:'low'});
     // All the wing chairs face left/right. On the right the court side
     // has wood chairs and the street side has pale cantilever chairs.
     for(const x of [9.43,12.19,14.95,17.71,20.47]){
       desk(s*x,4.04,'metal',true,2.06);
       if(x>10||s>0)desk(s*x,9.52,s>0?'reader':'metal',true,2.07)
     }
     if(s<0)desk(-8.91,9.65,'metal',true,1.68,2);
     for(const x of [10.57,13.35,16.13,18.91])desk(x*s,1.425,'metal',true,1.83,2);
     for(const x of [21.94,24.82,27.7,30.58])for(const d of [1.04,-1.91,-4.82,-7.62]){
       if(d+x>18.86)desk(x*s,d,s>0&&x>=24?'reader':'metal',true,d< -7?1.72:2.06,d< -7?2:3)
     }
     for(const x of [24.95,27.78,30.61])desk(x*s,4.025,'metal',true,1.88,2);
     for(const [x,d] of [[22.89,3.91],[28.97,2.48],[18.91,2.79],[13.96,2.76],[22.46,-3.66],[28.961,-6.067],[25.04,9.8]]){
       if(x+d>18.3)pillars.push([s*x,d,.5,.51])
     }
     shelves.push({x:24.17*s,d:8.976,w:.66,b:4.883,kind:'end'});
     shelves.push({x:28.43*s,d:11.79,w:6.76,b:.618,kind:'show'});
     for(let j=0;j<5;j++)shelves.push({x:s*(23.26+j*1.864),d:24.49,w:.747,b:21.92,kind:'open',j,s})
   }
 }
 return {chairs,tables,desks,shelves,pillars,booths,lounges}
}
export const interior=[null,furniture(1),furniture(2)];
export const acUnits=[18.7,29.08,32.31];
export const machines=[[7.02,10.2,1.28,1.49],[8.38,10.826,1.05,.823],[9.612,10.825,1.11,.877]];
export const islands=[
 [[-5.54,26.35],[-2.1,25.46],[2.7,25.78],[6.8,26.73],[9.03,28.32],[9.31,30.63],[7.3,32.79],[4.58,33.28],[.72,32.74],[-4.53,31.86],[-7.34,30.91],[-8.98,29.28],[-8.03,27.48]],
 ...sides.flatMap(s=>[
  [[10.61,15.18],[16.76,15.28],[16.82,20.86],[15.26,21.01],[12.61,19.72],[10.24,17.24]].map(([x,d])=>[s*x,d]),
  [[17.11,30.38],[17.2,37.2],[17.29,43.76],[14.36,44.21],[8.16,43.81],[5.34,41.53],[6.32,37.86],[10.06,35.57],[14.97,31.32]].map(([x,d])=>[s*x,d])
 ])
];
export const trees=[[-5.65,28.48,4.52],[-1.83,29.14,4.81],[4.45,29.95,5.88],...sides.flatMap(s=>
 [[14.46,17.16,3.4],[15.94,33.67,5.62],[12.89,38.03,7.1],[8.99,41.37,5.73],[15.49,42.27,5.05]].map(([x,d,h])=>[x*s,d+(s<0?.47:0),h+(s<0?.71:0)]))];
export const benches=sides.flatMap(s=>[[11.72*s,32.06],[4.32*s,41.43]]);
export const parasols=sides.map(s=>[14.28*s,22.6]);
export const wet={x:26.55,door:28.35,front:38.866,row:28.88,pitch:1.016,face:39.053,sink:28.039};
export const shelfDoors=[23.78,26.52];
export const stairsInGarden=(u,d)=>u>=L.low&&u<=L.inner&&d>=L.first&&d<=L.last;
export function courtAt(x,d){
 const u=Math.abs(x);
 return u<L.inner&&d>L.rail&&(u>L.core||d>L.stairEnd)&&!(x>L.core&&x<9.17&&d<17.42)
}
