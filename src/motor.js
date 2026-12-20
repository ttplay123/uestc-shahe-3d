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
// Heading and input bearing are distinct. In particular a held S (or a
// joystick pull-back) remains stable while the follow camera changes azimuth.
export function makeMotor(advance){
 let base=null,goal=null,body=null,speed=0,receipt=null
 function reset(){
  base=goal=body=receipt=null;speed=0
 }
 function manualTurn(delta){
  if(base!==null)base+=delta
  goal=null
 }
 function drive(p,theta,forward,side,dt,running,manual=false,stick=false,pace=1){
   const k=clamp(Math.hypot(forward,side),0,1),held=k>.0001
   if(body==null||!Number.isFinite(body))body=theta
   let heading=null,point=p,desired=body
   if(held){
     base??=theta
     heading=base+Math.atan2(side,forward)
     desired=heading
     goal=manual?null:heading
   }else base=null
   if(manual)goal=null
   const diff=angle(desired-body)
   const turnRate=Math.abs(diff)<.001?0:clamp(diff*(speed>2.15?12.5:17.8),-9.7,9.7)
   // Brake on reversals. Keep input responsive without spinning both planted feet.
   body+=Math.sign(turnRate)*Math.min(Math.abs(turnRate*dt),Math.abs(diff))
   if(Math.abs(angle(body-desired))<.001)body=desired
   const bend=Math.abs(angle(desired-body))
   const cap=held?(running?RUN:WALK)*pace*k*(1-.95*smooth(.32,1.75,bend)):0
   const prevSpeed=speed
   speed=accelerate(speed,cap,dt)
   const avg=.5*(prevSpeed+speed)
   if(avg>.00001&&dt>0){
     // Constrain to the original campus collision/navigation solver.
     const path=body+clamp(angle(desired-body)*.34,-.41,.41)
     point=advance(p,path,1,0,dt*avg/WALK,false)
   }
   const dx=point[0]-p[0],dy=point[1]-p[1]
   const real=Math.hypot(dx,dy)/Math.max(1e-6,dt)
   if(real<.001&&dt>.001&&avg>.04){
    speed=0
    if(held)goal=null
   }
   if(goal!==null){
     const delta=angle(goal-theta)
     const step=Math.min(Math.abs(delta)*(1-Math.exp(-8.1*dt)),dt*5.65)
     theta+=Math.sign(delta)*step
     if(Math.abs(delta)-step<.002){theta+=delta-Math.sign(delta)*step;goal=null}
   }
   let yaw=body
   if(real>.12&&Math.abs(angle(Math.atan2(dx,dy)-body))<1.3){
    const correction=clamp(angle(Math.atan2(dx,dy)-body)*.40,-.33,.33)
    yaw+=correction*smooth(.4,1.2,real)
   }
   if(receipt)yaw=receipt.yaw+clamp(angle(yaw-receipt.yaw),-10.2*dt,10.2*dt)
   receipt={yaw,lead:clamp(angle(desired-body),-.92,.92),speed,real}
   return {point,yaw:theta,settling:goal!==null||speed>0,heading,receipt}
 }
 return {reset,turn:manualTurn,drive,release(){base=null},get receipt(){return receipt}}
}
