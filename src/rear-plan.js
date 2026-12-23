import {sector,rectUV} from './sector.js';
import {grid} from './north-grid.js';

export const rear=sector();
const {slabs,tile,grass,roads,concrete,row,door,light,bench,line,box,mark,park,ball}=rear;
const back=Math.PI;
const area=(set,...a)=>set.push(...a.map(p=>rectUV(...p)));

// Plates 05 and 13 meet twice. The same axis runs from the bus lane
// through the stone balls to the north entrance of the old main block.
area(roads,[104,-100.256,161.25,-92.611],[-10.014,-177.42,-4.155,-95.29],
 [49.22,-91.42,60.52,-35.06]);
area(slabs,[-35.5,-192.1,146.4,-186.96],[-13.46,-191,-.4,-176.5],
 [109.78,-191.49,115.88,-100.033],[-73.54,-128.51,-10.053,-100.02],
 [116.04,-128.47,181.19,-100.13],[-74.91,-102.68,181.13,-99.55],
 [62.64,-93.67,86.67,-81.51],[83.6,-90.05,177.14,-87.96],
 [49.02,-92.77,60.74,-30.05],[39.77,-35.86,67,-32.62]);
area(grass,[-35.69,-192.66,147.73,-121.51],[62.57,-93.44,182.31,-37.37],[166.22,-175.07,181.4,-85.45]);
area(tile,[49.01,-176.13,61.18,-171.07]);
area(concrete,[49.24,-87.4,51.31,-39.15],[58.2,-87.4,61.28,-38.46]);
// The kerbs stop at each footway and at the apron where bicycles stand.
for(const u of [-9.91,-4.26])line(u,-176.7,u,-101.92,.112,'#e0ded4');
line(54.736,-87.34,54.736,-40,.138,'#f2e7bc',5.37);
for(const side of [-1,1]){
 const u=side===1?60.31:49.32;
 line(u,-86.33,u,-39.44,.107);
}
for(const [u,v,U,V] of [[116.8,-99.99,178.84,-99.99],[117.42,-92.92,179.07,-92.92]])line(u,v,U,V,.122);
line(116.33,-96.504,178.19,-96.504,.099,'#d7ba63',6.12);
export const lightSchool=door('A35','光电科学与工程学院',grid(78.71,-82.901),8.208,.171,1,2.651,.49,2.392,'bare',5.93);
lightSchool.depth=.497;box(lightSchool.f,0,-.25,8.208,.496);
export const northDoors=[[-7,-191.411,4.957,.401,3,1.719,1.096],[55.041,-174.299,11.811,.768,5,2.839,1.898],
 [112.64,-191.289,4.856,.514,4,1.914,1.49]].map(([u,v,w,h,n,z,r],i)=>
 door('A51',i===1?'主楼中庭后门':'主楼后门',grid(u,v,back),w,h,n,z,r,0,'side',i===1?6.42:2.737));
// Solid side jambs and the under-canopy columns stop at the landing.
for(const s of [-1,1]){
 box(lightSchool.f,s*3.681,1.233,.702,2.462);
 for(const [i,{f,w}] of northDoors.entries()){
   if(i===1){
     box(f,s*4.433,1.544,.578,.641);
     box(f,s*5.531,1.606,.069,2.465)
   }else box(f,s*(w/2-.219),.283,.492,.646)
 }
}
export const rearBoard=grid(-10.747,-160.37,Math.PI/2);
box(rearBoard,0,0,3.461,.317);
for(const x of [-10.503,-3.58])park(x,-180.117,x,-184.794,6,-.053);
for(const x of [-10.903,-3.453,109.415,116.337])row(x,-132.09,x+.02,-173.31,8,2.925,13.69,'plane',2.082);
for(const [l,r] of [[-69.312,-13.32],[119.73,175.11]]){
 for(const v of [-104.49,-111.256,-118.312,-125.544])row(l,v,r,v,9,3.12,14.42,'plane',2.67);
 for(const x of [l+8.72,l+20.591,l+33.725,l+45.741])bench(x,-114.66,.076,2.528,true)
}
for(const [l,r] of [[.348,47.311],[63.36,105.97]]){
 for(const v of [-103.591,-127.321])row(l,v,r,v,7,3.01,13.36,'plane',2.33)
}
for(const [u,v] of [[1.73,-186.081],[11.91,-186.21],[21.39,-185.945],[91.67,-186.21],[101.81,-186.22],
 [123.52,-186.21],[135.12,-186.31],[29.81,-141.36],[81.91,-141.01]])
 row(u,v,u,v,1,2.461,8.515,'evergreen',1.22);
export const shadeTrees=[grid(30.81,-135.41),grid(78.94,-135.41)];
for(const [u,r] of [[30.81,7.38],[78.94,7.977]]){
 row(u,-135.41,u,-135.41,1,r,13.94,'evergreen',1.23);
 for(const side of [-1,1])row(u+side*3.59,-135.969,u+side*3.59,-135.969,1,4.361,9.582,'evergreen',1.12)
}
for(const x of [65.711,77.712,86.606])bench(x,-125.603,0,2.89,true);
for(const x of [45.178,64.059])row(x,-42.56,x,-80.14,7,3.151,13.69,'plane',2.51);
for(const v of [-86.391,-47.6])row(94.21,v,173.36,v,11,3.032,12.4,'plane',2.361);
for(const x of [68.047,175.67])row(x,-79.69,x,-46.44,7,3.26,13.424,'plane',2.214);
for(const x of [-22.44,-31.54,135.817,141.58])row(x,-139.14,x,-184.22,7,3.65,11.411,'plane',2.374);
for(const [u,v] of [[49.226,-103.178],[59.789,-115.04],[19.15,-106.267],[-3.53,-153],[-3.611,-168.32],[109.671,-145.97]])light(u,v,u,v,1,.19);
park(94,-90.75,100,-90.75,7,1.536);
export const sculptureUnits=[[81.62,-113,1.012,.23],[87.16,-113.18,1.371,-.487],[92.647,-112.31,.847,.121]]
 .map(([u,v,r,a])=>{
   const f=grid(u,v,back+a);
   box(f,0,0,2.417*r,1.891*r);return {f,r}
 });
for(const u of [34.156,75.87])mark(u,-188.861,8.021,2.87);
mark(46.328,-101.317,3.575,.824);
mark(65.83,-88.793,4.833,1.52,-.137);
ball(-15.49,-103.675,.132,'hydrant');
export const shuttles=[[50.86,-52.05,1],[50.86,-74.26,1],[58.924,-55.194,-1],[58.924,-76.037,-1]].map(([u,v,s])=>{
 const f=grid(u,v,s*Math.PI/2);
 box(f,0,0,10.773,2.637);
 return f
});
