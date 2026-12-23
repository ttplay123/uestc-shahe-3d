import {axis,uv,st,stand,offset,gates} from './north-grid.js';
import {sector,rectAt,uvPoly} from './sector.js';
import {P,pu,atLane} from './swim-lane.js';

export const lanes=sector();
const {box,park,row,garden,light,fence,grass,slabs,concrete,path}=lanes;
const yardPath=(w,...points)=>path('asphalt',w,...points.map(p=>pu(...p)));
const bar=(pts,type='upright',h=2.64)=>fence(pts.map(p=>pu(...p)),type,h);
export const laneFootprints=[
 ['shed',-41,10.7,-36.66,25.35,3.424],
 ['rear',-36.66,9.2,-30.6,12.35,3.251],
 ['depot',-30.52,8.9,-6.6,17.77,3.973],
 ['sport',13,4.33,41,10.4,3.702],
 ['pool',-12.02,-8.61,-7.28,1.92,3.344]
].map(([id,s,t,S,T,height])=>{
 const f=atLane((s+S)/2,(t+T)/2),w=S-s,d=T-t;
 box(f,0,0,w,d);
 return {f,w,d,height,id,ring:rectAt(P,s,t,S,T)}
});
// Reader cabinets and railings occupy the apron under the pool canopy.
box(atLane(-6.224,-3.342),0,0,2.154,4.711);
export const sportsWindows=[23.23,27.1,30.75,38.85].map(x=>atLane(x,4.326));
export const utilityWindows=[-24.021,-21.381,-14.536].map(x=>atLane(x,17.782,Math.PI));
export const shedDoor=atLane(-36.66,23,Math.PI/2);
lanes.stair(shedDoor,1.862,.371,3,1.157,.874);
export const kioskStep=atLane(18.17,4.324);
lanes.stair(kioskStep,9.93,.124,1,.864,.312);
export const carts=[-26,-22.1,-18.2,-14.3,-10.4].map((s,i)=>{
 const f=atLane(s,19.448,(i%3-1)*.053);
 box(f,-.33,0,3.198,1.347);
 return f
});
// In the return view the short white barrier and the blue trailer
// sit across the gap at the end of the depot, behind the black gate.
const sideCart=atLane(-5.924,6.873,Math.PI/2);
box(sideCart,-.33,0,3.198,1.347);
carts.push(sideCart);
export const binsAt=atLane(-35.127,26.441);
box(binsAt,0,0,4.652,1.13);
export const switches=[[3.48,22.64,1.276,3.721],[3.48,18.4,1.127,1.682],[-4,16.87,1.433,1.15]].map(([s,h,w,d])=>{
 const f=atLane(s,h,s<0?Math.PI/2:-Math.PI/2);box(f,0,0,d,w);
 return {f,w:d,d:w}
});
export const binsSmall=[[-3.28,16.026],[3.45,10.87],[-3.61,11.4]].map(([s,h])=>{
 const f=atLane(s,h,s<0?Math.PI/2:-Math.PI/2);
 box(f,0,0,1.044,1.236);return f
});
bar([[-7.28,4.2],[-3.36,4.2]],'dark',2.59);
bar([[3.4,4.2],[12.96,4.2]],'dark',2.59);
bar([[-3.36,4.2],[-.02,4.2]],'dark',2.542);
bar([[3.4,4.2],[3.25,7.341]],'dark',2.542);
bar([[-5.036,4.22],[-5.036,9.266],[-6.615,9.266]],'upright',1.154);
bar([[4.24,12.55],[4.24,4.22]],'dark',2.56);
bar([[-30.541,12.38],[-36.64,12.38]],'mesh',2.23);
// The alley ends in the recessed gap between the shed and the tiled wall.
bar([[-41,25.35],[-41,29.77],[-27.6,30.1],[-11.25,29.9],[-6.75,26.89],[4.24,26.89],[4.24,12.55]],'brick',2.62);
bar([[-7.273,4.213],[-7.273,1.849]],'dark',2.591);
bar([[-7.29,1.87],[-18.38,1.897],[-26.113,.961],[-42.33,-.078]],'mesh',2.083);
bar([[41,10.28],[41,7.213],[48.262,6.329],[78,8.599],[78,4.47]],'mesh',2.72);
bar([[78,-5.916],[78,-1.86]],'upright',2.89);
export const darkGate=atLane(-1.674,4.2);
export const yardLights=[[-32.38,26.22],[-17,26.32],[-2.83,25.9],[2.88,16.67]].map(([s,h])=>{
 const f=atLane(s,h);
 box(f,0,0,.149,.149);return f
});
for(const [s,h] of [[-5.38,10.18],[-5.33,12.8],[3.17,8.631],[-28,28.284],[-22.1,28.425],[-13.91,28.203],[-5.68,26.08]]){
 row(...pu(s,h),...pu(s,h),1,2.763,10.53,'evergreen',2.25)
}
grass.push(rectAt(P,-43,-4,4.331,31.74),rectAt(P,1.72,-6.581,78.18,6.973),rectAt(P,-8.986,-49.05,5.214,-.991));
slabs.push(rectAt(P,-36.66,12.277,-30.403,24.982),rectAt(P,-36.681,17.784,-5.54,25.747),rectAt(P,-7.352,-8.71,3.66,3.74),
 rectAt(P,4.471,3.025,43.21,4.681),rectAt(P,-37.891,25.125,-32.338,27.196),rectAt(P,-4.41,3.169,4.102,24.915));
