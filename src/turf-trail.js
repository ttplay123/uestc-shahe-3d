import * as T from 'three';
import {onGrass} from './ground-contact.js';

// World-aligned pressure field shared by the blade and ground shaders.
// Keep only the last few metres in an individual view. The texture is
// toroidal, so moving the player never resamples or crawls the prints.
const side=192,rate=16,span=side/rate,reach=span*.5-.33;
const wrap=i=>i<0?(i%side+side)%side:i%side;
// The tread also presses the blades that lean in from either side.
const tyreHalfWidth=.087,lifetime=2.65,scenes=new WeakMap();
export function grassContact(scene){
 let contact=scenes.get(scene);
 if(contact)return contact;
 contact=makeTrail();
 scenes.set(scene,contact);
 return contact
}

export function makeTrail(planted=onGrass){
 const data=new Uint8Array(side*side*4),tex=new T.DataTexture(data,side,side);
 tex.wrapT=tex.wrapS=T.RepeatWrapping;
 tex.minFilter=tex.magFilter=T.LinearFilter;tex.needsUpdate=true;
 const value=new T.Vector3(),track={value:tex};
 let oldX,oldY,yaw,rolling=false,leg=1,until=0,clock=0,refresh=0;
 let recent=[],holds=[],wasMoving=false,contact=0;
 function add(a,x,y,dx,dy,len,width,pressure){
   if(planted(x,y))a.push({x,y,dx,dy,len,width,pressure,time:clock})
 }
 function shoe(a,x,y,s,c,sign,power){
   const u=x+.114*sign*c,v=y-.114*sign*s;
   add(a,u+.061*s,v+.061*c,s,c,.156,.103,power);
   add(a,u-.105*s,v-.105*c,s,c,.098,.085,power*.93)
 }
 function stamp(a,power){
   const {x,y,dx,dy,len,width}=a;
   const u=x*rate,v=-y*rate,r=Math.ceil(rate*Math.max(len,width));
   for(let j=Math.floor(v)-r;j<=Math.floor(v)+r;j++){
     const k=side*wrap(j),b=(v-j-.5)/rate;
     for(let i=Math.floor(u)-r;i<=Math.floor(u)+r;i++){
       const t=(i+.5-u)/rate;
       const d=((t*dx+b*dy)/len)**2+((t*dy-b*dx)/width)**2;
       if(d>=1)continue;
       const p=Math.round(255*power*(1-d*d)),id=(k+wrap(i))*4;
       if(p<=data[id])continue;
       data[id]=p;data[id+1]=Math.round(p*(.5+.5*dx));
       data[id+2]=Math.round(p*(.5-.5*dy));data[id+3]=255
     }
   }
 }
 function clear(){
   value.z=0;recent.length=holds.length=0;
   oldX=oldY=yaw=undefined;until=refresh=clock=contact=0;leg=1;wasMoving=false
 }
 function update(p,theta,dt,bike,grounded=true,running=false){
   const [x,y]=bike?bike.bikePoint:p;
   const turn=bike?bike.yaw:theta;
   let d=Math.hypot(oldX-x,oldY-y);
   if(d>1.6){clear();d=0}
   clock+=dt;
   const first=oldX===undefined||!!bike!==rolling;
   const moved=!first&&d>.005;
   // Re-establish both feet on stopping or landing, even if there
   // are still old prints. The two wheels may land at different times.
   const touching=!grounded?0:!bike?4:(bike.front.gap<=.01?1:0)|(bike.rear.gap<=.01?2:0);
   const change=first||moved||wasMoving||Math.abs(turn-yaw)>.075||touching!==contact;
   if(first||!touching){until=0;d=0}
   if(change){
     holds.length=0;
     const s=Math.sin(turn),c=Math.cos(turn);
     if(bike){
       for(const [len,bit] of [[.539,1],[-.519,2]]){
         if(!(touching&bit))continue;
         const count=Math.max(1,Math.ceil(d/.051));
         if(moved&&(contact&bit))for(let i=0;i<count;i++){
           const h=i/count;
           const a=oldX+(x-oldX)*h+len*(Math.sin(yaw)+(s-Math.sin(yaw))*h);
           const b=oldY+(y-oldY)*h+len*(Math.cos(yaw)+(c-Math.cos(yaw))*h);
           add(recent,a,b,s,c,.131,tyreHalfWidth,.99)
         }
         add(holds,x+s*len,y+c*len,s,c,.155,tyreHalfWidth,1)
       }
     }else if(grounded){
       if(moved&&contact===4){
         const dx=(x-oldX)/d,dy=(y-oldY)/d;
         const step=running?.98:.628;
         while(until<=d){
           shoe(recent,oldX+dx*until,oldY+dy*until,dx,dy,leg,.96);
           until+=step;leg=-leg
         }
         until-=d;
         shoe(holds,x,y,dx,dy,-leg,.69)
       }else{
         shoe(holds,x,y,s,c,1,.96);shoe(holds,x,y,s,c,-1,.96)
       }
     }
     oldX=x;oldY=y;yaw=turn;rolling=!!bike;wasMoving=moved;contact=touching
   }
   refresh+=dt;
   if(!recent.length&&!holds.length){value.z=0;return false}
   if(!change&&(!recent.length||refresh<1/36))return recent.length>0;
   refresh=0;
   recent=recent.filter(a=>clock-a.time<lifetime&&Math.max(Math.abs(a.x-x),Math.abs(a.y-y))<reach);
   value.set(x,-y,recent.length||holds.length?1:0);
   if(value.z){
     data.fill(0);
     for(const a of recent){
       const t=1-(clock-a.time)/lifetime;
       stamp(a,a.pressure*t*t*(3-2*t))
     }
     for(const a of holds)stamp(a,a.pressure);
     tex.needsUpdate=true
   }
   return recent.length>0
 }
 return {value,track,update,clear}
}

export const trailShader=`
uniform vec3 grassStep;
uniform sampler2D pressureField;
vec3 traceAt(vec2 world){
 vec2 d=abs(world-grassStep.xy);
 if(grassStep.z<.5||max(d.x,d.y)>5.98)return vec3(0.);
 vec3 field=texture2D(pressureField,world/12.).rgb;
 return vec3(field.r,field.gb*2.-field.rr)*(1.-smoothstep(5.38,5.96,max(d.x,d.y)));
}
`;
export function bindTrail(scene,shader){
 shader.uniforms.grassStep=grassContact(scene);
 shader.uniforms.pressureField=shader.uniforms.grassStep.track
}
