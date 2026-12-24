import {at as libraryAt,L as lib} from './library-furniture.js';
import {streetParts} from './street-mesh.js';
import {offset,uv} from './north-grid.js';
import {data,d2,basis,main,xin,lerpXY} from './places.js';
import {tunnelWorld,portal} from './passage.js';
import {spatialIndex} from './solids.js';
import {gateGlass,secondGate,gateShutters} from './south-layout.js';
import {west,workFence} from './west-layout.js';

// Complete the main parcel only. Xinyuan, the bridge and tunnel,
// the worksite, both west passages and the east lodge have their own
// geometry. Join their actual wall ends instead of drawing through them.
const ring=data.campus[0][0],solids=spatialIndex(12);
export const campusRails=[];
export const campusRailBlocked=solids.blocked;
function line(points,kind='iron'){
 for(let i=1;i<points.length;i++){
   const a=points[i-1],b=points[i],length=d2(a,b);
   if(length<.001)continue;
   const az=Math.atan2(b[1]-a[1],b[0]-a[0]);
   const f=xin.frame(lerpXY(a,b,.5),az);
   const thickness=kind==='low'?.106:.183;
   campusRails.push({a,b,f,kind,length,half:length*.5,
     left:Math.min(a[0],b[0])-2.8,right:Math.max(a[0],b[0])+2.8,
     lo:Math.min(a[1],b[1])-2.8,hi:Math.max(a[1],b[1])+2.8});
   solids.box(f.center,az,length+.06,thickness)
 }
}
const [left,right]=gateGlass;
const east=data.edits.gates.find(g=>g.id==='G02'),at=basis(east.center,east.az);
// The cadastral line crosses the open stairwell. Terminate on the two
// existing parapets, leaving the whole flight and its camera envelope open.
// The surveyed rear path runs immediately inside its translucent fence.
// Stop the campus ironwork at both masonry posts instead of drawing a
// second, slightly diagonal fence straight through the path.
const rearLeft=libraryAt(-lib.sideGate,lib.backRail),rearRight=libraryAt(lib.sideGate,lib.backRail);
line([main(left[0],left[2]),...ring.slice(0,2),rearLeft]);
line([rearLeft,rearRight],'library');
line([rearRight,...ring.slice(2,5),tunnelWorld(1.1,-portal.wall)]);
line([tunnelWorld(15.68,portal.wall),...ring.slice(7,12),west.at(...workFence[3])]);
line(ring.slice(23,27),'gardenWall');
line([...ring.slice(26,60),at(-8.87,-.18)]);
line([at(8.87,-.18),...ring.slice(62,75),main(secondGate.r,78.5),main(secondGate.r,secondGate.z)]);
line([main(secondGate.l,secondGate.z),main(secondGate.l,right[2])]);
line([main(secondGate.l,secondGate.z),main(secondGate.r,secondGate.z)],'closed');
// Bring each end of the glazed wings back to a solid booth. Join the
// turnstiles on their sides; the four gaps stay walkable for pedestrians.
line([main(left[1],left[2]),main(-19.04,75.01)]);
line([main(right[0],right[2]),main(34.16,76.86)]);
line([main(25.25,72.31),main(25.25,75.44)]);
line([main(25.25,76.01),main(25.25,80.23),main(31.97,80.23),main(31.97,76.12)],'low');
export const southernLines=[...gateGlass,...gateShutters.map(([l,r])=>[l,r,72.31])]
 .map(([l,r,z])=>[main(l,z),main(r,z)]);

const rim={name:'校园边界',message:'请沿校内道路通行'};
export function campusNotice(p,heading){
 if(!Number.isFinite(heading)||p[2])return;
 const [x,y]=p;
 for(const e of campusRails){
   if(x<e.left||x>e.right||y<e.lo||y>e.hi)continue;
   const [u,v]=e.f.local(p),du=u-Math.max(-e.half,Math.min(e.half,u));
   const gap=Math.hypot(du,v),a=heading+e.f.az;
   if(gap>2.42||v*Math.cos(a)-du*Math.sin(a)<gap*.4)continue;
   return rim
 }
}

