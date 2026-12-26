import * as T from 'three';
import {xin} from './places.js';
import {doorHead,courtWindows,doorSteps} from './xin-north-plan.js';

const {row,international,four,courtEnd,palmEnd,leftWing,rightWing}=xin.north;
const stone='#908779',sand='#d5bca9',buff='#dfc7ae',apron='#b29885',slate='#707b7a',steel='#c3c5bd';
const white='#e2dfd4',glass='#41515a',dark='#303538',blue='#23436b',cream='#f8e6b8';
const half=Math.PI/2,sides=[-1,1];

// Use the existing 4-bay by 2-floor facade UVs. The grout is part of
// a mipmapped tile, not thousands of thin lines or a second coplanar skin.
export function courtTile(){
 const size=512,pixels=new Uint8Array(size*size*4);
 for(let v=0;v<size;v++)for(let u=0;u<size;u++){
   const i=(u+v*size)*4;
   const k=236+9*Math.sin((u>>2)*54.21+(v>>3)*21.19)+4*Math.cos(v*8.62+u*17);
   const a=(u%4===0?.92:1)*(v%8===0?.83:1)*k;
   pixels[i]=pixels[i+1]=pixels[i+2]=a;pixels[i+3]=255
 }
 const map=new T.DataTexture(pixels,size,size);
 map.wrapS=map.wrapT=T.RepeatWrapping;
 map.generateMipmaps=true;map.anisotropy=4;map.magFilter=T.LinearFilter;
 map.minFilter=T.LinearMipMapLinearFilter;map.needsUpdate=true;
 return new T.MeshLambertMaterial({color:'#e3cdbb',map})
}

