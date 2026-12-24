import {south,main,angle,d2} from './places.js';
import {spatialIndex} from './solids.js';

// Shared dimensions for painting the plan, building the meshes and
// sweeping the pedestrian disk. All coordinates are metres from the portico.
const {axis,face,front,first}=south;
const solids=spatialIndex();
export const southBlocked=solids.blocked;
export const avenue={west:-131.28,east:131.32,z:24,half:4.65,corner:5.2,square:33.6};
export const mainDoors=[-15.28,-10.94,-6.46,0,6.46,10.94,15.28];
export const mainPosts=[-18.31,-17.14,-10.32,-3.46,3.46,10.32,17.14,18.31];
export const porchSides=[face(-57.71,-.88),face(58.03,-1.13),
 face(-108.66,-17.78,-Math.PI/2),face(109.02,-16.31,Math.PI/2)];
export const ramp={start:19.46,end:30.75,back:1.17,front:3.53};
export const tower=face(-147.29,18,Math.PI/2),alumni=face(-158.27,41.48,Math.PI/2);
export const monument=face(.94,71.48);
export const gateBallX=[-20.1,-16.43,-12.6,-6.33,-4.37,-1.98,.69,3.28,6.07,8.68,14.45,17.03,19.58,22.1,28.65,32.14,34.76];
export const gateGlass=[[-133.5,-19.25,79.72],[34.36,125.72,78.57]];
export const secondGate={l:125.72,r:138.35,z:77.28};
export const gateShutters=[[-11.47,-3.25],[5.12,13.55],[22.24,25.25]];
export const gateCanopy={x:28.25,z:75.67,w:11.91,d:5.28};
export const gateChecks=[25.25,26.93,28.61,30.29,31.97];
export const flags=[],poles=[],cycles=[],mopeds=[],trees=[],supports=[],grates=[],bins=[],cones=[],wayfinders=[];
export const railings=[],pits=[],studs=[],shrubRows=[];
function rect(x,z,w,d){solids.box(main(x,z),angle,w,d)}
function path(f,x,z,u,v,d){
 const p=f.at(x,z),q=f.at(u,v);
 solids.box(f.at((x+u)/2,(z+v)/2),Math.atan2(q[1]-p[1],q[0]-p[0]),d2(p,q),d);
 railings.push({f,x,z,u,v})
}
function tree(x,z,r,h,kind='evergreen',clear=2.2,brace=false,pit=false){
 const p=[...main(x,z),r,h,kind,clear];
 trees.push(p);
 if(brace)supports.push([x,z]);
 if(pit)pits.push([x,z]);
}
function lamp(x,z,flag=false,az=0){
 const f=face(x,z,az);
 poles.push(f);solids.disc(f.center,.128);
 if(flag)flags.push(f)
}
function hedge(x,z,w,d,h){
 shrubRows.push({x,z,w,d,h});rect(x,z,w*.95,d*.86)
}
function cycle(x,z,a,n,scooter=false){
 const p=main(x,z),az=angle+a;
 const vehicle={p,az,type:(n*7+Math.floor(z*3)+300)%6};
 (scooter?mopeds:cycles).push(vehicle);
 solids.box(p,az,scooter?1.78:1.7,scooter?.56:.417,scooter?undefined:vehicle)
}
function bin(x,z,a=0){
 const f=face(x,z,a);bins.push(f);solids.box(f.center,f.az,2.04,.56)
}
function marker(x,z,turn){
 const f=face(x,z,turn);wayfinders.push(f);solids.box(f.center,f.az,.83,.18)
}
for(let i=0;i<6;i++)solids.box(alumni.at(-12.672+i*5.089,3.863),alumni.az,.255,.352);
solids.box(alumni.at(-14.948,-6.107),alumni.az,.301,.352);
solids.box(alumni.at(0,.283),alumni.az,25.96,.561);
solids.box(tower.at(0,.174),tower.az,13.85,.348);
rect(-158.34,25.417,22.276,.792);
for(const x of gateBallX)solids.disc(main(x,78.5),.34);
for(const [a,b,z] of gateGlass)rect((a+b)/2,z,b-a,.48);
for(const [a,b] of gateShutters)rect((a+b)/2,72.31,b-a,.48);
for(const x of gateChecks)rect(x,75.77,.29,1.43);
for(const x of [-1,1])for(const z of [-1,1])rect(gateCanopy.x+x*5.68,gateCanopy.z+z*2.33,.15,.15);
rect(33.201,75.97,2.06,3.29);
rect(14.24,74,1.58,5.81);
rect(0,1.45,37.85,.48);
rect(25.09,3.95,11.23,.81);
for(const f of porchSides){
 solids.box(f.at(0,.121),f.az,4.48,.332);
 for(const s of [-1,1])solids.disc(f.at(s*2.73,3.23),.265)
}
for(const s of [-1,1]){
 // Main building's two front lawns and side gardens.
 hedge(s*46.54,.63,12.35,1.23,.65);
 hedge(s*72.5,.7,18.73,1.36,.78);
 hedge(s*99.5,10.77,9.43,1.11,.53)
}
for(const f of south.arcades){
 const w=f.width;
 for(const s of [-1,1])for(const v of [2.72,f.depth-.4])
   solids.box(f.at(s*(w*.5-.23),v),f.az,.46,.57);
}
for(const s of [-1,1]){
 solids.box(front.at(s*3.62,.37),front.az,.49,.81);
 solids.box(first.at(s*3.87,.06),first.az,.81,1.09);
 solids.box(first.at(s*6.7,.02),first.az,.85,1.01);
}
solids.box(south.returnBay.at(1.156,.011),south.returnBay.az,.863,.671);
solids.box(front.at(0,.145),front.az,6.94,.173);
// Low rails border the short return ramp, outside the main doorway.
path(axis,163.03,7.79,161.36,7.79,.062);
path(axis,161.36,7.79,161.36,4.49,.062);
path(axis,163.03,7.79,163.03,5.6,.062);
hedge(162.99,12.51,1.16,7.48,.98);
hedge(149,-2.13,9.44,1.25,.97);
hedge(112.88,-1.844,5.674,.968,.725);
hedge(138.13,43.12,1.54,4.09,1.14);
hedge(138.19,61.62,1.59,3.61,1.05);

