import * as T from 'three';
import {stand,st,offset} from './north-grid.js';
import {front,rear,edge,rows,run,aisle,top,walkPads,flights,balustrades,steps,sections,rowHeight,towers,baseRooms,panelTank,roundTank} from './stand-plan.js';

const slate='#8e8f8c',light='#c7c5ba',frame='#b8b8ae',warm='#e1ddd2';
function seating(kit){
 const {draw,stone,bars,fine,localBatches}=kit,q=draw(stand);
 const seats=[],transform=new T.Object3D();
 const colors={gold:'#eab947',blue:'#355f9a',dark:'#503c47'};
 // Profile of a single molded plastic shell, low return at the rear,
 // turned-down lip in front and a mounting pad on the concrete.
 const profile=new T.Shape();
 profile.moveTo(-.275,.026);profile.lineTo(.247,.026);profile.lineTo(.269,.16);
 profile.lineTo(.257,.247);profile.lineTo(.211,.252);profile.lineTo(.178,.159);
 profile.lineTo(.127,.119);profile.lineTo(-.181,.119);profile.lineTo(-.239,.135);profile.lineTo(-.27,.106);profile.closePath();
 const seat=new T.ExtrudeGeometry(profile,{depth:.462,bevelEnabled:false});
 seat.translate(0,-.015,-.231);seat.rotateY(Math.PI/2);
 for(const [x,X,first,key] of sections){
  const count=Math.floor((X-x-.28)/.556);
  if(first){
   for(const u of [x+.012,X-.012]){
     kit.rail(stand,u,-aisle-.48,u,-aisle-run*first,front+.22,rowHeight(first-1),.943);
   }
  }
  for(let j=0;j<rows;j++){
   const t=aisle+run*(j+.5),h=rowHeight(j),z=j<first?front:h;
   q((x+X)/2,-t,(z+3.48)/2,X-x,z-3.48,run,slate,stone);
   q((x+X)/2,-t+run/2-.03,z+.003,X-x,.01,.054,'#c8c7b9',bars);
   if(j<first)continue;
   for(let i=0;i<count;i++){
    const u=x+.14+(X-x-.28)*(i+.5)/count;
    const [a,b]=st(u,t+.08);
    transform.position.set(a,h,-b);transform.rotation.set(0,stand.az,0);transform.updateMatrix();
    const tint=new T.Color(colors[key]).multiplyScalar(.91+.137*(i*7%13)/12+.055*Math.sin(j+1));
    seats.push([transform.matrix.clone(),tint]);
    q(u,-t-.293,h+.181,.083,.034,.012,'#dadcd3',fine)
   }
  }
 }
 localBatches(seats,seat,new T.MeshPhongMaterial({shininess:22,specular:'#383838'}),false,46);
 for(const [x,X] of steps){
  for(let j=0;j<rows*2;j++){
   const t=aisle+run*(j+.5)/2,h=front+(j+1)*(rear-front)/(2*rows);
   q((x+X)/2,-t,(h+3.48)/2,X-x,h-3.48,run/2,light,stone);
   q((x+X)/2,-t+run*.25-.048,h+.004,X-x,.01,.052,'#877c5c',fine)
  }
 }
}
function circulation(k){
 const {draw,rod,rail,stone,matte,bars,fine}=k,q=draw(stand);
 function slab(x,t,X,T,h,d=.356,tint=light){
  q((x+X)/2,-(t+T)/2,h-d/2,X-x,d,T-t,tint,stone)
 }
 for(const pad of walkPads)slab(...pad);
 // The centre projects above the four white doors. Its parapet protects
 // the lower roof and the continuous upper walkway remains behind it.
 slab(39.6,-2.58,66.4,0,front-.12);
 slab(39.56,-2.71,66.44,-2.57,front-.036,.389,warm);
 for(const {x,t,X,T,h,H,n,along} of flights){
  const step=(along?X-x:T-t)/n;
  const x0=along?x:(x+X)/2,z0=along?(t+T)/2:t;
  for(let j=0;j<n;j++){
   const u=x0+(along?step*(j+.5):0),v=z0+(along?0:step*(j+.5));
   const level=h+(H-h)*(j+(H>h?1:0))/n;
   q(u,-v,level-.201,along?step:X-x,.402,along?T-t:step,'#94938e',stone);
   q(u,-v,level+.004,along?.047:X-x-.09,.012,along?T-t-.09:.047,'#c1c0b7',fine)
  }
  for(const s of [-1,1]){
   const d=along?(T-t)/2:(X-x)/2,u=along?0:s*(d-.144),v=along?s*(d-.144):0;
   rod(stand,[x0+u,-z0+v,h-.32],[x0+u+(along?X-x:0),-z0+v-(along?0:T-t),H-.32],.24,light,bars,.258)
  }
 }
 for(const [x,t,X,T,h,H=h] of balustrades)rail(stand,x,-t,X,-T,h,H,1.053);
 // Keep the side switchbacks in an open stairwell. The landing deck
 // covers the two lowest flights, with an open view out to the tree row.
 slab(-2.36,2.27,2.46,9.95,6.41,.244,light);
 q(3.62,-4.69,.69,7.17,1.38,9.26,'#aba896',stone);
 q(5.96,-4.69,2.29,2.29,4.58,9.24,'#c5c6c0',stone);
 for(const x of [-2.27,2.35])for(const t of [2.48,9.61]){
   q(x,-t,3.147,.196,6.294,.252,light,stone);
   q(x,-t,6.278,.322,.241,.351,warm);
 }
 for(const u of [3.36,6.58,9.43]){
   q(.15,-u,5.984,4.81,.297,.238,light,stone);
   q(-1.24,-u,5.817,.522,.048,.172,'#fafbee',k.glowing)
 }
 for(const [x,t,h] of [[7.09,.19,5.47],[2.66,-.16,5.46],[-2.06,.27,1.68],[30.04,-3.17,3.85]]){
  q(x,-t,h/2,.37,h,.39,'#bab7aa',stone)
 }
 // From the stairs the round tank is straight ahead and the short
 // two-by-two panel tank sits behind the right-hand rail of the turn.
 const steel='#79817e',trim='#b5b8b1',s=roundTank.s,z=-roundTank.t;
 rod(stand,[s,z,.85],[s,z,2.86],1.124,steel,k.stainless);
 k.oval(stand,s,z,2.841,.559,.349,.559,'#9ea6a2');
 for(const h of [1.091,2.763,3.213])rod(stand,[s,z,h-.038],[s,z,h+.038],h>3?.364:1.143,trim,k.caps);
 rod(stand,[s,z,3.15],[s,z,3.35],.277,steel,k.caps);
 for(const d of [-1,1])rod(stand,[s+d*.409,z,2.975],[s+d*.409,z,3.14],.059,steel);
 // Rolled edges and inset stamped panels on the stair side. The
 // exposed end is narrow, leaving the path beside C open to view.
 const {s:x,t,w,d}=panelTank;
 q(x,-t,.611,w,1.141,d,slate,stone);
 for(let j=0;j<2;j++)for(let i=0;i<2;i++){
   const v=-t+(j-.5)*1.077,y=1.687+i*1.032;
   q(x,v,y,1.298,1.026,1.071,'#8e9187',matte);
   q(x+.659,v,y,.031,.949,.982,trim,matte);
   q(x+.68,v,y,.016,.849,.901,'#8f9086',bars);
   k.oval(stand,x+.682,v,y,.076,.397,.407,'#abae9f')
 }
 for(let i=-1;i<=1;i++){
   q(x+.699,-t+1.069*i,2.204,.038,2.107,.041,'#c7c8bb',bars);
   q(x+.706,-t,2.204+1.033*i,.044, .042,2.175,'#d2d2c4',bars)
 }
 for(const u of [x-.32,x+.32])for(const y of [1.687,2.719]){
   q(u,-t-1.084,y,.623,.986,.043,trim,matte);
   k.oval(stand,u,-t-1.108,y,.253,.399,.071,'#969b8d')
 }
 rod(stand,[x-.48,-.221,3.33],[x-.48,-.221,1.19],.093,trim,k.stainless);
 rod(stand,[x-.48,-.221,1.19],[x+.79,-.221,1.19],.096,trim,k.stainless)
}
function canopy(k){
 const {quad,rod,pt,draw,stainless,glowing,cables,lights}=k,q=draw(stand);
 // Four shallow arches flank a raised double arch over the central seats.
 const waves=[[-.98,18.82,12.16,1.18],[18.82,36.4,12.16,1.25],[36.4,54.82,13.63,1.74],
  [54.82,73.24,13.63,1.74],[73.24,90.91,12.16,1.25],[90.91,109.33,12.16,1.18]];
 for(const x of towers){
  const H=x>35&&x<73?13.79:12.42;
  q(x,-13.1,(rear+H)/2,.544,H-rear,.54,'#a29782',k.posts);
  q(x,-13.1,rear+.29,1.16,.58,1.21,'#8d897b',k.stone);
  for(const sign of [-1,1])rod(stand,[x,-13.1,H-1.8],[x+sign*2.87,-10.43,H-.36],.115,'#897b61',stainless)
 }
 for(const [a,b,h,d] of waves){
  const arch=(u,t)=>h+4*d*u*(1-u)+(.45- t*.047);
  const p=(u,t,v=0)=>[a+(b-a)*u,-t,arch(u,t)+v];
  const v=(...args)=>{const [x,z,y]=p(...args);return pt(stand.at(x,z),y)};
  const truss=(A,B,w=.069,main=false)=>rod(stand,A,B,w,main?'#918163':'#887957',main?stainless:cables);
  const n=12;
  for(let j=0;j<n;j++){
   const u=j/n,U=(j+1)/n;
   quad(v(u,-3.02),v(U,-3.02),v(U,19.8),v(u,19.8),j%2?'#9aa3ac':'#a7aeb5');
   for(const t of [-3.02,19.8])quad(v(u,t),v(U,t),v(U,t,-.31),v(u,t,-.31),'#e1e0d7');
   truss(p(u,-3,-.11),p(u,19.7,-.11),.074,true);
   for(const t of [-2.65,3,8.62,14.19,19.35]){
    truss(p(u,t,-.28),p(U,t,-.28),.112,true);
    truss(p(u,t,-1.10),p(U,t,-1.10),.082,true);
    truss(p(u,t,j%2?-.28:-1.1),p(U,t,j%2?-1.1:-.28))
   }
  }
  for(const u of [.04,.5,.96]){
   for(let i=0;i<12;i++){
    const t=i*1.83-2.6;
    truss(p(u,t,-.32),p(u,t+1.83,-.32),.088,true);
    truss(p(u,t,-1.13),p(u,t+1.83,-1.13),.07,true);
    truss(p(u,t,i%2?-.29:-1.13),p(u,t+1.83,i%2?-1.13:-.29))
   }
  }
  for(const u of [.21,.78]){
   const [x,z,y]=p(u,2.28,-1.52);
   q(x,z,y+.512,.036,1.10,.036,'#555449',k.bars);
   q(x,z,y+.063,.38,.172,.38,slate,k.posts);
   q(x,z,y-.034,.317,.061,.317,'#fff7e7',glowing);
   lights.push([...stand.at(x,z),y])
  }
 }
}
function arcade(k){
 const {draw,label,stone,bars,litPanes,reveal,hitBox,glowing,rod}=k,q=draw(stand);
 for(const [x,t,X,T] of baseRooms){
  const h=t<0?front-.476:3.6;
  q((x+X)/2,-(t+T)/2,h/2,X-x,h,T-t,'#c2bfb3',stone)
 }
 // Slabs cover only the open spans. A full-width fascia would be
 // coplanar with the masonry immediately above the white shutters.
 q(33.225,-13.27,3.45,4.65,.239,9.7,warm);
 q(19.13,-10.175,3.45,23.54,.239,3.51,warm);
 q(3.72,-9.49,1.487,7.34,2.975,.719,'#d5d5c9',stone);
 for(const x of [1.488,3.73,6.04]){
   q(x,-9.883,2.125,1.867,.822,.08,'#718891',litPanes);
   for(const dx of [-.911,0,.911])q(x+dx,-9.946,2.128,.053,.861,.065,'#e6ebea');
   for(const y of [1.707,2.544])q(x,-9.949,y,1.87,.056,.074,warm)
 }
 // Daylight through high glazing and a short rail at the stair exit.
 q(.195,-10.066,1.635,.251,3.27,.235,warm,stone);
 q(.247,-12.11,1.639,.334,3.278,.341,warm,stone);
 // At the stair the high window roof stops at the landing, t=12.28.
 // Extending it under the landing exposes two identical end faces.
 q(2.51,-14.28,3.344,4.88,.394,4,'#dfddd0',stone);
 q(.246,-14.19,3.079,.318,.302,4.16,light,stone);
 q(.246,-11.103,3.05,.316,.352,1.79,light,stone);
 q(2.592,-16.188,1.57,4.69,3.14,.153,'#e1dfd3',stone);
 k.rail(stand,.183,-12.272,.183,-16.18,.121,.121,.962,'#656d69',.126);
 q(.183,-14.226,.102,.164,.171,3.909,'#8a887e',stone);
 const side=offset(stand,4.951,-14.03,-Math.PI/2);
 reveal(side,0,.08,2.236,1.753,.704,litPanes,'#bdcfd0',3);
 q(4.852,-14.031,1.701,.244,.084,2.38,'#c8c6bf');
 q(4.929,-14.084,.133,.092,.18,4.27,'#6d6b64');
 // This sign faces the steps. The matching blade over the passage
 // can be read while approaching the high window from inside.
 q(.052,-14.291,3.072,.062,.262,1.208,'#182b43');
 label('公共卫生间',st(.009,14.291),stand.az-Math.PI/2,1.071,.17,3.075,'#f3f6fa',null);
 q(2.16,-11.989,2.922,1.612,.328,.081,'#223e54');
 label('公共卫生间',st(2.16,11.934),stand.az,1.416,.23,2.926,'#f8fdff',null);
 // Folded metal grille along the wall, clear of the route to the club.
 q(1.153,-9.946,1.517,1.6,2.835,.042,'#283738');
 for(let i=0;i<=10;i++)q(.392+i*.152,-9.986,1.505,.031,2.812,.046,'#474e4b',bars);
 for(const y of [.14,1.42,2.873])q(1.155,-10.006,y,1.574,.058,.049,'#4d5853',bars);
 for(const y of [.23,1.56])for(let j=0;j<5;j++){
   const x=.395+j*.304;
   for(const i of [0,1])rod(stand,[x+.304*i,-10.014,y],[x+.304*(1-i),-10.014,y+1.127],.022,'#697567',k.stainless)
 }
 q(4.877,-14.94,1.381,.064,.117,.259,'#fbf8ce',glowing);
 q(2.362,-14.231,3.093,.876,.056,.294,'#fff8db',glowing);
 q(33.225,-15.025,3.214,4.65,.132,6.22,'#e2dfd6',k.matte);
 // The corridor narrows to its actual soffit beside the last two runs.
 // Keep its fascia off the exposed sides of the treads.
 q(3.715,-10.935,3.214,7.29,.132,1.97,'#e2dfd6',k.matte);
 q(21.455,-10.175,3.214,28.19,.132,3.49,'#e2dfd6',k.matte);
 q(61.48,-14.73,5.139,88.96,3.94,6.79,slate);
 q(11.16,-14.78,5.23,11.62,3.99,6.67,'#b0aea2',stone);
 for(const x of [42.67,49.45,56.46,63.24]){
  q(x,2.65,2.067,3.27,2.67,.159,'#666862');
  for(const s of [-1,1]){
   q(x+s*.786,2.754,2.055,1.54,2.542,.083,'#e5e5dd');
   q(x+s*.15,2.812,2.031,.062,.324,.057,'#595c58',bars)
  }
 }
 for(const x of [11,17.43,23.86,69.54,75.64,81.74,87.84,94,100.25]){
  q(x,.091,2.132,4.63,2.48,.184,slate);
  q(x,.211,2.133,4.4,2.26,.088,'#deded8');
  for(let i=0;i<8;i++)q(x,.256,1.121+i*.287,4.4,.018,.019,'#a4aaa4',k.fine)
 }
 for(const x of [46.23,59.86]){
  q(x,2.66,2.17,1.49,2.06,.195,'#44535a',litPanes);
  for(let j=-3;j<=3;j++)q(x+.195*j,2.797,2.17,.037,2.12,.038,'#e2e5df',bars)
 }
 const inside=offset(stand,0,-8.429,Math.PI);
 for(const [x,text] of [[12.7,'男卫生间'],[24.8,'女卫生间']]){
  const d=draw(inside);
  reveal(inside,-x,.035,2.23,.046,2.5,k.lobby,'#9ba099',1,frame);
  d(-x,.125,2.782,1.79,.365,.074,'#1a3c57');
  label(text,inside.at(-x,.175),inside.az,1.54,.262,2.782,'#eff4eb',null);
  for(const z of [-1,1])d(-x+z*1.19,.096,1.306,.131,2.612,.174,warm)
 }
 for(let i=0;i<8;i++){
  const x=6.37+i*3.43;
  q(x,-10.16,3.115,1.12,.064,.41,'#fffff8',glowing);
  reveal(stand,x,-11.85,2.48,2.05,.739,litPanes,'#769196',2)
 }
 const back=offset(stand,0,-18.129,Math.PI),b=draw(back);
 for(let j=0;j<11;j++){
  const x=37.89+j*4.58;
  for(const y of [0,3.29])reveal(back,-x,.063,4.337,y+.31,y?2.37:2.97,litPanes,'#657d85',3,'#9aa39f');
  b(-x,.136,4.788,4.22,.093,.086,'#8f989a',bars)
 }
 b(-33.23,.109,3.522,4.81,.665,.169,warm);
 label('健身俱乐部',back.at(-33.26,.218),back.az,3.65,.416,3.532,'#20292c',null,'sans','A23');
 const club=offset(stand,35.54,-14.9,-Math.PI/2);
 reveal(club,0,.075,5.5,.072,2.59,k.lobby,'#899d94',5);
 label('力量训练区',club.at(0,.157),club.az,2.4,.272,2.891,'#16232b',null);
 for(let j=0;j<3;j++)q(33.22,-12.1-2.67*j,3.103,.71,.066,.592,'#eef0e2',glowing);
 hitBox('A23',st(53,7.65),stand.az,106,8.2,16.6,4.1)
}
export function grandstand(kit){
 arcade(kit);circulation(kit);seating(kit);canopy(kit)
}
