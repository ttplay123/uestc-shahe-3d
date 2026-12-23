import {data} from './places.js';
import {garage,garageAt} from './loop-layout.js';
import {frame,offset,span} from './north-grid.js';
import {spatialIndex} from './solids.js';

const ring=id=>data.buildings.find(b=>b.id===id).rings[0][0];
const garden=ring('A16'),avenue=ring('A43');
const original=frame(garageAt(0,0),garage.angle);
// +z faces out. The car goes down on the right as the brick path climbs
// to the playing field. No open pedestrian route leads down these ramps.
export const carParks=[
 {f:span(garden[0],garden[2]),width:10.77,len:16.7,fall:3.73,name:'garden',island:-.34},
 {f:span(avenue[0],avenue[4]),width:7.445,len:24.308,fall:4.18,name:'gym',island:.43,booth:[5.389,1.82]},
 {f:offset(original,-1.55,0),width:6.21,len:8.97,fall:2.14,name:'corner',island:3.47,booth:[5.07,-1.68]}
];
const objects=spatialIndex(10);
for(const car of carParks){
 const {f,width:w,len,name,island:x,booth}=car;
 const r=w/2-.203;
 const start=name==='corner'?-.13:-.945;
 car.hole=[f.at(-r,start),f.at(r,start),f.at(r,-len),f.at(-r,-len)];
 car.radius=r;car.start=start;
 objects.box(f.at(0,(start-len)/2),f.az,w+.094,len+start+.058);
 for(const sign of [-1,1])objects.box(f.at(sign*(w/2-.091),-len/2),f.az,.222,len+.062);
 if(booth)objects.box(f.at(...booth),f.az,2.52,2.671);
 if(name==='corner')continue;
 if(name==='garden')objects.box(f.at(x,1.603),f.az,1.422,3.023);
 else objects.box(f.at(x,.832),f.az,.417,2.064)
}
export const garageBlocked=objects.blocked;
export function garageCutaway(){
 // Only the floor shader is cut, never walls or objects. The paving
 // polygons use the very same pit edges in the build-time intersection.
 const fixed=n=>n.toFixed(6);
 return carParks.map(({f,radius,len,start})=>{
   const delta='(m-vec2('+f.center.map(fixed).join(',')+'))';
   const u=Math.cos(f.az),v=Math.sin(f.az);
   return '{ vec2 d='+delta+'; vec2 uv=vec2(dot(d,vec2('+[u,v].map(fixed).join(',')+')),dot(d,vec2('+[v,-u].map(fixed).join(',')+'))); if(abs(uv.x)<'+fixed(radius+.009)+'&&uv.y<'+fixed(start+.005)+'&&uv.y>'+fixed(-len-.015)+')discard; }'
 }).join('\n')
}
