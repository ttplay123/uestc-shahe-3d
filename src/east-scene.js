import {printShop as p,printPlanters,east,driveLeft,driveRight,readers,streetPosts} from './east-plan.js';
import {frame,offset} from './north-grid.js';

const blue='#153d75',milk='#f3eedc',steel='#979f9e',yellow='#e6b94e',navy='#152b3b';

function copyShop(k){
 const {draw,rod,stone,posts,bars,matte,glowing,label,reveal,hitBox}=k,q=draw(p);
 const {at,az,width:w,depth:d,door,lip,toe,half,rise:h,steps}=p;
 const wall=d/2;
 hitBox('L10',p.center,az,w,4.29,d,2.15);
 q(0,0,2.137,w,4.264,d,'#dcb772');
 q(door,(wall+lip)/2,h*.5,half*2,h,lip-wall,'#a6a298',stone);
 k.incline(offset(p,door,0,-Math.PI/2),lip,toe,0,h-.041,-.016,.082,half*2,'#beb9ac',stone);
 for(const {u,v,w,d} of printPlanters){
   q(u,v,.168,w,.332,d,'#989584',stone);
   k.tuft(p,u,v,.41,.315,.283,.35,'#658348')
 }
 q(0,0,4.21,w+.25,.147,d+.358,'#76847c');
 q(0,wall+.866,3.785,w+.247,.119,1.84,'#3d6971');
 q(0,wall+1.793,3.784,w+.274,.242,.109,'#308297');
 for(const x of [-3.23,-1.514,.339,2.202,3.369]){
   rod(p,[x,wall+.12,3.214],[x,wall+1.762,3.699],.05,navy);
   q(x,wall+.918,3.698,.047,.055,1.796,navy)
 }
 q(-1.089,wall+1.511,3.965,4.417,.071,.119,'#383e40');
 for(const x of [-3.035,-1.26,.94])q(x,wall+1.475,4.141,.045,.469,.057,navy);
 const cx=-3.018,cy=4.226;
 rod(p,[cx,wall+1.493,cy],[cx,wall+1.587,cy],.552,'#f4e5bf',k.caps);
 rod(p,[cx,wall+1.588,cy],[cx,wall+1.617,cy],.471,'#40627d',k.caps);
 for(let i=0;i<6;i++){
   const a=i*Math.PI/3;
   const point=(r,b)=>k.pt(at(cx+r*Math.cos(a+b),wall+1.631),cy+r*Math.sin(a+b));
   k.tri(point(.055,0),point(.197,.17),point(.178,.99),i%2?milk:'#bd4d39')
 }
 label('星海',at(-1.931,wall+1.648),az,1.38,.74,4.254,'#ffe6b2',null,'sans','L10');
 label('图片社',at(-.017,wall+1.648),az,2.126,.728,4.268,'#b73036',null,'sans','L10');
 q(-2.143,wall+.122,3.021,2.543,.91,.242,'#934724');
 label('文印中心',at(-2.143,wall+.263),az,2.479,.651,3.018,milk,'#bc7625','kai','L10');
 for(const x of [-2.61,-1.31])for(let i=0;i<4;i++)q(x,wall+.489,3.533-i*.175,.161,.139,.161,i%2?'#ad2821':'#8e2f21',k.caps);
 q(door,wall+.083,1.339,2.253,2.433,.142,navy);
 reveal(p,door,wall+.185,2.164,h+.013,2.374,k.lobby,'#34484f',3,'#d4d5ca');
 for(const s of [-1,1]){
   q(door+s*.123,wall+.317,1.237,.047,.567,.061,steel,posts);
   q(door+s*.527,wall+.289,.284,1.033,.189,.048,'#646e73',matte)
 }
 q(door,wall+.119,2.963,2.262,.817,.246,'#93392b');
 label('星海图片社',at(door,wall+.279),az,2.216,.365,2.963,'#f9dfb7',null,'sans','L10');
 q(1.974,wall+.097,2.369,.914,1.816,.155,navy);
 for(let j=0;j<11;j++)q(1.955,wall+.185,1.699+j*.132,j%4?.671:.498,.043,.028,'#cacac2',k.fine);
 q(2.988,wall+.052,1.812,.954,3.551,.094,navy);
 for(let i=0;i<37;i++)q(2.988,wall+.121,.107+i*.092,.946,.029,.039,'#435351',k.fine)
}

