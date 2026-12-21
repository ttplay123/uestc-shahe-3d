import * as T from 'three';
import {stand,st,offset} from './north-grid.js';
import {front,rear,edge,rows,run,aisle,top,walkPads,flights,balustrades,steps,sections,rowHeight,towers,baseRooms} from './stand-plan.js';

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
 for(const [x,t,h] of [[7.09,.19,5.47],[2.66,-.16,5.46],[.24,10.19,3.49],[4.57,11.92,3.48],[-2.06,.27,1.68],[30.04,-3.17,3.85]]){
  q(x,-t,h/2,.37,h,.39,'#bab7aa',stone)
 }
 // Riveted hot-water tank beside the last return. The landing rail
 // separates the tank and the stairs, with no barrier across the path.
 q(-3.51,-3.58,.687,2.15,1.364,4.71,slate,stone);
 for(let j=0;j<4;j++)for(let i=0;i<2;i++){
  const t=1.934+1.106*j,h=1.94+i*1.11;
  q(-3.51,-t,h,2.104,1.087,1.093,'#9d9e91',matte);
  for(const side of [-1,1])k.oval(stand,-3.51+1.041*side,-t,h,.097,.436,.443,'#a9a79a')
 }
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
 const {draw,label,stone,bars,litPanes,reveal,hitBox,glowing}=k,q=draw(stand);
 for(const [x,t,X,T] of baseRooms){
  const h=t<0?3.688:3.6;
  q((x+X)/2,-(t+T)/2,h/2,X-x,h,T-t,'#c2bfb3',stone)
 }
 q(56.58,-9.05,3.45,98.84,.239,18.1,warm);
 q(3.72,-9.49,1.487,7.34,2.975,.719,'#d5d5c9',stone);
 for(const x of [1.488,3.73,6.04]){
   q(x,-9.883,2.125,1.867,.822,.08,'#718891',litPanes);
   for(const dx of [-.911,0,.911])q(x+dx,-9.946,2.128,.053,.861,.065,'#e6ebea');
   for(const y of [1.707,2.544])q(x,-9.949,y,1.87,.056,.074,warm)
 }
 q(18.62,-15.025,3.214,34.49,.132,6.2,'#e2dfd6',k.matte);
 q(20.46,-10.18,3.214,30.19,.132,3.61,'#e2dfd6',k.matte);
 q(17.92,-10.18,.025,35.75,.052,3.61,'#918d83',k.matte);
 q(33.22,-14.95,.025,4.55,.065,5.94,'#716e63',k.matte);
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
  const x=6+i*3.63;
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
