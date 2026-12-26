import {angle,south} from './places.js';
import {smooth} from './motor.js';
import {secondLayer,elevation,localAt} from './teaching-grid.js';
import {firstHall,firstUpper} from './first-plan.js';
import {faculty,wingInfo} from './faculty-plan.js';
import {second} from './second-plan.js';

export {secondLayer};
export const teachingLevels=[faculty,firstHall,firstUpper,second];
const nearby=p=>p[0]>-15&&p[0]<344&&p[1]>-254&&p[1]<-48;
function region(x,z){
 if(x>=-112&&x<=112&&z>=-81.2&&z<=10.52)return faculty;
 if(x>136.6&&x<209){
   if(z>30&&z<64.5)return firstHall;
   if(z>-48&&z<18)return second
 }
}
export const atLevel=(lev,x,z)=>{
 const f=lev.at(x,z);
 return f&&{lev,f,x,z}
};
export function teachingAt(p){
 if(!nearby(p)||p[2]&&p[2]!==secondLayer)return;
 const [x,z]=south.axis.local(p);
 const lev=p[2]?firstUpper:region(x,z);
 return lev&&atLevel(lev,x,z)
}
export function teachingSpace(p,r,cycle=false,ignore){
 if(p[2]===secondLayer){
   const [x,z]=south.axis.local(p);
   return !cycle&&!!firstUpper.at(x,z)&&!firstUpper.blocked([x,z],r,ignore)
 }
 if(p[2]||!nearby(p))return;
 const [x,z]=south.axis.local(p),lev=region(x,z);
 if(!lev)return;
 const pt=[x,z];
 if(lev.blocked(pt,r,ignore))return false;
 if(lev.at(x,z))return !cycle
}
export function teachingHeight(p,feet=false){
 const loc=teachingAt(p);
 if(loc)return elevation(loc.f,loc.x,loc.z,feet)
}
export function teachingSurface(q,h){
 if(h<2.54||q[0]<243||q[0]>342||q[1]<-205||q[1]>-123)return;
 const [x,z]=south.axis.local(q);
 if(x<138||x>208||z<32||z>65)return;
 if(firstHall.at(x,z)?.shaft)return q;
 // Missing surfaces on level two remain tagged, so the outer wall of
 // the floor below can never receive a walker stepping off a landing.
 if(h>3.43)return [q[0],q[1],secondLayer]
}
export function teachingAxis(p){
 const v=teachingAt(p);
 if(v)return angle+(v.f.turn??(v.f.step?v.f.step.a:0))
}
// The outside approach is graded by distance from the opening. This
// also handles the long open colonnades of the second teaching block.
const exits=teachingLevels.flatMap(lev=>lev.doors.filter(d=>!d.internal));
export function teachingApproach(p){
 if(!nearby(p))return 0;
 const loc=teachingAt(p);
 if(loc&&!loc.f.outside)return 1;
 const [x,z]=south.axis.local(p);
 let result=0;
 for(const d of exits){
   if(Math.abs(x-d.x)>7.6||Math.abs(z-d.z)>7.6)continue;
   const [u,v]=localAt(d.x,d.z,d.a,x,z);
   result=Math.max(result,1-smooth(0,4.25,Math.hypot(Math.max(0,Math.abs(u)-d.w/2),v)))
 }
 return result
}
const lintel={bronze:2.776,granite:2.47,brass:2.658,white:2.513,blue:2.495,
 darkGlass:2.47,foyer:2.91,fire:2.47,roll:3.04,dark:2.978};
// Limit the eye and jump beneath the actual lintels and landings. The
// clearance field also protects the camera when crossing on the diagonal.
export function teachingCeiling(p){
 const at=teachingAt(p);
 if(!at)return;
 const {lev,f,x,z}=at;
 let h=f.cap;
 function lower(edge,y){
   if(edge<1.384)h=Math.min(h,y-.104+smooth(.116,1.384,edge)*3.16)
 }
 for(const door of lev.doors){
   if(Math.abs(door.x-x)>6||Math.abs(door.z-z)>6)continue;
   const [u,v]=localAt(door.x,door.z,door.a,x,z);
   lower(Math.max(Math.abs(u)-door.w/2,Math.abs(v)-.24),door.y+lintel[door.type])
 }
 if(lev===faculty&&z< -10&&z> -19){
   const {back,x:X}=wingInfo[x>0?1:0];
   lower(Math.max(Math.abs(x-X)-2.091,Math.abs(z-back-1.684)-.886),2.702)
 }else if(lev===firstHall||lev===firstUpper){
   if(x>198.7&&z>44.1&&z<50.573){
     if(lev===firstUpper||f.shaft&&z<47.39)lower(Math.abs(x-200.975)-.38,8.397);
     if(lev===firstHall&&z>47.39)lower(Math.abs(x-200.975)-.23,3.944)
   }
 }
 return h
}
export function teachingPitch({f,x,z},yaw){
 const s=f.step;
 if(!s||!s.n)return 0;
 const pos=(x-s.x0)*s.c+(z-s.z0)*s.s;
 const dir=Math.sin(yaw+angle)*s.c-Math.cos(yaw+angle)*s.s;
 return Math.min(.416,Math.atan2(s.Y-f.y,s.len))*.87*dir*smooth(0,.58,Math.min(pos,s.len-pos))
}
export function teachingLocation(p){
 const v=teachingAt(p);
 if(v)return v.f.name.startsWith(v.lev.label)?v.f.name:v.lev.label+' · '+v.f.name
}
const signs={
 greatFlight:['主楼楼梯','目前可参观一楼和后花园'],sideFlight:['主楼楼梯','两侧下台阶可到后花园'],
 endFlight:['楼梯','这处楼梯暂未开放'],recess:['二教楼梯','上层暂未开放'],yardStair:['天井楼梯','沿两侧外廊可以绕天井一周'],
 wc:['卫生间','内部暂未开放'],classroom:['教室','教室内部暂未开放'],office:['办公室','请沿一楼走廊参观'],
 lift:['电梯','电梯暂未开放']
};
const signed=new Map(teachingLevels.map(l=>[l,l.objects.filter(o=>signs[o.kind])]));
export function teachingNotice(p,heading){
 if(!Number.isFinite(heading))return;
 const v=teachingAt(p);if(!v||v.f.outside)return;
 const {x,z,lev}=v;
 for(const o of signed.get(lev)){
   if(Math.abs(x-o.x)>6||Math.abs(z-o.z)>6)continue;
   const [u,w]=localAt(o.x,o.z,o.a,x,z);
   const nx=Math.sin(heading+angle+o.a),nz=-Math.cos(heading+angle+o.a);
   const dz=w-Math.sign(w)*o.d/2;
   if(Math.abs(dz)>1.27||Math.abs(u)>o.w/2+.16||nz*Math.sign(w)>-.64||Math.abs(u-nx*dz/nz)>o.w/2+.06)continue;
   const [name,message]=signs[o.kind];return {name,message}
 }
}
