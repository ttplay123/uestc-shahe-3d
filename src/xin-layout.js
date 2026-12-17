import {xin,data,d2,lerpXY} from './places.js';
import {spatialIndex} from './solids.js';

const {home,yard,store,court,six,college,reform,gate,platform,frame}=xin;
const {nodes}=data.network;
const end=nodes[286],spur=nodes[287];
export const lookout=frame(end,Math.atan2(end[1]-spur[1],end[0]-spur[0])-Math.PI/2);
export const promenade=frame(data.edits.gui.court.center,data.edits.gui.court.az);
export const xinDoors=[
 ['B06',home,2.32,.64],
 ...court.map(f=>['B05',f,2.28,.81]),
 ['B18',six,2.5,.48],['B12',reform,2.4,.48],
 ['B13',college,3.12,.48],['L02',store,2.45,.64]
].map(([id,face,width,base])=>({id,face,width,base}));

const solids=spatialIndex(),reserved=spatialIndex();
const box=(f,u,v,w,d)=>solids.box(f.at(u,v),f.az,w,d);
const clear=(f,u,v,w,d)=>reserved.box(f.at(u,v),f.az,w,d);
export const xinBlocked=solids.blocked;
export const inXinRoad=reserved.blocked;

// One source of dimensions for tread geometry, foot contact, rails and camera.
export const stoops=[
 [home,10.3,2.51,4,.36,.64],
 [six,7.1,1.94,3,.36,.48],
 [reform,6.4,1.85,3,.36,.48],
 [college,9.6,2.15,3,.36,.48],
 [platform,5.84,2.57,3,.36,.48],
 [store,3.58,5.48,4,.36,.64],
 [yard,6,20.48,5,.36,.81],
 [lookout,5.12,1.75,24,.335,3.84]
].map(([face,w,d,n,t,h])=>({face,w,d,n,t,h,foot:d+n*t,back:face===lookout?-1.92:0}));
for(const {face,w,foot,back,d} of stoops){
 clear(face,0,(foot+back)/2,w+1.8,foot-back+3);
 if(face===yard){
   clear(yard,0,17,20.2,37);
   for(const s of [-1,1])box(yard,s*6.37,d-.12,6.76,.29)
 }else if(face===lookout){
   box(face,0,back+.04,w,.17);
   for(const s of [-1,1])box(face,s*(w/2-.05),(back+foot)/2,.15,foot-back)
 }else if(face===home||face===store){
   for(const s of [-1,1])box(face,s*(w/2-.08),foot/2,.18,foot)
 }
}
for(const {width,face} of xinDoors)box(face,0,.21,width+.63,.42);
for(const f of [xin.tea,xin.screen,xin.courtyardStore,store])box(f,0,.17,f===store?16.4:f===xin.tea?17.8:9.65,.34);
export const shelters=[
 [home,10.6,2.94,3.41],[six,7.5,2.45,3.09],[reform,6.9,2.42,3.07],
 [college,10.3,3.11,3.58],[platform,5.99,3,3.5],[store,3.68,5.62,3.34],
 ...court.map(f=>[f,5.05,1.65,3.61]),
 [promenade,27.96,2.62,3.27]
];
const near=([x,y])=>x< -220&&x> -450&&y< -47&&y> -244;
export function xinLevel(p,feet=false){
 if(!near(p))return 0;
 for(const {face,w,d,n,t,h,foot,back} of stoops){
   const [u,v]=face.local(p);
   if(v<back||v>=foot)continue;
   const x=Math.abs(u);
   if(face===yard&&v<=d){if(x<9.85)return h;continue}
   if(x>=w/2)continue;
   const f=Math.min(n,(foot-v)/t);
   if(feet)return h*Math.ceil(f)/n;
   const fixed=face===yard||face===store||face===home||face===lookout;
   return Math.min(h*f/n,fixed?h:(w/2-x)*.76)
 }
 return 0
}
export function xinCeiling(p){
 if(!near(p))return Infinity;
 for(const [face,w,d,h] of shelters){
   const [u,v]=face.local(p);
   if(Math.abs(u)<w/2+.2&&v>=-.2&&v<=d+.2)return h-.17
 }
 const [u,v]=gate.local(p);
 if(Math.abs(Math.abs(u)-4.34)<1.6&&Math.abs(v)<2.26)return 2.35;
 return Infinity
}
export const roadLines=[
 [[132,362,90,xin.storeJunction,78,89,88,87,86,85,84,83,xin.facultyJunction,82,81,xin.bend,77],5.9],
 [[75,76,77,432,data.network.anchors.B18,data.network.anchors.L06,300,410,163,417],5.82],
 [[100,xin.lead,xin.bend],4.8],[[76,100],4.4],
 [[287,132],5.8],[[287,286],5.25],
 [[78,407],5.68],[[90,405],5.67],[[82,289,290,291,406,292],3.67],
 [[81,288],4.22]
];
for(const [ids,width] of roadLines){
 for(let i=1;i<ids.length;i++){
   const a=nodes[ids[i-1]],b=nodes[ids[i]];
   reserved.box(lerpXY(a,b,.5),Math.atan2(b[1]-a[1],b[0]-a[0]),d2(a,b)+width,width+2.1)
 }
}
clear(home,0,8.6,78,19.1);
clear(yard,-4,27,49,23);
clear(gate,0,12.2,16,42);
clear(platform,0,6.4,19,15);
clear(promenade,0,4.5,32,10);
clear(xin.parcel,0,1.5,10.5,7.5);
clear(xin.sign,-4.45,12.26,24.32,26.77);
export const lockers=[
 [frame(gate.at(-5.03,8.45),gate.az+Math.PI/2),4.85,'#f5f3e8'],
 [frame(gate.at(-5.03,4.84),gate.az+Math.PI/2),2.26,'#e8af29'],
 [frame(gate.at(-5.91,3.62),gate.az),1.73,'#eab727']
];
for(const [f,w] of lockers)box(f,0,-.34,w,.72);
export const gatePosts=[];
for(const s of [-1,1]){
 for(const u of [3.02,5.66]){
   for(const v of [-1.8,1.8]){
     gatePosts.push([u*s,v]);box(gate,u*s,v,.115,.115)
   }
 }
 box(gate,s*5.71,0,.09,3.65);
 box(gate,s*2.91,0,.33,.52)
}
box(gate,7.66,-.3,3.87,.34);
box(gate,12.2,-1.8,10.6,5.72);
box(gate,29,-2,23.2,6.27);
box(gate,23.7,-9.28,3.02,1.47);
box(xin.parcel,-30,-1.76,83.8,.32);
export const furnishings=[
 [home,3.81,1.11,1.53,1.15,'vending'],
 [home,-7.22,1.68,3.02,1.25,'bins'],
 [home,-16.21,2.03,8.58,3.22,'bikes'],
 [home,17.1,12.84,13.9,.22,'rack'],
 [yard,-5.63,24.44,6.8,1.78,'bikes'],
 [yard,5.42,24.25,5.9,1.78,'bikes'],
 [store,-1.12,3.13,.71,3.6,'baskets'],
 [college,-6.33,1.54,1.83,.72,'bins'],
 [gate,-10.38,43.18,2.4,1.7,'stone']
];
for(const [f,u,v,w,d] of furnishings){box(f,u,v,w,d);clear(f,u,v,w+1.3,d+1.3)}
export const pots=[-12.8,-10,-7.6,-4.86,5.06,8.01,11.2,13.46];
for(const u of pots)box(promenade,u,2.11,.99,.49);
for(const s of [-1,1]){
 box(promenade,s*9.08,1.89,9.1,.082);
 box(platform,s*2.73,2.53,.19,.19);
 box(yard,s*5.43,15.24,3.82,3.93)
}
export const xinGrove=[];
function grove(f,u,v,r,h,evergreen=true){
 xinGrove.push([...f.at(u,v),r,h,evergreen?'evergreen':'ginkgo'])
}
for(const s of [-1,1])grove(yard,5.43*s,15.24,5.28,14.17);
for(const u of [-25,-18.8,-11,-4,3,10,17.5,24,30.4])grove(home,u,15.32,2.9,8.43,u%2!==0);
for(const u of [-26.3,-11.02,8,14.3,21.7,27.6])grove(home,u,2.28,3.26,10.2,u<10||u>24);
for(const [u,v] of [[-27,25.5],[-21,26],[-14,26.84],[-8,28.8],[6,31.35],[12.56,33.54],[23.32,33.75]])grove(yard,u,v,3.88,9.95);
for(const [u,v] of [[-13.8,32],[-13.63,40.23],[-11.47,46.12]])grove(gate,u,v,4.46,11.9);
for(const u of [-17.3,-9.78,8.84,15])grove(college,u,1.1,2.73,8.9);
for(const u of [-22.75,-12.03,-7.12,8.61,17.7,25.45])grove(six,u,1.52,2.68,8.88,u<8);
