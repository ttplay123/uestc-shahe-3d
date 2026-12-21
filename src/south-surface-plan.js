// Compute intersections at build time in street coordinates. Every finish
// shares its cut edge with the neighbour, including the four radius returns.
// The browser receives only open rings in campus coordinates.
import clip from 'polygon-clipping';
import {main} from './places.js';
import {avenue as a,pits} from './south-layout.js';
const rect=(l,t,r,b)=>[[l,t],[r,t],[r,b],[l,b]];
const union=shapes=>clip.union(...shapes.map(ring=>[ring]));
const emit=areas=>areas.map(poly=>poly.map(ring=>ring.slice(0,-1).map(p=>main(...p).map(Math.fround))));
const {west,east,z,half,square,corner}=a;
const north=z-half,south=z+half;
const streets=[
 rect(west,north,-square,south),rect(square,north,211.2,south),
 rect(west-3.58,-62,west+3.58,69.02),rect(east-4.64,-53,east+4.64,80.85),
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
const aprons=union([
 rect(west-3.58,-62,west+7.29,68.92),rect(-137.88,-5,west,70.8),
 rect(east-7.02,-52.78,east+8.51,79.95),
 rect(135.45,-3.64,164.43,20.1),rect(135.65,-31,143.98,-2.97),
 rect(143.96,-28.64,153.43,-23.27),rect(136,16.65,211.2,19.69),
 rect(182.96,7.78,189.98,16.79),rect(136,28,211.2,35.9),rect(136,35.73,161.4,40.81),
 rect(136.5,44.6,143.23,59.5),rect(108.31,-18.42,128.7,-14.38),
 rect(-128.04,-19.44,-108.32,-16.12),rect(-146.03,31.53,-142.41,68.62),
 rect(-155.26,31.25,-147.97,52.12),rect(-158.4,27.48,-135.71,32.87),
 rect(-159.1,49.17,-137.2,51.1),rect(-165,28.52,-153.96,57.13),rect(-148.02,3.42,-143.61,7.37),
 rect(-135,80.1,135,84.81),rect(-169,104.62,169,110.16),
 ...[-1,1].flatMap(s=>[
   rect(57.97*s-2.17,-1.31,57.97*s+2.17,north),rect(57.97*s-3.51,-1.31,57.97*s+3.51,3.2),
   rect(s*90-54.12,33.31,s*90+54.12,35.86),rect(s*90-54.12,65.38,s*90+54.12,67.64),
   rect(s*121-1.29,28.32,s*121+1.29,67.4)
 ])
]);
const lawn=union([
 rect(-131.4,-1.11,131.35,80.14),rect(-148.2,-54.01,-108.41,54.4),rect(-157.9,25.12,-141.82,55.69),
 rect(108.76,-50.34,143.98,79.88),rect(145.15,30.12,161.38,40.61)
]);
const library=union([rect(-179,-68.72,-134.86,-5)]);
const squarePaving=union([
 rect(-square,-1.19,square,78.3),rect(-36.13,70.64,36.13,84.72),
 rect(-36.2,19.35,36.2,28.65)
]);
const border=union([rect(-square,19.35,-28.18,28.65),rect(28.18,19.35,square,28.65),
 rect(-square,9.24,square,9.69),rect(-square,31.38,square,32.11),rect(-square,51.9,square,52.39),
 rect(-square,65.93,square,66.59),rect(-33.6,-1.1,-32.74,70.7),rect(32.74,-1.1,33.6,70.7),
 ...[-27.49,27.49,-10.98,10.98].map(x=>rect(x-.205,9.51,x+.205,70.92))
]);
const asphalt=union(streets),beds=union(pits.map(([x,z])=>rect(x-.71,z-.71,x+.71,z+.71)));
const flags=clip.difference(squarePaving,library,asphalt);
export const southSurfaces={
 asphalt:emit(clip.difference(asphalt,library)),
 slabs:emit(clip.difference(aprons,asphalt,flags,beds,library)),
 plaza:emit(clip.difference(flags,border)),
 bands:emit(clip.intersection(flags,border)),
 lawn:emit(clip.difference(lawn,asphalt,aprons,flags,library,beds)),
 beds:emit(beds)
};