function shelter(k,sign){
 const {draw,rod,quad,pt,posts,glowing,bars,reveal,hitBox,stone}=k,q=draw(east);
 const {at,az,booth}=east,mid=sign*6.432;
 // A shallow peaked fabric shelter and the glazed booth at the outside end.
 for(const side of [-1,1]){
   const x=mid+side*2.449;
   for(const z of [-1.27,2.33]){
     const u=mid+side*2.317;
     q(u,z,1.412,.079,2.783,.082,steel,posts);
     rod(east,[u,z,2.71],[mid,z,3.386],.063,steel);
     rod(east,[u,z,2.45],[u-side*.497,z,2.866],.038,steel);
   }
   const point=(x,z,y)=>pt(at(x,z),y);
   quad(point(mid,-1.92,3.392),point(x,-1.92,2.944),point(x,2.992,2.944),point(mid,2.992,3.392),blue);
   for(const z of [-1.92,2.992]){
     k.tri(point(x,z,2.944),point(mid,z,2.944),point(mid,z,3.392),blue)
   }
   q(x,.536,2.803,.055,.319,4.918,'#194375')
 }
 for(const d of [-1,1]){
   const z=.536+d*2.455;
   q(mid,z,2.802,4.924,.329,.059,blue);
   k.label('电子科技大学  ·  东门',at(mid,z+.052*d),az+(d>0?0:Math.PI),3.34,.29,2.822,milk,null,'sans','G02')
 }
 q(mid,.58,2.857,.14,.092,3.27,'#fff6cf',glowing);
 const b=sign*booth;
 q(b,.29,1.31,2.04,2.567,3.26,'#dcd7c7');
 q(b,.29,.173,2.066,.291,3.28,'#8a867c',stone);
 q(b,.29,2.605,2.181,.129,3.41,'#496573');
 reveal(east,b,1.945,1.818,1.02,1.327,k.lobby,'#43616b',3);
 const side=frame(at(b-sign*1.052,.29),az-sign*Math.PI/2);
 reveal(side,0,.031,2.92,1.017,1.332,k.lobby,'#40515a',4);
 q(b,2.08,1.007,1.987,.073,.323,'#c9c4ae');
 q(b,2.097,2.389,1.24,.061,.152,'#ffefc0',glowing);
 hitBox('G02',at(b,.29),az,2.04,2.63,3.26,1.316);
 for(const x of readers){
   const u=sign*x;
   q(u,.552,.574,.271,1.087,1.57,steel,posts);
   q(u,.552,1.142,.283,.062,1.572,'#33444b');
   q(u,1.358,.91,.193,.244,.035,navy);
   q(u,1.383,.925,.104,.041,.019,sign>0?'#63e0a4':'#e38e77',glowing);
   q(u,1.102,1.194,.172,.079,.263,'#1e2a31');
   q(u,.05,1.313,.064,.331,.071,steel,posts);
   q(u,.092,1.527,.213,.268,.103,'#243343');
   q(u,.15,1.512,.157,.137,.017,'#597882');
   q(u,.151,1.615,.116,.023,.018,'#8ce8bb',glowing)
 }
}

