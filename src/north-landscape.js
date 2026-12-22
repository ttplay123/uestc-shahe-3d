import {curbBins,noticeStrip} from './stand-layout.js';
import {site,span,grid,frame,axis,gates,offset,stand} from './north-grid.js';
import {groves,planters,hedges,balls,benches,northLights,boards,northFences} from './north-land-plan.js';
import {frames} from './field-plan.js';
import {gymFace} from './west-layout.js';

function streetFurniture(k){
 const {draw,oval,rod,posts,glowing,lights,bars,fine,stone,label,bench}=k;
 // The low stone cap belongs to the hedge, with no seats in front.
 const curb=span(site(8.45,213.8),site(25.96,213.6)),lip=draw(curb);
 lip(0,0,.144,curb.len,.218,.36,'#777772',stone);
 for(let i=0;i<17;i++)lip(curb.len*((i+.5)/17-.5),0,.281,curb.len/17-.009,.068,.397,'#a5a59d',stone);
 // Back-to-back dark panels behind the short railing, with a tree in
 // the middle. The printed faces and weather hoods face the road.
 const board=draw(noticeStrip);
 for(const x of [-1.773,1.773]){
   for(const sign of [-1,1])board(x+sign*.833,0,1.24,.089,2.409,.124,'#243036',bars);
   board(x,0,1.439,1.656,1.28,.114,'#253234',bars);
   board(x,.066,1.44,1.567,1.168,.032,'#d0d9d9',k.matte);
   board(x,.089,1.909,1.556,.195,.024,'#255982',bars);
   board(x,0,2.293,1.782,.205,.119,'#24343b');
   board(x,.094,2.463,1.981,.074,.613,'#344144');
   board(x,.246,2.407,1.337,.032,.085,'#dae4de',glowing);
   for(let j=-1;j<=1;j++){
     const a=x+j*.486;
     board(a,.086,1.478,.438,.491,.019,['#54868d','#8d7459','#59818e'][j+1],bars);
     for(let i=0;i<4;i++)board(a,.094,1.161-i*.059,.417-i%2*.068,.024,.017,'#455b61',fine)
   }
 }
 for(let i=-7;i<=7;i++)for(const z of [-.267,.269]){
   oval(noticeStrip,i*.36,z,.168,.293,.177+.038*Math.cos(i*3),.266,i%3?'#415731':'#546938',k.shrubs)
 }
 for(const [s,t] of curbBins){
   const q=draw(stand);
   q(s,-t,.362,.443,.638,.443,'#2365ab',posts);
   rod(stand,[s,-t,.656],[s,-t,.714],.485,'#3077c1',k.caps);
   rod(stand,[s,-t,.713],[s,-t,.721],.413,'#1b405d',k.caps);
   for(const d of [-1,1])q(s+d*.241,-t,.581,.063,.055,.155,'#21589b',bars)
 }
 for(const {p,r} of balls){
   const f=frame(p);
   draw(f)(0,0,.103,.521,.134,.521,'#aba79b',posts);
   oval(f,0,0,r+.105,r,r,r,'#c6c2b2')
 }
 for(const {f,back} of benches){
   if(back)bench(f,0,0,.05,f.len,true);
   else {
     const q=draw(f);
     for(const x of [-.44,0,.44])q(x*f.len,0,.239,.25,.39,.574,'#a6a296',stone);
     q(0,0,.412,f.len,.137,.61,'#4a4037');
     for(let j=-2;j<=2;j++)q(0,j*.123,.491,f.len,.052,.115,'#785b47',bars)
   }
 }
 for(const {f,height:h} of northLights){
   const q=draw(f);
   q(0,0,h*.5,.125,h,.125,'#768180',posts);
   q(0,0,.367,.176,.674,.176,'#34474b',posts);
   rod(f,[0,0,h-.44],[0,.52,h],.077,'#7d8280');
   q(0,.54,h,.144,.09,1.22,'#9fa5a6');
   q(0,1.1,h+.027,.412,.126,.784,'#d2d0c7');
   q(0,1.1,h-.063,.348,.061,.692,'#fff2c9',glowing);
   lights.push([...f.at(0,1.1),h-.12])
 }
 for(const {u,f,w} of boards){
   const q=draw(f);
   if(u===2.66){
     q(0,0,1.427,.516,2.8,.325,'#154e94');
     q(0,0,2.874,.536,.107,.343,'#38658e');
     q(0,0,2.769,.52,.15,.333,'#3385ec',glowing);
     q(0,.173,1.51,.275,.55,.045,'#d2d7da');
     q(0,.214,1.4,.122,.122,.048,'#bb3829');
     for(const s of [-1,1])label('EMERGENCY',f.at(-.196*s,.17*s),f.az+(s<0?Math.PI:0),.084,1.8,1.46,'#f5faff',null,'vertical');
     q(0,0,3.48,.075,1.24,.075,'#344a62');
     q(0,.326,4.11,.113,.128,.762,'#284058');
     q(0,.695,4.035,.252,.164,.35,'#d9d6ca',bars);
     oval(f,0,.695,3.952,.11,.092,.121,'#263c47');
     continue
   }
   const txt=u===41.82?'禁止驶入':u< -100?'五人制足球场':u<0?'第四教学楼':'主楼';
   q(0,0,1.117,.069,2.21,.069,'#6d7370',posts);
   q(0,0,2.13,w,.616,.094,'#e7ebea');
   q(0,0,2.129,w-.046,.569,.108,u===41.82?'#b63e2e':'#266089');
   label(txt,f.at(0,.062),f.az,w*.91,.216,2.156,'#eef3ee',null);
   q(0,0,.16,.222,.24,.211,'#9d998e',stone)
 }
 for(const {f} of northFences){
   const q=draw(f),n=Math.ceil(f.len/2.91),co='#e3e3db';
   for(let j=0;j<=n;j++){
     const x=f.len*(j/n-.5);
     q(x,0,.623,.071,1.21,.071,co);
     q(x,0,.117,.266,.154,.41,'#6e7376');
     q(x,0,1.15,.079,.091,.079,'#457495',bars)
   }
   for(const y of [.251,1.048])q(0,0,y,f.len,.055,.062,co);
   const m=Math.ceil(f.len/.177);
   for(let j=0;j<m;j++)q(f.len*((j+.5)/m-.5),0,.651,.029,.773,.037,co,fine)
 }
}

