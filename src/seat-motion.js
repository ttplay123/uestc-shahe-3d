import {angle,clamp,smooth} from './motor.js';
import {dist,lerp2} from './seat-space.js';
import {planSeat} from './seat-approach.js';

const mix=(a,b,t)=>a+(b-a)*t;
const turn=(a,b,t)=>a+angle(b-a)*t;
const heading=(a,b)=>Math.atan2(b[0]-a[0],b[1]-a[1]);
const still=[0,0];

// Each handoff is reversible. Cancelling the action walks back along the
// same verified corridor and only pushes the chair with a hand on it.
export function seatingMotion(seat,origin,yaw){
 const plan=planSeat(seat,origin);
 if(!plan)return;
 const {start,path,delta,entry,bend}=plan;
 const frames=[{at:0,p:start,a:angle(yaw-seat.yaw),draw:0,grip:0,t:0}];
 function key(phase,seconds,values){
   const prev=frames.at(-1);
   frames.push({...prev,...values,phase,at:prev.at+seconds})
 }
 function steps(points,last,phase){
   for(let i=1;i<points.length;i++){
     const p=points[i],prev=frames.at(-1),d=dist(p,prev.p);
     const aim=heading(prev.p,p),end=i===points.length-1;
     // Face along a longer approach. For a short final sidestep start
     // turning towards the back rail before arriving at the handhold.
     let a=end?last:aim;
     if(d>(phase==='align'?.708:.47)&&end&&Math.abs(angle(aim-a))>1.06)a=aim;
     if(d<.08&&!end)a=prev.a;
     const arc=Math.abs(angle(a-prev.a));
     if(d<.009&&arc<.012)continue;
     const duration=Math.max(.155,d/1.42+.108,arc/5.8+.099);
     key(phase,duration,{p,a})
   }
   const arc=Math.abs(angle(last-frames.at(-1).a));
   if(arc>.001)key('turn',.14+arc/5.52,{a:last})
 }
 steps(path,entry?plan.reachYaw:plan.yaw,'approach');
 const walkEnd=frames.at(-1).at;
 let entering=walkEnd;
 if(entry){
   key('grasp',plan.top<.6?.369:.252,{grip:1});
   if(bend)key('pull',.22+dist(still,bend.shift)*.654,bend);
   key('pull',.223+dist(bend?.shift||still,delta)*.526,{draw:1,p:entry[0],a:plan.pullYaw});
   const next=heading(entry[0],entry[1]);
   const letGo=plan.yaw===0&&Math.abs(next)<.56?next:plan.pullYaw;
   key('release',plan.top<.6?.315:.207,{grip:0,a:letGo});
   entering=frames.at(-1).at;
   steps(entry,plan.yaw,'align')
 }
 // Do not lower or move into the seat footprint until the feet are set.
 const aligned=frames.at(-1).at;
 key('lower',Math.abs(plan.yaw)>1?.758:.671,{p:delta,a:0,t:1});
 if(bend)key('settle',.162+dist(bend.shift,delta)*.518,{p:bend.shift,draw:bend.draw});
 if(entry)key('settle',.236+dist(still,bend?.shift||delta)*.384,{p:still,draw:0});
 return {...plan,frames,walkEnd,entering,aligned,duration:frames.at(-1).at}
}

// The two shoes alternately plant in chair space. The stepping foot
// describes a low arc while the other one stays on the same floor spot,
// including the side-step into the gap, turning and walking backwards.
function footstep(from,to,u,sign){
 const dx=to.p[0]-from.p[0],dz=to.p[1]-from.p[1];
 const a=turn(from.a,to.a,.5),arc=angle(to.a-from.a);
 const lateral=dx*Math.cos(a)-dz*Math.sin(a);
 const wide=Math.abs(lateral)>.116&&Math.abs(lateral)>Math.hypot(dx,dz)*.62;
 const cycles=Math.max(1,Math.ceil(Math.abs(arc)/1.68),Math.ceil(Math.hypot(dx,dz)/(wide?.289:.54)));
 const first=(Math.abs(lateral)>.058?lateral:arc)>0?-1:1;
 const phase=clamp(u*cycles,0,cycles),i=Math.min(cycles-1,Math.floor(phase));
 const step=clamp(2*(phase-i)-(first===sign?0:1),0,1);
 let start=i/cycles,end=(i+1)/cycles;
 if(!wide&&first!==sign){
   start=Math.max(0,start-.43/cycles);
   if(i<cycles-1)end-=.43/cycles
 }
 const t=mix(start,end,smooth(0,1,step)),yaw=turn(from.a,to.a,t);
 const spread=.096,lead=sign*.026-.007;
 const x=mix(from.p[0],to.p[0],t)-sign*spread*Math.cos(yaw)+lead*Math.sin(yaw);
 const z=mix(from.p[1],to.p[1],t)+sign*spread*Math.sin(yaw)+lead*Math.cos(yaw);
 const lift=Math.min(.046,(Math.hypot(dx,dz)+.074*Math.abs(arc))*.146/cycles);
 return {x,z,y:lift*Math.sin(Math.PI*step)**2,yaw}
}

