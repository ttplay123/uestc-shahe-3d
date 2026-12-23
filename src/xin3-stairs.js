import {plan as P} from './xin3-plan.js';
import {F} from './xin3-kit.js';

const {back:B,top:U,rise:h,first:a,last:t,landing:b,steps:N,ceiling:H}=P;
const half=h/2;
const wall='#e8e5da',cream='#e2dac5',rim='#756f63',dark='#202b2e',line='#444441';
const step=(a-t)/N,ratio=half/(a-t);
export function stairs(d,f,e){
 const x=e.stairs,q=d.box,rod=d.rod;
 for(const sign of [-1,1]){
   const base=f===1?-.614:0;
   q(x+sign*1.71,(B+U)/2,(h+base)/2,.159,h-base,U-B,wall,F.plaster);
   if(f===1)q(x+sign*1.619,(B+P.lowerEnd)/2,-.465,.024,.121,P.lowerEnd-B,rim,F.stone);
 }
 rod([x-1.507,B+.244,f===1?-.515:0],[x-1.507,B+.244,h],.078,'#838983');
 // Solid landing at each corridor. Slabs between floors only span the
 // stair width. The void and the space below the landing stay open.
 q(x,(U+a)/2,-.089,3.333,.178,U-a,cream,F.ceramic);
 const feet=(z,i)=>i*h/2+(i?z-t:a-z)*ratio;
 function rail(z,y,Z,Y){
   rod([x,z,y+.922],[x,Z,Y+.922],.077,dark,F.plain,true);
   rod([x,z,y+.177],[x,Z,Y+.177],.028,dark,F.plain,true);
   for(let i=0;i<=9;i++){
     const v=z+(Z-z)*i/9,k=y+(Y-y)*i/9;
     rod([x,v,k-.021],[x,v,k+.937],i%9?.023:.047,dark,F.plain,true);
     if(i%3!==1)continue;
     const u=(Z-z)/9,r=(Y-y)/9;
     for(const s of [-1,1]){
       rod([x,v,k+.545],[x,v+.5*u,k+.54+s*.221+r*.5],.022,dark,F.plain,true);
       rod([x,v+.5*u,k+.54+s*.221+r*.5],[x,v+u,k+.545+r],.022,dark,F.plain,true)
     }
   }
 }
 function tread(xs,z,y,depth,rise,forward,i){
   const w=1.554,front=z+forward*depth/2;
   q(xs,z,y-rise/2-.023,w,rise+.046,depth,cream,F.ceramic);
   q(xs,front+forward*.002,y-rise/2-.011,w-.011,rise-.018,.01,'#d9d0bd',F.ceramic);
   q(xs,front,y-.009,w+.01,.024,.029,'#847b6b',F.ceramic);
   for(let j=0;j<4;j++)q(xs,front-forward*(.036+.012*j),y+.003,w-.049,.006,.006,line);
   q(xs+(xs<x?-.765:.765),z,y+.033,.067,.103,depth+.002,'#b8af9a',F.ceramic);
   if(i===3)d.panel('step',xs,front+forward*.011,y-rise*.54,.363,.106,forward>0?0:Math.PI)
 }
 if(f<6){
   q(x,(b+B)/2,half-.079,3.364,.158,b-B,cream,F.ceramic);
   q(x,(t+b)/2,half-.079,3.351,.158,t-b,cream,F.ceramic);
   for(const i of [0,1]){
     const k=i?1:-1,xs=x-k*.839;
     const z0=i?t:a,z1=i?a:t;
     for(let j=0;j<N;j++){
       const z=z0+(j+.5)*step*k,y=half*(i+(j+1)/N);
       tread(xs,z,y,step,half/N,-k,j)
     }
     // A continuous soffit prevents looking through the triangular gaps.
     q(xs,(a+t)/2,feet((a+t)/2,i)-.177,1.636,.171,Math.hypot(a-t,half)+.046,wall,F.plaster,0,-Math.atan(ratio*k));
     rail(z0,i*half,z1,(i+1)*half)
   }
   for(const [v,y] of [[t,half],[a,h]]){
     q(x,v,y+.447,.095,.956,.092,dark);
     q(x,v+(v===a?.073:-.073),y+.921,.085,.087,.219,dark)
   }

 }else{
   // A continuous guard finishes the well on the top floor.
   q(x+.839,a,.086,1.602,.172,.128,'#c7c0b1',F.plaster);
   for(let i=0;i<=9;i++)q(x+i*.179,a,.481,i%3?.024:.047,.957,.042,dark);
   for(const y of [.267,.953])rod([x,a,y],[x+1.622,a,y],y===.953?.079:.03,dark,F.plain,true);
   q(x,(B+U)/2,H+.097,3.41,.194,U-B,wall,F.lid)
 }
 if(f===1){
   const depth=(a-P.lowerEnd)/P.lowerSteps,k=P.level-P.basement;
   for(let j=0;j<P.lowerSteps;j++){
     tread(x-.84,a-(j+.5)*depth,-j*k/P.lowerSteps,depth,k/P.lowerSteps,1,-1)
   }
   q(x-.829,(P.lowerEnd+B)/2,-k-.057,1.655,.114,P.lowerEnd-B,cream,F.ceramic);
   q(x,(B+a)/2,-.334,.114,.665,a-B,wall,F.plaster);
   for(let j=0;j<N;j++){
     const rise=half*((j+1)/N);
     q(x,a-(j+.5)*step,rise/2,.115,rise,step,wall,F.plaster)
   }
   q(x,(B+t)/2,(half-.046)/2,.115,half-.046,t-B,wall,F.plaster);
   // Inset the infill under the first flight from the exposed tread face.
   q(x+.823,(B+P.lowerEnd)/2-.011,.167,1.629,1.534,P.lowerEnd-B-.022,wall,F.wall);
   // Ground-level exit below the first return, with its own lowered floor.
   q(x-1.285,B+.143,.414,.657,1.872,.117,wall,F.plaster);
   for(const k of [-1,1]){
     const u=x-.531+k*.219;
     q(u,B+.157,.425,.432,1.867,.106,'#bfc2b8',F.metal);
     q(u,B+.218,.855,.369,.832,.019,'#354143',F.privacy);
     q(u,B+.216,-.027,.358,.821,.014,'#a9aaa0');
     q(u+k*.216,B+.238,.428,.042,1.887,.049,'#e5e1d8',F.metal);
     q(u-k*.153,B+.271,.396,.038,.158,.05,dark,F.metal)
   }
   q(x-.531,B+.237,.428,.046,1.887,.049,'#e5e1d8',F.metal);
   d.panel('red',x-1.224,B+.213,.783,.418,.571);
   q(x-.811,B+.162,1.376,1.594,.08,.199,'#e5e0d2');
   d.panel('access',x-1.221,B+.214,1.19,.496,.111);
   q(x-.845,t-.031,1.368,1.593,.107,.2,wall,F.plaster);
   d.panel('head',x-.835,t+.077,1.365,.23,.079);
   rod([x-1.498,B+.244,-.394],[x-1.226,B+.244,-.394],.062,'#747574');
   rod([x-1.253,B+.244,-.515],[x-1.253,B+.244,-.338],.039,'#747574');
   d.hoop(x-1.253,B+.243,-.276,.137,'#7c3d34');
   q(x-1.588,-9.008,1.058,.082,.16,.479,'#364843');
   d.panel('exitD',x-1.541,-9.008,1.058,.463,.147,Math.PI/2)
 }
 if(f===P.floors)return;
 const z=B+.148;
 rod([x+1.201,z,half+1.879],[x+1.201,z+.05,half+1.879],.433,'#793931',F.plain);
 d.hoop(x+1.201,z+.061,half+1.879,.397,'#c6a778');
 d.panel('quiet',x+1.202,z+.071,half+1.879,.331,.157);
 d.panel('access',x+1.203,z+.008,half+1.488,.533,.171);
 q(x+1.202,z-.03,half+1.488,.555,.194,.061,'#602b27');
 // Round flush fixture on the underside of the next half-landing.
 // Above 5→6 there is no further flight, only the top ceiling.
 const soffit=h+(f===P.floors-1?H:half-.158),mid=(B+b)/2;
 const trim=(lo,hi,dia,color,type)=>rod([x,mid,soffit-lo],[x,mid,soffit-hi],dia,color,type);
 trim(0,.039,.392,'#999283',F.metal);
 trim(.039,.084,.354,'#fffbe8',F.lamp);
 trim(.084,.098,.287,'#fffdf1',F.lamp);
 q(x+1.548,B+.338,half+2.52,.11,.233,.37,'#ccc9b9',F.metal);
 for(const v of [.22,.47])rod([x+1.491,B+v,half+2.709],[x+1.343,B+v,half+2.693],.137,cream,F.metal)
}

