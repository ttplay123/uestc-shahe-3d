// Shared drive for the campus and the character viewer.
// The distance for a cycle is measured between two contacts of the same heel.
export const WALK=1.65, RUN=2.69/.60
export const clamp=(x,a,b)=>Math.max(a,Math.min(b,x))
export const approach=(a,b,v)=>a+clamp(b-a,-v,v)
export const angle=x=>Math.atan2(Math.sin(x),Math.cos(x))
export const smooth=(a,b,x)=>{let t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)}
export function accelerate(speed,wanted,dt){
 const accel=wanted>speed?(wanted>2.1?12.9:8.9):(speed>2.12?23:12.6)
 return approach(speed,wanted,dt*accel)
}
// Only the current lens and the current input determine the travel ray.
// In particular neither the animated hips nor the last collision can steer it.
export function makeMotor(advance){
 let body=null,speed=0,receipt=null,follow=false,base=null,override=false
 function release(){
   base=null;override=false;speed=0
 }
 function reset(){
   release();body=receipt=null
 }
 function manualTurn(){
   base=null;override=true
 }
 function drive(p,theta,forward,side,dt,running,manual=false,stick=false,pace=1){
   const k=clamp(Math.hypot(forward,side),0,1),held=k>.0001
   if(!Number.isFinite(body))body=theta
   let point=p,heading=null
   if(!held)release()
   else{
     const input=Math.atan2(side,forward)
     // Optional third-person assist turns once during an intentional side
     // gesture. A return to forward, even without lifting, cancels the turn.
     if(manual)manualTurn()
     if(Math.abs(input)<.46){base=null;override=false}
     else if(follow&&!manual&&!override&&Math.abs(input)>.65)base??=theta
     heading=(base??theta)+input
   }
   const desired=heading??body
   const diff=angle(desired-body)
   body+=clamp(diff*(1-Math.exp(-dt*20)),-dt*11.5,dt*11.5)
   if(Math.abs(angle(desired-body))<.001)body=desired
   const target=(running?RUN:WALK)*pace*k
   const prevSpeed=speed
   speed=held?accelerate(speed,target,dt):0
   const avg=.5*(prevSpeed+speed)
   if(held&&avg>0&&dt>0)point=advance(p,heading,1,0,dt*avg/WALK,false)
   const dx=point[0]-p[0],dy=point[1]-p[1]
   const real=Math.hypot(dx,dy)/Math.max(1e-6,dt)
   if(real<.001&&dt>.001&&avg>.04)speed=0
   if(base!==null&&real>.001){
     const delta=angle(heading-theta)
     theta+=Math.abs(delta)<.002?delta:clamp(delta*(1-Math.exp(-8.1*dt)),-dt*5.65,dt*5.65)
   }
   let yaw=body
   if(real>.12&&Math.abs(angle(Math.atan2(dx,dy)-body))<1.3){
     yaw+=clamp(angle(Math.atan2(dx,dy)-body)*.40,-.33,.33)*smooth(.4,1.2,real)
   }
   if(receipt)yaw=receipt.yaw+clamp(angle(yaw-receipt.yaw),-10.2*dt,10.2*dt)
   receipt={yaw,lead:clamp(angle(desired-body),-.92,.92),speed,real}
   return {point,yaw:theta,settling:held||Math.abs(angle(yaw-body))>.002,heading,receipt}
 }
 return {reset,turn:manualTurn,drive,release,
   follow(on){if(follow!==on){base=null;override=false;follow=on}},
   get receipt(){return receipt}}
}
