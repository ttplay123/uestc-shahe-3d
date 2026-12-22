import raw from './data.json' with {type:'json'};
import {frame,grid,site,limit} from './north-grid.js';
import {spatialIndex} from './solids.js';

// The service lane separates the kitchen and the recessed annex. The
// copy shop joins its far end and looks across the trees at the restaurant.
export const printShop={...grid(141.85,195.44,-Math.PI/2),width:13.6,depth:10.1,
  door:-1.54,rise:.6,steps:4,half:1.87,lip:9.23,toe:10.83};
const rawGate=raw.edits.gates.find(g=>g.id==='G02');
export const east={...frame(rawGate.center,rawGate.az),kerb:3.78,walk:5.55,booth:7.88,edge:8.91};
const blocks=spatialIndex(6);
const P=printShop;
export const printPlanters=[-1,1].map(sign=>({
  u:sign*(P.width/2-.32),v:(P.depth/2+P.lip)/2,w:.64,d:P.lip-P.depth/2
}));
for(const {u,v,w,d} of printPlanters)blocks.box(P.at(u,v),P.az,w,d);
const start=-P.width/2,end=P.width/2;
// The high edge is closed by the hedge except for the four treads.
for(const [a,b] of [[start,P.door-P.half],[P.door+P.half,end]]){
  blocks.box(P.at((a+b)/2,P.lip),P.az,b-a,.127)
}
for(const s of [-1,1]){
  const d=(P.toe-P.lip)/2;
  blocks.box(P.at(P.door+s*P.half,P.lip+d),P.az,.142,2*d)
}
export function printLevel(p,steps=false){
 const [u,z]=P.local(p);
 if(Math.abs(u)>P.width/2||z<P.depth/2||z>P.toe)return 0;
 if(z<=P.lip)return P.rise;
 if(Math.abs(u-P.door)>P.half)return 0;
 const f=limit((P.toe-z)/(P.toe-P.lip));
 return (steps?Math.ceil(f*P.steps-1e-6)/P.steps:f)*P.rise
}
// Leave one gap centred on the actual northbound service walk.
export const streetPosts=Array.from({length:6},(_,i)=>site(117.79+1.45*i,199.86));
for(const p of streetPosts)blocks.disc(p,.121);
export const shopCycles=[[-5.25,6.32,.04,2],[-4.83,7.25,-.21,4],
  [2.24,6.65,-.09,0],[3.56,7.62,-.29,1],[4.87,6.48,.14,2]].map(([x,z,yaw,type])=>
  ({p:P.at(x,z),az:P.az+yaw,type,lift:P.rise-.046}));
for(const bike of shopCycles)blocks.box(bike.p,bike.az,1.81,.48,bike);
// Blue pedestrian canopies flank two vehicle lanes. The lowered arms
// close the vehicle lanes only. A visitor leaves via either reader.
export const readers=[4.43,6.67];
for(const sign of [-1,1]){
 const box=(x,z,w,d)=>blocks.box(east.at(sign*x,z),east.az,w,d);
 box(east.booth,.29,2.04,3.26);
 for(const x of readers)box(x,.552,.273,1.572);
 for(const x of [4.119,8.756])for(const z of [-1.27,2.33])box(x,z,.106,.106);
 box(3.571,.947,.39,.504)
}
blocks.box(east.at(0,.922),east.az,7.117,.12);
export const eastBlocked=blocks.blocked;
export const pedestrian=(x,clearance=0)=>Math.abs(Math.abs(x)-east.walk)<.987+clearance;
export const eastRails=[
 [-east.kerb,.13,13.65],[east.kerb,.13,12.68],[0,2.17,9.63]
];
// Match the curved white edges to the road itself. Both tangents meet the
// surveyed straight gate approach, including the pavement around the shop.
function curve(a,b,c){
 return Array.from({length:17},(_,i)=>{
   const s=i/16,t=1-s;
   return a.map((v,k)=>v*t*t+2*s*t*b[k]+s*s*c[k])
 })
}
export const driveRight=curve(site(124.75,198.12),site(124.75,201.65),east.at(east.kerb,12.68));
export const driveLeft=curve(site(121.83,212.28),site(130.02,212.31),east.at(-east.kerb,13.65));
export const gatePaving=[...driveRight,east.at(east.kerb,-7.2),east.at(-east.kerb,-7.2),
 ...driveLeft.slice().reverse(),site(120.1,212.28),site(120.1,198.12)];
