import {grid,offset,limit} from './north-grid.js';
import {spatialIndex} from './solids.js';
import {body} from './posture.js';

// In the shop x runs towards Fenghua, z towards the plaza. One recessed
// customer door. The kitchen doors terminate behind the serving line.
export const food=grid(103.30,168);
export const room={w:12.5,d:15.6,h:3.47,floor:.67,entry:1,half:1.36,threshold:11.87,toe:13.29};
const furniture=spatialIndex(3);
export const fittings=[],longTables=[],booths=[];
const place=(x,z,w,d,kind)=>{
 furniture.box(food.at(x,z),food.az,w,d);
 fittings.push({x,z,w,d,kind})
};
place(5.05,-6.91,10.1,1.82,'kitchen');
place(2.477,-5.585,1.208,.946,'fridge');
place(5.87,-5.91,5.62,.321,'counter');
place(.394,-.51,.714,8.49,'wall');
for(const z of [-3.82,-1,1.81])for(const sign of [-1,1])place(.982,z+.62*sign,.354,.34,'stool');
place(9.23,-4.14,.63,.65,'column');
place(10.19,-4.14,.58,.65,'column');
place(8.655,-4.14,.502,.592,'water');
place(9.29,-3.58,.507,.496,'bin');
place(10.37,6.28,.65,.65,'corner');
// Leave the bay between the recessed door and the window seat clear.
for(const x of [2.22,4.713,7.206]){
 for(const z of [-1.643,3.42]){
  const f=offset(food,x,z);
  longTables.push(f);
  place(x,z,.801,3.05,'table');
  for(const s of [-1,1])for(let i=-1;i<3;i++)place(x+.597*s,z+(i-.5)*.719,.347,.369,'stool')
 }
}
for(const [x,z,turn,w] of [[11.47,-6.21,0,1.96],[11.47,-3.36,0,1.96],[11.58,3.51,0,1.67],
 [1.39,6.681,1,2.01],[4.03,6.681,1,2.01],[6.67,6.681,1,2.01]]){
 const f=offset(food,x,z,Math.PI*.5*turn);
 booths.push({f,w});place(x,z,turn?2.43:w,turn?w:2.43,'booth')
}
place(10.865,6.485,2.83,2.033,'cornerBooth');
const width=room.w,D=room.d/2;
export function inFood(p){
 const [x,z]=food.local(p);
 return x>=0&&x<=width&&Math.abs(z)<=D
}
export function foodSpace(p,eye=false,margin=0){
 const [x,z]=food.local(p),r=eye?.13+margin:body.radius;
 if(x<-.108-r||x>room.toe+r||Math.abs(z)>D+.105+r)return;
 if(x>width+.132+r&&Math.abs(z-room.entry)>room.half+.09+r)return;
 if(x<.122+r||Math.abs(z)>D-r-.105)return false;
 if(x>width+.132+r)return Math.abs(z-room.entry)<room.half-r-.045?undefined:false;
 if(x>room.threshold-r-.085&&Math.abs(z-room.entry)>=room.half-r-.035&&
   (x>=width-.082-r||Math.abs(z-room.entry)<room.half+r+.066))return false;
 if(x>=room.threshold-r&&Math.abs(z-room.entry)<room.half-r)return true;
 return !furniture.blocked(p,r)
}
export function foodLevel(p,steps=false){
 const [x,z]=food.local(p);
 if(x<0||x>room.toe||Math.abs(z)>D||x>width&&Math.abs(z-room.entry)>room.half)return 0;
 if(x<=room.threshold||Math.abs(z-room.entry)>room.half)return room.floor;
 const d=limit((room.toe-x)/(room.toe-room.threshold));
 return room.floor*(steps?Math.ceil(d*4)/4:d)
}
export function foodCeiling(p){
 const [x,z]=food.local(p);
 if(x>room.threshold-.14&&x<width+.72&&Math.abs(z-room.entry)<1.56)return room.floor+2.45;
 if(inFood(p))return room.floor+3.08
}
// On the food-shop side the first flight leaves the wall, doubles back
// at the supported landing and ends against the upper facade.
export const turnStair=grid(101.335,151.14,Math.PI/2);
export const escalator=grid(126.93,138.68);
export const fengDoor=grid(155,127.02,-.011);
export const serviceSide=grid(128.4,150.395,-1.55001);
export const serviceAnnex=grid(141.23,184.38,-Math.PI/2);
export const serviceBridge=grid(141.39,173.47,Math.PI);
const rearWall=spatialIndex(6);
rearWall.box(serviceAnnex.center,serviceAnnex.az,8.26,8.41);
rearWall.box(serviceSide.at(-8.24,1.1),serviceSide.az,12.48,2.27);
rearWall.box(serviceSide.at(-16.16,.61),serviceSide.az,3.36,1.286);
rearWall.box(serviceSide.at(-17.59,1.26),serviceSide.az,.188,1.78);
export function atFengDoor(p){
 const [x,z]=fengDoor.local(p);
 return z>=0&&z<=2.13&&Math.abs(x)<8.85+Math.max(0,Math.floor((z-.86)/.42)+1)*.68
}
export const foodStairs=[
 {f:turnStair,width:2.61,a:2.06,b:7.67,end:10.2,steps:14,rise:2.36},
 {f:escalator,width:1.58,a:1.93,b:11.78,end:13.7,steps:28,rise:4.72}
];
export function foodStairSpace(p,r){
 if(rearWall.blocked(p,r))return false;
 for(const {f,width:w,a,end} of foodStairs){
  const [x,z]=f.local(p);
  if(Math.abs(x)>w+.145+r||z<-.096||z>end+.142+r)continue;
  if(f===escalator)return z>r+.23&&Math.abs(x)<w-r-.137;
  if(x< -w+r+.131&&z>r+.18&&z<2.06-r-.119)return true;
  if(Math.abs(x)>w-r-.131||z>end-r-.092||z<.177+r)return false;
  if(z<7.67&&Math.abs(x)<.073+r)return false;
  return true
 }
}
export function foodStairLevel(p,steps=false){
 if(atFengDoor(p)){
   const v=limit((2.12-fengDoor.local(p)[1])/1.26);
   return .396*(steps?Math.ceil(v*3)/3:v)
 }
 for(const {f,width,a,b,end,steps:n,rise} of foodStairs){
  const [x,z]=f.local(p);
  if(Math.abs(x)>width||z<0||z>end)continue;
  const progress=f===turnStair&&x<0?(z-a)/(b-a):(b-z)/(b-a);
  const t=limit(progress);
  return rise*((steps?Math.ceil(t*n)/n:t)+(f===turnStair&&x>=0?1:0))
 }
 return 0
}
