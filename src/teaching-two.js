import {south,main,basis,indexById} from './places.js';
import {facadeLine} from './south-kit.js';
import {railings} from './south-layout.js';

const {front,arcades,axis}=south;
const frame='#222d34',light='#e1dfd6',sill='#c2bfb6',silver='#b8c0c3';
const blue=['#607887','#7895ac','#87a2bb','#7e98b0','#7e98af','#8ca7bb'];
const bays=[6.96,10.82,14.68,18.54,22.4,26.26];

// The upper storey turns the corner behind the six-storey classroom
// wing. Use two stacked extrusions to retain the court and both roof caps.
export function secondCrown(poly){
 const [ring,...holes]=poly;
 const high=ring.map(p=>{
   const [x,z]=axis.local(p);
   return z>5.5?main(x,5.5):p
 }).filter((p,i,r)=>!i||Math.hypot(p[0]-r[i-1][0],p[1]-r[i-1][1])>.09);
 return [high,...holes]
}

function cassette(kit,f,u,y,w,h,level,cross=false,curtain=false){
 const {draw,tiny,panes,litPanes}=kit,q=draw(f);
 const tint=level?blue[level-1]:'#23383f';
 q(u,.213,y,w+.17,h+.17,.137,frame);
 const inside=(Math.floor(u*4.53)+level*3+190)%11;
 for(const s of [-1,1]){
   const x=u+s*(w+.055)/4;
   q(x,.295,y,(w-.055)/2,h,.044,curtain&&s===1?'#a4b7c4':tint,inside===1&&s<0?litPanes:panes);
   if(curtain&&s===1){
     for(let j=1;j<8;j++)q(u+j*w/16,.322,y,.016,h,.009,'#7b8f9c',tiny)
   }else if(level&&inside===2){
     for(let j=0;j<3;j++)q(x,.328,y+.21-j*.068,w*.212,.017,.014,'#d1dedf',tiny)
   }
 }
 q(u,.322,y,.054,h,.04,frame);
 if(cross)q(u,.337,y-h*.19,w,.069,.044,frame)
}
function aircon(kit,f,x,y){
 const q=kit.draw(f);
 q(x,.636,y,.995,.824,.58,'#d9d6c7');
 q(x-.109,.945,y,.612,.631,.064,'#999d9a');
 kit.oval(f,x-.109,.991,y,.265,.265,.025,'#505554');
 for(let i=-4;i<=4;i++)q(x-.11,1.024,y+i*.067,.62,.025,.023,sill,kit.tiny);
 q(x+.344,.935,y+.163,.21,.072,.028,'#60868a')
}
function cornerRibbon(kit){
 const {draw,ceramic,panes,litPanes}=kit;
 const levels=[4.91,8.77,12.63,16.49,20.35,24.21];
 const edge=x=>front.at(x,.51-.048*x*x);
 const n=10,half=4.26;
 // Both the glass and the projecting spandrel follow the same chords.
 for(let k=0;k<n;k++){
   const a=-half+k*(2*half/n),b=a+2*half/n;
   const f=facadeLine(edge(a),edge(b)),q=draw(f),w=f.length;
   q(w/2,-.144,16.46,w+.033,23.61,.29,light);
   for(const [j,y] of levels.entries()){
     const ht=j===5?1.32:2.147,mid=bays[j],base=mid-ht/2,top=mid+ht/2;
     q(w/2,.111,(base+y)/2,w+.015,base-y,.27,light,ceramic);
     q(w/2,.239,mid,w+.021,ht+.092,.104,frame);
     q(w/2,.305,mid,w-.078,ht-.08,.048,blue[j],(k===5||k===6)&&j===1?litPanes:panes);
     q(.007,.323,mid,.046,ht,.081,frame);
     const crown=j===5?28.35:y+4.102;
     q(w/2,.262,(top+crown)/2,w+.032,crown-top,.373,light,ceramic);
     q(w/2,.256,top-.046,w+.027,.088,.51,'#9b9f9c');
     q(w/2,.264,crown+.03,w+.043,.119,.551,'#efeee5')
   }
   q(w/2,.193,28.477,w+.064,.226,.843,'#aeb3b2')
 }
 for(const side of [-1,1]){
   const x=side*5.55;
   const f={...front,center:front.at(0,.028),at:basis(front.at(0,.028),front.az)};
   const q=draw(f);
   q(x,-.49,16.63,2.68,23.61,1.28,light,ceramic);
   for(let i=0;i<5;i++){
     cassette(kit,f,x,bays[i]-.089,2.37,2.56,i+1,true);
     q(x,.443,bays[i]-1.51,2.38,.184,1.002,'#d2d2ca')
   }
   for(const h of [24.12,28.41])q(x,.139,h,2.8,.242,.95,'#cbcdca');
   aircon(kit,f,x,21.39);
   kit.rod(front,[x-.49,.28,21.01],[x+.6,.41,21.01],.053,'#a2a79e')
 }
}
function wing(kit,side){
 const {draw,ceramic}=kit;
 const start=side<0?main(143.87,-3.23):main(163.95,4.74);
 const end=side<0?main(155.56,-3.23):main(164.16,16.87);
 const f=facadeLine(start,end),q=draw(f),w=f.length,step=w/4;
 q(w/2,-.163,12.5,w,24.96,.656,light,ceramic);
 q(w/2,.376,24.98,w+.42,.228,.89,'#a6afaf');
 q(w/2,.33,24.76,w+.27,.153,.644,'#faf7ec');
 q(w/2,.16,4.91,w,.173,.151,'#41474b');
 for(let i=0;i<4;i++){
   const x=step*(i+.5),inner=i===(side===1?0:3);
   for(let j=1;j<=5;j++){
     cassette(kit,f,x,bays[j-1],step-.71,inner?2.56:1.924,j,inner,(j*3+i+(side+1))%5===0);
     if(inner){
       q(x,.59,bays[j-1]-1.51,step+.09,.19,1.053,sill);
       if(j>=4)aircon(kit,f,x,bays[j-1]-1.008)
     }
   }
   cassette(kit,f,x,2.404,step-.43,3.676,0,true);
   q(x,.46,3.39,step-.24,.081,.083,frame)
 }
 q(w/2,.619,4.562,w+.12,.71,1.133,light,ceramic);
 for(let i=0;i<=4;i++){
   const x=.155+i*(w-.31)/4;
   q(x,.551,2.145,.493,4.253,1.079,light,ceramic);
   q(x,.5,.178,.531,.296,1.241,'#99978c')
 }
}

