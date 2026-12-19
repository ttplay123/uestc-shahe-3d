import * as T from 'three';
import {xin} from './places.js';
import {gardenEdge,parkedCars,mopeds,edgeLights} from './xin-layout.js';

const black='#202528',steel='#adb6ba',glass='#344c59',trim='#11191f',sides=[-1,1];
// Rounded ends and shallow bevels keep the parked silhouettes legible at
// walking height. No vehicle identity or licence plates from the reference.
export function parking({draw,rod,posts,disc,rims,finishBatch,glowing,low}){
 const q=draw(gardenEdge),wheels=[],chassis=[],cabin=[],o=new T.Object3D();
 q(31,-1.606,.034,62,.085,3.22,'#6d6e69');
 q(31,-3.195,.122,62,.248,.18,'#9b978c');
 q(31,-4.025,.085,62,.177,1.584,'#596b45');
 for(const x of edgeLights){
   q(x,-3.408,2.97,.127,5.93,.128,'#b6b9b4',posts);
   q(x,-3.408,.568,.196,1.124,.197,'#e5e0d5',posts);
   rod(gardenEdge,[x,-3.409,5.68],[x,-2.71,5.92],.074,steel);
   q(x,-2.568,5.931,.349,.115,.727,'#969ca0');
   q(x,-2.567,5.868,.288,.043,.657,'#fff1c5',glowing)
 }
 function cast(list,f,x,y,z,s,h,d,color,spin=0){
   const [a,b]=f.at(x,z);o.position.set(a,y,-b);
   o.rotation.set(spin,f.az,0,'YXZ');o.scale.set(s,h,d);o.updateMatrix();
   list.push([o.matrix.clone(),new T.Color(color)])
 }
 // Reuse a single bevelled lower body and a glazed cabin across all bays.
 function profile(points,depth,size){
   const shape=new T.Shape(points.map(([x,y])=>new T.Vector2(x,y)));
   return new T.ExtrudeGeometry(shape,{depth,bevelSize:size,bevelThickness:size,bevelSegments:low?1:2,steps:1})
     .translate(0,0,-depth/2)
 }
 for(const {u,v,color,model,length:L} of parkedCars){
   const f=xin.frame(gardenEdge.at(u,v),gardenEdge.az),a=draw(f);
   const h=[.52,.578,.686][model],w=model===2?.35:.316,l=L-.19;
   const c=model===0?-.192:-.288;
   q(u,v+1.31,.087,5.29,.012,.08,'#d5d4c7');
   for(const s of sides)q(u+2.635*s,v,.087,.076,.012,2.665,'#d5d4c7');
   a(0,0,.083,L+.28,.012,2.038,'#50534d');
   a(0,0,.096,L-.193,.015,1.978,'#363b38');
   a(0,0,.319,l,.23,1.68,black);
   cast(chassis,f,0,.124,0,l,1,1,color);
   cast(cabin,f,c,.953,0,model===0?1:1.083,h,1,glass);
   a(c-.098,0,.97+h,2.034,.072,1.395,color);
   a(c-.093,0,h+1.012,1.849,.023,1.223,color);
   for(const s of sides){
     const b=L*.5*s;
     a(b,0,.444,.045,.126,1.549,black);
     a(b*.994,0,.615,.066,.219,.834,s<0?color:trim);
     a(s*L*.505,0,.582,.045,.137,.406,'#2c507d');
     a(s*L*.507,0,.414,.049,.058,1.364,'#575958');
     for(const sign of sides)a(s*L*.506,sign*.618,.749,.041,.098,.327,s<0?'#d3433d':'#f5e6d6');
     a(b,.583*s,.767,.071,.14,.51,s<0?'#aa2e29':'#dce1d7');
     a(b,-.583*s,.767,.071,.14,.51,s<0?'#aa2e29':'#dce1d7');
     for(const sign of sides){
       const x=sign*l*.322;
       cast(wheels,f,x,w+.088,s*.809,w,.239,w,black,Math.PI/2);
       cast(wheels,f,x,w+.088,s*.937,w*.637,.05,w*.637,steel,Math.PI/2);
       if(!low)for(let j=0;j<5;j++){
         const t=j*Math.PI*.4;
         a(x+Math.sin(t)*.122,s*.966,w+.088+.122*Math.cos(t),.061,.067,.031,'#495159')
       }
     }
     a(.799,s*.953,.989,.194,.121,.196,color);
     a(c-.06,s*.778,.937+h/2,.093,h,.074,trim);
     a(c,s*.828,.937,2.82,.042,.06,steel);
     for(const x of [c+.12,c-1.086])a(x,.902*s,.844,.158,.047,.044,steel);
     for(const dir of sides){
       const r=model===0?1:1.083;
       rod(f,[c+(dir<0?-1.36:1.574)*r,s*.777,.943],
         [c+(dir<0?-1.097:.881)*r,s*.769,.967+h],.075,color)
     }
     if(model===2)a(c-.17,s*.584,h+1.067,1.981,.05,.051,steel)
   }
 }
 const mat=new T.MeshPhongMaterial({shininess:32,specular:0x232623});
 finishBatch(chassis,profile([[-.5,.342],[-.482,.743],[-.386,.843],[.237,.849],[.469,.749],[.5,.649],[.5,.356],[.452,.307],[-.454,.307]],1.66,.038),mat);
 finishBatch(cabin,profile([[-1.346,0],[-1.074,.984],[.875,.984],[1.553,0]],1.486,.028),mat);
 finishBatch(wheels,new T.CylinderGeometry(1,1,1,low?10:16),new T.MeshLambertMaterial());
 for(const [i,f] of mopeds.entries()){
   const a=draw(f),color=i?'#434b54':'#99374f';
   for(const s of sides){
     disc(f,s*.567,0,.328,.218,black,rims);
     disc(f,s*.567,.039,.328,.159,steel,rims);
     rod(f,[s*.567,0,.328],[s*.338,0,.73],.081,color);
     rod(f,[.32,s*.182,.993],[.314,s*.253,1.217],.019,steel);
     a(.311,s*.251,1.229,.108,.087,.073,trim)
   }
   a(0,0,.327,.892,.084,.36,trim);
   a(-.353,0,.541,.724,.319,.452,color);
   a(-.281,0,.743,.656,.104,.417,'#393036');
   a(.402,0,.741,.211,.389,.386,color);
   a(.494,0,.846,.085,.115,.27,'#efe8cf');
   a(.34,0,.99,.062,.062,.737,black);
   if(i) a(-.659,0,.951,.391,.409,.396,black);
   else{
     for(const s of sides)rod(f,[.441,s*.166,.955],[.265,s*.266,1.822],.024,steel);
     a(-.093,0,1.815,1.343,.077,.763,'#4f6086');
     a(-.096,0,1.876,1.123,.049,.63,'#6378a1')
   }
 }
}
