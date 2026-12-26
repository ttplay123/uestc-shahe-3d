import {teachingAt,teachingCeiling,teachingHeight,teachingSurface,teachingAxis,teachingApproach} from './teaching-plan.js';
import {insideLibrary,librarySurface,libraryHeight,libraryGuide,libraryPace,libraryCeiling,libraryStairs} from './library-plan.js';
import {library,nearLibrary,local} from './library-furniture.js';
import {groundY,grassWeight} from './ground-contact.js';
import {linkAxis,fieldDoor,institute,fourthFace} from './college-plan.js';
import {districtLevel,districtCeiling} from './video-districts.js';
import {videoRoom,parcel,feng,roomFloor,roomCeiling} from './video-rooms.js';
import {academicLevel} from './academic-plan.js';
import {gymHeight,gymCeiling} from './gym-plan.js';
import {food,foodLevel,inFood,foodStairLevel,foodCeiling,escalator} from './food-plan.js';
import {standLayer,standSurface,standHeight,standCeiling,inArcade,standGuide} from './stand-plan.js';
import {printLevel} from './east-plan.js';
import {grade,fieldHeight} from './field-plan.js';
import {gates as sportsGates} from './north-grid.js';
import {southCeiling,southLevel} from './south-layout.js';
import {westCeiling,gateSlide} from './west-layout.js';
import {walkHeight,localStair,stair,stairHeight,wanHeight} from './activity.js';
import {canWalk,lensSpace,contains,perimeterStep} from './routes.js';
import {hallLocal,hall,inHall,rear} from './hall.js';
import {tunnel,tunnelLocal,levelAt} from './passage.js';
import {nearGate,bridgeZ,travelSurface,pavementLayer,underside,pavementSlide,xinStepSlide} from './crossings.js';
import {insideMarket} from './market-plan.js';
import {dormHeight,dormSurface,dormCeiling,insideDorm,dormPace,armLength,dormGuide,stairWeight} from './xin3-plan.js';
import {data,height,xin} from './places.js';
import {entryAt,entryLevel} from './porticos.js';
import {guiLevel,guiCeiling,gui,inGui} from './gui.js';
import {inCovered} from './covered.js';
import {libraryLevel} from './library-layout.js';
import {xinLevel,xinCeiling} from './xin-layout.js';

import {makeMotor,WALK,RUN,smooth,clamp} from './motor.js';
export const walkingSpeed=WALK,runningSpeed=RUN,marketPace=.65;

// A 105px pad has only ~32px of thumb travel. Suppress small lateral errors
// without a discontinuity when the user deliberately rolls into a diagonal.
export function stickAxes(x,y,radius){
 const length=Math.hypot(x,y);
 if(!(radius>0)||length<=radius*.19)return [0,0];
 const speed=Math.min(1,(length/radius-.19)/.81);
 const ax=Math.abs(x),ay=Math.abs(y);
 const slope=Math.min(ax,ay)/Math.max(ax,ay);
 const t=Math.min(1,Math.max(0,(slope-.34)/.41));
 const cross=t*t*(3-2*t);
 if(ax<ay)x*=cross;else y*=cross;
 const scale=speed/Math.hypot(x,y);
 return [x*scale||0,y*scale||0]
}

// Keyboard and touch share the same screen-relative motor.
export function steering(){return makeMotor(advance,roomToRun)}

// Hold ordinary pace through a gate even when the camera points out
// towards open ground while the runner is still between the fences.
const portals=Object.values(sportsGates);
const restricted=p=>p[2]||indoorAxis(p)!==undefined||inArcade(p)||inCovered(p)||nearGate(p)||
 portals.some(({center:[x,y]})=>(p[0]-x)**2+(p[1]-y)**2<3.5**2);

// A clearance check is advisory only. Footsteps still go through the
// ordinary swept collision solver in increments of at most 12 cm.
// The overlapping samples cover both shoulders and 5 m of braking room.
export function roomToRun(p,yaw){
 if(restricted(p))return false;
 const level=structuralLevel(p);
 if((level!==0&&level!==grade)||cameraCeiling(p)-level<4)return false;
 const s=Math.sin(yaw),c=Math.cos(yaw);
 for(const d of [0,1.2,2.4,3.6,4.8]){
   const x=p[0]+d*s,y=p[1]+d*c;
   for(const a of [0,-1.23,1.23]){
     const q=[x+a*c,y-a*s];
     if(!lensSpace(q,.636)||Math.abs(structuralLevel(q)-level)>.035)return false
   }
   if(d===4.8){
     const end=[x,y];
     if(restricted(end)||cameraCeiling(end)-level<4)return false
   }
 }
 return true
}

