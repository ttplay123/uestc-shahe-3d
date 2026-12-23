import {data,places,xin,d2,lerpXY} from './places.js';
import {spatialIndex} from './solids.js';

// Standing in the street looking into campus. Positive x points towards
// the worksite, positive z towards the road. The surveyed G03 node is in
// the open pedestrian passage, not in the centre of the motor gates.
const {frame}=xin,{nodes}=data.network;
const main=data.edits.gates.find(g=>g.id==='G03');
export const west=frame(main.center,main.az+Math.PI);
export function run(a,b){
 return {...frame(lerpXY(a,b,.5),Math.atan2(b[1]-a[1],b[0]-a[0])),len:d2(a,b)}
}
// The blue tower is visible both from Xin 3 and from the running track.
// Keep both skins attached to the same return on the mapped L-shaped block.
const officeOutline=data.context.blocks.find(([,r,id])=>id===1342679337)[1][0];
export const officeBlock={
 tower:run(officeOutline[5],officeOutline[4]),depth:23.214,
 podium:run(officeOutline[0],officeOutline[1])
};
const gymRing=places.A38.b.rings[0][0];
export const gymFace=run(gymRing[1],gymRing[14]);
export const sideGate=frame(nodes[348],gymFace.az);
export const nameWall=run(west.at(-38.84,12.97),west.at(-9.2,1.02));
export const gardenWall=run(west.at(-79.7,28.22),sideGate.at(-2.49,0));
// Share the two ends of the existing construction boundary. Neither the
// street fence nor the pedestrian collision polygon needs a guessed join.
const siteRing=data.edits.construction.ring;
const corner=west.local(siteRing.at(-2));
export const hoarding=[[7.94,-1.98],[7.94,-17.4],west.local(siteRing[0])];
export const workFence=[[23.55,.9],[23.55,-2.64],[54.14,-4.37],[54.14,corner[1]],corner];
export const works=[hoarding[0],[12.37,-.34],[12.37,.9],...workFence,hoarding[2],hoarding[1]];
export const footpath=ring=>ring.map(v=>west.at(...v));
export const boothPlan=[[-9.23,-5.74,-2.59,1.02],[1.22,-5.74,2.94,1.02],
 [12.28,-5.74,14,1.02],[17.55,-5.74,23.55,1.02]];
export const outline=(f,x,z,X,Z)=>[f.at(x,z),f.at(X,z),f.at(X,Z),f.at(x,Z)];
export const gatePlan=boothPlan.map(b=>outline(west,...b));
const portal=(f,w,d,id)=>({id,center:f.center,az:f.az,ring:outline(f,-w/2,-d/2,w/2,d/2),width:w,depth:d});
export const westSites=[portal(west,3.8,2.2,'G03'),portal(sideGate,5.3,1.44,'G05')];
export const bollards=[[-7.44,2.18],[-4.19,2.18],[2.14,2.15],[13.15,1.517]];
// Stone balls along the admissions forecourt. This row is on the
// frontage side of the far landing, clear of both stair footpaths.
export const forecourtPosts=Array.from({length:19},(_,i)=>[71.47+i*1.714,-9.34+i*.026]);
export const speedGates=[-2.39,-1.05,1.044];
// nameWall is the chord between two fixed gateposts. The actual plinth
// skews across it. Its front also recedes towards the gym as it rises.
export const monument=run(nameWall.at(-10.74,4.51),nameWall.at(.86,-.69));
const halfStone=monument.len/2;
export const stoneProfile={base:.04,top:2.27,lip:.155,back:-.226,angle:16*Math.PI/180,recess:.041};
export const stoneFace=y=>stoneProfile.lip+(stoneProfile.top-y)*Math.tan(stoneProfile.angle);
export const glassLine=[nameWall.at(-nameWall.len/2,0),monument.at(-halfStone,-.423),
 monument.at(halfStone,-.423),nameWall.at(nameWall.len/2,0)];
export const planterEdge=[glassLine[0],nameWall.at(-15.93,1.88),nameWall.at(-11.49,6.43),
 monument.at(-halfStone-.89,2.05),monument.at(halfStone+.06,2.05),
 nameWall.at(13.94,1.65),west.at(-9.23,1.91),glassLine.at(-1)];
