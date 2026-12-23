import * as T from 'three';
import {xin} from './places.js';
import {northScooters} from './xin-north-plan.js';
import {furnishings} from './xin-layout.js';

const ink='#30393d',steel='#828d92',navy='#264962';
export function xinDetails(kit){
 const {draw,disc,rims,rod,posts,glowing,sign,pitch,low}=kit;
 const motor=parkedScooters(kit);
 for(const [face,u,v,w,d,kind] of furnishings){
   const f=xin.frame(face.at(u,v),face.az),q=draw(f);
   if(kind==='vending'){
     q(0,0,1.713,w,2.118,d,'#202124');
     for(const s of [-1,1]){
       q(s*.736,.021,1.726,.086,2.112,1.159,'#ab412d');
       q(s*.339,.583,1.789,.653,1.577,.073,'#191a1a');
       sign(f,s*.339,.629,1.788,.572,1.504,s<0?'vend0':'vend1',true);
       q(s*.644,.636,1.789,.022,1.484,.018,'#bff5ff',glowing);
       for(let i=0;i<5;i++)q(s*.337,.636,1.294+i*.25,.571,.013,.011,'#a9c4c7');
       q(s*.036,.649,2.044,.035,.173,.041,'#6b5145');
       q(s*.504,.596,.857,.349,.207,.043,ink);
       for(let j=0;j<5;j++)q(s*.504,.632,.796+.029*j,.313,.012,.018,'#1e2223')
     }
     q(0,.601,2.648,1.43,.15,.051,'#993327');
     sign(f,0,.633,2.647,.674,.142,'vendHeader');
     q(0,.602,.858,.534,.157,.035,'#9a532e');
     for(const s of [-1,1]){
       q(s*.774,.298,1.776,.027,1.105,.141,'#b94931');
       for(let j=0;j<6;j++)q(s*.79,.298,1.295+j*.197,.013,.121,.093,'#e9e3d1')
     }
   }else if(kind==='bins'){
     const n=w>2?6:4;
     for(let j=0;j<n;j++){
       const x=w*((j+.5)/n-.5),color=['#3277a5','#505356','#588b6e','#326298','#697579','#34435e'][j];
       q(x,0,.357,w/n-.05,.64,.46,color,face===xin.home?posts:undefined);
       q(x,0,.691,w/n,.08,.485,ink,face===xin.home?posts:undefined);
       q(x,.231,.462,.152,.133,.016,'#d3d9d0')
     }
   }else if(kind==='rack'){
     const blue='#21466a';
     q(0,0,1.851,w,.058,.061,blue);
     const dir=v<7||v>28&&v<39?1:-1;
     q(0,dir*.571,1.851,w,.052,.057,blue);
     if((v===2.892||v===34.13||v===43.849)&&w>5){
       const post=xin.frame(f.at(-w/2,dir*.03),f.az+(dir<0?Math.PI:0)),b=draw(post);
       b(0,0,1.304,.598,.338,.042,navy);
       sign(post,0,.027,1.304,.588,.328,'parkBikes')
     }
     for(let x=-w/2;x<=w/2+.001;x+=w/6){
       q(x,0,.953,.051,1.825,.051,blue,posts);
       q(x,dir*.277,1.858,.048,.053,.642,blue);
       q(x,0,.206,.127,.33,.116,'#d5d5c7')
     }
   }else if(kind==='baskets'){
     for(let i=-2;i<=2;i++){
       const z=i*.626,h=.64+(i%2?.412:.367);
       q(0,z,(h+.64)/2,.539,h-.64,.569,'#702524');
       q(0,z,h,.511,.021,.519,'#421f1b');
       for(const sign of [-1,1]){
         q(sign*.285,z,h-.027,.035,.091,.565,'#92322e');
         q(0,z+sign*.269,h-.027,.555,.091,.035,'#90342c');
         if(!low)for(let k=-4;k<=4;k++)q(sign*.273,z+k*.056,h-.208,.017,.211,.021,'#ae4742')
       }
       if(i<0){
         q(0,z,h+.062,.509,.154,.477,'#9a805f');
         q(-.033,z,h+.16,.487,.037,.566,'#bfa477')
       }
     }
   }else if(kind==='stone'){
     pitch(f,0,0,.851,1.84,1.692,1.274,-.175,'#928976');
     pitch(f,.482,0,1.39,1.35,1.539,1.11,.284,'#aea690');
     q(.053,0,.191,2.278,.384,1.636,'#756f61');
     for(const s of [-1,1])q(s*1.129,.337,.248,1.149,.442,1.29,'#58653c')
   }else if(kind==='scooters'){
     for(let j=0;j<6;j++){
       const m=xin.frame(f.at((j-2.5)*.876,[.19,-.081,.154,.047,-.15,.178][j]),f.az+[1.44,1.73,1.55,1.592,1.78,1.41][j]);
       motor.add(m,j,['#ede4d7','#252b2d','#d5c9b4','#ece6d6','#343637','#6b7880'][j],.043)
     }
   }else if(kind==='bikes'){
     if(face===xin.home&&d>3){
       q(0,0,2.311,w+.12,.082,3.08,'#366c73');
       for(const s of [-1,1]){
         q(0,s*1.51,2.289,w+.129,.092,.089,ink);
         for(const x of [-4.13,0,4.13])q(x,s*1.42,1.129,.082,2.213,.078,steel,posts)
       }
     }
     const dorm=face===xin.home;
     const n=Math.floor(w/(low?1.44:1.024));
     for(let j=0;j<n;j++){
       const x=(j+.5-n/2)*w/n,across=(v<2.91||v>9&&v<20||v>40)?1:-1;
       const angle=(dorm?across:1)*(1.45+.148*Math.sin(v+j*4.21));
       const b=xin.frame(f.at(x,(j%2)*Math.min(.071,d*.04)),f.az+angle);
       if(dorm&&d>1.69&&((v===12.073&&(j===4||j===5||low&&j===3))||(j%5===2&&v!==12.073))){
         const c=v===12.073?(j===4?'#f0eaeb':'#2d333b'):v===35.14?'#bd8797':['#434442','#734a36','#672c2b','#909584','#334046'][Math.floor(v*5)%5];
         motor.add(b,j%6,c,.064);continue
       }
       if(dorm)motor.contact(b,d>3?.066:.062,.684);
       const a=draw(b),color=(v===4.16?['#edba24','#209992','#1e9e94','#266c67','#266c67',ink]:[ink,navy,'#305042',steel,'#34342e',ink])[j%6];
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
       a(.654,0,.776,.298,.022,.397,color);
       for(const t of [-1,1]){
         a(.655,.19*t,.927,.323,.027,.027,color);
         a(.654+.15*t,0,.927,.028,.027,.398,color);
         for(let i=-1;i<=1;i++)a(.65+.139*i,.181*t,.851,.017,.153,.019,color);
         if(!low)for(let i=-2;i<=2;i++)a(.654+.147*t,i*.087,.851,.014,.154,.018,color)
       }
       a(-.533,0,.746,.466,.023,.192,ink);
       a(-.742,0,.757,.055,.041,.148,'#a73e31');
       if(!low)for(const t of [-1,1]){
         rod(b,[-.733,t*.083,.742],[-.547,t*.04,.399],.012,ink);
         rod(b,[0,t*.087,.343],[.128*t,.123*t,.382],.02,ink);
         a(t*.119,.15*t,.392,.12,.024,.068,ink)
       }
     }
   }
 }
 const paint=['#31475a','#252626','#c6ced8','#a04b48','#e6dfcf','#485c66'];
 northScooters.forEach((f,i)=>motor.add(f,i%6,paint[(i*7+1)%6],.046));
 motor.finish()
}

