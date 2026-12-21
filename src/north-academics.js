import {third,fourth,software,gymPorch,gardenSeats,gardenArt} from './academic-plan.js';
import {site,span,grid,offset} from './north-grid.js';
import {windows} from './windows.js';
import {places} from './places.js';

const ivory='#deddd3',aluminium='#b0b8b8',charcoal='#3d474a';
function lectureBays(k){
 const {draw,bars,fine,stone,litPanes,glass}=k;
 // Discrete punched openings in square tile, rather than continuous
 // glazing. The geometry remains visible in the distant silhouette.
 let n=0;
 for(const {center,az,w,h,y,style,ground} of windows){
   if(style!=='limestone')continue;
   const q=draw({center,az}),on=(++n%6===0||n%17===0);
   q(0,.048,y,w,h,.082,on?'#899d9f':n%5?'#374550':'#597084',on?litPanes:glass);
   for(const s of [-1,1]){
     q(s*(w/2+.031),.098,y,.084,h+.127,.224,ivory,bars);
     q(s*(w/2-.025),.124,y,.044,h,.079,aluminium,fine)
   }
   q(0,.117,y,.057,h,.08,aluminium,bars);
   q(0,.134,y+h*.203,w,.047,.062,aluminium,bars);
   q(0,.113,y-h/2,w+.15,.123,.293,ivory,stone);
   q(0,.113,y+h/2,w+.15,.094,.259,'#ccc9c1',stone);
   if(ground)for(let j=-3;j<=3;j++)q(j*w/8,.168,y-h*.168,.018,h*.63,.022,'#656d6d',fine)
 }
 for(const id of ['A33','A44']){
   const r=places[id].b.rings[0][0],high=id==='A44'?15.57:11.79;
   for(let i=1;i<r.length;i++){
     const f=span(r[i-1],r[i]),q=draw(f);
     q(0,0,high+.224,f.len+.02,.447,.219,'#d2cfc7',stone);
     q(0,0,high+.47,f.len+.09,.092,.37,'#bcbeb7',stone);
     q(0,0,.41,f.len,.818,.254,id==='A44'?'#bcae9b':'#ada693',stone)
   }
 }
}

function thirdDepartment(k){
 const f=third,{draw,stone,bars,label,glass,glowing,matte}=k,q=draw(f);
 const dark='#514f4a';
 // The angled camera in the photograph is outside the tiled recess.
 // The route ends under this lintel, in front of the three closed doors.
 q(0,.059,1.968,7.17,3.92,.15,'#796e5d',stone);
 for(const s of [-1,1]){
   q(s*3.58,1.686,2.054,.408,4.092,3.44,'#857c6d',stone);
   q(s*3.58,3.396,2.23,.406,4.448,.193,'#bcb8ae',stone);
   for(let i=1;i<=5;i++)q(s*3.58,1.713,.72*i,.41,.018,3.51,dark,bars);
   q(s*3.16,.153,1.64,.283,.44,.078,'#714038');
   q(s*3.16,.203,1.496,.192,.051,.044,'#dad1b8',bars)
 }
 q(0,1.746,4.013,7.52,.274,3.56,dark,stone);
 q(0,3.464,4.193,7.58,.827,.193,'#aaa395',stone);
 q(0,1.824,4.652,7.94,.136,3.67,'#d5d1c5',stone);
 q(0,3.58,4.553,7.82,.053,.073,'#655c51',bars);
 q(0,1.79,.065,6.93,.067,3.61,'#838484',stone);
 for(const x of [-2.27,0,2.27]){
   const w=x?1.08:1.965;
   q(x,.179,1.544,w+.19,2.973,.101,'#272724');
   k.reveal(f,x,.233,w,.139,2.791,glass,'#1c292a',x?1:2,'#414443');
   q(x,.303,2.362,w,.064,.068,charcoal,bars);
   q(x,1.94,3.862,.175,.057,.175,'#fff7df',glowing);
   for(const s of [-1,1])q(x+.079*s,.345,1.34,.026,.576,.073,'#babdb7',matte)
 }
 label('三系楼',f.at(0,3.579),f.az,2.63,.619,4.189,'#403e37',null,'kai','A44');
 q(5.86,3.251,6.881,1.52,.52,.089,'#deddd7',stone);
 label('三系楼',f.at(5.86,3.307),f.az,1.38,.416,6.88,'#8d3b34',null,'sans','A44')
}

