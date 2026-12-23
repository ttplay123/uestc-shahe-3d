import {xin} from './places.js';

// The two 7-storey wings are almost parallel, but the stair axis is
// offset a little. Use the survey row for the courts and lookout for steps.
const {north:{row,international,four},lookout,frame}=xin;
export const courtBlocks=['B01','B02','B03','B04'];
const follows=(face,a,b)=>Math.abs(face.local(a)[1])<.06&&Math.abs(face.local(b)[1])<.06;
export const onDeckWing=(id,a,b)=>id==='B05'&&(follows(xin.north.rightWing,a,b)||follows(xin.north.teaEnd,a,b));
// Replace the entire ground-floor run so the reveals and the lit vestibules
// sit behind the wall plane. Do not cut into the remaining residential floors.
export const doorHead=3.41;
export const doorSteps={width:3.02,foot:1.082,tread:.323,rise:.132};
// All of these have a projecting apron at ground level. They go into
// the shared collision index but their frames are drawn by the court kit.
const {leftWing,rightWing,palmEnd}=xin.north;
const windowsFor=(id,face,xs,y,w,h,pane=1)=>xs.map(x=>({id,face,x,y,w,h,pane}));
export const courtWindows=[
 ...windowsFor('B03',palmEnd,[0],1.97,1.728,2.425),
 ...windowsFor('B03',leftWing,[-19.41,-15.77,-12.24],1.91,1.863,1.411),
 ...windowsFor('B05',rightWing,[.74,4.46,8.18,12.01,15.85],1.91,2.167,1.46),
 ...windowsFor('B02',four,[3.161,6.867,10.57,14.28,17.98,21.681,25.39,29.1,32.81,36.52],1.89,2.19,1.754,2)
];
export function courtCut(id,a,b){
 if(id==='B03'&&follows(international,a,b)||id==='B02'&&follows(four,a,b))return doorHead;
 if(id==='B04'&&row.local(a)[1]>-4.2&&row.local(b)[1]>-4.2||onDeckWing(id,a,b))return Infinity;
 return 0
}
export const terrace={
 left:-7.37,right:10.27,front:-3.06,edge:-19.45,h:3.84,
 width:4.36,top:1.62,steps:12,tread:.335,landing:1.76
};
const {left,right,front,edge,h,width,top,steps,tread,landing}=terrace;
const run=steps*tread,upper=top+run,lower=upper+landing;
export const flights=[
 {start:lower+run,end:lower,base:0},
 {start:upper,end:top,base:h/2}
];
export const stairFoot=flights[0].start;
export const deckRails=[
 [left,edge,right,edge],[left,edge,left,front],[right,edge,right,front],
 [left,front,-width/2,front],[width/2,front,right,front]
];
export function flightLevel(v,feet=false){
 for(const {start,end,base} of flights){
   if(v>=start)return base;
   if(v>end){
     const n=(start-v)/tread;
     return base+(feet?Math.ceil(n-1e-8):n)*h/(steps*2)
   }
 }
 return h
}

export const northStones=[
 // The brick lane ends at the T. Both branches on the opposite side
 // are grey pavers, including the covers and the closed garage.
 [row,[[-8.33,-4.4],[11.45,-4.4],[11.45,21.86],[3.86,22.7],[-25.9,19.2],[-25.91,9.29],[-8.33,9.29]]],
 [row,[[-45.21,-9.21],[-25.36,-9.36],[-25.41,17.01],[-32.91,22.17],
   [-30.45,26.16],[-31.13,33.6],[-40.79,37.64],[-45.21,35.34]]],
 [row,[[-45.34,34.43],[-35.2,34.49],[-39.5,41.51],[-45.29,41.65]]],
 [row,[[-66.82,35.04],[-45.01,34.32],[-45.15,39.3],[-66.82,39.65]]],
 [row,[[-28.11,18.83],[-16.2,20.03],[-16.78,23.68],[-29,23.05]]]
];

export const garageCar={face:frame(lookout.at(-5.99,-6.73),lookout.az-Math.PI/2),model:1,length:4.56,color:'#e4e2da'};
export const tankFrame=frame(row.at(-41.66,46.24),row.az+Math.PI);
export const shed={x:-59.19,z:46.29,w:11.9,d:3.36};
export const trailNet=[[-42.01,51.98],[-38.93,54.82],[-39.1,57.11]];
export const northLights=[
 [-23.91,13.75],[-10.28,14.31],[-40.61,14.39],[-30.04,29.53],[-50.2,36.49],[4.17,12.1]
];
export const fanPalms=[[-21.73,12.47,8.47,2.73],[-17.23,13.11,9.18,2.85],[-12.74,13.49,7.91,2.62],
 [-9.36,13.71,6.55,2.29]];
