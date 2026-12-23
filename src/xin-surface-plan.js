// Evaluated once at build time. Only the cut rings are sent to the browser.
import clip from 'polygon-clipping';
import {xin,data,d2,lerpXY} from './places.js';
import {portals,portal,tunnel} from './passage.js';
import {gui,marketCourt,joinEdge,spur} from './gui.js';
import {apron,outline,forecourt} from './gui-terrace.js';
import {roadLines,brickLanes,awningBeds,marketBeds,lawn,stoops,planting} from './xin-layout.js';
import {northStones,trailLeft,trailRight} from './xin-north-plan.js';
import {palmBed,binApron} from './xin-verges.js';
import {west,streetSections} from './west-layout.js';

const {nodes}=data.network;
const {gate,club,yard,store,home,platform,six,college,reform,gardenEdge:edge,frame}=xin;
const {facade,roadside,streetLimit,hall,serviceYard}=xin.guiFront;
const mouth=frame(...portals[1]);
const ring=(f,pts)=>pts.map(p=>f.at(...p));
const rect=(f,a,b,c,d)=>ring(f,[[a,b],[c,b],[c,d],[a,d]]);
// Snap incoming survey coordinates to the same 0.01 mm grid to avoid
// nearly-coincident points. Keep the precision of the intersections until
// all cuts are complete so T junctions stay watertight.
const join=polys=>clip.union(...polys.map(loop=>[loop.map(([x,y])=>[+x.toFixed(5),+y.toFixed(5)])]));
const openRings=polys=>polys.map(poly=>poly.map(r=>r.slice(0,-1)));

// Split shared edges at every T junction before converting to GPU coordinates.
// The tolerance is well below a millimetre, but larger than Float32 roundoff
// here. A point added by a later cut then has a mate on the earlier surface.
// Trimming a spur that runs out and back avoids zero-width faces on mobile.
function weld(parts){
 const eps=.00008,vertices=[];
 for(const loop of Object.values(parts).flat(2)){
   for(const p of loop)if(!vertices.some(q=>d2(p,q)<eps))vertices.push(p)
 }
 function ring(loop){
   const pts=[];
   for(const [i,[x,y]] of loop.entries()){
     const b=loop[(i+1)%loop.length];
     const dx=b[0]-x,dy=b[1]-y,len=Math.hypot(dx,dy);
     if(len<eps)continue;
     const run=[];
     for(const p of vertices){
       const u=p[0]-x,v=p[1]-y;
       if(Math.abs(u*dy-v*dx)>eps*len)continue;
       const along=(u*dx+v*dy)/len;
       if(along>=-eps&&along<len-eps)run.push([along,p])
     }
     for(const [,p] of run.sort(([a],[b])=>a-b))pts.push(p.map(Math.fround))
   }
   return pts
 }
 for(const [key,polys] of Object.entries(parts)){
   const rounded=polys.map(poly=>poly.map(ring));
   parts[key]=openRings(clip.union(rounded))
 }
 return parts
}

// A smooth inside kerb at forks, instead of the ends of overlapping strips.
function fillet(polys){
 return polys.map(poly=>poly.map(loop=>{
   // Remove the short spurs produced where a circular end meets a
   // tangent. Two offset normals at a 2 cm spike would split the paint.
   const keep=[];
   for(const p of loop.slice(0,-1))if(!keep.length||d2(keep.at(-1),p)>.106)keep.push(p);
   if(keep.length>1&&d2(keep[0],keep.at(-1))<=.106)keep.pop();
   if(keep.length<3)return loop;
   loop=keep;
   const pts=[];
   for(const [i,b] of loop.entries()){
     const a=loop[(i+loop.length-1)%loop.length],c=loop[(i+1)%loop.length];
     const m=d2(a,b),n=d2(b,c);
     const sin=((b[0]-a[0])*(c[1]-b[1])-(b[1]-a[1])*(c[0]-b[0]))/(m*n);
     const r=Math.min(1.57,m*.44,n*.44);
     if(sin>-.42||r<.26){pts.push(b);continue}
     const left=lerpXY(b,a,r/m),right=lerpXY(b,c,r/n);
     for(let j=0;j<=5;j++){
       const t=j/5;pts.push(lerpXY(lerpXY(left,b,t),lerpXY(b,right,t),t))
     }
   }
   return pts
 }))
}

