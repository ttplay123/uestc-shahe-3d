// Library coordinates are measured facing the front from the plaza.
// +x is right, +d is into the hall. Heights are in metres, y up in Three.
// The original portico API uses the opposite sign for its outward normal.
import {library,libraryPoint,localLibrary} from './library-layout.js';
export {library};
export const L={
 floor:.954,rise:4.14,storeys:4,lid:3.66,roof:17.45,
 side:32,corner:16.6,tip:25.88,front:-9.26,
 inner:18.8,glass:21,back:45,backRail:49.16,sideGate:32.75,
 end:42.42,bath:37.1,walk:11.4,rail:13.76,core:5.6,
 start:14.08,landing:19.06,stairEnd:22,split:2.605,steps:12,
 entry:5.22,gate:.44,channel:1.18,threshold:-.44,portal:1.68,
 garden:.136,low:16.43,first:22.4,last:27.9,flights:6,bookDoor:25.15
};
// The service path is shut at both ends. Each end has one double
// gate at the building corner, shared by the interior and street views.
export const rearGate={
 near:L.back-.22,far:L.backRail,pier:.498,base:.18,height:2.159,depth:.078,columns:4,rows:5,holes:16,radius:.256
};
export const rearLamps=[L.end+.384,L.back-.419].map(d=>[L.side+.323,d,3.857]);
export const at=(x,d,n=1)=>{
 const p=libraryPoint(x,-d);
 if(n>1)p.push(20+n);
 return p
};
export const local=p=>{const [x,v]=localLibrary(p);return [x,-v]};
export const base=n=>L.floor+(n-1)*L.rise;
export const libLayer=k=>Number.isInteger(k)&&k>=22&&k<=24;
export const libFloor=p=>libLayer(p[2])?p[2]-20:1;
export const nearLibrary=p=>!!p&&p[0]>-119&&p[0]<-35&&p[1]>-253&&p[1]<-165;
export const sides=[-1,1];
// A single schedule drives both the WebGL / Blender instances and the
// collision, shadow and map layers. X increases towards area B. A visitor
// walking out of the central stair faces the plaza, so B is on their left.
export const room={
 wall:3.844,wallTable:5.365,divider:8.176,cornerD:.231,alcove:-1.68,end:26.36,
 glass:29.34,aisle:4.49,sideDoor:2.32,short:2.655,long:5.31
};
export const recessX=L.corner+(room.cornerD-room.alcove)*(L.tip-L.corner)/(room.cornerD-L.front);
export const shoulder=u=>Math.max(L.front,room.cornerD-Math.max(0,u-L.corner)*(room.cornerD-L.front)/(L.tip-L.corner));
export const loungeFront=u=>u<=L.corner?L.threshold:Math.max(room.alcove,shoulder(u));
export const extension=s=>[[L.corner,room.cornerD],[recessX,room.alcove],[room.end,room.alcove],
 [room.end,room.wall],[L.corner,room.wall]].map(([x,d])=>[s*x,d]);
// The two corners are different. The frosted room sits between the window
// and the short tables on the way into A; it never projects into the aisle.
export const cornerRoom={inner:7.38,outer:8.66,front:.302,back:2.672};
export const queue=[7.42,1.26,1.996];
// At the left entrance the long table projects farther into the hall.
export const binsX=s=>s<0?-7.197:8.171;
const sizes={round:1.06,reader:1.21,ledge:.529,square:1.246,history:1.088,
 pair:1.014,sideDesk:.612,study:1.126,joined:1.128};
