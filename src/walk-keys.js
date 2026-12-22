import {axes,moveKeys} from './posture.js';

// Integral of the turn rate. A tap starts at 20 degrees/s, then the
// speed ramps linearly from 100 to 300 ms and holds at 150 degrees/s.
export function heldTurn(seconds){
 const t=Math.max(0,seconds);
 const ramp=Math.min(.2,Math.max(0,t-.1));
 return (20*t+325*ramp*ramp+130*Math.max(0,t-.3))*Math.PI/180
}

// Track press boundaries as well as frames. Two events can land in the
// same frame on a slow GPU. Repeated keydown and equivalent arrow keys
// must not restart the ramp or multiply its rate.
export function walkKeys(){
 const pressed=new Set();
 let forward=0,direction=0,start=0,applied=0,pending=0;
 // One turn per physical down stroke, even when KeyS and ArrowDown
 // overlap or a quick tap starts and ends before the next animation frame.
 let pivot=null,chase=false,consumed=false;
 function view(third,time){
   if(chase===third)return;
   chase=third;pivot=null;
   if(chase&&forward<0)beginPivot(time)
 }
 function beginPivot(time){
   consumed=true;
   if(!pivot)pivot={start:time,applied:0,sign:direction||1}
 }
 function interrupt(){pivot=null}
 function accrue(time){
   if(!direction)return;
   const total=heldTurn((time-start)/1000);
   if(total<=applied)return;
   pending+=direction*(total-applied);
   applied=total
 }
 function change(code,down,time){
   if(pressed.has(code)===down)return;
   if(down)pressed.add(code);else pressed.delete(code);
   const [f,d]=axes(pressed);
   forward=f;
   if(!pressed.has('KeyS')&&!pressed.has('ArrowDown'))consumed=false;
   else if(chase&&forward<0&&!consumed)beginPivot(time);
   if(d===direction)return;
   accrue(time);
   direction=d;start=time;applied=0
 }
 function sample(time){
   accrue(time);
   let turn=pending;pending=0;
   if(pivot){
     // Pivot on the spot. The chase camera shares the same eased angle.
     // Start walking on the *next* frame so the last bit of the turn
     // cannot leave a lateral step when the frame rate is low.
     const t=Math.max(0,Math.min(1,(time-pivot.start)/520));
     const yaw=pivot.sign*Math.PI*t*t*(3-2*t);
     turn+=yaw-pivot.applied;pivot.applied=yaw;
     if(t===1)pivot=null;
     return {forward:0,turn,active:true}
   }
   return {forward:chase?Math.abs(forward):forward,turn,active:!!(direction||forward||turn)}
 }
 function reset(){
   pressed.clear();pivot=null;consumed=false;
   forward=direction=start=applied=pending=0
 }
 return {change,sample,reset,view,interrupt,
   get braking(){return pressed.has('KeyS')||pressed.has('ArrowDown')},
   get sprint(){return pressed.has('ShiftLeft')||pressed.has('ShiftRight')},
   get moving(){return !!pivot||moveKeys.some(k=>pressed.has(k))}}
}
