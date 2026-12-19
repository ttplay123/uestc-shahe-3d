import {data,xin,lerpXY} from './places.js';

const {nodes,anchors}=data.network;
const {gardenEdge}=xin;
// Centreline vertices still determine distances, turns and entrance choices.
// Only the illustrated walk shifts to the right, easing back to the actual
// waypoint before a turn, a gate, a flight of steps or the destination.
const banks=new Map(),tracks=new Map();
function register(sequence,width,parking=false){
 const run={width,parking};
 for(let i=1;i<sequence.length;i++){
   const a=nodes[sequence[i-1]],b=nodes[sequence[i]];
   for(const [p,q] of [[a,b],[b,a]]){
     if(!banks.has(p))banks.set(p,new Map());
     banks.get(p).set(q,run)
   }
 }
}
register([75,76,77,432,anchors.B18,anchors.L06,300],1.32,true);
register([287,132,362,90,xin.storeJunction,78,89],1.31);
register([89,88,87],1.13);
// The bottom step at the college entrance extends into this lane.
register([83,xin.facultyJunction,82,81,xin.bend,77],.71);
register([78,407,79,xin.clubJunction,80],.97);
register([79,417,163],1.17);
// At the far end of Xin 6 the gable comes within a metre of the line.
// Rejoin the surveyed centre before rounding that corner.
register([163,410],.69);
register([163,408,411,409,164],.82);
const ease=t=>t>=1?1:t*t*(3-2*t);
// The width of the approach changes at the projecting tree bed. Keep the
// centre between the parking line and building 6, even in the reverse view.
function center(u){
 if(u<11.36)return 9.35;
 if(u<24.38)return 9.35-(u-11.36)*(3.73/13.02);
 if(u<55)return 5.62-(u-24.38)*.009;
 if(u<63)return 5.34+ease((u-55)/8)*1.48;
 return 6.82-(u-63)*.015
}
export function alignXinLanes(segments){
 for(let i=0;i<segments.length;){
   const s=segments[i],run=banks.get(s.from)?.get(s.to);
   if(!run){i++;continue}
   let j=i+1;
   while(j<segments.length&&banks.get(segments[j].from)?.get(segments[j].to)===run)j++;
   const end=segments[j-1].start+segments[j-1].len,len=end-s.start;
   if(len<9){i=j;continue}
   // Many destinations share the same surveyed run. Reuse its
   // sampling, including the direction-specific transitions at both ends.
   const a=s.from,b=segments[j-1].to,key=a+'>'+b;
   const saved=tracks.get(key);
   if(saved){
     for(let k=0;i<j;i++,k++)segments[i].lane=saved[k];
     continue
   }
   const lanes=[];
   const az=Math.atan2(b[1]-a[1],b[0]-a[0]);
   const sign=run.parking&&gardenEdge.local(a)[0]>gardenEdge.local(b)[0]?-1:1;
   const fade=Math.min(len*.5,run.parking?9.2:5.9);
   for(;i<j;i++){
     const leg=segments[i],n=Math.max(1,Math.ceil(leg.len/1.45));
     leg.lane=Array.from({length:n+1},(_,k)=>{
       const t=k/n,p=lerpXY(leg.from,leg.to,t),d=leg.start+leg.len*t;
       const alpha=ease(Math.max(0,Math.min(d-s.start,end-d))/fade);
       if(run.parking){
         const [u,v]=gardenEdge.local(p);
         return gardenEdge.at(u,v+(center(u)+sign*run.width-v)*alpha)
       }
       return [p[0]+Math.sin(az)*run.width*alpha,p[1]-Math.cos(az)*run.width*alpha]
     });
     lanes.push(leg.lane)
   }
   tracks.set(key,lanes)
 }
}
export function lanePoint(segment,t){
 if(!segment.lane)return lerpXY(segment.from,segment.to,t);
 const {lane}=segment,x=Math.max(0,Math.min(1,t))*(lane.length-1),i=Math.min(Math.floor(x),lane.length-2);
 return lerpXY(lane[i],lane[i+1],x-i)
}
