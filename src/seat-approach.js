import {seatSpace,approach,shape,dist,lerp2,segment} from './seat-space.js';
import {clamp} from './motor.js';

const still=[0,0],signs=x=>x<0?[-1,1]:[1,-1];
function benchApproach(start,stage,open,span,r){
 if(segment(start,stage,open))return [start,stage];
 for(const s of signs(start[0]+(span[0]-span[1])/2)){
   const x=s*(span[s<0?0:1]+r+.065);
   const path=[start,[x,-.365-r],[x,stage[1]],stage];
   if(path.slice(1).every((p,i)=>segment(path[i],p,open)))return path
 }
 return approach(start,stage,open,6.61)
}
function fixed(seat,space,start,r){
 const {kind,end}=seat,{clear,w}=space;
 const open=p=>clear(p,r,still);
 const sides=end?[end]:signs(start[0]);
 const targets=[];
 if(kind==='stand')targets.push([0,.451,0]);
 else if(kind==='ruby'||kind==='stone')targets.push([0,space.f+.21,0]);
 else if(kind==='bench'){
   for(const z of seat.area==='plaza'?[space.f+.194]:[.491,.458,.434])targets.push([0,z,0])
 }else if(kind==='wing'){
   // Walk around the upholstered arm. Low round tables leave the foot
   // opening to one side of the nose of the cushion.
   for(const x of [.09,.2,.32,.405,.475])for(const s of sides)
     for(const z of [.526,.485,.57])targets.push([s*x,z,s*x*1.36])
 }else{
   // Joined steel seats and booths have no standing room between the
   // front lip and the table. Back in sideways from an open end.
   for(const s of sides){
     for(const z of kind==='booth'?[.144,.075,.21]:[.038,.003,.08,-.049])
       for(const gap of [.193,.164,.145])targets.push([s*(w+gap),z,s*1.355])
   }
 }
 for(const [x,z,yaw] of targets){
   const stage=[x,z];
   if(!open(stage))continue;
   const path=kind==='bench'?benchApproach(start,stage,open,seat.span,r):approach(start,stage,open);
   if(path)return {path,stage,yaw,delta:still,side:Math.sign(x)||1,r}
 }
}

function loose(seat,space,start,r,sideEntry){
 const {w,f,canPull,clear}=space;
 const [, , ,top,back]=shape(seat);
 const reach=seat.edge?clamp(.609-seat.edge,.184,.492):.132;
 const open=p=>clear(p,r,still);
 const sideOrder=signs(start[0]),routes=new Map();
 const gripX=w*(top<.6?.79:.636);
 // A slight diagonal pull makes room between the adjacent chairs in a
 // dense row. At a wall shorten the draw or slide out at an open side.
 const pulls=!seat.edge?[[-.04,-.181],[0,-.117],[.036,reach],[0,.071]]:
   sideEntry?[[-.251,.021],[-.186,0],[.106,.155],[0,.133],[0,.071]]:
   [[.147,reach],[.095,reach],[0,reach],[.158,reach-.048],[0,reach-.078],
    [0,.343],[0,.32],[.112,.325],[-.078,.324],[.073,.313],[-.141,.34],[0,.307],[.186,.265],
    [-.526,.394],[-.53,.394,.052],[-.599,.421,.068]];
 for(const [cross,depth,corner] of pulls)for(const side of sideOrder){
   // Don't squeeze behind the rail just to change hands.
   if(r<=.142&&start[0]*side<-.323)continue;
   const delta=[-side*cross,-depth];
   // Back-to-back chairs can share less than ten centimetres of rear
   // clearance. Slide past the neighbouring back before pulling into
   // the aisle. The seated return follows the same two legs.
   const via=corner?[delta[0],-corner]:null;
   if(via?!canPull(via)||!canPull(delta,via):!canPull(delta))continue;
   const moved=p=>clear(p,r,delta);
   const front=[delta[0],delta[1]+f+Math.max(.132,r+.014)];
   const lateral=[delta[0]+side*(w+Math.max(.171,r+.02)),delta[1]+.042];
   const straight=moved(front);
   const stage=straight?front:lateral;
   if(!straight&&(!sideEntry||!moved(stage)))continue;
   // Take the top rail with the near hand. Try a rear-corner hold
   // before a parallel one, so the chair never moves through the legs.
   const low=top<.6;
   for(const [extra,d] of [[.235,.234],[.194,.217],[.213,.132],[.217,.026],[.296,-.062],[.238,-.076],[.284,-.186],[.218,-.182],[.186,-.186],[.16,.142],[.152,.293]]){
     const x=side*(w+extra),z=back-d;
     const first=[x,z];
     if(!open(first))continue;
     const carry=([dx,dz])=>[x+dx*(cross<0?1:.61),z+dz*.86];
     const safe=(a,b)=>{
       const n=Math.ceil(dist(a,b)/.041);
       for(let i=1;i<=n;i++){
         const shift=lerp2(a,b,i/n);
         if(!clear(carry(shift),r,shift))return false
       }
       return true
     };
     const last=carry(delta);
     if(!moved(last)||(via?!safe(still,via)||!safe(via,delta):!safe(still,delta)))continue;
     const key=x+'/'+z;
     if(!routes.has(key))routes.set(key,approach(start,first,open,1.94));
     const path=routes.get(key);
     if(!path)continue;
     const entry=approach(last,stage,moved,1.74);
     if(!entry)continue;
     const grip=[side*gripX,back],hold=side*(low?.109:.151);
     const face=(p,shift)=>{
       const dx=grip[0]+shift[0]-p[0],dz=back+shift[1]-p[1];
       return Math.atan2(dx,dz)+Math.atan2(hold,Math.hypot(dx,dz))
     };
     const bend=via&&{p:carry(via),a:face(carry(via),via),shift:via,draw:dist(via,still)/(dist(via,still)+dist(delta,via))};
     return {path,stage,yaw:straight?0:side*1.34,delta,side,r,entry,bend,
       grip,top,reachYaw:face(first,still),pullYaw:face(last,delta)}
   }
 }
}

export function planSeat(seat,origin){
 const space=seatSpace(seat),start=space.local(origin);
 // Shoulder clearance in normal stance, then a narrower sideways
 // shuffle. The static campus collision map stays intact throughout.
 let best;
 for(const sideEntry of seat.loose?[false,true]:[false]){
   for(const r of [.167,.142,.119,.101]){
     const plan=(seat.loose?loose:fixed)(seat,space,start,r,sideEntry);
     if(!plan)continue;
     const length=plan.path.slice(1).reduce((s,q,i)=>s+dist(q,plan.path[i]),0);
     if(!best||length<best.length)best={...plan,start,world:space.world,length};
     if(length<2.47||seat.kind==='bench')return best
   }
   if(best)return best
 }
}
