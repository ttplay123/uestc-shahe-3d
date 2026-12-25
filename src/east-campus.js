import {medicalSquare} from './medical-sculpture.js';
import {medicalEntrance} from './medical-entrance.js';
import {firstElevation,thirdElevation,teachingGardens} from './teaching-facades.js';
import {softwareElevation} from './software-elevation.js';
import {memorialPlaza} from './memorial-plaza.js';
import {checkpoint,laneEdge} from './east-approach.js';
import {grid,site,span,offset} from './north-grid.js';
import {plaques} from './video-kit.js';
import {hotelWindows,firstLong,firstSide,sideRamp,arcColumns,yifuCurve,yifu,teaching3,thirdSide,softLobby,annexLobby,
 buses,whiteFront,avenueBin} from './east-campus-plan.js';
import {crest,cyclePanel,sortBins} from './survey-props.js';

const dark='#354047',bright='#e4e7e3',warm='#e6e1d6',iron='#222e35',aluminium='#bac3c4';
const brush='"STKaiti","KaiTi","Kaiti SC",serif';

function betweenHalls(k,art){
 const {draw,rod,stone,glowing,glass,rail}=k;
 // The inset entrance occupies the existing bay under the glazed gallery,
 // not the west-facing entrance of the Academic Exchange Centre.
 const f=firstLong.f,q=draw(f);
 q(0,.101,3.311,5.48,.307,.471,dark);
 for(const x of [-1.648,0,1.648])q(x,1.75,3.995,.166,.039,.157,'#fff2c8',glowing);
 const plaque=offset(f,-3.23,3.175);
 const brass=draw(plaque);
 brass(0,0,2.79,.55,.374,.047,'#b19b55');
 art.sign(plaque,0,.026,2.79,.529,.325,'学术交流中心','#3f301c','#d8c583',225);
 const side=firstSide.f,b=draw(side);
 for(const s of [-1,1]){
   b(2.491*s,.328,2.144,.722,4.322,.719,'#cdcfc9',stone);
   b(2.491*s,.334,.425,.749,.728,.799,'#8b8f89',stone)
 }
 b(0,.29,4.271,5.691,.37,.856,'#cccfc9',stone);
 b(0,.511,4.061,.915,.039,.131,'#f7eed0',glowing);
 for(let i=0;i<3;i++)b(0,.301,3.61+.068*i,3.067,.041,.064,dark,k.fine);
 k.incline(sideRamp,-2.97,2.97,0,.555,-.061,.124,1.311,'#a19f99',stone);
 for(const z of [-.624,.624]){
   for(const y of [.224,.547,.961])rod(sideRamp,[-2.97,z,.617+y],[2.97,z,y],.048,iron);
   for(let i=0;i<=5;i++){
     const x=5.94*(i/5-.5),y=(1-i/5)*.617;
     rod(sideRamp,[x,z,y],[x,z,y+.961],.049,iron)
   }
   rod(sideRamp,[-3.68,z,1.58],[-2.97,z,1.58],.049,iron)
 }
 firstElevation(k);
 // A fixed alumni backdrop stood against the pier during the survey.
 const board=grid(213.17,-246.76,Math.PI-.04),t=draw(board);
 t(0,0,1.568,5.14,3.087,.131,'#486699');
 art.face(board,0,.076,1.572,5.092,3.039,(c,W,H,put)=>{
   const bg=c.createLinearGradient(0,0,W,H);bg.addColorStop(0,'#123b80');bg.addColorStop(.52,'#578acc');bg.addColorStop(.86,'#d0e1f6');bg.addColorStop(1,'#e4ba9b');c.fillStyle=bg;c.fillRect(0,0,W,H);
   for(let i=0;i<18;i++){c.strokeStyle='rgba(226,241,245,.32)';c.lineWidth=2;
     c.beginPath();c.moveTo(0,H*(.82+i*.016));c.bezierCurveTo(W*.56,H*.98,W*.67,H*(.33+i*.012),W,H*(.39+i*.012));c.stroke()}
   put('电子科技大学',W*.226,H*.186,H*.087,'#f2f3ff',W*.361);
   put('求实求真  大气大为',W*.462,H*.491,H*.155,'#ffffff',W*.848,brush)
 });
 for(const s of [-1,1])t(s*2.257,-.364,.105,.147,.185,.859,iron)
}
function yifuArc(k,art){
 const {draw,stone,caps,rod}=k;
 for(const {u,v} of arcColumns){
   const f=grid(u,v),q=draw(f);
   q(0,0,4.871,.905,9.71,.905,'#aaa9a1',caps);
   q(0,0,.394,.963,.753,.963,'#787973',caps);
   for(let i=1;i<=9;i++)q(0,0,.847+i*.946,.913,.035,.913,'#666b67',caps)
 }
 for(let i=1;i<yifuCurve.length;i++){
   const f=span(site(...yifuCurve[i-1]),site(...yifuCurve[i])),q=draw(f),l=f.len;
   // Four curved profiles, tessellated only between the column centres.
   for(const [z,y,d,h,c] of [[.52,5.07,1.46,.964,'#b7b7ae'],[.578,4.524,1.374,.174,'#858681'],
     [.517,5.63,1.501,.128,'#d3d0c8'],[.711,9.703,1.974,.379,'#c6c6bf'],
     [2.093,9.794,.321,.603,'#adaca5'],[.18,8.038,.348,2.813,'#405253']])
     q(0,z,y,l+.115,h,d,c,y===8.038?k.glass:stone);
   for(let j=0;j<Math.ceil(l/.94);j++){
     const x=l*((j+.5)/Math.ceil(l/.94)-.5);
     q(x,1.693,9.808,.134,.201,1.067,'#deddd5');
     q(x,.359,8.024,.059,2.818,.107,dark);
     q(x,.713,9.48,.149,.072,.201,iron);
     if(j%2)q(x,.713,9.428,.113,.046,.162,'#fff3cf',k.glowing)
   }
   for(const a of [5.852,6.06,6.261])q(0,.957,a,l+.065,.043,.058,iron);
   for(const x of [-.43,0,.43])q(x*l,.953,5.951,.071,.624,.074,iron);
   if(i!==4){
     q(0,.28,4.017,l-.06,.812,.304,'#535955');
     for(const side of [-1,1])q(side*(l/2-.28),.41,2.079,.48,4.162,.32,'#bdbbb4',stone);
   }
 }
 const f=yifu.f,q=draw(f);
 q(0,-.191,2.145,11.299,4.319,.396,dark);
 q(0,.825,4.49,11.951,.209,1.276,'#8c8d86',stone);
 art.sign(f,0,1.058,5.087,4.331,.874,'逸 夫 楼','#403e39',undefined,126,undefined,brush);
 const panel=offset(f,-4.15,1.345,-.128);
 cyclePanel(k,art,panel,'逸夫楼','教学楼导览',.392);
 for(const x of [-4.927,4.927])q(x,.391,.56,.684,.31,.488,'#898c86',stone);
 sortBins(k,art,grid(260.81,-107.38,-Math.PI/2),4,.868);
 for(const [u,v] of [[191.79,-118.27],[191.79,-127.42],[191.79,-152.62]]){
   const slit=draw(grid(u,v));
   slit(0,0,.069,.439,.017,.893,'#323a38');
   for(let j=0;j<12;j++)slit(0,.064*j-.35,.086,.369,.013,.022,'#767e7b',k.fine)
 }
}
function frontages(k,art){
 const {draw,rod,stone,glass}=k;
 const f=teaching3.f,q=draw(f);
 q(0,1.34,5.521,9.956,.433,2.831,'#a4a7a2',stone);
 q(0,2.788,5.438,9.977,.086,.11,'#707777');
 q(0,1.416,5.296,6.78,.078,.21,'#f5f3de',k.glowing);
 for(let i=-4;i<=4;i++)q(i*.92,2.617,6.093,.028,.904,.061,'#535a59',k.fine);
 art.sign(f,.403,2.711,6.262,7.956,.902,'医 学 院  基 础 医 学 院','#525456',undefined,120,undefined,brush);
 crest(art,f,-4.027,2.727,6.237,.843);
 for(const s of [-1,1]){
   q(s*3.708,1.117,2.858,.549,4.959,.387,'#c3c3bd',stone);
   q(s*3.707,1.151,.647,.616,.394,.568,'#878884',stone)
 }
 thirdElevation(k);
 teachingGardens(k);
 const b=draw(thirdSide.f);
 b(0,.566,4.144,4.471,.194,1.561,'#b0aeaa',stone);
 art.sign(thirdSide.f,0,.283,3.323,2.889,.437,'第三教学楼','#a1adb2');
 const s=draw(softLobby.f);
 for(const sign of [-1,1])s(sign*3.745,.196,2.234,.486,2.993,.228,'#99896a',stone);
 art.sign(softLobby.f,0,.327,3.547,5.397,.373,'信息与软件工程学院','#c7c8c5');
 const a=draw(annexLobby.f);
 a(0,.742,4.172,7.37,.45,.936,'#e0dfd7',stone);
 art.sign(annexLobby.f,0,1.22,4.157,3.787,.429,'信软大厦附楼','#4d5f63');
 medicalEntrance(k,art);
 softwareElevation(k);
 const medical=grid(244.942,-81.502,.004),belt=draw(medical),units=[];
 for(let level=1;level<3;level++){
   const h=level*3.848;
   belt(0,.419,h-.004,42.279,.547,1.132,'#dcd9cc',stone);
   belt(0,.557,h-.299,42.279,.061,.977,'#8d8a7d');
   for(let i=0;i<8;i++)
     units.push({...offset(medical,(i-3.5)*5.467,.397),base:h+.645})
 }
 k.fittings.condenser.push(...units)
}

