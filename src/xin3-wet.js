import * as T from 'three';
import {plan as P,fixtures,wcWindow,stalls,showers,gaps,partitions} from './xin3-plan.js';
import {panelLines} from './xin3-panels.js';
import {F,dormRenderLayer} from './xin3-kit.js';

const {back:B,top:U,bottom:V,ceiling:H}=P;
const tile='#ede9df',alu='#bdc4c6',steel='#99a4a7',white='#f6f5ee',charcoal='#343937';
const stone='#525652',black='#21272a',timber='#b49b77',dark='#626c6d';
const half=Math.PI/2;
const endAngle=e=>e.s*half;
const mirrorZ=-9.388;
export const sinkMirror=e=>({x:e.X(.144),z:mirrorZ,w:3.19,h:.852,y:1.677,az:endAngle(e)});

// Measure inwards from each gable. All the fittings below share the same
// footprints as the walker and camera, even when mirrored on the other end.
function tools(draw,e){
 const {X,s}=e;
 const b=(x,v,y,w,h,t,c,k=F.plain,az=0,pitch=0,lean=0)=>draw.box(X(x),v,y,w,h,t,c,k,az*s,pitch,lean*s);
 const r=(a,u,h,x,v,y,d,c=steel,k=F.metal)=>draw.rod([X(a),u,h],[X(x),v,y],d,c,k);
 const ring=(x,v,y,d,c,az=0,k=F.metal)=>draw.hoop(X(x),v,y,d,c,az*s,k);
 const label=(id,x,v,y,w,h,az=0)=>draw.panel(id,X(x),v,y,w,h,az*s);
 return {b,r,ring,label,sign:s,low:draw.low}
}
function litCeiling({b},x,v,w,t){
 b(x,v,H+.07,w,.14,t,'#ebe9df',F.lid);
 for(const z of [v-.99,v+.99]){
   b(x,z,H-.018,.408,.035,.414,alu,F.metal);
   b(x,z,H-.042,.377,.023,.38,'#fbffff',F.lamp)
 }
 b(x-.747,v+.964,H-.023,.315,.04,.307,'#cccbbf',F.metal);
 for(let i=0;i<9;i++)b(x-.747,v+.853+.027*i,H-.044,.226,.006,.012,dark)
}
function rooms(q,e){
 const {b,r,label}=q;
 for(const [a,t] of gaps(B,U,[[P.curtain,1.37]])){
   b(P.wash,(t+a)/2,H/2,.154,H,t-a,tile,F.tile)
 }
 b(P.wash,P.curtain,(H+2.166)/2,.154,H-2.166,1.37,tile,F.tile);
 b(P.wash,P.curtain,.017,.32,.034,1.386,charcoal,F.stone);
 b(P.wash,P.curtain,2.128,.14,.084,1.37,steel,F.metal);
 label('淋浴室',P.wash-.081,P.curtain,2.298,.364,.127,-half);
 r(3.464,-7.226,.986,4.91,-7.226,.986,.047);
 r(3.475,-7.216,0,3.475,-7.216,H,.086);
 r(3.161,-7.21,0,3.161,-7.21,H,.083);
 for(const z of [-7.32,-7.813])b(3.213,z,1.416,.024,.112,.089,white,F.ceramic);
 b(P.bath/2,(B+U)/2,-.081,P.bath,.162,U-B,'#dcd5c4',F.wet);
 litCeiling(q,P.wash/2,(U+B)/2,P.wash,U-B);
 litCeiling(q,(P.wash+P.bath)/2,(U+B)/2,P.bath-P.wash,U-B);
 const wc=e.left?P.wing-P.left:P.wc;
 b(wc/2,V/2,-.081,wc,.162,-V,'#ded6c9',F.wet);
 litCeiling(q,wc/2,V/2,wc,-V);
 // Back the thin end walls with tile, leaving the glazing and transoms free.
 const {center,width,sill,head}=wcWindow,z0=center-width/2,z1=center+width/2;
 for(const [a,t] of [[V,z0],[z1,0],[B,U]]){
   b(.087,(a+t)/2,H/2,.019,H,t-a,tile,F.tile)
 }
 for(const [a,t] of [[0,sill],[head,H]])b(.087,center,(a+t)/2,.019,t-a,width,tile,F.tile);
 b(P.wcBack,V/2,H/2,.154,H,-V,tile,F.tile);
 b(P.bath-.09,(U+B)/2,H/2,.023,H,U-B,tile,F.tile);
 b(P.wc*.5,-.078,H/2,P.wc,H,.069,tile,F.tile);
 for(const v of [U,V]){
   const s=v===U?-1:1;
   for(const [a,t] of gaps(.094,v===U?P.bath-.091:P.wc-.08,[[P.entry,P.throat]])){
     b((a+t)/2,v+s*.082,H/2,t-a,H,.015,tile,F.tile)
   }
   b(P.entry,v+s*.083,(H+2.185)/2,1.382,H-2.185,.014,tile,F.tile)
 }
 for(const [a,t] of [[0,.908],[2.54,4.061],[5.598,P.bath]])b((a+t)/2,B+.084,H/2,t-a,H,.015,tile,F.tile);
 for(const [x,w,h] of [[1.724,1.633,2.391],[4.83,1.539,2.448]]){
   b(x,B+.084,.485,w,.97,.015,tile,F.tile);
   b(x,B+.084,(h+H)/2,w,H-h,.015,tile,F.tile)
 }
 b(P.entry,V+.032,2.134,1.36,.078,.095,steel,F.metal)
}