// The eye follows a smooth incline while shoes touch the top of each tread.
function structuralFoot(p){
 const inside=teachingHeight(p,true)??libraryHeight(p,true)??standHeight(p,true)??dormHeight(p,true)??(fieldHeight(p)||undefined);
 if(inside!==undefined)return inside;
 const exterior=roomFloor(p,true)||districtLevel(p,true)||gymHeight(p,true)||printLevel(p,true)||academicLevel(p,false)||foodLevel(p,true)||foodStairLevel(p,true)||wanHeight(p,true);
 if(exterior)return exterior;
 const [x,v]=localStair(p);
 if(Math.abs(x)<stair.width/2&&v>=0&&v<=stair.foot){
   const step=stair.run/stair.steps;
   for(const start of [stair.top,stair.top+stair.run+stair.landing]){
     if(v>=start&&v<=start+stair.run)return stairHeight(start+step*Math.floor((v-start)/step))
   }
   return stairHeight(v)
 }
 const [u,z]=hallLocal(p);
 if(inHall(p))return .078;
 const porch=entryAt(p);
 if(porch?.site.id==='A15'&&porch.v<5.31&&Math.abs(porch.u)<9.31)return .075;
 if(Math.abs(u)<3.61&&z>=0&&z<4.03)return Math.abs(u)<1.6&&z>1.08&&z<2.42?.108:.07;
 return bridgeZ(p,true)??(xinLevel(p,true)||guiLevel(p,true)||libraryLevel(p)||southLevel(p,true)||entryLevel(porch)||walkHeight(p))
}
export const structuralLevel=p=>teachingHeight(p)??libraryHeight(p)??standHeight(p)??dormHeight(p)??(fieldHeight(p)||roomFloor(p)||districtLevel(p)||gymHeight(p)||printLevel(p)||academicLevel(p)||foodLevel(p)||foodStairLevel(p)||xinLevel(p)||guiLevel(p)||libraryLevel(p,true)||southLevel(p,false)||entryLevel(entryAt(p),true)||walkHeight(p));
// Low surface relief moves shoes and the eye, but is never an upper
// floor, a stair, or a reason to disable jumping / sprinting / sliding.
function surfaceHeight(p,h,eye){
 // The bottom of a ramp can meet an already raised slab. Never sink
 // into the slab or apply surface relief to the tunnel or other floors.
 if(h<0||h>=.16||p[2]||insideLibrary(p)||teachingAt(p))return h;
 return Math.max(h,groundY(p[0],p[1],eye))
}
export const groundLevel=p=>surfaceHeight(p,structuralLevel(p),true);
export const footLevel=p=>surfaceHeight(p,structuralFoot(p),false);
// A broad low-level slab can extend underneath a clipped planting bed.
// Use the surface supporting the feet, never the lawn under a stair or bridge.
export function touchesTerrain(p){
 if(p[2]||insideLibrary(p)||teachingAt(p))return false;
 const base=structuralLevel(p);
 if(base===0)return true;
 if(base<0||base>=.16)return false;
 return groundY(p[0],p[1])>=structuralFoot(p)-.001
}
const nextSurface=(p,h)=>teachingSurface(p,h)??librarySurface(p,h)??standSurface(p,h)??dormSurface(p,h)??travelSurface(p,h);

// In an aisle the opposite wall can be just a few centimetres away.
// A ring of probes there measures both walls. Instead resolve contact
// on the building's own axes, retaining the full parallel displacement
// and only the legal part of the component into the wall.
export function indoorAxis(p){
 const local=teachingAxis(p);
 if(local!==undefined)return local;
 if(insideLibrary(p))return library.az;
 if(insideDorm(p))return xin.home.az;
 if(p[0]<-297&&p[0]>-351&&insideMarket(...xin.store.local(p)))return xin.store.az;
 const hall=videoRoom(p);
 if(hall)return hall==='parcel'?parcel.az:feng.az;
 if(inFood(p))return food.az;
 if(inHall(p))return rear.az;
 if(inGui(p))return gui.axis
}
// A glancing hit on a C gate jamb should slide along the opening.
 // Only resolve contact, never change the player's heading or pull a
 // parallel passer-by into a lane. Every correction is a swept substep.
