import {axis,grid,offset,span,site,uv,limit} from './north-grid.js';
import {spatialIndex} from './solids.js';

// Distances in metres on plates 07 and 10. Positive depth into the shop
// is opposite to the renderer's local z. Use the same furniture schedule
// for geometry, camera sweeps, pedestrian contact and the indoor map.
export const parcel=grid(9.1,311,Math.atan2(-.837,.547));
export const pf=(x,d)=>parcel.at(x,-d);
export const feng=grid(128.45,127);
// Keep the end counter and kitchen back wall beyond the right jamb.
export const counterLine=173.729;
export const frontDoors=[{u:169,w:8},{u:140.85,w:6.5}];
export const stripeDoor={u:142.4,w:2.55};
export const entryY=.396,parcelY=.119;
export const diningTables=[],diningPillars=[],diningWalls=[],stalls=[],drinkCases=[];
export const racks=[],piles=[],stationWalls=[],shopFronts=[1.3,11];
const inside=spatialIndex(3.6),street=spatialIndex(6),tables=spatialIndex(3.6);
export const roomBoxes={feng:[],parcel:[]};
function fitF(u,v,w,d,kind){
 (kind==='table'?tables:inside).box(site(u,v),axis,w,d);
 roomBoxes.feng.push([u,v,w,d,kind])
}
function fitP(x,d,w,l,kind){
 inside.box(pf(x,d),parcel.az,w,l);
 roomBoxes.parcel.push([x,d,w,l,kind])
}
function wall(a,b,c,d,material='solid'){
 const f=span(site(a,b),site(c,d));
 inside.box(f.center,f.az,f.len,.173);
 diningWalls.push({f,material})
}
for(const [u,U] of [[128.45,137.6],[144.1,165],[173,187.77]])wall(u,127,U,127,'glass');
for(const [v,V,type] of [[127,138.85,'glass'],[138.85,146.32],[146.32,162.7,'frost'],[162.7,170.1,'glass']])
 wall(128.45,v,128.45,V,type);
wall(144.95,170.1,144.95,149.1,'poster');
wall(128.45,170.1,141.125,170.1,'rear');
wall(143.675,170.1,144.95,170.1);
wall(137.6,138.85,128.45,138.85);
wall(128.45,146.32,137.6,146.32);
fitF(133.02,142.58,9.14,7.47,'store');
for(const [xs,vs] of [
 [[130.9,133.32,135.74],[129.7,132.16,134.56,137.03]],
 [[144.75,147.15,149.55,153,155.4,157.8,161.27,163.67,166.07],[129.62,131.9,134.18,136.95,139.23,141.51]],
 [[131.1,133.53,136.32,138.75],[148.28,150.62,152.96,155.3,158.17,160.51,162.85,165.19]]
]){
 for(const u of xs)for(const v of vs){
   diningTables.push([u,v]);
   fitF(u,v,1.593,1.407,'table')
 }
}
for(const [xs,vs] of [
 [[137.9,143.13,151.3,159.52,167.76],[129.66,135.56,142.67]],
 [[134.95,140.1],[148.4,156.74,165.73]]
]){
 for(const u of xs)for(const v of vs){
   if(u===137.9&&v>138)continue;
   diningPillars.push([u,v]);fitF(u,v,.608,.608,'pier')
 }
}
for(let i=0;i<3;i++){
 const u=137.05+i*1.18;
 drinkCases.push([u,145.59]);fitF(u,145.59,1.118,1.169,'drinks')
}
// Every serving face is ordered from left to right as seen by customers.
for(const [n,name,u,v,U,V,tint] of [
 [0,'东坡肉',counterLine,132.55,counterLine,127,'#392b26'],
 [9,'麻辣烫 · 面',counterLine,138.19,counterLine,132.55,'#e8e4db'],
 [8,'吴小厨',counterLine,142.44,counterLine,138.19,'#49b18a'],
 [7,'风华早餐 · 小吃',166.08,148.42,counterLine,142.44,'#f6e5c3'],
 [6,'凉 卤',161.62,148.42,166.08,148.42],
 [5,'中锅菜',157.22,148.42,161.62,148.42],
 [4,'拌起吃 · 拼菜',152.25,148.42,157.22,148.42],
 [3,'成电怀旧菜',147.91,148.42,152.25,148.42],
 [2,'烤肉拌饭 · 轻食',143.66,148.42,147.91,148.42,'#8bb650'],
 [1,'水吧',137.76,138.85,137.76,144.49,'#668cb1']
]){
 const f=span(site(u,v),site(U,V));
 stalls.push({n,name,f,tint:tint||'#f8f0d4'});
 inside.box(f.center,f.az,f.len,.984)
}
fitF(144.28,148.93,1.264,1.08,'store');
fitF(170,134.65,.136,9.35,'rope');
inside.polygon([[175,127],[187.77,127],[187.77,170.1],[144.95,170.1],[144.95,148.42],
 [166.08,148.42],[counterLine,142.44],[counterLine,127]].map(p=>site(...p)));
