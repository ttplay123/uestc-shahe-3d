import {poolParking,cornerSign} from './racket-plan.js';
import {carParks} from './garage-layout.js';
import {offset} from './north-grid.js';

const pale='#ced2d1',steel='#444e55',white='#eceeea',red='#bd322a',ink='#282d34',amber='#edbb35';
function attendant(k,f,booth){
 const b=k.draw(offset(f,...booth));
 b(0,0,.105,2.95,.175,2.923,'#a5a5a1',k.stone);
 b(0,0,.527,2.47,.863,2.61,steel);
 b(0,0,1.767,2.404,1.62,2.567,'#486475',k.glass);
 b(0,0,2.634,2.695,.179,2.87,'#59646b');
 b(0,0,2.759,2.906,.092,3.04,'#3a464c');
 for(const sign of [-1,1]){
   for(const z of [-1.27,0,1.27])b(sign*1.209,z,1.726,.065,1.689,.067,pale);
   b(sign*.413,1.286,1.722,.069,1.665,.065,pale);
   for(const h of [.988,2.272]){
     b(sign*1.211,0,h,.065,.06,2.621,pale);
     b(0,sign*1.298,h,2.49,.056,.059,pale)
   }
   b(0,sign*1.373,2.523,1.55,.052,.063,'#f4fcfa',k.glowing)
 }
 for(let j=-4;j<=4;j++)b(j*.312,1.456,.103,.31,.113,.052,j%2?amber:ink)
}
function screen(k,f,x){
 const b=k.draw(f);
 b(x,1.606,.107,.924,.188,3.087,'#797976',k.stone);
 b(x,.845,1.536,.931,2.738,.278,'#253645');
 b(x,.997,1.661,.826,1.284,.077,'#3d1615',k.matte);
 k.label('P  地下车库',f.at(x,1.003),f.az,.838,.179,2.607,'#f3f1dd','#25517a');
 for(let l=0;l<2;l++){
   const y=1.92-l*.552;
   // Reproduce the two LED rows visible in the photo. These are painted
   // scenery, not a live data feed or a promise of parking availability.
   const digits=l?'339':'026';
   for(let i=0;i<3;i++){
     const u=x+.234*(i-1),code=[63,6,91,79,102,109,125,7,127,111][+digits[i]];
     for(let j=0;j<7;j++){
       const flat=j%3===0,X=[0,1,1,0,-1,-1,0][j],Y=[2,1,-1,-2,-1,1,0][j];
       b(u+X*.084,1.045,y+Y*.102,flat?.152:.031,flat?.029:.173,.024,code&(1<<j)?'#ff4629':'#642119',k.neon)
     }
   }
 }
 b(x,1.003,.549,.773,.383,.069,'#9d2821');
 const sign=offset(f,x,1.09);
 k.label('限高 2 m',sign.center,sign.az,.689,.169,.555,white,null);
 for(const s of [-1,1]){
   b(x+s*.372,.221,.765,.167,1.441,.329,steel);
   b(x+s*.372,.224,1.474,.231,.11,.391,'#bf412f')
 }
}
function parking(k,car){
 const {f,width:w,len:L,name,start:a,radius:r,fall,island,booth}=car;
 const {draw,stone,incline,clear,glass,rod,pt,quad,stainless,fine,bars}=k;
 const q=draw(f),slope=offset(f,0,0,-Math.PI/2);
 const short=name==='corner',garden=name==='garden';
 const ramp=t=>.041-fall*(a-t)/(L+a);
 // The slope is continuous across the entrance. The vertical kerb walls
 // are below, not painted onto the street or visible through the ground.
 incline(slope,-L,a+.016,0,ramp(-L)-.118,.041-.115,.23,2*r+.028,'#434847');
 for(const s of [-1,1]){
   const x=(w*.5-.11)*s;
   q(x,-L*.5,.626-fall/2,.23,1.252+fall,L,'#b1b3ab',stone);
   q(x,-L*.5,1.27,.242,.098,L+.05,steel);
   q(x,-L*.5,1.985,.055,1.41,L,'#7195a7',clear);
   const wallX=(r-.022)*s;
   incline(slope,-L,a,-wallX,ramp(-L)+.968,1.01,.423,.047,amber);
   for(let t=a-.43;t> -L+.433;t-=.468){
     const h=ramp(t)+.95;
     for(const i of [-1,1])rod(f,[wallX,t-.127,h+.052],[wallX,t+.059,h+i*.199],.036,ink,bars,.121)
   }
   for(let j=0;j<=8;j++)q(x,-L*j/8,2.024,.141,1.686,.122,pale);
   if(!short)incline(slope,-L,a,-s*(r-.409),ramp(-L)+.008,.049,.012,.114,white);
   if(!short){
     // Two direction arrows. Facing into the ramp, the right-hand
     // carriageway is positive x. Facing back out, it is negative x.
     const X=s*r*.54,z=1.923;
     q(X,z+s*.318,.055,.147,.012,1.553,white);
     const vertex=(u,v)=>pt(f.at(X+u,z+v*s),.064);
     k.tri(vertex(-.378,-.399),vertex(.378,-.399),vertex(0,-1.285),white)
   }
 }
 q(0,-L-.043,(2.84-fall)*.5,w+.12,fall+2.86,.144,'#151d23');
 for(let i=0;i<5;i++)q(0,-L+.056,.276-.25*i,w-.69,.055,.053,'#2c3538');
 for(let z=a-.54;z>-L;z-=.618)q(0,z,ramp(z)+.003,2*r-.914,.013,.043,'#585d5b',fine);
 // Transparent steel and glass canopy. The garden one has a shallow ridge.
 const count=Math.max(4,Math.round(L/2.61)),eave=short?2.859:2.984;
 for(let i=0;i<=count;i++){
   const z=-L*i/count;
   for(const s of [-1,1]){
     const x=(w/2-.084)*s;
     q(x,z,1.46,.127,2.972,.136,pale);
     rod(f,[s*.006,z,eave+(garden?.738:.137)],[x,z,eave],.118,pale,bars,.15);
     if(i%2===0)q(x-s*.147,z,2.385,.215,.141,.086,'#eef5e5',k.neon)
   }
   q(0,z,eave-.075,w,.135,.135,'#b3b9b9');
   if(i%2===1)q(0,z,eave-.175,1.28,.066,.088,'#faf6ec',k.neon)
 }
 for(let i=-4;i<=4;i++){
   const roof=(i,z)=>pt(f.at(w*i/8,z),eave+.074+(1-Math.abs(i)/4)*(garden?.738:.137));
   const y=eave+.08+(1-Math.abs(i)/4)*(garden?.738:.137);
   q(w*i/8,-L/2,y,.056,.104,L+.256,pale);
   if(i<4){
     if(garden)quad(roof(i,.06),roof(i,-L),roof(i+1,-L),roof(i+1,.06),i%2?'#839b9e':'#90a5a8');
     else q((i+.5)*w/8,-L*.5,y,w/8-.015,.036,L+.07,'#718d97',clear)
   }
 }
 if(booth)attendant(k,f,booth);
 if(garden){
   // Booth on the island. The separate rate display and public notice
   // board stand to its left when looking down the ramp.
   q(island,1.628,.114,1.416,.205,3.04,'#929794',stone);
   q(island,1.441,.693,1.267,1.043,1.729,'#b8b6a5',stone);
   q(island,1.441,1.814,1.237,1.259,1.705,'#6b8182',glass);
   for(const s of [-1,1]){
     q(island+s*.609,1.441,1.817,.055,1.287,.055,pale);
     q(island,1.441+s*.843,1.818,.056,1.31,.055,pale);
     for(const t of [-1,1])q(island+s*.621,1.44+t*.854,1.816,.071,1.307,.073,pale)
   }
   q(island,1.452,2.542,1.518,.173,1.949,'#d5d2bd');
   q(island,2.299,2.465,1.163,.067,.15,'#fff0cb',k.glowing);
   screen(k,offset(poolParking,0,-.854),0)
 }
 if(short)screen(k,offset(cornerSign,0,-.854),0);
 const pivot=short?3.36:island,z=short?.174:.141;
 q(pivot,z,.723,.326,1.446,.441,steel);
 q(pivot,z+.244,1.205,.224,.167,.063,'#506f7c',glass);
 if(short){
   for(let i=0;i<13;i++)q(3.12-i*.454,z,1.038,.454,.151,.087,i%2?red:white);
 }else{
   q(pivot,z,2.706,.082,3.057,.056,white);
   for(let j=0;j<5;j++)q(pivot,z,1.644+.552*j,.089,.269,.064,red)
 }
 const corner=short?0:-w*.246;
 q(corner,-1.18,2.367,short?5.598:2.998,.608,.119,'#20405a');
 k.label('P   入口   限高 2m',f.at(corner,-1.093),f.az,short?5.25:2.923,short?.425:.331,2.355,white);
 for(let j=0;j<14;j++){
   const x=(j-6.5)*(w-.362)/14;
   q(x,a+.071,.069,(w-.36)/14,.067,.125,j%2?amber:ink)
 }
}
export function garages(k){for(const park of carParks)parking(k,park)}