function drive(){
 const paved=[],joins=new Map();
 for(const [ids,w,kind] of roadLines){
   if(kind||ids[1]===288)continue;
   const r=w/2;
   for(let i=1;i<ids.length;i++){
     const a=nodes[ids[i-1]],b=ids[i]===100?mouth.at(0,1.45):nodes[ids[i]];
     const f=frame(a,Math.atan2(b[1]-a[1],b[0]-a[0]));
     paved.push(rect(f,0,-r,d2(a,b),r));
     for(const id of [ids[i-1],ids[i]]){
       const prev=joins.get(id);
       joins.set(id,{r:Math.max(prev?.r??0,r),cap:!!prev})
     }
   }
 }
 for(const [id,{r,cap}] of joins)if(cap&&id!==100){
   const f=frame(nodes[id],0);
   paved.push(Array.from({length:24},(_,j)=>f.at(Math.cos(j*Math.PI/12)*r,Math.sin(j*Math.PI/12)*r)))
 }
 // Both arms of the fork are paved. No asphalt across the stairs.
 paved.push([mouth.at(1.16,.03),nodes[76],nodes[77],nodes[xin.bend],nodes[xin.lead]]);
 paved.push(rect(gate,-5.7,-10.86,6.9,7.27),rect(gate,-5.12,6.95,5.88,16.45));
 paved.push(ring(edge,[[-.35,-4.25],[104.54,-4.25],[106.72,.27],[118.69,.3],
   [121.55,2.78],[121.53,6.89],[109,7.3],[49,8.92],[1.09,10.19],[-.35,6.18]]));
 paved.push(ring(club,[[-2.14,2.285],[8.22,2.395],[13.861,1.94],[14.36,10.61],[-2.06,10.4]]));
 // The return on the left of the service drive is continuous with the
 // sidewalk. The eastern bank follows the outside of the boulder bed.
 paved.push(ring(facade,[[30.12,.62],[35.41,.62],[35.41,5.14],[36.42,8.14],
   [39.55,9.36],[43.46,8.61],[44.77,4.09],[48,4.75],[47.5,13.86],
   [27.44,13.86],[27.44,10.69],[28.52,10.42],[29.23,9.94],[29.78,9.27],[30.05,8.41],[30.12,7.43]]));
 // The last bend has a flared edge at the entrance to the stone path.
 // Continue up to the old wall and the sheet-metal shed, with no sliver
 // of grass across the end of the lane.
 return clip.union(fillet(join(paved)),join([
   ring(xin.north.row,[[-66.91,38.92],[-54.2,38.92],[-54.2,44.69],[-66.91,44.69]]),
   ring(xin.north.row,[[-45.73,41.72],[-38.95,39.42],[-33.98,36.32],[-32.01,36.55],
     [-32.01,39.97],[-35.06,39.97],[-36.1,43.28],[-37.41,44.77],[-45.73,44.77]])
 ]))
}

