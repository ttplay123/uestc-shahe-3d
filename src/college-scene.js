import {grid,offset} from './north-grid.js';
import {plaques} from './video-kit.js';
import {sortBins,serif} from './survey-props.js';
import {fourthFace as quadFace,fieldDoor,institute,westEntry,linkAxis,back,cooling,palms,quad,speedHump,receptacles,teachingEntries} from './college-plan.js';
const blue='#273f8a',chalk='#eeeae0',grey='#c5c4bc',black='#273337',alloy='#9da7a8';

function glazing(k,d){
 const {f,h,glass:w,id}=d;
 const q=k.draw(f),ht=id==='A33'?2.768:f===westEntry?2.773:3.343;
 const z=.342,g=w>4?6:2;
 q(0,z-.178,h+ht/2,w+.333,ht+.223,.361,'#273233');
 k.reveal(f,0,z,w,h+.012,ht,k.glass,'#304549',g,black);
 q(0,z+.062,h+2.276,w+.084,.079,.104,alloy);
 for(let j=0;j<g;j++){
   const x=w/g*(j-(g-1)/2);
   if(g>2&&(j===0||j===g-1)){
     q(x,z+.111,h+.9,w/g-.08,.051,.037,grey,k.bars);
     continue
   }
   const a=x+(j%2===0?1:-1)*(w/(2*g)-.131);
   q(a,z+.143,h+1.316,.038,.589,.045,alloy);
   for(const y of [.997,1.601])q(a,z+.085,h+y,.036,.038,.145,alloy);
   q(x,z+.067,h+.101,w/g-.066,.166,.055,'#475655');
   if(w>4)q(x,z+.077,h+.903,w/g-.081,.069,.052,'#57809d',k.bars)
 }
 k.hitBox(id,f.center,f.az,w,ht,.477,h+ht*.5)
}
function mosaic(k,f,x,z,y,w,h,rows){
 const q=k.draw(f),pitch=h/rows;
 for(let j=1;j<rows;j++)q(x,z,y-h/2+pitch*j,w,.008,.012,'#b4b2a8',k.fine);
 const count=Math.round(w/pitch);
 for(let j=1;j<count;j++)q(x+w*(j/count-.5),z,y,.009,h,.011,'#b9b7ae',k.fine)
}
function north(k,art){
 const f=fieldDoor,q=k.draw(f),w=13.152;
 const tiled=(x,z,y,a,b,d)=>{
   q(x,z,y,a,b,d,'#ecebe4',k.stone);
   mosaic(k,f,x,z+d/2+.003,y,a,b,Math.ceil(b/.145))
 };
 for(const s of [-1,1]){
   tiled(s*5.913,2.078,2.359,1.073,4.688,4.171);
   tiled(s*4.037,.132,2.311,2.711,4.598,.308);
   k.reveal(f,s*3.919,.334,2.193,1.357,2.011,k.glass,'#486173',3,grey);
   q(s*4.128,3.113,.267,2.581,.434,2.268,'#b4b1a9',k.stone)
 }
 tiled(0,2.047,5.198,w,1.544,4.444);
 q(0,2.047,5.991,w+.113,.092,4.566,'#bbbeb7');
 for(let i=-2;i<=2;i++)q(i*2.262,2.819,4.419,.289,.044,.211,'#f8f0d0',k.glowing);
 // Individually spaced blue characters with the joint kept at the centre.
 const motto='信息通达天下软件兼容世界';
 for(let j=0;j<motto.length;j++){
   const x=(j-5.5)*.959+(j>=6?.239:-.239);
   art.sign(f,x,4.306,5.209,.94,.998,motto[j],blue,undefined,122)
 }
 q(3.641,.358,2.334,1.117,.491,.083,'#236083');
 art.sign(f,3.641,.412,2.334,1.088,.468,'科技实验大楼','#edf1f4','#236083',137);
 const t=k.draw(westEntry);
 t(0,-.01,1.657,3.203,3.299,.336,chalk,k.stone);
 t(1.318,.209,1.651,.551,.33,.062,'#4587ad');
 art.sign(westEntry,1.318,.255,1.642,.521,.296,'实验室',chalk,'#367195',153);
 t(-1.251,.177,1.667,.252,.351,.087,'#455052')
}

