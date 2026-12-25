import {grid} from './north-grid.js';
import {south} from './places.js';
import {mainPosts,mainDoors,porchSides,ramp} from './south-layout.js';

const {axis,face}=south;
const cream='#e6e1d2',white='#f6f5ed',light='#e7e1d7',stone='#b5aa98',stucco='#d6cbbb';
const blue='#394d57',dark='#263032',brown='#756857';
const pair=[-1,1];

function windowBay(k,f,x,z,y,w,h,n,arched=false,central=false){
 const {draw,panes,litPanes,arch,tiny}=k,q=draw(f);
 const glass=['#465964',blue,'#4d646e','#3a4e55','#364852','#566e75'][n%6];
 const top=y+h/2,base=y-h/2;
 q(x,z+.025,y,w+.262,h+.232,.186,'#b1ab9e');
 q(x,z+.125,y,w+.167,h+.108,.097,white);
 q(x,z+.178,y,w,h,.044,glass,n%11===1?litPanes:panes);
 const tall=h>2.28,cols=tall?2:4;
 q(x,z+.229,y+h*.215,w,.069,.063,white);
 for(let j=1;j<cols;j++)q(x+w*(j/cols-.5),z+.222,y,.053,h+.034,.055,white);
 if(tall){
   for(const x0 of [-.25,.25]){
     q(x+x0*w,z+.231,y,.022,h-.009,.038,'#ccc9bf',tiny);
     for(const s of [-1,1])q(x+x0*w,z+.222,y+s*h*.168,w*.49,.027,.041,'#dadbd4',tiny)
   }
   if(n%13===5){
     const sash=faceOf(f,x-w*.489,z+.232,.206);
     const g=draw(sash);
     g(w*.24,0,y-.14*h,w*.48,h*.68,.036,'#243542',panes);
     for(const s of [0,.48])g(s*w,.02,y-.14*h,.055,h*.68,.049,light);
     for(const s of [-.48,.2])g(w*.24,.024,y+s*h,w*.48,.051,.053,white)
   }
 }
 if(arched){
   arch(f,x,z+.189,top-.021,w/2,.791,.151,white,blue);
   q(x,z+.235,top+.327,.059,.851,.053,white);
   q(x,z+.196,top+.911,.221,.269,.251,light);
   q(x,z+.208,top,w+.164,.079,.132,white)
 }else if(!central){
   q(x,z+.165,top+.124,w+.461,.131,.42,'#d9d4ca');
   q(x,z+.194,top+.202,w+.566,.068,.492,white)
 }
 q(x,z+.183,base-.073,w+.36,.095,.476,white);
 if(!central)for(const s of pair)q(x+s*w*.436,z+.166,base-.198,.162,.154,.223,'#d5cabe')
}
function faceOf(f,x,z,a){
 const az=f.az+a,center=f.at(x,z);
 return {az,center,at:(u,v)=>[center[0]+u*Math.cos(az)+v*Math.sin(az),center[1]+u*Math.sin(az)-v*Math.cos(az)]}
}
function central(k){
 const {draw,block,relief,caps,tiny}=k,q=draw(axis);
 q(0,-.601,10.747,61.525,21.49,.698,cream,block);
 q(0,-.203,13.19,35.2,16.087,.333,'#cfc6b4',block);
 for(const s of pair){
   for(let i=0;i<3;i++){
     const x=s*(19.815+i*4.178);
     for(let j=0;j<4;j++)windowBay(k,axis,x,-.24,6.647+j*4.035,1.959,2.439,5*i+j+3+(s+1));
     windowBay(k,axis,x,-.041,2.268,2.118,2.041,4+i*7)
   }
   q(24.83*s,-.18,2.21,11.86,4.42,.249,'#ccc2b2',block);
   q(24.86*s,-.046,4.48,11.77,.26,.618,stone);
   q(24.88*s,.055,4.665,11.79,.114,.824,light)
 }
 const pitch=4.243;
 for(let i=0;i<8;i++){
   const x=(i-3.5)*pitch;
   q(x,.046,13.21,2.728,15.235,.235,white);
   for(const s of pair)q(x+s*1.33,.201,13.22,.096,14.74,.17,'#eeeade');
   for(let j=0;j<4;j++){
     const h=6.508+j*4.061;
     windowBay(k,axis,x,.178,h,1.958,j===3?2.06:2.374,4*i+j+1,j===3,true);
     if(j===3)continue;
     const y=h+2.028;
     relief(axis,[[x-.46,y-.138],[x+.46,y-.138],[x,y+.17]],.176,.073,'#ebe5d7','#ac9c8a');
     q(x,.244,y-.151,.967,.052,.132,'#fdfaf1')
   }
 }
 // Nine fluted piers separate the eight arched window chains.
 for(let i=-4;i<=4;i++){
   const x=i*pitch;
   q(x,.354,13.23,1.284,14.898,.894,'#c1b6a1',block);
   q(x,.713,13.061,1.05,14.232,1.083,'#cbbda9',caps);
   for(let j=-5;j<=5;j++){
     const a=j*.233;
     q(x+Math.sin(a)*.514,.707+Math.cos(a)*.542,13.077,.042,14.22,.065,'#ab9b85',tiny)
   }
   for(const [y,w,h] of [[6.41,1.41,.306],[6.67,1.229,.204],[20.22,1.246,.179],[20.42,1.52,.235],[20.746,1.89,.146]])
     q(x,.631,y,w,h,1.423,'#d4c8b6',k.stone);
   for(const s of pair){
     const u=x+s*.611;
     for(const [z,r,c] of [[1.29,.257,'#b4a594'],[1.338,.195,'#d7ccbb'],[1.39,.135,'#afa08e'],[1.437,.071,'#e2d9c8']])
       k.oval(axis,u,z,20.481,r,r,.06,c)
   }
 }
 for(const [y,h,w,d,tone] of [[21.01,.283,61.73,1.61,'#d1c9b9'],[21.3,.27,61.88,1.91,light],[21.55,.233,62.21,2.07,'#bdb6a7'],[21.767,.204,62.46,2.26,white]])
   q(0,-.214,y,w,h,d,tone);
 q(0,.371,21.24,35.49,.65,2.372,cream);
 q(0,.517,21.707,35.74,.192,2.623,white)
}
function entry(k){
 const {draw,stone:granite,caps,glowing,panes,arch,block,sign}=k,q=draw(axis);
 for(let i=0;i<6;i++){
   const h=.9-.15*i,z=4.505+(i+.5)*.37;
   q(0,z,h-.079,38.92,.158,.37,'#a08e80',granite);
   q(0,z+.176,h-.023,38.936,.043,.055,'#c0ab9a');
   q(-19.46-(i+.5)*.37,2.597,h-.091,.37,.181,3.779,'#a49180',granite)
 }
 q(0,1.852,.454,38.92,.892,5.306,'#988575',granite);
 const {start,end,back,front}=ramp;
 k.incline(axis,start,end,(back+front)/2,.826,-.074,.15,front-back,'#a9a399');
 for(const z of [back,front])k.incline(axis,start,end,z,.859,-.041,.297,.12,'#cec6b6');
 q(25.093,3.965,.178,11.244,.349,.837,'#79695d');
 for(let j=0;j<19;j++)k.tuft(axis,19.81+j*.585,3.965,.429,.439,.22,.377,j%5?'#63352e':'#483429');
 q(0,.59,3.32,37.97,4.44,1.929,'#8a7965',block);
 q(0,1.553,1.347,37.986,.893,.116,'#494843');
 // A wide central opening and three narrower pairs of timber doors on each side.
 for(const x of mainDoors){
   const half=x===0?2.821:1.136,count=x===0?6:2;
   q(x,1.589,2.49,2*half+.171,3.164,.124,'#564935');
   arch(axis,x,1.685,4.052,half,x===0?.97:1.084,.165,brown,'#293031');
   for(let i=0;i<count;i++){
     const w=2*half/count,u=x-half+(i+.5)*w;
     q(u,1.694,2.48,w-.032,3.028,.074,'#543a2c');
     for(let j=0;j<(x===0?1:4);j++){
       const height=x===0?2.694:.54;
       q(u,1.751,x===0?2.467:1.627+j*.626,w-.175,height,.044,x===0?dark:'#394141',panes)
     }
     q(u+(i%2?-1:1)*(w/2-.118),1.807,2.247,.041,.569,.083,'#bca06b')
   }
   q(x,1.749,4.028,2*half+.113,.099,.143,'#4e3a29');
   for(let i=-1;i<=1;i++){
     const a=i*.718;k.rod(axis,[x,1.729,4.04],[x+Math.sin(a)*half,1.729,4.042+Math.cos(a)*.98],.037,'#776246')
   }
 }
 for(const x of mainPosts){
   q(x,4.13,3.241,.81,4.516,.81,'#bdaf97',caps);
   q(x,4.13,1.018,1.118,.263,1.13,stone,granite);
   for(const [y,w,h] of [[1.181,1.053,.11],[1.257,.954,.092],[5.216,.922,.144],[5.33,1.038,.085]])
     q(x,4.13,y,w,h,w,'#c5b59c',caps);
   q(x,4.13,5.426,1.218,.154,1.223,stone)
 }
 // Coffer recesses and a stepped cornice over the porch.
 q(0,2.841,5.81,39.27,.539,6.29,'#9b8f7c',granite);
 q(0,2.892,6.193,39.35,.726,6.243,'#baac93',granite);
 for(let j=0;j<15;j++)for(let i=0;i<2;i++){
   const x=(j-7)*2.484,z=2.66+i*1.793;
   q(x,z,5.539,2.218,.034,1.428,'#59564b');
   q(x,z,5.514,1.982,.027,1.23,'#837c70');
   if(!(j%2))q(x,z,5.477,.116,.027,.116,'#f9ecc7',glowing)
 }
 for(const [y,w,d,h,c] of [[5.607,39.6,6.45,.092,'#dacdb4'],[5.72,39.77,6.52,.099,'#80735f'],
   [6.457,39.62,6.58,.121,'#93846e'],[6.585,39.95,6.71,.127,'#beb39c']])q(0,2.831,y,w,h,d,c);
 for(const s of pair){
   const u=s*8.08;
   sign(axis,u,5.588,7.666,s<0?'left':'right',3.466,1.92,.119,'#e0ae48','#785321');
   for(let i=0;i<4;i++){
     const x=u+(i-1.5)*3.466;
     for(const dx of [-.402,.402]){
       k.rod(axis,[x+dx,5.469,6.6],[x+dx*.66,5.465,7.62],.054,'#49423a');
       k.rod(axis,[x+dx,4.863,6.61],[x+dx*.66,5.481,7.541],.055,'#4d473e')
     }
     q(x+.78,5.764,6.814,.172,.26,.198,'#665c4b')
   }
   q(s*19.438,-.063,2.4,.713,1.074,.129,'#c3a05d');
   k.put('plaque0',axis,s*19.438,.046,2.4,.672,.83)
 }
 k.hitBox('A51',axis.at(0,3.32),axis.az,39.77,1.11,5.658,6.075)
}