export const forecourtGarden=[...planterEdge,...glassLine.slice(1,-1).reverse()];
// q, campus kerb, planted median centre, Xinyuan kerb. The street bends
// under the deck. Its far edge meets the existing Guiyuan and gate pavements.
export const streetSections=[
 [-38.41,22.85,36.82,51.36],[-23,17.02,30.86,43.02],[-9,12.97,26.34,39.08],
 [0,11.01,24.48,38.17],[15,8.15,21.91,35.68],[32,5.85,19.04,32.8],
 [47,4.16,16.42,30.04],[59,3.04,14.92,28.05],[67,2.39,14.41,27.93],
 [74,3.19,15.31,28.22],[82,6.07,16.38,28.77],[99,5.12,16.66,28.91],[135,4.85,16.93,29.01]
];
export function streetLine(x,i=1){
 for(let k=1;k<streetSections.length;k++){
   const a=streetSections[k-1],b=streetSections[k];
   if(x<=b[0])return a[i]+(b[i]-a[i])*(x-a[0])/(b[0]-a[0])
 }
 return streetSections.at(-1)[i]
}
// Between the two school-side landings the pavement goes all the way
// around the stair stringers. End the playable frontage at a visible
// rail, rather than at the old rectangular footway around node 441.
const block=data.context.blocks.find(b=>b[2]===156130929)[1][0];
export const admissionsFace=run(block[3],block[2]);
const stepEnd=west.local(admissionsFace.at(-admissionsFace.len/2,2.41));
const stepSlope=(west.local(admissionsFace.at(admissionsFace.len/2,2.41))[1]-stepEnd[1])/
 (west.local(admissionsFace.at(admissionsFace.len/2,2.41))[0]-stepEnd[0]);
const stepLine=x=>stepEnd[1]+stepSlope*(x-stepEnd[0]);
export const frontageEnd=92.36;
const worksEnd=workFence[2][0];
const kerb=[32,47,59,67,74,82,frontageEnd].map(x=>[x,streetLine(x)-.012]);
export const pavementRails=[];
function rails(kind,pts){
 for(let i=1;i<pts.length;i++){
   const a=west.at(...pts[i-1]),b=west.at(...pts[i]);
   pavementRails.push({a,b,face:run(a,b),kind})
 }
}
rails('road',kerb);
rails('end',[[frontageEnd,stepLine(frontageEnd)],kerb.at(-1)]);
rails('return',[[worksEnd,stepEnd[1]],stepEnd]);
export const forecourtBeds=[67.31,82.64,98.26].map(x=>[x,-13.71+(x-57.8)*.012]);
export const forecourtBins=[[72.62,-12.06],[88.31,-12.06]];
export const forecourtLights=[[55.99,-10.42],[94.22,-8.07]];
// The kerb wraps the tree at the short flight. Taper the outside end
// into the kerb, leaving room to pass between the trunk and the stairs.
export const bridgeTreePit=footpath([[26.92,6.31],[26.96,5.21],[27.46,4.696],
 [28.42,4.568],[28.94,4.93],[30.49,6.013]]);