function south(k,art){
 const f=institute,q=k.draw(f);
 q(0,.054,2.694,14.524,5.335,.426,'#c6c1b5',k.stone);
 q(0,.224,2.281,8.638,4.429,.128,'#5b544b',k.stone);
 for(const s of [-1,1]){
   for(const z of [1.401,4.69]){
     q(s*5.479,z,2.52,.817,4.977,.817,'#e1d9c4',k.stone);
     q(s*5.479,z,4.661,1.023,.457,1.01,grey,k.stone);
     q(s*5.479,z,.341,.913,.661,.923,'#a5a195',k.stone)
   }
   q(s*3.449,.298,2.393,.608,3.528,.136,'#817d73',k.stone);
   q(s*5.327,.244,2.053,1.776,2.361,.275,'#586461',k.glass)
 }
 q(0,2.316,5.161,14.722,1.433,4.874,chalk);
 q(0,4.623,5.141,13.111,1.649,1.811,'#d3d7d6',k.stone);
 q(0,5.063,5.071,9.925,2.011,2.466,'#f4f4ee');
 for(const i of [-1,1]){
   q(i*4.968,5.134,5.063,.039,2.027,2.421,'#48535c');
   q(i*6.576,4.623,5.141,.043,1.653,1.867,alloy)
 }
 q(0,6.261,5.088,9.933,1.944,.153,'#f2f2ee');
 art.face(f,0,6.348,5.072,9.873,1.929,(c,w,h,t)=>{
   c.fillStyle='#f5f5f0';c.fillRect(0,0,w,h);
   const p=w*.099,r=h*.399,m=h*.51;
   const ring=(rr,col)=>{c.fillStyle=col;c.beginPath();c.arc(p,m,rr*r,0,Math.PI*2);c.fill()};
   ring(1,'#193455');ring(.935,'#f6f8f3');ring(.76,'#163860');ring(.678,'#e6e9ed');
   c.save();c.translate(p,m);c.rotate(-.444);
   for(let i=0;i<3;i++)for(let j=0;j<3;j++){
     c.fillStyle=i+j<2?'#aa3c38':'#3e6a90';
     c.fillRect((i-1.458)*r*.3,(j-1.384)*r*.3,.264*r,.263*r)
   }
   c.restore();
   const xx=w*.581;
   t('信息与软件工程学院',xx,h*.319,h*.413,'#1b315b',w*.779);
   t('（示范性软件学院）',xx,h*.61,h*.213,'#182e50',w*.563);
   t('SCHOOL OF INFORMATION AND SOFTWARE ENGINEERING',xx,h*.818,h*.111,black,w*.765,'Arial')
 },102);
 for(let i=-2;i<=2;i++){
   const x=i*1.799;
   q(x,2.103,4.383,.183,.063,.177,'#fff8d8',k.glowing);
   q(x,5.163,4.052,.148,.044,.159,'#fef4dd',k.glowing)
 }
 q(-3.794,.39,2.486,.533,2.866,.113,paperColor);
 art.face(f,-3.794,.462,2.473,.502,2.75,(c,w,h,t)=>{
   const a='国家示范性软件学院';
   for(let j=0;j<a.length;j++)t(a[j],w/2,h*(j+.5)/a.length,h*.098,'#202833',w*.82,serif)
 },129);
 q(-1.698,.236,17.107,2.087,22.397,.629,'#e7e3d4',k.stone);
 const gold='科技实验大楼';
 for(let i=0;i<gold.length;i++)art.sign(f,-1.698,.576,14.089-1.38*i,1.231,1.329,gold[i],'#987533',undefined,98,undefined,serif);
 for(const x of [-11.91,7.904])for(let j=0;j<3;j++)q(x,.366,9.426+3.827*j,.854,.549,.569,'#dbddd8',k.stone)
}
const paperColor='#f6f4ec';
function planter(k,f){
 const q=k.draw(f);
 q(0,0,.311,5.35,.572,3.962,'#deddd6',k.stone);
 q(0,0,.617,5.473,.133,4.067,'#ecece0',k.stone);
 for(let i=0;i<4;i++)mosaic(k,offset(f,0,0,i*Math.PI/2),0,i%2?2.68:1.986,.314,i%2?3.962:5.35,.563,4);
 q(0,0,.676,5.186,.11,3.798,'#665a46');
 for(let side=0;side<4;side++){
   const p=offset(f,0,0,side*Math.PI/2),n=side%2?5:7;
   for(let j=0;j<n;j++)k.oval(p,(j+.5-n*.5)*.617,side%2?2.046:1.424,.861,.53,.431+.031*(j%3),.499,
     ['#495e29','#485c2b','#526835'][j%3],k.shrubs)
 }
 q(0,0,1.577,.396,1.778,.396,'#725640',k.caps);
 for(let i=0;i<11;i++)q(0,0,1.277+i*.112,.433,.043,.433,'#58422b',k.caps);
 for(let i=0;i<28;i++){
   const a=offset(f,0,0,i*2.4),r=1.337+Math.sin(i*8.153)*.32;
   const v=(t,x)=>k.pt(a.at(t*r,x),2.236+Math.sin(t*2.84)*.481+(i%3-1)*t*.872);
   const color=['#395b43','#2e5540','#42644a','#2c5137'][i%4];
   for(let j=0;j<5;j++){
     const t=j*.2,b=(j+1)*.2,w=(1-.72*t)*.177;
     k.quad(v(t,-w),v(t,w),v(b,w*.771),v(b,-w*.771),color);
     k.rod(a,[t*r,0,v(t,0)[1]],[b*r,0,v(b,0)[1]],.017,'#82905f',k.cables)
   }
 }
}