function drain({b},x,z,w,t,y=.006){
 b(x,z,y,w,.012,t,black);
 const bars=Math.round(t/.041);
 for(let j=0;j<bars;j++)b(x,z+t*((j+.5)/bars-.5),y+.008,w,.005,.009,dark,F.metal)
}
function stoneSink(q,item,short){
 const {b,r,ring}=q;
 const {v:z,t,w}=item,x=short?2.855:.445,s=short?-1:1;
 // Open trough with real void below, vertical supports and a continuous foot strip.
 b(x,z,.647,w,.079,t,stone,F.stone);
 b(x+s*.308,z,.748,.069,.255,t-.087,'#6c6d68',F.stone);
 b(x-s*.295,z,.823,.082,.426,t,stone,F.stone);
 b(x+s*.414,z,.036,.338,.072,t+.024,'#393c3a',F.stone);
 for(const u of [-1,1])b(x,z+u*(t/2-.022),.737,w,.26,.043,stone,F.stone);
 for(const pos of (short?[0,.67,1]:[0,.34,.7,1])){
   b(x-.034*s,z+(pos-.5)*(t-.122),.323,.52,.649,.119,tile,F.tile)
 }
 const line=x-s*.208,a=z-t/2+.116,end=z+t/2-(short?.68:.079);
 r(line,a,1.031,line,end,1.031,.055);
 for(let j=0;j<(short?3:5);j++){
   const u=a+.148+j*(short?.58:.869);
   r(line,u,1.031,x+s*.07,u,1.031,.032);
   r(x+s*.07,u,1.031,x+s*.07,u,.979,.032);
   r(line+s*.04,u,.995,line+s*.04,u,1.106,.042);
   r(line-s*.012,u,1.114,line+s*.083,u,1.114,.021);
   r(line+s*.033,u-.061,1.114,line+s*.033,u+.061,1.114,.019);
   r(line,u-.04,1.031,line,u+.041,1.031,.071,dark);
   ring(line,u,1.031,.065,alu)
 }
 r(x+s*.015,a,.606,x+s*.015,a,.095,.073,white,F.plain);
 r(x+s*.015,a,.09,x-s*.285,a,.09,.076,white,F.plain);
 r(x+s*.015,a,.688,x+s*.015,a,.699,.084,dark);
 if(short)return;
 const v=mirrorZ;
 b(.116,v,1.677,.031,.899,3.232,alu,F.metal);
 b(.133,v,1.677,.012,.853,3.19,'#8da3a5',F.privacy);
 for(const z1 of [-11.61,-7.221]){
   r(.239,z1,.088,.239,z1,H,.13,'#dcd9cb',F.plain);
   for(const y of [1.117,2.267,2.371])r(.239,z1,y,.239,z1,y+.058,.157,white,F.plain)
 }
 b(.464,-11.663,1.441,.53,.527,.281,'#d9dacf',F.metal);
 b(.464,-11.507,1.407,.421,.213,.049,white);
 b(.464,-11.48,1.416,.105,.069,.013,black);
 q.label('rules',.476,-11.795,2.032,.409,.517);
 for(const [j,c] of ['#747069','#497283','#d4dde3','#b7694d'].entries()){
   const x=1.659+j*.091;
   r(x,-11.758,1.02,x,-11.758,1.168+.156*(j%2),.068,c,F.plain);
   r(x,-11.758,1.169+.156*(j%2),x,-11.758,1.207+.156*(j%2),.041,white,F.plain)
 }
}
function heater({b,r,label}){
 b(2.993,-9.208,1.099,.371,.472,.638,'#666d6e',F.stone);
 b(3.002,-9.208,1.725,.384,.829,.627,'#919995',F.metal);
 b(2.796,-9.208,1.92,.055,.321,.586,'#4b5253',F.metal);
 b(2.815,-9.208,1.413,.147,.074,.619,alu,F.metal);
 b(2.794,-9.208,1.468,.096,.025,.497,dark,F.metal);
 label('tap',2.761,-9.163,1.874,.181,.061,-half);
 label('control',2.757,-9.208,2.007,.338,.082,-half);
 for(const k of [-1,1]){
   const z=-9.208+.148*k;
   r(2.857,z,1.765,2.731,z,1.765,.041);r(2.738,z,1.765,2.738,z,1.681,.029);
   b(2.752,z,1.733,.051,.082,.04,k>0?'#b84137':'#334558')
 }
 r(3.079,-9.213,2.139,3.079,-9.213,H,.035,white);
 b(3.106,-9.213,2.413,.224,.31,.415,'#cbcbbf',F.metal);
 b(2.989,-9.213,2.433,.027,.196,.353,'#63747b',F.metal)
}