function traffic(k){
 const {draw,segment,rod,posts,bars,glowing}=k,{at}=east,q=draw(east);
 const paint=(a,b,w,tint)=>segment(a,b,.055,w,.018,tint,bars);
 for(const line of [driveLeft,driveRight]){
   for(let i=1;i<line.length;i++)paint(line[i-1],line[i],.112,milk)
 }
 for(const p of streetPosts){
   const f=frame(p),shaft=(a,b,w,c)=>rod(f,[0,0,a],[0,0,b],w,c,k.caps);
   shaft(.043,.069,.341,'#474b49');shaft(.069,.685,.242,'#939697');
   shaft(.563,.672,.259,'#353e43');shaft(.591,.633,.266,'#f6e28a');shaft(.673,.701,.271,'#d4d7cf')
 }
 for(const s of [-1,1]){
   shelter(k,s);
   const u=s*3.571;
   q(u,.947,.678,.389,1.27,.503,'#35464e',posts);
   q(u,1.214,.797,.347,.858,.062,'#a94636');
   q(u,1.275,1.092,.22,.067,.057,'#fbb155',glowing);
   q(u,.935,1.497,.085,.489,.085,'#475358');
   q(u,1.096,1.781,.676,.497,.112,navy);
   q(u,1.156,1.776,.614,.441,.016,'#431e19');
   for(let i=0;i<3;i++)q(u,1.169,1.644+i*.131,.507-i*.054,.038,.019,s<0?'#ffe196':'#f4493c',glowing);
   // Vehicle arms are down. Both covered footways remain open.
   q(s*1.78,.922,.993,3.52,.132,.104,milk);
   for(let i=0;i<6;i++)q(s*(.238+i*.574),.922,.993,.264,.14,.121,'#b73527');
   paint(at(s*.146,-6.81),at(s*.146,14.36),.069,'#dcae48');
   paint(at(s*east.kerb,-6.81),(s<0?driveLeft:driveRight).at(-1),.112,milk);
   q(s*1.891,6.318,.069,3.368,.066,.356,'#343739');
   for(let i=0;i<6;i++)q(s*(.465+.558*i),6.318,.104,.283,.032,.329,yellow,bars);
   const x=s*1.96,z=9.81;
   paint(at(x,z+s*1.51),at(x,z-s*.75),.128,milk);
   for(const j of [-1,1])paint(at(x+j*.474,z),at(x,z-s*.797),.139,milk)
 }
}

// Only the silhouette behind the arms is visible from the public walk.
function beyondGate(k){
 const f=offset(east,8.3,-22.63,.32),draw=k.draw(f);
 const w=5.65;
 draw(0,0,3.68,w*2,7.36,6.72,'#984e3d',k.stone);
 for(const s of [-1,1]){
   const point=(x,z,y)=>k.pt(f.at(x,z),y);
   k.tri(point(-w,s*3.36,7.36),point(w,s*3.36,7.36),point(0,s*3.36,10.31),'#9e5b49');
   k.incline(f,s<0?-6:0,s<0?0:6,0,s<0?7.24:10.36,s<0?10.36:7.24,.182,7.55,'#474041');
   for(const z of [-2.94,2.94])draw(s*5.49,z,3.69,.395,7.38,.48,'#763f37');
   for(let j=-1;j<=1;j++){
     const side=offset(f,s*5.65,0,s*Math.PI/2);
     k.reveal(side,j*2.01,.027,1.15,4.39,1.95,k.litPanes,'#354348',2)
   }
 }
 for(let i=-1;i<=1;i++){
   k.reveal(f,3.467*i,3.388,1.426,4.15,2.252,k.litPanes,'#514c41',2);
   draw(3.467*i,3.52,4.13,1.58,.147,.312,'#b3a391')
 }
 draw(0,3.42,3.47,w*2+.12,.242,.369,'#885040');
 draw(0,3.46,1.52,w*2,3.036,.194,'#743b2e');
 draw(0,3.55,3.049,w*2+.13,.182,.474,'#544e43')
}
export function eastStreet(kit){
 copyShop(kit);
 traffic(kit);
 beyondGate(kit)
}
