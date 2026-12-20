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
   if(d===direction)return;
   accrue(time);
   direction=d;start=time;applied=0
 }
 function sample(time){
   accrue(time);
   const turn=pending;pending=0;
   return {forward,turn,active:!!(direction||forward||turn)}
 }
 function reset(){
   pressed.clear();
   forward=direction=start=applied=pending=0
 }
 return {change,sample,reset,
   get sprint(){return pressed.has('ShiftLeft')||pressed.has('ShiftRight')},
   get moving(){return moveKeys.some(k=>pressed.has(k))}}
}