export function coach(k,art,f,idx){
 const q=k.draw(f),{rod,oval}=k;
 const w=2.552,body='#edece3',blue='#273741',rubber='#202527';
 q(0,0,.697,10.506,.619,2.539,body);
 q(0,0,1.441,10.767,1.098,w,body);
 q(-.064,0,2.372,10.528,1.21,2.501,blue,k.glass);
 q(-.162,0,3.029,10.182,.224,2.444,body);
 q(-.98,0,3.231,5.696,.251,2.112,bright);
 for(let i=0;i<5;i++)q(-3.21+i*.371,0,3.366,.111,.025,1.631,'#737e7b',k.fine);
 for(const s of [-1,1]){
   q(0,s*1.291,.571,10.34,.19,.068,'#adaba4');
   for(const x of [-3.263,3.294]){
     const arm=(z,Z,d,col)=>rod(f,[x,s*z,.509],[x,s*Z,.509],d,col,k.caps);
     arm(.988,1.357,1.012,rubber);arm(1.359,1.396,.631,'#b8bcb9');arm(1.397,1.413,.318,'#646c70');
     for(let i=0;i<7;i++){
       const t=i*6.283/7;
       rod(f,[x+.211*Math.cos(t),s*1.393,.509+.211*Math.sin(t)],[x+.211*Math.cos(t),s*1.414,.509+.211*Math.sin(t)],.063,rubber,k.cables)
     }
   }
   for(let i=0;i<=8;i++)q(i*1.129-4.87,s*1.254,2.356,.096,1.236,.05,iron);
   for(let j=0;j<3;j++)q(2.746-.16*j,s*1.272,2.453,.079,.882,.036,'#6e8896',k.fine);
   for(const x of [-2.17,-.8,.43,1.79])q(x,s*1.285,.861,.028,.499,.014,'#898f8f');
   q(4.484,s*1.273,1.941,1.223,2.125,.054,'#1a2930',k.glass);
   q(4.484,s*1.312,1.93,.06,1.938,.056,'#57616a');
   rod(f,[4.98,s*1.094,2.876],[5.517,s*1.557,2.844],.072,iron);
   oval(f,5.517,s*1.524,2.68,.096,.114,.265,blue);
   const flank=offset(f,0,s*1.294,s<0?Math.PI:0);
   crest(art,flank,-2.951,0,1.456,.434);
   art.face(flank,.34,0,1.267,5.597,1.037,(c,W,H,t)=>{
     for(const [i,col]of ['#ae3a20','#e2a14b','#29538b'].entries()){
       c.beginPath();c.moveTo(W*.014,H*(.131+i*.188));
       c.bezierCurveTo(W*.76,H*.03,W*.013,H*.96,W*(.77+i*.112),H*.735);
       c.bezierCurveTo(W*.033,H, W*.598,H*.058,0,H*(.316+i*.185));c.closePath();
       c.fillStyle=col;c.fill()
     }
     t('电子科技大学',W*.751,H*.221,.324*H,'#254887',W*.47,brush)
   },62)
 }
 for(const s of [-1,1]){
   const end=offset(f,5.29*s,0,s*Math.PI/2),a=k.draw(end);
   a(0,.017,2.106,2.376,1.661,.155,blue,k.glass);
   a(0,.107,1.162,2.337,.117,.083,'#c1cacb');
   a(0,.12,.756,.634,.227,.058,idx%2?'#e8b444':'#d9be5d');
   for(const x of [-.978,.978])a(x,.118,.958,.291,.224,.078,s>0?'#fbf2d0':'#ac482b');
   for(let i=0;i<4;i++)a(0,.119,.928+i*.037,1.399,.023,.035,dark,k.fine);
   if(s===1){
     for(const x of [-.497,.497])rod(end,[x-.42,.102,1.357],[x+.49,.107,1.583],.044,iron,k.bars);
     art.sign(end,0,.106,2.708,1.567,.284,'校园巴士','#f5d282',iron,108)
   }
 }
}
function serviceEnd(k,art){
 const f=grid(338.44,-7.249),q=k.draw(f);
 q(0,0,1.801,12.432,3.545,6.943,'#929995');
 q(0,0,3.637,12.675,.217,7.116,'#d1d3cd');
 for(const x of [-5.926,-2.746,.121,3.005,5.931])q(x,3.576,1.743,.154,3.412,.251,'#c2c8c7');
 for(const x of [-4.29,-1.311,1.61,4.467]){
   q(x,3.512,1.534,2.631,2.891,.131,'#626e73');
   for(let j=-6;j<=6;j++)q(x+.19*j,3.601,1.539,.026,2.871,.059,'#92999b',k.fine)
 }
 const booth=grid(340.89,-14.229,-Math.PI/2),a=k.draw(booth);
 a(0,0,1.429,6.625,2.794,4.57,'#c7cccd');
 a(0,.075,2.94,6.941,.267,5.136,'#6487a0');
 a(-1.452,2.293,1.266,2.351,2.513,.173,dark);
 for(let j=-3;j<=3;j++)a(-1.45+.304*j,2.404,1.275,.034,2.486,.055,'#616e73',k.fine);
 k.reveal(booth,1.631,2.331,2.003,1.127,1.267,k.glass,'#415e68',3);
 sortBins(k,art,grid(337.01,-14.581,-Math.PI/2),7,.968,0,true);
 const end=grid(330.91,-137.41),r=k.draw(end);
 for(const s of [-1,1]){
   r(1.311*s,0,.47,.36,.894,2.351,'#5e686a');
   k.oval(end,2.047*s,0,1.598,.568,1.11,1.11,'#deb55f')
 }
 k.rod(end,[-2.047,0,1.598],[2.047,0,1.598],2.216,'#e4c46a',k.caps);
 for(let j=-1;j<=1;j++)k.rod(end,[j*1.728-.044,0,1.598],[j*1.728+.044,0,1.598],2.276,'#777972',k.caps);
 k.rod(end,[0,0,2.677],[0,0,3.136],.231,'#60625a');
 r(-3.16,-2.683,1.585,3.008,3.101,1.973,'#989f9a');
 for(let i=0;i<4;i++)r(-3.14,-3.696,1.55+i*.163,2.541,.076,.063,'#3c4b4a');
 const hut=grid(336.71,-140.29,Math.PI/2),g=k.draw(hut);
 g(0,0,1.543,3.081,3.016,2.468,'#dcdad1');
 g(0,0,3.102,3.403,.226,2.774,'#616c6e');
 k.reveal(hut,0,1.269,2.833,1.022,1.651,k.glass,'#435663',3)
}