// The space between the gym road and the futsal fence is a planted
// embankment. Only the brick path around the back reaches the iron gate.
function planting(k){
 const {patch,quad,pt,draw,oval,shrubs,tuft,stone}=k;
 function hedge(a,b,w=.43,h=.62,base=0,flowers=false){
   const f=span(a,b),n=Math.ceil(f.len/Math.max(.67,w*1.25));
   const q=draw(f);q(0,0,base+h*.428,f.len,h*.72,w*.75,'#465031');
   for(let j=0;j<n;j++){
     const v=.97+.116*Math.sin(j*9.52),x=f.len*((j+.52)/n-.5);
     const tint=['#55602d','#4c5e32','#3b562b','#4f642f','#3e582d'][j%5];
     const args=[f,x,.022*Math.cos(x*9),base+h*.517,f.len/n*.808,h*.591*v,w*.594,tint];
     if(flowers&&j%3===0)tuft(...args,true);else oval(...args,shrubs)
   }
 }
 const berm=planters[2],mid=site(-121.5,-17.21);
 const upper=berm.map(([x,y])=>[x*.92+.08*mid[0],y*.52+.48*mid[1]]);
 patch(upper,.489,'#78804c');
 for(let j=0;j<berm.length;j++){
   const i=(j+1)%berm.length;
   quad(pt(berm[j],.105),pt(berm[i],.105),pt(upper[i],.489),pt(upper[j],.489),'#7d864d')
 }
 for(const {f,w,h,y,flowers} of hedges)hedge(f.at(-f.len/2,0),f.at(f.len/2,0),w,h,y,flowers);
 for(const f of frames){
   hedge(f.at(14.37,-9.11),f.at(14.37,-1.83),.721,.479);
   hedge(f.at(14.37,1.77),f.at(14.37,8.97),.721,.479)
 }
 for(const s of [-1,1])hedge(gates.A.at(3.08*s,-20.12),gates.A.at(3.08*s,-8.07),.65,.36);
 for(const x of [-27.66,27.44]){
   const f=offset(gymFace,x,6.88);
   const q=draw(f);
   q(0,0,.238,3.41,.376,3.14,'#817773',stone);
   q(0,0,.462,3.64,.114,3.29,'#b4aba1',stone);
   q(0,0,.553,3.32,.134,3.07,'#4d5236');
   for(let j=0;j<12;j++){
     const a=j*Math.PI/6;
     tuft(f,1.33*Math.cos(a),1.2*Math.sin(a),.729,.461,.327,.387,'#355930',j%2===1)
   }
   palm(k,f)
 }
 for(let i=0;i<groves.length;i++){
   const ring=groves[i],f=span(ring[0],ring[1]);
   if(i<2)hedge(f.at(-f.len/2+.6,.27),f.at(f.len/2-.6,.27),.62,.31)
 }
}
function palm(k,f){
 const {draw,posts,quad,pt}=k,q=draw(f);
 for(let j=0;j<8;j++)q(0,0,.912+j*.633,.47-j*.022,.649,.47-j*.022,j%2?'#786652':'#675b49',posts);
 for(let j=0;j<15;j++){
   const a=j*2.4,mid=1+j%3*.32;
   const leaf=(t,w)=>pt(f.at(t*mid*Math.cos(a)-w*Math.sin(a),t*mid*Math.sin(a)+w*Math.cos(a)),
     5.81+Math.sin(t*1.82)*.969+.32*(j%3)-t*t*.541-Math.abs(w)*.361);
   for(let n=0;n<6;n++){
     const t=n*.298,d=Math.sin(Math.PI*n/6)*.286,e=Math.sin(Math.PI*(n+1)/6)*.29;
     quad(leaf(t,-d),leaf(t,d),leaf(t+.297,e),leaf(t+.297,-e),j%2?'#426133':'#54723d')
   }
 }
}
function extraLines(k){
 const {segment,draw,bars}=k;
 const line=(a,b,w=.12,ink='#edeada')=>segment(site(...a),site(...b),.056,w,.016,ink,bars);
 function curve(a,b,c,w){
   let prev=a;
   for(let i=1;i<=18;i++){
     const t=i/18,m=1-t,p=a.map((v,j)=>v*m*m+2*t*m*b[j]+c[j]*t*t);
     line(prev,p,w);prev=p
   }
 }
 curve([19.08,175.12],[19.05,180.31],[15.36,184.42]);
 line([15.36,184.42],[3.36,199.77]);curve([3.36,199.77],[1.42,202.4],[-.2,201.36]);
 curve([26.57,175.15],[26.39,203.91],[30.31,204.14]);
 line([30.31,204.14],[36.28,204.15]);
 // Hatched exclusion zone at the fork. The painted boundary follows
 // the diagonal, clear of both through lanes and the garden kerb.
 line([18.36,188.2],[18.82,202.94],.155);
 line([18.36,188.2],[7.12,202.94],.155);
 line([7.12,202.94],[18.82,202.94],.155);
 for(let i=1;i<=11;i++){
   const t=i/12;
   line([18.36-11.24*t+.12,188.2+14.74*t],[18.36+.46*t-.12,188.2+13.01*t],.325)
 }
 line([5.29,211.83],[35.81,211.92]);
 curve([5.29,211.83],[1.42,211.85],[-3.25,220.59]);
 line([-3.25,220.59],[-17.84,246.8]);
 for(let j=0;j<7;j++){
   const t=j*5.96;
   line([-1.99-.47*t,214.54+.884*t],[-3.16-.47*t,216.73+.884*t],.13,'#e3b44d')
 }
 // Sweeping pedestrian guide line across the ginkgo square.
 for(let i=0;i<64;i++){
   const p=j=>[-72.38+j*.37,-110.12+Math.sin(j*.093-.82)*2.61];
   line(p(i),p(i+1),.107)
 }
 for(const x of [-41,-20,1,22,43]){
   const q=draw(grid(x,-99.94));q(0,0,.058,.87,.024,.37,'#4d5050');
   for(let i=-5;i<=5;i++)q(i*.074,0,.073,.028,.011,.35,'#929391',bars)
 }
}
export function landscape(kit){
 streetFurniture(kit);
 planting(kit);
 extraLines(kit)
}