// Parked scooters share one rounded shell mesh. The wide tyres, seat,
// rear case, foot boards and mirrors are separate silhouettes up close.
export function parkedScooters({draw,rod,posts,low,localBatches}){
 const hull=[],shadows=[];
 const shape=new T.SphereGeometry(.5,low?8:12,low?6:10);
 const pos=shape.attributes.position;
 const curve=t=>.5*Math.sign(t)*Math.pow(Math.abs(t)*2,.658);
 for(let i=0;i<pos.count;i++)pos.setXYZ(i,curve(pos.getX(i)),curve(pos.getY(i)),curve(pos.getZ(i)));
 shape.computeVertexNormals();
 const rubber='#202122',chrome='#9aa6a5',seat='#2a2828';
 const contact=(m,h,w)=>draw(m)(0,0,h,2.366,.002,w,'#fff',shadows);
 function add(m,j,c,h){
   const base=draw(m);
   const q=(x,z,y,...args)=>base(x,z,y+h-.043,...args);
   const long=j===2||j===3,trunk=j!==4;
   const body=(x,z,y,w,h,d,col)=>q(x,z,y,w,h,d,col,hull);
   contact(m,h,.956);
   for(const s of [-1,1]){
     const x=s*.568;
     for(const [r,z,col] of [[.212,.081,rubber],[.141,.092,'#414846'],[.082,.106,chrome]])
       rod(m,[x,-z,.25],[x,z,.25],2*r,col,2*r,posts);
     for(const side of [-1,1])rod(m,[x,.1*side,.25],[s*.371,.101*side,.745],.047,steel,.047,posts);
     rod(m,[.371,s*.141,1.041],[.412,s*.289,1.27],.018,chrome);
     body(.413,s*.293,1.277,.066,.111,.137,rubber);
     body(.393,s*.293,1.278,.048,.086,.117,'#95a5aa');
     rod(m,[.383,s*.192,1.03],[.343,s*.327,1.032],.054,rubber,.054,posts);
     rod(m,[-.091,s*.097,.28],[-.171,s*.207,.039],.032,ink);
     q(-.184,s*.207,.051,.125,.029,.048,rubber);
     rod(m,[-.32,s*.198,.726],[-.625,s*.19,.795],.034,chrome);
     body(-.568,s*.208,.501,.143,.067,.041,'#cb733b')
   }
   body(.568,0,.394,.464,.166,.213,c);
   body(-.55,0,.411,.43,.157,.233,rubber);
   body(-.641,0,.387,.182,.196,.215,ink);
   body(-.031,0,.266,1.134,.14,.444,ink);
   body(-.013,0,.331,.876,.042,.458,'#414440');
   body(-.359,0,.504,.793,.414,.458,c);
   body(-.382,0,.61,.761,.189,.463,c);
   body(-.319,0,.729,.751,.142,.423,seat);
   body(-.681,0,.535,.199,.139,.31,'#822b23');
   body(-.736,0,.556,.114,.072,.249,'#c94632');
   q(-.765,0,.381,.032,.129,.228,'#377965');
   q(-.784,0,.444,.009,.017,.227,'#c4ceba');
   for(let i=-1;i<=1;i++)q(-.791,i*.063,.38,.01,.039,.022,'#9fbeab');
   body(.411,0,.647,.282,.672,.459,c);
   body(.388,0,.717,.231,.547,.401,seat);
   body(.388,0,1.028,.318,.185,.387,c);
   body(.495,0,1.055,.137,.127,.278,'#e6e5d4');
   body(.31,0,1.068,.167,.118,.24,'#303636');
   q(.39,0,1.026,.068,.044,.576,ink);
   if(trunk){
     const col=long?c:'#222728';
     body(-.642,0,.911,.424,.338,.479,col);
     body(-.64,0,.993,.45,.161,.511,long?'#efeade':'#353834');
     body(-.64,0,.958,.443,.031,.493,rubber);
     q(-.856,0,.947,.041,.092,.091,ink);
     q(-.879,0,.947,.012,.027,.031,chrome);
     if(!long)body(-.83,0,.902,.091,.074,.328,'#9c3d32')
   }
 }
 function finish(){
   localBatches(hull,shape,new T.MeshLambertMaterial(),true,64);
   // A soft contact patch under each bike, also used when shadows are off.
   const canvas=document.createElement('canvas');canvas.width=96;canvas.height=48;
   const ctx=canvas.getContext('2d');
   ctx.scale(2,1);
   const shade=ctx.createRadialGradient(24,24,0,24,24,24);
   for(const [u,c] of [[0,'#090d10b6'],[.66,'#0c121541'],[1,'#11150e00']])shade.addColorStop(u,c);
   ctx.fillStyle=shade;ctx.fillRect(0,0,48,48);
   const map=new T.CanvasTexture(canvas);
   localBatches(shadows,new T.PlaneGeometry().rotateX(-Math.PI/2),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false}),false,64)
 }
 return {add,contact,finish}
}
