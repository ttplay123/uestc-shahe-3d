import * as T from 'three';
import {gui,guiDoors,guiPillars,guiSeats,alongGui,footprint} from './gui.js';
import {doorFraction} from './hall.js';
import {xin} from './places.js';
import {roomSurfaces,beechMaterial,vinylStrip} from './gui-surfaces.js';
import {serving} from './gui-counters.js';

const ink='#252d33',tile='#e5e4dd',steel='#9ca8a8',white='#eef0ed',base='#525457';
const pair=[-1,1],{level:y}=gui;
const {hall}=xin.guiFront;
export function guiRoom(scene,kit){
 const {draw,inside,low}=kit,wood=[];
 const layer=f=>{
   const q=draw(f);
   return (x,t,a,w,h,d,c,batch=inside)=>q(x,t,y+a,w,h,d,c,batch)
 };
 const q=layer(hall);
 roomSurfaces(scene,kit);
 // Light-coloured stone wall lining. Clip at the actual three openings, even
 // where the street and courtyard surfaces face different compass bearings.
 for(const door of guiDoors){
   const inner=layer(door),cut=door.opening/2;
   const [l,r]=door.wall.map(p=>door.local(p)[0]).sort((a,b)=>a-b);
   for(const [a,b] of [[l,-cut],[cut,r]]){
     const len=b-a;
     inner((a+b)/2,-.106,1.786,len,3.61,.194,tile);
     inner((a+b)/2,-.211,.094,len,.188,.037,base);
     for(let x=a+1.221;x<b-.12;x+=1.222)inner(x,-.206,1.87,.009,3.37,.014,'#b0b1b0')
   }
   inner(0,-.095,3.112,door.opening+.05,.948,.271,white)
 }
 for(const i of [1,2]){
   const [t,x]=footprint[i],[a,b]=footprint[i+1];
   kit.segment(alongGui(t,x),alongGui(a,b),y+1.8,.31,3.61,tile,inside)
 }
 // Street-side windows and notice board seen from the left dining room.
 const road=guiDoors[0],wall=layer(road);
 for(let i=0;i<4;i++){
   const x=5.06+i*2.417;
   wall(x,-.244,1.974,1.63,2.092,.074,ink);
   wall(x,-.293,1.974,1.51,1.966,.046,'#c4d8dd');
   for(const dx of [-.41,0,.41])wall(x+dx,-.337,1.98,.034,2.06,.05,'#8f9da4');
   wall(x,-.327,2.37,1.524,.07,.039,ink)
 }
 for(const [t,x] of guiPillars){
   q(t,x,1.787,.656,3.61,.656,'#e0e6e6');
   q(t,x,.091,.686,.182,.686,base);
   for(const h of [1.196,2.391])q(t,x,h,.665,.013,.665,'#b7c1c3');
   for(const s of pair)q(t+s*.322,x-.32,1.858,.018,3.324,.019,'#f7fcfc');
   if(x>0){
     q(t-.34,x,1.685,.038,.539,.376,'#87ac58');
     q(t-.363,x,1.68,.014,.269,.221,'#f6f4d9')
   }
 }
 // Four seats share a steel frame and white top. Local t follows the long
 // edge, so facing the side door the slatted backs are seen from behind.
 for(const [t,x,blue] of guiSeats){
   const color=blue?'#7fb2c9':'#f2cd95',edge=blue?'#5889a5':'#b88856';
   q(t,x,.736,1.553,.046,.756,'#c2c2b9');
   q(t,x,.775,1.565,.051,.762,'#f6f6ec');
   q(t,x,.804,.172,.006,.108,blue?'#3671a1':'#2f6c91');
   if(!low){
     q(t-.029,x,.808,.097,.001,.082,'#d9e5ec');
     q(t-.029,x,.809,.057,.001,.049,'#275f83')
   }
   for(const s of pair){
     const u=t+.472*s;
     q(u,x,.36,.073,.711,.072,ink);
     q(u,x,.064,.089,.059,1.412,ink);
     q(u,x,.689,.089,.063,.669,ink);
     for(const a of pair){
       const v=x+a*.625;
       q(u,v,.238,.052,.386,.059,ink);
       q(u,v,.414,.428,.05,.4,edge);
       q(u,v,.439,.432,.038,.402,color,blue?inside:wood);
       q(u,v+a*.203,.651,.43,.287,.032,color,blue?inside:wood);
       for(const b of pair)q(u+.163*b,v+a*.174,.596,.023,.389,.021,steel);
       q(u,v+a*.175,.788,.347,.022,.024,'#bec8c4')
     }
   }
 }
 serving({...kit,wood});
 kit.finishBatch(wood,new T.BoxGeometry(),beechMaterial(),false);
 stairs(scene,kit,layer);
 return curtains(scene,kit,layer)
}

