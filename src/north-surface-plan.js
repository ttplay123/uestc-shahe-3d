// Compiled once to non-overlapping metre-scale polygons. All changes of
// material, including the ramps below ground, terminate at a shared edge.
import clip from 'polygon-clipping';
import {ShapeUtils,Vector2} from 'three';
import {site,span,st} from './north-grid.js';
import {at,rearOffset} from './loop-layout.js';
import {gymFace as gym} from './west-layout.js';
import {westSurfaces} from './west-surface-plan.js';
import {southSurfaces} from './south-surface-plan.js';
import {sitePoint} from './worksite.js';
import {libraryPoint} from './library-layout.js';
import {data} from './places.js';
import {plateau,ramps,poolWall,pitchFence,frames} from './field-plan.js';
import {carParks} from './garage-layout.js';
import {garden,groves,planters,garageBorder} from './north-land-plan.js';

const ring=(f,l,t,r,b)=>[f(l,t),f(r,t),f(r,b),f(l,b)];
const rect=(...bounds)=>ring(site,...bounds);
const uvRing=pts=>pts.map(p=>site(...p));
const disc=([x,y],r,n=16)=>Array.from({length:n},(_,i)=>{
 const a=i*2*Math.PI/n;return [x+Math.cos(a)*r,y+Math.sin(a)*r]
});
const asphalt=[],slabs=[],plazaTiles=[],brick=[],grass=[],concrete=[],gardenTiles=[];
const street=dest=>(...bounds)=>dest.push(ring(at,...bounds));
const road=street(asphalt),path=street(slabs),plaza=street(plazaTiles);
function ribbon(dest,points,w){
 const r=w/2;
 for(let i=1;i<points.length;i++){
   const f=span(points[i-1],points[i]);dest.push(ring(f.at,-f.len/2,-r,f.len/2,r))
 }
 for(const p of points)dest.push(disc(p,r,12))
}
{
 road(128.74,-398,137.34,-324.37);
 path(125.39,-399,128.74,-323.79);
 road(131.2,-329.33,168.32,-324.06);
 path(128.93,-324.2,134.48,-297.92);
 path(128.89,-290.37,134.46,-233.33);
 road(-58.81,-298.02,134.58,-290.36);
 path(-59.5,-290.39,129.05,-286.16);
 road(104.42,-321.74,129.01,-297.91);
 road(-59.7,-233.44,256.6,-223.53);
 path(-60.27,-223.54,130.2,-219.62);
 path(-60.27,-237.22,131.41,-233.43);
 road(128.39,-224.06,136.32,-143.32);
 road(29.37,-146.92,138.12,-137.93);
 road(128.41,-138.03,137.71,-132.37);
 path(118.39,-138.09,128.42,-136.25);
 path(128.36,-132.48,137.63,-128.36);
 path(38.84,-137.89,128.6,-136.11);
 path(39.1,-150.58,128.42,-146.87);
 path(126.34,-222.8,128.43,-147.1);
 road(29.26,-223.97,37.42,13.47);
 road(-137,-107.74,29.98,-100.38);
 road(-141,6.32,37.36,13.84);
 road(-69.49,-104.11,-62.13,7.35);
 path(37.4,-223.59,41.8,-149.8);
 path(25.55,-221.9,29.31,-146.9);
 path(25.72,-146.94,29.27,-107.68);
 path(37.4,-137.93,38.86,-29.97);
 path(24.45,-100.28,29.28,6.42);
 path(rearOffset-4.9,13.83,rearOffset+4.9,21.86);
 path(5.2,51.54,12.97,55.72);
 plaza(-62.23,-100.44,25.79,-68.85);
 plaza(-146.3,-100.44,-69.39,-71.63);
 plaza(15.62,-34.1,25.68,5.89);
 plaza(12.26,-68.99,25.7,-34.03);
 plaza(-51,.11,15.71,6.38);
 path(39.95,-205.3,69.22,-193.54);
}
// Side street along the three departments, and the stone-ball walk
// leading to the circle behind the main building.
asphalt.push(rect(50.58,-96.84,58.62,-31.57));
slabs.push(rect(46.62,-94.46,62.48,-32.56),rect(16.6,-89.47,26.71,-81.27),
 rect(-72.86,-102.62,112.17,-99.68),rect(-75.03,-126.57,-70.7,-97.01),
 rect(-46.68,-102.34,-43.19,-88.2),rect(-49.47,-123.83,-46,-99.62),
 rect(-72.97,-123.52,-46.28,-121.54),rect(-69.14,-29,-55.83,-21.5),rect(-66.13,-21.56,-63.72,-14.93),
 rect(-22.2,-26.44,-17.98,-12.6),rect(-83.92,-101.99,-72.77,-31.7));
