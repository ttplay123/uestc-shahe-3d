import * as T from 'three';
import {xin} from './places.js';
import {parkingRows,binBay,directionPost,vanBay} from './xin-verges.js';
import {garageCar} from './xin-north-plan.js';
import {gardenEdge,parkedCars,mopeds,edgeLights} from './xin-layout.js';

const black='#202528',steel='#adb6ba',glass='#344c59',trim='#11191f',sides=[-1,1];
// Horizontal sections of the painted body and the glazed cabin. Lofting
// them keeps a continuous curve from bumper to bonnet at walking height.
// Each section is [height, rear, front, half width], local +x points forward.
function shell(rows){
 const vertices=[],index=[];
 let count=0;
 for(const [height,back,nose,w] of rows){
   const bevel=Math.min(.38,(nose-back)*.148);
   const half=[[nose,0],[nose-.046*bevel,.57*w],[nose-.172*bevel,.816*w],
     [nose-.49*bevel,.954*w],[nose-bevel,.99*w],[(nose+back)*.5,w],
     [back+bevel,.99*w],[back+.49*bevel,.956*w],[back+.172*bevel,.814*w],
     [back+.045*bevel,.58*w],[back,0]];
   const ring=half.concat(half.slice(1,-1).reverse().map(([x,v])=>[x,-v]));
   count=ring.length;
   const start=vertices.length/3;
   for(const [x,v] of ring)vertices.push(x,height,v);
   if(start)for(let i=0;i<count;i++){
     const a=start+i,b=start+(i+1)%count;
     index.push(a-count,a,b,b,b-count,a-count)
   }
 }
 for(let i=1,top=vertices.length/3-count;i<count-1;i++){
   index.push(0,i,i+1,top,top+i+1,top+i)
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
 g.setIndex(index);g.computeVertexNormals();
 return g
}
const sill=[
 [.259,-2.027,2.114,.766],[.289,-2.117,2.176,.819],[.379,-2.156,2.199,.852],
 [.566,-2.196,2.2,.885],[.713,-2.2,2.181,.895],[.796,-2.174,2.101,.885],
 [.887,-2.033,1.749,.849],[.949,-1.697,1.284,.796],[.971,-1.466,1.009,.736]
];
const windscreen=[
 [[0,-1.603,1.482,.795],[.204,-1.452,1.296,.762],[.81,-.954,.736,.663],
  [.97,-.711,.532,.617],[1,-.557,.423,.589]],
 [[0,-1.552,1.488,.797],[.182,-1.503,1.378,.764],[.853,-1.178,.841,.691],
  [.967,-1.061,.688,.647],[1,-.89,.571,.625]]
];
// Modelled silhouettes and unmarked plates keep real vehicle details private.
export function parking({draw,rod,posts,disc,rims,finishBatch,glowing,low,label,lobby,reflection}){
 const q=draw(gardenEdge),wheels=[],chassis=[],cabin=[[],[]],roofs=[],o=new T.Object3D();
 for(const {start,step,count,back,front,end} of parkingRows){
   const stripe='#f0eddf';
   for(let i=0;i<=count;i++)q(start+i*step,(back+front)/2,.051,.089,.009,front-back+.085,stripe);
   for(const v of [back,front])q((start+end)/2,v,.051,end-start,.009,.086,stripe)
 }
 // Four sorting bins facing traffic from the gate. The central return
 // is a broad open road; only the cabinet itself is a solid object.
 const bins=draw(binBay);
 bins(0,0,.64,2.02,1.186,.78,black);
 bins(0,0,1.296,2.091,.119,.852,trim);
 for(let i=0;i<4;i++){
   const u=(i-1.5)*.493;
   bins(u,.398,.556,.457,.97,.067,['#147cb2','#b75137','#398348','#74828a'][i]);
   bins(u,.439,.912,.203,.079,.016,trim);
   bins(u,.448,.892,.137,.018,.009,steel);
   bins(u,.397,1.134,.393,.166,.045,'#151c1e');
   const name=['可回收物','有害垃圾','厨余垃圾','其他垃圾'][i];
   label(name,binBay.at(u,.437),binBay.az,.404,.102,.439,'#eeeede');
   for(const s of sides)rod(binBay,[u+.085*s,.443,.58],[u,.443,.754],.012,'#eeeede');
   bins(u,.443,.581,.168,.013,.015,'#eeeede')
 }
 const [x,v]=directionPost;
 q(x,v,1.571,.064,3.113,.066,'#878e88',posts);
 q(x,v,2.86,.263,.424,.051,'#b9c2bc');
 q(x-.469,v,1.991,.943,.216,.054,'#225372');
 for(const t of [-1,1]){
   q(x-.469,v+.039,1.991+t*.091,.942,.012,.014,'#d1e3df');
   rod(gardenEdge,[x-.945,v,1.991+t*.083],[x-1.046,v,1.991],.085,'#285374');
   rod(gardenEdge,[x-.935,v+.065,1.991+t*.085],[x-1.04,v+.065,1.991],.012,'#dfede4')
 }
 label('应急供水',gardenEdge.at(x-.465,v+.037),gardenEdge.az,.823,.153,1.989,'#edeedf');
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
 for(const {face:f,color,model,length:L} of [...parkedCars,garageCar]){
   const a=draw(f),sedan=model===0,style=sedan?0:1;
   const h=[.506,.578,.686][model],w=model===2?.35:.316,l=L-.19;
   const c=sedan?-.153:-.226,r=sedan?1:model===1?.962:1.074;
   const top=.946+h,back=sedan?-.776:-1.117,front=sedan?.633:.794;
   a(0,0,.285,l-.154,.15,1.607,black);
   cast(chassis,f,0,0,0,L/4.4,1,1,color);
   cast(cabin[style],f,c,.941,0,r,h,1,glass);
   cast(roofs,f,c+(back+front)*.5*r,top-.039,0,(front-back)*r,1,sedan?.968:1,color);
   for(const s of sides){
     const b=L*.5*s;
     a(b,0,.413,.076,.088,1.189,trim);
     a(b,0,.556,.058,.217,1.014,s<0?color:trim);
     a(b+s*.046,0,.56,.036,.139,.406,'#2c507d');
     a(b+s*.031,0,.362,.055,.041,1.26,'#555958');
     if(s>0){
       a(b-.016,0,.699,.061,.142,1.101,trim);
       a(b+.019,0,.779,.031,.017,1.172,steel);
       if(!low)for(let k=-4;k<=4;k++)a(b+.033,k*.103,.547,.012,.162,.014,'#45494d')
     }
     for(const dir of sides){
       const lens=s<0?'#d3433d':'#f2f5e2';
       const point=(x,v,y)=>[b-s*x,dir*v,y];
       rod(f,point(.008,.412,.73),point(.078,.727,.742),.123,s<0?'#922336':trim,.101);
       rod(f,point(-.063,.409,.738),point(.008,.725,.752),.061,lens,.052);
       rod(f,point(.058,.718,.75),point(.332,.844,.796),.063,s<0?'#c03638':steel);
       rod(f,point(.035,.543,.39),point(.105,.754,.451),.074,trim)
     }
     for(const sign of sides){
       const x=sign*l*.322;
       cast(wheels,f,x,w+.057,s*.809,w,.239,w,black,Math.PI/2);
       cast(wheels,f,x,w+.057,s*.937,w*.713,.032,w*.713,steel,Math.PI/2);
       cast(wheels,f,x,w+.057,s*.959,w*.62,.018,w*.62,trim,Math.PI/2);
       cast(wheels,f,x,w+.057,s*.977,.079,.021,.079,steel,Math.PI/2);
       for(let j=0,n=low?5:8;j<n;j++){
         const t=j*Math.PI*2/n;
         const pt=d=>[x+Math.sin(t)*d,s*.974,w+.057+d*Math.cos(t)];
         rod(f,pt(.04),pt(w*.663),.041,steel,.022)
       }
     }
     // Raked pillars, thin sill trim and door handles on both sides.
     const post=(x,z,t)=>[c+x*r,s*z,.941+h*t];
     rod(f,post(-.04,.797,0),post(-.138,.655,.962),.079,trim);
     rod(f,post(1.281,.708,.016),post(front-.144,.614,.957),.064,color);
     rod(f,post(-1.351,.709,.01),post(back+.1,.606,.962),sedan?.106:.129,color);
     rod(f,post(back+.047,.647,.948),post(front-.069,.647,.948),.064,color);
     a(c-.043,s*.795,.95,2.498*r,.034,.047,steel);
     a(c-.048,s*.891,.661,.013,.445,.015,'#666760');
     a(0,s*.857,.354,2.41,.044,.061,steel);
     a(.756,s*.907,.991,.125,.049,.318,trim);
     a(.794,s*1.019,1.046,.134,.094,.204,color);
     for(const x of [c+.134,c-1.012])a(x,.861*s,.831,.167,.039,.058,steel);
     if(model===2)a(c-.16,s*.565,top+.062,1.938,.044,.047,steel)
   }
 }
 const mat=new T.MeshPhongMaterial({shininess:34,specular:0x323539});
 const screen=new T.MeshPhongMaterial({shininess:57,specular:0x797e86,envMap:reflection,
   reflectivity:.172,combine:T.MixOperation});
 finishBatch(chassis,shell(sill),mat);
 finishBatch(roofs,shell([[0,-.491,.493,.657],[.052,-.466,.442,.611],[.095,-.319,.293,.429]]),mat);
 for(const [i,group] of cabin.entries())finishBatch(group,shell(windscreen[i]),screen);
 // Short covered parcel tricycle beside the kiosk, parked clear of its
 // service window. No tracking numbers, plates or package labels.
 const van=draw(vanBay);
 van(0,0,.062,2.92,.026,1.18,'#4d504b');
 van(.04,0,.386,2.463,.197,1.016,black);
 van(.547,0,1.137,1.699,1.334,1.131,'#1c2228');
 van(-.85,0,.839,.549,.537,.924,black);
 van(-.793,0,1.116,.538,.117,.922,'#464747');
 van(-1.01,0,1.845,1.159,.093,1.092,black);
 van(-.997,0,1.876,1.09,.063,1.118,trim);
 van(-1.347,0,1.361,.062,.735,.913,'#305364',lobby);
 for(const s of sides){
   cast(wheels,vanBay,.935,.327,s*.48,.276,.183,.276,black,Math.PI/2);
   cast(wheels,vanBay,.935,.327,s*.577,.154,.023,.154,steel,Math.PI/2);
   van(.547,s*.577,.57,1.698,.039,.034,'#b8413e');
   van(.557,s*.572,1.774,1.705,.034,.038,steel);
   van(-.447,s*.477,1.348,.052,.984,.049,black);
   rod(vanBay,[-1.468,s*.457,.731],[-1.212,s*.457,1.857],.064,black);
   van(1.411,s*.449,1.165,.052,1.337,.063,steel);
   van(-1.456,s*.374,.749,.065,.113,.117,'#ecede6')
 }
 cast(wheels,vanBay,-1.173,.314,0,.267,.224,.267,black,Math.PI/2);
 van(-1.28,0,.701,.345,.342,.901,'#25292b');
 disc(vanBay,.886,.593,1.373,.331,'#f2efed');
 disc(vanBay,.886,.601,1.373,.291,black);
 label('SF',vanBay.at(.886,.614),vanBay.az,.491,.351,1.384,'#f6f4e8',null,'latin');
 const end=xin.frame(vanBay.at(-1.463,0),vanBay.az-Math.PI/2);
 label('顺丰速运',end.at(0,.021),end.az,.582,.137,.787,'#f2f2e7');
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