// The outside of the stairwell is visible even when the storey behind it
// has not been visited yet. The sill sits at the level of the mid-landing.
export function stairFacade(d,x,f){
 if(f===1)d.box(x,B,(half-.64)*.5,3.423,half+.64,.174,'#dedacd',F.stucco);
 if(f===P.floors){d.box(x,B,(half+h)/2,3.423,h-half,.174,'#dedacd',F.stucco);return}
 const q=d.box,w=.306,hole=.221,cx=x-.101,y0=half;
 const strip=(u,y,w,t)=>q(u,B,y,w,t,.202,'#eae8de',F.stucco);

 // Each void passes all the way through. Offset vertical fins alternate
 // with horizontal cranked fins. The sill hides part of the bottom row.
 for(const side of [-1,1]){
   const a=cx+side*.765,b=x+side*1.711;
   strip((a+b)/2,y0+h/2,Math.abs(b-a),h)
 }
 const row=(i,y)=>{
   for(let j=0;j<=5;j++)strip(cx+(j-2.5)*w,y,w-hole,hole+.001);
   for(let j=0;j<5;j++){
     const u=cx+(j-2)*w;
     if((i+j)%2)strip(u+(i%2?-.043:.045),y,.038,hole+.006);
     else{
       for(const k of [-1,1])strip(u+k*.068,y+k*.03,.097,.042);
       q(u,B,y,.105,.043,.189,'#dedccf',F.stucco,0,0,.647)
     }
   }
 };
 const bands=[];
 if(f!==1)for(let i=0;i<4;i++)bands.push([i+1,y0+.055+i*w]);
 for(let i=0;i<5;i++)bands.push([i,y0+1.551+i*w]);
 let prior=y0;
 for(const [idx,y] of bands){
   const next=y-hole/2;
   if(next>prior)strip(cx,(prior+next)/2,1.53,next-prior);
   row(idx,y);prior=y+hole/2
 }
 strip(cx,(prior+y0+h)/2,1.53,y0+h-prior);
 q(x,B+.126,y0+.062,3.311,.124,.052,rim,F.stone)
}