function washer({b,r,ring,label},x,z){
 b(x,z,.457,.642,.881,.645,'#f5f4ed',F.metal);
 b(x,z,.911,.654,.049,.661,white,F.ceramic);
 b(x,z+.336,.792,.627,.159,.046,white,F.metal);
 b(x+.181,z+.362,.797,.233,.097,.019,'#1d292e');
 label('control',x+.181,z+.373,.795,.205,.055);
 r(x+.002,z+.353,.791,x+.002,z+.425,.791,.076,alu);
 ring(x,z+.365,.447,.446,'#bec8c8');
 ring(x,z+.387,.447,.376,'#252e33');
 r(x,z+.31,.447,x,z+.401,.447,.362,'#24313b',F.metal);
 r(x,z+.39,.447,x,z+.405,.447,.291,'#374451',F.privacy);
 ring(x,z+.411,.447,.311,'#151e22');
 b(x-.164,z+.36,.787,.196,.112,.019,'#e3e6e3',F.metal);
 b(x-.164,z+.375,.796,.156,.024,.012,'#7e9090');
 b(x-.146,z+.376,.747,.122,.03,.014,'#487caf');
 for(const s of [-1,1])b(x+.216*s,z,.035,.074,.055,.58,dark);
 b(x,z+.329,.119,.615,.012,.014,alu,F.metal);
 r(x-.251,z-.266,.82,x-.251,z-.37,1.045,.03,dark)
}
function woodenChair({b},x,z){
 const oak='#94643a';
 b(x,z,.424,.397,.058,.403,oak,F.wood);
 for(const k of [-1,1]){
   for(const s of [-1,1])b(x+s*.17,z+k*.164,k>0?.414:.199,.045,k>0?.839:.409,.046,oak,F.wood);
   b(x+k*.169,z,.177,.025,.044,.346,oak,F.wood);
   b(x+k*.061,z+.161,.601,.039,.318,.021,oak,F.wood)
 }
 b(x,z+.166,.804,.369,.073,.051,oak,F.wood);
 for(const y of [.464,.749])b(x,z+.166,y,.364,.036,.03,oak,F.wood)
}
function fan({b,r,ring},x){
 const z=B+.144,y=2.239;
 b(x,z,y,.393,.383,.078,'#b3b8b6',F.metal);
 r(x,z+.041,y,x,z+.055,y,.334,'#3c4951',F.plain);
 ring(x,z+.052,y,.338,steel);
 for(let i=0;i<3;i++)b(x,z+.065,y,.081,.284,.021,'#d0d3ca',F.metal,0,0,i*Math.PI/3-.05);
 r(x,z+.046,y,x,z+.087,y,.083,'#e2e7df');
 ring(x,z+.095,y,.098,alu)
}
function showerArea(q){
 const {b,r,ring,label}=q;
 // Pale aluminium framing, frosted boards and the fixed return at each post.
 for(const x of [4.274,5.384])fan(q,x);
 for(const z of [...showers,showers[2]-1.194]){
   b(5.52,z,1.044,1.435,1.987,.031,'#d7dfe0');
   for(const x of [4.807,6.215])b(x,z,1.076,.056,2.125,.06,alu,F.metal);
   for(const y of [.067,2.07])b(5.52,z,y,1.434,.066,.065,alu,F.metal);
   b(4.808,z,1.041,.04,1.98,.154,'#d5dddc');
   for(const k of [-1,1])b(4.808,z+.081*k,1.04,.059,2.045,.022,alu,F.metal)
 }
 b(4.81,-8.985,2.092,.084,.085,3.779,white,F.metal);
 r(4.816,-7.183,2.024,4.816,-10.914,2.024,.023);
 r(6.174,-7.14,.971,6.174,-10.963,.971,.047);
 r(6.136,-7.14,2.156,6.136,-11.8,2.156,.058);
 r(6.207,-7.14,2.311,6.207,-11.8,2.311,.076);
 r(3.349,-10.918,2.155,6.108,-10.918,2.155,.042);
 for(const [i,z] of showers.entries()){
   const u=z-.562;
   drain(q,5.963,u,.111,.976);
   r(6.178,u,.963,6.178,u,2.137,.031);
   r(6.183,u,1.976,5.874,u,1.976,.032);
   r(5.886,u,1.981,5.813,u,1.932,.039);
   r(5.816,u,1.956,5.799,u,1.902,.105,dark);
   r(5.8,u,1.904,5.79,u,1.891,.113,alu);
   r(6.244,u,.975,6.066,u,.975,.04);
   b(6.22,u+.223,1.356,.098,.166,.148,'#244570');
   b(6.164,u+.223,1.363,.021,.1,.095,'#eff6ec');
   label('control',6.148,u+.223,1.38,.081,.021,-half);
   r(6.217,u+.229,1.4,6.217,u+.229,2.305,.018,white);
   r(6.198,u,.972,6.198,u+.121,.972,.064,dark);
   r(6.08,u,.969,6.08,u,.924,.022);
 }
 r(3.442,-8.93,.391,3.442,-8.93,2.41,.041);
 r(3.441,-8.93,.403,3.613,-8.93,.403,.037);
 r(3.619,-8.93,.401,3.619,-8.93,.347,.029);
 b(3.727,-11.505,.029,.476,.057,.43,'#eeeede',F.ceramic);
 for(const s of [-1,1]){
   b(3.727+s*.224,-11.505,.067,.023,.06,.426,white,F.ceramic);
   b(3.727,-11.505+s*.204,.067,.469,.06,.022,white,F.ceramic)
 }
}
function mopCorner(q){
 const {b,r,ring}=q,z=-4.429;
 b(.563,-3.946,.826,.912,1.654,.118,tile,F.tile);
 r(.177,z-.123,0,.177,z-.123,H,.126,'#d7d1c3',F.plain);
 for(const y of [.622,1.54,2.15])r(.177,z-.123,y,.177,z-.123,y+.051,.149,white,F.plain);
 b(.521,z,.164,.493,.201,.459,white,F.ceramic);
 b(.521,z,.265,.522,.04,.489,'#a4aaa7');
 for(const k of [-1,1]){
   b(.521+.245*k,z,.306,.048,.179,.501,white,F.ceramic);
   b(.521,z+.233*k,.306,.508,.179,.043,white,F.ceramic)
 }
 r(.338,z-.092,.325,.295,z-.273,1.711,.027,'#dba928',F.plain);
 b(.534,z-.372,.103,.294,.189,.135,'#275775');
 r(.491,z-.407,.186,.584,z-.353,1.269,.02);
 r(.182,z+.074,.92,.408,z+.074,.92,.035);
 r(.401,z+.074,.921,.401,z+.074,.85,.029);
 ring(.258,z+.176,.922,.371,'#2b363c',half,F.plain);
 for(let j=0;j<6;j++)b(.195+j*.025,z+.114+(j%2)*.006,1.169,.039,.438,.132,j%2?'#779495':'#496674',F.fabric,0,0,.048);
 drain(q,.898,-4.064,.133,.147)
}
function cubicle(q,z){
 const {b,r,label}=q;
 const u=z+.468;
 for(const y of [.487,1.841]){
    b(2.559,z+.036,y,.015,.092,.094,'#616465',F.metal);
    r(2.542,z+.035,y-.045,2.542,z+.035,y+.048,.012,alu)
 }
 r(3.713,u,.18,3.713,u,1.081,.037);
 r(3.7,u,.177,3.482,u,.177,.043);
 r(3.708,u,1.065,3.639,u,1.065,.061);
 const cx=3.211;
 b(cx,u,.143,.691,.028,.419,white,F.ceramic);
 for(const k of [-1,1]){
   b(cx,u+k*.169,.164,.648,.018,.079,'#eeeede',F.ceramic);
   b(cx+.224*k,u,.16,.116,.024,.292,'#eff1e7',F.ceramic);
   for(let j=0;j<12;j++)b(cx-.215+j*.039,u+.173*k,.175,.008,.005,.051,'#c6cbc6')
 }
 b(cx,u,.159,.318,.012,.19,'#879595');
 for(const k of [-1,1])r(cx+.158*k,u,.153,cx+.158*k,u,.165,.189,'#879595',F.plain);
 r(cx+.135,u,.156,cx+.135,u,.167,.097,'#404a4b',F.plain)
}
function toilets(q,items){
 const {b,r,label}=q;
 mopCorner(q);
 const z=-2.077,t=3.57;
 b(.469,z,.07,.716,.14,t,'#d4cdbb',F.wet);
 b(.708,z,.185,.242,.229,t-.012,tile,F.tile);
 b(.709,z,.304,.081,.01,t-.018,black,F.stone);
 b(.36,z,.149,.461,.014,t-.047,'#c9c4b4',F.tile);
 drain(q,.391,-2.152,.148,.124,.161);
 r(.178,-3.816,.894,.178,-.247,.894,.036,alu);
 r(.206,-3.814,1.077,.206,-2.09,1.077,.046,white,F.plain);
 r(.204,-2.089,.892,.204,-2.089,1.081,.047);
 for(let i=0;i<7;i++)r(.118,-3.679+i*.543,.896,.197,-3.679+i*.543,.896,.049,dark);
 b(.176,-2.945,1.029,.089,.169,.045,dark);
 r(.213,-2.942,1.074,.327,-2.773,.846,.018,'#807852');
 label('dry',.112,-1.15,2.043,.303,.1,half);
 const start=P.stall-.023;
 b((start+P.wc)/2,-2.46,.066,P.wc-start,.132,4.735,'#dad1bd',F.wet);
 b(start,-2.46,.115,.067,.033,4.747,'#988a74',F.stone);
 b(2.59,-2.46,2.244,.096,.09,4.751,alu,F.metal);
 r(3.719,-4.821,1.079,3.719,-.206,1.079,.037);
 for(const item of items.filter(a=>a.name==='toiletWall')){
   b(3.225,item.v,1.181,item.w,2.094,.037,'#b9a182',F.wood);
   b(3.225,item.v,.163,item.w+.009,.061,.054,steel,F.metal);
   b(2.586,item.v,1.186,.062,2.103,.059,'#9c896e',F.wood)
 }
 for(const z of stalls)cubicle(q,z)
}
export function wetArea(draw,f,e){
 const q=tools(draw,e),items=fixtures[f-1][e.left?0:1];
 let chair;
 rooms(q,e);
 for(const item of items){
   const x=e.D(item.x);
   if(['long','short','washer','mop','partition','trough','tray','showerWall'].includes(item.name)){
     draw.shade(item.x,item.v,item.w+.39,item.t+.51)
   }
   switch(item.name){
     case 'washer':washer(q,x,item.v);break;
     case 'long':case 'short':stoneSink(q,item,item.name==='short');break;
     case 'chair':{
       const move=draw.movable(()=>{
         draw.shade(item.x,item.v,item.w+.39,item.t+.51);
         woodenChair(q,x,item.v)
       });
       chair={item,move};break
     }
   }
 }
 draw.shade(e.X(P.stall),-2.461,.447,5.26);
 heater(q);showerArea(q);toilets(q,items);
 return chair
}

