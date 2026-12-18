import {xin,data,d2,lerpXY} from './places.js';
import {spatialIndex} from './solids.js';

const {home,one,two,yard,store,court,six,college,reform,gate,platform,frame,club}=xin;
export const residenceEntries=[home,one,two];
export const endEntries=xin.ends.map((face,i)=>({id:i?'B11':'B08',face,name:i?'欣1、欣2院道尽头':'欣3院道尽头'}));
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
 ['B06',home,2.32,.64],['B10',one,2.32,.64],['B07',two,2.32,.64],
 ['L20',club,2.01,.31],
 ...court.map(f=>['B05',f,2.28,.81]),
 ['B18',six,2.5,.48],['B12',reform,2.4,.16],
 ['B13',college,3.12,.48],['L02',store,2.45,.64]
].map(([id,face,width,base])=>({id,face,width,base}));

const solids=spatialIndex(),reserved=spatialIndex();
const box=(f,u,v,w,d)=>solids.box(f.at(u,v),f.az,w,d);
const clear=(f,u,v,w,d)=>reserved.box(f.at(u,v),f.az,w,d);
export const xinBlocked=solids.blocked;
export const inXinRoad=reserved.blocked;

// One source of dimensions for tread geometry, foot contact, rails and camera.
export const stoops=[
 ...residenceEntries.map(f=>[f,10.3,2.51,4,.36,.64]),
 ...xin.ends.map(f=>[f,4.2,1.24,1,.294,.149]),
 [club,3.94,2.07,2,.327,.31],
 [six,7.1,1.94,3,.36,.48],
 [reform,7.04,2.714,1,.36,.16],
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
 }else if(residenceEntries.includes(face)||face===store){
   for(const s of [-1,1])box(face,s*(w/2-.08),foot/2,.18,foot)
 }
}
for(const {width,face} of xinDoors)box(face,0,.21,width+.63,.42);
for(const {face} of endEntries)box(face,0,.21,3.22,.42);
for(const s of [-1,1]){
 box(reform,3.264*s,2.164,.137,4.356);
 box(reform,1.026*s,1.54,.325,1.494)
}
export const utilityDoor=frame(club.at(3.08,0),club.az);
box(utilityDoor,0,.24,1.94,.48);
box(club,10.756,1.071,5.204,2.194);
box(club,6.627,.794,2.042,1.172);
export const corridor=frame(club.at(1.97,-17.04),club.az-Math.PI/2);
box(corridor,0,.732,16.26,1.506);
// Only the small service spur ends here. The asphalt road behind the palm
// bed stays open all the way to the staff apartments and SF.
export const backFence=[[14.38,.29,14.38,11.68],[14.38,11.68,22.92,11.68],[22.92,11.68,22.95,-27.95]];
for(const [x,z,X,Z] of backFence)box(club,(x+X)*.5,(z+Z)*.5,Math.abs(x-X)+.159,Math.abs(z-Z)+.159);
clear(club,3.4,1.79,24,9.86);
clear(reform,1.4,6.47,22,16.1);
for(const f of [xin.tea,xin.screen,xin.courtyardStore,store])box(f,0,.17,f===store?16.4:f===xin.tea?17.8:9.65,.34);
export const shelters=[
 ...residenceEntries.map(f=>[f,10.6,2.94,3.41]),
 ...xin.ends.map(f=>[f,4.83,1.077,2.98]),
 [club,3.72,1.68,2.94],[six,7.5,2.45,3.09],[reform,7.21,4.22,3.262],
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
   if(face===club&&u>0&&u<=8.11){
     const step=(2.405-v)/.337;
     return .155*Math.max(0,Math.min(2,feet?Math.ceil(step):step))
   }
   const x=Math.abs(u);
   if(face===yard&&v<=d){if(x<9.85)return h;continue}
   if(x>=w/2)continue;
   const f=Math.min(n,(foot-v)/t);
   if(feet)return h*Math.ceil(f)/n;
   const fixed=face===yard||face===store||residenceEntries.includes(face)||face===lookout;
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
 const [x,z]=club.local(p);
 if(x>1.83&&x<13.68&&z>=0&&z<2.24)return 3.065;
 const [u,v]=gate.local(p);
 if(Math.abs(Math.abs(u)-4.34)<1.6&&Math.abs(v)<2.26)return 2.35;
 return Infinity
}
export const roadLines=[
 [[132,362,90,xin.storeJunction,78,89,88,87,86,85,84,83,xin.facultyJunction,82,81,xin.bend,77],5.9],
 [[75,76,77,432,data.network.anchors.B18,data.network.anchors.L06,300,410,163,417],5.82],
 [[100,xin.lead,xin.bend],4.8],[[76,100],4.4],
 [[287,132],5.8],[[287,286],5.25],
 [[78,407,79,xin.clubJunction,80],5.68],[[417,79],5.82],
 [[163,408,411,409,164],4.65],
 [[287,403,280,279],5.8],[[280,402,281,282,283,284,285],4.98],
 [[82,289,290,291,406,292,293,294,295,296,297,87],3.67,'slabs'],
 [[81,288],4.22],
 [data.edits.gui.marketPath,3.13,'slabs']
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
// Parking lies *outside* the walkable lane. Keep the existing break in
// the row by the turning point, including room to swing a chase camera.
export const parkedCars=[
 [12.02,-1.62,'#2e343e',0],[17.32,-1.62,'#2475bd',1],[22.62,-1.62,'#e8e6e1',2],
 [35.6,-1.62,'#9f3434',1],[40.9,-1.62,'#414c57',2],[46.2,-1.62,'#ece9df',0]
].map(([u,v,color,model])=>({u,v,color,model,length:[4.52,3.98,4.61][model]}));
for(const {u,v,length} of parkedCars)box(gardenEdge,u,v,length,1.89);
export const mopeds=[[5.77,-1.24,.086],[8.445,-1.29,-.24]].map(([x,v,a])=>frame(gardenEdge.at(x,v),gardenEdge.az+a));
for(const f of mopeds)box(f,0,0,1.764,.713);
export const edgeLights=[3.04,11.26,34.77,56.25];
for(const x of edgeLights)box(gardenEdge,x,-3.408,.138,.138);
export const brickLanes=[
 [-30.9,3.1,35.28,13.44],[-30.22,33.76,35.44,43.91]
];
for(const [a,b,c,d] of brickLanes)clear(home,(a+c)/2,(b+d)/2,c-a+10,19.1);
clear(yard,-4,27,49,23);
clear(gate,0,12.2,16,42);
clear(platform,0,6.4,19,15);
clear(promenade,1.4,7.6,49,16);
clear(xin.guiFront.hall,1,-23.79,31,16.4);
clear(xin.guiFront.roadside,-24.3,4.58,64.9,10);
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
 [xin.guiFront.hall,-5.96,-30.81,5.48,2.31,'bikes'],
 [xin.guiFront.roadside,-7.13,1.1,1.66,1.32,'bikes'],
 [home,3.81,1.11,1.53,1.15,'vending'],
 [home,-7.22,1.68,3.02,1.25,'bins'],
 [home,-16.21,2.03,8.58,3.22,'bikes'],
 [home,-23.48,2.62,5.67,1.45,'bikes'],[home,-22.26,3.42,10.89,.139,'rack'],
 [home,-19.554,13.09,16.06,.142,'rack'],[home,-20.19,12.12,12.46,1.754,'bikes'],
 [home,-21.1,34.13,14.73,.141,'rack'],[home,16.65,43.849,16.12,.141,'rack'],
 [home,17.235,42.71,15.129,1.93,'bikes'],[home,17.141,2.892,15.97,.128,'rack'],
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
// The landscaped island leaves the gate approach clear on its west side.
export const lawn=[[-5.94,6.21],[-3.72,5.81],[4.34,5.81],[5.15,1.31],[17.72,1.31],[19.77,2.92],
 [20.04,5.86],[18.38,6.99],[9.54,9.36],[.38,11.97],[-1.55,11.94],[-3.14,11.35],[-4.6,9.87]];
export const hedges=[[-3.3,7.55,.86],[-1.22,8.06,1.03],[2.3,7.32,.97],[4.13,7.07,.82],
 [6.3,3.3,1.15],[8.29,3.17,.928],[11.7,6.77,.96],[13.51,6.54,1.01],[16.55,4.71,.93]];
for(const [x,v,r] of hedges)solids.disc(reform.at(x,v),r*.76);
for(const [x,v] of [[-1.512,10.28],[4.47,8.84],[9.67,5.98],[14.63,3.62],[18.56,4.72],[23.46,3.61],[27.83,1.34],[31.36,-.24]]){
 grove(reform,x,v,3.29+Math.abs(x%1),9.9+1.58*Math.sin(91*x),x<10,2.81)
}
box(reform,-5.24,6.81,.182,.182);
box(reform,3.92,6.21,.162,.162);
box(reform,14.54,7.311,.171,.171);
for(const u of [-28,-21.65,-15.06,-8.46,-2.34,4.22,10.66,17.82,23.21,28.2]){
 grove(home,u,61.35,4.235,11.36+Math.sin(u)*.881,true,2.76)
}
export const palms=[[-8.64,-1.23],[-8.17,-5.61],[-6.6,-10.25],[-5.33,-15.11],[-4.08,-19.39],[-2.98,-23.48]];
for(const [x,z] of palms)solids.disc(club.at(x,z),.25);
for(let j=0;j<62;j+=2)solids.disc(club.at(-8.93+j*.109,-j*.436),.52);
box(club,-5.74,.92,7.26,1.04);
export const cycadsByTank=[[-19.453,-2.118,1.081,1.824],
 ...[-5.82,-3.24,-1.1].map(v=>[-17.99+v*.189,v,.86,1.185])];
for(const [x,z,h,size] of cycadsByTank)solids.disc(club.at(x,z),size*.36);
export const homeBushes=[-25.31,-15.1,-12.31,10.81,24.83];
for(const x of homeBushes)solids.disc(home.at(x,15.419),.67);
export const plantFront=frame(club.at(-20.89,-9.333),club.az+Math.PI/2-.244);
box(plantFront,0,0,9.64,4.83);
box(plantFront,0,2.661,10.66,.194);
clear(plantFront,0,.11,14,8.04);
box(club,-22.39,-.261,6.91,.206);
box(club,-17.49,-2.58,.174,3.53);
for(const s of [-1,1])grove(yard,5.43*s,15.24,5.28,14.17);
for(const u of [-25,-18.8,-11,-4,3,10,17.5,24,30.4])grove(home,u,15.32,2.9,8.43,u%2!==0);
for(const u of [-26.3,-11.02,8,14.3,21.7,27.6])grove(home,u,2.28,3.26,10.2,u<10||u>24);
for(const u of [-26.08,-19.2,-12.6,-5.35,1.1,7.29,14.8,21.1,27.9,32.84]){
 if(u<32&&Math.abs(u+.6)>5.21)grove(home,u,45.17,4.35,11.48,u!==7.29);
 if(Math.abs(u-.26)>5.98)grove(home,u-.75,32.65,u===32.84?5.13:4.71,11.86)
}
for(const [u,v] of [[-27,25.5],[-21,26],[-14,26.84],[-8,28.8],[6,31.35],[12.56,33.54],[23.32,33.75]])grove(yard,u,v,3.88,9.95);
for(const [u,v] of [[-13.8,32],[-13.63,40.23],[-11.47,46.12]])grove(gate,u,v,4.46,11.9);
// The canopy starts above eye and chase-camera height. A trunk alone
// doesn't describe the sightline when the camera swings over the verge.
for(let i=0;i<13;i++)grove(gardenEdge,2.57+i*4.74,-4.23,2.637+(i%3)*.23,6.78+Math.cos(i*8)*.57,true,2.98);
for(const u of [-17.3,-9.78,8.84,15])grove(college,u,1.1,2.73,8.9);
for(const u of [-22.75,-12.03,-7.12,8.61,17.7,25.45])grove(six,u,1.52,2.68,8.88,u<8);