export const northTrees=[
 // Large shade tree between the stair and the shutter. Clear height is
 // important here so the trailing camera can see the entire lower run.
 [-3.01,7.23,5.36,13.87],[5.31,8.77,5.82,14.65],[4.81,14.09,4.2,11.04],
 [-39.22,4.73,3.51,10.27],[-42.86,12.57,3.66,11.62],[-41.33,23.56,3.49,9.19],
 [-21.31,26.33,5.02,13.23],[-27.54,27.28,4.72,12.76],[-29.7,34.82,4.14,11.65],
 [-50.68,36.67,3.96,10.64],[-56.64,36.62,4.59,10.76],[-62.88,37.13,4.3,11.53],
 [-29.55,44.13,3.63,10.49],[-35.91,48.64,3.19,8.85],[-29.45,51.74,3.52,11.64],
 [-38.66,59.23,4.75,13.61],[-30.69,60.9,4.82,13.36],[-36.38,69.49,4.48,11.11],
 [-28.34,68.55,3.83,11.74],[-33.31,73.19,3.69,11.04]
];

// Station, centre and half-width of the path. It starts at the opening
// by the yellow bike, becomes single-file, and ends in the undergrowth.
export const trail=[
 [39.97,-33.55,1.51],[43.01,-32.63,1.56],[45.62,-32.04,1.46],
 [47.36,-32.08,1.37],[49.23,-32.64,1.24],[51.28,-33.8,1.11],
 [53.63,-35.61,.99],[55.48,-36.32,.94],[57.08,-36.37,.96],
 [59.11,-35.67,.86],[61.73,-34.13,.84],[64.43,-33.59,.85],
 [66.27,-32.92,.86],[68.08,-31.73,.91],[69.83,-31.38,.94]
];
export function trailAt(v){
 let i=1;
 while(i<trail.length-1&&trail[i][0]<v)i++;
 const [z,a,r]=trail[i-1],[Z,b,s]=trail[i],t=Math.max(0,Math.min(1,(v-z)/(Z-z)));
 return [a+(b-a)*t,r+(s-r)*t]
}
export function courtLocation(p){
 const [x,z]=row.local(p);
 if(z>=trail[0][0]&&z<=trail.at(-1)[0]){
   const [u,r]=trailAt(z);
   if(Math.abs(x-u)<r+.3)return '欣苑 · 林间小路'
 }
 if(z>38&&z<45&&x< -37&&x> -67)return '欣4旁 · 水箱小路';
 if(x> -38&&x< -25.3&&z<15.5&&z> -5.5)return '留学生宿舍';
 const [a,v]=lookout.local(p);
 if(v>terrace.front&&v<stairFoot&&a< -terrace.width*.5&&a> -8.1)return '观景台 · 左侧车道';
 if(Math.abs(a)<terrace.width*.5&&v>terrace.top&&v<stairFoot)return '观景台 · 台阶'
}
export const trailLeft=trail.map(([z,u,r])=>[u+r,z]);
export const trailRight=trail.map(([z,u,r])=>[u-r,z]);
export const clothes=frame(row.at(-35.63,46.13),row.az+2.874);
export const northCycles=[
 ...Array.from({length:6},(_,i)=>[-36.52,12.35+i*1.018,.27+(i%3)*.105,i===2?4:1]),
 [-39.63,43.97,.13,0]
].map(([x,v,a,type])=>({p:row.at(x,v),az:row.az+a,type}));
export const northScooters=[
 ...[1.78,2.76,3.69,4.57,5.67,6.54,7.41,8.52].map((z,i)=>[-36.53,z,.24+.19*Math.sin(i*7)]),
 ...[21.16,20.11,19.01,18.09].map((x,i)=>[-x,22.12,1.13+.153*i]),
 ...[25.83,26.82,27.8,28.79,29.89].map((z,i)=>[-30.98,z,2.84+.123*Math.cos(i)]),
 ...[23.66,24.69,25.52,26.43].map((z,i)=>[-39.21,z,.21+i*.059]),
 [-26.8,-1.76,3.26],[-7.27,.93,1.64],[-7.27,2.83,1.55]
].map(([x,v,a])=>frame(row.at(x,v),row.az+a));

// A corridor of clear stone between raised beds, not a pass through
// the trees to the street. The rear wall also closes the side of Xin 4.
export function placeNorth(solids,clear){
 clear(row,-33.75,16.87,69.61,53.49);
 clear(row,-33.41,55.42,22.9,36.1);
 for(const [x,v] of northLights)solids.disc(row.at(x,v),.09);
 for(const [x,v] of fanPalms)solids.disc(row.at(x,v),.247);
 const box=(f,x,z,w,d)=>solids.box(f.at(x,z),f.az,w,d);
 box(tankFrame,0,0,6.71,3.34);
 box(row,shed.x,shed.z,shed.w+.16,shed.d+.09);
 box(clothes,0,0,3.69,.61);
 for(const bike of northCycles)solids.box(bike.p,bike.az,1.72,.46,bike);
 for(const f of northScooters)box(f,0,0,1.78,.665);
 box(international,-7.59,.34,5.09,.69);
 box(four,-2.94,.126,2.09,.254);
 box(row,-20.74,15.22,1.16,.513);
 box(row,-10.28,10.64,.93,.521);
 box(lookout,-2.8,front+.187,1.75,.427);
 box(lookout,-5.11,front-.143,5.92,.381);
 box(lookout,5.8,front-.07,7.36,.28)
}
