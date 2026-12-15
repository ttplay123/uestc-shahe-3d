import {walkHeight,localStair,stair,stairHeight} from './activity.js';
import {canWalk} from './routes.js';
import {hallLocal,hall} from './hall.js';
import {tunnel,tunnelLocal} from './passage.js';
import {d2} from './places.js';

export const walkingSpeed=3.65,runningSpeed=7.6;

// The eye follows a smooth incline while shoes touch the top of each tread.
export function footLevel(p){
 const [x,v]=localStair(p);
 if(Math.abs(x)<stair.width/2&&v>=0&&v<=stair.foot){
   const step=stair.run/stair.steps;
   for(const start of [stair.top,stair.top+stair.run+stair.landing]){
     if(v>=start&&v<=start+stair.run)return stairHeight(start+step*Math.floor((v-start)/step))
   }
   return stairHeight(v)
 }
 const [u,z]=hallLocal(p);
 if(Math.abs(u)<hall.width/2&&z<0&&z>-hall.length)return .078;
 if(Math.abs(u)<3.61&&z>=0&&z<4.03)return Math.abs(u)<1.6&&z>1.08&&z<2.42?.108:.07;
 return walkHeight(p)
}

// Bound substeps even on slow devices, so a sprint cannot skip over a rail or a thin wall.
export function advance(start,theta,forward,side,dt,running){
 const stride=dt*(running?runningSpeed:walkingSpeed)/Math.max(1,Math.hypot(forward,side));
 const n=Math.ceil(Math.hypot(forward,side)*stride/.12);
 if(!n)return start;
 const x=(Math.sin(theta)*forward+Math.cos(theta)*side)*stride/n;
 const y=(Math.cos(theta)*forward-Math.sin(theta)*side)*stride/n;
 let p=start;
 for(let i=0;i<n;i++){
   const legal=q=>canWalk(q)&&Math.abs(walkHeight(p)-walkHeight(q))<.24;
   const q=[p[0]+x,p[1]+y];
   if(legal(q))p=q;
   else if(legal([q[0],p[1]]))p=[q[0],p[1]];
   else if(legal([p[0],q[1]]))p=[p[0],q[1]];
   else break
 }
 return p
}
export function cameraCeiling(p){
 const [x,v]=hallLocal(p);
 if(Math.abs(x)<hall.width/2&&v>=-hall.length&&v<=3.15){
   if(v<-.6)return 3.54;
   if(Math.abs(x)<3.8)return 2.42
 }
 const [u,w]=tunnelLocal(p);
 if(Math.abs(w)<tunnel.halfWidth&&u>tunnel.left-.3&&u<tunnel.len-tunnel.right+.3)return -1.86;
 const [sx,sv]=localStair(p);
 if(Math.abs(sx)<stair.width/2&&sv>=0&&sv<3.25)return stair.rise+2.35;
 return Infinity
}
export function followCamera(position,theta,pitch,desired=4.32){
 const s=Math.sin(theta),c=Math.cos(theta),eye=walkHeight(position)+1.29;
 let pt=position,dist=0,maxSlope=Infinity;
 // Test the segment, not just its end. Include the ceiling as the camera passes through doors.
 const n=Math.ceil(desired/.19);
 for(let i=1;i<=n;i++){
   const d=desired*i/n,q=[position[0]-s*d,position[1]-c*d];
   if(!canWalk(q,true)||Math.abs(walkHeight(q)-walkHeight(pt))>.44)break;
   pt=q;dist=d;maxSlope=Math.min(maxSlope,(cameraCeiling(pt)-eye)/d)
 }
 const h=walkHeight(pt);
 const rise=Math.tan(Math.min(.89,Math.max(-.27,.285-pitch*.84)))*dist;
 const y=Math.min(eye+maxSlope*dist,Math.max(h+1.04,eye+rise+(h-walkHeight(position))*.72));
 if(dist<1.25||!Number.isFinite(y))return null;
 return {pt,y,dist,pitch:Math.atan2(eye-y,d2(pt,position))}
}
