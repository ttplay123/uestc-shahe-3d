import {westernGround,clearWest,bySchoolBridge} from './west-layout.js';
import {data,basis,d2,xin} from './places.js';
import {tunnelLocal,tunnel} from './passage.js';
import {spatialIndex} from './solids.js';

const {nodes,edges}=data.network;
export const bridge=data.edits.bridge;
const {rise,width,east,west,mid}=bridge;
const half=width/2;
function span(a,b,kind){
 const from=nodes[a],to=nodes[b],az=Math.atan2(to[1]-from[1],to[0]-from[0]);
 return {a,b,from,to,kind,az,len:d2(from,to),c:Math.cos(az),s:Math.sin(az),at:basis(from,az)}
}
export const deck=span(east,west,'bridge');
export const flights=edges.filter(e=>e[2]==='bridgeSteps').map(([a,b,k])=>{
 const leg=a===east||a===west?span(a,b,k):span(b,a,k);
 const long=leg.len>23,n=long?3:2,steps=36/n,gap=long?4.5:1.64;
 const top=2.1,run=Math.min(steps*.42,(leg.len-top-gap*(n-1)-.68)/n);
 return {...leg,top,n,steps,gap,run,end:top+n*run+(n-1)*gap}
});
const footNodes=flights.map(f=>f.b);
export const sidewalks=edges.filter(([a,b,k])=>k==='footway'&&(footNodes.includes(a)||footNodes.includes(b)))
 .map(([a,b,k])=>span(a,b,k));
const sidewalkEnds=new Set(sidewalks.map(s=>footNodes.includes(s.a)?s.b:s.a));
const entrances=new Set(['G03','G04'].map(id=>data.network.anchors[id]));
const approaches=edges.filter(([a,b])=>entrances.has(a)&&sidewalkEnds.has(b)||entrances.has(b)&&sidewalkEnds.has(a))
 .map(([a,b])=>span(a,b,'footway'));
