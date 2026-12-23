// Metres in xin.home's frame. In the plan, x increases to the right and v
// increases towards the courtyard. The floor of the entrance porch is +0.64.
import {xin} from './places.js';
import {body} from './posture.js';
import {roomPanels,focusPanel,panelBlocked,closePanels,tickPanels,togglePanel} from './xin3-panels.js';

export const home=xin.home;
export const plan={
 left:-37.96,right:29.17,back:-11.92,front:0,top:-7.04,bottom:-4.92,axis:-5.98,
 wing:-33.39,windows:-31.11,stop:17.96,side:9.15,
 level:.64,rise:3.12,ceiling:2.69,floors:6,
 wash:3.3,bath:6.36,stair:8.07,stairEnd:9.78,wc:3.94,
 entry:1.59,throat:1.36,curtain:-7.99,stall:2.59,wcBack:3.856,
 first:-7.33,last:-10.03,steps:9,rail:-7.185,landing:-10.19,
 basement:.12,lowerSteps:4,lowerEnd:-8.53
};
// Distance along the end wall, measured from the courtyard face.
export const wcWindow={center:-2.53,width:1.97,sill:1.11,head:2.39,rail:1.39};
const P=plan,{left:L,right:R,back:B,top:U,bottom:V}=P;
export const storey=n=>P.level+(n-1)*P.rise;
// A layer is only needed for overlapping surfaces. The regular ground floor
// and outdoor porch retain the original two-coordinate walking format.
// 10 is the short downward landing, 12..16 are floors 2..6. At a mid-landing
// the layer is the floor below, independent of which way we arrived.
export const dormLayer=k=>Number.isInteger(k)&&(k===10||k>=12&&k<=16);
export const floorOf=p=>dormLayer(p[2])?p[2]-10:1;
export function dormAt(x,v,n=1){
 const p=home.at(x,v);
 if(n!==1)p.push(n+10);
 return p
}
export const ends=[1,-1].map(s=>{
 const outer=s===1?L:R;
 const X=d=>outer+s*d,D=x=>s*(x-outer);
 return {left:s===1,s,X,D,outer,stairs:X(P.stair),wash:X(P.entry)}
});
export function fittings(n,side){
 // Only the right end of 5F was photographed. The other floors use the
 // same 2+1 distribution provisionally, without copying the wooden chair.
 return {washers:side.left?[1.29,2.02]:[1.27],chair:n===5&&!side.left}
}
export const stalls=Array.from({length:5},(_,i)=>V+.126+i*.936);
export const showers=Array.from({length:3},(_,i)=>U-.154-i*1.194);
// Four readers across a 3.08 m lobby. Share the clear openings with
// geometry, the map and movement. Zero is on the glass door centreline.
export const lobbyGates={centres:[-1.41,-.47,.47,1.41],lanes:[-.94,0,.94],v:-2.62,w:.188,t:1.414};
export const partitions=Array.from({length:P.floors},(_,i)=>
 ends.map(e=>roomPanels(i+1,e,stalls,showers,P.stall)));