// Long rail sections share instanced boxes with the street. Keep the
// stone footing, posts and rails at distance; only thin pickets fade out.
export function buildCampusRails({scene,draw,stone,brick,tiny,low,glowing,hitBox}){
 for(const {f,kind,length,half} of campusRails){
   if(kind==='library')continue;
   const [u,v]=uv(f.center),silver=u>345||u< -92&&u> -109&&v>322&&v<351;
   const iron=silver?'#bdc4c4':'#314641',rim=silver?'#e1e3df':'#50615c';
   const q=draw(f);
   if(u>345&&v>-150&&v<34){
     // Thin solid pressed panels with the open diamond strip, rather
     // than the open park railings used along the rest of the parcel.
     const n=Math.ceil(length/3.12),step=length/n;
     streetParts(scene,'screen',Array.from({length:n},(_,i)=>({
       ...offset(f,(i+.5)*step-half,0),width:step/3,base:0
     })));
     continue
   }
   if(u>277.8&&u<345&&v< -235&&v> -269){
     q(0,0,1.037,length+.025,2.091,.216,'#9a5f48',brick);
     q(0,0,2.129,length+.035,.118,.276,'#969283',stone);
     q(0,0,.155,length,.286,.242,'#7d786a',stone);
     const n=Math.ceil(length/4.79);
     for(let i=0;i<n;i++){
       const x=length*i/n-half+.145;
       q(x,0,1.118,.284,2.23,.355,'#ac7151',brick);
       q(x,0,2.268,.326,.098,.412,'#b7b1a1',stone)
     }
     continue
   }
   if(kind==='gardenWall'){
     q(0,0,1.35,length+.042,2.71,.182,'#e0ddd5',stone);
     q(0,0,2.738,length+.051,.094,.244,'#b0aca6',stone);
     q(0,0,.154,length,.29,.208,'#b5b2a9',stone);
     const n=Math.ceil(length/4.06);
     for(let j=0;j<=n;j++){
       const x=j*length/n-half;
       q(x,0,1.377,.294,2.78,.304,'#e0ddd4',stone);
       q(x,0,2.807,.395,.102,.386,'#aaa9a2')
     }
     continue
   }
   if(kind==='low'){
     for(const h of [.24,.84,.966])q(0,0,h,length,.053,.072,rim);
     const n=Math.ceil(length/1.68);
     for(let i=0;i<=n;i++){
       const x=i*length/n-half;
       q(x,0,.529,.085,1.018,.085,iron);
       q(x,0,.752,.093,.102,.093,'#dfb34f')
     }
     continue
   }
   const closed=kind==='closed',count=Math.ceil(length/(closed?3.23:3.09)),w=length/count;
   const top=closed?2.057:silver?2.162:1.871,bottom=closed?.131:.313;
   if(!closed){
     q(0,0,.117,length+.01,.266,.182,'#908e86',stone);
     q(0,0,.271,length+.02,.057,.227,'#babbb5')
   }
   for(const h of [top-.154,top,.166+bottom])q(0,0,h,length,.056,.067,iron);
   const n=Math.ceil(w/(low?.217:.158));
   for(let j=0;j<=count;j++){
     const x=j*w-half;
     if(closed&&(j===0||j===count)){
       q(x,0,1.188,.533,2.39,.558,'#aaa79c',stone);
       q(x,0,2.44,.613,.119,.622,'#d3cec2',stone);
       q(x,0,2.543,.356,.091,.354,'#e8e4c9',glowing)
     }else{
       q(x,0,(top+.057)/2,.106,top+.057,.123,iron);
       q(x,0,top+.094,.157,.069,.158,rim)
     }
     if(j===count)continue;
     if(closed){
       q(x+w/2,0,bottom,w,.083,.117,rim);
       q(x+w/2,0,1.085,w,.093,.086,iron);
       for(const s of [-1,1])q(x+w/2,s*.071,.115,.187,.174,.119,'#343939')
     }
     for(let k=1;k<n;k++){
       const u=x+k*w/n;
       q(u,0,(top+bottom)/2,.033,top-bottom,.031,rim,closed?undefined:tiny)
     }
   }
   if(closed){
     hitBox('G01',f.center,f.az,length,top,.17,top/2);
     for(const x of [-half+.48,half-.48])for(const z of [-.081,.081]){
       q(x,z,1.14,.355,.166,.038,'#f2ede0');
       q(x,z,1.14,.237,.106,.053,'#b34736')
     }
   }
 }
}