export const ramps=[deck,...flights,...sidewalks,...approaches];
// The gap between the two mapped footways is level ground outside Xinyuan.
// Stop the gate-side strip short of the open stairwell into the underpass.
// Two different landings on the Xinyuan side. The shorter flight ends
// at the apartment gate, the longer flight in front of the dining hall.
const xinSteps=flights.find(f=>f.b===bridge.guiFoot);
export const guiSteps=flights.find(f=>f.a===west&&f!==xinSteps);
const xinWalk=sidewalks.find(f=>f.a===xinSteps.b||f.b===xinSteps.b);
// Between the two flights a strip of ordinary pavement crosses the covered
// part of the underpass. Do not connect it to the open stairwell below.
export const streetWalk=span(data.network.anchors.L11,data.edits.gui.gateEnd,'footway');
export function onGuiWalk(p,pad=0){
 const [u,v]=xin.guiFront.roadside.local(p);
 if(u< -54.2-pad||u> -39.3+pad||v>7.43+pad)return false;
 const [along,lateral]=local(xinSteps,p);
 if(along<xinSteps.end&&Math.abs(lateral)<half+.12-pad)return false;
 const [t,x]=tunnelLocal(p);
 if(Math.abs(x)<3.36-pad&&t>tunnel.len-tunnel.right-.15+pad)return false;
 return v>(u< -39.95?2.55:.49)-pad
}
export const xinApron={
 origin:xinSteps.at(xinSteps.end,0),az:xinSteps.az,
 length:9.65,road:-1.87,wall:5.34,notch:2.12,booth:7.51
};
const {length,road,wall,notch,booth}=xinApron;
export const apronStrips=[[0,length,road,wall],[notch,length,wall,booth]];
function onApron(p,pad){
 const [u,v]=local(xinSteps,p),d=u-xinSteps.end;
 return d>=-pad&&d<=length+pad&&v>=road-pad&&v<=booth+pad&&
   (v<=wall+pad||d>=notch-pad)
}
// At the stair mouth the rail and the flat approach meet at an angle.
// Preserve the component of a diagonal step parallel to the first tread.
export function xinStepSlide(p,q){
 if(!inArea(p))return;
 const [u,v]=local(xinSteps,p),out=u-xinSteps.end;
 if(out>=0&&out<=.56&&v>=half-.48&&v<=wall){
   const [a,b]=local(xinSteps,q);
   if(a<u&&b<v-.001)return xinSteps.at(u,b)
 }
 // On a diagonal from the door a premature turn can meet the returning
 // handrail. Follow the tread edge until the walker clears the post.
 const [s,w]=local(guiSteps,p);
 if(s<guiSteps.end||s>guiSteps.end+1.28||Math.abs(w)<half-.48||Math.abs(w)>3.6)return;
 const [next,across]=local(guiSteps,q);
 if(next<s&&Math.abs(across)<Math.abs(w)-.001){
   return guiSteps.at(s+.026*Math.abs(w-across),across)
 }
}
const inArea=([x,y])=>x< -181&&x> -266&&y< -101&&y> -204;
export function local(leg,[x,y]){
 const dx=x-leg.from[0],dy=y-leg.from[1];
 return [dx*leg.c+dy*leg.s,dx*leg.s-dy*leg.c]
}
const clamp=t=>Math.max(0,Math.min(t,1));
export function stepZ(leg,t,feet=false){
 if(leg===deck)return rise;
 if(leg.kind!=='bridgeSteps')return 0;
 const {top,run,n,gap,steps}=leg;
 let z=0;
 for(let k=0;k<n;k++){
   const u=clamp((t-top-k*(run+gap))/run);
   z+=feet?Math.floor(u*steps+1e-7)/steps:u
 }
 return rise*(n-z)/n
}
// The same point can be in the tunnel, on the school pavement, or on
// the upper stair. Preserve old saved views (untagged and 1) and use
// a separate tag only for ground travel in the school-side overlap.
export const pavementLayer=2;
const schoolSteps=flights.filter(f=>f.a===east);
const approach=schoolSteps.find(f=>f.b!==bridge.mainFoot);
export const pierStations=leg=>Array.from({length:leg.n-1},(_,i)=>leg.top+leg.run+(leg.run+leg.gap)*i+leg.gap/2);
const supports=pierStations(approach);
// A shallow bow across each low end turns a headroom limit into a
// visible edge. Derive its position from the actual slope. The metal
// underneath a flight must never affect its treads or the tunnel.
const guards=spatialIndex();
const postOffset=half-.084,postEnd=.31;
export const stairGuards=schoolSteps.map(leg=>{
 let a=leg.top,b=leg.end;
 for(let i=0;i<18;i++){
   const t=(a+b)*.5;
   if(stepZ(leg,t)>2.54)a=t;else b=t
 }
 const path=[[a,-half+.055],[a-.984,-.642],[a-1.169,0],[a-.984,.642],[a,half-.055]];
 for(let i=1;i<path.length;i++){
   const p=leg.at(...path[i-1]),q=leg.at(...path[i]);
   guards.box([(p[0]+q[0])/2,(p[1]+q[1])/2],Math.atan2(q[1]-p[1],q[0]-p[0]),d2(p,q)+.045,.099)
 }
 // End posts extend beyond the last tread. Use rounded disk-to-metal
 // contacts so walkers can curve around them in either direction.
 for(const sign of [-1,1]){
   guards.box(leg.at(leg.end+postEnd/2,sign*postOffset),leg.az,postEnd+.15,.15)
 }
 return {leg,path}
});
export function travelSurface(p,level){
 if(level<-.1)return p;
 if(level<=0&&bySchoolBridge(p)){
   // Only the opening between the handrails leads onto the first step.
   for(const leg of schoolSteps){
     const [u,v]=local(leg,p);
     if(u>=leg.end-.35&&u<leg.end&&Math.abs(v)<half-.12)return surface(p)
   }
   return [p[0],p[1],pavementLayer]
 }
 return surface(p)
}
// Use the underside of the slabs, not just the walking height above.
// The disk is tested at its downhill edge, including the exposed rail
// feet. The same clearance also caps the third-person camera arm.
export function underside(p,r=.16){
 let limit=Infinity;
 const [d,v]=local(deck,p);
 if(d>=-r&&d<deck.len&&Math.abs(v)<half+r)limit=rise-1.068;
 for(const leg of schoolSteps){
   const [u,w]=local(leg,p);
   if(u< -r||u>=leg.end||Math.abs(w)>half+r)continue;
   let bottom=stepZ(leg,u+r)-.43;
   if(leg===approach)for(const t of supports){
     if(Math.abs(t-u)<.44+r)bottom=Math.min(bottom,stepZ(leg,t)-.665)
   }
   limit=Math.min(limit,bottom)
 }
 return limit
}
function pavementClear(p,r){
 const [u,v]=local(approach,p);
 if(guards.blocked(p,r)||Math.hypot(u,v)<.667+r||supports.some(t=>Math.hypot(u-t,v)<.35+r))return false;
 return underside(p,r)>=1.96
}

