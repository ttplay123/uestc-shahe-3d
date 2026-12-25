import * as T from 'three';
import {stand,st} from './north-grid.js';
import {arcade} from './stand-arcade.js';
import {front,rear,edge,rows,run,aisle,top,walkPads,flights,balustrades,steps,sections,standSeats,rowHeight,toeSpace,towers,panelTank,roundTank} from './stand-plan.js';

const slate='#8e8f8c',light='#c7c5ba',warm='#e1ddd2';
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
 for(const [x,X,first] of sections){
  if(first){
   for(const u of [x+.012,X-.012]){
     kit.rail(stand,u,-aisle-.48,u,-aisle-run*first+.31,front+.22,rowHeight(first-1),.943);
   }
  }
  const lip=aisle+first*run;
  const level=rowHeight(first-1);
  if(first){
   const edge=lip-.279;
   q((x+X)/2,-(aisle+edge)/2,(front+3.48)/2,X-x,front-3.48,edge-aisle,slate,stone);
   q((x+X)/2,-(edge+lip+toeSpace)/2,(level+3.48)/2,X-x,level-3.48,lip+toeSpace-edge,slate,stone);
   kit.rail(stand,x+.041,-edge-.041,X-.041,-edge-.041,level,level,.902)
  }else{
   q((x+X)/2,-lip-toeSpace/2,(front+3.48)/2,X-x,front-3.48,toeSpace,slate,stone)
  }
  for(let j=first;j<rows;j++){
   const a=aisle+run*j+toeSpace,b=Math.min(top,a+run),z=rowHeight(j);
   q((x+X)/2,-(a+b)/2,(z+3.48)/2,X-x,z-3.48,b-a,slate,stone);
   q((x+X)/2,-a-.03,z+.003,X-x,.01,.054,'#c8c7b9',bars)
  }
 }
 standSeats((u,t,h,key,i,j)=>{
   const [a,b]=st(u,t);
   transform.position.set(a,h,-b);transform.rotation.set(0,stand.az,0);transform.updateMatrix();
   const tint=new T.Color(colors[key]).multiplyScalar(.91+.137*(i*7%13)/12+.055*Math.sin(j+1));
   seats.push([transform.matrix.clone(),tint]);
   q(u,-t-.213,h+.181,.083,.034,.012,'#dadcd3',fine)
 });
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
 slab(.03,.02,6.14,8.68,6.54,.246,light);
 // Carry the two upper runs on a stepped plinth. This stops at their
 // own outside stringers; it does not run under the last run to grade.
 q(8.13,-.864,2.577,3.974,5.14,2.186,'#c3c1b7',stone);
 q(7.165,-5.324,1.506,2.03,3.012,6.72,'#c4c3bb',stone);
 // The bottom of this support ends at the rear face of the sinks.
 // Only the lintel can extend beyond that line over the two doors.
 q(9.15,-5.965,2.488,1.94,4.976,8.01,'#cbc9c1',stone);
 q(9.15,-10.735,4.222,1.94,1.515,1.53,'#d5d3ca');
 q(5.072,-5.89,.677,2.129,1.354,5.58,'#b8b5a9',stone);
 q(4.02,-1.8,.681,4.17,1.362,2.49,'#b2afa5',stone);
 q(2.96,-.42,.41,5.907,.818,.856,slate,stone);
 q(.98,-4.285,.422,1.887,.837,8.562,'#abaa9d',stone);
 rail(stand,.067,-.08,.067,-8.59,.851,.851,.984,'#868d87');
 rail(stand,.088,-8.573,1.84,-8.573,.86,.86,1,'#777e78');
 for(const x of [.16,6.018])for(const t of [.218,8.529]){
   q(x,-t,3.147,.231,6.294,.245,light,stone);
   q(x,-t,6.14,.337,.293,.363,warm)
 }
 for(const u of [.19,4.83,8.49]){
   q(3.08,-u,6.137,6.13,.297,.226,light,stone);
   q(2.96,-u,5.961,.522,.048,.172,'#fafbee',k.glowing)
 }
 q(30.04,3.17,1.88,.37,3.76,.39,'#bab7aa',stone);
 // The two folded leaves frame the view of the tree and narrow rail.
 for(const x of [1.92,3.985]){
   q(x,-8.691,1.605,.136,3.21,.192,'#253234',bars);
   for(const dx of [-.061,.061])for(let i=0;i<6;i++){
     q(x+dx,-8.34-i*.09,1.561,.034,3.024,.039,'#3b4441',bars)
   }
   for(const y of [.146,.977,1.665,2.891])q(x,-8.558,y,.174,.061,.564,'#2f3732',bars);
   for(const y of [.186,1.515])for(const j of [-1,1])
     rod(stand,[x,-8.56+j*.24,y],[x,-8.56-j*.24,y+1.26],.026,'#6e7973',k.stainless)
 }
 q(2.952,-8.609,3.322,2.23,.247,.187,'#4c5552',bars);
 // Coming down towards the field, the cylinder is visible beyond the
 // first rail. The embossed panel tank is inside the return on the right.
 const steel='#707975',trim='#b1b8b3',s=roundTank.s,z=-roundTank.t,r=roundTank.r;
 rod(stand,[s,z,.818],[s,z,2.805],r*2,steel,k.stainless);
 k.oval(stand,s,z,2.798,r,.403,r,'#929a94');
 for(const h of [.99,2.763,3.213])rod(stand,[s,z,h-.038],[s,z,h+.038],h>3?.364:r*2+.026,trim,k.caps);
 rod(stand,[s,z,3.15],[s,z,3.35],.277,steel,k.caps);
 for(const d of [-1,1])rod(stand,[s+d*.409,z,3.048],[s+d*.409,z,3.193],.059,trim);
 const {s:x,t,w,d}=panelTank;
 q(x,-t,1.091,w,.508,d,slate,stone);
 q(x,-t,2.371,w,2.052,d,'#9b9e91',matte);
 for(const i of [-1,1])for(const j of [-1,1]){
   const v=-t+j*d/4,y=2.371+i*.514;
   q(x+w/2+.012,v,y,.029,.971,d/2-.05,'#777f76',matte);
   q(x+w/2+.03,v,y,.016,.925,d/2-.097,'#b4b7a8',bars);
   k.oval(stand,x+w/2+.044,v,y,.096,.409,.396,'#a1a597');
   for(const side of [-1,1]){
     const u=x+j*w/4;
     q(u,-t+side*(d/2+.015),y,w/2-.038,.983,.032,trim,matte);
     k.oval(stand,u,-t+side*(d/2+.034),y,.344,.399,.069,'#92988e')
   }
 }
 for(let i=-1;i<=1;i++){
   q(x+w/2+.049,-t+d*i/2,2.371,.037,2.107,.041,'#c7c8bb',bars);
   q(x+w/2+.053,-t,2.371+1.031*i,.044,.042,d+.093,'#d2d2c4',bars)
 }
 rod(stand,[x-.48,-1.004,3.41],[x-.48,-1.004,1.19],.093,trim,k.stainless);
 rod(stand,[x-.48,-1.004,1.19],[x+.79,-1.004,1.19],.096,trim,k.stainless)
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
export function grandstand(kit){
 arcade(kit);circulation(kit);seating(kit);canopy(kit)
}
