import {grid,site,offset,frame,axis} from './north-grid.js';
import {counterLine,entryY as y,diningWalls,frontDoors,stripeDoor,diningTables,diningPillars,stalls,drinkCases} from './video-rooms.js';
import {plaques,interiorBatch} from './video-kit.js';

const ink='#192338',milk='#f9f8ee',blue='#304f98',silver='#bac3c2',onyx='#24262c',cream='#ede4cb';
function benchSets(k){
 const {draw,props}=k;
 for(const [u,v] of diningTables){
   const f=grid(u,v),q=draw(f),shade=(Math.round(10*(u+v))%3)?blue:'#3558a5';
   q(0,0,y+.754,.818,.05,1.398,'#faf8f0',props);
   q(0,0,y+.717,.81,.028,1.384,'#45494c',props);
   q(0,0,y+.201,.07,.087,1.04,onyx,props);
   for(const dir of [-1,1]){
     q(0,.429*dir,y+.188,1.307,.092,.075,onyx,props);
     for(const s of [-1,1]){
       const x=.628*s,z=.357*dir;
       q(x,z,y+.217,.072,.431,.076,onyx,props);
       q(x,z,y+.423,.415,.064,.43,shade,props);
       q(x+s*.182,z,y+.566,.066,.296,.43,shade,props);
       q(x+s*.168,z,y+.716,.076,.052,.391,shade,props);
       k.incline(f,s>0?-.335:-.021,s>0?.021:.335,dir*.429,s>0?y+.693:y+.218,s>0?y+.218:y+.693,.064,.064,onyx,props)
     }
   }
 }
 for(const [u,v] of diningPillars){
   const f=grid(u,v),q=draw(f);
   q(0,0,2.31,.599,3.854,.599,'#f5f4ee',props);
   q(0,0,1.042,.617,1.29,.617,'#d4ceb9',props);
   q(0,0,.49,.639,.187,.639,onyx,props);
   q(0,0,1.69,.632,.032,.635,ink,props);
   if(v===142.67&&u<167){
     q(0,-.41,3.687,.071,1.181,.078,onyx,props);
     q(0,-.461,3.044,1.228,.748,.09,'#1a2027',props);
     q(0,-.514,3.05,1.147,.671,.025,'#354253',props)
   }else if(u>137&&v!==129.66){
     q(0,.304,2.284,.41,.572,.018,'#e8d48a',props);
     for(let j=0;j<5;j++)q(0,.319,2.44-j*.066,j?.32:.238,.023,.014,j?'#7e7854':'#b6442b',k.trims)
   }
 }
 const rope=grid(170,130.11);
 for(const z of [0,-3.04,-6.1,-9.09]){
   const q=draw(rope);
   q(0,z,y+.043,.306,.074,.306,'#4b4b52',k.caps);
   q(0,z,y+.478,.047,.942,.047,silver,k.caps);
   q(0,z,y+.949,.091,.102,.091,'#a6432b',k.caps)
 }
 for(let j=0;j<3;j++){
   const a=-3.033*j;
   for(const dir of [0,1])k.rod(rope,[0,a-dir*1.515,y+.94-dir*.139],[0,a-(dir+1)*1.515,y+.8+dir*.139],.03,'#b13c24')
 }
}

