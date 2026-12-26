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
 kit.fittings.condenser.push({center:f.at(x,.333),az:f.az,base:y,width:1.034,scaleY:1.156,depth:1.298})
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
   // The inside corner has its own pier perpendicular to the
   // glazing. A second perpendicular post would cut across it.
   if(side>0&&i===0)continue;
   const x=.155+i*(w-.31)/4;
   q(x,.551,2.145,.493,4.253,1.079,light,ceramic);
   q(x,.5,.178,.531,.296,1.241,'#99978c')
 }
}

// Fascia and handrails frame three pairs of opening glass leaves.
// Each pair has a blue waist strip and paired stainless pulls.
function door(kit){
 const {draw,sign,stone,ceramic,glowing}=kit,q=draw(front);
 q(0,-.208,3.957,13.861,1.443,.546,'#c6c6bb',ceramic);
 for(const side of [-1,1]){
   q(side*3.417,.331,1.828,.395,3.61,.48,'#7e7f73',stone);
   q(side*3.774,.283,1.829,.349,3.623,.294,'#dcd6bf',stone);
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

// Two open galleries seen above the short sides in the returning ride.
// The recessed shutter stays at the far end of the covered passage.
function bridges(kit,f,w,d){
 const q=kit.draw(f),edge=d-.014,L=d-.26;
 const cream='#d5d2c8',shade='#a29e93';
 for(const [i,y] of [4.39,8.296].entries()){
   const floor=y+.229;
   if(i)q(0,(d+.26)/2,y,w-.084,.468,L,light,kit.ceramic);
   q(0,d+.083,y+.167,w+.17,.852,.197,cream,kit.ceramic);
   q(0,d+.185,y-.237,w+.143,.073,.087,shade);
   q(0,d+.156,y+.607,w+.199,.074,.36,light);
   const n=Math.ceil(w/1.18);
   for(let j=0;j<=n;j++){
     const x=(w-.218)*(j/n-.5);
     q(x,edge,y+.956,.049,.657,.055,'#858a85')
   }
   for(let j=0;j<4;j++)q(0,edge,y+.751+.124*j,w,.027,.041,'#8f938d');
   q(0,edge,y+1.281,w+.017,.076,.086,'#c1c4bd');
   for(const s of [-1,1]){
     const u=s*(w/2-.237);
     for(const v of [2.72,d-.4]){
       q(u,v,floor+1.71,.431,3.443,.561,cream,kit.ceramic)
     }
     for(const v of [1.281,4.592,6.817]){
       q(u,v,floor+1.813,.109,1.955,1.738,shade);
       q(u-s*.059,v,floor+1.811,.042,1.843,1.607,'#6c7d82',kit.panes);
       q(u-s*.1,v,floor+1.811,.039,1.846,.047,silver);
       q(u-s*.103,v,floor+2.281,.031,.046,1.629,silver);
       q(u-s*.097,v,floor+.846,.284,.092,1.808,sill)
     }
   }
   for(const v of [1.651,4.461,d-1.421])for(const sign of [-1,1]){
     q(sign*w*.21,v,i?12.021:8.05,.513,.034,.496,'#f0efe0',kit.glowing)
   }
 }
 q(0,(d+.26)/2,12.213,w-.093,.356,L,'#d6d4cb',kit.ceramic);
 q(0,d+.04,12.379,w+.19,.258,.46,light);
 for(const s of [-1,1]){
   q(s*(w/2-.163),d-.025,1.941,.091,3.813,.14,'#6d706f');
   q(s*(w/2-.168),d+.064,1.936,.041,3.779,.073,'#afb2ae')
 }
 q(0,d-.173,3.904,w-.489,.26,.281,'#676a67');
 for(let i=0;i<4;i++)q(0,d+.008,3.789+.064*i,w-.542,.042,.119,'#a4a499')
}
function returns(kit){
 const {draw,ceramic}=kit;
 for(const f of arcades){
   const q=draw(f),w=f.width,d=f.depth;
   bridges(kit,f,w,d);
   q(0,d/2,4.32,w,.581,d+.1,light,ceramic);
   // The rolled shutter sits above the open passage.
   for(let i=0;i<3;i++){
     const y=3.91,v=1.32+i*2.64;
     q(0,v,y,w*.36,.045,.182,'#ebf4e7',kit.glowing);
     q(0,v,y+.056,w-.097,.071,.213,'#999b96')
   }
   for(const s of [-1,1]){
     for(const v of [2.72,d-.4])q(s*(w/2-.23),v,2.011,.46,4.001,.57,light,ceramic);
     q(s*(w/2-.26),d/2,.309,.074,.58,d,'#797877');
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
 // The ends of the four small corridors have real windows at eye
 // level. Cut the base course out there instead of covering the glass.
 const openings=[[144.045,-18.05],[179.05,16.718],[159.975,-46.909],[207.552,1.2]].map(([x,z])=>main(x,z));
 const inset=(f,p)=>{
   const dx=p[0]-f.center[0],dy=p[1]-f.center[1];
   return [dx*Math.cos(f.az)+dy*Math.sin(f.az),dx*Math.sin(f.az)-dy*Math.cos(f.az)]
 };
 for(const [i,n] of [[0,3],[5,3],[6,3],[7,3],[12,6],[25,6],[30,3],[31,3]]){
   const f=facadeLine(ring[i+1],ring[i]),q=draw(f),w=f.length;
   const count=Math.max(1,Math.round(w/3.62)),step=w/count,h=n===6?24.93:12.46;
   const end=openings.map(p=>inset(f,p)).find(([u,v])=>u>0&&u<w&&Math.abs(v)<.433);
   q(w/2,.018,(h+4.179)/2,w+.024,h-4.179,.31,light,ceramic);
   for(const [u,b] of end?[[0,end[0]-1.466],[end[0]+1.466,w]]:[[0,w]])
     q((u+b)*.5,.018,2.091,b-u,4.182,.31,light,ceramic);
   q(w/2,.098,h+.048,w+.25,.246,.56,'#bfc4bf');
   for(let j=0;j<n;j++)for(let l=0;l<count;l++){
     const x=(l+.5)*step,y=j?bays[j-1]:2.31;
     if(j||!end||Math.abs(x-end[0])>2.783)cassette(kit,f,x,y,step-.94,j?1.874:2.38,j, !j,(j+l)%6===1)
   }
 }
}
export function teachingTwo(kit){
 returns(kit);wing(kit,-1);wing(kit,1);
 cornerRibbon(kit);canopy(kit);door(kit)
}