function turnstileSlide(p,q,legal){
 const f=sportsGates.C;
 if(Math.abs(p[0]-f.center[0])>2.42||Math.abs(p[1]-f.center[1])>2.42)return;
 const [x,z]=f.local(p);
 if(z<-.79||z>f.arm+.45||Math.abs(x)>f.half)return;
 const [u,v]=f.local(q),dz=v-z,dx=u-x;
 if(Math.abs(dz)<Math.abs(dx)*1.52)return;
 const lane=x<f.posts[0]?0:x<f.posts[1]?1:2;
 const shift=f.lanes[lane]-x;
 if(Math.abs(shift)>.36)return;
 const step=Math.hypot(dx,dz),dir=Math.sign(shift);
 const along=f.at(x,v);
 if(legal(along))return along;
 const rounded=f.at(x+dir*Math.min(Math.abs(shift),.6*step),z+Math.sign(dz)*.8*step);
 if(legal(rounded))return rounded;
 return f.at(x+dir*Math.min(Math.abs(shift),step),z)
}
function slideIndoor(p,q,axis,next,legal){
 const dx=q[0]-p[0],dy=q[1]-p[1],c=Math.cos(axis),s=Math.sin(axis);
 const a=dx*c+dy*s,b=dx*s-dy*c;
 const along=[a*c,a*s],across=[b*s,-b*c];
 const parts=Math.abs(a)>Math.abs(b)?[along,across]:[across,along];
 let start=p;
 for(const [x,y] of parts){
   if(x*x+y*y<1e-16)continue;
   const test=t=>next([start[0]+x*t,start[1]+y*t]);
   const end=test(1);
   if(legal(end)){start=end;continue}
   let lo=0,hi=1,hit=start;
   for(let j=0;j<7;j++){
     const mid=(lo+hi)/2,r=test(mid);
     if(legal(r)){lo=mid;hit=r}else hi=mid
   }
   start=hit
 }
 return start
}

// Bound substeps even on slow devices, so a sprint cannot skip over a rail or a thin wall.
export function advance(start,theta,forward,side,dt,running,pace=running?RUN:WALK){
 // Give the thumb room to turn between the 1.1–1.5 m shelf aisles.
 const inShop=start[0]<-297&&start[0]>-351&&insideMarket(...xin.store.local(start));
 const grass=start[2]?0:grassWeight(start[0],start[1]);
 const terrain=grass&&touchesTerrain(start)?1-grass*(.065+.039*smooth(WALK,RUN,pace)):1;
 const lecture=teachingAt(start);
 const stride=dt*(lecture?(lecture.f.shaft?.73:lecture.f.step?.n?.87:1):inShop?marketPace:insideLibrary(start)?libraryPace(start):insideDorm(start)?dormPace(start):terrain)*(running?runningSpeed:walkingSpeed)/Math.max(1,Math.hypot(forward,side));
 const n=Math.ceil(Math.hypot(forward,side)*stride/.12);
 if(!n)return start;
 const x=(Math.sin(theta)*forward+Math.cos(theta)*side)*stride/n;
 const y=(Math.cos(theta)*forward-Math.sin(theta)*side)*stride/n;
 let p=start;
 for(let i=0;i<n;i++){
   const height=structuralLevel(p);
   const next=q=>nextSurface(q,height);
   const legal=q=>canWalk(q)&&Math.abs(height-structuralLevel(q))<.24;
   const q=next(standGuide(p,libraryGuide(p,dormGuide(p,[p[0]+x,p[1]+y]))));
   if(legal(q))p=q;
   else {
     const axis=indoorAxis(p);
     if(axis!==undefined){
       const step=slideIndoor(p,q,axis,next,legal);
       if(step===p)break;
       p=step;continue
     }
     const across=height===0&&(pavementSlide(p,q)??xinStepSlide(p,q)??gateSlide(p,q,legal)??turnstileSlide(p,q,legal));
     if(across){
       const alongTread=next(across);
       if(legal(alongTread)){p=alongTread;continue}
     }
     const tangent=height===0&&perimeterStep(p,q);
     if(tangent===p)break;
     if(tangent&&legal(tangent)){p=tangent;continue}
     // Infer the free half-plane at contact. Project along it, even for rotated walls.
     let nx=0,ny=0;
     for(let k=0;k<16;k++){
       const a=k*Math.PI/8,dx=Math.cos(a),dy=Math.sin(a);
       if(!legal(next([q[0]+.24*dx,q[1]+.24*dy]))){nx-=dx;ny-=dy}
     }
     const norm=Math.hypot(nx,ny);
     if(norm<.01)break;
     nx/=norm;ny/=norm;
     const slide=x*ny-y*nx;
     if(Math.abs(slide)<.24*Math.hypot(x,y))break;
     const step=next([p[0]+slide*ny,p[1]-slide*nx]);
     if(legal(step))p=step;
     else {
       const gap=Math.abs(slide)*.20;
       const away=next([step[0]+gap*nx,step[1]+gap*ny]);
       if(!legal(away))break;
       p=away
     }
   }
 }
 return p
}
const roofs=data.buildings.filter(b=>b.kind==='roof'&&!['A55','A48','A65','A53','A56','A16','A43','A31','A32','A34','A36','A37','A40','A42','A45','A46'].includes(b.id)).map(b=>({
 bounds:b.rings.map(r=>r[0]),limit:height(b)-.68
}));
// Start lowering the chase arm before the eye goes under an awning.
const canopies=[[sportsGates.A,0,0,2.5,1.81,3.056],[sportsGates.B,0,-1.65,1.95,2.51,3.39],
 [sportsGates.C,-3.83,.39,5.82,1.52,2.815]];
