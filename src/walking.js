import {westCeiling,gateSlide} from './west-layout.js';
import {walkHeight,localStair,stair,stairHeight,wanHeight} from './activity.js';
import {canWalk,contains,perimeterStep} from './routes.js';
import {hallLocal,hall,inHall} from './hall.js';
import {tunnel,tunnelLocal,levelAt} from './passage.js';
import {bridgeZ,travelSurface,pavementLayer,underside,pavementSlide,xinStepSlide} from './crossings.js';
import {insideMarket} from './market-plan.js';
import {dormHeight,dormSurface,dormCeiling,insideDorm,dormPace,armLength} from './xin3-plan.js';
import {data,height,xin} from './places.js';
import {entryAt,entryLevel} from './porticos.js';
import {guiLevel,guiCeiling} from './gui.js';
import {inCovered} from './covered.js';
import {libraryLevel} from './library-layout.js';
import {xinLevel,xinCeiling} from './xin-layout.js';

export const walkingSpeed=3.65,runningSpeed=7.6;

// A 105px pad has only ~32px of thumb travel. Suppress small lateral errors
// without a discontinuity when the user deliberately rolls into a diagonal.
export function stickAxes(x,y,radius){
 const length=Math.hypot(x,y);
 if(length<=radius*.17)return [0,0];
 const speed=Math.min(1,(length/radius-.17)/.83);
 const ax=Math.abs(x),ay=Math.abs(y);
 const slope=Math.min(ax,ay)/Math.max(ax,ay);
 const t=Math.min(1,Math.max(0,(slope-.25)/.38));
 const cross=t*t*(3-2*t);
 if(ax<ay)x*=cross;else y*=cross;
 const scale=speed/Math.hypot(x,y);
 return [x*scale||0,y*scale||0]
}

// A held direction uses the bearing at the start of that gesture, not the rotating lens.
export function steering(){
 let base=null,goal=null;
 function reset(){base=goal=null}
 function turn(delta){
   if(base!==null)base+=delta;
   goal=null
 }
 function drive(p,theta,forward,side,dt,running,manual=false,stick=false){
   const magnitude=Math.hypot(forward,side);
   let next=p;
   if(magnitude>.0001){
     base??=theta;
     next=advance(p,base,forward,side,dt,running);
     const dx=next[0]-p[0],dy=next[1]-p[1];
     // Contact can alternate between sliding and a free step. Keep the
     // joystick's requested bearing independent of those collision corrections.
     if(Math.hypot(dx,dy)>.0001)goal=stick?base+Math.atan2(side,forward):Math.atan2(dx,dy);
     else goal=null
   }else base=null;
   if(manual)goal=null;
   if(goal!==null){
     const diff=Math.atan2(Math.sin(goal-theta),Math.cos(goal-theta));
     const step=Math.min(Math.abs(diff)*(1-Math.exp(-9*dt)),dt*5.7);
     theta+=Math.sign(diff)*step;
     if(Math.abs(diff)-step<.002){theta+=diff-Math.sign(diff)*step;goal=null}
   }
   return {point:next,yaw:theta,settling:goal!==null,heading:base===null?null:base+Math.atan2(side,forward)}
 }
 return {reset,turn,drive,release(){base=null}}
}

// The eye follows a smooth incline while shoes touch the top of each tread.
export function footLevel(p){
 const inside=dormHeight(p,true);
 if(inside!==undefined)return inside;
 const exterior=wanHeight(p,true);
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
 return bridgeZ(p,true)??(xinLevel(p,true)||guiLevel(p,true)||libraryLevel(p)||entryLevel(porch)||walkHeight(p))
}
export const groundLevel=p=>dormHeight(p)??(xinLevel(p)||guiLevel(p)||libraryLevel(p,true)||entryLevel(entryAt(p),true)||walkHeight(p));
const nextSurface=(p,h)=>dormSurface(p,h)??travelSurface(p,h);