function fourthTeaching(k){
 const f=fourth,q=k.draw(f),{stone,bars,glowing,litPanes,glass,label,shrubs,oval}=k;
 const span=f.len/9;
 for(let floor=0;floor<3;floor++){
   const y=floor*3.93;
   q(0,1.43,y+.134,f.len,.263,2.86,'#c4c2b5',stone);
   q(0,1.391,y+3.782,f.len+.18,.29,2.944,ivory,stone);
   q(0,2.754,y+.664,f.len,1.026,.224,'#ddd9cb',stone);
   q(0,2.757,y+1.216,f.len,.085,.312,'#b6b0a2',stone);
   q(0,.061,y+2.01,f.len,3.56,.132,'#b9b5aa',stone);
   for(let j=0;j<=9;j++){
     const x=(j-4.5)*span;
     q(x,2.617,y+1.953,.366,3.913,.43,ivory,stone);
     q(x,2.864,y+1.953,.363,3.874,.08,'#e0dfd6');
     if(j===9)continue;
     const u=x+.5*span;
     k.reveal(f,u,.17,2.948,y+1.022,1.901,floor?glass:litPanes,floor?'#43515b':'#a9bcb6',4,'#939e9c');
     q(u,.244,y+2.503,2.92,.055,.048,'#afb2ab',bars);
     q(u,.26,y+1.029,3.08,.094,.339,ivory,stone);
     if(!floor){
       q(u,1.56,y+3.588,1.23,.075,.415,'#fff4ca',glowing);
       q(u,1.56,y+3.542,1.18,.033,.091,'#ddd6c5',bars)
     }
   }
 }
 q(0,1.46,12.08,f.len+.54,.703,3.05,ivory,stone);
 q(0,2.995,12.492,f.len+.69,.133,.29,'#c0c4b9',stone);
 q(0,3.371,.301,f.len-1.13,.592,1.02,'#b0a69b',stone);
 q(0,3.83,.612,f.len-1.09,.129,.151,'#ded7c8',stone);
 for(let j=-11;j<=11;j++)oval(f,j*1.524,3.408,.854,.581,.43,.491,j%2?'#415529':'#57643a',shrubs);
 label('第四教学楼',f.at(0,3.018),f.az,4.15,.485,12.07,'#4b463e',null,'sans','A33')
}

function softwareSchool(k){
 const f=software,q=k.draw(f),{stone,glass,bars,litPanes,fine,posts,label,glowing}=k;
 const width=f.len;
 q(0,.473,22.896,width,45.798,.962,'#dbd9cd',stone);
 for(let floor=0;floor<12;floor++){
   const y=floor*3.8175;
   if(!floor)continue;
   const high=floor>=4,wide=high?15.77:17.95;
   q(-.927,1.02,y+2.033,wide,high?2.122:1.716,.147,'#254042',glass);
   for(let i=0;i<8;i++){
     const dx=high?1.941:2.15,x=(i-3.5)*dx-.89;
     q(x,1.102,y+2.039,dx-.12,high?1.843:1.701,.085,(i+floor)%3?'#415f5c':'#628077',
       (i+floor)%4===0?litPanes:glass);
     q(x-dx/2,1.171,y+2.031,.101,2.126,.103,'#d3d8d1',bars);
     q(x,1.154,y+2.025,.046,1.903,.064,'#d6dbd1',fine);
     if(!high&&i%2===0||high&&(i+floor)%5===1){
       q(x,1.317,y+.741,1.02,.657,.471,'#d5d5cc',stone);
       const l=k.draw(offset(f,x,1.57));
       for(let m=-2;m<=2;m++)l(0,.023,y+.74+m*.085,.78,.032,.05,'#888e8b',fine)
     }
   }
   q(-.87,1.158,y+2.61,wide,.063,.079,ivory,bars);
   if(high){
     q(-1.27,1.578,y+.816,16.49,.244,1.37,'#d6d4c8',stone);
     q(-1.27,2.235,y+1.013,16.49,.436,.129,ivory,stone);
     q(-1.27,2.227,y+1.26,16.49,.082,.176,'#afb4ad',bars)
   }
 }
 for(let i=-2;i<=2;i++)q(i*4.23,1.113,7.568,.49,15.188,.532,ivory,stone);
 q(8.125,1.035,25.21,2.566,40.81,.73,'#dcded9',stone);
 label('信息与软件工程学院︵示范性软件学院︶',f.at(8.562,1.435),f.az,1.196,23.41,33.67,'#203b53',null,'vertical','A27');
 label('SCHOOL OF INFORMATION AND SOFTWARE ENGINEERING',f.at(7.49,1.437),f.az,23.13,.646,33.72,'#1f3849',null,'latin','A27').rotateZ(-Math.PI/2);

 q(0,2.669,4.335,11.18,.82,5.48,'#6b7984',stone);
 q(0,5.414,4.748,11.32,.113,.168,'#d0d3d0',bars);
 q(0,5.405,4.006,11.27,.124,.181,charcoal,bars);
 for(const s of [-1,1]){
   q(4.09*s,4.13,2.024,.663,4,.677,'#aaa697',stone);
   q(6.7*s,1,2.1,4.14,2.702,.16,'#374d4c',glass)
 }
 for(const x of [-3,-1,1,3]){
   k.reveal(f,x,1.118,1.955,.16,3.39,k.lobby,'#23434a',2,charcoal);
   q(x,2.687,3.9,.673,.06,.3,'#f4ebd3',glowing)
 }
}

