import * as T from 'three';
import {st,stand,span,offset} from './north-grid.js';
import {arcade as plan,turnWall,shortRail,washDoors,roomDoor} from './stand-layout.js';
import {fitnessClub} from './fitness-club.js';

const {mouth,inner,outer,left,right,end,glassEnd}=plan;
const white='#e8e7e1',paper='#f3f1e8',sill='#777872',steel='#656e6e',navy='#1b3249';
const soffit=3.15,returnDepth=.152;

// The high window faces the landing. The long corridor and the short
// return at the club are different walls, with different openings.
function caged(k,f,x,b,w=1.47,h=1.46){
 const q=k.draw(f);
 k.reveal(f,x,.047,w,b,h,k.glass,'#576368',2,'#a5a7a1');
 q(x,.131,b-.046,w+.14,.091,.262,'#c5c5bb',k.stone);
 for(let i=-4;i<=4;i++)q(x+i*w/9,.173,b+h/2,.023,h,.034,'#3e4948',k.fine);
 for(const a of [.07,h-.07])q(x,.166,b+a,w,.05,.058,'#4f5551',k.bars)
}
// Split the return around a real reveal. Keep the sill, door and window
// on the same face, with no plaster or skirting through the opening.
function roomFront(k,roof){
 const a=k.draw(roomDoor),r=roomDoor.width/2,H=2.24;
 const panel=(u,v,y,h)=>{
   a((u+v)/2,-returnDepth/2,(y+h)/2,v-u,h-y,returnDepth,white,k.matte);
   if(y<.1)a((u+v)/2,.011,.136,v-u,.194,.028,sill,k.bars)
 };
 panel(outer+.116-roomDoor.atT,-r,0,roof);
 panel(r,end-roomDoor.atT,0,roof);
 panel(-r,r,H,roof);
 for(const s of [-1,1]){
   a(s*(r-.028),-.035,H/2,.056,H,.144,'#888f8a',k.bars);
   a(s*(r-.011),.025,H/2,.073,H,.044,'#c1c6bd',k.bars)
 }
 a(0,.014,H-.025,roomDoor.width+.05,.063,.069,'#c1c6bd',k.bars);
 a(0,-.104,.048,roomDoor.width,.037,.249,'#97998f',k.stone);
 a(0,-.069,1.137,roomDoor.width-.103,2.14,.042,'#38413e');
 a(0,-.033,1.136,roomDoor.width-.138,2.104,.037,'#c6c9c2',k.matte);
 a(0,-.009,.218,roomDoor.width-.155,.257,.015,'#a4aaa4',k.bars);
 for(const y of [.262,1.2,1.98])a(r-.071,.005,y,.022,.105,.034,steel,k.bars);
 a(.258,.017,2.078,.25,.071,.053,steel,k.bars);
 a(.306,.043,2.149,.32,.018,.027,'#8e948f',k.bars);
 a(-.343,.003,1.054,.061,.211,.035,'#5a635f',k.bars);
 a(-.343,.041,1.091,.027,.034,.054,'#b1b9b4',k.bars);
 a(-.29,.07,1.091,.142,.033,.029,steel,k.bars)
}
function wedge(k){
 const {pt,quad,patch,draw,matte,bars}=k,q=draw(stand);
 const [a,b]=turnWall;
 const wall=(p,P,y,h,color)=>quad(pt(p,y),pt(P,y),pt(P,h),pt(p,h),color);
 const roof=7.17;
 for(const [i,p] of turnWall.entries()){
   if(i>=2)continue;
   const P=i===1?st(left-returnDepth,end):b;
   wall(p,P,.018,roof,i===0?'#e6e4dc':'#e9e8e2');
   const f=span(p,P);
   draw(f)(0,0,.122,f.len,.219,.055,sill,bars)
 }
 // Back the clean corridor face, right down to the tiled skirting.
 q((mouth+left)/2,-outer-.058,roof/2,left-mouth,roof,.116,white,matte);
 q((mouth+left)/2,-outer+.014,.136,left-mouth,.195,.037,sill,bars);
 patch(turnWall,roof,'#bcbbb5');
 const street=span(b,a);
 for(const x of [-3.64,-.05,3.54]){
   caged(k,street,x,1.061,1.44,1.32);
   caged(k,street,x,4.379,1.46,1.53)
 }
 roomFront(k,roof);
 const side=offset(stand,left,-16.31,Math.PI/2);
 caged(k,side,0,1.31,1.62,1.24);
 const back=offset(stand,16.64,-end,Math.PI);
 caged(k,back,0,1.005,1.562,1.51);
 caged(k,back,0,4.473,1.57,1.535);
 q(14.28,-end-.085,3.619,.091,7.21,.125,'#b4b5b2',bars);
 q((left+14.12)/2,-end,roof,4.995,.122,.221,'#dcded8');
 // Slim rail runs diagonally away from the stair foot to the entrance.
 const f=shortRail;
 k.rail(f,-f.len/2,0,f.len/2,0,.154,.154,1.006,'#636f6c',.128);
 draw(f)(0,0,.097,f.len,.18,.167,'#999a94',k.stone);
 for(const x of [-f.len/2,f.len/2])draw(f)(x,0,1.64,.208,3.28,.218,'#dddad1',k.stone);
 draw(f)(0,0,3.293,f.len+.23,.336,.234,'#dddcd5',matte);
 const cover=[st(.42,10.6244),a,st(mouth,8.68),st(.42,8.68)];
 patch(cover,3.183,'#dbdbd3');
 patch(cover,3.435,'#c6c6bf');
 q(.42,-9.654,3.308,.202,.291,2.045,'#e5e1db',matte);
 q(2.195,-8.72,3.311,3.558,.258,.13,'#d8d5ce',matte)
}
function passage(k){
 const {draw,matte,bars,glowing,fine,label}=k,q=draw(stand);
 // Horizontal construction stops at the stair mouth. The open span
 // over the passage has a single ceiling, no hanging wall at its end.
 const wall=(x,X,b=0,h=soffit)=>{
   q((x+X)/2,-(inner+9.97)/2,(b+h)/2,X-x,h-b,inner-9.97,white,matte);
   if(!b)q((x+X)/2,-inner-.014,.14,X-x,.199,.039,sill,bars)
 };
 let last=mouth;
 for(const [x,X,text] of washDoors){
   wall(last,x);wall(x,X,2.55);
   const w=X-x,m=(x+X)/2;
   const f=offset(stand,m,-inner,Math.PI),a=draw(f);
   for(const side of [-1,1]){
     a(w/2*side,-.939,1.278,.038,2.552,1.897,'#eeede6',matte);
     a(w/2*side,0,1.285,.048,2.556,.076,'#b1b5ae',bars)
   }
   a(0,-1.914,1.285,w,2.57,.079,paper,matte);
   a(0,-1.728,1.558,w*.68,.934,.045,'#7c9197',k.glass);
   a(0,-1.676,2.116,w*.62,.055,.069,'#fffef6',glowing);
   a(0,-1.759,.442,w-.114,.808,.202,'#a9b6b4',matte);
   a(0,-1.672,.856,w-.082,.092,.41,'#f6f3eb',matte);
   for(const side of [-1,1]){
     a(side*w*.224,-1.627,.901,.45,.021,.238,'#95a7a5',bars);
     a(side*w*.224,-1.732,.998,.037,.209,.044,steel,bars);
     a(side*w*.224,-1.654,1.089,.045,.042,.165,steel,bars)
   }
   for(let j=1;j<=4;j++)for(const sign of [-1,1])a(sign*(w/2-.023),-.966,j*.521,.012,.008,1.819,'#b6bfbb',fine);
   a(0,.013,2.547,w+.07,.047,.077,'#adb0a9',bars);
   a(0,.038,2.747,.85,.224,.056,navy);
   label(text,f.at(0,.075),f.az,.535,.178,2.748,'#f4faf7',null);
   a(0,-.831,2.511,.687,.038,.506,'#fefff5',k.neon);
   last=X
 }
 wall(last,right);
 const window=offset(stand,mouth,-10.18,-Math.PI/2);
 const a=draw(window);
 k.reveal(window,0,.051,2.101,1.897,.658,k.neon,'#cbdde2',4,'#dbe1de');
 a(0,.138,1.859,2.178,.085,.215,'#c1c6bf',bars);
 for(const u of [.697,.809])a(u,.101,1.426,.076,.093,.047,'#fffbdb',glowing);
 const sign=offset(stand,mouth,-13.35,-Math.PI/2);
 draw(sign)(0,.054,2.916,1.34,.318,.067,navy);
 label('公共厕所',sign.at(0,.104),sign.az,1.04,.211,2.913,'#f5faf7',null);
 q((right+mouth)/2,-(outer+inner)/2,3.317,right-mouth,.334,outer-inner,paper,matte);
 q((right+left)/2,-(outer+end)/2,3.312,right-left,.324,end-outer,paper,matte);
 q(mouth+.1,-(outer+inner)/2,2.936,.213,.429,outer-inner,white,matte);
 // Recessed lamp trays and the rubber runner at the glass doors.
 for(const [x,t] of [[4.78,10.23],[7.31,13.41],[12.98,13.41],[18.46,13.41],[20.58,16.11],[20.58,20.03]]){
   q(x,-t,3.112,.718,.064,.558,'#7c8582',bars);
   q(x,-t,3.073,.657,.025,.501,'#fffdf5',glowing);
   for(let i=-3;i<=3;i++)q(x+i*.091,-t,3.053,.017,.026,.496,'#8f9690',fine)
 }
 tileFloor(k);
 q(20.981,-18.152,.075,1.994,.017,6.202,'#424641',bars);
 for(let i=0;i<4;i++){
   for(const s of [-1,1])q(20.98+s*.081,-(16.14+1.27*i),.088,.117,.006,.078,'#c5ad70',fine)
 }
 q(19.72,-18.313,3.051,.245,.198,6.958,white,matte);
}
// Bake the window light, kickboard shadows and doorway spill onto a
// single surface. All three arms meet edge to edge, including the two
// recesses. No spotlights or transparent planes follow the camera.
function tileFloor({scene,low,pt}){
 const ctx=document.createElement('canvas').getContext('2d');
 const w=right-mouth,h=end-9.97;
 ctx.canvas.width=low?512:1024;ctx.canvas.height=low?384:768;
 ctx.scale(ctx.canvas.width/w,ctx.canvas.height/h);ctx.translate(-mouth,-9.97);
 ctx.fillStyle='#777876';ctx.fillRect(mouth,9.97,w,h);
 const pool=(x,t,r,color)=>{
   const g=ctx.createRadialGradient(x,t,0,x,t,r);
   g.addColorStop(0,color);g.addColorStop(1,'rgba(245,245,227,0)');
   ctx.fillStyle=g;ctx.fillRect(x-r,t-r,r*2,r*2)
 };
 for(const [x,t] of [[5.75,13.42],[13,13.41],[18.48,13.42],[20.61,17.83],[20.54,21.77]])pool(x,t,2.75,'rgba(247,247,229,.45)');
 const band=(a,b,at,length)=>{
   const g=ctx.createLinearGradient(...a,...b);
   g.addColorStop(0,'rgba(37,42,43,.58)');g.addColorStop(1,'rgba(40,41,43,0)');
   ctx.fillStyle=g;ctx.fillRect(...at,...length)
 };
 band([0,outer],[0,outer-.446],[mouth,outer-.446],[left-mouth,.446]);
 band([0,inner],[0,inner+.42],[mouth,inner],[w,.42]);
 band([left,0],[left+.36,0],[left,outer],[.36,end-outer]);
 band([right,0],[right-.36,0],[right-.36,inner],[.36,end-inner]);
 for(const [x,X] of washDoors){
   ctx.fillStyle='#cbcaca';ctx.fillRect(x,10,X-x,inner-10);
   const g=ctx.createLinearGradient(x,inner,x,outer);
   g.addColorStop(0,'rgba(250,252,251,.79)');g.addColorStop(1,'rgba(242,247,248,0)');
   ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(x,inner);ctx.lineTo(X,inner);
   ctx.lineTo(X+1.76,outer);ctx.lineTo(x-.72,outer);ctx.fill()
 }
 ctx.fillStyle='rgba(35,40,42,.22)';
 for(let x=mouth;x<right;x+=.768)ctx.fillRect(x,9.97,.016,h);
 for(let t=inner-3*.757;t<end;t+=.757)ctx.fillRect(mouth,t,w,.014);
 const tex=new T.CanvasTexture(ctx.canvas);tex.flipY=false;tex.anisotropy=4;tex.colorSpace=T.SRGBColorSpace;
 const v=[],uv=[];
 function surface(x,t,X,T){
   for(const [s,y] of [[x,t],[X,t],[X,T],[x,t],[X,T],[x,T]]){
     v.push(...pt(st(s,y),.054));uv.push((s-mouth)/w,(y-9.97)/h)
   }
 }
 surface(mouth,inner,right,outer);surface(left,outer,right,end);
 for(const [x,X] of washDoors)surface(x,9.98,X,inner);
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(v,3));
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.computeVertexNormals();
 const material=new T.MeshLambertMaterial({map:tex,emissive:0xe4e5ec,emissiveMap:tex,emissiveIntensity:.45});
 const floor=new T.Mesh(geo,material);floor.receiveShadow=true;scene.add(floor)
}
function trackFront(k){
 const {draw,bars,litPanes,stone}=k,q=draw(stand),slate='#848884';
 q(58.06,-4.985,1.749,95.88,3.498,9.97,'#c7c5bc',stone);
 q(7.91,-9.325,1.594,4.42,3.188,1.29,'#d4d3cd',k.matte);
 q(53,1.29,1.74,26.8,3.48,2.58,'#c2bfb3',stone);
 q((106+glassEnd)/2,-14.045,1.74,106-glassEnd,3.48,8.15,'#d7d5cf',stone);
 q((106+glassEnd)/2,-14.81,5.314,106-glassEnd,3.668,6.62,'#cfcec8',stone);
 q(15.14,-13.57,5.326,13.92,3.684,4.14,'#c9c9c2',stone);
 q(16.11,-10.715,3.327,11.98,.321,1.49,'#d5d3ca');
 q(20.6,-19.28,5.485,3,4.022,5.16,'#deddd6',k.matte);
 q(20.6,-end-.071,3.481,3.184,.707,.176,white,k.matte);
 k.label('健身俱乐部',st(20.6,end+.171),stand.az+Math.PI,2.242,.357,3.487,'#19252a',null,'sans','A23');
 const back=offset(stand,20.6,-end,Math.PI);
 k.reveal(back,0,.067,2.127,3.89,2.762,litPanes,'#65757b',2,steel);
 for(const x of [42.67,49.45,56.46,63.24]){
   q(x,2.65,2.067,3.27,2.67,.159,'#666862');
   for(const s of [-1,1]){
     q(x+s*.786,2.754,2.055,1.54,2.542,.083,'#e5e5dd');
     q(x+s*.15,2.812,2.031,.062,.324,.057,'#595c58',bars)
   }
 }
 for(const x of [13.1,19,24.91,69.54,75.64,81.74,87.84,94,100.25]){
   q(x,.091,2.132,4.63,2.48,.184,slate);
   q(x,.211,2.133,4.4,2.26,.088,'#deded8');
   for(let i=0;i<8;i++)q(x,.256,1.121+i*.287,4.4,.018,.019,'#a4aaa4',k.fine)
 }
 for(const x of [46.23,59.86]){
   q(x,2.66,2.17,1.49,2.06,.195,'#44535a',litPanes);
   for(let j=-3;j<=3;j++)q(x+.195*j,2.797,2.17,.037,2.12,.038,'#e2e5df',bars)
 }
 k.hitBox('A23',st(53,7.65),stand.az,106,8.2,16.6,4.1)
}
export function arcade(k){
 trackFront(k);wedge(k);passage(k);fitnessClub(k)
}
