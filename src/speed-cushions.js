import art from './art/streetscape.json' with {type:'json'};
import {frame} from './north-grid.js';
import {at,az,bumpLanes} from './loop-layout.js';

// Clip 12.2: the rubber strip stops at the yellow line. Each opposing
// approach has its own strip and hold line, on the incoming right lane.
// The previous second full-width bar inside the junction was a duplicate.
// The arrow and the wheel travel in local +z, towards the stop line.
export const cushions=bumpLanes.map(([x,z,dir])=>({
 ...frame(at(x,z),az+dir*Math.PI/2),units:21,unit:.204
}));
const {profile}=art;
export function humpProfile(z){
 if(z<=profile[0][0]||z>=profile.at(-1)[0])return 0;
 for(let i=1;i<profile.length;i++){
   const [v,h]=profile[i];
   if(z>v)continue;
   const [u,g]=profile[i-1];
   return g+(h-g)*(z-u)/(v-u)
 }
 return 0
}

export function humpHeight(x,y){
 for(const h of cushions){
   if(Math.abs(x-h.center[0])>2.5||Math.abs(y-h.center[1])>2.5)continue;
   const [u,z]=h.local([x,y]),s=Math.abs(u)-h.units*h.unit/2;
   if(s>=.112||Math.abs(z)>=.24)continue;
   const scale=s<=.001?1:s<.064?1-.39*(s-.001)/.063:.61-.60*(s-.064)/.048;
   return humpProfile(z)*scale
 }
 return 0
}
