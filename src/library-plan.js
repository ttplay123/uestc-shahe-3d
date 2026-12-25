import {body} from './posture.js';
import {spatialIndex} from './solids.js';
import {roomPanels,panelBlocked,focusPanel,togglePanel,tickPanels,closePanels} from './xin3-panels.js';
import {L,rearGate,nearLibrary,libLayer,at,local,library,libFloor,base,interior,sides,wet,acUnits,
  machines,room,binsX,cornerRoom,queue,cartX,serviceSeats,shoulder,loungeFront,stairsInGarden,courtAt,islands,trees,benches,parasols} from './library-furniture.js';
import {walls,gateReaders,returnShelf,isBalustrade} from './library-walls.js';

const clip=t=>Math.min(1,Math.max(0,t));
const apron=(u,d)=>u>2.88&&u<7.52&&d>=-1.241&&d<0;
const flier=(u,d)=>u<L.core&&d>=L.start&&d<L.stairEnd;
function volume(x,d,n){
 const u=Math.abs(x);
 if(n===1){
   if(d>=rearGate.near)return d<=L.backRail&&u<=L.sideGate;
   if(d>=room.wall)return u<=L.side;
   return u<=room.end&&d>=loungeFront(u)
 }
 if(d>L.back||u>L.side)return false;
 if(d<L.walk)return n===2&&d>=shoulder(u);
 if(u<L.core)return d<L.stairEnd;
 if(d<=L.rail)return n<=2||u<L.glass;
 if(u<L.inner)return false;
 if(n>2&&u>L.glass&&d<L.end)return false;
 return true
}
export function insideLibrary(p){
 if(!nearLibrary(p))return false;
 return volume(...local(p),libFloor(p))
}

const stalls=[0,1,2].map(i=>wet.row+.021+i*wet.pitch);
export const wcPanels=[null,...[1,2].map(n=>sides.map(s=>
 roomPanels(20+n,{left:s<0,D:u=>-u},stalls,[],-wet.front).map(p=>({...p,hinged:true}))))];
export function libraryAction(p,yaw){
 if(!insideLibrary(p)||!Number.isFinite(yaw))return;
 const [x,d]=local(p),u=Math.abs(x),n=libFloor(p);
 if(n>2||u<wet.x||u>wet.front+1.59||d<wet.row||d>wet.row+wet.pitch*3)return;
 return focusPanel(wcPanels[n][+(x>0)],-u,d,-Math.sign(x)*Math.sin(yaw+library.az),Math.cos(yaw+library.az))
}
export function useLibraryAction(p,yaw){
 const item=libraryAction(p,yaw);
 if(!item)return false;
 const [x,d]=local(p);
 return togglePanel(item,-Math.abs(x),d)
}
export function animateLibrary(dt,p){
 const [x,d]=local(p);
 return tickPanels(dt,20+libFloor(p),Math.abs(x),d)
}
export function resetLibrary(){closePanels(wcPanels.slice(1).flat(2))}

