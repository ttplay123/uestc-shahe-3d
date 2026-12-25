import {site,grid,offset,axis} from './north-grid.js';
import {streetParts} from './street-mesh.js';
import {porches,porch,frontNotice,entryY,deliveryWing,annexBase,galleryPosts,outdoorSets,cardWindow,cardSteps} from './video-rooms.js';
import {serviceBridge} from './food-plan.js';
import {plaques} from './video-kit.js';

const butter='#d7b977',cream='#e1c99b',grey='#aaa699',paper='#f5f1df',blue='#3e84a2',metal='#919a9e',navy='#24333b';
function facade(k,art){
 const f=grid(158.11,148.55),q=k.draw(f);
 k.hitBox('A12',f.center,axis,59.32,9.53,43.1,4.77);
 q(0,0,6.833,59.32,4.86,43.1,butter);
 q(0,0,9.351,60.22,.267,43.88,'#d9c9a7');
 q(0,0,9.607,59.37,.278,43.24,'#a6a08d');
 for(const [a,w,n] of [[grid(158.11,127),59.32,16],[grid(128.45,148.55,-Math.PI/2),43.1,12],
  [grid(187.77,148.55,Math.PI/2),43.1,12],[grid(158.11,170.1,Math.PI),59.32,16]]){
   const d=k.draw(a),front=a.az===axis,side=a.az<axis;
   d(0,.58,9.177,w+.83,.46,1.36,'#ead399');
   d(0,.682,4.512,w+.484,.665,1.44,'#d2a959');
   d(0,1.408,4.68,w+.698,.314,.119,'#e0bc68');
   const bay=w/n;
   for(let i=0;i<n;i++){
     const x=bay*(i+.5-n/2);
     if(front||side&&i>6){
       k.reveal(a,x,.113,bay-.096,4.86,3.917,k.litPanes,i%2?'#56717c':'#647e83',3,'#7c817e');
       for(const h of [5.53,7.61])d(x,.233,h,bay-.056,.084,.089,metal);
       for(const h of [6.06,8.14])d(x,.23,h,1.549,.056,.033,'#ffecca',k.glowing);
       d(x-bay/2,.17,6.815,.128,4.024,.262,'#89877a')
     }else{
       d(x-bay/2,.07,6.865,.328,4.084,.216,'#e2c58a');
       if(i%5!==0&&!side)k.reveal(a,x,.069,bay*.7,5.49,2.36,k.glass,'#64737b',3);
       if(i%3===1){
         d(x+.33,.373,5.071,1.149,.638,.653,'#aaa79d',k.stone);
         for(let j=0;j<6;j++)d(x+.33,.713,4.847+j*.083,.951,.032,.049,'#4d5558',k.fine)
       }
     }
   }
   if(front||side)continue;
   for(let i=0;i<n;i++){
     if(w>50&&i>=8)continue;
     const x=bay*(i+.5-n/2);
     d(x,.035,2.129,bay,4.117,.194,cream);
     k.reveal(a,x,.211,bay-.618,1.194,1.985,k.glass,'#516267',3);
     d(x,.22,1.168,bay-.539,.079,.279,grey,k.stone);
     d(x+bay/2,.258,2.115,.14,4.09,.112,'#adad9d');
     if(i%2===1)d(x,.331,3.862,1.076,.601,.487,'#a6a499',k.stone)
   }
 }
 const door=grid(169,127),g=k.draw(door);
 // Chrome transom, four individual gold characters and the cream jambs.
 // The separate folding leaves still move when a player approaches.
 g(0,.116,3.619,8.198,.962,.199,'#373a34',k.glass);
 for(let i=-3;i<=3;i++)g(i*1.026,.226,3.619,.038,.953,.049,metal);
 for(const h of [3.112,3.647,4.112])g(0,.243,h,8.249,.047,.051,metal);
 for(const s of [-1,1]){
   g(s*4.153,.146,2.291,.308,3.862,.309,'#e7debf');
   g(s*4.006,.294,1.758,.052,2.764,.028,metal)
 }
 for(let i=0;i<4;i++){
   const x=(i-1.5)*1.339;
   art.face(door,x,.308,3.63,1.198,.94,(c,W,H,paint)=>{
     const text='风华餐厅'[i],font='"STKaiti","KaiTi",serif';
     for(const [dx,dy,color] of [[2,3,'#3a2a17'],[0,1,'#936732'],[-1,-1,'#ffde88']])
       paint(text,W*.5+dx,H*.535+dy,H*.91,color,W*.95,font)
   },156)
 }
 for(const [a,b,side] of porches){
   const q=k.draw(grid((a+b)/2,127)),w=b-a;
   // A single raised apron extends under the seats. The end steps wrap
   // around the two exposed corners. Joint strips are above the nosing.
   for(let i=0;i<3;i++){
     const trim=i*porch.tread,depth=porch.depth-trim,c=-side*trim*.5,h=entryY/3;
     q(c,depth*.5,h*(i+.5),w-trim,h,depth,i===2?'#b8b5a9':'#a39e94',k.stone);
     q(c,depth-.045,h*(i+1)+.002,w-trim-.016,.006,.045,'#5e605e',k.fine);
     q(c,depth-.147,h*(i+1)+.002,w-trim-.016,.006,.016,'#6a6966',k.fine);
     for(const x of (side>0?[164.62,173.38]:[137.41,144.29]))
       q(x-(a+b)/2,depth-porch.tread*.5,h*(i+1)+.005,.371,.012,porch.tread,'#67605b')
   }
 }
 streetParts(k.scene,'canteen',outdoorSets.map(([u,v])=>({...grid(u,v),base:entryY})));
 // The small sign is at the outside of the stair cheek, clear of the
 // new front door approach. Keep the courtyard and shop view unobstructed.
 const notice=frontNotice,board=k.draw(notice);
 for(const s of [-1,1]){
   board(s*.33,0,.844,.039,1.611,.046,'#343941');
   board(s*.33,0,.071,.084,.072,.453,'#30353a')
 }
 board(0,0,1.231,.743,1.018,.066,'#244f8d');
 art.sign(notice,0,.047,1.386,.696,.232,'万友餐厅',paper,'#245a9f',192);
 art.sign(notice,0,.047,1.099,.634,.176,'二 楼  ↑',paper,'#285996',166);
 art.sign(door,-4.157,.315,2.44,.283,.333,'入口',paper,'#2a64a3',225);
 art.sign(door,4.153,.315,1.816,.283,.483,'文明用餐',paper,'#b24d38',214);
 // Frosted panes on the service side; the customer curtain is round the corner.
 const side=grid(128.45,154.52,-Math.PI/2),r=k.draw(side);
 for(const x of [-5.8,-2.01,1.78,5.57]){
   k.reveal(side,x,.158,3.31,1.173,1.928,k.glass,'#9cabab',4);
   k.sheet(side,x,.251,1.205,3.196,1.819,'#b1c2ba',.186);
   r(x,.164,1.138,3.625,.087,.31,'#8f8672',k.stone)
 }
 r(0,.122,3.589,15.968,.812,.432,'#917045');
 for(let i=0;i<86;i++)r(i*.183-7.781,.357,3.577,.049,.796,.062,'#bf9a63',k.fine);
 const gate=grid(129.84,170.1,Math.PI);
 k.reveal(gate,0,.084,1.122,.04,2.387,k.glass,'#484636',1,navy);
 const right=grid(142.4,170.12,Math.PI);
 for(const s of [-1,1])k.draw(right)(s*1.411,.083,2.17,.181,4.121,.286,'#d4b873')
}

