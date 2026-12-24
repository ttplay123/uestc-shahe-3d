import {xin,data,south} from './places.js';
import {hospital} from './east-campus-plan.js';
import {districts} from './video-districts.js';
import {west,streetLine} from './west-layout.js';
import {avenue} from './south-layout.js';
import {carParks} from './garage-layout.js';
import {at,az,rearOffset} from './loop-layout.js';
import {stripeDoor,cardWindow,cardSteps} from './video-rooms.js';
import {frame,grid} from './north-grid.js';

const {gate,home,store,yard,parcel,gardenEdge:edge,guiFront:{facade}}=xin;
export const xinOpenings=[
   [xin.lookout,-1.74,19.44,6.02,1.21],
   [home,36,8.25,3.28,5.64],[home,37,38.94,3.28,5.59],
   [yard,0,33,3.21,6],[store,0,8.2,2.52,4.31],
   [gate,0,-.85,7.94,11.06],[gate,-7.63,17.78,3.24,3.31],
   [edge,53.46,-1.67,68.27,4.87],[parcel,0,2,5.21,2.83],
   [xin.college,0,3.16,5.32,1.78],[xin.six,0,3.19,4.06,2.32],
   [xin.reform,0,3.52,4.15,2.75],[xin.club,5.21,2.66,10.03,2.34],
   [xin.platform,0,12.66,4.28,3.84],[facade,32.45,1.04,3.41,.72]
 ];


// Half-widths of the lowered aprons. Keep the actual walking approach
// clear in both directions, including the two different bridge landings.
const aprons=[
 ...xinOpenings,
 [hospital,-1.948,0,2.532,2.54],
 [grid(stripeDoor.u,171.65),0,0,stripeDoor.w/2+.53,1.12],
 [cardWindow,cardSteps.x,cardSteps.landing+cardSteps.depth,cardSteps.width/2+.32,1.81],
 ...districts.flatMap(d=>d.zebra.map(({f,n,l})=>[f,0,0,n*.4145+.82,l/2+.51])),
 ...carParks.map(({f,width})=>[f,0,0,width/2+.19,1.65]),
 [west,7.69,9.5,5.08,5.21],[west,77.33,28.55,4.05,5.16],
 [south.axis,avenue.east+4.64,-25.94,1.6,3.21],[south.axis,avenue.east+4.64,52.04,1.6,6.56],
 [south.axis,avenue.west-3.58,-36,1.35,14.07],[south.axis,avenue.west-3.58,5.19,1.26,2.31],
 [frame(at(rearOffset,10.07),az),0,0,1.66,4.61]
];
const openings=aprons.map(([f,x,z,r,t])=>[frame(f.at(x,z),f.az),r,t,Math.hypot(r,t)+.015]);
function lowered(x,y){
 for(const [f,w,d,r] of openings){
   if(Math.abs(f.center[0]-x)>r||Math.abs(f.center[1]-y)>r)continue;
   const [u,v]=f.local([x,y]);
   if(Math.abs(u)<w&&Math.abs(v)<d)return true
 }
 return false
}

// A kerb should follow the union of the carriageways. A district seam,
// the edge of an island inside the street, and a crossing are different
// things. Look up the material across the welded edge, not an AABB.
function pair(a,b){
 return a[0]<b[0]||a[0]===b[0]&&a[1]<b[1]?a+';'+b:b+';'+a
}
const loops=(polys,visit)=>{
 for(const poly of polys)for(let j=0;j<poly.length;j++){
   const p=poly[j];let area=0;
   for(let i=0;i<p.length;i++){
     const [x,y]=p[i],[u,v]=p[(i+1)%p.length];
     area+=x*v-y*u
   }
   visit((area>0)===(j===0)?p:[...p].reverse())
 }
};