asphalt.push(rect(18.17,-97.51,28.12,-84.85));
slabs.push(rect(15.24,-93.41,28.03,-80.82),rect(11.37,27.09,21.84,42.1),
 rect(16.27,22.84,21.03,47.34),rect(12.71,15.07,16.86,28.92));
asphalt.push(rect(-72.82,-121.57,-47.9,-99.24));
plazaTiles.push(disc(site(54.93,-133.06),8.69,36),rect(50.97,-181.66,58.91,-99.69),
 rect(-21.32,-136.2,132.81,-129.77));
grass.push(rect(-73.86,-148.7,141.8,-86),rect(-77,-93.21,166.49,-32),
 rect(-78.68,-30.47,24.58,61.84),rect(25.9,-29.9,172,93.39));
path(37.38,-137.93,39.1,-20.94);
// Finish the straight road to the school gate. The curb is level at
// each car-park entrance and raised along the grass embankment.
path(136.22,-225.97,255.72,-219.66);
path(136.92,-236.71,255.72,-233.21);
for(const {f,len,width,name} of carParks){
 asphalt.push(ring(f.at,-width/2,-1,width/2,name==='gym'?10.3:name==='corner'?5.31:5.56));
 slabs.push(ring(f.at,-width/2-1.17,-len,width/2+1.17,5.64))
}
grass.push(rect(-177.9,-26.35,-78.07,-12.9),rect(-171.2,38.25,-78.1,64.19));
// The middle apron has no painted traffic lane between the shops.
slabs.push(rect(98.99,116.27,130.19,181.42),rect(104,171.16,140,205.24),
 rect(136.19,187.9,170.01,197),rect(46.13,211.36,117.72,218.18),
 rect(41.76,210,48.74,254.38),rect(26.44,239.15,46.77,245.29),
 rect(112.07,204.83,130.13,243.21),rect(120,211.48,148.32,217.48));
asphalt.push(rect(117.22,93.76,124.75,207.8),uvRing([[119.4,201.2],[126.47,201.42],[132.61,204.34],[145.41,211.21],
 [147.88,213.1],[144.8,218.55],[138.14,214.67],[130.01,212.16],[119.4,210.51]]));
plazaTiles.push(rect(97.41,102.97,119.34,134.31),rect(122.9,104.5,194.1,128.21),
 rect(95.25,188.96,116.08,204.45),rect(41.89,198.45,113.18,205.33));
grass.push(rect(24,98,113,206),rect(126.41,171.19,191.28,204.48),rect(112.05,219.92,148.86,249.8));
// Loading lane below the high bridge between kitchen and annex.
asphalt.push(rect(124.5,150.16,126.14,173.49),rect(124.24,173.46,171.06,177.59),
 rect(125.56,177.33,139.31,179.93));
// The diagonal branch is a filled fork, all the way up to the right
// hand lane. Keep the road continuous across the former triangular island.
asphalt.push(uvRing([[18.69,174.05],[26.77,175.18],[28.44,204.86],[37.86,208.09],
 [19.3,212.04],[1,212.16],[-6.87,207.2],[-13.95,201.96],[-10.09,196.02],
 [-5.4,194.38],[.36,201.51],[3.03,200.02],[16.6,182.48]]));
