import {xin} from './places.js';
import {lockers,gatePosts} from './xin-layout.js';
import {pavement} from './paving.js';
import * as T from 'three';

const {gate,frame}=xin;
const steel='#889295',dark='#283439',blue='#175484',gold='#e9ac25',cream='#f5f2df';
export function xinEntrance({draw,rod,posts,glowing,pitch,segment,crest,label,hitBox,lobby,low},scene){
 const q=draw(gate),at=gate.at;
 const group=new T.Group();group.position.set(gate.center[0],0,-gate.center[1]);group.rotation.y=gate.az;scene.add(group);
 pavement(group,'asphalt',-5.7,-10.86,6.9,7.27,.049);
 pavement(group,'slabs',6.76,-10.78,40.54,-3.95,.058);
 pavement(group,'asphalt',-5.7,6.98,5.88,15.87,.044);
 for(const [u,v] of gatePosts)q(u,v,1.26,.105,2.51,.106,steel);
 for(const s of [-1,1]){
   const u=s*4.34;
   for(const k of [-1,1]){
     pitch(gate,u+k*.715,0,2.815,1.56,.072,4.17,-k*.251,blue);
     q(u+k*1.39,0,2.481,.069,.366,4.04,'#0c457a');
     q(u,k*2.006,2.573,2.887,.473,.077,'#144c7a');
     q(u,k*2.01,2.79,1.607,.187,.091,'#144c7a');
     const f=frame(at(u,k*2.077),gate.az+(k<0?Math.PI:0));
     crest(f,0,0,2.792,.176);
     label('电子科技大学 党委保卫部（保卫处）',f.at(0,.031),f.az,2.61,.196,2.487,cream,null,'sans','G04');
     rod(gate,[u+s*1.34,-1.79,.13],[u+s*1.34,1.79,2.46],.037,steel);
     q(u,k*1.61,2.404,2.61,.038,.045,steel)
   }
   q(s*5.709,0,1.15,.035,2.28,3.64,'#23547c');
   q(u,.25,2.483,1.12,.057,.195,'#fcf6d6',glowing);
   q(s*2.861,.061,.56,.373,1.12,.52,gold);
   q(s*2.861,.061,1.139,.367,.078,.5,dark);
   for(const h of [.126,1.028]){
     q(s*1.452,0,h,2.73,.089,.082,gold);
     for(let i=0;i<6;i++)q(s*(.289+i*.433),0,h,.208,.092,.09,dark)
   }
   for(let j=0;j<7;j++){
     const x=s*(.158+j*.404);
     q(x,0,.589,.058,1.062,.061,'#eec550');
     for(const h of [.247,.771,1.125])q(x,0,h,.063,.153,.07,dark)
   }
   q(s*1.49,3.559,.063,.145,.014,2.027,cream);
   for(const k of [-1,1])segment(at(s*1.49,3.56-s*1.193),at(s*1.49+k*.372,3.56-s*.402),.062,.145,.016,cream);
   q(s*5.11,-5.847,.073,.108,.012,6.855,'#d3ac60');
   q(0,-5.847+s*3.411,.073,10.35,.012,.092,'#d3ac60')
 }
 q(0,6.86,.061,.144,.012,12.72,'#caa357');
 for(const s of [-1,1])for(let k=-7;k<=7;k++){
   const a=Math.max(-5.1,k*1.4-3.41),b=Math.min(5.1,k*1.4+3.41);
   if(b>a)segment(at(a,-5.847+s*(a-k*1.4)),at(b,-5.847+s*(b-k*1.4)),.073,.089,.013,'#d3ac60')
 }
 hitBox('G04',gate.center,gate.az,11.53,3.08,3.93,1.54);
 for(const [f,w,color] of lockers){
   const c=draw(f),n=Math.round(w/.39);
   c(0,-.346,1.177,w,2.053,.706,color);
   c(0,-.274,2.248,w+.086,.088,1.007,'#50565a');
   c(0,.044,2.094,w-.051,.195,.082,color===gold?gold:'#936b2f');
   label(color==='#f5f3e8'?'淘宝闪购  取餐柜':'美团外卖  取餐柜',f.at(0,.107),f.az,1.64,.162,2.093,cream,null,'sans','G04');
   for(let j=0;j<n;j++){
     const x=(j+.5-n/2)*(w-.134)/n;
     for(let i=0;i<6;i++){
       const z=.333+i*.301;
       c(x,.02,z,(w-.134)/n-.024,.281,.047,'#ecece3');
       c(x,.054,z,.171,.109,.018,dark);
       if(!low)c(x,.067,z+.091,.063,.018,.015,steel)
     }
     if(j%2===0)c(x,-.301,.089,.079,.18,.079,steel)
   }
 }
 q(7.66,-.3,1.585,3.97,3.125,.34,'#948974');
 // Right turn on the sidewalk. Number 238 is the address visible at the corner.
 const street=frame(at(0,-4.69),gate.az+Math.PI),shop=draw(street);
 shop(-23.59,-3.14,2.167,33.7,4.33,6.474,'#b8ad95');
 shop(-23.59,.142,1.733,33.6,3.44,.12,'#282e2d');
 shop(-23.59,.257,3.881,33.9,.949,1.725,'#d5cec3');
 shop(-23.59,.117,4.454,33.82,.217,1.515,'#545e60');
 for(let i=0;i<7;i++){
   const u=-9.2-i*4.767;
   shop(u,.256,1.616,4.19,3.158,.091,'#344d54',lobby);
   shop(u+2.24,.247,1.657,.378,3.317,.474,'#d3c9ac');
   shop(u,.31,1.616,.068,3.115,.069,steel);
   shop(u,.777,3.288,2.5,.062,.119,'#fff9dc',glowing);
   shop(u,.363,2.748,4.22,.498,.092,['#536347','#833e31','#305473'][i%3]);
   if(i<3)for(let j=0;j<5;j++){
     const h=.346+(j%3)*.126;
     shop(u+1.56,.306,h*(j+.5)*.522,.721,.22,.421,['#b4432e','#e3c673','#71937f'][j%3])
   }
 }
 shop(-11.938,.5,2.828,.911,.564,.112,'#123456');
 label('238号',street.at(-11.938,.569),street.az,.774,.277,2.733,cream,null,'sans');
 label('一环路东二段',street.at(-11.938,.57),street.az,.862,.142,2.971,cream,null,'sans');
 const tent=frame(at(23.7,-9.28),gate.az);
 draw(tent)(0,0,.949,3.014,1.893,1.45,'#757772');
 for(const s of [-1,1]){
   pitch(tent,s*.794,0,2.29,1.681,.071,1.65,-s*.292,'#214982');
   draw(tent)(s*1.516,0,1.073,.044,2.125,1.51,blue)
 }
}