function sculpture(k){
 const {draw,stone,oval,bars,posts,bench,rod}=k,f=gardenArt,q=draw(f);
 q(0,0,.174,2.736,.27,1.675,'#443f3b',stone);
 q(0,0,.451,2.618,.36,1.521,'#383636',stone);
 q(0,0,.653,2.43,.075,1.39,'#484742',stone);
 for(let j=0;j<17;j++){
   const part=offset(f,Math.sin(j*.524)*.356,Math.cos(j*.524)*.097,1.91+j*.177);
   draw(part)(0,0,.74+j*.147,1.027+.14*Math.sin(j),.146,.7,j%2?'#373d39':'#2a3030')
 }
 for(let j=-1;j<=1;j++)for(let i=-6;i<=6;i++)q(i*.125,.763,.456+.092*j,.076,.049,.015,'#c5b99d',bars);
 for(const f of gardenSeats)bench(f,0,0,.048,2.9,true);
 const hydrant=grid(17.39,-113.3),b=draw(hydrant);
 b(0,0,.409,.234,.78,.234,'#a53829',posts);
 for(const h of [.116,.588,.813])b(0,0,h,.309,.055,.31,'#652f24',posts);
 oval(hydrant,0,0,.863,.154,.138,.154,'#b43c2d');
 rod(hydrant,[-.239,0,.48],[.239,0,.48],.134,'#a93529');
 // A bronze edging and concentric pavers mark the circular junction.
 for(let j=0;j<60;j++){
   const ring=(r,i)=>site(54.93+Math.cos(Math.PI*i/30)*r,-133.06+Math.sin(Math.PI*i/30)*r);
   for(const r of [6.82,7.01,8.52])k.segment(ring(r,j),ring(r,j+1),.056,.092,.018,'#62584c',bars)
 }
}

function sideEntrance(k){
 const {draw,stone,glass,shrubs,oval}=k,f=gymPorch,q=draw(f);
 q(0,1.78,.078,6.62,.156,1.86,'#aaa8a0',stone);
 q(0,1.59,.232,6.58,.152,1.41,'#c5c4bd',stone);
 q(0,1.014,1.99,6.207,3.31,.332,'#414c50',stone);
 k.reveal(f,0,1.215,5.74,.311,2.991,glass,'#476474',6,'#c7caca');
 q(0,1.313,2.711,5.71,.06,.091,ivory);
 for(const x of [-1.91,0,1.91])for(const s of [-1,1])q(x+s*.122,1.36,1.621,.036,.86,.056,'#e1e1d7');
 q(9.31,1.974,.359,10.49,.653,1.87,'#c2bfb3',stone);
 q(9.31,1.97,.718,10.58,.157,1.99,ivory,stone);
 q(9.31,1.97,.81,10.2,.156,1.736,'#5a4d3f');
 for(let i=0;i<19;i++)oval(f,4.41+.54*i,2.443,1.026,.51,.292,.437,i%2?'#743e35':'#65402c',shrubs);
 for(let j=0;j<4;j++){
   const x=5.33+2.61*j;
   for(let i=0;i<11;i++){
     const a=i*2.4;
     k.rod(f,[x,1.925,.856],[x+Math.cos(a)*.62,1.925+Math.sin(a)*.544,1.771+i%3*.186],.146,'#394f32')
   }
 }
}
export function academics(kit){
 lectureBays(kit);thirdDepartment(kit);fourthTeaching(kit);
 softwareSchool(kit);sculpture(kit);sideEntrance(kit)
}