ribbon(asphalt,uvRing([[20.34,179.05],[12.41,194.38],[1.32,208.38]]),7.61);
ribbon(asphalt,uvRing([[4.2,207.79],[-2.41,214.75],[-16,240.7],[-24,256.14]]),6.53);
gardenTiles.push(garden);
slabs.push(rect(39.55,207,50.89,253.1),rect(5.34,210.57,46.31,216.82),
 rect(16.9,234.09,44.88,242.87),uvRing([[.18,218.24],[2.41,209.04],[13.28,210.78],[9.19,220.19]]));
ribbon(brick,uvRing([[.65,209.84],[-5,215.6],[-18.88,207.35]]),4.52);
grass.push(rect(-67,178,47.65,254.8),...groves);
for(const f of frames){
 concrete.push(ring(f.at,-14.32,-9.29,13.86,9.29));
 ribbon(brick,[f.at(13.86,0),f.at(21.9,0),f.at(26.61,0)],2.51)
}
// Around the sports centre. Two separate paths run alongside the
// bleachers, then join at the pool fence. The small gate is a spur.
const {nodes:n}=data.network;
const lane=(ids,w,dest=asphalt)=>ribbon(dest,ids.map(p=>typeof p==='number'?n[p]:site(...p)),w);
lane([176,374,177,[-189.8,199.9],360,113,358,112],5.06);
lane([112,[-131.58,224.91],[-124.09,228.18]],3.87,slabs);
lane([174,175],4.77);
lane([175,176],5.11);
lane([174,[-193.35,90.46],[-199.8,109],[-205.5,129],[-219.5,132.7]],4.33);
lane([344,386,172],4.72,slabs);
lane([174,381,[-177.65,35.36],385,384],5.69);
lane([[-177.65,35.36],[-169.1,40.7],[-165.55,35.5],[-163.4,35.5]],2.64,brick);
lane([[-173.01,9.35],172,[-175.52,-14.12],[-179.51,-24.14]],5.32);
lane([[-240.28,-23.88],[-236.47,-20],[-211,-24.8],[-179.51,-24.14]],4.92,slabs);
asphalt.push(ring(gym.at,-38.65,-65.39,-35.04,16.16),
 ring(gym.at,-37.92,-66.47,30.71,-60.39),ring(gym.at,-38.54,12.82,29.42,18.33));
slabs.push(ring(gym.at,-40.38,-65.47,36.17,-49.67),ring(gym.at,-40.49,-51.27,-31.59,18.3),
 ring(gym.at,-37.32,-.74,37.94,15.6),ring(gym.at,31.1,-55.52,41.43,13.81),
 ring(st,-5.76,-.65,107.1,19.13),ring(st,-8.42,1.8,2.52,16.23),
 ring(st,24.53,18.86,93.69,24.9),ring(st,28.72,39.99,92.44,47.1),
 ring(st,26.8,19.1,33,46.04),ring(st,87.41,19,96,46));
grass.push(rect(-203.82,-24.94,-160.84,96.22),rect(-227.6,62,-122.14,223.62),
 ring(st,3.4,12.51,106.08,45.4));

