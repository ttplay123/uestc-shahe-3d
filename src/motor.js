// Shared drive for the campus and the character viewer.
// The distance for a cycle is measured between two contacts of the same heel.
export const WALK=1.65, RUN=2.69/.60, SPRINT=6
export const clamp=(x,a,b)=>Math.max(a,Math.min(b,x))
export const approach=(a,b,v)=>a+clamp(b-a,-v,v)
export const angle=x=>Math.atan2(Math.sin(x),Math.cos(x))
export const smooth=(a,b,x)=>{let t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)}
export function accelerate(speed,wanted,dt){
 const accel=wanted>speed?(wanted>2.1?12.9:8.9):(speed>2.12?23:12.6)
 return approach(speed,wanted,dt*accel)
}
// Travel at a bounded angular speed, then brake uniformly to rest.
// Integrate both parts even when one slow frame crosses the braking
// point. A completed right angle must not have an exponential tail
// for the next Up stroke to capture as a permanent sideways error.
function turnStep(delta,dt){
 const rate=5.65,brake=.38;
 const distance=Math.abs(delta);
 const cruise=Math.max(0,(distance-brake)/rate);
 if(dt<=cruise)return Math.sign(delta)*rate*dt;
 const remaining=Math.sqrt(Math.min(distance,brake))-rate*(dt-cruise)/(2*Math.sqrt(brake));
 return remaining>0?Math.sign(delta)*(distance-remaining*remaining):delta
}
// Joystick steering is sampled in the visible frame and has a fixed
// world-space destination. Never feed the camera's own rotation back into
// a held direction: holding Right turns the corner once, not in circles.
export function makeMotor(advance,roomToRun){
 let body=null,speed=0,receipt=null,follow=false
 let base=null,aim=null,previous=0,age=0,override=false,travel=null
 // Acceleration is an extra gear of an existing forward run. Neither
 // camera steering nor route playback reads back the changing speed.
 let straight=0,clear=false,probeIn=0,initialYaw=null
 function coast(){
   straight=probeIn=0;initialYaw=null;clear=false
 }
 function openPace(p,yaw,wanted,dt){
   if(!roomToRun||!wanted||yaw===null||dt<=0){coast();return RUN}
   if(initialYaw!==null&&Math.abs(angle(yaw-initialYaw))>.12)coast()
   if(initialYaw===null)initialYaw=yaw
   probeIn-=dt
   if(probeIn<=0){
     clear=roomToRun(p,yaw)
     probeIn=.09
   }
   straight=clear?Math.min(1.54,straight+dt):0
   return RUN+(SPRINT-RUN)*smooth(.62,1.54,straight)
 }
 function release(){
   coast()
   base=null;previous=0;age=0;override=false;speed=0
 }
 function reset(){
   release();body=receipt=aim=travel=null
 }
 function manualTurn(){
   coast()
   aim=base=travel=null;age=0;override=true
 }
 function moveFeet(p,heading,target,dt){
   const prevSpeed=speed
   speed=heading===null?0:accelerate(speed,target,dt)
   const avg=.5*(prevSpeed+speed)
   const point=heading!==null&&avg>0&&dt>0?advance(p,heading,1,0,dt*avg/WALK,false,avg):p
   const dx=point[0]-p[0],dy=point[1]-p[1]
   const real=Math.hypot(dx,dy)/Math.max(1e-6,dt)
   if(real<.001&&dt>.001&&avg>.04)speed=0
   if(avg>RUN&&real<avg*.8){coast();speed=Math.min(speed,RUN)}
   return {point,dx,dy,real}
 }
 // Physical keys turn the student and lens together. Only W/S move the
 // feet. Integrating along the middle of a turning step keeps the arc
 // consistent at different frame rates, including when walking backwards.
 function keyboard(p,theta,{forward,turn},dt,running,pace=1){
   base=aim=travel=null;previous=age=0;override=false
   body=theta+turn
   const reverse=forward<0
   const heading=forward?body+(reverse?Math.PI:0):null
   const bearing=heading===null?null:heading-turn*.5
   const top=openPace(p,bearing,running&&pace===1&&forward>0&&Math.abs(turn)<1e-6,dt)
   const {point,real}=moveFeet(p,bearing,pace*(running?top:WALK),dt)
   receipt={yaw:body,lead:0,speed,real,reverse,keyed:true}
   return {point,yaw:body,settling:!!forward,heading,receipt}
 }
 function drive(p,theta,forward,side,dt,running,manual=false,stick=false,pace=1){
   const k=clamp(Math.hypot(forward,side),0,1),held=k>.0001
   if(!Number.isFinite(body))body=theta
   let heading=null
   if(manual)manualTurn()
   if(!held)release()
   else{
     const input=Math.atan2(side,forward)
     if(Math.abs(input)<.075){
       // Up is always the current view, even halfway through a turn.
       base=aim=null;age=0;override=false
     }else if(follow&&!manual&&!override){
       const turn=angle(input-previous)
       if(base===null||Math.abs(turn)>1.75){
         base=theta;age=0;aim=null
       }else if(input*previous>0&&Math.abs(input)<Math.abs(previous)){
         // Rolling the thumb back to Up consumes
         // the rotation already made, so the view does not swing back.
         const sign=Math.sign(input)
         base+=sign*clamp(sign*angle(theta-base),0,Math.abs(turn))
       }
       age+=dt
     }
     heading=(base??theta)+input
     previous=input
     // Short taps still allow precise lateral placement in a narrow bay.
     if(base!==null&&age>=(stick?.078:.075))aim=heading
   }
   const desired=heading??body
   const diff=angle(desired-body)
   body+=clamp(diff*(1-Math.exp(-dt*20)),-dt*11.5,dt*11.5)
   if(Math.abs(angle(desired-body))<.001)body=desired
   // Ease a sprint through a sharp corner. Otherwise the runner can
   // reach the next flight before the camera has finished turning.
   // A manual look or a lateral step never imposes this speed limit.
   const bend=running&&base!==null?smooth(.12,.94,Math.abs(angle(desired-theta))):0
   const straightAhead=stick&&forward>.9&&Math.abs(side)<.15&&!manual&&bend===0
   const top=openPace(p,heading,running&&pace===1&&straightAhead,dt)
   const target=pace*Math.min((running?top:WALK)*k,top-(top-WALK)*bend)
   const {point,dx,dy,real}=moveFeet(p,heading,target,dt)
   if(held&&(real>.015||aim!==null)&&!manual&&!override)travel=heading
   // Finish a deliberate look even if the feet have stopped on the
   // landing. An explicit drag or a new forward stroke cancels it.
   if(aim!==null){
     const delta=angle(aim-theta)
     const step=turnStep(delta,dt)
     theta+=step
     if(step===delta)aim=null
   }
   let yaw=body
   if(real>.12&&Math.abs(angle(Math.atan2(dx,dy)-body))<1.3){
     yaw+=clamp(angle(Math.atan2(dx,dy)-body)*.40,-.33,.33)*smooth(.4,1.2,real)
   }
   if(receipt)yaw=receipt.yaw+clamp(angle(yaw-receipt.yaw),-10.2*dt,10.2*dt)
   receipt={yaw,lead:clamp(angle(desired-body),-.92,.92),speed,real}
   return {point,yaw:theta,settling:held||aim!==null||Math.abs(angle(yaw-body))>.002,heading,receipt}
 }
 return {reset,turn:manualTurn,drive,keyboard,release,
   follow(on){if(follow!==on){base=aim=travel=null;age=0;override=false;follow=on}},
   // Switching to an eye view uses the direction the student chose,
   // not a third-person spring arm still catching up to the turn.
   sight(theta){return follow?(aim??travel??theta):theta},
   get receipt(){return receipt}}
}