concrete.push(rectAt(P,-41,10.72,-36.59,25.809),rectAt(P,13,3.483,23.106,4.343));
yardPath(6.2,[-1.193,-43.302],[0,0],[44,0],[78,1.305],[85.84,0]);
// Ease the sharp tips where the gate apron joins the oblique dorm road.
lanes.roads.push(rectAt(P,77.97,-1.862,82.863,4.473));
yardPath(5.35,[1.186,.426],[1.496,4.93],[0,10.618],[0,20.65],[-.8,22.25],[-2.5,23],[-33.49,23],[-34,21.449],[-34,15.008]);
path('asphalt',6.25,[-139.161,220.417],[-136.129,222.982],pu(-1.193,-43.302));
slabs.push(uvPoly([[-144.712,218.396],[-140.99,214.337],[-132.087,216.759],[-131.511,221.413],[-132.03,226.447],[-138.82,225.205],[-142.286,219.822]]));
for(const [s,t,S,T,n,r] of [[-5.98,-40,-5.35,-10.2,6,3.272],[3.67,-40.66,4.282,-5.468,7,3.234],
 [7.04,-4.007,51.622,-3.838,9,3.784],[56.253,-3.523,74.11,-3.214,4,3.37],
 [45.024,5.47,72.286,5.738,6,3.052]]){
 row(...pu(s,t),...pu(S,T),n,r,12.442,'evergreen',2.766)
}
for(const [s,t,n] of [[9.1,-3.971,1],[48.32,4.313,3],[62.44,4.985,2],[69.91,-4.256,3],[-7.02,26.58,2]]){
 const r=(n-1)*.491;
 park(...pu(s-r,t),...pu(s+r,t),n,1.876);
 slabs.push(rectAt(P,s-r-.731,t-1.112,s+r+.731,t+1.111))
}
light(...pu(-4.968,-42.214),...pu(-3.896,-11.039),4,1.9);
light(...pu(6.738,3.62),...pu(74.67,5.741),6,.29);
light(...pu(12.96,-4.127),...pu(76.618,-3.587),5,3.45);
garden(...pu(10.786,-5.318),...pu(45.278,-5.21),.847,.452);
garden(...pu(49.22,-5.154),...pu(65.891,-4.885),.714,.411);
garden(...pu(-4.173,6.618),...pu(-4.243,14.528),.832,.309);
garden(...pu(-29.539,27.212),...pu(-10.55,27.159),.837,.371);
park(...uv(st(57.114,41.881)),...uv(st(61.247,41.881)),3,stand.az-axis);
park(...uv(st(67.316,41.883)),...uv(st(69.423,41.883)),2,stand.az-axis);
park(...uv(gates.B.at(-4.682,-1.724)),...uv(gates.B.at(-8.472,-1.683)),5,1.762);
slabs.push(rectAt(gates.B.at,-9.162,-2.921,-3.923,-.497));
row(-193.98,197.432,-165.534,207.166,6,2.747,11.28,'plane',2.742);
export const testingWall=offset(stand,106.136,-9.069,Math.PI/2);
// The centre's sheltered forecourt meets the outside lane. Keep the
// strip of trees along the pool rather than paving over the entire bend.
slabs.push(rectAt(testingWall.at,-9.037,-.021,9.065,3.164));
path('slabs',2.667,...[-7.71,-7.593].map((x,i)=>uv(testingWall.at(x,i?10.384:2.6))));
box(testingWall,0,-.067,17.942,.326);
for(const t of [4.74,10.03,15.47])box(stand,106.138,-t,.769,.77);