function alley(k,art){
 const wing=deliveryWing,q=k.draw(wing);
 q(0,0,4.17,27.88,8.34,8.7,'#e3d8bc');
 q(0,0,8.449,28.356,.224,9.13,'#b3ab98',k.stone);
 k.draw(annexBase)(0,0,3.454,17.52,6.921,1.5,cream);
 // Outer wall flush with the left edge of the canopy. All the way to
 // the printer's green bike shed the pavement here is in the open.
 const side=grid(140.12,180.75,-Math.PI/2),s=k.draw(side);
 for(const x of [-3.5,-.33]){
   s(x,.162,1.585,1.201,1.02,.305,'#7d8886',k.stone);
   for(let j=0;j<4;j++)s(x,.325,1.777-j*.082,.969,.032,.023,'#485657',k.fine);
   s(x,.139,3.147,.067,2.114,.085,'#626962')
 }
 for(const y of [.42,3.9,7.966])s(0,.017,y,8.703,.086,.044,'#bbb38f');
 const hall=grid(154.06,176.4),p=k.draw(hall);
 for(const y of [.397,3.144,4.818,7.83])p(0,.094,y,27.815,.074,.069,'#bcb8a1');
 for(let i=0;i<9;i++){
   const x=galleryPosts[i]-154.06+1.41;
   p(x,.035,2.073,2.95,4.146,.113,'#9f9d88');
   k.reveal(hall,x,.136,2.636,.91,2.041,k.glass,'#394e54',3);
   p(x-1.41,1.023,2.049,.16,4.071,.185,'#d5d0c3');
   p(x,1.113,4.126,3.174,.416,.256,'#e0ded0');
   p(x,.531,3.906,3.133,.155,1.187,'#a6a390');
   p(x,.415,3.819,1.27,.043,.137,'#ffefd8',k.glowing);
   k.reveal(hall,x,.072,2.446,4.913,2.72,k.glass,'#7f9093',3)
 }
 for(let i=0;i<29;i++)p(i*.963-13.474,.124,2.039,.026,3.91,.043,'#afa998',k.fine);
 const canopy=serviceBridge;
 for(const [f,w,low,top] of [[canopy,4.56,4.78,9.3],[grid(164,170.1,Math.PI),3.43,4.585,8.68]]){
   const b=k.draw(f),tint=f===canopy?'#4a9aba':'#6fa590';
   b(0,3.16,top,w,.087,6.44,tint);
   for(let i=0;i<5;i++)b(w*(i/4-.5),3.16,top-.07,.064,.113,6.41,'#47565b');
   for(let j=0;j<=7;j++)b(0,j*.902,top-.124,w+.018,.094,.057,'#778280');
   // Enclosed stair landing crosses above the public lane.
   b(0,.986,low,w*.696,.37,2.113,'#b9a780',k.stone);
   b(0,5.464,low+1.248,w*.696,.371,2.022,'#ccb892',k.stone);
   for(let j=0;j<10;j++)b(0,2.123+j*.246,low+.121+j*.123,w*.662,.269,.259,grey,k.stone);
   for(const sign of [-1,1]){
     const u=sign*w*.335;
     b(u,1.024,low+.513,.158,1.247,2.043,'#e0c791');
     b(u,5.452,low+1.752,.158,1.248,2.024,'#e0c791');
     k.incline(offset(f,u,0,-Math.PI/2),1.985,4.55,0,low+.504,low+1.75,1.248,.161,'#d5bc89');
     k.rod(f,[u,.29,low+1.153],[u,2.086,low+1.153],.057,metal,k.stainless);
     k.rod(f,[u,2.086,low+1.153],[u,4.496,low+2.389],.058,metal,k.stainless);
     b(u,3.188,low-.421,.101,.11,6.37,'#74766d')
   }
 }
 // Campus card service opening, on the right when leaving the blue canopy.
 const card=cardWindow,a=k.draw(card),{rise,steps,depth,landing}=cardSteps;
 a(0,landing/2,rise/2,13.4,rise,landing,'#9b9080',k.stone);
 a(0,.038,2.494,13.356,4.129,.574,'#d2c6ab');
 for(let j=0;j<14;j++)a(0,.344,1.052+j*.213,13.25,.019,.035,'#a59f8e',k.fine);
 a(-2.361,.393,2.667,5.84,1.758,.127,'#282e2b');
 k.reveal(card,-2.361,.489,5.564,1.856,1.466,k.glass,'#283839',5,'#7c8680');
 a(-2.361,.644,1.786,6.002,.13,.556,'#695c44');
 art.sign(card,-2.36,.578,3.83,4.015,.537,'校园卡服务窗口',paper,'#344e70',106);
 for(let j=0;j<3;j++){
   const x=-4.056+j*1.686;
   a(x,.557,2.553,.386,.483,.039,'#d7d1b7');
   art.face(card,x,.581,2.553,.377,.468,(ctx,w,h,txt)=>{
     ctx.fillStyle='#f3f1e9';ctx.fillRect(0,0,w,h);
     ctx.fillStyle='#244762';ctx.fillRect(0,0,w,h*.257);
     txt('校园卡服务',w*.5,h*.135,h*.134,'white',w*.83);
     ctx.fillStyle='#666c67';
     for(let i=0;i<8;i++)ctx.fillRect(w*.092,(.341+i*.069)*h,(i%4===3?.583:.81)*w,h*.016)
   },235);
   a(x,.54,2.046,.562,.256,.044,'#828e8d');
   a(x,.566,2.068,.498,.159,.031,'#2f393b')
 }
 for(let j=0;j<4;j++)a(-5.031+j*1.759,1.298,3.921,.924,.034,.196,'#f9fffb',k.glowing);
 for(let i=0;i<steps;i++){
   const h=rise*(i+1)/steps;
   a(cardSteps.x,landing+depth*(1-(i+.5)/steps),h/2,cardSteps.width,h,depth/steps,'#a7a59c',k.stone)
 }
 for(const x of [1.5,5.85])k.rail(card,x,3.48,x,2.169,.043,.79,.929,metal);
 k.rail(card,-6.59,2.101,1.504,2.101,rise,rise,1.033,metal);
 k.rail(card,5.85,2.101,6.64,2.101,rise,rise,1.033,metal);
 for(const x of [-6.64,6.64])k.rail(card,x,.351,x,2.101,rise,rise,1.033,metal);
 a(0,1.27,4.069,13.594,.24,2.636,'#d2cfba');
 const bike=grid(145.28,188.56,-Math.PI/2),g=k.draw(bike);
 g(0,0,3.045,6.95,.169,10,'#408679');
 for(let i=0;i<38;i++)g(i*.181-3.36,0,3.144,.038,.063,9.986,'#76ac94',k.fine);
 for(const x of [-3.29,3.23])for(const z of [-4.75,4.75])g(x,z,1.527,.139,3.043,.142,'#4c7069');
 g(0,-4.93,1.457,6.73,2.904,.098,'#758279')
}

