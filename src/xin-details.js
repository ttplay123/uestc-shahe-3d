import {xin} from './places.js';
import {furnishings,pots,promenade} from './xin-layout.js';

const ink='#30393d',steel='#828d92',silver='#bec7c8',navy='#264962',orange='#c86136';
export function xinDetails({draw,disc,rims,rod,posts,glowing,label,pitch,low}){
 const gui=draw(promenade);
 for(const x of pots){
   gui(x,2.11,.278,.96,.427,.455,'#6c4d37');
   gui(x,2.11,.482,1.038,.081,.491,'#9c6544');
   for(let i=-2;i<=2;i++){
     gui(x+.179*i,2.11,.661+.036*(i%2),.23,.32,.24,i%2?'#485836':'#596a3b');
     if(!low)gui(x+.18*i,2.15,.821,.065,.06,.065,i%2?'#cf6441':'#f7da97')
   }
 }
 for(const [face,u,v,w,d,kind] of furnishings){
   const f=xin.frame(face.at(u,v),face.az),q=draw(f);
   if(kind==='vending'){
     q(0,0,1.713,w,2.118,d,ink);
     q(0,.573,1.824,1.426,1.687,.093,'#335860');
     for(const s of [-1,1]){
       q(s*.735,.021,1.726,.085,2.161,1.143,'#b54c32');
       q(s*.655,.646,1.889,.031,1.457,.051,'#dbfbf8',glowing)
     }
     for(let k=0;k<5;k++){
       const h=1.163+k*.277;
       q(0,.628,h,1.288,.042,.063,silver);
       for(let j=0;j<8;j++){
         const x=(j-3.5)*.147;
         q(x,.621,h+.117,.091,.168,.104,[orange,'#97b64e','#90abcc','#bc3827','#eacf73','#4aab6b'][(j+4*k)%6],posts);
         q(x,.623,h+.211,.055,.036,.064,'#ece6d4',posts)
       }
     }
     q(0,.668,1.755,.066,1.66,.071,ink);
     q(0,.618,.872,.893,.125,.072,'#0e2128');
     label('24小时自助售货',f.at(0,.644),f.az,1.27,.128,2.647,'#fef6cd','#a3452a')
   }else if(kind==='bins'){
     const n=w>2?6:4;
     for(let j=0;j<n;j++){
       const x=w*((j+.5)/n-.5),color=['#3277a5','#505356','#588b6e','#326298','#697579','#34435e'][j];
       q(x,0,.357,w/n-.05,.64,.46,color,face===xin.home?posts:undefined);
       q(x,0,.691,w/n,.08,.485,ink,face===xin.home?posts:undefined);
       q(x,.231,.462,.152,.133,.016,'#d3d9d0')
     }
   }else if(kind==='rack'){
     const blue='#317498';
     q(0,0,1.53,w,.069,.074,blue);
     for(let x=-w/2;x<=w/2+.001;x+=w/6){
       q(x,0,.803,.069,1.514,.068,blue,posts);
       q(x,0,.206,.127,.33,.116,'#d5d5c7')
     }
   }else if(kind==='baskets'){
     for(let i=-2;i<=2;i++){
       const z=i*.63;
       q(0,z,.96,.585,.594,.572,'#96332f');
       for(let k=0;k<5;k++)q(0,z,.831+k*.105,.636,.033,.601,'#b64a3e');
       q(0,z,1.292,.491,.053,.494,'#6c3230')
     }
   }else if(kind==='stone'){
     pitch(f,0,0,.851,1.84,1.692,1.274,-.175,'#928976');
     pitch(f,.482,0,1.39,1.35,1.539,1.11,.284,'#aea690');
     q(.053,0,.191,2.278,.384,1.636,'#756f61');
     for(const s of [-1,1])q(s*1.129,.337,.248,1.149,.442,1.29,'#58653c')
   }else if(kind==='bikes'){
     if(face===xin.home){
       q(0,0,2.311,w+.12,.082,3.08,'#366c73');
       for(const s of [-1,1]){
         q(0,s*1.51,2.289,w+.129,.092,.089,ink);
         for(const x of [-4.13,0,4.13])q(x,s*1.42,1.129,.082,2.213,.078,steel,posts)
       }
     }
     const n=Math.floor(w/(low?1.68:1.03));
     for(let j=0;j<n;j++){
       const b=xin.frame(f.at((j+.5-n/2)*w/n,(j%2)*.132),f.az+1.189+j*.062);
       const a=draw(b),color=['#e3ba39',navy,'#488478',steel,'#ecb32e',ink][j%6];
       for(const s of [-1,1]){
         disc(b,s*.548,0,.394,.307,ink,rims);
         disc(b,s*.548,0,.394,.255,steel,rims);
         if(!low)for(let k=0;k<3;k++){
           const x=Math.cos(k*1.047)*.262,z=Math.sin(k*1.047)*.262;
           rod(b,[s*.548+x,0,.394+z],[s*.548-x,0,.394-z],.012,steel)
         }
       }
       for(const [x,z,X,Z] of [[-.548,.394,-.182,.842],[-.548,.394,.064,.343],[-.148,.899,.064,.343],[.06,.343,.415,.83],[.416,.886,.548,.394],[-.124,.748,.415,.79]])rod(b,[x,0,z],[X,0,Z],.041,color);
       a(-.169,0,.923,.287,.076,.17,ink);
       a(.421,0,.951,.052,.267,.047,steel);
       a(.421,0,1.083,.056,.052,.514,ink);
       a(.649,0,.871,.274,.19,.368,color)
     }
   }
 }
}