function relative(p,a,x,z){
 const dx=x-p[0],dz=z-p[1],c=Math.cos(a),s=Math.sin(a);
 return [dz*s-dx*c,dz*c+dx*s]
}

export function sampleMotion(s){
 const {plan,seat,time}=s,{frames,world,delta,side,grip,top}=plan;
 let i=1;
 while(i<frames.length-1&&time>frames[i].at)i++;
 const b=frames[i],a=frames[i-1],u=clamp((time-a.at)/(b.at-a.at),0,1);
 const lower=b.phase==='lower',settle=b.phase==='settle';
 const ease=smooth(0,1,u);
 const f=lower?smooth(.108,.907,u):settle||b.phase==='pull'?ease:mix(u,ease,.462);
 const yaw=turn(a.a,b.a,lower?smooth(.34,.997,u):ease);
 // On a narrow bleacher, centre the hips in the footway before
 // pivoting. The next row's vertical lip is close to the turning knee.
 const pivot=seat.kind==='stand'&&b.phase==='approach';
 const p=lerp2(a.p,b.p,f);
 if(pivot&&Math.abs(b.p[1]-a.p[1])<.117)p[1]=mix(a.p[1],b.p[1],smooth(0,.36,u));
 s.t=lower?u:b.t;
 s.draw=mix(a.draw,b.draw,ease);
 s.grasp=mix(a.grip,b.grip,ease);
 const bend=plan.bend;
 const shift=bend?(s.draw<bend.draw?lerp2(still,bend.shift,s.draw/bend.draw):
   lerp2(bend.shift,delta,(s.draw-bend.draw)/(1-bend.draw))):lerp2(still,delta,s.draw);
 s.chair=world(shift);
 s.yaw=seat.yaw+yaw;
 s.point=world(p);
 s.phase=(!s.leaving&&time>=plan.duration)?'seated':b.phase;
 s.side=side;
 s.moving=s.leaving||s.phase!=='seated';
 s.adjusting=settle?Math.sin(Math.PI*u):0;
 s.push=settle?[b.p[0]-a.p[0],b.p[1]-a.p[1],ease]:null;
 s.walking=!lower&&!settle&&dist(a.p,b.p)>.003;
 // Raise the near arm before reaching over a backrest and keep it
 // raised until the hand has withdrawn. Reversing uses the same arc.
 s.reach=plan.entry?smooth(Math.max(0,plan.walkEnd-.393),plan.walkEnd+.023,time)*
   (1-smooth(plan.entering,plan.entering+.267,time)):0;
 if(s.reach||s.grasp){
   const [x,z]=relative(p,yaw,grip[0]+shift[0],grip[1]+shift[1]);
   // Keep the palm aligned to the rail even on a diagonal pull. On
   // a backless stool the palm rests flat on the near corner instead.
   const low=top<.6,twist=low?0:clamp(yaw,-.896,.896);
   const heel=low?.051:seat.area==='club'?.035:.045;
   s.hand={side,x,y:top,z,twist,wx:x-heel*Math.sin(twist),wy:top+(low?.05:.049),wz:z-heel*Math.cos(twist)}
 }else s.hand=null;
 s.steps=[1,-1].map(sign=>{
   // Keep the feet on the floor as the hip travels back over the
   // cushion. Once supported, the knees can pivot under a tabletop.
   const foot=lower?footstep(a,a,0,sign):footstep(a,b,u,sign);
   if(pivot){
     foot.z=mix(foot.z,p[1],.32*Math.sin(Math.PI*u));
     foot.y*=.258
   }
   const [x,z]=relative(p,yaw,foot.x,foot.z);
   return {x,y:foot.y,z,yaw:angle(yaw-foot.yaw)}
 });
 s.stepBlend=smooth(0,.137,time)*(1-smooth(.37,.956,s.t));
 // Bring the forearms above the edge as the body passes the desk.
 // Without this small preparation the normal gait swings a hand right
 // through the tabletop before the seated IK takes over.
 const edge=seat.edge??.23;
 const entering=plan.entering;
 const close=seat.desk?smooth(edge-.491,edge-.248,p[1]):0;
 const near=plan.entry?smooth(entering,entering+.26,time):smooth(0,.24,time)*close;
 s.guard=seat.desk&&seat.kind!=='booth'?near:0;
 s.tuck=seat.desk&&plan.entry?near*(1-smooth(0,.48,s.t))*clamp(.196-edge+p[1],0,.059):0;
 s.eyeDrop=s.grasp*(top<.6?.414:.098);
 return s
}
