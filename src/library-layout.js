import {basis} from './places.js';
import {porticos,porticoLocal} from './porticos.js';
import {siteLocal,sitePoint,site,rearFlags} from './worksite.js';
import {spatialIndex} from './solids.js';

export const library=porticos.find(p=>p.id==='A58');
export const libraryPoint=basis(library.origin,library.az);
export const localLibrary=p=>porticoLocal(library,p);
export const entrance={rise:.9,front:3.96,steps:6,run:.363,half:15.72};
export const ramp={x:-16.66,width:1.78,top:4.15,foot:15.10};
export const sideDoor={x:48.03,z:39.52,width:5.68,steps:6,run:.36,rise:.89,top:49.07};
// Both long edges of these backless stone slabs are usable. Rendering,
// blocking and sitting must agree even on the side with a lamp post.
export const plazaBenches=[-1,1].map(side=>({
 x:25.67*side,z:31.1,w:3.35,d:.65,floor:.056,h:.48
}));
export const news=[],bikes=[],trees=[],lamps=[],decor=[],rails=[],cases=[];
const solids=spatialIndex();
export const libraryBlocked=solids.blocked;
solids.box(sitePoint(sideDoor.x+.215,sideDoor.z),site.az,.466,sideDoor.width);
const rectangle=(u,v,w,d)=>solids.box(libraryPoint(u,v),library.az,w,d);
for(const x of [ramp.x-ramp.width/2,ramp.x+ramp.width/2]){
 const a=x<ramp.x?1.13:ramp.top;
 rails.push([x,a]);rectangle(x,(a+ramp.foot)/2,.081,ramp.foot-a)
}
for(const u of [-12.928,-7.8,-2.64,2.64,7.8,12.928]){
 rectangle(u,.168,.52,.53)
}
for(const [u,v,w,d] of [[-11.72,1.84,1.48,.86],[-9.7,1.92,1.51,.44],[8.7,1.88,.89,.61],[10.3,1.96,.95,.5],[13.8,1.4,1.2,.46]]){
 cases.push([u,v,w,d]);rectangle(u,v,w,d)
}
for(const {x,z,w,d} of plazaBenches)rectangle(x,z,w,d);
for(const sign of [-1,1]){
 for(const v of [17.8,26.36]){
   news.push([sign*21.9,v]);rectangle(sign*21.9,v,.55,5.04)
 }
 const x=sign*9.76;
 decor.push([x,34.7]);rectangle(x,34.7,8.18,1.29);
 for(const [u,v] of [[14.9,38.42],[25.06,32.54],[30.2,17.7],[9.4,48.95],[25.78,50.16]]){
   const t=[u*sign,v];lamps.push(t);solids.disc(libraryPoint(...t),.128)
 }
 // The avenue owns the ginkgos across the road as far as the corner.
 // Only its continuation into the east planting strip belongs here.
 const group=[[17,37.7,14.7,3.47],[23.3,37.8,15.4,3.81],[30.4,37.68,16.1,3.4]];
 if(sign>0)group.push([23.7,52.1,14.2,3.1],[30.06,52.1,13.3,3.06]);
 for(const [u,v,h,r] of group){
   trees.push([sign*u,v,h,r]);solids.disc(libraryPoint(sign*u,v),.265)
 }
 rectangle(sign*23.84,38,21.7,2.41);
}
export const cedar=[18.85,8.2],cedarRadius=.932;
solids.disc(libraryPoint(...cedar),.45);
for(const [u,v] of [[17.1,10.18],[20.05,9.58],[19,6.98]])solids.disc(libraryPoint(u,v),.17);
solids.disc(libraryPoint(-28.8,23.84),1.21);
solids.box(sitePoint(52.34,41.79),site.az,2.3,2.31);
for(const x of [55.35,56.84])solids.box(sitePoint(x,42.63),site.az,1.36,.71);
function cycle(p,az,type){
 const bike={p,az,type};bikes.push(bike);solids.box(p,az,1.76,.45,bike)
}
for(const [u,v,n] of [[9.4,7.79,8],[16.73,13.71,10],[24.06,14.19,9],[-28.82,13.84,11],[-28.53,16.65,8],[22.97,22.5,6]]){
 for(let i=0;i<n;i++){
   const dir=.99+(i%3)*.12,alt=Math.sin(7*i+v)*.26;
   cycle(libraryPoint(u+.746*i,v+alt),library.az+dir,((i+Math.floor(v))%5))
 }
}
cycle(sitePoint(5.54,.91),site.az-.12,1);
// Leave a walking line between the parked bikes from the bypass
// to the closed iron gate at the end of the flagstones.
export const rearBikes=[];
// The final reverse shot shows two yellow bicycles and a blue one
// parked front wheel in, with the blue one more nearly parallel to the wall.
for(const [x,d,a,type] of [[38.35,43.68,1.451,1],[35.886,45.03,2.625,3],
 [36.22,47.439,2.996,3],[38.23,47.275,.684,2],[40.13,47.235,.579,0],
 [45.274,39.615,1.038,1],[45.149,41.076,.375,0],[45.133,42.574,.538,2]]){
 cycle(libraryPoint(x,-d),library.az+a,type);
 const bike=bikes.at(-1);
 bike.lift=libraryLevel(bike.p)-.042;
 rearBikes.push(bike)
}

// Flats and ramps return independent tread heights for the feet and a continuous eye path.
export function libraryLevel(p,smooth=false){
 if(Math.abs(p[0]-library.origin[0])>84||Math.abs(p[1]-library.origin[1])>84)return 0;
 const [u,v]=localLibrary(p),{rise,run,half,front,steps}=entrance;
 if(u>=ramp.x-ramp.width/2&&u< -half&&v>=1&&v<=ramp.foot)
   return .054+rise*Math.min(1,(ramp.foot-v)/(ramp.foot-ramp.top));
 if(Math.abs(u)<=half&&v>.24&&v<front+run*steps){
   const k=Math.min(steps,(front+run*steps-v)/run);
   return .054+rise*(smooth?k:Math.ceil(k))/steps
 }
 const [x,z]=siteLocal(p),s=sideDoor;
 if(x>=rearFlags[0]&&x<rearFlags[2]&&z>=rearFlags[1]&&z<rearFlags[3])return .049;
 if(Math.abs(z-s.z)<s.width/2&&x>s.x&&x<s.top+s.steps*s.run){
   const k=Math.min(s.steps,(s.top+s.steps*s.run-x)/s.run);
   return .04+s.rise*(smooth?k:Math.ceil(k))/s.steps
 }
 if(Math.abs(u)<31.6&&v>5&&v<41)return .056;
 if(x>=0&&x<14.28&&z> -2.6&&z<29.4||x>11&&x<100&&z>=29.4&&z<36.62)return .043;
 if(x>=68.24&&x<72.12&&z>33.99&&z<57)return .059;
 return 0
}