for(const [x,X,type] of [[0,.39],[2.21,4],[4,6,'glass'],[6,10.09],[11.91,14.83],
 [14.83,16.85,'glass'],[16.85,19.4],[19.4,20.76,'glass'],[20.76,25.2]]){
 stationWalls.push({x,X,type});
 fitP((x+X)/2,0,X-x,.12,'wall')
}
fitP(0,3.85,.129,7.7,'wall');fitP(12.6,7.7,25.2,.129,'wall');fitP(25.2,3.85,.129,7.7,'wall');
// A single opening at the first aisle joins the checkout bay to the
// pickup bay. Continue the partition all the way to the rear wall.
export const partition={x:9.406,w:.189,open:1.03,end:2.974,back:7.64};
for(const [a,b] of [[0,partition.open],[partition.end,partition.back]])
 fitP(partition.x,(a+b)*.5,partition.w,b-a,'wall');
export const deskDepth=3.467;
fitP(.708,deskDepth,1.16,1.986,'desk');
fitP(.394,1.18,.46,.52,'water');fitP(.504,.57,.702,.26,'water');
for(const [x,X,d,w=.73] of [
 [3.4,9.26,.64,.62],[3.38,9.26,3.51,.83],[1.21,9.26,7.214,.8],
 [12.17,15.54,.72],[15.66,20.62,.72],[20.82,23.37,.72],
 [10.93,13.415,3.51,.832],[13.56,16.12,3.51,.832],[16.25,20.21,3.51,.832],
 [9.568,12.81,7.214,.8],[12.91,16.12,7.214,.8],[16.26,21.94,7.214,.8]
]){
 racks.push({x,X,d,w});fitP((x+X)/2,d,X-x,w,'rack')
}
for(const [x,d,w,l,n] of [[23.01,1.73,1.07,.93,2],[23.3,2.72,1.59,.88,3],[24.17,1.72,.87,.86,2],
 [23.9,3.97,1.39,1.05,2],[23.6,5.15,1.19,1.08,3],[22.55,3.56,.902,.89,1],[22.8,5.96,1.95,.52,2],
 [18.1,1.53,2.2,.52,1],[19.99,1.51,.68,.51,1],[21.36,6.38,.88,.62,1]]){
 piles.push([x,d,w,l,n]);fitP(x,d,w,l,'box')
}
street.box(pf(30.2,3.25),parcel.az,10,6.5);
export const crates=[2.91,3.67,4.45,18.86,24.56,26.28,34.1];
for(const x of crates)street.box(pf(x,-.74),parcel.az,.671,.595);
export const shedPosts=[[-9.9,.14],[-9.9,6.39],[-4.54,.14],[-4.54,6.39]];
for(const [x,d] of shedPosts)street.disc(pf(x,d),.082);
// The service counter is on the same wall as the curtain exit. Keep
// a continuous accessible landing behind the steel railing.
export const cardWindow=grid(151.7,170.1,Math.PI);
export const cardSteps={x:3.673,width:4.45,rise:.792,steps:6,depth:1.194,landing:2.17};
export const deliveryWing=grid(154.06,180.75,Math.PI);
export const annexBase=grid(159.04,185.85);
export const galleryPosts=Array.from({length:9},(_,i)=>140.14+i*3.13);
for(const u of galleryPosts)street.box(site(u,175.377),axis,.16,.185);
// Front apron visible at 07.1 / 8–12 s. The two end returns drop
// in three treads. The opening between them belongs to the upper stair.
export const porches=[[128.45,153.198,-1],[157.502,187.77,1]],porch={tread:.361,depth:3.363};
export const frontNotice=grid(161.515,113.426,-.24);
street.box(frontNotice.center,frontNotice.az,.754,.341);
// Leave an 85 cm aisle to the curtain wall behind the bench backs.
// The outside feet remain on the level part of the third tread.
export const outdoorSets=[130.66,132.78,134.91,136.51,147.46,150.01,152.26,158.44,160.61,163.26,174.44,176.68,178.92,181.16,183.4,185.64].map(u=>[u,125.29]);
for(const [u,v] of outdoorSets)tables.box(site(u,v),axis,1.346,1.534);
street.box(site(150.21,188.56),axis,.121,6.7);
street.box(site(203.75,93.4),axis,10.5,24.8);
street.box(deliveryWing.center,axis,27.88,8.7);
street.box(annexBase.center,axis,17.52,1.5);
street.box(cardWindow.at(0,.24),axis,13.4,.551);
street.box(cardWindow.at(-2.36,.691),axis,6.009,.467);
street.box(cardWindow.at(-2.544,2.101),axis,8.19,.096);
for(const x of [-6.64,6.64])street.box(cardWindow.at(x,1.235),axis,.107,1.866);
street.box(cardWindow.at(6.25,2.097),axis,.782,.107);
for(const x of [1.5,5.85])street.box(cardWindow.at(x,2.811),axis,.066,1.309);
for(const v of [185.33,191.85])for(const u of [140.53,150.03])street.disc(site(u,v),.095);
export const serviceBlock=(p,r)=>street.blocked(p,r)||tables.blocked(p,r);
// Seated cameras can pass over the pressed-steel tables, but stay
// clear of the windows, marble columns, beverage cases and kiosks.
export const diningLens=(p,r)=>!inside.blocked(p,r)&&!street.blocked(p,r);
const nearF=(u,v,r=0)=>u>128.45-r&&v>127-r&&u<187.77+r&&v<170.1+r;
const nearP=(x,z,r=0)=>x>-r&&x<25.2+r&&z<r&&z>-7.7-r;
export function videoRoom(p){
 const [u,v]=uv(p);
 if(nearF(u,v))return 'feng';
 if(u<31&&v>289&&nearP(...parcel.local(p)))return 'parcel'
}
export function roomSpace(p,r){
 const [u,v]=uv(p);
 if(nearF(u,v,r+.302)||u<32&&v>287&&nearP(...parcel.local(p),r+.09))
   return diningLens(p,r)&&!tables.blocked(p,r)
}
export function roomFloor(p,step=false){
 const [u,v]=uv(p);
 if(nearF(u,v))return entryY;
 if(u>=128&&u<188){
   const climb=t=>entryY*(step?Math.ceil(limit(t)*3-1e-6)/3:limit(t));
   if(v>=127-porch.depth&&v<=127.001){
     for(const [a,b,side] of porches)if(u>=a&&u<=b){
       const inset=Math.min(v-127+porch.depth,side<0?u-a:b-u);
       return climb(inset/(3*porch.tread))
     }
   }
   if(v>=170.099&&v<171.65&&Math.abs(u-stripeDoor.u)<1.65)return climb((171.65-v)/1.18)
 }
 if(v>170.1&&v<173.61&&u>=145&&u<=158.4){
   const {x,width,rise,steps,depth,landing}=cardSteps;
   const z=v-170.1;
   if(z<=landing)return rise;
   if(Math.abs(151.7-u-x)<width/2){
     const t=limit((landing+depth-z)/depth);
     return rise*(step?Math.ceil(t*steps-1e-6)/steps:t)
   }
 }
 if(u<35&&v>286){
   const [x,z]=parcel.local(p);
   if(x>=0&&x<=25.2&&z>=-7.7&&z<.68)return parcelY*limit(1-z/.68)
 }
 return 0
}
export function roomCeiling(p){
 const [u,v]=uv(p);
 if(nearF(u,v,1)){
   if(v<128.08&&frontDoors.some(d=>Math.abs(u-d.u)<d.w/2+.43))return 2.981;
   if(v>169.04&&Math.abs(u-stripeDoor.u)<1.85)return 2.718;
   if(nearF(u,v))return 4.047
 }
 if(v>=170.1&&v<176.61){
   if(v<172.82&&u>144.82&&u<158.63)return 3.71;
   if(v>175.12&&u>140.02&&u<168.13)return 3.599;
   if(Math.abs(u-stripeDoor.u)<1.712)return 4.09;
   if(Math.abs(u-164)<1.311)return 3.89
 }
 if(u>140.21&&u<150.43&&v>184.93&&v<192.18)return 2.712;
 if(u<34&&v>286){
   const [x,z]=parcel.local(p);
   if(nearP(x,z,.87))return z>-.64&&shopFronts.some(X=>Math.abs(x-X)<1.32)?2.24:2.875;
   if(x<0&&x>-10&&z<.21&&z>-6.61)return 2.48
 }
}
