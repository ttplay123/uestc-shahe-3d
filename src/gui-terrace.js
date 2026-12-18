import {xin} from './places.js';
import {spatialIndex} from './solids.js';

const {facade,wing,start,end,corner}=xin.guiFront;
const bevel=Math.tan((wing.az-facade.az)/2);
const depth=3.98,height=.618,inside=.082;
const left=corner+bevel*depth,right=2.86;
const run=.345,count=4,foot=depth+run*count;
export const apron={facade,wing,start,end,corner,bevel,depth,height,inside,left,right,run,count,foot,transition:3.47};
export const outline=d=>[wing.at(start,d),facade.at(corner+bevel*d,d),facade.at(end,d)];
// Continue under the kerb at both ends of the footway and on the bend.
export const forecourt=[...outline(0),facade.at(end+1.09,0),facade.at(27.49,12.56),
 facade.at(2.01,12.68),facade.at(-.93,13.55),facade.at(-3.83,15.71),
 facade.at(-5.5,19.1),facade.at(-22.32,17.79),wing.at(start-1.31,0)];
export const bays=[
 {face:wing,lo:start,hi:-depth*bevel,posts:[-20.52,-16.2,-12.88,-6.51,-.77]},
 {face:facade,lo:right,hi:end,posts:[right,6.89,11.02,15.11,19.18,23.35]}
];
export const shopfronts=[
 {face:wing,lo:-12.78,hi:-6.66,reach:.66,name:'欣苑里小火锅'},
 {face:wing,lo:-6.34,hi:-.87,reach:.84,name:'南北小味'},
 {face:facade,lo:15.35,hi:22.43,reach:.87,name:'江湖爆炒  铁板食堂'}
];
export const outdoorSeats=[
 ...[-14.42,-11.59,-8.76,-5.93,-3.1].map(u=>[wing,u,2.91,'#c89250']),
 ...[4.37,7.04,9.71,12.38,15.05,17.72,20.39].map(u=>[facade,u,2.91,u<9?'#c5a26a':'#5fabb1'])
];
export const pots=[4.19,6.24,8.27,10.18,12.15,14.18,16.16,18.23,20.22,22.31];
export const cycads=[left-.27,right+.27];

const solids=spatialIndex();
export const guiOutdoorBlocked=solids.blocked;
const box=(f,x,v,w,d)=>solids.box(f.at(x,v),f.az,w,d);
for(const {face,lo,hi,posts} of bays){
 box(face,(lo+hi)/2,depth-.11,hi-lo,.09);
 for(const x of posts)box(face,x,depth-.17,.165,.165)
}
for(const [f,x,z] of outdoorSeats)box(f,x,z,1.544,1.729);
for(const x of pots)box(facade,x,depth+.376,1.35,.53);
for(const x of cycads)solids.disc(facade.at(x,depth+.66),.428);
for(const {face,lo,hi,reach} of shopfronts)box(face,(lo+hi)/2,reach/2,hi-lo,reach);
box(wing,start,depth*.5,.17,depth);
for(const u of [start,start+3.62])box(wing,u,4.633,.491,.444);
box(facade,end,depth*.5,.17,depth);
box(facade,6.214,.235,6.61,.47);
box(facade,12.41,.24,5.84,.48);
box(wing,-16.76,.153,7.57,.305);

// At the mitre, select exactly one of the two local frames. The left-hand
// gallery and the right-hand gallery have a continuous, level walking surface.
export function gallery(p){
 if(Math.abs(p[0]-facade.center[0])>31||Math.abs(p[1]-facade.center[1])>31)return;
 const [u,v]=facade.local(p);
 if(u<corner+v*bevel){
   const [x,z]=wing.local(p);
   if(x>=start&&z>=0&&z<=depth)return {face:wing,x,v:z}
 }else if(u<=end&&v>=0&&v<=depth)return {face:facade,x:u,v}
}
export function patioLevel(p,feet=false){
 if(gallery(p))return height;
 const [x,v]=facade.local(p);
 if(x>left&&x<right&&v>depth&&v<foot){
   const step=(foot-v)/run;
   return height*(feet?Math.ceil(step):step)/count
 }
 // Temporary transition to the existing illustrative hall, without changing
 // the far (street) entrance or presuming its still undocumented floor level.
 if(v<0&&v>-apron.transition&&Math.abs(x)<2.133)return inside+(height-inside)*(1+v/apron.transition);
 return 0
}
export function isCourtWall(a,b){
 const aligned=f=>Math.abs(f.local(a)[1])<.018&&Math.abs(f.local(b)[1])<.018;
 return aligned(facade)||aligned(wing)
}