function accessLines(){
 const {nodes,edges}=data.network,walks=[];
 for(const [i,j,kind] of edges){
   if(!/^(footway|plaza|xinPath|gateIn|gateOut|westWalk|guiApproach|guiWalk)$/.test(kind))continue;
   const [x,y]=nodes[i],[a,b]=nodes[j],dx=a-x,dy=b-y,len=Math.hypot(dx,dy);
   if(len>.08)walks.push({x,y,dx,dy,len})
 }
 return walks
}
function walkCuts(a,du,dv,len,lines){
 const cuts=[];
 for(const {x,y,dx,dy,len:l} of lines){
   const det=du*dy-dv*dx;
   if(Math.abs(det)<l*.46)continue; // not a parallel sidewalk
   const X=x-a[0],Y=y-a[1],distance=(X*dy-Y*dx)/det;
   if(distance< -1.41||distance>len+1.41)continue;
   const t=(X*dv-Y*du)/det;
   if(t*l>=-.62&&(t-1)*l<=.62)cuts.push(distance)
 }
 return cuts
}

export function kerbRuns(paving){
 const pairs=new Map(),lines=accessLines(),rows=[];
 for(const parts of Object.values(paving))for(const [key,ps] of Object.entries(parts)){
   loops(ps,loop=>{
     for(let j=0;j<loop.length;j++){
       const id=pair(loop[j],loop[(j+1)%loop.length]);
       const sides=pairs.get(id);
       if(sides)sides.push(key);
       else pairs.set(id,[key])
     }
   })
 }
 for(const [zone,parts] of Object.entries(paving))loops(parts.asphalt,ring=>{
   const pts=[],N=ring.length;
   for(let i=0;i<N;i++){
     const a=ring[i],b=ring[(i+1)%N],dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy);
     if(len<.0005)continue;
     const sides=pairs.get(pair(a,b));
     const valid=(sides.length>1||zone==='xin')&&sides.filter(k=>k==='asphalt').length===1&&
       !sides.some(k=>k==='soil'||k==='threshold'||k==='inlay'||k==='garden'||k==='trail');
     const alone=sides.length===1;
     const du=dx/len,dv=dy/len,cuts=valid?walkCuts(a,du,dv,len,lines):[];
     const steps=Math.ceil(len/.405);
     for(let j=0;j<steps;j++){
       const t=j/steps,x=a[0]+dx*t,y=a[1]+dy*t;
       let open=!valid||lowered(x,y);
       if(!open&&zone==='west'){
         // The divided boulevard has an independent central median.
         const [u,v]=west.local([x,y]);
         if(u>=-38.5&&u<=135.1&&v>streetLine(u)-2.82&&v<streetLine(u)+2.82)open=true
       }
       // A footpath entering the road lowers the same run of stones
       // to a 9 mm reveal. This keeps its paint continuous. Gateways,
       // zebra crossings and driveways get a completely clear opening.
       // Include the whole segment meeting the 2.5 m path, even when
       // a long straight is sampled off-centre.
       const ramp=cuts.some(u=>Math.abs(t*len-u)<1.25+len/steps);
       const h=open?0:ramp?.06:1;
       pts.push({x,y,h,nx:dv,ny:-du,step:len/steps,alone,valid,corner:!j})
     }
   }
   const n=pts.length;
   if(n<3)return;
   for(let i=0;i<n;i++){
     const a=pts[(i+n-1)%n],b=pts[i];
     // The miter is shared by consecutive stones. Folded-back spikes and
     // 1 mm slivers at a parking recess should not sprout a stone.
     const dot=a.nx*b.nx+a.ny*b.ny;
     b.px=(a.nx+b.nx)/Math.max(.72,1+dot);
     b.py=(a.ny+b.ny)/Math.max(.72,1+dot);
     if(!a.valid||dot<-.47)b.h=0
   }
   // One gentle metre from full reveal to the flush part of each ramp.
   for(let i=0;i<2*n;i++){
     const a=pts[i%n],b=pts[(i+1)%n];
     b.h=Math.min(b.h,a.h+a.step/1.19)
   }
   for(let i=2*n-1;i>=0;i--){
     const a=pts[i%n],b=pts[(i+1)%n];
     a.h=Math.min(a.h,b.h+a.step/1.19)
   }
   for(let i=0;i<n;){
     const a=pts[i];let j=i+1;
     while(j<n&&!pts[j].corner&&pts[j].h===a.h&&pts[(j+1)%n].h===a.h&&j-i<14)j++;
     const b=pts[j%n],d=Math.hypot(b.x-a.x,b.y-a.y);
     if(a.valid&&Math.max(a.h,b.h)>.022&&d>.001){
       rows.push({a,b,len:d,zone})
     }
     i=j
   }
 });
 return rows
}
