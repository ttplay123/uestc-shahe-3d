// Physical dimensions of the campus GLB, metres in the standing pose.
// Hands swing outside the shoulders. Keep extra clearance for outdoor rails.
export const body={height:1.68,eyes:1.55,radius:.273,street:.337,crouch:.365};
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const ease=t=>t*t*(3-2*t);
const g=9.81;
export function posture(){
 let crouched=false,bend=0,t=-1,launch=0,settle=0,push=.099,startBend=0;
 function reset(){crouched=false;bend=0;t=-1;launch=settle=0}
 function crouch(){
   if(t>=0)return false;
   crouched=!crouched;
   return true
 }
 function jump(headroom=Infinity){
   if(t>=0||settle>0)return false;
   const rise=Math.min(.324,headroom-body.height-.068);
   if(rise<.13)return false;
   // A crouched student has already loaded their legs. Use a single
   // extension in place of an extra dip, then enter the same flight.
   startBend=bend;push=.099+.055*startBend;crouched=false;
   launch=Math.sqrt(2*g*rise);t=0;
   return true
 }
 function update(dt,headroom=Infinity){
   const h=clamp(dt,0,.1);
   if(t<0)bend=clamp(bend+(crouched?1:-1)*h/.235,0,1);
   let lift=0,air=0,load=0;
   if(t>=0){
     // Brief knee flexion before push-off, followed by a ballistic arc.
     t+=h;
     const flight=t-push;
     bend=startBend*clamp(1-t/push,0,1);
     if(flight<0)load=.087*(1-startBend)*Math.sin(Math.PI*t/push);
     else{
       const cap=Math.max(0,headroom-body.height-.048);
       const y=flight*(launch-.5*g*flight);
       lift=Math.min(y,cap);
       if(y>cap&&g*flight<launch){
         launch=Math.sqrt(2*g*cap);t=push+launch/g
       }
       if(lift<=0&&flight>.01){
         settle=.179;t=-1;lift=0
       }else air=Math.sqrt(Math.max(0,lift)/.324)
     }
   }
   if(settle>0){
     const a=1-settle/.179;
     load=.102*Math.sin(Math.PI*a)*(1-.32*a);
     settle=Math.max(0,settle-h)
   }
   const amount=ease(bend),drop=amount*body.crouch+load;
   return {crouched,amount,drop,air,lift,load,jumping:t>=0,eye:body.eyes+lift-drop*1.12,
     changing:t>=0||settle>0||load>0||bend!==(crouched?1:0)}
 }
 return {jump,crouch,reset,update,get crouched(){return crouched},get slow(){return crouched||bend>.1},get airborne(){return t>=0}}
}

// Thumb travel is normalized by stickAxes. Hysteresis avoids gait chatter
// when a thumb oscillates near the edge of the pad.
export function outerSprint(){
 let time=0,running=false;
 function reset(){time=0;running=false}
 return {reset,update(power,dt){
   if(power<.76)reset();
   else if(!running){
     time=power>.953?time+dt:0;
     running=time>=.39
   }
   return running
 }}
}
// Top-row numbers and the number pad address the same three actions.
// Arrow keys always mean movement, regardless of the current camera view.
const keys={Digit1:'use',Numpad1:'use',KeyE:'use',Digit2:'crouch',Numpad2:'crouch',KeyC:'crouch',
 Digit3:'jump',Numpad3:'jump',Space:'jump'};
export const actionKey=code=>keys[code];
export const moveKeys=['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowLeft','ArrowDown','ArrowRight'];
export function axes(pressed){
 const has=(a,b)=>Number(pressed.has(a)||pressed.has(b));
 return [has('KeyW','ArrowUp')-has('KeyS','ArrowDown'),has('KeyD','ArrowRight')-has('KeyA','ArrowLeft')]
}