function servingLine(k,art){
 const {props,trims}=k;
 for(const {f,name,n,tint} of stalls){
   const q=k.draw(f),w=f.len-.015;
   const put=(x,z,h,a,b,c,col,batch=props)=>q(x,z,y+h,a,b,c,col,batch);
   put(0,-.49,1.96,w,3.914,.09,'#c6bfae');
   put(0,0,.46,w,.919,.883,cream);
   put(0,.46,.095,w,.181,.061,onyx);
   put(0,.015,.946,w+.014,.069,1.05,'#48494b');
   put(0,.462,3.32,w,.253,.087,'#203e78');
   put(0,.081,3.617,w,.526,.793,milk);
   put(0,.107,2.754,w,.974,.647,n===0?'#47382d':blue);
   put(0,.44,2.747,w-.026,.936,.05,tint,k.neon);
   const col=n===9?'#482b23':n===2||n===1||n===8||!n?'#fffdf3':'#b57826';
   art.face(f,0,.478,y+2.756,w-.03,.924,(c,W,H,t)=>{
     c.fillStyle=tint;c.fillRect(0,0,W,H);
     c.fillStyle=n===8?'#e6f3ec':n===1?'#355889':n===9?'#723020':'#efc024';
     c.fillRect(0,.873*H,W,.127*H);
     for(let i=0;i<2;i++){
       const x=W*(i?.917:.083),r=Math.min(H*.327,W*.072);
       c.fillStyle='#f8f6ed';c.beginPath();c.arc(x,H*.452,r*1.14,0,7);c.fill();
       for(let j=0;j<39;j++){
         c.fillStyle=['#663a20','#bc612e','#d99131','#9d3a23','#ffdd76','#6a963f'][(j+i+n)%6];
         c.beginPath();c.arc(x+Math.cos(j*8)*r*Math.sqrt(j/45),H*.45+Math.sin(j*8)*r*Math.sqrt(j/45),r*.18,0,7);c.fill()
       }
     }
     t(name,W*.5,H*.478,H*.618,col,W*.654,'"KaiTi","STKaiti","Microsoft YaHei",serif')
   },103);
   if(n){
     put(-w/2+.404,.424,3.422,.425,.377,.161,milk);
     art.sign(f,-w/2+.404,.52,y+3.424,.38,.325,String(n),ink,milk,162)
   }
   const count=Math.max(2,Math.round(w/1.37)),b=w/count;
   for(let i=0;i<count;i++){
     const x=(i+.5)*b-w/2;
     put(x,.356,1.942,b-.043,.59,.062,'#758282');
     put(x,.396,1.945,b-.117,.466,.042,'#aeb9b6');
     put(x-b/2+.029,.365,1.624,.069,1.353,.157,silver);
     put(x,.391,1.67,b-.007,.064,.147,silver);
     put(x,-.193,1.449,b-.176,.817,.055,'#727d80');
     put(x,-.14,1.367,b*.82,.384,.051,'#525454');
     put(x,.301,2.225,b-.25,.046,.133,'#fffbe2',k.neon);
     for(let j=-1;j<=1;j++){
       const price=['#6d7e52','#8e4731','#dc9641','#b96938','#d3b557','#d5c496'][(i+n*2+j+9)%6];
       put(x+j*b*.26,.135,1.016,b*.241,.07,.389,'#bdc1b8');
       put(x+j*b*.26,.136,1.061,b*.211,.056,.348,price,trims);
       for(let l=0;l<3;l++)put(x+j*b*.26,.168+l*.058,1.097,b*.141,.028,.024,l===1?'#6d843f':'#dbab65',trims)
     }
     put(x+b*.27,.429,1.127,.056,.363,.055,'#292934');
     put(x+b*.27,.413,1.321,.263,.177,.109,ink);
     put(x+b*.27,.483,1.33,.212,.125,.013,'#5b99cc',k.neon);
     if(i%2===1){
       put(x,.458,2.008,.72,.369,.014,'#fff7dd',trims);
       for(let l=0;l<4;l++)put(x,.477,2.133-.08*l,.54,.022,.016,l?'#7d7f79':'#a84324',trims)
     }
   }
   put(w/2-.029,.36,1.62,.062,1.338,.16,silver)
 }
}

function sideRoom(k,art){
 const {props,trims}=k;
 for(const [i,[u,v]] of drinkCases.entries()){
   const f=grid(u,v),q=k.draw(f);
   const col=['#dba443','#225193','#8b2831'][i];
   q(0,0,y+1.123,1.107,2.247,1.07,col,props);
   q(0,.551,y+1.073,.961,1.615,.056,'#25373f',props);
   for(let j=0;j<5;j++){
     const h=y+.286+j*.314;
     q(0,.596,h,.927,.032,.168,silver,props);
     for(let a=-3;a<=3;a++){
       const x=a*.126,c=['#efe6bb','#a3c8c8','#479566','#e7a032','#ad3936','#435589'][(a+j+i+3)%6];
       q(x,.591,h+.12,.095,.217,.099,c,trims);
       q(x,.651,h+.118,.086,.061,.018,'#efeee9',trims);
       q(x,.591,h+.244,.048,.046,.058,c,trims)
     }
   }
   for(const z of [-1,1]){
     q(0,z*.694,y+1.079,.961,1.63,.024,'#c3ddeb',k.clear);
     q(.426,z*.71,y+1.136,.027,.45,.047,silver,props)
   }
   art.sign(f,0,.561,y+2.065,1.052,.265,['茶饮','冷 饮','农夫山泉'][i],milk,col,155);
   for(let j=0;j<3;j++)q(0,.566,y+.054+j*.068,.83,.027,.044,'#353436',trims)
 }
 const wall=grid(144.95,158.69,-Math.PI/2),q=k.draw(wall);
 for(const [x,w] of [[-4,6.9],[4.57,8.1]]){
   q(x,.141,2.41,w,1.566,.093,'#c2d5e9',props);
   for(const z of [-1,1])q(x+z*w/2,.193,2.408,.057,1.63,.053,'#687484',props)
 }
 art.face(wall,-4,.207,2.412,6.74,1.44,(c,W,H,t)=>{
   c.fillStyle='#f6efe2';c.fillRect(0,0,W,H);
   t('珍惜粮食    文明用餐',W*.5,H*.318,H*.29,'#80402d',W*.81);
   c.fillStyle='#d6ad83';
   for(let j=0;j<70;j++)c.fillRect(W*j/70,H*.94,W/72,-H*(.11+.115*Math.sin(j*8)+.175*Math.abs(Math.cos(j*3))))
 });
 const back=grid(133.51,169.81),a=k.draw(back);
 a(0,0,2.423,4.937,1.852,.089,onyx,props);
 art.face(back,0,.063,2.423,4.776,1.723,(c,W,H)=>{
   c.fillStyle='#dfded0';c.fillRect(0,0,W,H);
   for(let j=0;j<4;j++){
     c.fillStyle=['#acb6ac','#718580','#526664','#374846'][j];
     c.beginPath();c.moveTo(0,H);
     for(let i=0;i<=W;i++)c.lineTo(i,H*(.39+j*.154+.135*Math.sin(i*.025+j)*Math.sin(i*.0077+3)+.018*Math.sin(i*.74)));
     c.lineTo(W,H);c.fill()
   }
 });
 art.sign(grid(142.4,169.93),0,.015,3.27,1.033,.31,'安全出口','#f9fff4','#238569',187);
 // Shallow tiled wall returns around the drinks island.
 a(0,.001,3.583,5.17,.243,.117,'#344777',props)
}

