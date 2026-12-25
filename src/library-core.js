import {L,sides} from './library-furniture.js';
import {passage} from './library-walls.js';
import {H,PI,milk,trim,chrome,lamp,split,glassDoor,exitLamp,random} from './library-kit.js';

const rail='#76482e',black='#322e2b',marble='#5e574e';
// One continuous return staircase with open soffits. Every top surface
// agrees with the corresponding 12-step physical flight.
function flight(k,left,right,up,bank){
 const {n,box,beam,part}=k;
 const h=L.rise/2,d=L.landing-L.start,p=d/L.steps,r=h/L.steps;
 const span=right-left,x=(right+left)/2,angle=Math.atan2(h,d)*up;
 const level=i=>up>0?r*i:L.rise-r*i;
 const y=level(L.steps/2);
 box(x,(L.start+L.landing)/2,y-.231,span-.012,Math.hypot(h,d),.207,'#e4e2dc','',0,angle);
 for(let i=0;i<L.steps;i++){
   const top=level(up>0?i+1:i),v=L.start+(i+.5)*p;
   box(x,v,top-.161,span-.005,p,.322,marble,'stone');
   const edge=v-up*(p/2-.011);
   box(x,edge,top-.014,span-.007,.041,.031,'#958a79','stone');
   for(let j=0;j<3;j++)box(x,edge+up*(.036+j*.014),top+.002,span-.132,.006,.004,'#ada490');
   if(up<0)box(bank*5.445,v,top+.075,.076,p,.186,black,'stone')
 }
 const along=(a,b,t,first,last)=>beam(a,L.start,level(0)+first,b,L.landing,level(12)+last,t,rail,'wood',1);
 for(const s of up>0?sides:[-bank]){
   const a=up>0?L.split*s:bank*(L.split+.043);
   const nx=a+(up>0?-.076*s:.078*bank);
   along(nx,nx,.073,1.006,1.006);
   along(nx,nx,.032,.201,.201);
   split(L.start,L.landing,25,(v,b,i)=>{
     const h=level((i+.5)*12/25);
     box(nx,v,h+.555,.046,.049,.918,up>0&&n===1?'#744b35':'#9ca1a1',up>0?'wood':'metal')
   });
   if(n===1&&up===1){
     box(nx,(L.start+L.landing)/2,y+.924,.253,Math.hypot(h,d),.228,'#714c36','wood',0,angle);
     split(L.start+.17,L.landing-.17,12,(v,b,i)=>{
       part('pot',nx,v,1.051+(v-L.start)*h/d,3.231*i,.796)
     })
   }
 }
}
export function stairwell(k){
 const {n,box,slab,beam,part,label}=k;
 // Local white reveal on both sides of the flight. The south side faces
 // the entrance hall. The rear window belongs to the half-storey.
 for(const s of sides){
   box(s*L.core,17.695,1.91,.205,8.61,4.14,'#edece7');
   const join=s>0?17.419:13.76;
   box(s*(L.core+.128),(join+22)*.5,1.91,.057,21.984-join,4.112,'#dcdeda','skin');
   if(n===1){
     // The boxed rainwater line steps down the core walls, clear of the parasols.
     const X=s*(L.core+.189),pipe='#5a6862';
     box(X,20.119,.563,.148,.192,2.892,pipe,'metal');
     box(X,21.079,1.923,.149,1.994,.182,pipe,'metal');
     box(X,(join+20.126)/2,1.402,.148,20.127-join,.171,pipe,'metal');
     box(X,join+.068,.342,.152,.158,2.263,pipe,'metal');
     for(const z of [.478,1.173,1.811])box(X,20.118,z,.164,.238,.04,'#414d49','metal')
   }
   box(s*L.core,11.593,1.853,.233,.391,3.741,'#cdcfcf','skin');
   glassDoor(k,passage.stairs(s));
   box(s*4.083,12.587,.008,2.668,1.351,.014,'#505759','mat');
   if(n===1){
     box(s*4.049,14.156,1.888,2.903,.147,3.838,milk);
     box(s*4.049,14.048,.069,2.879,.051,.144,black);
     box(s*3.997,16.672,.004,2.866,4.786,.79,'#e0dfdc');
     box(s*4.094,21.038,.861,2.837,1.813,1.767,milk);
     for(let i=0;i<L.steps;i++){
       const l=(L.landing-L.start)/L.steps,hi=L.rise/2*(i+1)/L.steps;
       // Riser cladding meets the outer edge of the marble, without
       // sharing the top or the front face of any tread.
       box(s*(L.split+.043),L.start+(i+.5)*l,hi*.5,.086,l-.006,hi,'#775339','wood')
     }
   }
 }
 if(n===1){
   for(const u of [-5.51,5.51]){
     box(u,22.16,.951,.268,.146,.192,'#65716e','metal');
     box(u,22.161,1.799,.15,.148,1.658,'#5b6663','metal')
   }
   for(const s of sides)box(s*5.65,22.151,1.921,.412,.181,.179,'#5d6e67','metal');
   box(0,22.161,1.919,11.07,.149,.177,'#627168','metal');
   box(0,L.stairEnd,.574,11.23,.226,2.974,'#d8dad6','skin');
   box(0,L.stairEnd-.115,.06,11.05,.086,.145,black)
 }
 if(n<4){
   const land=L.rise/2;
   slab(-L.core,L.core,L.landing,L.stairEnd,land,.279,'#887e73','stone');
   flight(k,-L.split,L.split,1,0);
   for(const s of sides){
     flight(k,s<0?-5.514:2.612,s<0?-2.612:5.514,-1,s);
     box(s*2.569,L.landing,land+.542,.147,.147,1.12,rail,'wood');
     box(s*2.569,L.start,.526,.154,.151,1.054,rail,'wood');
     box(s*2.657,L.start,L.rise+.524,.157,.159,1.072,rail,'wood');
     box(s*5.466,20.526,land+.07,.085,2.92,.141,black);
     box(s*4.671,L.stairEnd,land+2.073,1.946,.238,L.rise,'#e6e5e1','skin')
   }
   const w=7.43;
   box(0,L.stairEnd,land+.383,w,.226,.766,'#dddeda','skin');
   box(0,L.stairEnd,land+3.494,w,.226,1.292,'#e6e7e3','skin');
   box(0,L.stairEnd,land+1.81,w,.027,2.078,'#74959e','glass');
   for(let j=0;j<=5;j++)box((j-2.5)*w/5,L.stairEnd,land+1.811,.064,.117,2.131,chrome,'metal');
   for(const z of [.771,2.137,2.852])box(0,L.stairEnd,land+z,w+.032,.157,.064,chrome,'metal');
   box(0,L.stairEnd-.131,land+.772,w+.121,.19,.047,sillColor,'stone');
   box(0,L.stairEnd-.131,land+.071,11,.061,.14,black);
   box(-4.476,21.827,land+1.267,.789,.13,1.071,'#9b3933','metal');
   label(-4.476,21.755,land+1.269,.696,.992,0,'消火栓','#a63230','#f4e7d8','FIRE HYDRANT','fire');
   part('extinguisher',-5.182,21.563,land);
   for(const s of sides)lamp(k,s*3.051,20.393,n===3?L.rise+L.lid:land+L.rise-.281,1.341,.289)
 }else{
   box(0,L.stairEnd,2.932,11.18,.224,1.724,'#e5e6e2','skin');
   box(0,L.start+.047,1.858,5.192,.159,3.717,milk);
   box(0,L.start-.055,.073,5.174,.105,.143,black);
   label(0,L.start-.057,1.672,1.758,.479,0,'四楼　临院走廊','#31585c','#f5f3e7','←    4F    →');
   box(0,17.024,3.664,5.21,6.012,.151,milk)
 }
 for(const s of sides){
   lamp(k,s*3.76,12.984,L.lid,1.207,.264);
   if(n===4)lamp(k,s*4.151,16.276,L.lid,.936,.25);
   box(5.455*s,13.68,1.571,.079,.517,.388,'#909996','metal');
   label(5.404*s,13.68,1.57,.456,.337,-s*H,n+'F','#34726f','#ffffec','图书馆')
 }
 if(n>1){
   const x=3.33;
   // Stair landing return shelf. The back is a sheet, not a solid block
   // filling the bins. Each pile occupies a distinct slot on its own board.
   box(x,11.654,.967,2.174,.033,1.825,'#777d78');
   for(let i=0;i<=5;i++)box(x,11.856,.056+i*.364,2.222,.422,.027,'#d6d6cf','metal');
   for(let i=-1;i<=1;i++)box(x+i*1.097,11.863,.967,.037,.452,1.852,'#d1d3ce','metal');
   const rnd=random(528+n);
   for(let row=0;row<5;row++)for(let j=0;j<6;j++){
     if((j+row*4+n)%7<3)continue;
     const u=x+(j-2.5)*.351+.01*(rnd()-.5),v=11.881+.036*rnd();
     const ht=.051+Math.floor(rnd()*4)*.019,z=.071+row*.364;
     const w=.259+rnd()*.026,b=.194+.033*rnd();
     const col=['#353b41','#6f7360','#796555','#c6b8a4','#868483'][(j+row+n)%5];
     box(u,v,z+ht/2,w,b,ht,col,'mat');
     box(u,v,z+ht+.008,w+.008,b+.007,.016,'#e2d9c6','paper');
     box(u,v,z+ht+.02,w+.012,b+.012,.008,col,'paper')
   }
   box(4.979,11.753,.366,.486,.328,.714,'#ac3833','metal');
   label(4.98,11.925,.495,.381,.158,PI,'灭火器箱','#a93433','#ffebdd');
   // The centre opens only on 2F. 3F and 4F retain the red glazed doors.
   const c=n===2?1.244:0;
   for(const s of sides){
     const m=s*(L.core+c)/2;
     box(m,L.walk,1.217,L.core-c,.044,2.432,'#a6c2bf',n===2?'glass':'pane');
     box(m,L.walk,1.051,L.core-c,.062,.065,'#b23139');
     box(m,L.walk,.036,L.core-c,.103,.072,chrome,'metal');
     box(m,L.walk,3.131,L.core-c,.135,1.127,'#c4c8c9','skin');
     for(let i=0;i<=3;i++)box(s*(c+(L.core-c)*i/3),L.walk,1.215,.041,.093,2.433,chrome,'metal')
   }
   box(0,L.walk,2.499,11.23,.204,.169,chrome,'metal');
   if(n===2){
     glassDoor(k,passage.middle(),'red');
     exitLamp(k,0,L.walk-.17,2.681,0)
   }else for(const s of sides)beam(s*.104,L.walk+.113,.704,s*.104,L.walk+.113,1.526,.022,trim);
 }
}
const sillColor='#a6a59e';
export function lift(k){
 const {n,box,label,beam}=k;
 const x=7.385;
 box(x,15.59,1.872,3.581,3.667,4.14,'#d6d7d5','skin');
 box(x,13.674,1.264,2.204,.207,2.528,'#777e7f','metal');
 for(const s of sides){
   box(x+.91*s,13.531,1.227,.159,.162,2.444,'#bfc0ba','metal');
   box(x+.407*s,13.553,1.159,.802,.092,2.318,'#969e9e','metal');
   box(x+.393*s,13.497,1.165,.008,.018,2.28,'#7b8180','metal')
 }
 box(x,13.46,2.42,2.028,.101,.207,chrome,'metal');
 box(x,13.509,.02,1.784,.231,.04,'#878b87','metal');
 label(x,13.56,2.745,.584,.249,0,n+'　▲','#1d2729','#ff995f');
 box(8.722,13.715,1.132,.172,.139,.356,chrome,'metal');
 for(const s of sides)beam(8.722,13.634,1.126+s*.074,8.722,13.629,1.126+s*.074,.035,trim);
 label(6.101,13.672,1.531,.608,.364,0,'电梯','#254954','#faf7e8','ELEVATOR')
}