export function resetDorm(){closePanels(partitions.flat(2))}
export function dormAction(p,yaw){
 if(!insideDorm(p)||!Number.isFinite(yaw))return;
 const [x,v]=home.local(p),n=floorOf(p);
 if(!n||v>=U&&v<=V)return;
 const i=x<0?0:1,e=ends[i],d=e.D(x);
 if(v<U?(d<P.wash+.05||d>P.bath):d<1||d>P.wc)return;
 return focusPanel(partitions[n-1][i],d,v,Math.sin(yaw+home.az)*e.s,-Math.cos(yaw+home.az))
}
export function useDormAction(p,yaw){
 const item=dormAction(p,yaw);
 if(!item)return;
 const [x,v]=home.local(p);
 return togglePanel(item,item.e.D(x),v)
}
export function animateDorm(dt,p){
 const [x,v]=home.local(p);
 return tickPanels(dt,floorOf(p),x,v)
}
// A straight approach through a clear lane stays perfectly straight.
// Help only on the short apron at the ends of the readers: there is
// less width between the outer glass doors than between the side lanes.
function lobbyGuide(from,to){
 if(from[2]||!nearDorm(from))return to;
 const [x,v]=home.local(from);
 if(Math.abs(x)>1.42||v>.12||v< -5.14)return to;
 const [u,z]=home.local(to),dv=z-v;
 if(Math.abs(dv)<1e-8||Math.abs(u-x)>.32*Math.abs(dv))return to;
 const g=lobbyGates,approach=(g.v-v)*Math.sign(dv)-g.t/2;
 let goal=u;
 if(approach>=-g.t&&approach<1.72){
   const lane=g.lanes.reduce((a,b)=>Math.abs(x-a)<Math.abs(x-b)?a:b);
   const clear=g.lanes[2]/2-g.w/2-body.radius-.008;
   if(Math.abs(u-lane)>clear)goal=lane+Math.sign(u-lane)*clear
 }else if(dv>0&&v>-1.18&&Math.abs(u)>.68)goal=Math.sign(u)*.68;
 if(goal===u)return to;
 const limit=Math.abs(dv)*.59;
 const dx=Math.max(-limit,Math.min(limit,goal-u));
 // Stay on the same walking speed while bending round the end of a post.
 const scale=Math.hypot(u-x,dv)/Math.hypot(u+dx-x,dv);
 return home.at(x+(u+dx-x)*scale,v+dv*scale)
}
const uses={115:'保洁员',117:'配电房',119:'值班室',116:'值班员'};
function layout(f){
 const rooms=[];
 function bay(a,b,id,wall,door=(a+b)*.5){
   const no=f*100+id;
   rooms.push({a,b,door,wall,no,use:uses[no],message:{name:'欣3 · '+no+(uses[no]?' '+uses[no]:''),message:'室内场景暂未开放'}})
 }
 function row(a,b,first,last,wall){
   const count=1+(first-last)/2;
   for(let j=0;j<count;j++)bay(a+(b-a)*j/count,a+(b-a)*(j+1)/count,first-2*j,wall)
 }
 // Keep 116 on the axis of the entrance, and 03 on the return flight.
 row(L+P.stairEnd,-1.63,32,18,'back');
 bay(-1.63,1.63,16,'back');
 row(1.63,R-P.stairEnd,14,2,'back');
 const landing=ends[1].stairs-.85;
 row(P.windows,f===1?-1.62:.02,35,19,'front');
 row(f===1?1.62:.02,landing-1.36,17,5,'front');
 bay(landing-1.36,landing+1.64,3,'front',landing);
 bay(landing+1.64,R-P.wc,1,'front');
 for(let j=0;j<5;j++)bay(3.65*j,3.65*(j+1),37+2*j,'wing');
 return rooms
}
export const rooms=Array.from({length:P.floors},(_,i)=>layout(i+1));

// Keep incidental items on the wall side of the dark floor band, with
// enough unbroken central floor for turning and passing in either direction.
export const hallwayItems=rooms.map((floor,i)=>{
 const out=[];
 if(!i)return out;
 for(const r of floor){
   if(r.wall==='wing')continue;
   const no=r.no%100;
   const water=(no===2||no===10||no===24)&&r.wall==='back';
   const umbrella=no===7||no===25;
   if(!water&&!umbrella)continue;
   out.push({name:water?'water':'umbrellas',x:r.door-.958,
     v:water?U+.229:V-.191,w:water?.418:.53,t:water?.276:.206,low:water})
 }
 return out
});

// A landing starts at the rail tip. On the last tread a person may
// already be turning: ease around the end of the rail, never through it.
// The short dead-end flight below the lobby has no return flight.
function landingGuide(x,v,dx,dv,n,e,to){
 const across=x-e.stairs;
 if(!n||v>P.landing&&(n===1&&across<0||n===P.floors&&across>0))return to;
 const half=.059+body.radius;
 if(Math.abs(dx)>Math.abs(dv)*1.4&&Math.abs(across)<1.46){
   const edge=P.landing-body.radius-.045;
   const remaining=-Math.sign(dx)*across-half;
   if(remaining>1.04||remaining< -half*2||v+dv<=edge)return to;
   const step=Math.abs(dx);
   const y=Math.max(-step*.82,(edge-v)*Math.min(1,step/Math.max(.001,remaining)));
   const shift=Math.min(dv,y);
   const k=Math.min(1,Math.hypot(dx,dv)/Math.hypot(dx,shift));
   return home.at(x+dx*k,v+shift*k)
 }
 if(dv>Math.abs(dx)*3&&Math.abs(across)>.113&&Math.abs(across)<half+.045){
   const width=half+.045;
   const shift=Math.sign(across)*Math.min(width-Math.abs(across),dv*.72);
   const k=Math.min(1,Math.hypot(dx,dv)/Math.hypot(shift,dv));
   return home.at(x+shift*k,v+dv*k)
 }
 return to
}