export function furniture(n){
 const desks=[],chairs=[],tables=[],pillars=[],shelves=[],booths=[],lounges=[];
 function desk(x,d,kind,turn,len,seats,mode=0,extra={}){
   const depth=sizes[kind],w=turn?depth:len,b=turn?len:depth,az=turn?Math.PI/2:0;
   const id=desks.length;
   const item={x,d,w,b,kind,az,len,id,mode,seats,...extra};
   desks.push(item);tables.push(item);
   const spacing=len/seats;
   // Chair backs are on the local -Y of the Blender mesh. The unrotated
   // front is +d. Seat orientation is independent of how the player entered.
   function chair(dx,dd,face,type){
     chairs.push({x:x+dx,d:d+dd,kind:type,az:face,id})
   }
   if(kind==='square'){
     // V04 06–17. A cruciform base leaves room for one person on each
     // occupied face. Several sides have no chair in the tracking shot.
     const offset=.791;
     for(const code of extra.edges){
       const i='bflr'.indexOf(code),face=[Math.PI,0,-Math.PI/2,Math.PI/2][i];
       chair(offset*Math.sin(face),-offset*Math.cos(face),face,
        extra.pale||code==='f'&&id%3===0?'bow':'wood')
     }
     return
   }
   const type=kind==='study'||kind==='round'?'grey':kind==='joined'?'slat':kind==='ledge'?'stool':'wood';
   const inset=kind==='ledge'?.124:kind==='round'||kind==='reader'?.254:.197;
   for(const sign of mode?[mode]:sides){
     for(let i=0;i<seats;i++){
       const z=(i-(seats-1)/2)*spacing;
       const off=sign*(depth*.5+inset+(id*7+i*13)%5*.012);
       const face=turn?(sign>0?Math.PI/2:-Math.PI/2):(sign>0?Math.PI:0);
       chair(turn?off:z,turn?-z:off,face,type)
     }
   }
 }
 function lounge(s,x,d,colors,extra=false,turnClearance=0){
   // Keep the front opening of the third high-back chair clear of both
   // armrests and the low table without narrowing the window aisle.
   const third=d-.852;
   if(extra)d+=.319;
   const center={x:x*s,d,w:.696,b:.696,kind:'tea'};
   lounges.push(center);tables.push(center);
   for(const j of sides){
     const angle=s*j*(Math.PI*.5-.21);
     tables.push({x:s*(x+.876*j),d:d+.046*j+(j<0?turnClearance:0),w:.805,b:.836,kind:'wing',az:angle,model:colors[+(j>0)]})
   }
   if(extra)tables.push({x:s*x,d:third,w:.816,b:.832,kind:'wing',az:s*.14,model:'petrol'})
 }
 if(n===1)for(const s of sides){
   if(s>0){
     // Follow the tabletops past the 3 curtain bays and exhibition panels.
     // The last two near-wall desks have a clear edge towards the aisle.
     const window=['bflr','bf','bf','bf','bf','bf'],wall=['bflr','bflr','bfl','bfr','fl','fr'];
     // Approach the wall seats from shared gaps between table pairs.
     // In particular two chairs pulled out back-to-back need a wider bay.
     const stations=[9.682,12.441,14.603,16.587,18.897,20.942];
     for(let j=0;j<6;j++){
       desk(stations[j],room.wallTable,'square',false,sizes.square,1,0,{edges:wall[j],pale:j!==3});
       desk(j?14.112+(j-1)*1.896:11.802,9.956,'square',false,sizes.square,1,0,{edges:window[j],pale:j===0||j===5})
     }
     // V04 f495–604. Two black trestle pairs near the wall, only the
     // rear one by the stacks; the missing fourth group is the turn.
     for(const [x,d] of [[24.415,6.079],[27.041,6.079],[27.041,9.808]])
       desk(x,d,'pair',true,2.348,2);
     for(let i=0;i<3;i++){
       const d=5.292+2.48*i;
       booths.push(d);
       desk(30.667,d+.885,'sideDesk',false,1.818,2,-1)
     }
   }else{
     // P59–60 and V03 f908: two joined, dark tables per row; the four
     // chair backs on the near edge face along the wing, not across it.
     for(const x of [9.32,12.336,15.352,18.368,21.384,25.921,29.371]){
       for(const d of [5.636,9.756])desk(-x,d,'history',true,2.814,4)
     }
   }
   // V03 f1098/f1137, P63 and V04 f108. Keep the length beside the
   // book wall completely clear from the stanchion to the far end.
   tables.push({x:s*9.012,d:1.024,w:.901,b:1.716,kind:'display'});
   lounge(s,10.873,1.72,['petrol','marine']);
   // Keep a route behind the pair to both window stools.
   lounge(s,14.32,1.871,['marine','petrol'],false,.207);
   lounge(s,17.276,1.586,['petrol','sand']);
   lounge(s,20.666,1.278,['sand','marine'],true);
   lounge(s,23.695,1.276,['marine','sand'],true);
   desk(s*11.24,-.002,'ledge',false,2.758,3,1);
   desk(s*14.251,-.063,'ledge',false,1.863,2,1);
   desk(s*20.68,-1.286,'ledge',false,3.458,4,1);
   desk(s*23.399,-1.286,'ledge',false,1.743,2,1);
   if(s<0)shelves.push({x:-26.026,d:1.487,w:.427,b:3.414,kind:'periodicals'});
   else shelves.push({x:26.036,d:2.347,w:.427,b:1.827,kind:'low'});
   for(const x of [7.88,12.95,17.311,21.573])pillars.push([s*x,room.wall-.086,.59,.605]);
   for(const [l,r] of [[8.189,12.661],[13.239,17.021],[17.6,21.281],[21.862,25.991]]){
     shelves.push({x:s*(l+r)/2,d:room.wall-.248,w:r-l,b:.316,kind:'foyer'})
   }
   // Chairs before/after the round tables follow the stacks, not the aisle width.
   for(const [i,d] of [13.65,16.34,19.02,21.72,28.26,30.94,33.62,35.98].entries())
     desk(s*21.76,d,'round',false,1.06,1,i%2?-1:0);
   shelves.push({x:s*28.07,d:12.07,w:7.5,b:.59,kind:'show'});
   for(let j=0;j<26;j++){
     const d=12.99+j*.815+(j>=4?.995:0)+(j>=17?1.06:0);
     shelves.push({x:s*27.72,d,w:7.62,b:.796,kind:'compact',s,j})
   }
 }
 if(n===2){
   for(const s of sides){
     for(const x of [1.93,5.33])desk(x*s,2.319,'reader',false,1.68,2);
     desk(4.94*s,9.11,'reader',false,1.71,2);
     shelves.push({x:5.51*s,d:10.971,w:2.99,b:.435,kind:'low'});
     // V08 f361–562 and V11 f221–428 / f761. These are crosswise
     // continuous spans, not scattered individual tables. When viewed
     // from the centre, the long run is on the left in B, right in A.
     tables.push({kind:'bin',x:7.933*s,d:2.992,w:.414,b:.419});
     const long=s>0?[10.207,13.492,16.777,20.062]:[9.23,12.08,14.93,17.78,20.63];
     const short=s>0?[9.96,13.198,16.436]:[10.424,13.432,16.44,19.448];
     for(const x of long)desk(s*x,8.216,s>0?'joined':'study',true,room.long,6,0,{bank:'long'});
     for(const x of short)desk(s*x,2.081,'study',true,room.short,3,0,{bank:'short'});
     // P12, P16–18, P65. The bright corner has pale tops and steel legs
     // right up to the outside windows. Leave both sides of the columns clear.
     for(const [x,d,len,count] of [[24.22,-.225,5.31,6],[27.111,-.225,5.31,6],[30.002,-.225,5.31,6],
       [24.22,-5.061,2.655,3],[27.111,-6.266,4.425,5],[30.002,-6.266,4.425,5]]){
       desk(s*x,d,'study',true,len,count,0,{bank:'window'})
     }
     for(const [x,d] of [[19.794,.22],[22.458,3.061],[28.847,3.043],[24.221,-3.189],[28.56,-8.137],[24.221,10.871]])
       pillars.push([s*x,d,.512,.517]);
     // V08 f555 / V11 f429: a six-bay shelf faces the central aisle.
     // Visitors turn round its ends for the stacks or the bright corner.
     shelves.push({x:24.221*s,d:6.22,w:.637,b:5.67,kind:'end'});
     shelves.push({x:28.43*s,d:11.79,w:6.76,b:.618,kind:'show'});
     for(let j=0;j<5;j++)shelves.push({x:s*(23.26+j*1.864),d:24.49,w:.747,b:21.92,kind:'open',j,s})
   }
 }
 return {chairs,tables,desks,shelves,pillars,booths,lounges}
}
export const interior=[null,furniture(1),furniture(2)];
export const acUnits=[18.7,29.08,32.31];
export const machines=[[7.02,10.2,1.28,1.49],[8.38,10.826,1.05,.823],[9.612,10.825,1.11,.877]];
export const islands=[
 [[-5.54,26.35],[-2.1,25.46],[2.7,25.78],[6.8,26.73],[9.03,28.32],[9.31,30.63],[7.3,32.79],[4.58,33.28],[.72,32.74],[-4.53,31.86],[-7.34,30.91],[-8.98,29.28],[-8.03,27.48]],
 ...sides.flatMap(s=>[
  [[10.61,15.18],[16.76,15.28],[16.82,20.86],[15.26,21.01],[12.61,19.72],[10.24,17.24]].map(([x,d])=>[s*x,d]),
  [[17.11,30.38],[17.2,37.2],[17.29,43.76],[14.36,44.21],[8.16,43.81],[5.34,41.53],[6.32,37.86],[10.06,35.57],[14.97,31.32]].map(([x,d])=>[s*x,d])
 ])
];
export const trees=[[-5.65,28.48,4.52],[-1.83,29.14,4.81],[4.45,29.95,5.88],...sides.flatMap(s=>
 [[14.46,17.16,3.4],[15.94,33.67,5.62],[12.89,38.03,7.1],[8.99,41.37,5.73],[15.49,42.27,5.05]].map(([x,d,h])=>[x*s,d+(s<0?.47:0),h+(s<0?.71:0)]))];
