import {xin,data,d2,lerpXY} from './places.js';
import {spatialIndex} from './solids.js';

const {home,yard,store,court,six,college,reform,gate,platform,frame}=xin;
const {nodes}=data.network;
export const {lookout}=xin;
const end=lookout.center;
// Top of the former staircase joins the single-storey B04 roof. The outer
// edge is just inside the street-side wall, not at the head of the steps.
export const terrace={left:-7.05,right:9.18,front:-4.46,edge:-19.47,h:3.84};
export function onLookout(p){
 if(Math.abs(p[0]-end[0])>25||Math.abs(p[1]-end[1])>25)return false;
 const [u,v]=lookout.local(p);
 return v>=terrace.edge&&v<=1.75&&(v<=terrace.front?
   u>=terrace.left&&u<=terrace.right:Math.abs(u)<2.56)
}
export const deckRails=[
 [terrace.left,terrace.edge,terrace.right,terrace.edge],
 [terrace.left,terrace.edge,terrace.left,terrace.front],
 [terrace.right,terrace.edge,terrace.right,terrace.front],
 [terrace.left,terrace.front,-2.49,terrace.front],[2.49,terrace.front,terrace.right,terrace.front]
];
export const promenade=xin.guiFront.facade;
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
 [lookout,5.12,1.75,24,.335,terrace.h]
].map(([face,w,d,n,t,h])=>({face,w,d,n,t,h,foot:d+n*t,back:face===lookout?terrace.front:0}));
for(const {face,w,foot,back,d} of stoops){
 clear(face,0,(foot+back)/2,w+1.8,foot-back+3);
 if(face===yard){
   clear(yard,0,17,20.2,37);
   for(const s of [-1,1])box(yard,s*6.37,d-.12,6.76,.29)
 }else if(face===lookout){
   clear(face,1,-12,19,17);
   for(const [a,b,c,e] of deckRails)box(face,(a+c)/2,(b+e)/2,Math.abs(c-a)+.1,Math.abs(b-e)+.1);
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
 ...court.map(f=>[f,5.05,1.65,3.61])
];
const near=([x,y])=>x< -220&&x> -450&&y< -47&&y> -244;
export function xinLevel(p,feet=false){
 if(!near(p))return 0;
 if(onLookout(p))return terrace.h;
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
 [[78,407,79,80],5.68],[[417,79],5.82],
 [[163,408,411,409,164],4.65],
 [[287,403,280,279],5.8],[[280,402,281,282,283,284,285],4.98],
 [[82,289,290,291,406,292,293,294,295,296,297,87],3.67,'slabs'],
 [[81,288],4.22]
];
for(const [ids,width] of roadLines){
 for(let i=1;i<ids.length;i++){
   const a=nodes[ids[i-1]],b=nodes[ids[i]];
   reserved.box(lerpXY(a,b,.5),Math.atan2(b[1]-a[1],b[0]-a[0]),d2(a,b)+width,width+2.1)
 }
}
// Trim the two mapped carriageways to the view from B04. Reserve the same
// footprints for the asphalt and tree exclusion, including the narrow median.
export const lookoutRoads=[];
for(const [kind,points] of data.context.roads){
 if(kind!=='primary')continue;
 for(let i=1;i<points.length;i++){
   const a=points[i-1],b=points[i],len=d2(a,b);
   const [x,y]=lookout.local(a),[u,v]=lookout.local(b);
   if(Math.min(x,u)>65||Math.max(x,u)<-69||Math.abs(u-x)<1||Math.max(y,v)>-36||Math.min(y,v)<-56)continue;
   const face=frame(a,Math.atan2(b[1]-a[1],b[0]-a[0]));
   const l=(-69-x)/(u-x)*len,r=(65-x)/(u-x)*len;
   const from=Math.max(0,Math.min(l,r)),to=Math.min(len,Math.max(l,r));
   if(from>=to)continue;
   lookoutRoads.push({face,from,to,radius:5.87});
   clear(face,(from+to)/2,0,to-from+2,14.6)
 }
}
// Low curb along the parcel, high wall and trees behind the camera's turning radius.
export const gardenEdge=frame(gate.at(9.46,2.2),gate.az-Math.PI/2-.016);
clear(gardenEdge,31,-2.7,62,5.6);
box(gardenEdge,31,-5.03,62,.32);
export const brickLanes=[
 [-30.9,3.1,35.28,13.44],[-30.22,33.76,35.44,43.91]
];
for(const [a,b,c,d] of brickLanes)clear(home,(a+c)/2,(b+d)/2,c-a+10,19.1);
clear(yard,-4,27,49,23);
clear(gate,0,12.2,16,42);
clear(platform,0,6.4,19,15);
clear(promenade,1.4,7.6,49,16);
clear(xin.parcel,0,1.5,10.5,7.5);
clear(xin.sign,-4.45,12.26,24.32,26.77);
export const lockers=[
 [frame(gate.at(-4.79,8.45),gate.az+Math.PI/2),4.85,'#f5f3e8'],
 [frame(gate.at(-4.79,4.84),gate.az+Math.PI/2),2.26,'#e8af29'],
 [frame(gate.at(-5.43,3.46),gate.az),1.01,'#eab727']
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
 [home,20.16,35.14,11.36,1.98,'bikes'],
 [home,19.98,33.91,15.1,.21,'rack'],
 [home,-16.14,42.66,10.63,1.88,'bikes'],
 [home,-14.88,43.66,14.57,.18,'rack'],
 [yard,-5.63,24.44,6.8,1.78,'bikes'],
 [yard,5.42,24.25,5.9,1.78,'bikes'],
 [store,-1.12,3.13,.71,3.6,'baskets'],
 [college,-6.33,1.54,1.83,.72,'bins'],
 [gate,-10.38,43.18,2.4,1.7,'stone']
];
for(const [f,u,v,w,d] of furnishings){box(f,u,v,w,d);clear(f,u,v,w+1.3,d+1.3)}
for(const s of [-1,1]){
 box(platform,s*2.73,2.53,.19,.19);
 box(yard,s*5.43,15.24,3.82,3.93)
}
export const xinGrove=[];
function grove(f,u,v,r,h,evergreen=true,clearStem=0){
 xinGrove.push([...f.at(u,v),r,h,evergreen?'evergreen':'ginkgo',clearStem])
}
for(const s of [-1,1])grove(yard,5.43*s,15.24,5.28,14.17);
for(const u of [-25,-18.8,-11,-4,3,10,17.5,24,30.4])grove(home,u,15.32,2.9,8.43,u%2!==0);
for(const u of [-26.3,-11.02,8,14.3,21.7,27.6])grove(home,u,2.28,3.26,10.2,u<10||u>24);
for(const u of [-26.08,-19.2,-12.6,-5.35,1.1,7.29,14.8,21.1,27.9,32.84]){
 if(u<32)grove(home,u,45.17,4.35,11.48,u!==7.29);
 if(Math.abs(u)>5)grove(home,u-.75,32.65,u===32.84?5.13:4.71,11.86)
}
for(const [u,v] of [[-27,25.5],[-21,26],[-14,26.84],[-8,28.8],[6,31.35],[12.56,33.54],[23.32,33.75]])grove(yard,u,v,3.88,9.95);
for(const [u,v] of [[-13.8,32],[-13.63,40.23],[-11.47,46.12]])grove(gate,u,v,4.46,11.9);
// The canopy starts above eye and chase-camera height. A trunk alone
// doesn't describe the sightline when the camera swings over the verge.
for(let i=0;i<13;i++)grove(gardenEdge,3.53+i*4.42,-5.94,2.38+(i%3)*.25,7.18+Math.cos(i*8)*.44,true,2.98);
for(const u of [-17.3,-9.78,8.84,15])grove(college,u,1.1,2.73,8.9);
for(const u of [-22.75,-12.03,-7.12,8.61,17.7,25.45])grove(six,u,1.52,2.68,8.88,u<8);