function stairs(scene,{inside,rod,sign},layer){
 const start=xin.frame(alongGui(2.405,2.82),gui.axis+Math.PI);
 const arch=layer(start);
 // From the courtyard the fixed stairs are on the left of the escalator.
 // Two shallow arcs, panel seams and the overhead lettering share one plane.
 const trimmed=2.12;
 const arc=new T.Shape();
 arc.moveTo(-2.248,0);arc.lineTo(-trimmed,0);arc.lineTo(-trimmed,.586);
 for(let i=1;i<=64;i++){
   const t=Math.PI*(1-i/64);
   arc.lineTo(trimmed*Math.cos(t),.586+1.966*Math.sin(t))
 }
 arc.lineTo(trimmed,0);arc.lineTo(2.248,0);arc.lineTo(2.248,3.61);arc.lineTo(-2.248,3.61);arc.closePath();
 const wood=document.createElement('canvas').getContext('2d');
 wood.canvas.width=wood.canvas.height=256;
 for(let i=0;i<256;i++){
   const v=Math.round(5*Math.cos(i*7)+8*Math.sin(i*.136)+Math.sin(i*.832)*4);
   wood.fillStyle='rgb('+(126+v)+','+(97+v)+','+(77+v)+')';
   wood.fillRect(i,0,1,256);
   if(i%32===0){wood.fillStyle='#473834';wood.fillRect(i,0,1,256)}
 }
 const grain=new T.CanvasTexture(wood.canvas);grain.wrapS=grain.wrapT=T.RepeatWrapping;
 grain.colorSpace=T.SRGBColorSpace;
 const facing=new T.Mesh(new T.ExtrudeGeometry(arc,{depth:.112,bevelEnabled:false}),new T.MeshBasicMaterial({map:grain}));
 const [X,Z]=start.at(0,-.081);
 facing.rotation.y=start.az;facing.position.set(X,y,-Z);scene.add(facing);
 for(let i=0;i<36;i++){
   const point=j=>[trimmed*Math.cos(j*Math.PI/36),.05,y+.586+1.966*Math.sin(j*Math.PI/36)];
   rod(start,point(i),point(i+1),.04,ink,.069,inside)
 }
 sign(start,.032,.069,y+3.031,3.4,.628,'arch',true);
 sign(start,1.314,.077,y+2.603,1.451,.213,'open',true);
 arch(0,-8.36,2,4.46,4.03,.239,'#202630');
 for(const s of pair)arch(s*2.137,-4.21,1.795,.127,3.594,8.36,'#8ca6b0');
 for(let i=0;i<24;i++){
   const h=(i+1)*.168,z=-.611-i*.305;
   arch(-.928,z,h/2,2.212,h,.306,i%2?'#b7b2a9':'#b9b6af');
   arch(-.928,z+.117,h+.006,2.16,.019,.039,'#68686a');
   arch(1.157,z,h/2,1.143,h,.305,'#313438');
   for(const a of [-1,1])arch(1.157+a*.545,z,h+.004,.018,.01,.295,'#c08c38');
   if(i===0||i===7)sign(start,-.938,z+.157,y+h-.082,1.228,.134,'notice',true);
   if(i===3)sign(start,-.933,z+.161,y+h-.08,.616,.131,'alert',true)
 }
 for(const u of [.48,1.826]){
   for(const [z,h] of [[.026,.19],[-.5,.972]])arch(u,z,h/2,.202,h,1.04,'#383e44');
   for(const [a,w,c] of [[.38,.182,'#30373c'],[.796,.114,'#9eaeb5'],[.97,.114,'#16191e']]){
     rod(start,[u,-.385,y+a],[u,-7.336,y+a+3.84],w,c,a<.5?.7:.134,inside)
   }
   arch(u,-.404,.98,.145,.114,.65,ink);
   arch(u,-.175,.512,.128,.911,.144,steel)
 }
 // Stanchions and a red belt, visible even when the upper level is closed.
 for(const u of [.216,1.9]){
   arch(u,.107,.482,.071,.96,.071,steel);
   arch(u,.107,.035,.352,.071,.303,base)
 }
 arch(1.06,.107,.88,1.709,.086,.062,'#ad1d2c');
 // The separate flight beside the side door rises towards the street.
 const side=xin.frame(alongGui(11.22,-18.39),gui.axis-Math.PI/2);
 const q=layer(side);
 q(0,-7.21,2.73,3.4,5.44,.24,white);
 q(0,-5.563,5.11,3.813,.141,4.87,white);
 q(1.672,-5.662,4.407,.136,1.711,4.553,'#cbcbbf');
 q(-1.517,-3.85,2.58,.135,5.31,7.2,white);
 // High panes beside the half-landing, screened by a dark metal grille.
 q(-1.426,-4.229,2.622,.061,1.632,2.275,'#33383b');
 q(-1.391,-4.229,2.622,.033,1.516,2.148,'#d6dcc6');
 for(let j=-5;j<=5;j++)q(-1.352,-4.229+j*.187,2.622,.055,1.573,.031,ink);
 for(const z of [1.872,2.572,3.373])q(-1.328,-4.229,z,.061,.054,2.169,ink);
 q(0,-4.14,.534,3.017,1.07,3.66,'#ded0b9');
 let dz=0;
 for(let i=0;i<20;i++){
   if(i===10)dz+=.857;
   const h=(i+1)*.164,v=-.157-i*.313-dz;
   q(0,v,h/2,3.04,h,.3135,i%2?'#b9b8ad':'#afafa5');
   q(1.532,v,Math.max(.06,h-.197)*.5,.048,Math.max(.06,h-.197),.315,'#dcbf99');
   q(-1.481,v,h+.027,.084,.192,.317,ink);
   q(0,v+.118,h+.004,2.96,.012,.043,'#818181');
   if(i===3||i===9||i===14)sign(side,0,v+.161,y+h-.082,i===3?.457:1.268,.143,i===3?'alert':'notice',true);
   q(1.444,v,h+.476,.037,.966,.039,steel);
   if(i%4===0)q(1.444,v,h+.487,.077,1.104,.069,'#c6ceca')
 }
 q(0,-3.554,.82,3.104,1.64,.862,'#c4bcae');
 for(const offset of [.12,.872,1.037])for(const [v,h,b,a] of [[-.02,0,-3.13,1.64],[-3.13,1.64,-3.987,1.64],[-3.987,1.64,-7.11,3.28]]){
   rod(side,[1.454,v,y+offset+h],[1.454,b,y+offset+a],.069,offset>1?'#4a5356':steel,.065,inside);
 }
 const wall=xin.guiFront.side,p=layer(wall);
 p(-2.56,-.251,.28,.361,.56,.367,'#a72627');
 p(-2.663,-.241,2.13,1.09,.793,.067,base);
 p(-2.663,-.284,2.13,1.05,.758,.024,'#f6f0d9');
 p(-2.663,-.302,2.16,.899,.399,.021,'#729b8d');
 for(const u of [-2.839,-2.488]){
   p(u,-.317,2.185,.269,.247,.021,'#b4c4ac');
   for(const delta of [-1,1])p(u+delta*.087,-.331,2.197,.063,.149,.009,'#608979')
 }
 p(-2.721,-.344,2.416,.524,.029,.018,'#434848');
 p(-2.652,-.344,1.93,.67,.024,.017,'#456777');
 p(-2.34,-.241,1.561,.463,.274,.053,'#165581')
}