// Side carts leave the two openings seen behind the tilted directory.
export const cartX=2.937;
export const serviceSeats=[
 ...sides.map(s=>({x:s*1.82,d:5.914,az:-s*Math.PI/2,kind:'wood'})),
 ...[-1.829,0,1.829].map(x=>({x,d:4.964,az:Math.PI,kind:'grey'}))
];
export const chairModel={grey:'cantilever',wood:'timber',slat:'slat',bow:'bow',stool:'stool'};
export function chairAngle({az,id,x,d},desks){
 // A slight irregularity in each row, identical in the scene and on sitting.
 return az+Math.sin(x*43.5103+d*61.831)*(desks[id].kind==='square'?.089:.021)
}
export const benches=sides.flatMap(s=>[[11.72*s,32.06],[4.32*s,41.43]]);
export const parasols=sides.map(s=>[14.28*s,23.127]);
// At the end of either gallery the door is next to the end window.
// u = |x| is outward. The cubicle doors run along d, behind the screen.
// V04 f1723–1924, V10 f1097–1258 and P36–39 establish the two turns.
export const wet={
 x:26.55,door:30.985,opening:1.164,outer:31.822,front:28.297,step:28.45,
 row:37.26,pitch:1.016,rise:.156,sink:41.066,mirror:26.816,
 screen:40.519,corner:29.698,back:31.321,ends:[38.287,39.231,40.175]
};
export const shelfDoors=[23.78,26.52];
export const stairsInGarden=(u,d)=>u>=L.low&&u<=L.inner&&d>=L.first&&d<=L.last;
export function courtAt(x,d){
 const u=Math.abs(x);
 return u<L.inner&&d>L.rail&&(u>L.core||d>L.stairEnd)&&!(x>L.core&&x<9.17&&d<17.42)
}
