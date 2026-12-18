import {reformFront} from './xin-community.js';
import {xin} from './places.js';
import {xinDoors,residenceEntries,endEntries} from './xin-layout.js';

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
     if(!residenceEntries.includes(f)&&!xin.backs.includes(f))q(x,v+.054,y,pitch-.061,h-.099,.013,glass[j%glass.length],mirrors);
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
 // The back of Xin 2 faces Xin 3. The actual front of Xin 2 faces Xin 1.
 for(const [f,w,x] of [[home,60.1,-.92],[xin.backs[0],59.54,0],[xin.one,59.24,-.23],[xin.two,58.75,-.24],[xin.backs[1],66.81,0]]){
   const q=draw(f);
   q(x,.068,1.643,w,3.31,.183,'#aba89e');
   q(x,.167,.258,w,.52,.09,'#675f56');
   if(residenceEntries.includes(f)){
     windows(f,x-w/2+.24,-1.79,18);windows(f,1.8,x+w/2-.2,18)
   }else windows(f,x-w/2+.21,x+w/2-.22,40);
   if(f===xin.backs[1]){
     for(const y of [.47,.74]){
       q(0,.388,y,66.38,.108,.121,'#706d59');
       for(let j=-8;j<9;j++)q(j*3.611,.348,y,.061,.169,.314,'#99978a')
     }
     for(let j=-9;j<10;j++){
       const x1=j*3.23;
       q(x1,.227,10.86,.068,17.242,.076,'#c6c4b6',posts);
       for(let i=0;i<5;i++){
         if((j+i)%4===0)continue;
         const y=3.817+i*3.145;
         q(x1+.793,.334,y,.808,.523,.461,'#d9d9d0');
         q(x1+.692,.575,y,.393,.381,.052,'#566169');
         if(!low)for(let u=-3;u<=3;u++)q(x1+.692+u*.052,.613,y,.019,.386,.017,'#9eaaaa')
       }
     }
     continue
   }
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
 for(const {face:f} of endEntries){
   const q=draw(f);
   q(0,.078,1.663,18.33,3.31,.209,'#c6c2b8');
   q(0,.204,.239,18.33,.477,.105,'#716f65');
   for(const s of pair){
     windows(f,s<0?-8.97:2.06,s<0?-2.06:8.97,5);
     q(s*1.72,.298,1.583,.397,3.061,.305,'#8b7260')
   }
   q(0,.585,3.007,4.683,.49,1.152,'#805f4b');
   q(0,.91,2.763,3.273,.058,.408,'#615949');
   q(0,.212,1.491,2.983,2.726,.126,'#484d50');
   for(let i=0;i<3;i++){
     const w=i===2?.55:1.086,x=i===2?1.109:i*1.1-.97;
     q(x,.316,1.103,w-.057,1.827,.084,'#899391',lobby);
     q(x,.313,2.397,w-.058,.597,.097,'#6d7574',lobby);
     for(const side of pair)q(x+side*w/2,.372,1.51,.066,2.651,.082,cream);
     if(i<2)q(x+.422,.445,1.169,.047,.176,.083,steel)
   }
   for(const y of [.166,2.083,2.736])q(0,.379,y,2.872,.079,.083,cream);
   q(0,.376,2.199,.353,.101,.033,'#368446');
   q(2.817,.429,.631,.636,.396,.059,navy);
   label('消防通道',f.at(2.817,.467),f.az,.592,.18,.628,'#ece9dd')
 }
 for(const {id,face:f,width:w,base:y} of xinDoors){
   if(f===xin.club)continue;
   const q=draw(f),isStore=f===store,office=f===college;
   const trim=residenceEntries.includes(f)||office||isStore?steel:cream;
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
   if(isStore||office||f===reform)continue;
   const main=residenceEntries.includes(f),inner=id==='B05',a=inner?4.97:main?10.5:7.28,d=inner?1.62:main?2.89:2.39;
   const z=inner?3.69:main?3.52:3.26;
   // The soffit stops inside the fascia. Two faces on v=d produced a
   // travelling bright band even with the static porch lights switched off.
   q(0,(d-.143)/2,z,a-.044,.19,d-.143,main?'#dbd4bd':'#bcb8ac');
   q(0,d-.092,z+.175,a,.536,.184,main?'#87705e':inner?'#b38d6c':'#978e7d');
   q(0,d-.01,z-.069,a,.079,.12,grey);
   for(const k of pair){
     q(k*a*.31,d*.76,z-.109,.405,.044,.405,'#655f50');
     q(k*a*.31,d*.76,z-.143,.338,.031,.338,'#fff5cb',glowing)
   }
   const text=main?['欣3','欣1','欣2'][residenceEntries.indexOf(f)]:inner?'欣5':'欣6';
   const signWidth=main?.884:1.34;
   panel(f,0,d+.045,z+.183,signWidth,.694,text,'#f6f4e9',navy,id);
   if(main){
     q(-.501,d+.042,z+.183,.189,.694,.081,navy);
     const face=xin.frame(f.at(-.506,d+.108),f.az);
     for(let j=0;j<5;j++)label('UESTC'[j],face.center,face.az,.092,.095,z+.403-j*.108,cream,null,'latin',id);
     q(.031,.505,2.994,1.364,.302,.051,navy);
     label('电子科技大学',f.at(.031,.542),f.az,1.194,.195,2.993,cream,null,'sans',id)
   }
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
 reformFront(kit);
 for(const f of [six,...court]){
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
 // Carry the shop fascia past the projecting floor band of the dormitory.
 draw(sign)(0,.4,3.12,13.77,.925,.579,'#b56521');
 panel(sign,0,.72,3.12,13.79,.947,'校 园 超 市','#fffaed','#dd701d','L02');
 hitBox('L02',sign.at(0,.71),sign.az,13.79,.947,.16,3.12);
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
 faculty();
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
}
