// Compute intersections at build time in street coordinates. Every finish
// shares its cut edge with the neighbour, including the four radius returns.
// The browser receives only open rings in campus coordinates.
import clip from 'polygon-clipping';
import {main,south as plan} from './places.js';
import {trees} from './trees.js';
import {wingInfo,spine} from './faculty-plan.js';
import {compilePaving} from './paving-mesh.js';
import {avenue as a,pits,secondGate} from './south-layout.js';
const rect=(l,t,r,b)=>[[l,t],[r,t],[r,b],[l,b]];
const union=shapes=>clip.union(...shapes.map(ring=>[ring]));
const emit=areas=>areas.map(poly=>poly.map(ring=>ring.map(p=>main(...p))));
const {west,east,z,half,square,corner}=a;
const north=z-half,south=z+half;
const streets=[
 rect(west,north,-square,south),rect(square,north,211.2,south),
 rect(west-3.58,-62,west+3.58,69.02),rect(east-4.64,-53,east+4.64,secondGate.z),
 rect(-171,3.17,west,7.32),rect(-169,84.72,169,104.62)
];
for(const [x,width] of [[west,3.58],[east,4.64]]){
 for(const sx of x===west?[1]:[-1,1])for(const sz of [-1,1]){
   const cx=x+sx*(width+corner),cz=z+sz*(half+corner);
   const arc=[[x+sx*width,z+sz*half]];
   for(let j=0;j<=12;j++){
     const k=j*Math.PI/24;
     arc.push([cx-sx*corner*Math.cos(k),cz-sz*corner*Math.sin(k)])
   }
   streets.push(arc)
 }
}
// The portal, auditorium and diagonal entrance all meet the same forecourt.
// Every short-side door has its own level landing across the
// verge. The first pair joins the avenue, the other pair crosses the
// garden seam. Keep the grass mask and the curb mesh on the same cut.
const approaches=wingInfo.flatMap(({s,edge,rear})=>[spine,rear].map(z=>{
 const outer=z===spine?125.84:s<0?125.31:125.89;
 return rect(...(s<0?[-outer,z-1.961,-edge+.08,z+1.961]:[edge-.08,z-1.961,outer,z+1.961]))
}));
const forecourts=union([
 ...approaches,
 rect(61.66,14.076,67.551,19.41),
 rect(west-3.58,-62,west+7.29,70.8),rect(-137.88,-5,west,70.8),
 rect(east-7.02,-52.78,east+8.51,secondGate.z),
 rect(135.45,-3.64,164.43,20.1),rect(135.65,-31,143.98,-2.97),
 rect(143.96,-28.64,153.43,-23.27),rect(136,16.65,211.2,19.69),
 rect(182.96,7.78,189.98,16.79),rect(136,28,211.2,35.9),rect(136,35.73,161.4,40.81),
 rect(136.5,44.6,143.23,59.5),rect(108.31,-18.42,128.7,-14.38),
 rect(-128.04,-19.44,-108.32,-16.12),rect(-146.03,31.53,-142.41,68.62),
 rect(-155.26,31.25,-147.97,52.12),rect(-158.4,27.48,-135.71,32.87),
 rect(-159.1,49.17,-137.2,51.1),rect(-165,28.52,-153.96,57.13),rect(-148.02,3.42,-143.61,7.37),
 rect(-169,80.1,169,84.81),rect(-169,104.62,169,110.16),
 ...[-1,1].flatMap(s=>[
   rect(57.97*s-2.17,-1.31,57.97*s+2.17,north),rect(57.97*s-3.51,-1.31,57.97*s+3.51,3.2),
   ...[[33.31,35.86],[65.38,67.64]].map(([lo,hi])=>
     rect(Math.min(s*square,s*144.12),lo,Math.max(s*square,s*144.12),hi)),
   rect(s*121-1.29,28.32,s*121+1.29,67.4)
 ])
]);
// Two lawns share the forecourt edge. Keep the row of parked bikes
// on a hard apron between the two, with a full-width crossing at the door.
const firstPlanting=[rect(162.21,31.04,172.49,35.51),rect(180.95,31.04,193.1,35.51)];
const aprons=clip.difference(forecourts,union(firstPlanting));
const lawn=union([
 ...firstPlanting,
 rect(-131.4,-1.11,131.35,80.14),rect(-148.2,-54.01,-108.41,54.4),rect(-157.9,25.12,-141.82,55.69),
 rect(108.76,-50.34,143.98,80.14),rect(145.15,30.12,161.38,40.61),
 rect(-169,54.08,-127,80.14),rect(138.2,66.41,169,80.14)
]);
const library=union([rect(-179,-68.72,-134.86,-5)]);
const squarePaving=union([
 rect(-square,-1.19,square,78.3),rect(-36.13,70.64,36.13,84.72)
]);
// Split the border at every cross joint before triangulation. The old
// continuous mesh had 15 holes and generated overlapping triangles on
// the west approach after the coordinates were rounded to float32.
const cross=[[9.24,9.69],[31.38,32.11],[51.9,52.39],[65.93,66.59]];
const rails=[[-square,-32.74],[32.74,square],...[-27.49,-10.98,10.98,27.49].map(x=>[x-.205,x+.205])];
const strips=cross.map(([lo,hi])=>rect(-square,lo,square,hi));
for(const [l,r] of rails){
 const edge=Math.max(Math.abs(l),Math.abs(r))===square;
 if(edge)strips.push(rect(l,-1.19,r,cross[0][0]));
 for(const [i,[,end]] of cross.entries())
   strips.push(rect(l,end,r,cross[i+1]?.[0]??70.64))
}
const border=union(strips);
// Earlier manual pits only covered the main gate. Both the independent
// teaching rows and the older street trees need soil in this same mesh.
const asphalt=union(streets);
const under=(p,rings)=>rings.some(([outer,...holes])=>inside(p,outer)&&holes.every(h=>!inside(p,h)));
function inside([x,y],ring){
 let result=false;
 for(let i=0,j=ring.length-1;i<ring.length;j=i++){
   const [a,b]=ring[j],[c,d]=ring[i];
   if((b>y)!==(d>y)&&x<a+(c-a)*(y-b)/(d-b))result=!result
 }
 return result
}
const extra=trees.map(t=>plan.axis.local(t)).filter(p=>under(p,aprons)&&!under(p,library)&&!under(p,asphalt));
const beds=clip.difference(union([...pits,...extra].map(([x,z])=>rect(x-.71,z-.71,x+.71,z+.71))),library,asphalt,squarePaving);
const flags=clip.difference(squarePaving,library,asphalt);
export const southSurfaces=compilePaving({
 asphalt:emit(clip.difference(asphalt,library)),
 slabs:emit(clip.difference(aprons,asphalt,flags,beds,library)),
 plaza:emit(clip.difference(flags,border)),
 bands:emit(strips.map(r=>[[...r,r[0]]])),
 lawn:emit(clip.difference(lawn,asphalt,aprons,flags,library,beds)),
 beds:emit(beds)
});
