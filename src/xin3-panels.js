// The very same line segments drive the visible partitions, player,
// camera boom and floor plan. Dimensions are local to the end of the hall.
import {body} from './posture.js';

const ease=t=>t*t*(3-2*t);
const active=new Set();
const pivot=.055, span=.848, folded=.145, cloth=1.04;
export function roomPanels(floor,e,stalls,showers,stallX){
 const item=(kind,index,d,z,length)=>({
   key:[floor,e.left?'L':'R',kind,index+1].join('-'),
   floor,e,kind,index,d,z,length,center:z+length/2,progress:0,open:false
 });
 return [
   ...stalls.map((z,i)=>item('door',i,stallX,z+pivot,span)),
   ...showers.map((z,i)=>item('curtain',i,4.811,z-1.113,cloth))
 ]
}
export function panelLines(item,t=item.progress){
 const {d,z,length,kind}=item,f=ease(t);
 if(kind==='curtain')return [[d,z,d,z+length-(length-folded)*f]];
 // Library stalls use one inward-swinging leaf. Use the same hinge and
 // reach in rendering, lens clearance and the full sweep check.
 if(item.hinged){
   const a=f*1.548;
   return [[d,z,d+length*Math.sin(a),z+length*Math.cos(a)]]
 }
 // Two connected wooden sections fold inwards, keeping the tight public
 // aisle clear. Both have constant length and remain on the cubicle side.
 const a=f*1.495,b=length*.5*Math.cos(a),reach=length*.5*Math.sin(a);
 return [[d,z,d+reach,z+b],[d+reach,z+b,d,z+2*b]]
}
function distance(d,v,[a,b,c,h]){
 const dx=c-a,dz=h-b;
 const u=Math.max(0,Math.min(1,((d-a)*dx+(v-b)*dz)/(dx*dx+dz*dz)));
 return Math.hypot(d-a-u*dx,v-b-u*dz)
}
function touches(item,d,v,r,t){
 const pad=r+(item.kind==='curtain'?.047:.032);
 if(d<item.d-pad||d>item.d+(item.hinged?item.length:.43)+pad||v<item.z-pad||v>item.z+item.length+pad)return false;
 return panelLines(item,t).some(l=>distance(d,v,l)<pad)
}
export function panelBlocked(items,d,v,r){
 return items.some(item=>touches(item,d,v,r,item.progress))
}
export function focusPanel(items,d,v,facing,across){
 let best,score=Infinity;
 for(const part of items){
   const depth=part.d-d,offset=part.center-v;
   const inside=depth<-.035;
   if(inside){
     // Keep the control reachable at the very back of a 1.55 m stall.
     // The row's solid back and side walls bound this inside zone.
     if(depth< -1.55||Math.abs(offset)>part.length*.5+.09)continue
   }else{
     if(depth>(part.kind==='door'?1.57:1.24)||Math.abs(offset)>part.length*.5+.17)continue;
     if(facing<.21&&depth>.49)continue;
     if(facing<-.31)continue
   }
   const n=Math.abs(offset)*1.9+Math.abs(depth)*.3-
     (offset*across+depth*facing)*.32;
   if(n<score){score=n;best=part}
 }
 return best
}
export function panelLabel(item){
 const moving=active.has(item);
 if(item.kind==='curtain')return moving?(item.open?'正在拉开':'正在拉上'):(item.open?'拉上浴帘':'拉开浴帘');
 return moving?(item.open?'正在开门':'正在关门'):(item.open?'关上厕门':'打开厕门')
}
export function togglePanel(item,d,v){
 if(!item||active.has(item))return false;
 // Check the complete sweep before starting. Never close through someone
 // standing on the threshold, even at a low render rate.
 const next=item.open?0:1;
 for(let i=0;i<=24;i++){
   if(touches(item,d,v,body.radius,item.progress+(next-item.progress)*i/24))return false
 }
 item.open=!item.open;active.add(item);
 return true
}
export function tickPanels(dt,floor,x,v){
 for(const item of active){
   const delta=dt/(item.kind==='door'?.425:.384);
   const t=Math.min(1,Math.max(0,item.progress+(item.open?delta:-delta)));
   // If someone walks back into a moving leaf, keep the last safe frame.
   if(floor===item.floor){
     const d=item.e.D(x);
     if(touches(item,d,v,body.radius,t)||touches(item,d,v,body.radius,(item.progress+t)*.5)){
       item.open=!item.open;
       continue
     }
   }
   item.progress=t;
   if(item.progress===Number(item.open))active.delete(item)
 }
 return active.size>0
}
export const inMotion=item=>active.has(item);
export function closePanels(items){
 // A new walk starts with every cubicle private. State is local to one visit.
 active.clear();
 for(const item of items){item.open=false;item.progress=0}
}
