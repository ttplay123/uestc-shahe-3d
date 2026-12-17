import {xin} from './places.js';
import {xinDoors,promenade} from './xin-layout.js';

const {home,six,yard,store,tea,sign,court,screen,courtyardStore,platform,college,reform}=xin;
const dark='#303f45',cream='#e9e5d7',navy='#183c66',steel='#818f91',blue='#477f91',grey='#a5a097';
const pair=[-1,1];
export function xinFronts(kit){
 const {draw,rod,label,lobby,glowing,crest,hitBox,posts,low,mirrors}=kit;
 function panel(f,x,v,y,w,h,text,ink,bg,id,kind='sans'){
   const q=draw(f);
   q(x,v,y,w,h,.084,bg);
   label(text,f.at(x,v+.052),f.az,w*.96,h*.91,y,ink,null,kind,id)
 }
 function strip(f,u0,u1,y,h,num,glass,trim=steel,v=.26){
   const q=draw(f),pitch=(u1-u0)/num,mid=(u1+u0)/2;
   q(mid,v-.058,y,u1-u0,h,.14,dark);
   for(let j=0;j<num;j++){
     const x=u0+pitch*(j+.5);
     q(x,v+.026,y,pitch-.032,h-.08,.032,glass[j%glass.length],lobby);
     if(f!==home&&f!==opposite)q(x,v+.054,y,pitch-.061,h-.099,.013,glass[j%glass.length],mirrors);
     q(x-pitch/2,v+.069,y,.054,h+.052,.119,trim)
   }
   q(u1,v+.069,y,.064,h,.109,trim);
   for(const yy of [y-h/2,y+h/2])q(mid,v+.073,yy,u1-u0+.075,.072,.105,trim)
 }
 function windows(f,a,b,n){
   const q=draw(f);
   strip(f,a,b,1.94,1.86,n,['#949d9e','#aeb4b4','#969fa4','#828f98'],cream);
   q((a+b)/2,.277,.975,b-a+.14,.09,.28,'#aba594');
   q((a+b)/2,.321,2.83,b-a+.1,.061,.13,'#acaea7')
 }
 const opposite=xin.frame(home.at(-.8,18.43),home.az+Math.PI-.0053);
 for(const [f,w,x] of [[home,60.1,-.92],[opposite,59.6,0]]){
   const q=draw(f);
   q(x,.081,1.643,w,3.31,.161,'#aba89e');
   q(x,.167,.258,w,.52,.09,'#675f56');
   if(f===home){
     windows(home,-30.79,-1.79,19);windows(home,1.8,28.97,18)
   }else windows(f,-29.7,29.77,39);
   for(let j=0;j<17;j++){
     const u=x+(j-8)*3.48;
     if(j%3===0){
       q(u,.348,10.04,.092,18.52,.092,'#ccc6ad',posts);
       for(let k=0;k<6;k++)q(u,.329,1.17+3.12*k,.149,.061,.19,grey)
     }
     for(let k=1;k<6;k++){
       const y=k*3.214;
       q(u,.45,y+.105,3.49,.167,1.03,'#928d82');
       q(u,.879,y+.61,3.482,.941,.14,(k+j)%4===1?'#aca99b':'#bcb8aa');
       q(u,.899,y+1.13,3.5,.08,.199,'#d6d3c6');
       q(u-1.71,.484,y+1.75,.125,2.96,.975,'#ccc9b9');
       q(u,.653,y+2.72,3.42,.047,.05,steel);
       if((j+k)%3===0){
         q(u-1.04,.467,y+2.31,.778,.511,.446,'#d4d4bd');
         q(u-1.15,.702,y+2.31,.407,.372,.034,'#5e6965')
       }
       if(!low&&(7*j+5*k)%4<2)for(let a=0;a<3;a++){
         const u0=u+a*.54-.53,color=['#30425b','#63696d','#d0cfc5','#656066','#756f80'][(a+j+3*k)%5];
         q(u0,.65,y+2.26,.396,.716+.077*a,.091,color);
         q(u0,.65,y+2.537,.534,.219,.119,color)
       }
     }
   }
 }
 for(const {id,face:f,width:w,base:y} of xinDoors){
   const q=draw(f),isStore=f===store,office=f===college;
   const trim=f===home||office||isStore?steel:cream;
   q(0,.182,y+1.32,w+.57,2.66,.312,dark);
   for(const s of pair){
     q(s*(w/2+.09),.372,y+1.273,.156,2.55,.175,trim);
     q(s*w/4,.352,y+1.124,w/2-.09,2.16,.052,isStore?'#759a9c':'#38535a',lobby);
     q(s*w/4,.388,y+1.124,w/2-.093,2.15,.014,isStore?'#8cb7bc':'#4c7279',mirrors);
     q(s*w/4,.39,y+2.378,w/2-.062,.258,.067,'#759299',lobby);
     q(s*.031,.402,y+1.253,.046,2.504,.062,trim);
     q(s*.152,.476,y+1.148,.036,.547,.051,'#eee8d7');
     q(s*w/4,.4,y+.964,w/2-.045,.075,.035,isStore?'#c45d32':trim);
     if(isStore){
       q(s*w/4,.401,y+1.421,w/2-.08,.081,.026,'#1a6680');
       label('校园超市',f.at(s*w/4,.424),f.az,.465,.069,y+1.424,cream,null,'sans','L02');
       q(s*.355,.402,y+1.612,.128,.144,.022,'#b74931');
       label(s<0?'‹':'›',f.at(s*.355,.42),f.az,.104,.12,y+1.617,cream,null,'latin','L02')
     }
   }
   for(const z of [.064,2.214,2.579])q(0,.402,y+z,w+.237,.076,.127,trim);
   hitBox(id,f.at(0,.19),f.az,w+.43,2.73,.48,y+1.33);
   if(isStore||office)continue;
   const main=f===home,inner=id==='B05',a=inner?4.97:main?10.5:7.28,d=inner?1.62:main?2.89:2.39;
   const z=inner?3.69:main?3.52:3.26;
   q(0,d/2,z,a,.19,d,main?'#dbd4bd':'#bcb8ac');
   q(0,d-.092,z+.175,a,.536,.184,main?'#87705e':inner?'#b38d6c':'#978e7d');
   q(0,d-.01,z-.069,a,.079,.12,grey);
   for(const k of pair)q(k*a*.31,d*.76,z-.138,.327,.054,.327,'#fff5cb',glowing);
   const text=f===reform?'学生公寓 · 教改楼':main?'欣3':inner?'欣5':'欣6';
   const signWidth=f===reform?3.12:1.34;
   panel(f,0,d+.045,z+.183,signWidth,.694,text,'#f6f4e9',navy,id);
   q(-w/2-.624,.401,y+1.57,.62,.91,.112,cream);
   q(-w/2-.624,.463,y+1.81,.52,.15,.02,navy);
   for(let j=0;j<5;j++)q(-w/2-.624,.464,y+1.66-.078*j,.436,.02,.022,grey);
   q(w/2+.381,.43,y+1.369,.199,.31,.193,dark);
   q(w/2+.381,.533,y+1.395,.138,.111,.019,'#56caac',glowing);
   if(f===home){
     q(-2.54,.733,2.972,.824,.578,.696,'#d5d4bd');
     q(-2.61,1.1,2.994,.425,.418,.044,'#767a75')
   }
 }
 for(const f of [six,reform,...court]){
   const q=draw(f),x=f===yard?6.64:f===court[0]||f===court[2]?5.28:5.01;
   q(0,.068,1.711,x*2,3.42,.156,f===reform?'#d2b28d':'#d7bc9b');
   for(const s of pair)strip(f,s<0?-x+.27:2.33,s<0?-2.33:x-.27,2.022,1.72,3,['#728185','#99aaac'],cream,.17)
 }
 const s=draw(store);
 // This is the ground floor of the southern wing. The orange fascia wraps its outer face.
 s(-.331,.091,1.935,16.56,3.87,.164,'#cda986');
 for(const f of [tea,screen,courtyardStore,sign]){
   const q=draw(f),w=f===tea?17.89:f===sign?13.74:9.53;
   q(0,.061,1.833,w,3.675,.174,'#ddbb99');
   strip(f,-w*.462,w*.462,1.94,2.46,f===tea?11:7,['#516d73','#466169','#658389'],dark,.187);
   q(0,.35,2.619,w*.934,.061,.067,dark);
   q(0,.259,.627,w*.937,.135,.305,'#a99076')
 }
 panel(sign,0,.444,3.12,13.79,.947,'校 园 超 市','#fffaed','#dd701d','L02');
 for(const side of pair){
   strip(store,side<0?-7.98:1.77,side<0?-1.77:7.48,2.123,2.84,4,['#80a5a6','#9db1a3','#7d979a'],steel,.184);
   for(let j=0;j<3;j++){
     const x=side*(2.51+1.465*j);
     s(x,.215,2.898,1.296,.061,.015,'#fff8d9',glowing);
     for(let row=0;row<4;row++){
       const z=1.172+row*.315;
       s(x,.214,z,1.29,.067,.017,'#dad7c9');
       for(let k=0;k<6;k++){
         const h=.12+.036*((k+j+row)%4);
         s(x+(k-2.5)*.193,.214,z+.031+h/2,.141,h,.017,['#b48c47','#ac4d34','#e7deb9','#5c933a','#2d7385'][(j*3+k+row*2)%5])
       }
     }
   }
   s(side*1.745,2.91,3.311,.109,.113,5.21,dark);
   for(const v of [.51,2.95,5.49])s(side*1.746,v,1.994,.069,2.751,.072,'#9ea9a7',posts);
   for(const y of [1.08,1.53])s(side*1.61,2.91,y,.067,.065,5.11,steel)
 }
 const crown=u=>3.368+.53*(1-(u/1.856)**2);
 for(let i=0;i<16;i++){
   const a=-1.85+i*3.7/16,b=a+3.7/16,u=(a+b)*.5;
   // Each thin strip follows the elliptical fabric profile.
   const slope=(crown(b)-crown(a))/(b-a);
   kit.pitch(store,u,2.975,crown(u),Math.hypot(b-a,crown(b)-crown(a))+.018,.078,5.43,Math.atan(slope),'#446889');
   const h=crown(u)-3.073;
   s(u,5.724,3.074+h/2,b-a+.005,h,.095,'#154369');
   for(let j=0;j<6;j++){
     const v=.398+j*1.047;
     rod(store,[a,v,crown(a)-.071],[b,v,crown(b)-.071],.048,'#374948')
   }
 }
 for(const u of [-.99,0,.99])s(u,2.9,crown(u)-.056,.047,.039,5.22,'#fff2c7',glowing);
 label('校园超市',store.at(-.39,5.785),store.az,1.989,.419,3.431,'#f9f7ee',null,'sans','L02');
 label('三分店',store.at(1.021,5.785),store.az,.754,.227,3.388,'#f8f3e7',null,'sans','L02');
 hitBox('L02',store.at(0,2.96),store.az,3.73,.83,5.72,3.55);
 faculty();guiShops();
 function faculty(){
   const q=draw(college);
   q(-2.12,.071,1.978,38.69,3.89,.162,'#dbac7c');
   q(-2.24,.109,.196,38.54,.372,.188,'#5b6060');
   strip(college,-20.04,-7.26,1.856,3.057,7,['#6594aa','#6193aa','#71a0b3'],dark,.314);
   strip(college,-6.241,-1.85,1.833,2.95,3,['#446271','#435a66'],dark,.236);
   strip(college,1.85,6.241,1.833,2.95,3,['#405462','#365059'],dark,.236);
   strip(college,7.361,16.322,1.81,2.79,6,['#62839a','#588396'],steel);
   for(const x of [-6.598,6.598])q(x,.194,2.11,.616,4.22,.297,grey);
   q(0,.321,3.542,12.58,.364,.262,'#bbc1bc');
   q(0,1.657,3.66,10.45,.083,3.16,'#719496',lobby);
   q(0,3.213,3.65,10.63,.159,.109,steel);
   for(let i=-3;i<=3;i++){
     q(i*1.706,1.788,3.614,.083,.113,2.94,dark);
     if(i%2===0)rod(college,[i*1.706,.37,4.97],[i*1.706,2.98,3.726],.044,steel)
   }
   q(0,.341,4.34,11.49,1.238,.16,'#bfbeb3');
   q(0,3.069,3.839,10.51,.073,.101,dark);
   for(let j=-5;j<=5;j++)q(j*.995,3.063,4.167,.035,.793,.052,steel);
   crest(college,-4.469,3.177,4.28,.516);
   label('继续教育学院',college.at(.689,3.173),college.az,7.8,.94,4.241,'#952f2a',null,'kai','B13');
   const p=draw(platform);
   p(0,.151,2.921,6.17,5.843,.323,'#d8ad7c');
   p(0,.269,1.911,5.77,3.287,.20,'#9b8e7b');
   p(0,1.546,3.607,5.99,.186,3.13,'#b8bfb4');
   p(0,3.107,3.68,6.02,.27,.183,steel);
   p(0,.415,1.732,3.57,1.67,.074,'#c9cebd');
   crest(platform,-2.41,3.235,4.147,.493);
   label('6',platform.at(.43,.36),platform.az,1.02,1.32,4.752,'#a7362c',null,'latin','B18');
   for(const side of pair)p(side*2.73,2.53,1.991,.188,3.17,.188,steel,posts);
   for(let j=-3;j<=3;j++)p(j*.894,2.874,3.954,.041,.496,.048,steel);
   p(0,2.88,4.181,5.59,.054,.067,steel)
 }
 function guiShops(){
   const q=draw(promenade);
   q(0,.166,6.984,28.39,4.403,.29,'#e9e1cb');
   strip(promenade,-13.69,13.69,6.12,2.163,18,['#405a67','#4b6471','#435965'],dark,.335);
   label('桂 苑 餐 厅',promenade.at(0,.343),promenade.az,9.38,1.146,8.15,'#9a7636',null,'kai','B09');
   for(const [x,w,text,bg] of [[-11.71,4.92,'欣苑里小火锅','#793224'],[-6.76,4.46,'南北小味','#438232'],[9.15,9.44,'江湖爆炒  铁板食堂','#792c22']]){
     q(x,.46,1.722,w,3.391,.161,x>0?'#94503d':'#92866a');
     strip(promenade,x-w*.447,x+w*.447,1.465,2.383,4,['#395056','#5a736f'],dark,.54);
     panel(promenade,x,.726,3.061,w-.119,.721,text,'#fff0c3',bg,'B09','kai')
   }
   for(const a of pair){
     q(a*9.116,1.53,3.538,10.09,.106,2.08,'#637d7f',lobby);
     q(a*9.116,2.56,3.51,10.12,.168,.145,dark);
     for(let j=0;j<9;j++){
       q(a*(4.48+j*1.18),1.547,3.46,.067,.134,2.12,dark);
       if(j%4===0)q(a*(4.55+j*1.121),1.89,1.73,.126,3.46,.126,dark)
     }
     for(const y of [.173,1.06])q(a*9.08,1.89,y,9.16,.059,.068,steel);
     for(let k=0;k<37;k++)q(a*(4.541+k*.253),1.89,.587,.038,.923,.042,steel)
   }
 }
}