function fourthCourt(k,art){
 const f=linkAxis,q=k.draw(f),half=f.len/2;
 for(let i=0;i<3;i++){
   const y=3.93*(i+1);
   q(0,0,y-.174,f.len+.248,.363,4.19,'#c5c3b9',k.stone);
   for(const s of [-1,1]){
     q(0,s*2.051,y+.523,f.len+.13,1.222,.182,chalk,k.stone);
     q(0,s*2.053,y+1.144,f.len+.171,.088,.243,'#afa99a',k.stone)
   }
   if(i<2)q(0,0,y+.046,f.len,.084,3.936,'#978f81')
 }
 for(const s of [-1,1])for(const j of [-1,1]){
   q((half-.321)*s,1.737*j,6.161,.552,12.326,.49,'#d9d5cb',k.stone)
 }
 for(const x of [-2.74,0,2.74])q(x,0,3.542,.461,.066,1.121,'#fffce5',k.glowing);
 const b=grid(-34.138,5.121,Math.PI-.00512),p=k.draw(b);
 p(0,1.142,3.863,21.333,.512,2.657,'#dcdcd2',k.stone);
 p(0,2.463,4.262,21.367,1.101,.196,chalk,k.stone);
 p(0,2.439,4.816,21.434,.067,.311,'#aba89e');
 for(const x of [-43.749,-40.473,-37.206,-33.94,-30.67,-24.14]){
   const t=k.draw(grid(x,7.19));
   t(0,0,1.844,.394,3.659,.394,'#dadbd4',k.stone);
   t(0,0,.399,.442,.769,.44,'#96938b')
 }
 const d=k.draw(back);
 d(0,-.011,1.981,3.043,3.517,.353,'#f1f1ed',k.stone);
 d(-1.349,.193,1.643,.344,.443,.14,'#898d86');
 art.sign(back,1.297,.19,2.348,.423,.277,'四教',paperColor,'#2c627f',135);
 for(const f of cooling){
   const a=k.draw(f);
   for(let j=0;j<3;j++){
     const y=j*.871+.545;
     a(0,0,y,.836,.754,.946,'#c4c9c5');
     a(0,.478,y,.716,.681,.049,'#666f6b');
     k.rod(f,[0,.51,y],[0,.54,y],.544,'#4b514b');
     for(let u=-4;u<=4;u++)a(.071*u,.577,y,.022,.649,.025,'#a5aba6',k.fine);
     for(const s of [-1,1])a(s*.389,0,y,.051,.874,.91,'#6b6961',k.bars)
   }
 }
 for(const [x,w] of [[-5.061,10.49],[14.49,6.073]]){
   const q=k.draw(quadFace);
   q(x,3.441,.345,w,.63,.822,'#b3afa6',k.stone);
   q(x,3.441,.668,w+.059,.084,.881,'#dad7ca',k.stone);
   const n=Math.ceil(w/.769);
   for(let j=0;j<n;j++)k.oval(quadFace,x+((j+.5)/n-.5)*w,3.44,.861,.571,.381,.39,j%2?'#496036':'#536331',k.shrubs)
 }
 for(const [i,d] of teachingEntries.entries()){
   const a=k.draw(d);
   a(1.415,.247,2.214,.603,.378,.052,'#497193');
   art.sign(d,1.415,.281,2.222,.588,.362,'第四教学楼',paperColor,'#37698d',157)
 }
 art.sign(quadFace,-10.347,2.922,4.475,6.214,.814,'第四教学楼','#705c4e',undefined,113,undefined,serif)
}

export function campusCollege(k){
 const art=plaques(k);
 for(const door of quad.doors)glazing(k,door);
 north(k,art);south(k,art);fourthCourt(k,art);
 for(const p of palms)planter(k,p);
 for(const f of receptacles)sortBins(k,art,f,3,.727);
 const q=k.draw(speedHump);
 for(let i=-6;i<=6;i++){
   q(i*.677,0,.073,.669,.069,.43,i%2?'#424644':'#dac264',k.bars);
   q(i*.677,0,.102,.659,.031,.254,i%2?'#494c4b':'#e7c366',k.bars)
 }
 art.flush()
}