// Fascia, transoms and handrails are built individually; the two leaves
// at the centre have a blue waist strip and paired stainless pulls.
function door(kit){
 const {draw,sign,stone,ceramic,glowing,panes}=kit,q=draw(front);
 q(0,-.444,2.35,13.86,4.69,1.137,'#c6c6bb',ceramic);
 q(0,.179,1.608,6.78,3.1,.106,'#182829');
 for(let i=0;i<6;i++){
   const x=(i-2.5)*1.064;
   q(x,.267,1.469,1.034,2.804,.046,i===2||i===3?'#263639':'#32464b',panes);
   q(x,.308,1.136,1.057,.108,.022,'#1e5797');
   q(x,.309,2.799,1.031,.051,.032,'#81898b');
   q(x,.302,.108,1.037,.084,.041,'#82898a');
   q(x-.531,.304,1.45,.018,2.801,.016,'#8f9d9d');
   if(i===0||i===5)continue;
   const u=x+(i%2?.427:-.427);
   q(u,.414,1.19,.038,1.143,.048,silver);
   for(const y of [.74,1.63])q(u,.352,y,.042,.041,.14,silver)
 }
 for(const side of [-1,1]){
   q(side*3.417,.331,1.828,.395,3.61,.48,'#7e7f73',stone);
   q(side*3.774,.283,1.829,.349,3.623,.294,'#dcd6bf',stone);
   q(side*5.027,.179,1.73,2.144,2.91,.228,'#20333b',panes);
   q(side*5.022,.231,.24,2.17,.458,.326,'#7b7767',stone);
   q(side*6.31,.543,1.82,.435,3.61,1.089,light,ceramic)
 }
 q(0,.332,3.15,6.399,.632,.557,'#e3ddcb',stone);
 q(0,.397,3.556,7.272,.187,.43,'#898478',stone);
 q(0,.372,3.731,12.63,.226,.592,'#d9d5c3',stone);
 sign(front,0,.623,3.16,'door',.639,.544,.091,'#b3c0cd','#2a3a4b');
 for(let i=0;i<5;i++){
   const x=1.62+i*.643;
   q(x,.168,4.073,.617,.47,.072,i<2?'#c19c49':'#bebeba');
   kit.put(i===0?'exam':i<2?'plaque0':'plaque1',front,x,.217,4.073,.604,.457);
 }
 q(3.764,.453,2.228,.21,.255,.03,'#b64336');
 q(0,1.23,.051,11.49,.041,2.734,'#b8af9e',stone);
 q(0,2.589,.058,11.484,.043,.129,'#b2a184');
 q(0,2.761,.043,11.414,.015,.184,'#dfd8c9',stone);
 for(const x of [-3.836,3.836]){
   q(x,.556,2.079,.141,.466,.045,'#736d63');
   q(x,.606,2.199,.099,.058,.06,'#263139')
 }
 for(let i=-2;i<=2;i++)q(i*2.11,1.312,4.371,.35,.035,.16,'#fff4d9',glowing);
 for(const {f,x,z,u,v} of railings){
   for(const y of [.252,.522,.785,.994])kit.rod(f,[x,z,y],[u,v,y],.046,silver);
   const count=Math.ceil(Math.hypot(x-u,z-v)/1.42);
   for(let i=0;i<=count;i++){
     const a=x+(u-x)*i/count,b=z+(v-z)*i/count;
     kit.rod(f,[a,b,.049],[a,b,1.01],.052,silver)
   }
 }
 kit.hitBox('A47',front.at(0,.19),front.az,12.41,4.8,.325,2.4)
}