// Preserve a wide diagonal through the forecourt. The first row faces
// the auditorium. Mopeds and individual bikes hug the opposite edge.
for(let j=0;j<4;j++)for(let i=0;i<11+j%2;i++){
 if(j===0&&i<2||j===1&&(i===0||i===11)||j===3&&i>8)continue;
 cycle(154.09+i*.739+.13*(j%2),10.05+j*2.34+.09*Math.sin(i*4+j),-1.29+.14*Math.sin(i+j),i+j)
}
for(let i=0;i<8;i++)cycle(145.4+1.07*i,-.42+.13*Math.cos(i),-1.28+.32*Math.sin(i),i,i%3===1);
for(const [x,z,n] of [[137.8,-14.42,6],[138.36,1.08,3],[138.34,7.72,4],[140.06,14.31,2]]){
 for(let i=0;i<n;i++)cycle(x+.16*Math.sin(i),z+i*.91,-.31+.21*(i%3),i,true)
}
for(const z of [-18.9,-6.14,.35,5.6,13.71])tree(137.7,z,2.34,14.3+Math.sin(z),'plane',2.21,false,true);
tree(137.88,16.39,2.18,13.89,'plane',2.38,false,true);
for(const x of [170.8,177.47,195.65,201.78])tree(x,18.54,2.58,12.3,'evergreen',2.91,false,true);
for(const z of [37.3,46.09,57.96,66.4])tree(124.74,z,2.24,11.61,'evergreen',2.98,z===46.09);
for(const x of [142.81,145.58,148.35,152.75])cones.push([x,18.87]);
for(let i=0;i<8;i++)cycle(174+i*.81,33.702,-1.42+.225*Math.sin(i),i);
for(const [x,z] of [[-6,83.77],[-1.4,83.77],[2.8,83.77],[7.4,83.77],[11.7,83.77],[15.7,83.77],[20,83.77],[32.66,83.77]])cones.push([x,z]);
for(let i=0;i<13;i++)cycle(37.1+i*.764,81.43,-1.18+.12*Math.cos(4*i),i);