const colliders=[];
function footprint(n){
 const high=spatialIndex(3),low=spatialIndex(3);
 const box=(x,d,w,t,full=false,az=0)=>(full?high:low).box([x,d],az,w,t);
 for(const {kind,x,d,X,D,t} of walls[n]){
   if(kind==='plinth'||kind==='newel')continue;
   const solid=kind!=='lowDesk'&&kind!=='screen'&&!isBalustrade(kind);
   box((x+X)/2,(d+D)/2,Math.hypot(X-x,D-d),t,solid,Math.atan2(D-d,X-x))
 }
 for(const s of sides){
   box(s*L.split,(L.start+L.landing)/2,.21,L.landing-L.start+.15,true);
   for(const d of acUnits)box(s*20.69,d,.598,1.026);
   box(s*25.53,42.795,1.147,.689,true);
   box(s*24.43,42.742,.473,.542);
   box(s*29.94,42.562,.66,.28);
   if(n<3){
     box(s*27.028,41.387,.837,1.851);
     box(s*30.026,40.833,.349,.442);
     for(const v of wet.ends)box((wet.back-.207)*s,v-.462,.425,.449)
   }
 }
 if(n>1){
   box(...returnShelf,true);
   box(4.979,11.753,.486,.328)
 }
 if(n===2)for(const s of sides)box(21.292*s,14.561,.389,.731,true);
 if(n===2){
   low.disc([-19.3,44.41],.31);
   const {inner,outer,front,back}=cornerRoom;
   box(-(inner+outer)/2,(front+back)/2,outer-inner,back-front,true)
 }
 if(n<=2){
   const {chairs,tables,pillars,shelves}=interior[n];
   for(const t of tables){
     if(t.kind==='tea'||t.kind==='round')low.disc([t.x,t.d],t.w/2,t);
     else low.box([t.x,t.d],0,t.w,t.b,t)
   }
   for(const c of chairs)low.box([c.x,c.d],0,.439,.435,c);
   for(const p of pillars)box(...p,true);
   for(const {x,d,w,b,kind} of shelves)box(x,d,w,b,kind!=='low');
 }
 if(n===1){
   // Reach the staff chairs through the side gaps beside the directory.
   for(const c of serviceSeats)low.box([c.x,c.d],0,.45,.452,c);
   low.disc([1.481,2.036],.443);
   box(-6.094,10.681,.4,1.413);
   box(-5.615,9.718,.418,.248);
   for(const s of sides){
     for(const a of gateReaders){
       box(s*a,L.portal,.217,1.44);
       box(s*a,2.747,.077,.521,true)
     }
     low.disc([s*3.395,.497],.321);
     low.disc([s*7.148,.391],.248);
     if(s>0)box(queue[0],(queue[1]+queue[2])/2,.25,queue[2]-queue[1]+.178);
     box(binsX(s),4.437,.916,.411);
     box(s*5.61,10.65,.494,1.615,true);
     if(s>0)low.disc([5.977,10.095],.113);
     low.disc([3.653*s,2.247],.171);
     low.disc([2.732*s,3.248],.289);
     box(s*3.543,6.435,.445,.775);
     box(s*cartX,7.825,.828,.511)
   }
   box(0,7.649,3.326,.585,true);
   for(const obj of machines)box(...obj,true);
   for(const ring of islands)low.polygon(ring);
   for(const [x,d] of trees)high.disc([x,d],.164);
   for(const b of benches)low.box(b,0,.621,2.4,b);
   for(const t of parasols){low.disc(t,1.49,t);high.disc(t,.085)}
 }
 return {high,low}
}
export function librarySpace(p,eye=false,r=eye?.135:body.radius,ignore){
 const tagged=libLayer(p[2]);
 if(!nearLibrary(p))return tagged?false:undefined;
 const [x,d]=local(p),u=Math.abs(x),n=libFloor(p);
 if(!volume(x,d,n)&&!(n===1&&apron(u,d))){
   // Use the very same wall index when approaching the closed gate from
   // the outside. Returning true here would override the street obstacles.
   if(n===1&&u<L.sideGate+1+r&&d>rearGate.near-.5-r&&d<rearGate.far+.5+r){
     if((colliders[1]??=footprint(1)).high.blocked([x,d],r))return false
   }
   return tagged?false:undefined
 }
 // The garden is one enclosed outdoor room, never a campus shortcut.
 if(p[2]&&!tagged||n===1&&u>L.side&&d<L.back)return false;
 if(n===1&&d<.165&&u<L.corner&&Math.abs(u-L.entry)>2.223-r)return false;
 if(n<3&&d>L.bath&&d<L.end&&u>L.glass&&u<wet.x)return false;
 if(x>L.core&&x<9.17&&d>L.rail&&d<17.42)return false;
 if(flier(u,d)){
   if(d>=L.landing&&n===4)return false;
   if(d<L.landing&&(u<L.split?n===4:n===1))return false
 }
 if(n===1&&d>=L.start-r&&d<L.start+.15&&u>L.split&&u<L.core)return false;
 if(n<3&&d>L.bath&&d<wet.screen&&u>wet.x){
   if(u>wet.back||panelBlocked(wcPanels[n][+(x>0)],-u,d,r))return false
 }
 const {high,low}=colliders[n]??=footprint(n);
 const q=[x,d];
 if(high.blocked(q,r))return false;
 // Over a low kerb the lens may look across the court. It must not
 // clip through a parapet or switch to a different floor at an opening.
 return eye||!low.blocked(q,r,ignore)
}