function whiteWing(k,art){
 const f=whiteFront,q=k.draw(f);
 q(0,-12.808,5.409,31.99,10.754,15.277,'#e7e4da');
 q(-5.33,-2.581,5.406,21.314,10.76,5.171,'#e5e4da');
 q(0,-12.809,10.837,32.397,.245,15.481,'#afafa9');
 q(-5.33,-2.571,10.838,21.615,.241,5.576,'#babbb6');
 // Stair on the end, with two short landings per floor. A grille under the
 // second flight closes the triangular nook at the building edge.
 q(10.66,-5.021,5.302,10.678,10.561,.311,'#e5e4da');
 const power=offset(f,7.92,-4.79);
 k.reveal(power,0,0,1.895,.089,2.37,k.boxes,'#575b5d',2,'#888984');
 for(const s of [-1,1]){
   art.sign(power,s*.459,.072,1.674,.389,.386,'⚠','#eed969',undefined,112);
   const b=k.draw(offset(f,-5.33+s*5.246,0));
   b(0,.041,1.449,1.823,2.839,.167,iron);
   k.reveal(offset(f,-5.33+s*5.246,0),0,.165,1.629,.087,2.738,k.glass,'#25393c',2,dark)
 }
 q(15.81,-2.371,5.315,.173,10.581,4.872,'#e6e3d6');
 for(let i=0;i<=21;i++)q(15.45,-i*.217,4.719,.079,9.402,.087,'#81847b',k.fine);
 const wall='#e9e5d8';
 for(let j=0;j<6;j++){
   const base=.054+1.719*j,high=base+1.719;
   const out=j%2===1,z=out?-1.296:-3.456;
   const x=out?6.813:14.26,l=8.22,r=12.853;
   k.incline(f,l,r,z,(out?high:base)-.161,(out?base:high)-.161,.267,2.016,'#b9b5a9');
   for(let i=0;i<11;i++){
     const t=(i+.5)/11;
     q(out?r-t*(r-l):l+t*(r-l),z,base+(i+.5)*1.719/11-.047,(r-l)/11,.242,2.041,'#c9c5b5')
   }
   for(const dz of [-.987,.987])k.incline(f,l,r,z+dz,(out?high:base)+.38,(out?base:high)+.38,1.09,.18,wall);
   q(x,-2.37,high-.124,2.818,.246,4.579,'#d1cdbf');
   q(x,-.129,high+.377,2.819,1.068,.212,wall);
   if(out){
     q(6.714,-4.75,high+1.13,1.015,2.122,.107,'#b5b8ac');
     q(x,-2.343,high+.007,.363,.044,3.9,'#bbbcb8')
   }
 }
 for(const j of [0,1,2]){
   q(-5.33,.069,j*3.446+.719,21.326,.202,.193,'#b8b6ad');
   q(-5.33,.054,j*3.446+3.33,21.337,.138,.186,'#cbcac1')
 }
 const block=k.draw(grid(168.59,36,-Math.PI/2));
 block(0,-3.096,3.995,12.31,7.962,6.277,'#ebebdf');
 for(const s of [-1,1]){
   block(0,s*3.249-3.113,2.043,2.072,3.956,.186,iron);
   for(const j of [-1,1]){
     k.rod(grid(168.59,36,-Math.PI/2),[j*3.25,s*3.148-3.11,4.67],[j*3.25,s*3.365-3.11,4.67],1.568,'#adb6b5',k.caps)
   }
 }
 // The lawn path runs up to the long strip windows on the hotel side.
 const rear=hotelWindows,r=k.draw(rear);
 for(let j=0;j<4;j++){
   const y=j*3.891+1.99;
   r(0,.27,y,58.68,2.379,.214,'#c6c5ba');
   k.reveal(rear,0,.405,58.39,y-1.018,2.037,k.glass,'#596d72',38,bright);
   r(0,.62,y+.269,58.391,.038,.045,'#ced6d3');
   for(let i=0;i<9;i++){
     const x=-24.041+6.153*i;
     r(x,.628,y+1.413,.922,.562,.402,'#dad8ca');
     k.rod(rear,[x,.792,y+1.407],[x,.864,y+1.407],.448,'#738183',k.caps)
   }
 }
 r(12.21,1.07,3.71,7.681,.514,2.112,'#e7e4d3');
 k.reveal(rear,12.21,.665,5.926,.084,3.335,k.glass,dark,6);
 for(const s of [-1,1])r(12.21+s*3.369,1.593,1.727,.329,3.487,.337,'#dbd9c8',k.stone)
}
function memorialJunction(k){
 // Each arrow is one silhouette. The right lane on the avenue turns
 // either way, while the road from the medical school continues ahead.
 for(const [f,ahead] of [[grid(175.88,-32.23),false],[grid(188.91,-40.86,Math.PI/2),true],
   [grid(188.8,-105.48,Math.PI/2),true]]){
   const half=[[-1.93,-.122],[-.192,-.122],[.273,-.848],[-.093,-.848],[.568,-1.547],
     [1.214,-.848],[.799,-.848],[.234,-.122]];
   if(ahead)half.push([1.179,-.122],[1.179,-.41],[2.325,0]);
   const outline=half.concat(half.slice(0,ahead?-1:half.length).reverse().map(([x,z])=>[x,-z]));
   k.patch(outline.map(p=>f.at(...p)),.064,'#ebeae1')
 }
 const q=k.draw(avenueBin);
 q(0,0,.571,1.29,1.036,.492,'#2a3232');
 q(0,0,1.102,1.333,.064,.536,'#424b47');
 for(const s of [-1,1])for(let i=-1;i<=1;i++){
   const x=i*.403;
   q(x,s*.251,.448,.365,.681,.02,['#357e62','#a24a39','#266897'][i+1],k.bars);
   q(x,s*.252,.935,.328,.144,.024,'#0c1416',k.bars);
   q(x,s*.266,.57,.125,.12,.013,'#e5e9e4',k.fine);
   q(x,s*.266,.43,.177,.029,.013,'#e5e9e4',k.fine)
 }
}
export function eastCampus(k){
 const art=plaques(k);
 betweenHalls(k,art);checkpoint(k,art);laneEdge(k);yifuArc(k,art);frontages(k,art);medicalSquare(k,art);memorialPlaza(k);
 for(const [i,f] of buses.entries())coach(k,art,f,i);
 serviceEnd(k,art);whiteWing(k,art);memorialJunction(k);
 art.flush()
}