function canopy(kit){
 const {quad,rod,draw,glowing}=kit,q=draw(front),L=6.96,n=14;
 const outside=x=>3.226-2.95*(x/L)**2;
 const h=4.71,top=h+.24;
 for(let i=0;i<n;i++){
   const x=L*(2*i/n-1),u=x+2*L/n,v=outside(x),w=outside(u);
   quad(front,[x,v,h],[u,w,h],[u,w,top],[x,v,top],'#a9a99f');
   quad(front,[x,-.18,top],[x,v,top],[u,w,top],[u,-.18,top],'#697a80');
   quad(front,[x,-.18,h],[u,-.18,h],[u,w,h],[x,v,h],Math.abs(x+.48)<4.31?'#aec6c5':'#575a58');
   const p=front.at(x,v),r=front.at(u,w);
   kit.segment(p,r,h+.023,.11,.127,'#3e4749');
   kit.segment(p,r,top,.112,.064,'#696d68');
   q(x,v/2,h-.01,.087,.14,v+.34,'#373e40');
   if(i%2===1)q(x+(u-x)/2,(v+w)*.387,h-.069,.142,.047,.142,'#ffefcf',glowing)
 }
 for(const s of [-1,1]){
   q(4.12*s,.367,8.697,.71,.166,.591,'#404849');
   for(const t of [2.96,5.61]){
     const p=[s*4.12,.529,8.61],r=[s*t,outside(t)-.116,top];
     rod(front,p,r,.071,'#b1b5ae');rod(front,p,p.map((v,i)=>v+.121*(r[i]-v)),.109,'#596566');
     q(s*t,r[1],top+.072,.234,.14,.225,'#373f41')
   }
 }
}