// A clear gap at the centre of each retractable post array also leaves
// room for replay of the original road. The west row is flush with the road.
for(const x of [-119.46,119.46])for(let n=-4;n<=4;n++){
 const z=24+n*.993,up=x>0&&Math.abs(n)%2===1;
 studs.push({x,z,up});
 if(up)solids.disc(main(x,z),.124)
}
for(const s of [-1,1]){
 for(let i=0;i<11;i++){
   const x=s*(37.17+7.79*i);
   if(Math.abs(Math.abs(x)-57.98)>2.82)
     tree(x,17.18,1.37+.41*(i%3),8.79+(i%4)*.74,'evergreen',3.6,i===2||i===4||i===6);
   tree(x,30.95,1.48+.35*(i%3),9.81+(i%4)*.52,'evergreen',3.73,i%4===2);
 }
 for(let i=0;i<7;i++)tree(s*(41+12*i),55.8,2.89,10.54,'evergreen',1.6,i%2===1);
 for(let i=0;i<7;i++)tree(s*(46+11*i),74.2,2.24,11.23,'plane',2.52,true);
 for(let i=0;i<5;i++)lamp(s*(40.21+18.73*i),30.13,true,s===1?Math.PI:0);
 for(const x of [34.61,65.84,104.37])for(const z of [19.58,28.42])grates.push([x*s,z]);
 marker(34.63*s,18.06,s*Math.PI/2);
 lamp(s*36.04,38.5);lamp(s*36.04,62.93);
 for(const z of [45.82,64.22])tree(36.98*s,z,2.11,9.24,'evergreen',2)
}
lamp(128.27,32.37,true);
lamp(136.86,17.07,false);
lamp(136.98,-20.82,true);
marker(137.14,-3.74,0);
bin(125.02,-3.25,-Math.PI/2);
for(const z of [-52,-43.5,-31.01,-23.94,-13.17,-6.77,.37,7.75,15.79,34.92,44.73,53.53]){
 // The plaza already has two rows of gingkos down to its south edge.
 tree(-123.23,z,2.74,15.72+1.54*Math.sin(z),'ginkgo',2.19);
 if(z> -5&&Math.abs(z-5.04)>2.31)tree(-139.84,z,2.9,14.87,'ginkgo',2.75);
}
for(const z of [-26.35,-1.06,13.89,41.27])lamp(-123.4,z,true,-Math.PI/2);
for(const z of [-16.39,4.12,16.82,45.22])grates.push([-126.87,z]);
bin(-125.96,-6.39,-Math.PI/2);bin(-137.26,28.04,Math.PI/2);
for(let i=0;i<6;i++)cycle(-152.77,36.55+i*.89,Math.PI+.09*Math.sin(i),i);
for(const z of [32.81,45.74,51.34])tree(-150.37,z,3.39,9.12,'evergreen',1.04);
for(const [x,z,h] of [[-142.64,22.1,7.23],[-143.95,19.82,6.84],[-143.43,17.42,6.35]])
   tree(x,z,1.216,h,'palm',1.5);
for(const [x,z] of [[-145.2,9.15],[-141.12,9.46],[-149.32,26.52]])tree(x,z,2.6,7.48,'evergreen',1.26);
for(const [x,z] of [[-69,7.32],[68.3,7.87],[77.05,8.22],[85.51,9.34],[-80.5,8.33],[-90.78,13.61]])tree(x,z,3.52,12.12,'plane',2.2);
for(let i=0;i<5;i++)cycle(62.8+.87*i,15.31,-1.54+i*.062,i);

// The high sign and alumni windows are separate from the two old
// POI entrances. Only replace surfaces visible from the T-junction.
export function cornerWall(id,p){
 if(id!=='A62'&&id!=='A66')return false;
 const [x,z]=axis.local(p);
 return id==='A62'?x> -170.38&&z>11.71:x> -161.75&&z>28&&z<54
}