function hallSkin(k,doors){
 const {draw,props,trims}=k;
 const room=grid(158.11,148.55),q=draw(room);
 q(0,0,y/2,59.32,y,43.1,'#b9b5ac',props);
 q(0,0,4.338,59.32,.156,43.1,'#dedecf',props);
 for(let u=130.96;u<171.28;u+=3.88)for(let v=129.57;v<170;v+=3.65){
   if(u>145&&v>148)continue;
   const a=draw(grid(u,v));
   a(0,0,4.236,1.426,.045,.529,'#fcfff6',k.neon);
   a(0,0,4.193,1.329,.025,.418,'#fffefa',k.neon);
   if(((u+v)|0)%5===0)for(let i=0;i<7;i++)a(1.37,.53+i*.084,4.234,.523,.023,.041,'#808585',trims)
 }
 for(const {f,material} of diningWalls){
   const q=draw(f),w=f.len,s=material==='rear'||material==='glass';
   if(s){
     const clear=material==='rear'&&w>8;
     const n=Math.ceil(w/1.51);
     for(let i=0;i<n;i++){
       const x=(i+.5)*w/n-w*.5,solid=clear&&(i<2||i>=n-1);
       q(x,0,2.29,w/n-.025,3.81,.061,solid?cream:'#b8cfd4',solid?props:k.clear);
       q(x-w/(2*n)+.02,0,2.291,.071,3.821,.133,silver,props)
     }
     for(const h of [.507,1.04,2.962,4.205])q(0,0,h,w,h===.507?.219:.087,.159,silver,props)
   }else{
     q(0,0,2.33,w,3.88,.166,milk,props);
     q(0,0,1.065,w-.037,1.35,.201,cream,props);
     q(0,0,.484,w-.042,.173,.243,onyx,props);
     q(0,0,1.685,w-.025,.045,.252,'#453d35',props);
     q(0,0,3.71,w-.034,.214,.223,'#2c4276',props)
   }
 }
 for(const {u,w} of [...frontDoors,stripeDoor]){
   const rear=u===stripeDoor.u,door=grid(u,rear?170.1:127,rear?Math.PI:0);
   const a=draw(door),h=rear?2.295:2.641;
   if(rear){
     const r=1.18,t=1.55;
     a(0,(t-r)/2,y*.5,w+.58,y,t-r,'#908f8a',k.stone);
     for(let i=0;i<3;i++){
       const v=t-(i+.5)*r/3,H=(i+1)*y/3;
       a(0,v,H/2,w+.58,H,r/3,'#a8a59d',k.stone);
       a(0,v+.125,H+.005,w+.49,.01,.038,'#736f64',k.fine)
     }
   }
   a(0,0,y+h+.105,w,.219,.216,silver,props);
   a(0,0,(4.268+h+y+.215)/2,w,4.268-h-y-.215,.119,rear?cream:'#95acb3',rear?props:k.glass);
   for(const s of [-1,1])a(s*(w/2-.04),0,2.319,.114,3.86,.207,silver,props);
   const n=rear?1:3;
   for(let i=0;i<n;i++){
     const x=(i+.5-n*.5)*w/n;
     a(x,-.144,y+h+.145,w/n-.074,.267,.39,'#e2e5df',props);
     a(x,-.279,y+h-.005,w/n-.174,.031,.192,'#6d7978',props)
   }
   doors.door(door,w-.092,y,h,rear?'curtain':'glass')
 }
 // Close the unfilmed kitchen, without a wall across the small dining hall.
 for(const [u,v,w,d] of [[(187.75+counterLine+.49)/2,148.55,187.75-counterLine-.49,42.94],[158.76,159.58,27.62,20.98]])
   draw(grid(u,v))(0,0,2.319,w,3.79,d,'#d2bd91',props)
}

export function fengHall(k,doors){
 const art=plaques(k),room=interiorBatch(k,'feng'),kit={...k,...room};
 hallSkin(kit,doors);benchSets(kit);servingLine(kit,art);sideRoom(kit,art);
 art.flush();room.finish()
}