// The curtain hangs in cream-coloured pleats on a steel rail. Its
// footprint compresses towards the jamb as the hooks gather together.
function fabric(d,item){
 const steps=d.low?16:24;
 const w=item.length/steps;
 for(let i=0;i<steps;i++){
   const sign=i%2?1:-1,rise=.139+.021*Math.sin(.71*i+item.index);
   d.box(0,(i+.5)*w,(rise+1.98)*.5,.007,1.98-rise,
     Math.hypot(w,.060)+.002,sign>0?'#fff2c2':'#eddaa4',F.fabric,
     sign*Math.atan2(.06,w),0,.002*Math.sin(i));
   d.box(0,(i+.5)*w,1.93,.009,.042,Math.hypot(w,.06)+.002,'#e0bf78',F.fabric,
     sign*Math.atan2(.06,w));
   if(i%2===0)d.hoop(0,(i+.44)*w,2.001,.064,steel,0,F.metal)
 }
}
function wood(d,len,handle){
 d.box(0,len/2,1.221,.043,1.994,len-.003,timber,F.wood);
 for(const y of [.254,2.19])d.box(0,len/2,y,.045,.047,len-.002,'#998164',F.wood);
 for(const k of [-1,1])d.box(0,len/2+k*(len/2-.018),1.213,.046,1.924,.027,'#a28a69',F.wood);
 if(handle){
   const z=len-.08;
   d.rod([-.052,z,1.103],[.052,z,1.103],.051,dark,F.metal);
   for(const k of [-1,1]){
     d.box(k*.026,z,1.1,.009,.109,.062,'#606967',F.metal);
     d.rod([k*.052,z,1.103],[k*.052,z-.094,1.103],.024,alu,F.metal)
   }
 }else for(const y of [.493,1.817])d.box(0,len-.008,y,.05,.086,.021,steel,F.metal)
}
export function movingPartitions(kit,room,n,e){
 const d=kit.batch(room,'浴帘与木门');
 const actions=partitions[n-1][e.left?0:1].map(item=>{
   const cloth=item.kind==='curtain';
   const parts=cloth?[d.movable(()=>fabric(d,item))]:
     [false,true].map(handle=>d.movable(()=>wood(d,item.length/2,handle)));
   let last=-1;
   return ()=>{
     if(item.progress===last)return;
     last=item.progress;
     const lines=panelLines(item);
     for(let j=0;j<parts.length;j++){
       const [a,b,c,z]=lines[j];
       parts[j](e.X(a),b,Math.atan2((c-a)*e.s,z-b),cloth?(z-b)/item.length:1)
     }
   }
 });
 d.finish();
 return ()=>{for(const update of actions)update()}
}

