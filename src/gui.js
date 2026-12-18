import {basis,data,d2} from './places.js';
import {gallery,patioLevel,guiOutdoorBlocked,apron} from './gui-terrace.js';

const source=data.edits.gui;
const {street,court}=source;
const axis=Math.atan2(street.center[1]-court.center[1],street.center[0]-court.center[0]);
const length=d2(court.center,street.center);
const c=Math.cos(axis),s=Math.sin(axis);
export const gui={...source,axis,length,opening:4.08,lintel:3.39,half:7.65};
const at=basis(court.center,axis);
export const alongGui=(t,x=0)=>at(t,x);
export const guiDoors=[street,court].map(d=>({...d,c:Math.cos(d.az),s:Math.sin(d.az),at:basis(d.center,d.az)}));
export const guiSeats=[];
for(const side of [-1,1])for(let i=0;i<5;i++)guiSeats.push([5.56+i*3.77,side*3.45]);
export const guiPillars=[[7.52,-4.83],[7.52,4.83],[18.83,-4.83],[18.83,4.83]];
export function guiLocal([x,y]){
 const dx=x-court.center[0],dy=y-court.center[1];
 return [dx*c+dy*s,dx*s-dy*c]
}
export function doorLocal(d,[x,y]){
 const dx=x-d.center[0],dy=y-d.center[1];
 return [dx*d.c+dy*d.s,dx*d.s-dy*d.c]
}
const near=([x,y])=>x>=-309&&x<=-249&&y>=-184&&y<=-120;
export function inGui(p){
 if(!near(p))return false;
 const [,x]=guiLocal(p);
 return Math.abs(x)<gui.half&&guiDoors.every(d=>doorLocal(d,p)[1]<=0)
}
export function guiSpace(p,eye){
 if(!near(p))return;
 const r=eye?.16:.42;
 if(guiOutdoorBlocked(p,r))return false;
 const [t,x]=guiLocal(p);
 const [u,v]=doorLocal(guiDoors[0],p),[a,b]=doorLocal(guiDoors[1],p);
 // The street facade lies on the parcel boundary. The apron joins the north bridge stair.
 if(v>0&&v<10.02&&Math.abs(u)<6.26){
   if(Math.abs(Math.abs(u)-3.81)<.21+r&&Math.abs(v-2.32)<.21+r)return false;
   if(v<.52+r)return Math.abs(u)<gui.opening/2-r;
   if(v<.68+r&&Math.abs(u)>gui.opening/2-r)return false;
   return true
 }
 if(b>0){
   if(b<.56+r&&Math.abs(a)<6.9+r)return Math.abs(a)<gui.opening/2-r;
   return
 }
 if(v>0||Math.abs(x)>gui.half)return;
 if(v>-.45-r&&Math.abs(u)>=gui.opening/2-r)return false;
 if(b>-.45-r&&Math.abs(a)>=gui.opening/2-r)return false;
 if(Math.abs(x)>gui.half-.25-r)return false;
 if(Math.abs(x)<1.93)return true;
 for(const [ct,cx] of guiPillars)if(Math.abs(ct-t)<.25+r&&Math.abs(cx-x)<.25+r)return false;
 for(const [ct,cx] of guiSeats)if(Math.abs(ct-t)<1.04+r&&Math.abs(cx-x)<1.01+r)return false;
 if(Math.abs(t-length*.5)<7.48+r&&Math.abs(x)>5.86-r)return false;
 return true
}
export function guiLevel(p,feet=false){
 if(!near(p))return 0;
 const step=patioLevel(p,feet);
 if(step)return step;
 if(inGui(p))return .082;
 const [u,v]=doorLocal(guiDoors[0],p);
 if(v>=0&&v<=3.96&&Math.abs(u)<4.4)return .08;
 return 0
}
export function guiCeiling(p){
 if(!near(p))return Infinity;
 for(const d of guiDoors){
   const [u,v]=doorLocal(d,p);
   if(Math.abs(u)<2.95&&Math.abs(v)<.83)return d.id==='B09'?apron.height+2.4:2.54;
   if(d.id==='L11'&&v>=0&&v<3.1&&Math.abs(u)<4.5)return 2.83
 }
 return gallery(p)?3.74:inGui(p)?3.11:Infinity
}