// Use the collision footprints for advance warning as well as contact.
// Only steer parallel trips around the shallow wall furniture. A closed
// door, rail, wall or an intentional approach to an item stays solid.
export function dormGuide(from,to){
 if(!nearDorm(from))return to;
 const [x,v]=home.local(from),[u,z]=home.local(to);
 const dx=u-x,dv=z-v,n=floorOf(from);
 if(Math.abs(x)<1.43&&v>V-.24&&!from[2])return lobbyGuide(from,to);
 if(v<=P.last+.02){
   const e=stairAt(x,v);
   return e?landingGuide(x,v,dx,dv,n,e,to):to
 }
 if(!n||v<U-.1||v>V+.1)return to;
 if(Math.abs(dx)>Math.abs(dv)*.54){
   const step=Math.abs(dx);
   for(const item of hallwayItems[n-1]){
     const side=item.v<P.axis?1:-1;
     const edge=item.v+side*(item.t/2+body.radius+.024);
     if((edge-z)*side<=0)continue;
     const ahead=(item.x-x)*Math.sign(dx)-item.w/2-body.radius;
     if(ahead>1.04||ahead< -item.w-2*body.radius)continue;
     const want=(edge-v)*Math.min(1,step/Math.max(.001,ahead));
     // Maintain the component already travelling away from the wall.
     // A diagonal against it can still make steady forward progress.
     const shift=side*Math.max(side*dv,Math.min(.78*step,side*want));
     const k=Math.min(1,Math.hypot(dx,dv)/Math.hypot(dx,shift));
     return home.at(x+dx*k,v+shift*k)
   }
 }else if(Math.abs(dv)>3.2*Math.abs(dx)){
   // A slight miss at an open jamb should round the corner. This
   // cannot choose between the flights or cross a closed partition.
   const toward= dv<0?U:V,remaining=Math.abs(toward-v)-body.radius-.08;
   if(remaining>1.15)return to;
   for(const e of ends){
     const stairs=dv<0&&Math.abs(x-e.stairs)<1.78;
     const center=stairs?e.stairs+Math.sign(x-e.stairs)*.852:e.wash;
     if(stairs&&(x===e.stairs||n===P.floors&&x>e.stairs))continue;
     const gap=(stairs?.788:P.throat/2)-body.radius-.028;
     const miss=Math.abs(u-center)-gap;
     if(miss<=0||miss>.248)continue;
     const desired=center+Math.sign(u-center)*gap;
     const step=Math.abs(dv);
     const shift=Math.max(-.67*step,Math.min(.67*step,(desired-x)*Math.min(1,step/Math.max(.001,remaining))));
     const k=Math.hypot(dx,dv)/Math.hypot(shift,dv);
     return home.at(x+shift*k,v+dv*k)
   }
 }
 return to
}