const closedDrive={name:'南校门',message:'伸缩门常闭，请走高石墙旁的行人通道'};
const closedSecond={name:'南二门',message:'此处封闭，请沿一教门前道路返回'};
const southEdge={name:'南校门',message:'前方是建设北路，步行漫游到校门外沿为止'};
export function southNotice(p,heading){
 if(!Number.isFinite(heading)||p[0]< -25||p[1]> -184)return;
 const [x,z]=axis.local(p);
 if(Math.cos(heading+angle)>=-.36)return;
 if(z>68.95&&z<72.55&&gateShutters.some(([a,b])=>x>a-.33&&x<b+.33))return closedDrive;
 if(z>secondGate.z-3.26&&z<secondGate.z+.2&&x>secondGate.l-.48&&x<secondGate.r+.48)return closedSecond;
 if(x> -133.5&&x<125.72&&z>(x>34.36?76.3:77.51)&&z<81.87)
   return southEdge
}

// Exclude the old scatter (and its automatic service-road lamps) only in
// the redrawn area. Do not disturb the library court or the north garden.
export function southZone(p,r=0){
 const [x,z]=axis.local(p);
 return x>=-158-r&&x<=138+r&&z>=-3-r&&z<=86+r||
    x>=-142-r&&x<=-118+r&&z>=-62-r&&z<0||
    x>118-r&&x<211+r&&z> -47-r&&z<79+r||
    x>=-169-r&&x<=169+r&&z>=80.1-r&&z<110.16+r
}
export function firstLanding(p,r){
 const [u,v]=first.local(p);
 if(u< -7.6&&u>=-12.06&&v< -3&&v> -12.53){
   const [x,z]=south.returnBay.local(p);
   if(z< -3.24||z>.6)return;
   return x> -1.04+r&&x<7.37-r&&z> -2.83+r
 }
 // The measured front wall is a little skew to the step nosings. Overlap
 // the old wall buffer across its entire width, including both end treads.
 if(v< -4.2||v>1||Math.abs(u)>=6.72-r)return;
 return v> -3.32+r
}
export function southLevel(p,steps){
 const [x,z]=axis.local(p);
 if(x< -19.46&&x> -21.68&&z>=.78&&z<=4.5){
   const n=(x+21.68)/.37;
   return (steps?Math.ceil(n):n)*.15
 }
 if(x>=ramp.start&&x<=ramp.end&&z>=ramp.back&&z<=ramp.front)
   return .9*(ramp.end-x)/(ramp.end-ramp.start);
 if(x>136&&x<144&&z>44&&z<60){
   const [u,v]=first.local(p);
   if(Math.abs(u)<6.72&&v>=-3.6&&v<1.74){
     const n=Math.min(6,(1.74-v)/.355);
     return (steps?Math.ceil(n):n)*.15
   }
 }
 return 0
}
export function southCeiling(p){
 const [x,z]=axis.local(p);
 if(x< -153.92&&x> -158.4&&z>28.35&&z<54.55)return 3.071;
 if(x< -154.59&&x> -164.78&&z>=54.55&&z<56.89)return 3.07;
 if(x>142.95&&x<151.73&&z>40.47&&z<43.54)return 4.063;
 if(x>137&&x<144&&z>44.96&&z<59.12)return 4.21;
 if(x>154&&x<165&&z>-4&&z<7){
   const [u,v]=front.local(p);
   if(Math.abs(u)<7.32&&v<3.14)return 4.44
 }
 if(x>21.94&&x<34.44&&z>72.7&&z<78.71)return 2.65;
 for(const f of south.arcades){
   if(Math.abs(p[0]-f.center[0])>12||Math.abs(p[1]-f.center[1])>12)continue;
   const [u,v]=f.local(p);
   if(Math.abs(u)<f.width/2&&v<=f.depth&&v>=0)return 3.64
 }
 return Infinity
}