function curtains(scene,{sign,hitBox},layer){
 const steelMat=new T.MeshBasicMaterial({color:0x99a6ab});
 const sheet=vinylStrip();
 const tape=new T.MeshBasicMaterial({color:0xb62739});
 const anthracite=new T.MeshBasicMaterial({color:0x373d40});
 const glass=new T.MeshPhongMaterial({color:0x97b5c5,transparent:true,opacity:.19,depthWrite:false,shininess:94});
 const unit=new T.BoxGeometry(),leaves=[];
 for(const d of guiDoors){
   const f=layer(d),width=d.opening,street=d.id==='L11',flank=d.id==='L21',half=width/2;
   const trim=flank?'#9b9c95':'#353837';
   f(0,.055,2.647,d.width,.187,.216,trim);
   const fans=street?4:flank?2:3,span=(width+.082)/fans;
   for(let j=0;j<fans;j++){
     const u=(j+.5-fans/2)*span;
     f(u,-.314,2.741,span-.022,.279,.263,'#c6c5ba');
     f(u,-.453,2.765,span-.081,.153,.018,'#51595b');
     f(u,-.442,2.635,span-.093,.032,.052,'#616268');
     for(let k=-2;k<=2;k++)f(u,-.468,2.765+k*.029,span-.09,.009,.022,'#a4a7a1')
   }
   const inner=xin.frame(d.center,d.az+Math.PI);
   sign(inner,0,.622,3.584,.762,.236,'exit',true);
   if(street)sign(inner,0,.236,3.856,5.809,.65,'meal',true);
   else{
     for(const s of pair)f(s*.364,-.602,3.235,.012,.671,.016,steel)
   }
   hitBox(d.id,d.at(0,.26),d.az,d.width,2.96,.75,2.08);
   for(const s of pair){
     f(s*half,0,1.332,.101,2.665,.442,trim);
     if(d.id!=='B09'){
       const w=d.width/2-half;
       f(s*(half+w/2),.058,1.313,w,2.637,.175,trim);
       f(s*(half+w/2),.154,1.341,w-.115,2.398,.049,'#536366');
       f(s*(half+w/2),.187,1.162,w-.03,.075,.02,'#af3144')
     }
     const pivot=new T.Group();scene.add(pivot);pivot.rotation.y=d.az;
     const leaf=(x,h,v,w,height,z,material)=>{
       const m=new T.Mesh(unit,material);m.scale.set(w,height,z);m.position.set(x,h,v);pivot.add(m)
     };
     // Separate rigid glazed leaves at the street. In the model they part
     // automatically so a walker or a trailing lens never intersects a pane.
     if(street){
       const m=s*half/2;
       leaf(m,1.297,.025,half-.033,2.494,.018,glass);
       for(const x of [.031,half-.034])leaf(s*x,1.299,.069,.059,2.564,.097,anthracite);
       for(const h of [.073,2.566])leaf(m,h,.068,half,.107,.096,anthracite);
       leaf(m,1.181,.115,half-.072,.073,.024,tape);
       for(const v of [-.024,.176]){
         leaf(.152*s,1.237,v,.04,.923,.041,steelMat);
         for(const z of [.87,1.6])leaf(.152*s,z,v*.51+.029,.038,.041,.134,steelMat)
       }
       leaves.push({d,pivot,s,half,rigid:true});
       continue
     }
     // Each half of a flexible curtain folds towards its own jamb.
     const count=flank?3:4;
     for(let j=0;j<count;j++){
       const x=s*half*(j+.5)/count,w=half/count;
       const strip=new T.Mesh(sheet.geo,sheet.material);
       strip.scale.set(s*(w-.008),2.508,1);
       strip.position.set(x,1.296,.018*(j%2));pivot.add(strip);
       leaf(x+s*w*.5,1.28,.041,.019,2.522,.014,steelMat);
       leaf(x,.065+.025*(j%2),.033,w-.013,.078,.028,steelMat);
     }
     leaves.push({d,pivot,s,half})
   }
 }
 function open(p,eye){
   for(const {d,pivot,s,half,rigid} of leaves){
     const amount=Math.max(doorFraction(p,d.center),doorFraction(eye,d.center));
     const slide=(rigid?1.02:.975)*amount;
     pivot.scale.x=rigid?1:1-slide;
     const [x,z]=d.at(s*half*slide,rigid?.42:.117);
     pivot.position.set(x,y,-z)
   }
 }
 open(null);return open
}
