import {uv,span,site} from './north-grid.js';
import {surveyedDoors} from './video-districts.js';
import {terraceLevel} from './garden-plan.js';
import {linkAxis} from './college-plan.js';
import {between,dormRoad} from './racket-plan.js';
import {poolStreet} from './swim-lane.js';
import {parcel,frontDoors,stripeDoor} from './video-rooms.js';

// Only name the actual approach. An oblique path can pass close to an
// unrelated road on the other side of a court or a building.
const along=(pts,w)=>{
 const edges=pts.slice(1).map((pt,i)=>span(site(...pts[i]),site(...pt)));
 return p=>edges.some(f=>{
   const [x,z]=f.local(p);
   return Math.hypot(Math.max(0,Math.abs(x)-f.len/2),z)<w
 })
};
const courts=along(between,2.04),dorms=along(dormRoad,4.63);
export function surveyLocation(p){
 const [u,v]=uv(p);
 if(u< -204||v< -257||u>348||v>372)return;
 if(v>210&&u< -58){
   const [s,z]=poolStreet.local(p),h=-z;
   if(s>=-41&&s<4.24&&h>4.2&&h<30.12)return s<-30?'清运小院 · 铁皮房':'清运小院';
   if(s>=-5&&s<=4.5&&h>1.34&&h<=4.2)return '清运小院 · 铁门';
   if(s>70&&s<83&&h>-3.44&&h<6.36)return '泳池旁白门';
   if(s>12&&s<24&&h>.42&&h<4.39)return '运动卡办理处';
   if(s>=-4.76&&s<=78&&h>-5.66&&h<4.41)return '网球场外侧';
   if(s>-6.19&&s<4.54&&h>-43.51&&h<=-5.66)return '游泳池外侧'
 }
 for(const {f,w,toe,title} of surveyedDoors){
   const reach=w*.5+toe+8;
   if(Math.abs(p[0]-f.center[0])>reach||Math.abs(p[1]-f.center[1])>reach)continue;
   const [x,z]=f.local(p);
   if(z>-.14&&z<toe+6.43&&Math.abs(x)<w/2+2.4)return title
 }
 if(v>276&&v<314&&u>-16&&u<40){
   const [x,z]=parcel.local(p);
   if(z>=0&&z<7.6&&x>=-.73&&x<35.8){
     if(x>=25.2)return '顺丰速运';
     if(x<3)return '菜鸟驿站 · 收银门';
     if(Math.abs(x-11)<2.85)return '菜鸟驿站 · 取件门';
     return '菜鸟驿站'
   }
 }
 if(u>127.98&&u<188){
   if(v>=170.1&&v<176.4){
     if(u>=145&&u<=158.4&&v<174.94)return '校园卡服务窗口';
     if(Math.abs(u-stripeDoor.u)<2.344)return '风华餐厅 · 蓝棚帘门';
     return '风华餐厅后巷'
   }
   if(v>112&&v<=127){
     if(frontDoors.some(d=>Math.abs(d.u-u)<d.w*.5+.98))return '风华餐厅 · 正门';
     return '风华餐厅前广场'
   }
 }
 if(u>126&&u<140.39&&v>=176.4&&v<200.01)return v>191.84?'文印中心':'文印中心前 · 单车棚';
 if(v>=184&&v<324){
   if(terraceLevel(p)>.01)return '宿舍区小花园';
   if(v>244&&v<274&&u>22.73&&u<41)return '14 栋旁小路';
   if(u< -30&&v<258&&courts(p))return '球场间步道';
   if(u<6&&dorms(p))return '小花园旁宿舍路';
   if(u>-8&&u<10&&v<213&&v>192)return '花园旁车库'
 }
 if(u>=-52&&u<=13&&v>5.21&&v<26){
   const [x,z]=linkAxis.local(p);
   return Math.abs(x)<5&&Math.abs(z)<2.61?'四教连廊':'科技实验大楼内院'
 }
 if(v<-100&&v>-192&&u>-11.4&&u<116.41)return '主楼后花园';
 if(v<-101&&v>-128.45&&(u>-74&&u<=-11.4||u>=116.41&&u<181))return '主楼后林荫路';
 if(u>228&&u<324&&v< -15.31&&v> -42.04)return '校车停放区';
 if(u>196&&u<223&&v> -42&&v< -23)return '爱国力行 · 奋斗逐梦';
 if(u>191.8&&u<205&&v> -109.43&&v< -100.25)return '医学广场题字石';
 if(u>150&&u<275&&v> -247&&v< -229)return '一教与二教之间';
 if(u>192&&u<268&&v> -156&&v< -109.43)return '逸夫楼前广场'
}