function surfaces(){
 const reserved=join([
   ...planting.map(b=>b.ring),ring(club,palmBed),ring(reform,lawn),
   ...marketBeds.map(p=>ring(hall,p)),...awningBeds.map(p=>ring(store,p)),
   serviceYard.ring,rect(mouth,-2.53,-tunnel.right,2.53,-portal.setback),
   [...outline(0),...outline(apron.depth).reverse()],
   rect(facade,apron.left,apron.depth,apron.right,apron.foot),
   rect(hall,joinEdge.base,gui.alleyWall,12.52,gui.sideX),
   rect(hall,spur.lo,spur.far,spur.hi,gui.alleyWall),
   rect(roadside,-4.387,0,4.387,3.96),
   ...stoops.map(({face,w,foot,back})=>rect(face,-w/2,face===xin.lookout?-4.42:back,w/2,foot)),
   rect(yard,-9.93,-.18,9.51,20.5),
   ...data.buildings.filter(b=>b.id.startsWith('B')&&b.id!=='B16').flatMap(b=>b.rings.map(p=>p[0])),
   xin.clubRing,...xin.staffParts.map(p=>p.ring)
 ]);
 // At the south foot the old straight plaza edge cut across the bend
 // in the boulevard. Use the exact same kerb vertices on both sides.
 const street=streetSections.filter(([x])=>x>=0);
 const driveEdge=[...street.map(([x,,,z])=>west.at(x,z)),...street.slice().reverse().map(([x,z])=>west.at(x,z))];
 const plaza=clip.difference(join([ring(roadside,[[-40,.021],[streetLimit+1.23,.021],[streetLimit+1.23,11.87],
   [-54.69,11.87],[-54.69,2.86],[-40,2.86]])]),[driveEdge]);
 const entrance=join([rect(mouth,-2.18,-portal.setback,2.18,1.08)]);
 const asphalt=clip.difference(drive(),join([ring(edge,binApron)]));
 const court=join(brickLanes.map(([x,z,X,Z])=>rect(home,x,z,X+2,Z)));
 const slabs=join([
   ...northStones.map(([face,points])=>ring(face,points)),
   rect(gate,6.76,-10.78,40.54,-3.95),ring(edge,binApron),
   rect(edge,51.82,10.41,64.71,12.38),
   ...[[ -30.96,0,29.42,4.57],[-30.9,13.26,32.17,18.56],[-30.5,29.71,30.5,34.07],
     [-30.5,43.66,30.5,48.69]].map(a=>rect(home,...a)),
   rect(yard,-9.85,20.35,9.37,28.42),rect(yard,-2.74,26.82,2.71,36),
   rect(store,-2.12,5.35,2.12,8.05),rect(six,-4.67,1.53,4.72,5.51),
   rect(platform,-3.96,2.13,3.97,14.97),rect(college,-6.95,.12,5.57,4.2),
   rect(reform,-4.15,.2,4.21,5.73),
   rect(home,29.1,-.13,34.53,63.29),rect(home,40.23,2.5,49.04,37.02),
   rect(home,40.99,38.81,48.94,60.34),rect(facade,-18.03,16.21,3.18,41.09),
   rect(six,-24.56,.23,29.97,3.85),
   forecourt,rect(facade,22.9,.68,30.12,11.38)
 ]);
 const concrete=join([marketCourt,rect(facade,serviceYard.right,-14.05,45.25,10.47)]);
 const parts={};
 let occupied=reserved;
 function cut(name,area){
   const visible=clip.difference(area,occupied);
   parts[name]=openRings(visible);
   occupied=clip.union(occupied,area)
 }
 cut('threshold',entrance);
 cut('plaza',plaza);
 cut('trail',join([ring(xin.north.row,[...trailLeft,...trailRight.slice().reverse()])]));
 cut('asphalt',asphalt);
 cut('court',court);
 cut('concrete',concrete);
 cut('slabs',slabs);
 // Two courts meet in one continuous sheet. Divide through the bend
 // before welding so the ear cutter never has to bridge distant tree
 // islands through a millimetre-wide return. Both sides share their UVs.
 const strip=[rect(xin.north.row,-110,-48,-30.48,70)];
 parts.westCourt=openRings(clip.intersection(parts.slabs,strip));
 parts.slabs=openRings(clip.difference(parts.slabs,strip));
 weld(parts);
 parts.slabs.push(...parts.westCourt);
 delete parts.westCourt;
 return parts
}
export const xinSurfaces=surfaces();