// Align all earlier sections to their exact outlines, never to an
// approximate bounding box. Narrow slivers from CSV source precision
// are discarded before sending the opaque geometry to the browser.
const previous=[...Object.values(westSurfaces),...Object.values(southSurfaces)].flat();
const reserved=[
 ...carParks.map(c=>c.hole),plateau,poolWall,pitchFence,
 ...ramps.map(({f,half,len})=>ring(f.at,-half,-len,half,0)),
 ring(libraryPoint,-31.72,5.08,32.68,40.24),
 ...[[-.68,-2.64,14.21,1.65],[11.04,1.46,14.29,28.6],[9,28.59,14.3,35.96],
  [14.28,29.4,100,36.61],[13.58,35.91,54.2,43.16],[68.24,33.99,72.12,56.52],
  [96.35,27.7,105.69,36.4]].map(args=>ring(sitePoint,...args))
];
const snap=([x,y])=>[Math.round(x*10000)/10000,Math.round(y*10000)/10000];
const union=rings=>clip.union(...rings.map(r=>[r.map(snap)]));
let occupied=clip.union(previous,union(reserved));
// Earcut can bridge a hairpin backwards at float32 precision (notably
// the very long, narrow sliver beside the existing west gym paving).
// Validate the triangles Three will actually receive. Rotate the start
// of the ring if necessary, without moving a single shared edge.
function checkedBoundary([rim,...holes]){
 const loop=r=>r.map(([x,y])=>new Vector2(x,y));
 const area=r=>Math.abs(ShapeUtils.area(loop(r)));
 const expected=area(rim)-holes.reduce((sum,r)=>sum+area(r),0);
 for(let i=0;i<rim.length;i++){
   const start=i%2===0?i/2:rim.length-(i+1)/2;
   const outer=start?rim.slice(start).concat(rim.slice(0,start)):rim;
   const border=loop(outer),inner=holes.map(loop);
   const triangles=ShapeUtils.triangulateShape(border,inner);
   const vertices=[border,...inner].flat();
   let actual=0;
   for(const face of triangles){
     const a=ShapeUtils.area(face.map(k=>vertices[k]));
     if(a<=0){actual=NaN;break}
     actual+=a
   }
   if(Math.abs(actual-expected)<1e-7)return [outer,...holes]
 }
 throw new Error('Invalid paving near '+rim[0])
}
function emit(rings){
 const part=union(rings),out=clip.difference(part,occupied);
 occupied=clip.union(occupied,part);
 return out
}
// The two parking shoulders sit against the kitchen and the annex.
const bikeBays=emit([rect(127.57,173.55,138.79,175.94),rect(130.46,178.21,135.03,180.15)]);
const border=emit([garageBorder]);
const parts={
 asphalt:emit(asphalt),beds:[...border,...emit([...groves,...planters.filter(p=>p!==garageBorder)])],garden:emit(gardenTiles),
 brick:emit(brick),plaza:emit(plazaTiles),slabs:emit(slabs),concrete:[...bikeBays,...emit(concrete)],grass:emit(grass)
};

// Split long edges at shared junctions BEFORE conversion to GPU floats.
// Otherwise a separately rounded pavement end can poke into the tarmac.
const points=Array.from(new Map(Object.values(parts).flat(3).map(p=>[p.join(','),p])).values());
function sharedEdge([x,y],[u,v]){
 const dx=u-x,dy=v-y,length=Math.hypot(dx,dy),extra=[];
 if(length<.00001)return [[x,y]];
 for(const p of points){
   const a=p[0]-x,b=p[1]-y;
   if(Math.abs(a*dy-b*dx)>1e-8*length)continue;
   const along=(a*dx+b*dy)/length;
   if(along>1e-8&&along<length-1e-8)extra.push([along,p])
 }
 return [[x,y],...extra.sort((a,b)=>a[0]-b[0]).map(o=>o[1])]
}
function joined(r){
 return r.slice(0,-1).flatMap((p,i)=>sharedEdge(p,r[i+1])).map(p=>p.map(Math.fround))
   .filter(([x,y],i,a)=>{
     const prev=a[(i+a.length-1)%a.length];return x!==prev[0]||y!==prev[1]
   })
}
export const northSurfaces=Object.fromEntries(Object.entries(parts).map(([kind,area])=>{
 const shapes=area.map(poly=>poly.map(joined)).filter(([r])=>r.length>2)
   .map(poly=>poly.filter(r=>r.length>2)).map(checkedBoundary);
 return [kind,shapes]
}));