// Bound substeps even on slow devices, so a sprint cannot skip over a rail or a thin wall.
export function advance(start,theta,forward,side,dt,running){
 // Give the thumb room to turn between the 1.1–1.5 m shelf aisles.
 const inShop=start[0]<-297&&start[0]>-351&&insideMarket(...xin.store.local(start));
 const stride=dt*(inShop?.55:insideDorm(start)?dormPace(start):1)*(running?runningSpeed:walkingSpeed)/Math.max(1,Math.hypot(forward,side));
 const n=Math.ceil(Math.hypot(forward,side)*stride/.12);
 if(!n)return start;
 const x=(Math.sin(theta)*forward+Math.cos(theta)*side)*stride/n;
 const y=(Math.cos(theta)*forward-Math.sin(theta)*side)*stride/n;
 let p=start;
 for(let i=0;i<n;i++){
   const height=groundLevel(p);
   const next=q=>nextSurface(q,height);
   const legal=q=>canWalk(q)&&Math.abs(height-groundLevel(q))<.24;
   const q=next([p[0]+x,p[1]+y]);
   if(legal(q))p=q;
   else {
     const across=height===0&&(pavementSlide(p,q)??xinStepSlide(p,q)??gateSlide(p,q,legal));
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
const roofs=data.buildings.filter(b=>b.kind==='roof'&&b.id!=='A55').map(b=>({
 bounds:b.rings.map(r=>r[0]),limit:height(b)-.68
}));
export function cameraCeiling(p){
 const cap3=dormCeiling(p);
 if(cap3!==undefined)return cap3;
 if(p[2]===pavementLayer)return underside(p);
 if(inCovered(p))return 2.91;
 const [sx,sv]=localStair(p);
 if(Math.abs(sx)<stair.width/2&&sv>=0&&sv<stair.glass+.45)return sv>stair.foot+.74?2.69:stair.rise+2.65;
 const [x,v]=hallLocal(p);
 if(Math.abs(x)<3.91&&v>-.74&&v<=3.15)return 2.39;
 if(Math.abs(x-hall.frontX)<2.75&&-v>=hall.length-.68&&-v<=hall.exit+1)return 2.39;
 if(Math.abs(x-hall.sideX)<2.5&&Math.abs(-v-hall.length)<1.5)return 2.39;
 if(x>hall.left&&x<hall.right&&v<0&&-v<hall.length)return 2.81;
 const porch=entryAt(p);
 let cap=porch&&porch.v<=porch.site.d+.2&&Math.abs(porch.u)<porch.site.w/2+.2?porch.site.h-.6:Infinity;
 for(const roof of roofs)if(roof.limit<cap&&roof.bounds.some(r=>contains(p,r)))cap=roof.limit;
 const [u,w]=tunnelLocal(p);
 if(p[2]!==1&&Math.abs(w)<tunnel.halfWidth&&u>tunnel.left-.3&&u<tunnel.len-tunnel.right+.3)return -1.86;
 if(p[2]!==1&&Math.abs(w)<tunnel.halfWidth&&u>=tunnel.len-tunnel.right&&u<tunnel.len+.65){
   return Math.min(2.25,levelAt(u)+2.15)
 }
 return Math.min(cap,guiCeiling(p),xinCeiling(p),westCeiling(p))
}
export const reach=4.32;
export function followCamera(position,theta,pitch,desired=reach){
 const s=Math.sin(theta),c=Math.cos(theta),level=groundLevel(position),eye=level+1.29;
 const dorm=insideDorm(position);
 if(dorm)desired=Math.min(desired,armLength(position));
 // Limit the sightline to the top of the head under beams and lintels.
 // On a climbing flight the camera must follow onto the first tread before
 // the head passes above the corridor ceiling, not look through the slab.
 const sight=dorm?Math.min(footLevel(position)+1.858,cameraCeiling(position)-.011):eye;
 let pt=position,dist=0,maxSlope=Infinity,prior=level;
 // A swept arm clips against the first obstacle. It cannot jump through a thin window frame.
 const test=d=>{
   const q=[position[0]-s*d,position[1]-c*d];
   return nextSurface(q,prior)
 };
 const n=Math.ceil(desired/.15);
 for(let i=1;i<=n;i++){
   let d=desired*i/n,q=test(d);
   const free=p=>canWalk(p,true)&&Math.abs(groundLevel(p)-prior)<.5;
   const blocked=!free(q);
   if(blocked){
     let lo=dist,hi=d;
     for(let j=0;j<4;j++){
       const mid=(lo+hi)*.5;
       if(free(test(mid)))lo=mid;else hi=mid
     }
     if(lo<=dist+.002)break;
     d=lo;q=test(d)
   }
   const cap=cameraCeiling(q);
   if(dorm&&dist>.16&&cap<sight-.08)break;
   pt=q;dist=d;prior=groundLevel(pt);
   maxSlope=Math.min(maxSlope,(cap-sight)/d);
   if(blocked)break
 }
 // When the character turns with their back against a wall, look over their shoulder
 // from above. Never remove the character or put the lens inside the head.
 const tight=Math.max(0,Math.min(1,(3.18-dist)/2.77));
 const lift=tight*tight*(3-2*tight);
 const rise=Math.tan(Math.min(.9,Math.max(-.26,.285-pitch*.82)))*dist;
 // Keep the avatar in view when the trailing camera is over a lower stair.
 const ideal=eye+rise+Math.max(-.275,(prior-level)*.72);
 const limit=dist>0?sight+maxSlope*dist:cameraCeiling(position);
 const y=Math.min(limit,Math.max(prior+1.05,ideal*(1-lift)+(level+3.07)*lift));
 const angle=Math.atan2(eye-y,dist+lift*.46);
 return {pt,y,dist,pitch:angle,wide:lift}
}