function stairHeight(u,d,n,feet){
 if(d>=L.landing)return base(n)+L.rise/2;
 const up=u<L.split,k=clip((d-L.start)/(L.landing-L.start));
 const y=feet?(up?Math.ceil(k*L.steps):Math.floor(k*L.steps))/L.steps:k;
 return base(n)+(up?1:-1)*y*L.rise/2
}
export function libraryHeight(p,feet=false){
 if(!nearLibrary(p))return;
 const [x,d]=local(p),u=Math.abs(x),n=libFloor(p);
 if(!volume(x,d,n))return;
 if(flier(u,d))return stairHeight(u,d,n,feet);
 if(n===1&&(courtAt(x,d)||d>L.back)){
   if(stairsInGarden(u,d)){
     const k=(u-L.low)/(L.inner-L.low);
     return L.garden+(L.floor-L.garden)*(feet?Math.ceil(k*L.flights)/L.flights:k)
   }
   return L.garden
 }
 if(n<=2&&d>=wet.row&&d<=wet.row+3*wet.pitch&&u>wet.x&&u<=wet.step)
   return base(n)+wet.rise*(feet?1:clip((wet.step-u)/.227));
 return base(n)
}
export function librarySurface(q,prev){
 if(!nearLibrary(q))return;
 const [x,d]=local(q),u=Math.abs(x);
 let n=1+Math.max(0,Math.min(3,Math.round((prev-L.floor)/L.rise)));
 if(flier(u,d)){
   let diff=Infinity;
   // Both halves meet at the same world height on the landing. Tag
   // the landing by the floor below, regardless of the direction of travel.
   for(let i=d<L.landing&&u>L.split?2:1;i<=(d<L.landing&&u>L.split?4:3);i++){
     const e=Math.abs(stairHeight(u,d,i,false)-prev);
     if(e<diff){diff=e;n=i}
   }
 }
 if(n===1)return;
 return [q[0],q[1],20+n]
}
export function libraryCeiling(p){
 if(!insideLibrary(p))return;
 const [x,d]=local(p),u=Math.abs(x),n=libFloor(p);
 if(n===1&&(courtAt(x,d)||d>L.back))return Infinity;
 if(flier(u,d))return Math.min(L.roof-.284,libraryHeight(p)+3.36);
 if(n===1&&d<1.38&&Math.abs(u-L.entry)<2.48)return L.floor+Math.min(3.38,2.067+Math.max(0,d-.065)*1.03);
 const leftRight=(u>5.01&&u<6&&d>=L.walk&&d<=L.rail)||(Math.abs(d-L.bookDoor)<1.51&&Math.abs(u-L.glass)<.66);
 const underGlass=leftRight||n===2&&Math.abs(d-L.walk)<.62&&u<1.55||n===2&&Math.abs(u-7.38)<.6&&Math.abs(d-room.aisle)<room.sideDoor*.5+.286;
 return base(n)+(underGlass?2.5:d>37&&u>L.glass?2.54:L.lid-.178)
}

