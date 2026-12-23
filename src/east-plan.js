import {grid,site,limit} from './north-grid.js';
import {spatialIndex} from './solids.js';

// The service lane separates the kitchen and the recessed annex. The
// copy shop joins its far end and looks across the trees at the restaurant.
export const printShop={...grid(145.365,195.515,-Math.PI/2),width:6.93,depth:9.83,
  door:.31,rise:.132,steps:1,half:1.39,lip:5.578,toe:6.052};
export const east={...grid(147.15,210.4,Math.atan2(-.91,.415)),kerb:3.78,walk:5.55,booth:7.88,edge:8.91};
const blocks=spatialIndex(6);
const P=printShop;
// The apron is flush on either side of the single door sill.
export const printPlanters=[{u:-3.132,v:5.274,w:.59,d:.696}];
for(const {u,v,w,d} of printPlanters)blocks.box(P.at(u,v),P.az,w,d);
export function printLevel(p,steps=false){
 const [u,z]=P.local(p);
 if(Math.abs(u-P.door)>P.half||z<P.depth/2||z>P.toe)return 0;
 if(z<=P.lip)return P.rise;
 const f=limit((P.toe-z)/(P.toe-P.lip));
 return (steps?Math.ceil(f*P.steps-1e-6)/P.steps:f)*P.rise
}
// Leave one gap centred on the actual northbound service walk.
export const streetPosts=Array.from({length:6},(_,i)=>site(117.79+1.45*i,199.86));
for(const p of streetPosts)blocks.disc(p,.121);
export const shopCycles=[[-3.72,6.25,.11,2],[-2.49,6.17,-.21,4],[2.61,6.21,-.09,0],[3.72,6.2,-.24,1],[5.25,6.32,.14,2]].map(([x,z,yaw,type])=>
  ({p:P.at(x,z),az:P.az+Math.PI/2+yaw,type}));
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
 [-east.kerb,.13,10.45],[east.kerb,.13,10.45],[0,2.17,8.54]
];
// Match the curved white edges to the road itself. Both tangents meet the
// surveyed straight gate approach, including the pavement around the shop.
function curve(a,b,c){
 return Array.from({length:17},(_,i)=>{
   const s=i/16,t=1-s;
   return a.map((v,k)=>v*t*t+2*s*t*b[k]+s*s*c[k])
 })
}
export const driveRight=curve(site(124.75,198.12),site(124.75,201.65),east.at(east.kerb,10.45));
export const driveLeft=curve(site(121.83,212.28),site(130.02,212.31),east.at(-east.kerb,10.45));
export const gatePaving=[...driveRight,east.at(east.kerb,-7.2),east.at(-east.kerb,-7.2),
 ...driveLeft.slice().reverse(),site(120.1,212.28),site(120.1,198.12)];