// A small illustrated street mural, drawn directly into the sign atlas.
function illustration(c,w,h){
 c.scale(w/610,h/201);
 c.fillStyle='#e7e4d8';c.fillRect(0,0,610,201);
 c.lineWidth=1.91;c.strokeStyle='#53504b';c.lineJoin='round';
 function path(points,ink){
   c.beginPath();
   for(const [x,y] of points)c.lineTo(x,y);
   if(ink){c.closePath();c.fillStyle=ink;c.fill()}
   c.stroke()
 }
 function oval(x,y,a,b,ink){
   c.beginPath();c.ellipse(x,y,a,b,0,0,2*Math.PI);
   c.fillStyle=ink;c.fill();c.stroke()
 }
 c.lineWidth=1.1;
 for(let j=0;j<3;j++)for(let i=0;i<10;i++)c.strokeRect(201+32*i,13+j*37,19,23);
 c.fillStyle='#bbb1a0';c.fillRect(0,184,610,17);
 c.lineWidth=2.1;
 path([[43,43],[127,8],[209,42]],'#73533e');path([[127,13],[127,184]]);
 for(let i=0;i<6;i++){
   const x=480+i%3*22;
   path([[506,117],[x,30+27*(i>>1)]]);
   oval(x,27+28*(i>>1),15,17,['#e5cb4a','#faf8e2','#805445'][i%3])
 }
 for(const [x,y,tone,skirt] of [[32,82,'#fbf9ed',1],[78,71,'#47423b',0],[142,77,'#dec559',0],[196,69,'#f9f6e8',1],[254,76,'#faf9f6',0],[287,67,'#393c3d',0],[357,66,'#efcf4d',1],[425,79,'#f8f5e6',0],[521,75,'#fbf9ea',1],[578,78,'#a1aca0',0]]){
   c.save();c.translate(x,y);c.scale(iScale(y),iScale(y));
   for(const j of [-1,1]){
     path([[j*3,51],[j*12,91],[j*17,91],[j*11,49]],j===1?'#44463e':'#727068');
     path([[j*6,14],[j*13,19],[j*20,38],[j*13,41],[j*4,28]],'#faf7e8')
   }
   oval(0,-1,9.45,11,'#fff8e9');path([[-9,1],[-11,-9],[-5,-13],[6,-12],[11,-6],[9,-1],[2,-7]],'#383832');
   path([[-6,9],[8,10],[13,31],[skirt?27:13,skirt?69:52],[skirt?-23:-14,skirt?69:52],[-10,30]],tone);
   path([[-12,21],[3,25],[1,43],[-12,39]],'#e5dfd0');c.restore()
 }
 function iScale(y){return (184-y)/91}
}
function outlet(k,art){
 const f=grid(198.5,93.4,-Math.PI/2),q=k.draw(f);
 q(0,-5.25,1.959,24.8,3.918,10.5,'#d9d4c2');
 q(0,-4.29,4.047,25.06,.207,12.551,'#d7cfbc',k.stone);
 q(0,1.965,3.946,25.16,.25,.173,'#9f957d');
 for(let i=0;i<116;i++)q(-12.37+i*.214,-4.36,4.171,.079,.087,12.427,'#eee8d6',k.fine);
 const a=grid(198.5,95.24,-Math.PI/2),b=k.draw(a);
 k.hitBox('A17',a.at(0,-4.64),a.az,17.96,4.24,10.3,2.12);
 for(let i=0;i<9;i++){
   const x=-9.437+i*1.95;
   k.reveal(a,x,.128,1.873,.153,2.978,k.portalsGlass,i%2?'#495c59':'#394d4d',2,metal);
   b(x,.24,2.991,1.936,.654,.099,'#303c39');
   if(Math.abs(x)>1.5){
     b(x,.239,1.482,1.812,1.217,.043,i%2?'#efeadb':'#e6dcb7');
     for(let j=0;j<4;j++)b(x,.279,1.132+j*.196,1.289-.14*(j%3),.058,.045,j===0?'#c29435':'#938875',k.fine)
   }
 }
 for(const s of [-1,1]){
   b(s*.106,.349,1.37,.051,.652,.082,metal);
   b(s*1.29,.294,1.448,.108,2.799,.074,'#bfb79e')
 }
 b(0,.476,.077,4.45,.154,1.069,'#b7b7ae',k.stone);
 b(-.53,.567,4.641,8.62,1.048,.289,'#933928');
 art.sign(a,-.53,.733,4.678,8.412,.872,'校园超市   一分店',paper,'#933928',104);
 art.sign(a,4.014,.329,2.989,6.328,.457,'UESTCer  为你加油！','#ddc67a','#303c39',151);
 art.face(a,4.563,.343,1.449,6.094,2.212,illustration,136);
 for(let j=0;j<5;j++)b(1.525+j*1.523,.361,1.467,.027,2.334,.03,'#454b48');
 b(-5.551,.37,2.982,4.838,.729,.083,'#c7a339');
 for(const x of [-9.278,-3.198,2.887,7.113])k.rod(a,[x,.431,2.712],[x,1.931,3.878],.05,'#d9dacf',k.stainless);
 const xj=grid(194,119.5,-Math.PI/2),d=k.draw(xj);
 d(0,-4.5,1.969,13,3.929,9,'#e2dece');
 d(0,-4.487,3.999,13.24,.217,9.346,grey);
 d(0,-4.487,4.209,13.13,.203,9.247,'#ede8d7');
 for(const x of [-4.146,-1.047])k.reveal(xj,x,.082,2.121,.96,1.62,k.portalsGlass,'#47525a',3);
 const door=grid(194,117.26,-Math.PI/2);
 k.hitBox('A14',xj.at(0,-4.5),door.az,13,4.3,9,2.12);
 k.reveal(door,0,.063,2.518,.093,2.389,k.portalsGlass,'#40504e',3,paper);
 for(const s of [-1,1])k.draw(door)(s*.102,.201,1.247,.04,.484,.091,metal,k.caps);
 art.sign(door,0,.153,2.976,3.866,.836,'新疆菜',navy,'#edb954',149,'风华餐厅');
 k.draw(door)(0,.534,3.495,4.321,.127,1.303,'#ded3b4');
 for(const s of [-1,1])k.draw(door)(s*1.795,.893,2.928,.072,1.034,.069,navy);
 // Yellow keep-clear box across the gap to the little house.
 const pad=grid(188.13,108.42);
 for(const s of [-1,1]){
   k.segment(pad.at(-4.057,s*3.12),pad.at(4.057,s*3.12),.061,.098,.013,'#d5a845',k.bars);
   k.segment(pad.at(s*4.057,-3.12),pad.at(s*4.057,3.12),.061,.098,.013,'#d5a845',k.bars);
   for(let i=-3;i<=3;i++){
     const t=i*1.81,l=Math.max(-4.057,t-3.12),r=Math.min(4.057,t+3.12);
     k.segment(pad.at(l,s*(l-t)),pad.at(r,s*(r-t)),.061+s*.001,.063,.011,'#d8ae51',k.bars)
   }
 }
}
export function foodStreet(k){
 const art=plaques(k);
 facade(k,art);alley(k,art);outlet(k,art);
 art.flush()
}