function returns(kit){
 const {draw,ceramic}=kit;
 for(const f of arcades){
   const q=draw(f),w=f.width,d=f.depth;
   q(0,d/2,4.32,w,.581,d+.1,light,ceramic);
   q(0,d/2,4.019,w-.8,.034,d,'#7a807c');
   // The public path runs the full depth between the returning wings.
   // Stop at the next structural bay, with no duplicate main-door sign.
   q(0,.108,2.001,w-.138,4.003,.153,'#6c706d',ceramic);
   q(0,.211,.381,w-.415,.628,.076,'#77746a');
   q(0,.212,1.913,w-1.476,2.802,.101,'#4b5656');
   q(0,.294,1.824,w-1.912,2.447,.081,'#5e7478',kit.panes);
   q(0,.36,2.664,w-1.922,.086,.08,'#b0b7af');
   q(0,.423,3.331,w-.889,.26,.54,'#979890');
   q(0,.378,1.052,w-1.918,.135,.052,'#afb3a7');
   for(let j=-2;j<=2;j++)q(j*(w-1.914)/5,.351,1.838,.054,2.508,.069,'#8f9d96');
   for(let i=0;i<3;i++){
     const y=3.91,v=1.32+i*2.64;
     q(0,v,y,w*.36,.045,.182,'#ebf4e7',kit.glowing);
     q(0,v,y+.056,w-.097,.071,.213,'#999b96')
   }
   for(const s of [-1,1]){
     for(const v of [2.72,d-.4])q(s*(w/2-.23),v,2.011,.46,4.001,.57,light,ceramic);
     q(s*(w/2-.26),d/2,.309,.074,.58,d,'#797877');
     q(s*(w/2-.78),.318,1.96,.47,3.93,.342,'#afafa2');
     q(s*(w/2-.041),d/2,2.011,.219,4.026,d,'#bdbdb1',ceramic);
     q(s*(w/2-.22),d/2,3.856,.173,.222,d,'#969c92');
     for(const v of [1.28,4.161,6.888]){
       const x=s*(w/2-.207);
       q(x,v,1.961,.132,1.996,1.695,'#676f6e');
       q(x-s*.084,v,1.967,.045,1.813,1.534,'#4e6566',kit.panes);
       q(x-s*.109,v,1.967,.036,1.87,.051,'#adb8ab');
       q(x-s*.108,v,2.404,.035,.055,1.588,'#adb8ab');
       q(x-s*.041,v,.979,.303,.096,1.753,'#cdc9b8')
     }
   }
   q(0,d-.27,4.54,w+.07,.39,.67,'#a5a9a3');
   q(0,.161,8.342,w,7.97,.176,light,ceramic);
   for(const y of [6.544,10.432]){
     cassette(kit,f,0,y,w-1.032,2.303,1,true);
     q(0,.506,y-1.244,w-.62,.129,.722,'#b1b0a7')
   }
   q(0,.176,12.407,w+.073,.166,.63,'#cfcfc6');
   for(const s of [-1,1]){
     q(s*(w/2-.068),d/2,8.412,.283,7.784,d,'#d0d1cb',ceramic);
     q(s*(w/2-.164),d/2,12.409,.422,.14,d,'#b4bbb5')
   }
 }
 // Long returns are aligned to the measured outer ring, not the
 // diagonal entrance. The lower three-storey wings flank the passages.
 const ring=indexById.A47.rings[0][0];
 for(const [i,n] of [[0,3],[5,3],[6,3],[7,3],[12,6],[25,6],[30,3],[31,3]]){
   const f=facadeLine(ring[i+1],ring[i]),q=draw(f),w=f.length;
   const count=Math.max(1,Math.round(w/3.62)),step=w/count,h=n===6?24.93:12.46;
   q(w/2,.018,h/2,w+.024,h,.31,light,ceramic);
   q(w/2,.098,h+.048,w+.25,.246,.56,'#bfc4bf');
   for(let j=0;j<n;j++)for(let l=0;l<count;l++){
     const x=(l+.5)*step,y=j?bays[j-1]:2.31;
     cassette(kit,f,x,y,step-.94,j?1.874:2.38,j, !j,(j+l)%6===1)
   }
 }
}
export function teachingTwo(kit){
 returns(kit);wing(kit,-1);wing(kit,1);
 cornerRibbon(kit);canopy(kit);door(kit)
}
