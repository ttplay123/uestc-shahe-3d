import {roofCenter,landing as med} from './medical-plan.js';
import {lanes} from './lane-plan.js';
import {courts} from './racket-plan.js';
import {quad} from './college-plan.js';
import {gates,offset} from './north-grid.js';
import {atLane} from './swim-lane.js';
import {housing,terraceLevel,shelters} from './garden-plan.js';
import {rear} from './rear-plan.js';
import {district as east,regraded,gateParts} from './east-campus-plan.js';

export const districts=[east,rear,housing,quad,courts,lanes];
export const surveyedDoors=districts.flatMap(d=>d.doors);
export function districtBlocked(p,r){
 for(const d of districts)if(d.blocked(p,r))return true;
 return false
}
export function districtLevel(p,foot=false){
 for(const d of districts){
   const y=d.level(p,foot);
   if(y)return y
 }
 return terraceLevel(p,foot)||regraded(p,foot)
}
// Bound the full camera sweep under the lighter secondary roofs too.
// Index the plan rectangles once, since the chase boom samples each
// travelled metre multiple times even on an empty road.
const eaves=new Map(),cell=x=>Math.floor(x/13),key=(x,y)=>x*1024+y;
function roof(f,w,d,y,slope=0){
 const r=Math.hypot(w,d)/2+.16,[x,z]=f.center;
 const cover={f,hw:w*.5+.16,hd:d*.5+.16,y,slope};
 for(let i=cell(x-r);i<=cell(x+r);i++)for(let j=cell(z-r);j<=cell(z+r);j++){
   const id=key(i,j);
   if(!eaves.has(id))eaves.set(id,[]);
   eaves.get(id).push(cover)
 }
}
for(const {f,w,h,porch,style,custom} of surveyedDoors){
 if(!porch||custom)continue;
 roof(offset(f,0,porch/2),w+.41,porch,h+(style==='school'||style==='stone'?3.58:3.121))
}
roof(roofCenter,med.end+med.roof,med.back+med.roof,med.soffit);
roof(gateParts.canopy,2.9,2.9,2.218);
roof(gateParts.shelter,2.29,2.2,2.218);
for(const {f,w,bikes} of shelters)roof(f,w+.148,2.367,bikes?2.463:2.297);
roof(offset(gates.B,0,-1.646),3.64,4.546,3.55-1.646*.169,.169);
roof(offset(gates.C,-3.833,.371),11.236,2.76,2.854,.093);
roof(atLane(18.157,3.797),10.136,1.07,2.953);
roof(atLane(-18.56,18.712,Math.PI),22.784,1.884,3.239);
export function districtCeiling(p){
 const list=eaves.get(key(cell(p[0]),cell(p[1])));
 if(!list)return;
 let cap;
 for(const {f,hw,hd,y,slope} of list){
   const [x,z]=f.local(p);
   if(Math.abs(x)<=hw&&Math.abs(z)<=hd)cap=Math.min(cap??Infinity,y+z*slope)
 }
 return cap
}
export function portalBay(id,pt,level){
 if(level)return false;
 return surveyedDoors.some(d=>{
   if(d.id!==id)return false;
   const [x,z]=d.f.local(pt);
   return Math.abs(x)<d.w/2+1.03&&z<.3&&z> -4.16
 })
}