export function bySchoolBridge(p){
 if(p[0]<-227||p[0]>-172||p[1]>-132||p[1]<-205)return false;
 const [x,z]=west.local(p);
 return x>30.5&&x<frontageEnd&&z>=stepLine(x)&&z<=streetLine(x)
}
export const gateTrees=[
 [-14,-5.39,4.86,13.41,'evergreen'],[-8.82,-11.96,4.77,12.33,'evergreen'],
 [-8.34,-22.3,4.96,13.9,'evergreen'],[-26.07,4.61,2.28,11.44],
 [-47.13,12.69,4.28,11.91,'evergreen'],[-51.94,14.34,4.03,12.71,'evergreen'],
 [28.14,5.14,4.89,12.82,'evergreen'],[28.54,-9.09,4.64,13.93,'evergreen'],
 [47.63,-9.08,4.68,13.31,'evergreen'],[49.43,-7.37,3.21,10.28,'evergreen']
].map(([x,z,r,h,k])=>[...west.at(x,z),r,h,k]);
const solids=spatialIndex();
for(const shape of gatePlan)solids.polygon(shape);
solids.polygon(footpath(works));
solids.polygon(footpath([[2.91,-.97],[7.54,-.97],[7.54,-2.1],[12.42,-2.1],[12.42,.31],[2.91,.31]]));
solids.box(west.at(7.932,-2.92),west.az,.817,6.971);
for(const x of [3.42,11.81])solids.box(west.at(x,.471),west.az,.827,.673);
for(const [x,z] of bollards)solids.disc(west.at(x,z),.336);
for(const [x,z] of forecourtPosts)solids.disc(west.at(x,z),.256);
for(const {face} of pavementRails)solids.box(face.center,face.az,face.len+.08,.127);
for(const [x,z] of forecourtBeds)solids.box(west.at(x,z),west.az,3.46,1.02);
for(const [x,z] of forecourtBins)solids.box(west.at(x,z),west.az,.65,.66);
for(const [x,z] of forecourtLights)solids.disc(west.at(x,z),.12);
solids.box(admissionsFace.at(0,1.2),admissionsFace.az,admissionsFace.len,2.42);
for(const x of speedGates)solids.box(west.at(x,-2.22),west.az,.263,1.86);
solids.box(west.at(-3.28,1.53),west.az,.83,.68);
solids.box(west.at(1.75,-3.54),west.az,2.09,4.05);
solids.box(gymFace.at(1,.369),gymFace.az,15.3,.858);
solids.box(gymFace.at(.97,.26),gymFace.az,63.86,.595);
solids.polygon(forecourtGarden);
for(const [i,p] of glassLine.entries())if(i){
 const span=run(glassLine[i-1],p);
 solids.box(span.center,span.az,span.len+.35,.434)
}
solids.box(gardenWall.center,gardenWall.az,gardenWall.len,.23);
for(const s of [-1,1]){
 solids.box(sideGate.at(s*2.39,0),sideGate.az,.59,.89);
}
export const lampSites=[[-41.59,23.48],[-8.1,12.171],[25.93,6.13],[66.55,14.35],[6.54,36.14],[95.13,6.44]];
for(const [x,z] of lampSites)solids.disc(west.at(x,z),.165);
solids.polygon(bridgeTreePit);
solids.box(west.at(-8.12,-17.06),west.az,3.88,16.61);
solids.box(west.at(-14.09,-5.41),west.az,3.56,2.779);
solids.box(west.at(-26.03,4.71),west.az,2.79,2.174);
solids.box(gymFace.at(-8.42,20.71),gymFace.az,8.48,3.87);
export const gateBikes=[
 {p:west.at(26.58,-2.12),az:west.az+.027,type:4},
 {p:west.at(28.71,-2.22),az:west.az+.095,type:3}
];
for(const bike of gateBikes)solids.box(bike.p,bike.az,1.77,.546,bike);
export const blockedWest=solids.blocked;
export function westernGround(p,r){
 if(blockedWest(p,r))return false;
 if(p[0]<-313||p[0]>-151||p[1]>-12||p[1]<-223)return;
 const [x,z]=west.local(p);
 // Upper-deck identification remains with bridgeAt. Do not create
 // false floor beside a stair or underneath the route in the tunnel.
 // The old rectangular landing extended a little past the kerb where
 // the street bends. The pedestrian turning area ends at the actual edge.
 if(x>65.46&&x<82&&z>streetLine(x,2)&&z<streetLine(x,3)+r)return false;
 if(x>=-45.9+r&&x<=32.01&&z>=-5.77&&z<streetLine(x)-r)return true;
 if(x>=-47&&x< -7&&z>=0&&z<streetLine(x)-r&&sideGate.local(p)[0]>-5.26+r)return true;
 if(x>32&&x<frontageEnd+3&&z>-19&&z<streetLine(x,2)){
   return x<frontageEnd-r&&z>stepLine(x)+r&&z<streetLine(x)-r
 }
}
export function clearWest(p,pad=0){
 const [x,z]=west.local(p);
 return x< -82-pad||x>115+pad||z< -25-pad||z>streetLine(x,3)+pad
}
export function westCeiling(p){
 const [x,z]=west.local(p);
 return x>=-2.79&&x<=1.41&&z>=-5.94&&z<1.29?2.84:Infinity
}
// Stable objects avoid resetting notice text on every animation frame.
const notices={
 works:{name:'施工专用通道',message:'行人请往左，走体育馆一侧'},
 cars:{name:'车辆通道',message:'请走左侧行人通道'},
 leaving:{name:'车辆通道',message:'请走右侧行人通道'},
 open:{name:'西门',message:'施工期间，此处行人可双向通行'},
 fence:{name:'施工区域',message:'请沿围挡外侧通行'},
 corner:{name:'西门门楼',message:'向左绕过墙角，沿门楼外侧可到行人通道'},
 end:{name:'漫游边界',message:'沿街路段到此为止，可沿桥下人行道返回西门'},
 return:{name:'漫游边界',message:'请沿人行道往天桥或西门方向走'},
 street:{name:'一环路',message:'过街请走天桥'},
 gym:{name:'体育馆',message:'室内场景暂未开放'}
};
export function westNotice(p,heading){
 if(!Number.isFinite(heading)||p[0]>-133||p[0]<-321)return;
 const [x,z]=west.local(p);
 if(x< -15){
   const [u,v]=gymFace.local(p);
   if(v>.36&&v<3.49&&Math.abs(u-1)<6.25&&Math.cos(heading+gymFace.az)>.48)return notices.gym
 }
 const inward=Math.cos(heading+west.az);
 if(x> -46&&x<frontageEnd&&z>streetLine(x)-1.83&&z<streetLine(x)&&inward<-.65)return notices.street;
 if(bySchoolBridge(p)){
   const along=Math.sin(heading+west.az);
   if(x>frontageEnd-2.6&&along>.34)return notices.end;
   if(x>worksEnd&&x<stepEnd[0]+.3&&z<stepEnd[1]+2.38&&inward>.39)return notices.return;
   if(x>=worksEnd&&x<worksEnd+2.36&&z<workFence[2][1]&&along<-.42)return notices.fence;
   if(x<worksEnd&&z<workFence[1][1]-(x-workFence[1][0])*.0566+1.9&&inward>.42)return notices.fence
 }
 if(x< -4.1||x>54||z>4.55||z< -24)return;
 if(x>23.55&&x<26.3&&z> -3&&z<1.45&&Math.sin(heading+west.az)<-.55)return notices.corner;
 if(z>-.1&&z<4.41&&inward>.36){
   if(x>7.6&&x<23.7)return notices.works;
   if(x>2.58&&x<=7.6)return notices.cars;
   if(x> -2.68&&x<1.28)return notices.open
 }
 if(x>2.81&&x<7.62&&z> -4.65&&z<-.65&&inward<-.49)return notices.leaving;
 if(x>23.56&&x<31.88&&z<-.53&&inward>.43)return notices.fence;
 if(z< -4.1&&z> -17.6&&x>5.34&&x<8&&Math.sin(heading+west.az)>.46)return notices.fence
}

// When a shallow approach meets the end of a reader, keep the
// tangential part of the step so the avatar can line up with the gap.
export function gateSlide(p,q,legal){
 const [x,z]=west.local(p);
 if(x< -2.21||x>.81||z>1.55||z< -6.51)return;
 const [u,v]=west.local(q),dx=u-x,dz=v-z;
 if(Math.abs(dz)<Math.abs(dx)*1.7)return;
 const gap=(x<speedGates[1]? -1.719:0)-x;
 if(Math.abs(gap)<.07)return;
 // Advance along the flank first. At a blunt end, side-step by at
 // most one stride. Neither case can skip a post, even at running pace.
 const len=Math.hypot(dx,dz),dir=Math.sign(gap);
 const next=west.at(x+dir*Math.min(Math.abs(gap),.28*len),z+.96*Math.sign(dz)*len);
 if(legal(next))return next;
 return west.at(x+dir*Math.min(Math.abs(gap),.83*len),z)
}