// Rectangles are (centre x, centre v, width, depth). Low items also stop
// the walker but can pass under the third-person boom.
export function wetFixtures(f,e){
 const a=[],{X}=e;
 const add=(name,d,z,w,t,low=false)=>a.push({name,x:X(d),v:z,w,t,low});
 const {washers,chair}=fittings(f,e);
 add('long',.445,-9.375,.68,4.21);
 add('short',2.855,-10.183,.68,2.664);
 for(const d of washers)add('washer',d,-11.39,.65,.684);
 if(chair)add('chair',3.75,-7.345,.397,.406,true);
 for(const z of showers)add('showerWall',5.52,z,1.47,.053);
 add('showerWall',5.52,showers[2]-1.194,1.47,.053);
 add('showerPipe',6.176,-8.98,.14,3.58);
 add('tray',3.727,-11.505,.476,.43,true);
 add('mop',.507,-4.429,.75,.65);
 add('partition',.563,-3.946,.912,.118);
 add('trough',.469,-2.077,.716,3.57,true);
 for(const z of [...stalls,stalls.at(-1)+.936])add('toiletWall',3.225,z,1.316,.044);
 return a
}
export const fixtures=rooms.map((_,i)=>ends.map(e=>wetFixtures(i+1,e)));
export function nearDorm(p){
 return Math.abs(p[0]-home.center[0])<41&&Math.abs(p[1]-home.center[1])<37
}
function footprint(x,v){
 if(v>0)return x>=L&&x<=P.windows&&v<=18.26;
 return x>=L&&x<=R&&v>=B
}
export function insideDorm(p){
 return nearDorm(p)&&footprint(...home.local(p))
}
export function stairAt(x,v){
 if(v>U||v<B)return;
 for(const e of ends)if(Math.abs(x-e.stairs)<=1.71)return e
}
const clamp=t=>Math.max(0,Math.min(1,t));
function slope(x,v,e,feet,downToDoor){
 const lower=x<e.stairs;
 const steps=downToDoor?P.lowerSteps:P.steps;
 const amount=clamp((P.first-v)/(P.first-(downToDoor?P.lowerEnd:P.last)));
 const t=feet?(lower?Math.floor(amount*steps+.00001):Math.ceil(amount*steps-.00001))/steps:amount;
 return lower?-(downToDoor?P.level-P.basement:P.rise/2)*t:P.rise/2*t
}
const onLedge=(v,e,x)=>v>V+.105&&v<-.12&&e.D(x)>P.stall-.023&&e.D(x)<P.wc;
function stairY(x,v,n,e,feet){
 if(n===0)return P.basement;
 if(v<=P.landing)return storey(n)+P.rise/2;
 return storey(n)+slope(x,v,e,feet,x<e.stairs&&n===1)
}
export function dormHeight(p,feet=false){
 if(!nearDorm(p))return;
 const [x,v]=home.local(p);
 if(!footprint(x,v))return;
 const n=floorOf(p),e=stairAt(x,v);
 if(e)return stairY(x,v,n,e,feet);
 return storey(n)+(ends.some(k=>onLedge(v,k,x))?.132:0)
}
// Select the continuous branch of the stacked stairs for *each* short step.
// No teleport volumes. A person can stop, turn or back up on any tread.
export function dormSurface(q,previousHeight){
 if(!nearDorm(q))return;
 const [x,v]=home.local(q);
 if(!footprint(x,v))return;
 const e=stairAt(x,v);
 let n;
 if(e){
   let closest=Infinity;
   for(let i=v<=P.landing?0:1;i<=(v<=P.landing?5:6);i++){
     const d=Math.abs(stairY(x,v,i,e,false)-previousHeight);
     if(d<closest){n=i;closest=d}
   }
 }else n=Math.max(1,Math.min(6,1+Math.round((previousHeight-P.level)/P.rise)));
 return n===1?q:[q[0],q[1],10+n]
}
export function dormCeiling(p){
 if(!insideDorm(p))return;
 const n=floorOf(p),[x,v]=home.local(p),e=stairAt(x,v);
 if(e){
   if(n===0||n===1&&x<e.stairs&&v>P.landing){
     const actual=v<=P.landing?storey(1)+P.rise/2:stairY(x,v,2,e,false);
     return actual-.29-.037*clamp((P.last+.4-v)/.24)
   }
   // Ease down under the 2.186 m head beam before the lens reaches its edge.
   const beam=storey(n)+2.043+Math.max(0,U-v-.19)*1.16;
   return Math.min(storey(6)+P.ceiling,dormHeight(p)+2.77,beam)
 }
 if(v>=U&&v<=V&&ends.some(e=>Math.abs(e.stairs-x)<1.88)){
   const edge=Math.min(v-U,V-v);
   return storey(n)+Math.min(P.ceiling-.19,2.043+Math.max(0,edge-.39)*.79)
 }
 // Roll off to a header over the approach. The safe height at the
 // doorway stays unchanged, including the PVC screen between wet rooms.
 const gap=Math.min(Math.abs(v-U)-.39,Math.abs(v-V)-.39,
   Math.abs(x)<1.6?Math.abs(v)-.35:Infinity);
 const strip=v<U?Math.min(...ends.map(e=>Math.abs(e.D(x)-P.wash))):Infinity;
 return storey(n)+Math.min(P.ceiling-.19,2.034+.79*Math.max(0,gap),2.011+.79*Math.max(0,strip-.252))
}
export function stairWeight(p){
 const [x,v]=home.local(p);
 const dx=Math.min(...ends.map(e=>Math.abs(x-e.stairs)));
 const f=clamp((2.6-dx)/.945)*clamp((V-.15-v)/1.71);
 return f*f*(3-2*f)
}
export function armLength(p){
 const [x,v]=home.local(p),stair=stairWeight(p);
 const side=ends.some(e=>e.D(x)<(v>V?P.wc:P.bath)+.24);
 const wet=side?clamp((Math.max(U-v,v-V)+.87)/1.27):0;
 const length=2.6-.91*wet*wet*(3-2*wet);
 return length+(1.52-length)*stair
}