// PVC strips at the two real openings. The strips tuck towards the jambs
// as either the viewer or walker approaches. A third-person camera can
// trail through the doorway without a curtain crossing the screen.
const soft=new T.MeshBasicMaterial({transparent:true,depthWrite:false,opacity:.31,side:T.DoubleSide});
const shape=new T.PlaneGeometry(1,1);
export function screens(parent,e){
 const o=new T.Object3D(),count=10;
 const curtains=[[e.wash,V+.036,1.296,0],[e.X(P.wash),P.curtain,1.318,half]].map(([x,v,w,r])=>{
   const m=new T.InstancedMesh(shape,soft,count);
   m.name='软条帘';m.layers.enable(dormRenderLayer);
   m.position.set(x,0,v);m.rotation.y=r;m.frustumCulled=false;
   parent.add(m);
   for(let j=0;j<count;j++)m.setColorAt(j,new T.Color(j%2?'#c5c7dc':'#dddcec'));
   let last=-1;
   return (player,eye)=>{
     const d=p=>p?Math.hypot(x-p[0],v-p[1]):Infinity;
     const t=Math.min(1,Math.max(0,(1.666-Math.min(d(player),d(eye)))/1.096));
     const part=t*t*(3-2*t);
     if(Math.abs(last-part)<.004)return;
     last=part;
     for(let j=0;j<count;j++){
       const dx=(j+.5)/count-.5,k=Math.sign(dx);
       o.position.set(w*(dx*(1-part*.874)+k*.436*part),1.104,.012*(j%2));
       o.scale.set(w/count*(1.018-part*.673),2.009+(j%3)*.008,.01);
       o.rotation.set(.008*(j%3),k*(.048+part*.93),-.012*k*part);
       o.updateMatrix();m.setMatrixAt(j,o.matrix)
     }
     m.instanceMatrix.needsUpdate=true
   }
 });
 return (...args)=>curtains.forEach(c=>c(...args))
}