// At the very end of a sloping stringer a sampled collision normal can
// pick the return of the handrail. Keep a glancing step parallel to the
// side until the character has cleared the post.
export function pavementSlide(p,q){
 if(p[2]!==pavementLayer)return;
 for(const {leg,path} of stairGuards){
   const [x,v]=local(leg,p);
   if(x<path[0][0]-.4||x>leg.end+1||Math.abs(v)>half+.69)continue;
   const [next,across]=local(leg,q);
   const dx=next-x,dv=across-v,len=Math.hypot(dx,dv);
   if(x>=leg.end+postEnd){
     const a=x-leg.end-postEnd,b=v-Math.sign(v)*postOffset,r=Math.hypot(a,b);
     if(r<.69&&a*dx+b*dv<0){
       const tangent=(a*dv-b*dx)/r;
       if(Math.abs(tangent)>.24*len)return leg.at(x-tangent*b/r,v+tangent*a/r)
     }
   }
   if(Math.abs(v)<half+.31)continue;
   if(Math.abs(next-x)<1.4*Math.abs(v-across))continue;
   // Never displace the foot by more than one substep, even on a
   // barely deflected joystick. Ease out only as far as the post needs.
   const out=Math.min(len*.45,Math.max(0,half+.44-Math.abs(v)));
   const step=Math.min(Math.abs(next-x),Math.sqrt(len*len-out*out));
   return leg.at(x+Math.sign(next-x)*step,v+Math.sign(v)*out)
 }
}
export function onBridge(p,padding=0){
 if(!inArea(p))return null;
 for(const leg of ramps){
   const [u,v]=local(leg,p),r=(leg.kind==='footway'?2.1:half)+padding;
   if(Math.abs(v)>r)continue;
   const d=Math.max(-u,u-leg.len,0);
   if(d*d+v*v<=r*r)return {leg,u,v}
 }
 if(onApron(p,padding)){
   const [u,v]=local(xinWalk,p);
   return {leg:xinWalk,u,v}
 }
 if(onGuiWalk(p,padding)){
   const [u,v]=local(streetWalk,p);
   return {leg:streetWalk,u,v}
 }
 return null
}
// At two intersections the same map coordinate also exists inside the tunnel.
// Only surface positions in the overlap need a layer bit in a saved view.
export function surface(p){
 if(inArea(p)&&Math.abs(tunnelLocal(p)[1])<tunnel.halfWidth+1&&onBridge(p))return [p[0],p[1],1];
 return p
}
export function bridgeAt(p,padding=0){
 if(p[2]===pavementLayer||!inArea(p)||p[2]!==1&&Math.abs(tunnelLocal(p)[1])<tunnel.halfWidth+.18)return null;
 return onBridge(p,padding)
}
export function bridgeZ(p,feet=false){
 if(p[2]===pavementLayer)return 0;
 const hit=bridgeAt(p);
 return hit?stepZ(hit.leg,hit.u,feet):undefined
}
export const bridgeNode=id=>[east,mid,west].includes(id);
export const gates=data.edits.gates.map(site=>({...site,at:basis(site.center,site.az),s:Math.sin(site.az),c:Math.cos(site.az)}));
export function gateLocal(g,p){
 const x=p[0]-g.center[0],y=p[1]-g.center[1];
 return [x*g.c+y*g.s,x*g.s-y*g.c]
}
const print=data.edits.services.find(s=>s.id==='L10');
export const planters=[-1,1].map(sign=>({
  u:sign*(print.width/2-.22),v:print.depth/2+2.13,w:.94,d:2.88
}));
const printFrame={...print,c:Math.cos(print.az),s:Math.sin(print.az)};
export function onPlanter(p,r){
 const [x,y]=gateLocal(printFrame,p);
 return planters.some(({u,v,w,d})=>Math.abs(x-u)<w/2+r&&Math.abs(y-v)<d/2+r)
}
export const lane=g=>g.id==='G03'?4.85:g.id==='G02'?3.08:2.76;
export const boothU=g=>g.booth*(lane(g)+1.52);
export function xinStreet(p,r=0){
 const [u,v]=xin.gate.local(p);
 if(u< -5.89-r||u>40-r||v< -10.85+r||v>8)return;
 if(u>5.89-r&&v> -4.71-r)return;
 // Both pedestrian shelters are passable. The central barriers are for vehicles.
 if(Math.abs(v)<.18+r&&Math.abs(u)<2.92+r)return false;
 return true
}
export function gateAt(p,r=0){
 if(p[2]===pavementLayer)return bySchoolBridge(p)&&westernGround(p,r)===true&&pavementClear(p,r);
 // Kerb rail and bridge piers affect ground travel only. The narrow
 // upper walkway keeps its own inset against the orange handrails.
 if(inArea(p)){
   const hit=bridgeAt(p);
   if(hit&&stepZ(hit.leg,hit.u)>0)return
 }
 // Surface furniture must not narrow the underpass directly beneath
 // the median. The layer bit distinguishes an upper stair/bridge view.
 if(p[2]===1||Math.abs(tunnelLocal(p)[1])>=tunnel.halfWidth+.18){
   const west=westernGround(p,r);
   if(west!==undefined)return west
 }
 const street=xinStreet(p,r);
 if(street!==undefined)return street;
 for(const g of gates){
   if(g.id!=='G02')continue;
   if(Math.abs(p[0]-g.center[0])>14||Math.abs(p[1]-g.center[1])>14)continue;
   const [u,v]=gateLocal(g,p),w=lane(g);
   if(Math.abs(v)<1.72+r&&Math.abs(u-boothU(g))<1.52+r)return false;
   if(Math.abs(v)<.59+r&&Math.abs(u+g.booth*(w+.49))<.49+r)return false;
   if(Math.abs(v)<.18+r&&Math.abs(u)>w+.4&&Math.abs(u)<g.width/2+2.1+r)return false;
   if(Math.abs(u)<w&&v>=(g.id==='G02'?-.15:-4.5)&&v<5.2)return true
 }
}
const eastGate=gates[0];
export function nearExit(p){
 const [u,v]=gateLocal(eastGate,p);
 return Math.abs(u)<lane(eastGate)&&v<=2.48&&v>=-.6
}
export function leaving(previous,p){
 return nearExit(p)&&gateLocal(eastGate,previous)[1]>gateLocal(eastGate,p)[1]+.00001
}
export function nearGate(p){
 return gates.find(g=>d2(p,g.center)<9.5)
}
export function clearOfCrossing(p,pad){
 if(!clearWest(p,pad)||onBridge(p,pad))return false;
 for(const g of gates){
   const [u,v]=gateLocal(g,p);
   if(Math.abs(u)<g.width/2+pad+1.4&&Math.abs(v)<5+pad)return false
 }
 return true
}