// Continuous runs of wall. Splitting at the openings keeps the drawn
// headers, camera tests and collision corners on the same coordinates.
export function gaps(a,b,openings){
 const parts=[];let from=a;
 for(const [x,w] of [...openings].sort((u,v)=>u[0]-v[0])){
   if(x-w/2>from)parts.push([from,x-w/2]);
   from=x+w/2
 }
 if(b>from)parts.push([from,b]);
 return parts
}
const north=ends.flatMap(e=>[[e.stairs,3.29],[e.wash,P.throat]]);
const south=ends.map(e=>[e.wash,P.throat]);
const wingGap=(P.wing+P.windows)/2;
function borders(n){
 const out=[],add=(x,v,w,t)=>out.push({x,v,w,t});
 const run=(a,b,v)=>add((a+b)/2,v,b-a,.148);
 const vertical=(x,a,b)=>add(x,(a+b)/2,.154,b-a);
 for(const [a,b] of gaps(L,R,north))run(a,b,U);
 for(const [a,b] of gaps(L,R,[...south,[wingGap,P.windows-P.wing],...(n===1?[[0,3.24]]:[])]))run(a,b,V);
 vertical(P.wing,V,18.29);
 vertical(P.windows,V,18.29);
 for(const e of ends){
   for(const d of [P.stairEnd,P.bath])vertical(e.X(d),B,U);
   for(const [a,b] of gaps(B,U,[[P.curtain,1.37]]))vertical(e.X(P.wash),a,b);
   const x=e.X(P.wc);
   // Tile backs both rows. Fill the narrow void to the wing wall, too.
   const front=e.X(P.wcBack-.077),back=e.left?P.wing:x;
   add((front+back)/2,V/2,Math.abs(back-front),-V);
   run(Math.min(e.outer,e.left?P.wing:x),Math.max(e.outer,e.left?P.wing:x),-.045);
   add(e.stairs,(P.rail+P.landing)/2,.118,P.rail-P.landing);
   if(n===P.floors)add(e.stairs+.823,P.first,1.646,.128);
 }
 if(n===1){
   for(const k of [-1,1]){
     vertical(k*1.62,V,.07);
     add(k*1.102,.879,.17,1.19);
   }
   const {centres,v,w,t}=lobbyGates;
   for(const x of centres)add(x,v,w,t)
 }
 return out
}
const solids=rooms.map((_,i)=>[...borders(i+1),...fixtures[i].flat(),...hallwayItems[i]]);
const squared=t=>Math.max(0,t)**2;
export function dormSpace(p,eye=false,radius){
 const tagged=dormLayer(p[2]);
 if(!nearDorm(p))return tagged?false:undefined;
 const [x,v]=home.local(p),n=floorOf(p);
 const entry=Math.abs(x)<1.62&&v>=0&&v<1.87;
 const r=radius??(eye?.135:body.radius);
 // Round the ends of the open leaves even when the *centre* of the
 // probe is outside the porch. The edge of the query area isn't a solid.
 const edge=Math.max(1.02-Math.abs(x),Math.abs(x)-1.62);
 if(n===1&&squared(edge)+squared(Math.max(-v,v-1.58))<r*r)return false;
 if(!footprint(x,v)&&!entry)return tagged?false:undefined;
 if(!tagged&&p[2])return false;
 if(x<L+.134+r||x>R-.134-r||v<B+.128+r||v>P.stop-r)return false;
 if(v>0&&x<P.windows&&x<P.wing)return false;
 if(entry&&n!==1)return false;
 if(v>V){
   const wing=x>=P.wing&&x<=P.windows,door=n===1&&Math.abs(x)<1.62;
   if(!wing&&!door&&x>P.wing&&x<R-P.wc)return false
 }
 const e=stairAt(x,v);
 if(n===0&&(!e||v>P.landing))return false;
 if(e){
   const dx=x-e.stairs;
   if(n===6&&(v<=P.landing||dx>=0&&v<P.first+r))return false;
   if(n===0&&dx>-.09-r)return false;
   if(v<=P.landing&&n===0&&v<B+.23+r)return false;
   if(v>P.landing&&n===1&&dx<0&&v<B+.23+r)return false
 }else if(v<U&&!ends.some(e=>e.D(x)<=P.bath))return false;
 if(n&&(v<U||v>V)){
   const end=x<0?0:1,d=ends[end].D(x);
   if(d<=P.bath&&panelBlocked(partitions[n-1][end],d,v,r))return false
 }
 for(const item of solids[Math.max(n,1)-1]){
   if(item.low&&eye)continue;
   const a=Math.abs(x-item.x)-item.w*.5;
   if(a>=r)continue;
   const b=Math.abs(v-item.v)-item.t*.5;
   if(b<r&&squared(a)+squared(b)<r*r)return false
 }
 return true
}
export function dormLocation(p){
 if(!insideDorm(p))return;
 const [x,v]=home.local(p),n=floorOf(p),e=stairAt(x,v);
 if(n===0)return '欣3 · 消防门平台';
 const name='欣3 · '+n+'楼';
 if(e){
   if(v<=P.landing)return '欣3 · '+n+'–'+(n+1)+'楼平台';
   return name+(e.left?'左梯':'右梯')
 }
 if(v<U){
   const side=x<0?ends[0]:ends[1];
   return name+(side.D(x)>P.wash?'淋浴室':'洗漱间')
 }
 if(v>V&&x>=P.wing&&x<=P.windows)return name+'连廊';
 if(v>V)return n===1&&Math.abs(x)<1.62?'欣3 · 一楼大厅':name+'厕所';
 return name+'走廊'
}
const link={name:'欣3 · 连廊',message:'前往欣2的连廊暂未开放'};
const sideDoor={name:'欣3 · 院道侧门',message:'此门平时关闭，请从一楼大厅进出'};
const basementDoor={name:'欣3 · 消防通道',message:'此门平时关闭，请从一楼大厅进出'};
const topFloor={name:'欣3 · 六楼',message:'已到顶层'};
export function dormNotice(p,angle){
 if(!Number.isFinite(angle)||!insideDorm(p))return;
 const [x,v]=home.local(p),n=floorOf(p),e=stairAt(x,v);
 const dx=Math.sin(angle+home.az),dz=-Math.cos(angle+home.az);
 if(e){
   if(n===0&&v<=P.landing&&x<e.stairs-.12&&v<P.back+1.47&&dz<-.47)return basementDoor;
   if(n===6&&x>e.stairs&&dz<-.47)return topFloor;
   return
 }
 if(n===0)return;
 if(x>=P.wing&&x<=P.windows&&v>V){
   if(v>P.stop-1.22&&dz>.54)return link;
   if(n===1&&Math.abs(v-P.side)<1.33&&x>P.windows-1.11&&dx>.55)return sideDoor
 }
 if(n===6&&ends.some(e=>x>e.stairs&&x<e.stairs+1.65)&&v<U+1.01&&dz<-.57)return topFloor;
 for(const door of rooms[n-1]){
   const wing=door.wall==='wing',back=door.wall==='back';
   const depth=wing?x-P.wing:back?v-U:V-v,aim=wing?-dx:back?-dz:dz;
   if(depth<0||depth>1.04||aim<.64)continue;
   const along=(wing?v:x)-door.door;
   if(Math.abs(along)<.99&&Math.abs(along+(wing?dz:dx)*depth/aim)<.64)return door.message
 }
}
export function dormPace(p){
 const [x,v]=home.local(p);
 return v<U||v>V&&Math.abs(x)>1.7&&!(x>=P.wing&&x<=P.windows)?.53:.79
}
// Follow the gradient only while the stairs are in front of the eye.
// Looking sideways across the rail or coming onto a landing levels it.
export function stairPitch(p,theta){
 const [x,v]=home.local(p);
 const e=ends.find(e=>Math.abs(e.stairs-x)<1.63);
 if(!e||v>P.first+1.46||v<B)return 0;
 // The landing stores the lower floor's id. Looking into the return
 // flight from it must use the upper floor, not the basement steps.
 const right=x>e.stairs;
 const n=floorOf(p)+(!right&&v<=P.landing?1:0);
 if(right&&n===P.floors)return 0;
 const heading=Math.cos(theta+home.az);
 const end=!right&&n<=1?P.lowerEnd:P.last;
 const ahead=v-.84*heading;
 const blend=clamp((P.first+1.46-v)/.62)*clamp((1.63-Math.abs(e.stairs-x))/.38)*clamp(Math.abs(x-e.stairs)/.42);
 const weight=blend*clamp((P.first+.49-ahead)/.92)*clamp((ahead-end+.64)/1.11);
 const dir=heading*(right?1:-1);
 return weight*dir*(dir>0?.241:.417)*(!right&&n<=1?.74:1)
}
