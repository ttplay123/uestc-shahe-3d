import {xin} from './places.js';
import {oldTrees} from './xin-verges.js';

const {facade:f,serviceYard:{door,front,right}}=xin.guiFront;
const iron='#33383b',dark='#151c20',wall='#be9065',wash='#e2dfd1';
const sides=[-1,1];
// The utilitarian low roof beside the final courtyard bay runs all the
// way back to the rear wing. Its dark half-screen is closed at foot level.
export function guiServiceYard({draw,posts,bricks,rod,rough,disc,rims,low,hitBox}){
 const q=draw(f),w=right-23.5,mid=right-w/2;
 q(mid,-6.69,1.653,w,3.306,14.09,'#7c654a',rough);
 hitBox('B09',f.at(mid,-6.55),f.az,w,3.41,14.49,1.704);
 q(mid,-6.27,3.435,w+.53,.162,14.888,'#6f7474');
 q(mid,1.095,3.422,w+.65,.151,.231,'#9b9a91');
 q(mid,1.133,3.348,w+.62,.032,.167,'#484e4b');
 for(let x=23.47;x<right+.12;x+=.335){
   q(x,-6.244,3.531,.055,.059,14.894,'#959995');
   if(!low)q(x,1.218,3.423,.029,.107,.024,'#797d77')
 }
 for(const [a,b] of [[27.93,30.06],[34.83,right]]){
   q((a+b)/2,front-.156,1.697,b-a,3.38,.312,wall,rough);
   q((a+b)/2,front+.02,.152,b-a,.283,.129,'#9a7452',bricks)
 }
 q(right-.069,-6.49,1.65,.166,3.318,14.25,wall,rough);
 q(25.713,front-.279,1.694,4.46,3.339,.114,'#121919');
 q(25.716,front-.045,.909,4.37,1.509,.095,'#555e61');
 q(25.713,front,.199,4.428,.343,.253,'#917466',bricks);
 for(let i=0;i<30;i++)q(23.57+i*.148,front+.028,.981,.041,1.353,.066,i%2?'#687173':'#747c80');
 q(25.728,front+.035,1.659,4.491,.066,.121,iron);
 for(const z of [1.787,2.885,3.302])q(25.718,front-.138,z,4.407,.046,.058,'#2a302e');
 // Upper ventilation grille, return jambs, recessed steel leaves and locks.
 q(door,front-.28,1.673,4.824,3.346,.143,dark);
 for(const a of sides){
   q(door+a*2.341,front-.098,1.651,.107,3.3,.357,iron);
   q(door+a*1.142,front-.067,1.267,2.268,2.45,.103,a<0?'#404348':'#47494a',rough);
   q(door+a*.047,front+.031,1.147,.081,.204,.065,iron);
   q(door+a*2.215,front+.013,1.239,.046,2.428,.037,'#4c5253');
   for(const h of [.372,2.105])q(door+a*2.282,front+.03,h,.078,.201,.071,'#76766b')
 }
 for(const h of [.093,2.49,2.593,3.246])q(door,front-.043,h,4.591,.058,.102,iron);
 for(let i=-10;i<=10;i++)q(door+i*.211,front-.06,2.926,.044,.692,.044,'#4a4d4e');
 q(door-1.91,front+.013,1.937,.247,.345,.024,'#e9e8d2');
 q(door-1.89,front+.029,1.904,.135,.139,.016,iron);
 q(door-1.889,front+.016,1.443,.354,.144,.019,'#1f538d');
 q(door-1.889,front+.032,1.443,.267,.026,.014,'#b0cad8');
 // Double condenser, masonry return, downpipe and flanged kitchen exhaust.
 q(23.57,.369,4.526,.408,9.049,.738,'#f0e2d0',bricks);
 q(23.366,.773,4.497,.083,8.944,.085,'#d3d2bc',posts);
 for(let i=0;i<5;i++)q(23.366,.772,1.368+1.68*i,.137,.059,.137,iron,posts);
 q(22.831,.638,5.87,.643,5.566,.614,'#a4adb0');
 q(22.823,.947,5.87,.58,5.578,.031,'#c7c9c4');
 q(22.345,.632,2.92,1.593,.56,.615,'#878f93');
 for(let i=0;i<6;i++)q(22.832,.638,3.156+i*1.06,.699,.072,.673,'#515956');
 q(23.887,1.49,.236,.755,.384,1.23,'#9c9b92');
 q(23.887,1.45,1.077,.698,1.331,.624,'#d5cfbd');
 for(const h of [.764,1.386]){
   disc(f,23.904,1.781,h,.266,'#59615e');
   for(let j=1;j<4;j++)disc(f,23.904,1.809,h,.073*j,'#a3a69b',rims);
   for(let i=-3;i<4;i++)q(23.904+i*.069,1.823,h,.013,.511,.009,'#9b9d92')
 }
 q(23.872,2.186,.321,.426,.592,.437,'#325e98',posts);
 q(23.872,2.186,.637,.468,.073,.469,'#456da6',posts);
 // Two utility covers set into the low planting.
 for(let j=0;j<3;j++){
   q(28.974,1.65+1.089*j,.249,1.238,.119,1.022,'#898472');
   q(28.974,1.65+1.089*j,.313,1.09,.046,.936,'#a6a089');
   for(const s of sides)q(28.974+s*.377,1.654+1.089*j,.343,.157,.016,.059,iron)
 }
 // The forked, whitewashed bases in the photographs are mature trees.
 // Place flared roots below the forks, without nursery support stakes.
 for(const [index,[x,v]] of oldTrees.entries()){
   const point=(a,r,h)=>[x+r*Math.cos(a),v+r*Math.sin(a),h];
   for(let i=0;i<7;i++){
     const a=i*2.399+index*.86,b=a+.18*Math.cos(4*i);
     const ground=point(a,.276,.375),foot=point(a,1.094+.496*Math.cos(3*i),.16);
     rod(f,foot,ground,.277,wash,.193,posts);
     const fork=point(b,.179,1.474+.126*Math.sin(i));
     rod(f,ground,fork,.507,i%2?'#d4d1c3':wash,.433,posts);
     const knee=point(a,.226,2.924+i*.118);
     rod(f,fork,knee,.461,i%2?'#5e4c3d':'#554637',.384,posts);
     const upper=point(a,.792+i*.157,4.659+.352*(i%4));
     rod(f,knee,upper,.33,'#4d4033',.337,posts);
     rod(f,upper,point(a+.34,3.53,6.05+i*.527),.238,'#574a39',.268,posts);
     if(!low)rod(f,upper,point(a-.29,2.96,5.57+i*.484),.149,'#65523d',.137,posts)
   }
 }
}