// Upper and ground courses use different stone. The end pavilions have
// three arches on the short walls and seven on the face towards the street.
function gallery(k,f,width,count,kind,phase){
 const q=k.draw(f),pavilion=kind==='end',long=kind==='wing',half=width/2;
 q(0,-.153,8.511,width,17.06,.498,cream,k.block);
 q(0,.147,2.195,width-.064,4.39,.104,'#c8bcad',k.block);
 q(0,.19,.236,width,.413,.163,'#9b968b');
 q(0,.228,4.349,width-.054,.26,.425,'#bdb4a4');
 q(0,.244,4.586,width+.126,.127,.571,'#faf6e9');
 q(0,.166,16.674,width+.157,.278,.58,'#b9b4a5');
 q(0,.174,16.895,width+.271,.178,.795,cream);
 q(0,.222,17.121,width+.409,.215,.906,light);
 const step=(width-.88)/count;
 for(let i=0;i<count;i++){
   const x=(i-(count-1)/2)*step,centre=i===(count-1)/2;
   const high=pavilion||long&&Math.abs(x)<step*1.3;
   if(kind==='side'&&f.az>0&&Math.abs(x+18.81)<2.05)continue;
   if(high)q(x,.128,10.365,2.534,11.516,.246,white);
   if((!long||!centre)&&(kind!=='side'||Math.abs(Math.abs(x)-18.1)>3.17))windowBay(k,f,x,.216,2.231,2.236,2.06,phase+i);
   for(let j=0;j<3;j++){
     const arch=high&&j===2,h=arch?1.938:2.442;
     windowBay(k,f,x,high?.253:.099,6.661+4.007*j-(arch?.312:0),1.963,h,phase+3*i+j,arch,high)
   }
 }
 if(long){
   for(const s of pair){
     q(s*5.68,.427,10.531,.789,11.83,.622,'#c9bfae',k.block);
     q(s*5.68,.51,16.319,1.104,.398,.893,'#e7dfce');
     for(let u=7.37;u<half-.1;u+=3.63)q(s*u,.203,17.51,.496,.789,.431,light);
     q(s*(half+6.49)/2,.194,17.939,half-6.49,.152,.526,white);
     for(let u=6.87;u<half;u+=.377)q(s*u,.191,17.518,.131,.726,.132,light)
   }
   k.relief(f,[[-6.79,17.16],[0,18.887],[6.79,17.16]],.18,.292,'#d8d1c3',cream);
   for(const s of pair)k.rod(f,[0,.502,18.946],[s*6.85,.502,17.179],.192,white)
 }
 for(const s of pair){
   const x=s*(half-.563);
   q(x,.309,9.896,.125,13.29,.133,'#b9b1a6');
   q(x,.336,16.401,.297,.263,.263,'#f0e9da')
 }
}
function sidePorch(k,f,i){
 const q=k.draw(f);
 if(i===3){
   q(0,.144,10.511,2.96,11.61,.26,cream,k.block);
   k.put('eastInstitute',f,0,.311,10.744,1.614,9.962);
   q(0,.341,5.066,1.001,.391,.099,'#b49759');
   k.put('plaque0',f,0,.4,5.066,.956,.382)
 }
 q(0,.18,1.84,4.613,3.58,.219,'#b5a891',k.stone);
 q(0,.33,1.573,2.783,3.1,.127,'#1a2424');
 for(const s of pair){
   q(s*.654,.4,1.458,1.215,2.69,.073,'#344345',k.panes);
   q(s*.071,.461,1.324,.033,.482,.054,'#c2afa2');
   q(s*2.73,3.23,1.916,.466,3.76,.475,'#d1c7b3',k.caps);
   for(const h of [.194,3.55])q(s*2.73,3.23,h,.61,.224,.601,'#b8ac94');
   k.put(s>0?'plaque1':'plaque0',f,1.867*s,.374,1.799,.581,.45)
 }
 q(0,1.876,3.942,6.53,.412,3.824,'#b3aa93',k.stone);
 q(0,1.897,4.191,6.76,.173,4.02,'#e1dfd3');
 q(0,2.066,3.713,1.561,.041,.261,'#fff4d9',k.glowing);
 k.put('seal',f,0,.384,3.317,.559,.559);
 if(i<2)k.arch(f,0,3.849,4.281,2.304,1.095,.117,'#f3f1e2','#cdc9bf')
}
// The rear elevation changes depth twice alongside each flight. Build
// the exposed returns as well as the faces seen when standing on the lawns.
function northElevation(k){
 let seed=2;
 for(const [u,v,width,n,turn=0,chapel=false] of [
   [-3.18,-191.714,55.213,15],[113.82,-191.463,55.794,15],
   [34.803,-189.923,20.41,5],[76.163,-189.802,18.967,5],
   [55.715,-174.51,21.288,5,0,true],
   [45.003,-182.312,15.38,4,Math.PI/2,true],[66.571,-182.303,15.49,4,-Math.PI/2,true],
   [-35.236,-169.88,55.335,15,-Math.PI/2],[145.909,-169.647,55.047,15,Math.PI/2],
   [-35.559,-135.46,13.421,4,-Math.PI/2],[145.71,-135.401,13.211,4,Math.PI/2],
   [-49.42,-128.599,27.664,7],[159.617,-128.702,27.483,7]
 ]){
   const f=grid(u,v,Math.PI+turn),q=k.draw(f);
   q(0,-.138,8.503,width,17.047,.614,'#e5e3da',k.block);
   q(0,.134,2.083,width-.061,4.114,.215,'#b6afa3',k.block);
   for(const [y,h,d,c] of [[.304,.493,.214,'#9b998e'],[4.184,.219,.388,'#c4bdad'],
    [4.358,.114,.484,'#eeece2'],[16.4,.23,.446,'#cecabe'],[16.694,.194,.551,'#ebe9df'],[17.013,.266,.638,'#f7f5e7']])
     q(0,.205,y,width+.123,h,d,c);
   const step=(width-.609)/n;
   for(let i=0;i<n;i++){
     const x=step*(i-(n-1)*.5),U=u-x;
     if(!turn&&Math.abs(U+7.01)<3.111||!turn&&Math.abs(U-112.64)<3.311){
       q(x,.268,5.643,2.551,3.702,.141,'#d6d3c9')
     }
     if(!(turn===0&&(Math.abs(U+7.01)<3.11||Math.abs(U-112.64)<3.33||Math.abs(U-55.06)<6.85||
       Math.abs(U-34.155)<4.64||Math.abs(U-75.87)<4.51)))
       windowBay(k,f,x,.286,2.24,1.951,1.987,seed++);
     for(let j=0;j<3;j++){
       const arch=chapel&&j===2;
       windowBay(k,f,x,.189,6.591+j*3.923-(arch?.38:0),1.757,arch?2.02:2.347,seed++,arch)
     }
   }
 }
}
export function mainHall(k){
 northElevation(k);
 central(k);entry(k);
 for(const s of pair){
   const west=s<0;
   gallery(k,face(west?-58.25:58.61,west?-.837:-1.047),west?55.32:55.857,15,'wing',west?23:8);
   gallery(k,face(west?-104.23:104.42,west?9.352:8.882),27.354,7,'end',west?16:47);
   const outer=s*Math.PI/2;
   gallery(k,face(west?-117.99:118.13,west?2.989:2.471,outer),12.85,3,'end',west?50:13);
   gallery(k,face(west?-108.77:109.153,west?-34.844:-35.12,outer),62.97,19,'side',west?23:4);
   gallery(k,face(west?-118.58:118.23,west?-73.25:-73.33,outer),13.61,3,'end',west?1:51)
 }
 porchSides.forEach((f,i)=>sidePorch(k,f,i))
}