export function cameraCeiling(p){
 if(p[0]<-74&&p[1]>17&&!p[2]){
   for(const [f,x,z,w,d,h] of canopies){
     if(Math.abs(p[0]-f.center[0])>14||Math.abs(p[1]-f.center[1])>14)continue;
     const [u,v]=f.local(p);
     const edge=Math.max(Math.abs(u-x)-w,Math.abs(v-z)-d);
     if(edge<2.5)return h+(f===sportsGates.B?v*.169:0)+2*smooth(0,2.5,edge)
   }
 }
 if(p[0]> -81&&p[0]<15&&p[1]> -48&&p[1]<58){
   const [s,t]=linkAxis.local(p);if(Math.abs(s)<4.899&&Math.abs(t)<2.451)return 3.241;
   const [u,v]=institute.local(p);if(Math.abs(u)<7.77&&v>0&&v<6.681)return 3.768;
   const [a,b]=fieldDoor.local(p);if(Math.abs(a)<6.85&&b>0&&b<4.609)return 4.079;
   const [x,z]=fourthFace.local(p);if(Math.abs(x)<19.23&&z>0&&z<3.135)return 3.254
 }
 const cap3=teachingCeiling(p)??libraryCeiling(p)??roomCeiling(p)??districtCeiling(p)??gymCeiling(p)??foodCeiling(p)??standCeiling(p)??dormCeiling(p);
 if(cap3!==undefined)return cap3;
 const [ex,ez]=escalator.local(p);
 if(Math.abs(ex)<1.76&&ez>0&&ez<13.76)return foodStairLevel(p)+2.29;
 if(p[2]===pavementLayer)return underside(p);
 if(inCovered(p))return 2.91;
 const [sx,sv]=localStair(p);
 if(Math.abs(sx)<stair.width/2&&sv>=0&&sv<stair.glass+.45)return sv>stair.foot+.74?2.69:stair.rise+2.65;
 const [x,v]=hallLocal(p);
 const header=Math.min(
   Math.max(Math.abs(x)-3.91,-.74-v,v-3.15),
   Math.max(Math.abs(x-hall.frontX)-2.75,hall.length-.68+v,-v-hall.exit-1),
   Math.max(Math.abs(x-hall.sideX)-2.5,Math.abs(v+hall.length)-1.5)
 );
 const ceiling=2.39+.68*Math.max(0,header);
 if(x>hall.left&&x<hall.right&&v<0&&-v<hall.length)return Math.min(2.81,ceiling);
 const porch=entryAt(p);
 let cap=porch&&porch.v<=porch.site.d+.2&&Math.abs(porch.u)<porch.site.w/2+.2?porch.site.h-.6:Infinity;
 for(const roof of roofs)if(roof.limit<cap&&roof.bounds.some(r=>contains(p,r)))cap=roof.limit;
 const [u,w]=tunnelLocal(p);
 if(!p[2]&&Math.abs(w)<tunnel.halfWidth&&u>-8&&u<tunnel.len+8){
   // Ease the camera through the two different headwalls. A hard
   // change on the last sample of a five-metre arm made the chase
   // view suddenly kick upward at the west flight.
   if(u>=tunnel.left&&u<=tunnel.len-tunnel.right)return -1.86;
   const east=u<tunnel.left, lip=east?tunnel.left-u:u-tunnel.len+tunnel.right;
   const edge=east?u:tunnel.len-u;
   // The near face of the main fascia is 0.195 m ahead of the stair.
   // Duck the lens before reaching it, and stay below the pendant lights,
   // even with a five-metre arm or a downward look into the first flight.
   const high=east?2.185:2.15;
   const approach=1.23*smooth(0,5.23,-edge-.59)+Math.max(0,-edge-5.76)**2;
   return Math.min(cap,levelAt(u)+2.89+(high-2.89)*smooth(0,5.3,lip)+approach)
 }
 return Math.min(cap,ceiling,southCeiling(p),guiCeiling(p),xinCeiling(p),westCeiling(p))
}
export const reach=4.32;
// Start adjusting on the approach to a narrow door. The body and the
// trailing eye will cross the actual threshold at different times.
function approachWeight([x,v],half){
 return 1-smooth(0,3.48,Math.hypot(Math.max(0,Math.abs(x)-half),v))
}
export function libraryApproach(p){
 if(!nearLibrary(p))return 0;
 if(insideLibrary(p))return 1;
 const [x,d]=local(p);
 return approachWeight([Math.abs(x)-5.22,d+.44],1.8)
}
export function dormApproach(p){
 if(insideDorm(p))return 1;
 if(Math.abs(p[0]-xin.home.center[0])>7||Math.abs(p[1]-xin.home.center[1])>7)return 0;
 return approachWeight(xin.home.local(p),1.6)
}
function marketApproach(p){
 if(p[0]>=-297||p[0]<=-351)return 0;
 const q=xin.store.local(p);
 return insideMarket(...q)?1:approachWeight(q,1.3)
}
// A lens path has a narrow solid core and a soft surrounding margin.
// Test only the fraction of the margin that could still shorten the arm.
// Distant samples never need extra checks once a closer one has won.
function shoulderLimit(q,d,limit,desired,margin){
 if(d>=limit)return limit;
 const scale=(desired-d)/margin;
 let lo=0,hi=limit-d;
 if(lensSpace(q,hi/scale))return limit;
 for(let i=0;i<7;i++){
   const m=(lo+hi)/2;
   if(lensSpace(q,m/scale))lo=m;else hi=m
 }
 return d+lo
}
export function followCamera(position,theta,pitch,extension=reach,stance,previous,dt=0){
 const s=Math.sin(theta),c=Math.cos(theta),level=stance?.bike?.eyeBase??groundLevel(position);
 let desired=stance?.bike?extension:reach;
 const liftBody=(stance?.lift||0)-(stance?.drop||0);
 const eye=level+1.29+liftBody*.74;
 const classRoom=teachingApproach(position),inShaft=classRoom&&teachingAt(position)?.f.shaft;
 const lib=libraryApproach(position),dorm=insideDorm(position),stairs=dorm?stairWeight(position):lib?libraryStairs(position):inShaft?1:0;
 const entry=classRoom||lib||dormApproach(position),shop=inFood(position)||videoRoom(position)?1:marketApproach(position);
 const terrace=position[2]===standLayer||inArcade(position);
 const inside=Math.max(entry,shop,terrace?.68:0);
 if(terrace)desired=3.06;
 if(entry)desired=Math.min(desired,reach+((classRoom?2.83-.56*stairs:lib?2.72-.52*stairs:armLength(position))-reach)*entry);
 if(shop)desired=Math.min(desired,reach+(2.48-reach)*shop);
 const overhead=entry?cameraCeiling(position):Infinity;
 // In the low dead-end below the stairs the safe aim is just above
 // standing height. Do not extrapolate a few centimetres of beam
 // clearance at the pivot into a steep dive at the other end.
 const safe=level+1.729+.1*smooth(.14,.42,level);
 const sight=entry?Math.min(safe+liftBody,overhead-.011):eye;
 const samples=[];
 let pt=position,dist=0,maxSlope=Infinity,prior=level,usable=desired;
 const test=(d,h)=>nextSurface([position[0]-s*d,position[1]-c*d],h);
 const free=q=>canWalk(q,true)&&Math.abs(groundLevel(q)-prior)<.5;
 const interval=inside?.09:.137,margin=.70-.30*entry-.325*shop;
 for(let i=1;dist<desired;i++){
   let d=Math.min(desired,interval*i),q=test(d,prior);
   const blocked=!free(q);
   if(blocked){
     let lo=dist,hi=d;
     for(let j=0;j<7;j++){
       const mid=(lo+hi)*.5;
       if(free(test(mid,prior)))lo=mid;else hi=mid
     }
     if(lo<=dist+.0005)break;
     d=lo;q=test(d,prior)
   }
   const cap=cameraCeiling(q);
   if((dorm||lib||classRoom)&&stairs<.01&&dist>.16&&cap<sight-.08)break;
   // A wall just behind the walker should not prevent looking away
   // from it when there is a clear path in front of the camera.
   const width=inside+(1-inside)*(.31+.69*smooth(.12,1.43,d));
   usable=shoulderLimit(q,d,usable,desired,margin*width);
   pt=q;dist=d;prior=groundLevel(pt);
   maxSlope=Math.min(maxSlope,(cap-sight)/d);
   samples.push({dist,pt,h:prior,slope:maxSlope});
   if(blocked||dist>=usable)break
 }
 const allowed=Math.min(extension,usable,dist);
 let length=allowed;
 if(dt>0&&previous&&previous.dist<allowed){
   const diff=allowed-previous.dist;
   if(diff>.002)length=previous.dist+Math.min(diff*(1-Math.exp(-dt*8.5)),dt*3.65)
 }
 if(length<dist){
   // Reuse the swept samples, including the storey on each stair tread.
   let i=samples.length-1;
   while(i>=0&&samples[i].dist>length)i--;
   const last=samples[i],h=last?.h??level;
   const q=test(length,h);
   if(canWalk(q,true)&&Math.abs(groundLevel(q)-h)<.5){
     dist=length;pt=q;prior=groundLevel(pt);
     maxSlope=dist>0?Math.min(last?.slope??Infinity,(cameraCeiling(pt)-sight)/dist):Infinity
   }else{
     pt=last?.pt??position;dist=last?.dist??0;prior=h;maxSlope=last?.slope??Infinity
   }
 }
 const cap=dist>0?sight+maxSlope*dist:cameraCeiling(position);
 const limit=Math.min(cap,cameraCeiling(pt),overhead+Math.max(0,overhead-level-1.98));
 // A shortening arm should not pivot to a bird's-eye view. Hold a
 // shoulder-height horizon when confined, with no distance-driven zoom.
 const tight=1-smooth(1.15,3.8,dist);
 const slope=clamp((prior-level)*.35,-.24,.29);
 const compact=level+1.99+liftBody*.83+slope+clamp(-pitch*.42,-.16,.37)-.157*(1-smooth(.13,.52,dist));
 const rise=Math.tan(clamp(.285-pitch*.82,-.26,.9))*dist;
 const ideal=eye+rise+Math.max(-.275,(prior-level)*.72);
 const weight=Math.max(inside,tight);
 const height=ideal+(compact-ideal)*weight;
 const y=Math.min(limit,Math.max(prior+1.05,height));
 const normal=Math.atan2(eye-y,Math.max(.7,dist))-.04;
 const close=clamp(-.217+pitch*.84,-1.13,.72);
 const aim=normal+(close-normal)*Math.max(tight,stairs,inside);
 return {pt,y,dist,pitch:aim,wide:tight,limit,stairs,extending:length+.002<allowed}
}