export function northResidences(kit){
 const {draw,rod,disc,posts,lobby,litPanes,glowing,finishBatch,reflection,label,low}=kit;
 const panes=[];
 const rise=3.15,base=.45;
 function sash(f,u,y,w=1.69,h=1.39,id=1,on=false,rail=false){
   const q=draw(f),s=id%7;
   const tint=[glass,'#52616b','#566469','#526570','#424955','#435058','#494f50'][s];
   q(u,.044,y,w+.16,h+.16,.133,'#6f665c');
   q(u,.115,y,w,h,.039,on?'#d8d4bc':tint,on?litPanes:undefined);
   if(s!==2&&!rail){
     const k=s%2?1:-1;
     q(u+w*k*.302,.141,y,w*.346,h*.968,.015,
       on?'#ded7c6':['#a89f96','#8d9c98','#b0a39d','#8b8c8c','#718890'][s%5],on?litPanes:undefined)
   }
   for(const k of sides){
     q(u+k*w*.5,.153,y,.043,h+.023,.053,steel);
     q(u,.15,y+k*h*.5,w+.082,.051,.073,steel)
   }
   q(u,.154,y,.046,h,.065,steel);
   q(u,.106,y-h*.5-.069,w+.221,.099,.272,apron);
   if(!rail)return;
   q(u,.156,y-.183,w,.065,.064,steel);
   for(const k of [-.47,-.28,-.09,.1])q(u,.23,y+k-.047,w,.028,.039,'#788281');
   for(const k of [-.41,0,.41])q(u+k*w,.233,y-.31,.028,.592,.04,'#727a74');
   q(u+.39,.21,y+.573,.294,.121,.042,'#21835b',lobby);
   q(u+.39,.235,y+.572,.146,.039,.017,'#d1e6bc')
 }
 function unit(f,x,y,type){
   const q=draw(f);
   q(x,.163,y,.817,.56,.36,type%5?'#d9d7cc':'#bdc5c2');
   q(x,.121,y-.318,.873,.081,.53,'#746d64');
   disc(f,x-.094,.352,y,.224,'#606765');
   disc(f,x-.094,.364,y,.166,'#404b50');
   disc(f,x-.094,.377,y,.044,'#acb1a9');
   q(x+.291,.351,y+.129,.137,.074,.024,type%3?'#4b7e97':'#aa5252');
   if(!low)for(const a of [-.108,0,.108])q(x-.094,.384,y+a,.379,.013,.016,'#9b9f99');
   rod(f,[x+.29,.183,y-.248],[x+.446,.197,y-.371],.037,white,.037,posts)
 }
 function bays(f,xs,first=1,top=7,flip=1,skip=()=>false){
   const q=draw(f);
   for(let n=first;n<top;n++){
     const y=base+rise*n+1.678;
     for(const [i,x] of xs.entries()){
       const id=i*31+n*17+xs.length;
       if(skip(i,n)){
         sash(f,x,y,.713,1.13,id,id%9===7);continue
       }
       q(x,.028,y-1.169,1.81,.892,.077,apron);
       sash(f,x,y,1.697,1.32,id,id%9===2||id%17===4);
       const a=x+flip*1.487;
       q(a,.07,y+.15,.427,.64,.149,'#9b8875');
       q(a,.148,y+.15,.386,.526,.022,'#39484e');
       if(id%13!==0){
         const top=y-.649+(id%3)*.06;
         unit(f,a,top,id);
         const d=a-.053,r=a+.446;
         rod(f,[r,.197,top-.371],[r,.197,y-1.227],.037,white,.037,posts);
         q((d+r)*.5,.197,y-1.227,r-d,.037,.037,white);
         rod(f,[d,.197,y-1.227],[d,-.012,y-1.227],.037,white,.037,posts)
       }
     }
   }
 }
 function pipes(f,xs,n=7){
   const q=draw(f),H=base+n*rise;
   for(const x of xs){
     q(x,.176,H/2,.112,H-.05,.112,'#e6dfcf',posts);
     for(let j=0;j<n;j++)q(x,.176,1.31+j*rise,.144,.093,.144,'#726658',posts);
     rod(f,[x,.176,H-.046],[x,-.49,H+.132],.108,white,.108,posts)
   }
 }
 function cornice(f,x0,x1,y){
   const q=draw(f),x=(x0+x1)*.5,w=x1-x0;
   q(x,.107,y-.246,w+.08,.327,.777,'#9f9587');
   q(x,.331,y-.007,w+.118,.166,.612,'#dad3c4');
   q(x,.508,y+.087,w+.135,.054,.291,'#746a5f');
   q(x,.073,y+.219,w+.059,.351,.182,'#938775');
   q(x,.128,y+.414,w+.089,.071,.317,'#d1c7b4')
 }
 function gable(f,w,shop=false){
   const q=draw(f),H=22.5;
   for(const s of sides){
     q(s*1.358,.042,(H+(shop?3.5:0))/2,.968,H-(shop?3.5:0),.107,'#bb987e');
     for(const y of [5.95,12.24,15.39,18.54])q(s*w*.379,.037,y,.632,.573,.075,'#ba9884')
   }
   for(let j=shop?1:0;j<7;j++){
     const y=base+j*rise+1.656;
     if(j)sash(f,0,y,1.717,2.296,4,true,true);
     else{
       q(0,.167,1.989,1.679,.047,.039,steel);
       q(-.432,.164,1.392,.777,1.101,.031,'#b0b9bc')
     }
   }
   cornice(f,-w/2,w/2,H);
   // Recessed roof stairhead, vent louvres and a little solar cylinder.
   q(3.48,-5.163,H+2.042,7.13,4.071,6.28,sand);
   q(3.48,-5.163,H+4.099,7.286,.123,6.44,'#c4b3a2');
   q(3.56,-5.21,H+4.532,3.46,.77,1.48,'#646b68');
   for(let i=-5;i<6;i++)q(3.56+i*.293,-4.451,H+4.5,.064,.674,.059,steel);
   for(const i of [1.64,3.09,5.59])q(i,-4.55,H+5.47,.044,2.754,.042,slate);
   for(const a of [0,1])q(7.065,-3.08-a*2.88,H+2.13,.125,1.55,.847,glass)
 }
 gable(palmEnd,17.65);
 const opposite=xin.north.teaEnd;
 draw(opposite)(0,-.092,11.25,18.129,22.5,.185,sand,kit.rough);
 gable(opposite,18.11,true);
 const left=draw(leftWing),right=draw(rightWing);
 // The gable and air-conditioner facade meet at the left edge of the
 // stair. The opposite wing is a complete replacement of its stock wall.
 right(0,-.097,11.25,37.319,22.5,.194,sand,kit.rough);
 const plain=i=>i===4||i===5;
 bays(rightWing,[-16.77,-13.38,-9.93,-6.47,-2.93,.54,3.94,7.33,10.76,14.19,17.33],1,7,-1,plain);
 pipes(rightWing,[-14.84,-7.81,1.95,8.69,15.56]);
 cornice(rightWing,-18.66,18.66,22.5);
 bays(leftWing,[-19.87,-16.42,-12.97,-9.52,-6.07,-2.62,.83,4.28,7.53],1,7,-1);
 pipes(leftWing,[-17.84,-10.99,-4.14,2.81]);
 cornice(leftWing,-21.6,8.24,22.5);
 for(const {face,x,y,w,h,pane} of courtWindows)sash(face,x,y,w,h,pane);
 // Blue plate and closed service door beside the shutter, at grade.
 left(-9.862,.056,1.178,1.472,2.356,.165,'#89857b');
 left(-9.862,.152,1.137,1.292,2.279,.092,'#504d48');
 left(-9.461,.217,1.043,.231,.055,.061,steel);
 left(-9.862,.203,1.691,.472,.318,.023,'#d1d2ca');
 left(-10.771,.105,2.367,.447,.254,.103,blue);
 left(-10.771,.164,2.371,.29,.033,.02,white);
 left(-15.931,.062,.158,9.68,.282,.117,'#7f766a');
 right(9.39,.061,.158,18.27,.267,.138,'#786e65');
 // Dark service doors in the walls facing the roof deck.
 for(const [f,x,w] of [[leftWing,.11,3.24],[rightWing,-10.62,1.97]]){
   const q=draw(f);
   q(x,.25,5.112,w+.82,2.716,.609,'#ad9987');
   q(x,.583,5.033,w,2.399,.121,'#413f3d');
   q(x,.668,4.997,w*.857,2.18,.057,'#292d2e');
   q(x,.729,5.063,.052,2.269,.09,slate);
   q(x+.139,.76,4.92,.049,.274,.022,white);
   q(x,.618,6.452,w+1.03,.216,1.444,'#a19487');
   q(x,.763,3.994,w+.643,.154,.707,stone);
   q(x+.7*w,.398,5.688,.304,.319,.249,'#9f8f7d')
 }
 // View along the return from Xin 4. This is a distinct block with
 // white service doors and lit connecting galleries on both sides.
 bays(international,[-13.29,-9.94,-6.59,-3.24,.11,3.04],1,7,-1);
 pipes(international,[-11.44,-4.93,1.72]);
 cornice(international,-15.05,3.94,22.5);
 bays(four,Array.from({length:12},(_,i)=>-2.48+i*3.66),1,7,1);
 pipes(four,[-3.99,3.152,10.466,17.79,25.11,32.433]);
 cornice(four,-3.98,39.32,22.5);
 const mid=draw(courtEnd);
 bays(courtEnd,[-5.63,-2.32,.98,4.6],1,6,1,i=>i===3);
 for(let i=1;i<6;i++){
   mid(2.593,.129,base+i*rise+1.67,1.341,1.432,.162,'#a6ac9f',litPanes);
   mid(2.59,.227,base+i*rise+1.67,.053,1.487,.051,white)
 }
 for(const [s,z] of [[1,-9.254],[-1,-8.84]]){
   const x=-35.355+s*8.196,r=draw(row);
   r(x,z+.085,9.566,2.992,19.174,.211,'#5e5145');
   for(let n=1;n<6;n++){
     const y=base+rise*n;
     r(x,z+.25,y+1.71,2.588,1.66,.157,'#d7ceb0',litPanes);
     r(x,z+.37,y+.446,2.813,.891,.206,'#725e4e');
     r(x,z+.463,y+.912,2.833,.056,.157,steel)
   }
 }
 cornice(courtEnd,-6.71,6.71,19.35);
 pipes(courtEnd,[3.19,6.03],6);
 mid(0,.031,1.657,13.35,3.29,.079,'#ac9a8a');
 mid(-1.79,.098,2.263,9.15,1.163,.154,glass);
 for(let i=0;i<10;i++)mid(-6.31+i*1.006,.194,2.25,.051,1.185,.041,white);
 mid(-1.79,.207,2.918,9.22,.152,.344,apron);
 mid(4.63,.234,2.67,2.274,.166,.781,stone);
 mid(4.63,.12,1.201,1.934,2.356,.136,white);
 for(const s of sides){
   mid(4.63+s*.464,.199,1.704,.807,.999,.055,dark);
   mid(4.63+s*.074,.239,1.102,.052,.316,.051,steel)
 }
 mid(4.63,.202,1.18,.032,2.28,.032,slate);
 mid(5.812,.129,1.518,.426,.307,.108,blue);
 mid(4.63,.32,.08,2.173,.117,.551,stone);
 const gate=(f,visitor)=>{
   const q=draw(f),d=visitor?1.335:1.225,step=visitor?doorSteps.rise*2:.046;
   const reveal=visitor?.935:.673,back=-reveal,top=visitor?3.088:2.79;
   function block(a,b,col=sand){
     q((a+b)/2,-.1,doorHead/2,b-a,doorHead,.202,col)
   }
   if(visitor){
     block(-15.098,-10.18);block(-5.09,-d);block(d,3.954);
     // The shallow lean-to on the return is for scooters and equipment.
     q(-7.64,-.015,3.265,5.192,.308,.181,apron);
     q(-7.634,-.927,1.711,5.159,3.438,.153,'#b4b1a4');
     for(const u of [-10.133,-5.129])q(u,-.437,1.654,.106,3.321,1.026,slate);
     q(-7.639,-.11,.137,5.163,.251,1.594,'#a9a798');
     q(-7.638,.289,3.098,5.369,.186,2.549,'#696d6c');
     for(let j=0;j<9;j++)q(-10.167+j*.634,.853,2.99,.067,.106,1.427,slate);
     q(-6.571,-.815,1.432,1.487,2.431,.094,dark);
     q(-8.888,-.819,2.091,1.326,.668,.098,glass);
     q(-6.23,-.756,1.607,.403,.344,.018,white);
     q(-3.73,.071,1.97,1.931,2.48,.175,'#bac3c1');
     q(-3.73,.171,2.17,1.986,.073,.046,white);
     for(const i of [-1,0,1])q(-3.73+i*.981,.164,1.97,.064,2.522,.073,white);
     q(-2.41,.074,2.133,.349,.488,.161,dark);
     const {width,foot,tread,rise}=doorSteps;
     for(let i=0;i<2;i++){
       const y=(i+1)*rise;
       q(0,foot-(i+.5)*tread,y/2,width,y,tread,i?'#474548':'#605e5a')
     }
     const lip=foot-2*tread;
     // The lobby finish starts at the threshold. Do not tile a
     // second horizontal face over the last 67 cm of the granite.
     const inner=-2.23+3.887/2;
     q(0,(lip+inner)/2,rise,width,step,lip-inner,'#655f58');
     for(const x of [-1.166,1.166])q(x,-.191,.266,.145,.007,.911,'#e7d29f')
   }else{
     block(-4.02,-d,buff);block(d,39.371,buff);
     q(-2.991,.118,1.436,2.074,2.85,.179,dark);
     for(let i=0;i<29;i++)q(-2.987,.202,.093+i*.094,2.001,.089,.079,i%3?'#999d9e':'#a5abaf');
     q(0,.084,3.051,1.398,.572,.189,blue);
     label('欣 4',f.at(0,.186),f.az,1.151,.428,3.061,'#f4f6eb',null,'sans','B02');
     q(-.388,-2.751,.053,3.61,.044,5.812,'#c3bcb2',lobby)
   }
   // The glazed lobby has physical depth, a lit ceiling, return walls,
   // a transom and a second bank of gates behind the glass.
   const color=visitor?sand:buff;
   q(0,-.214,(top+doorHead)/2,d*2+.038,doorHead-top,.436,color);
   q(0,-.182,top-.084,d*2,.171,.379,cream,lobby);
   q(0,-1.926,top-.02,2*d,.076,4.013,cream,lobby);
   for(const s of sides){
     q(s*(d+.074),-1.956,1.574,.149,3.152,3.953,'#e8dcbd',lobby);
     q(s*(d+.005),-1.985,step+.073,.047,.133,3.967,slate);
     q(s*d*.984,back,step+1.293,.063,2.625,.121,slate);
     q(s*d*.52,back,step+1.25,.042,2.478,.086,steel)
   }
   q(0,-3.932,1.514,2*d+.03,3.292,.221,'#dfd4af',lobby);
   q(0,-2.23,step-.029,2*d,.058,3.887,'#d7cba9',lobby);
   for(const v of [-.553,-2.579])q(0,v,top-.091,.661,.051,.339,'#ffefc8',glowing);
   for(const [i,v] of [[-1,-2.307],[1,-2.357],[0,-2.389]]){
     const x=i*.896;
     q(x,v,step+.458,.158,.911,1.036,steel);
     q(x,v,step+.916,.177,.069,1.065,'#505953');
     q(x,v+.362,step+.956,.106,.026,.123,'#76dda6',glowing);
     q(x,v+.527,step+.702,.089,.146,.031,blue)
   }
   const beam=step+2.169;
   for(const y of [step+.047,beam,top-.092])q(0,back,y,d*2,.068,.093,slate);
   q(0,back,(top+step)/2,d*2,top-step,.028,'#c8dcdf',panes);
   if(visitor){
     q(0,back,step+1.114,.049,2.183,.088,dark);
     for(const s of sides){
       q(s*.353,back+.05,1.217,.608,.076,.036,'#f5edd5');
       disc(f,s*.356,back+.053,1.691,.201,'#ba4d32');
       disc(f,s*.356,back+.062,1.691,.129,'#e6b66c');
       q(s*.087,back+.098,1.238,.028,.417,.047,'#866139')
     }
     q(0,back+.051,beam+.144,.729,.157,.027,'#be482d');
     q(-1.04,back+.055,1.438,.149,1.361,.027,'#bc4733');
     for(let j=0;j<7;j++)q(-1.044,back+.073,.921+j*.167,.069,.075,.016,'#e89b45')
   }
   q(0,back+.094,top-.213,.341,.087,.043,'#43ad63',lobby);
   const bx=-d-.456;
   q(bx,.083,1.689,.661,.477,.173,blue);
   q(bx,.178,1.771,.491,.171,.019,white);
   disc(f,bx-.109,.192,1.774,.073,blue);
   label(visitor?'留学生宿舍':'欣苑4栋',f.at(bx,.19),f.az,.562,.126,1.571,'#faf5de',null,'sans',visitor?'B03':'B02')
 };
 gate(international,true);
 gate(four,false);
 finishBatch(panes,new T.BoxGeometry(),new T.MeshPhongMaterial({
   color:'#edf6ff',envMap:reflection,combine:T.MixOperation,reflectivity:.36,
   transparent:true,opacity:.245,depthWrite:false,shininess:58
 }),false)
}
