import {xin,data,d2,lerpXY} from './places.js';
import {placeBoundary,backFence} from './xin-boundary.js';
import {market,insideMarket} from './market-plan.js';
import {parkingBays,planting,oldTrees,binBay,directionPost,vanBay} from './xin-verges.js';
import {terrace,deckRails,flightLevel,stairFoot,placeNorth,northTrees,doorSteps} from './xin-north-plan.js';
import {spatialIndex} from './solids.js';

const {home,one,two,yard,store,court,six,college,reform,gate,platform,frame,club}=xin;
export const residenceEntries=[home,one,two];
export const endEntries=xin.ends.map((face,i)=>({id:i?'B11':'B08',face,name:i?'欣1、欣2院道尽头':'欣3院道尽头'}));
const {nodes}=data.network;
export {planting};
export const {lookout}=xin;
const end=lookout.center;
export {terrace,deckRails};
export function onLookout(p){
 if(Math.abs(p[0]-end[0])>25||Math.abs(p[1]-end[1])>25)return false;
 const [u,v]=lookout.local(p);
 return v>=terrace.edge&&v<=terrace.top&&(v<=terrace.front?
   u>=terrace.left&&u<=terrace.right:Math.abs(u)<terrace.width/2)
}
export const promenade=xin.guiFront.facade;
export const xinDoors=[
 ['B06',home,2.32,.64],['B10',one,2.32,.64],['B07',two,2.32,.64],
 ['L20',club,2.01,.31],
 ['B03',xin.north.international,2.67,doorSteps.rise*2],['B02',xin.north.four,2.45,0],
 ...court.map(f=>['B05',f,2.28,.81]),
 ['B18',six,2.5,.48],['B12',reform,2.4,.16],
 ['B13',college,3.12,.48]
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
 [store,3.58,5.48,4,.36,market.level],
 [yard,6,20.48,5,.36,.81],
 [lookout,terrace.width,terrace.top,terrace.steps*2,terrace.tread,terrace.h]
].map(([face,w,d,n,t,h])=>({face,w,d,n,t,h,foot:face===lookout?stairFoot:d+n*t,back:face===lookout?terrace.front:0}));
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
for(const {width,face} of xinDoors){
 if(face===home)continue;
 // The dorm glass is recessed behind the top step. Let the foot reach
 // the higher tread before the existing facade clearance stops the body.
 if(face!==xin.north.international)box(face,0,.21,width+.63,.42)
}
for(const {face} of endEntries)box(face,0,.21,3.22,.42);
for(const s of [-1,1]){
 box(reform,3.264*s,2.164,.137,4.356);
 box(reform,1.026*s,1.54,.325,1.494)
}
export const utilityDoor=frame(club.at(3.08,0),club.az);
box(utilityDoor,0,.24,1.94,.48);
box(club,10.756,1.071,5.204,2.194);
// Seats stand clear of the wall. Do not block the pavement in front.
box(club,6.627,.392,2.042,.648);
for(const x of [6.12,6.772])box(club,x,.941,.526,.504);
export const corridor=frame(club.at(1.97,-17.04),club.az-Math.PI/2);
box(corridor,0,.732,16.26,1.506);
// Only the small service spur ends here. The asphalt road behind the palm
// bed stays open all the way to the staff apartments and SF.
export {backFence};
for(const [x,z,X,Z] of backFence)box(club,(x+X)*.5,(z+Z)*.5,Math.abs(x-X)+.159,Math.abs(z-Z)+.159);
clear(club,3.4,1.79,24,9.86);
clear(reform,1.4,6.47,22,16.1);
for(const f of [xin.tea,xin.screen,xin.courtyardStore])box(f,0,.17,f===xin.tea?17.8:9.65,.34);
// The outer glass doors stand open parallel to the walkway.
for(const s of [-1,1])box(store,s*(market.halfDoor+.089),(.32+market.openLeaf)/2,.178,market.openLeaf-.32);
for(const [a,b] of [[-12.46,-market.halfDoor],[market.halfDoor,4.14]])box(store,(a+b)/2,.17,b-a,.34);
clear(store,-4,-7.14,16.6,15.32);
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
 if(insideMarket(...store.local(p)))return market.level;
 const [x,z]=xin.north.international.local(p);
 const {width,foot,tread,rise}=doorSteps;
 if(z>=0&&z<foot&&Math.abs(x)<width/2){
   const n=Math.min(2,(foot-z)/tread);
   return feet?rise*Math.ceil(n):Math.min(rise*n,(width/2-Math.abs(x))*.91)
 }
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
   if(face===lookout)return flightLevel(v,feet);
   const f=Math.min(n,(foot-v)/t);
   if(feet)return h*Math.ceil(f)/n;
   const fixed=face===yard||face===store||residenceEntries.includes(face);
   return Math.min(h*f/n,fixed?h:(w/2-x)*.76)
 }
 return 0
}
export function xinCeiling(p){
 if(!near(p))return Infinity;
 const [a,b]=store.local(p);
 if(insideMarket(a,b))return b>-.6?market.lintel-.29:market.ceiling-.63;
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
 [[287,132],5.8],
 [[78,407,79,xin.clubJunction,80],5.68],[[417,79],5.82],
 [[163,408,411,409,164],4.65],
 [xin.north.drive,5.84],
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
// Adjoining street ribbons must have identical cross-sections at a bend.
// Keep the outer two ends untouched where they meet the west-gate mesh.
export function streetSection(road,t,offset){
 const {face,from}=road,a=face.at(t,0);
 const next=lookoutRoads.find(r=>r!==road&&d2(r.face.at(t===from?r.to:r.from,0),a)<.001);
 if(!next)return face.at(t,offset);
 const angle=(next.face.az+face.az)*.5;
 const reach=offset/Math.cos(angle-face.az);
 return [a[0]+Math.sin(angle)*reach,a[1]-Math.cos(angle)*reach]
}
export const streetRibbon=(road,left,right)=>[
 streetSection(road,road.from,left),streetSection(road,road.to,left),
 streetSection(road,road.to,right),streetSection(road,road.from,right)
];
// Low curb along the parcel, high wall and trees behind the camera's turning radius.
export const {gardenEdge}=xin;
clear(gardenEdge,62,-.21,125,10.17);
placeBoundary(solids);
placeNorth(solids,clear);
// Bay geometry is independent of occupancy. Rotate the solid with the car,
 // including the white sedan facing the gate and the nose-out SUV near SF.
export const parkedCars=[
 [0,'#2e343e',0],[1,'#2475bd',1],[2,'#e8e6e1',2],[4,'#9f3434',1],
 [5,'#414c57',2],[8,'#f0eee9',0,true],[15,'#eeeae1',2]
].map(([bay,color,model,reverse])=>{
 const {u,v,across}=parkingBays[bay];
 const face=frame(gardenEdge.at(u,v),gardenEdge.az+(across?-Math.PI*.5:reverse?Math.PI:0));
 const length=[4.52,3.98,4.61][model];
 box(face,0,0,length,1.89);
 return {u,v,color,model,face,length,bay}
});
box(binBay,0,0,2.02,.78);
box(vanBay,0,0,2.86,1.16);
box(gardenEdge,...directionPost,.09,.09);
for(const {ring} of planting)solids.polygon(ring);
solids.polygon(xin.guiFront.serviceYard.ring);
clear(promenade,33,-1.61,19.4,24.35);
box(promenade,23.89,1.45,.75,1.47);
export const mopeds=[[5.77,-1.24,.086],[8.445,-1.29,-.24]].map(([x,v,a])=>frame(gardenEdge.at(x,v),gardenEdge.az+a));
for(const f of mopeds)box(f,0,0,1.764,.713);
export const edgeLights=[3.04,15.41,32.04,50.53,70.87,91.12];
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
clear(xin.guiFront.hall,-11.7,-31.19,24,8.43);
clear(xin.guiFront.roadside,-24.3,4.58,64.9,10);
clear(xin.parcel,0,1.5,10.5,7.5);
clear(xin.sign,-4.45,12.26,24.32,26.77);
export const lockers=[
 [frame(gate.at(-4.79,11.276),gate.az+Math.PI/2),3.36,'taobao'],
 [frame(gate.at(-4.79,7.761),gate.az+Math.PI/2),3.47,'meituan'],
 [frame(gate.at(-4.115,6.003),gate.az),1.32,'meituan']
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
export const furnishings=[
 [xin.guiFront.hall,-5.96,-30.81,5.48,2.31,'scooters'],
 [xin.guiFront.roadside,-7.13,1.1,1.66,1.32,'bikes'],
 [home,3.81,1.11,1.53,1.15,'vending'],
 [home,-7.22,1.68,3.02,1.25,'bins'],
 [home,.11,12.073,10.9,1.764,'bikes'],
 [home,16.78,4.16,12.48,1.892,'bikes'],
 [home,26.4,4.16,2.394,1.882,'bikes'],
 [home,-18.89,35.262,12.78,1.834,'bikes'],
 [home,21.1,34.061,14.26,.137,'rack'],
 [home,-.02,13.067,13.27,.141,'rack'],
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
 // Five stacks against the left kerb start just behind the top step.
 // Match the red rims (0.605 m) instead of extending over the door mat.
 [store,-1.042,3.887,.606,3.086,'baskets'],
 [college,-6.33,1.54,1.83,.72,'bins'],
 [gate,-10.38,43.18,2.4,1.7,'stone']
];
for(const [f,u,v,w,d] of furnishings){box(f,u,v,w,d);clear(f,u,v,w+1.3,d+1.3)}
box(home,-1.83,1.217,.721,.549);
box(home,1.64,.98,.307,.445);
for(const s of [-1,1]){
 box(store,s*1.575,2.753,.44,5.51);
 box(platform,s*2.73,2.53,.19,.19);
 box(yard,s*5.43,15.24,3.82,3.93)
}
export const xinGrove=[];
function grove(f,u,v,r,h,evergreen=true,clearStem=0){
 xinGrove.push([...f.at(u,v),r,h,evergreen?'evergreen':'ginkgo',clearStem])
}
for(const [x,z,r,h] of northTrees)grove(xin.north.row,x,z,r,h,true,3.13);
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
// Two distinct beds: the tree island at the T junction, and the long
// clipped hedge separating the shop windows from the Guiyuan service spur.
export const marketBeds=[
 [[-32.25,-19.31],[-31.81,-20.12],[-30.78,-20.47],[-24.16,-21.41],[-18.36,-20.30],[-17.51,-19.69],
  [-17.11,-18.71],[-18.27,-11.18],[-18.94,-10.42],[-19.96,-10.07],[-31.73,-11.01],[-32.41,-11.65],[-32.77,-12.62]],
 [[-22.57,-26.98],[-22.04,-26.54],[-10.02,-24.55],[-7.91,-24.53],[-7.91,-28.74],
  [-9.62,-29.31],[-10.34,-32.39],[-11.75,-32.88],[-13.44,-32.22],[-21.96,-28.37],[-22.65,-27.69]]
];
export const awningBeds=[
 [[-11.86,.73],[-2.29,.73],[-2.21,4.932],[-2.754,5.63],[-10.26,5.19],[-11.79,4.51]],
 [[2.173,.71],[4.21,.71],[5.49,1.161],[5.392,4.98],[3.986,5.566],[2.169,5.337]]
];
for(const ring of awningBeds)solids.polygon(ring.map(p=>store.at(...p)));
const H=xin.guiFront.hall;
for(const ring of marketBeds)solids.polygon(ring.map(p=>H.at(...p)));
export const bikeScreen=[[-11.35,-35.41],[-11.35,-32.36],[-2.21,-32.36],[-2.21,-28.86]];
for(let i=1;i<bikeScreen.length;i++){
 const [u,v]=bikeScreen[i-1],[x,z]=bikeScreen[i];
 box(H,(u+x)/2,(v+z)/2,Math.abs(x-u)+.114,Math.abs(z-v)+.114)
}
// The two large crowns are on the road island. The bed across from
// the orange sign has a low hedge and cycads, not a second row of trees.
for(const [u,z,r,h] of [[-28.62,-14.74,4.67,11.23],[-21.78,-17.12,3.93,9.68]])grove(H,u,z,r,h,true,2.47);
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
for(const u of [-25,-18.8,-11,-4,3,10,17.5,24,30.4])grove(home,u,15.32,3.41,9.38,u%2!==0,2.46);
for(const u of [-28.18,-11.02,8,14.3,21.7,27.6])grove(home,u,2.28,4.32,11.26,true,2.91);
for(const u of [-26.08,-19.2,-12.6,-5.35,1.1,7.29,14.8,21.1,27.9,32.84]){
 if(u<32&&(u< -6.4||u>5.5))grove(home,u,45.17,4.35,11.48,u!==7.29);
 if(Math.abs(u-.26)>5.98)grove(home,u-.75,32.65,u===32.84?5.13:4.71,11.86)
}
for(const [u,v] of [[-27,25.08],[-21,26],[-14,26.84],[-8,28.8],[6,31.98],[12.56,32.68]])grove(yard,u,v,3.88,9.95);
// Keep the shifted blue awning clear even from the trailing camera.
grove(store,3.57,3.12,3.38,10.04,true,3.25);
grove(store,-3.68,3.59,3.662,10.98,true,3.01);
for(const [x,v] of [[31.67,1.44],[31.18,19.63],[31.73,25.92],[32.14,50.18],[32.43,57.89],[32.6,62.25]]){
 grove(home,x,v,4.13,10.82+Math.sin(v),true,2.65)
}
for(const [x,v] of [[32.59,15.81],[32.06,1.02],[31.83,56.42]])box(home,x,v,.17,.17);
for(const [x,v,r,h] of oldTrees)grove(promenade,x,v,r,h,true,3.12);
// The canopy starts above eye and chase-camera height. A trunk alone
// doesn't describe the sightline when the camera swings over the verge.
for(let i=0;i<13;i++)grove(gardenEdge,2.57+i*4.74,-4.23,2.637+(i%3)*.23,6.78+Math.cos(i*8)*.57,true,2.98);
for(const [x,v] of [[63.72,-2.85],[68.55,-2.96],[73.8,-3.35],[79.83,-3.78],[84.48,-3.93],
 [89.39,-3.77],[93.95,-3.94],[98.3,-3.56],[102.47,-3.84]])grove(gardenEdge,x,v,3.27,9.14+Math.sin(x),true,2.95);
for(const u of [-17.3,-9.78,8.84,15])grove(college,u,u>0?.66:.94,2.73,8.9,true,2.56);
for(const u of [-22.75,-12.03,-7.12,8.61,17.7,25.45])grove(six,u,u<0?1.52:.89,2.68,8.88,u<8,2.67);
