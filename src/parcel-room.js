import {parcel as f,parcelY as y,pf,racks,piles,crates,shedPosts,shopFronts,stationWalls,partition,deskDepth} from './video-rooms.js';
import {offset} from './north-grid.js';
import {plaques,interiorBatch} from './video-kit.js';
import {prng} from './architecture.js';

const indigo='#244780',blue='#256098',light='#6793b7',grey='#a0acb2',milk='#f3efe3',ink='#233238';
function stock(k,art){
 const rand=prng(7723),q=k.draw(f),{props,trims}=k;
 const palette=['#bd905a','#a98860','#caa77c','#d8b78b','#e1c696','#daae72','#886546','#ded3ba','#f4eee7','#4c5057'];
 function box(x,d,h,w,l,b,loose=false){
   const tint=palette[(rand()*(loose?7:10))|0];
   q(x,-d,y+h+b/2,w,b,l,tint,props);
   if(b<.13)return;
   q(x,-d,y+h+b+.004,.052,.009,l*.99,'#e3cb9d',trims);
   for(const sign of [-1,1]){
     const z=-d+sign*(l/2+.004);
     q(x-w*.164,z,y+h+b*.54,Math.min(.147,w*.46),Math.min(.101,b*.47),.012,milk,trims);
     if(loose||!k.low){
       q(x-w*.162,z+sign*.009,y+h+b*.53,Math.min(.092,w*.32),.022,.009,'#686353',trims)
     }
   }
 }
 for(const [i,{x,X,d,w}] of racks.entries()){
   const n=Math.ceil((X-x)/1.625),dx=(X-x)/n;
   for(let a=0;a<=n;a++)for(const s of [-1,1]){
     const u=x+a*dx,z=-d+(w/2-.026)*s;
     q(u,z,y+1.123,.057,2.248,.062,indigo,props);
     for(let j=0;j<8&&!k.low;j++)q(u,z+s*.034,y+.26*j+.134,.021,.051,.008,grey,trims)
   }
   for(let j=0;j<5;j++){
     const base=.14+j*.482;
     q((x+X)*.5,-d,y+base,X-x,.052,w,'#94a7b6',props);
     for(const side of [-1,1])q((x+X)*.5,-d+side*w/2,y+base-.025,X-x+.031,.085,.048,'#234b98',props);
     for(let a=0;a<n;a++){
       const slots=Math.max(2,Math.round(dx/(rand()*.17+.261)));
       for(let b=0;b<slots;b++){
         if(rand()<(j===4?.41:.085))continue;
         const u=x+dx*(a+(b+.5)/slots),l=w*(.67+rand()*.267);
         const h=rand()*.186+.175,off=(rand()-.5)*(w-l-.047);
         box(u,d+off,base+.029,dx/slots-.061,l,h);
         if(h<.212&&j<4&&rand()<.6)box(u,d+off,base+.036+h,dx/slots-.082,l*.937,.155)
       }
     }
   }
   const sign=i<6?1:-1,sg=offset(f,sign===1?x-.04:X+.04,-d,sign===1?-Math.PI/2:Math.PI/2);
   k.draw(sg)(0,0,1.722,.556,.777,.049,'#df7c2b',props);
   art.face(sg,0,.033,1.722,.549,.766,(c,w,h,t)=>{
     c.fillStyle='#e78228';c.fillRect(0,0,w,h);t('取 件 码',w*.5,h*.234,h*.128,milk,w*.84);
     t((i+1)+' 区',w*.5,h*.492,h*.202,milk,w*.813);
     for(let j=0;j<4;j++){c.fillStyle=milk;c.fillRect(w*.13,h*(.702+.051*j),w*(j%2?.531:.736),2)}
   },156)
 }
 for(const [x,d,w,l,n] of piles){
   let h=.027;
   for(let j=0;j<n;j++){
     const s=1-j*.08,H=(l>.6?.383:.227)+rand()*.17;
     box(x+(rand()-.5)*.034,d,h,w*s,l*s,H,true);h+=H+.012
   }
 }
}
function cashier(k,art){
 const {props,trims}=k;
 const face=offset(f,.957,-deskDepth,Math.PI/2),q=k.draw(face);
 q(0,0,.612,1.962,.973,.609,'#d0cbbb',props);
 q(0,0,1.119,1.986,.072,.661,'#f5f2ea',props);
 q(0,.32,.207,1.962,.164,.063,grey,props);
 q(0,-.776,1.496,2.57,2.61,.157,'#f1f3f2',props);
 for(let j=0;j<6;j++)q(0,-.688,.63+j*.39,2.54,.02,.02,'#bbbdc0',trims);
 q(.1,-.409,.621,.51,.126,.47,ink,props);
 q(.1,-.604,1.04,.531,.832,.093,ink,props);
 q(.1,-.543,1.133,.455,.486,.057,'#4a4d50',props);
 q(-.32,.124,1.366,.069,.452,.054,ink,props);
 q(-.32,.168,1.558,.524,.361,.079,'#253442',props);
 q(-.32,.212,1.553,.458,.287,.014,'#6596a3',props);
 q(-.32,-.129,1.165,.486,.034,.14,ink,props);
 for(const [u,b,l] of [[.535,.291,'#b1ced6'],[.673,.2,milk],[.83,.36,'#5a788b']])
   q(u,.1,1.152+b/2,.093,b,.091,l,k.caps);
 art.sign(face,0,-.6,2.313,2.123,.398,'菜鸟驿站  收银台','#245686',milk,158);
 art.sign(face,1.36,-.64,1.958,.924,.646,'取件须知','#315985',milk,110);
 const a=k.draw(f);
 a(.394,-1.18,.651,.46,1.067,.52,'#dbddd3',props);
 a(.394,-1.18,1.394,.372,.463,.372,'#659bc4',k.caps);
 a(.63,-1.18,.788,.037,.302,.398,ink,props);
 for(const i of [-1,1])a(.673,-1.18+i*.103,.886,.066,.094,.068,i<0?'#b63527':blue,props);
 for(let i=0;i<3;i++){
   a(.268+.24*i,-.568,.333,.214,.374,.218,'#82aebd',k.caps);
   a(.268+.24*i,-.568,.55,.079,.071,.079,'#284d9c',k.caps)
 }
}
export function parcelRoom(k,doors){
 const art=plaques(k),room=interiorBatch(k,'parcel');
 const {props,trims}=room,q=k.draw(f);
 const put=(x,d,h,w,b,l,c,batch=props)=>q(x,-d,h,w,b,l,c,batch);
 k.hitBox('L01',pf(12.6,3.85),f.az,25.2,3.38,7.7,1.69);
 put(12.6,3.85,y/2,25.2,y,7.7,'#837e75');
 // Keep the crossing at the front, with a solid back and no third aisle.
 const {x,w,open,end,back}=partition;
 for(const [a,b] of [[0,open],[end,back]]){
   put(x,(a+b)/2,1.556,w,3.027,b-a,'#e2e4df');
   for(const s of [-1,1]){
     put(x+s*w/2,(a+b)/2,y+.085,.036,.17,b-a,'#68727c');
     for(let t=.54;t<2.99;t+=.48)put(x+s*(w/2+.004),(a+b)/2,t,.011,.013,b-a,'#b2b8bb',trims)
   }
 }
 put(x,(open+end)/2,2.716,w,.629,end-open,'#e2e4df');
 for(const z of [open,end])put(x,z,1.26,w+.069,2.338,.062,'#556d82');
 put(x,(open+end)/2,2.392,w+.082,.085,end-open+.084,blue);
 for(const sign of [-1,1]){
   const lintel=offset(f,x,-(open+end)/2,sign*Math.PI/2);
   art.sign(lintel,0,w/2+.021,2.66,1.569,.349,sign===1?'收银区':'取件区',milk,indigo,108)
 }
 for(const z of [1.045,3.002,5.46,7.14])put(12.6,z,3.012,25.16,.022,.026,'#979897',trims);
 for(let j=1;j<28;j++)put(j*.9,3.85,3.006,.023,.022,7.68,'#9c9f9c',trims);
 for(let j=1;j<=6;j++)put(12.6,7.634,.235+j*.39,25.13,.022,.017,'#b7bdbe',trims);
 put(12.6,3.85,3.089,25.2,.14,7.7,'#e1e0d7');
 put(12.6,7.7,1.556,25.2,3.03,.112,'#e8e5dc');
 for(const u of [0,25.2]){
   put(u,3.85,1.574,.125,3.101,7.7,'#e6e8e7');
   for(let j=0;j<11;j++)put(u+(u?.09:-.09),.26+j*.701,1.582,.063,3.091,.034,light,k.fine)
 }
 for(let i=0;i<7;i++)for(const d of [2.02,5.357]){
   put(1.61+i*3.58,d,3.006,1.123,.036,.332,'#fffff0',k.neon);
   put(1.61+i*3.58,d,2.969,1.216,.041,.091,'#fefff5',k.neon)
 }
 for(const {x,X,type} of stationWalls){
   const u=(x+X)/2,w=X-x;
   if(type){
     put(u,0,.559,w,1.118,.148,blue);
     put(u,0,2.691,w,.901,.148,blue);
     put(u,0,1.679,w,1.13,.069,'#a5c2cd',k.clear);
     for(const s of [-1,0,1])put(u+s*(w-.059)/2,-.046,1.645,.066,1.19,.14,grey);
     for(const h of [1.108,2.232])put(u,-.046,h,w,.064,.15,'#cccbc6')
   }else{
     put(u,0,1.566,w,3.127,.129,'#e1e3e2');
     put(u,-.078,1.566,w-.014,3.102,.038,blue);
     for(let v=x+.069;v<X;v+=.123)put(v,-.107,1.612,.026,3.022,.029,'#4980ac',k.fine)
   }
 }
 for(const u of shopFronts){
   const front=offset(f,u,0);
   put(u,0,2.777,1.82,.699,.175,blue);
   put(u,-.206,2.502,2.161,.132,.66,'#214675');
   put(u,-.314,2.413,1.785,.043,.103,'#e2f0f9',k.neon);
   for(const sign of [-1,1])put(u+sign*.91,0,1.228,.077,2.407,.151,'#b9c2c2');
   for(const sign of [-1,1])put(u+sign*1.198,-.129,1.622,.431,.685,.034,'#ced2c7',trims);
   doors.door(front,1.763,y,2.299);
   art.sign(front,0,.109,2.838,1.764,.386,u<3?'菜鸟驿站 · 收银':'菜鸟驿站 · 取件',milk,'#1b487e',132)
 }
 k.incline(offset(f,12.6,0,-Math.PI/2),0,.68,0,y-.052,-.023,.104,25.2,'#b6b3ab',k.stone);
 put(12.61,3.513,3.222,25.71,.182,8.736,'#245985',k.boxes);
 for(let j=0;j<58;j++)put(.021+j*.439,3.511,3.341,.067,.06,8.733,'#397ba9',k.fine);
 put(12.612,-.85,3.183,25.736,.206,.105,'#164275');
 for(const x of crates){
   put(x,-.73,.216,.654,.377,.515,'#246694');
   put(x,-.727,.412,.689,.049,.545,'#3c87c6');
   put(x,-.731,.444,.587,.031,.441,'#17364b');
   for(let i=-3;i<=3;i++)put(x+i*.081,-.998,.218,.029,.304,.03,'#418abe',trims)
 }
 // SF is the white horizontal siding immediately before the blue warehouse.
 const sf=offset(f,30.2,0),s=k.draw(sf);
 s(0,-3.25,1.544,10,3.07,6.5,'#e4e4d8');
 s(0,-2.927,3.197,10.26,.246,7.355,'#60676a');
 for(let j=0;j<13;j++)s(0,.022,.149+j*.183,9.981,.021,.038,'#b0b3ac',k.fine);
 s(0,.093,2.847,10,1.048,.266,'#202b31');
 s(0,.236,2.364,9.98,.058,.048,'#c43137');
 k.reveal(sf,-.08,.118,3.073,.059,2.252,k.lobby,'#2e494f',2);
 for(const sgn of [-1,1])s(-.08+sgn*.107,.25,1.134,.039,.632,.048,silverMetal,k.caps);
 art.sign(sf,0,.243,2.905,5.584,.833,'SF  顺丰速运',milk,'#202b31',129,'SF EXPRESS');
 art.sign(sf,3.227,.078,1.366,1.648,.783,'寄件服务',ink,milk,85);
 for(const [x,d] of shedPosts)put(x,d,1.452,.139,2.904,.137,'#5d7174',k.boxes);
 put(-5,3.25,2.956,10,.154,6.682,'#537a80',k.boxes);
 for(const d of [.133,6.431])put(-5,d,2.784,10,.242,.153,'#556365',k.boxes);
 stock({...k,...room},art);cashier({...k,...room},art);
 art.flush();room.finish()
}
const silverMetal='#d2cdc4';