export function libraryGuide(p,to){
 if(p[2]||!nearLibrary(p))return to;
 const [x,d]=local(p),u=Math.abs(x),a=u-L.entry;
 if(Math.abs(a)>1.527||d< -1.373||d>4.727)return to;
 const [xx,dd]=local(to),dz=dd-d;
 if(Math.abs(dz)<Math.abs(xx-x)*1.75||dz*(L.portal+.18-d)<0&&Math.abs(L.portal+.18-d)>.97)return to;
 const mid=L.entry+(a>1e-4?1:-1)*L.channel*.5;
 const gap=Math.abs(xx)-mid;
 if(Math.abs(gap)<.168)return to;
 const shift=Math.min(Math.abs(gap)-.16,Math.abs(dz)*.56);
 return at(xx-Math.sign(x*gap)*shift,dd)
}
export function libraryPace(p){
 const [x,d]=local(p);
 return Math.abs(x)<L.core&&d>L.start-.2?.71:d>37&&Math.abs(x)>L.glass?.72:.89
}
export function libraryStairs(p){
 if(!insideLibrary(p))return 0;
 const [x,d]=local(p),u=Math.abs(x);
 if(stairsInGarden(u,d))return 1;
 return clip((L.core-u)/.35)*clip((d-L.start+1.04)/1.09)*clip((L.landing+1.05-d)/1.13)
}
export function libraryPitch(p,yaw){
 const [x,d]=local(p),n=libFloor(p),u=Math.abs(x);
 if(Math.abs(u-L.inner)<3.36&&d>L.first&&d<L.last&&n===1){
   return Math.sign(x)*Math.sin(yaw+library.az)*.21*clip((u-L.low+.68)/.81)*clip((L.inner+.69-u)/.82)
 }
 if(u>=L.core||d<L.start-1.9||d>L.landing+1.65)return 0;
 if(u<L.split?n===4:n===1&&d<L.landing)return 0;
 const c=Math.cos(yaw+library.az),ahead=d+.83*c,dir=c*(u<L.split?1:-1);
 return dir*(dir>0?.226:.355)*clip((L.landing+.73-ahead)/1.14)*clip((ahead-L.start+.47)/1.14)*clip(Math.abs(u-L.split)/.82)
}

export function libraryLocation(p){
 if(!insideLibrary(p))return;
 const [x,d]=local(p),u=Math.abs(x),n=libFloor(p),wing=x<0?'左翼':'右翼';
 const title='图书馆 · '+n+'楼';
 if(n===1&&(courtAt(x,d)||d>L.back))return d>L.back?'图书馆 · 后院小径':'图书馆 · 内花园';
 if(flier(u,d))return d>=L.landing?'图书馆 · '+n+'–'+(n+1)+'楼平台':title+(u<L.split?' 主梯':' 侧梯');
 if(d>=L.walk){
   if(u>wet.x&&d>L.bath&&d<L.end)return title+' 男卫';
   if(d>L.bath&&u>=L.inner)return title+' '+wing+'廊端';
   if(u>L.glass)return title+(n===1?' 密集书库':' 开架书库');
   if(u>L.core)return title+' 临院走廊';
   return title+' 楼梯厅'
 }
 if(n===1&&u>7.38&&d<room.wall)return title+' '+wing+'休息区';
 if(u>7.38)return title+' '+wing+'阅览区';
 return title+(n===2?' 中厅':d<3.51?' 门厅':' 流通服务台')
}
export function libraryNotice(p,yaw){
 if(!Number.isFinite(yaw)||!insideLibrary(p))return;
 const [x,d]=local(p),u=Math.abs(x),n=libFloor(p),dir=yaw+library.az;
 const dx=Math.sin(dir)*Math.sign(x),dd=Math.cos(dir);
 const note=(name,message)=>({name:'图书馆 · '+name,message});
 if(x>5.9&&x<8.94&&d>L.walk&&d<13.773&&dd>.618)return note('电梯间','电梯暂未开放，请走中央楼梯');
 if(n>2){
   if(n===4&&u<L.split&&d>L.start-1.37&&dd>.45)return note('四楼','已到顶层，两侧楼梯可下楼');
   if(u<5.39&&d<12.77&&dd<-.61||u>6.04&&u<L.glass&&d<12.61&&dd<-.63||
      u>19.66&&u<21&&Math.abs(d-L.bookDoor)<1.57&&dx>.67)
     return note(n+'楼','本层仅开放走廊，阅览区暂未开放')
 }
 if(n===1){
   if(x>27.28&&x<room.glass&&d<5.347&&dd<-.5)return note('讨论室','暂未开放');
   if(d>47.81&&dd>.56||u>31.36&&dx>.52&&d>45.1)
     return note('后院','这里不通往停车场，请从正门出馆');
   if(u<3.09&&d<2.166&&dd<-.56)return note('门厅','正面玻璃门常闭，请从两侧闸机通行')
 }
 if(n===2&&u>30.33&&Math.abs(d-7.05)<1.32&&dx>.52)return note(x>0?'闭架阅览服务处':'二楼侧门','暂未开放');
 if(d>L.end&&d<43.73&&Math.abs(u-23.17)<.88&&dd<-.55)return note('女卫生间','暂未开放')
}
