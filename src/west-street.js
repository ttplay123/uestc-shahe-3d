import {west,run,forecourtPosts,forecourtBeds,forecourtBins,forecourtLights,admissionsFace,pavementRails} from './west-layout.js';
import {data,xin} from './places.js';

// A low guard follows the kerb under the bridge. The two returns
// mark the ends of the modelled frontage, clear of the stair mouths.
function guards({draw,low,posts,signs}){
 for(const {face,kind} of pavementRails){
   const f=draw(face),n=Math.ceil(face.len/2.18),step=face.len/n,half=face.len/2;
   // The outer returns stay in sight even from the 1.68 m eye point
   // right up against the fence. Keep the view across the road open.
   const road=kind==='road',metal=road?'#657779':'#415656',top=road?1.054:1.713;
   for(const y of [.262,top-.176,top])f(0,0,y,face.len,.051,.064,metal);
   for(let i=0;i<=n;i++){
     const x=i*step-half;
     f(x,0,top*.5+.044,.083,top+.046,.083,metal,posts);
     f(x,0,.115,.154,.15,.154,'#4a5251');
     f(x,0,top+.066,.105,.074,.105,'#b7c0bc',posts);
     f(x,0,top-.092,.087,.087,.087,'#e9ba5b',posts);
     if(i===n)continue;
     const count=Math.round(step/(low?.238:.158));
     for(let j=1;j<count;j++)f(x+j*step/count,0,top*.5+.043,.031,top-.435,.031,metal)
   }
   if(!road){
     // On the short return the lamp is in front of the centre post.
     const x=kind==='end'?half-step*2.5:face.len*.26;
     f(x,.058,1.28,1.43,.461,.06,metal);
     signs.put(face,x,.092,1.28,1.38,.415,'limit')
   }
 }
}
// Only the visible street elevations. Retain the mapped blocks behind them.
export function westStreet(kit){
 const {draw,signs,stone,glass,rod,low}=kit;
 guards(kit);
 const byId=id=>data.context.blocks.find(b=>b[2]===id)[1][0];
 const facade=admissionsFace,q=draw(facade),L=facade.len;
 const grey='#514f4a',ink='#263438',white='#d9deda',pale='#e1e2d6',red='#76433b';
 const n=21,step=L/n;
 // Ivory two-storey frontage with projecting metal window bays.
 q(0,-9.316,6.942,L+.24,1.476,19.235,'#b3b5af',stone);
 q(0,.149,2.048,L+.05,4.077,.51,red,stone);
 q(0,.234,5.986,L+.06,3.701,.41,'#808380');
 q(0,.347,7.821,L+.45,.243,.992,grey);
 q(0,.29,7.956,L+.49,.076,.958,ink);
 q(0,.694,3.824,L+.39,.131,1.88,grey);
 q(0,.693,3.925,L+.36,.089,1.811,ink);
 for(let j=0;j<n;j++){
   const x=(j+.5)*step-L/2,bay=step-.624;
   for(const [y,h] of [[4.366,.752],[5.771,2.002],[7.209,.819]]){
     for(const s of [-1,1])q(x+s*step*.25,.452,y,step/2-.021,h,.119,pale,stone)
   }
   q(x,.677,5.749,bay+.202,1.749,.551,ink);
   for(let i=0;i<3;i++)q(x+(i-1)*bay/3,.971,5.761,bay/3-.074,1.566,.05,'#223441',glass);
   q(x,.878,4.911,bay+.339,.062,.508,grey);
   for(let i=0;i<4;i++){
     const u=x+(i-1.5)*bay/3;
     q(u,1.046,5.748,.052,1.72,.164,'#c2c7c7');
     if((i===0||i===3)&&!low)q(u,.782,5.746,.049,1.788,.528,'#c5c9cb')
   }
   if(j<10||j>14){
     q(x,.438,2.142,bay+.117,2.607,.147,'#1d2e2d');
     for(let i=0;i<4;i++)q(x+(i-1.5)*bay/4,.531,2.128,bay/4-.047,2.477,.071,
       j===3?'#57716d':'#415550',glass)
   }
 }
 for(let i=0;i<5;i++){
   const l=2.41-i*.337;
   q(0,l/2,.114+.151*i,L-.23,.159,l,'#7b5148',stone)
 }
 const admissions=-L/2+3.5*step;
 q(admissions,.599,3.276,4.359,.605,.153,'#1d3651');
 signs.put(facade,admissions,.685,3.28,4.123,.567,'admissions');
 // Low line of stone balls and raised beds alongside the dark red steps.
 const forecourt=draw(west);
 const strip=run(west.at(58.91,-8.105),west.at(135,-7.035)),pavers=draw(strip);
 for(let j=-5;j<=5;j++){
   const x=j*6.773;
   for(const a of [-1,1])pavers(x+a*.226,0,.046,.312,.013,6.606,'#986761',stone)
 }
 for(const a of [-1,1]){
   pavers(0,a*3.354,.069,strip.len,.076,.115,'#939395',stone);
   pavers(0,a*3.469,.048,strip.len,.013,.073,'#666763')
 }
 for(const [i,[x,z]] of forecourtPosts.entries()){
   forecourt(x,z,.098,.5,.115,.5,'#777875',kit.posts);
   kit.oval(west,x,z,.369,.248,.242,.248,i%3?'#bab8af':'#afa894')
 }
 for(const [x,z] of forecourtBeds){
   forecourt(x,z,.38,3.38,.701,.95,'#815f57',stone);
   forecourt(x,z,.742,3.46,.093,1.019,'#aba499',stone);
   forecourt(x,z,.796,3.21,.071,.763,'#645448');
   for(let i=-2;i<=2;i++)kit.tuft(west,x+i*.626,z,.889,.426,.229,.353,i%2?'#495735':'#4e623a')
 }
 for(const [x,z] of forecourtBins){
   forecourt(x,z,.486,.594,.884,.61,'#354b46');
   forecourt(x,z,.836,.514,.166,.654,'#222927');
   forecourt(x,z,.967,.648,.096,.658,'#4d695b')
 }
 const side=xin.frame(facade.at(-L/2,-9.17),facade.az-Math.PI/2),p=draw(side);
 p(0,.021,4.048,19.68,7.67,.258,pale,stone);
 p(0,.294,7.848,19.65,.227,.536,grey);
 p(0,.257,2.118,19.64,3.62,.325,red,stone);
 for(let i=0;i<5;i++){
   const x=i*3.86-7.74;
   p(x,.305,5.747,3.403,1.74,.522,ink);
   for(const s of [-1,1])p(x+s*.814,.59,5.744,1.54,1.614,.06,'#303f48',glass);
   p(x,.623,5.744,.063,1.713,.072,'#b6b9bb')
 }
 // The blue-glazed return and cream fins of the tower behind the row.
 const tower=xin.frame(west.at(91.66,-26.79),west.az-.011),b=draw(tower);
 const W=35.48,H=39.28,D=18.8;
 b(0,-D/2,H/2,W,H,D,'#bc9b88',stone);
 b(0,-.138,23.55,W-.99,30.763,.688,'#37484d',glass);
 b(1.2,.206,26.672,13.677,23.32,.891,'#627476',glass);
 b(-W/2+1.646,.234,23.44,1.803,31.489,.834,'#388492',glass);
 for(let i=0;i<49;i++){
   const x=(i-24)*.66;
   if(x< -14.83)continue;
   const slat=x> -5.78&&x<7.9;
   b(x,slat?.673:.323,slat?26.69:23.62,slat?.258:.18,slat?23.78:31.339,.364,slat?'#938f81':'#cfc2a9',stone)
 }
 for(let j=0;j<9;j++){
   const y=j*3.44+9.727;
   b(-10.39,.276,y,8.98,.679,.237,'#88706a');
   b(12.708,.276,y,9.49,.679,.238,'#908074');
   b(-17.833,-7.152,y,.256,1.624,11.328,'#475d68',glass);
   for(let i=0;i<5;i++)b(-18,-i*2.143-2.737,y,.158,1.813,.117,white)
 }
 b(0,-D/2,H+.22,W+.384,.456,D+.434,'#aaaa9e');
 // Frame the long view from the stairs with the existing block on the
 // far side of the gym. Its visible blue-and-silver silhouette is estimated.
 const block=byId(1342679337),sky=run(block[3],block[2]),face=draw(sky);
 const width=sky.len;
 face(0,-11.615,27.036,width,54.09,23.214,'#486276',glass);
 for(let j=0;j<15;j++){
   const x=width*((j+.5)/15-.5);
   face(x,0,33.396,width/15-.177,41.42,.207,j%3?'#627d8e':'#546f86',glass);
   face(x-width/30,.144,33.388,j%3?.155:.391,41.774,.324,'#d3d4cb')
 }
 for(const s of [-1,1]){
   const edge=s*(width/2+.046);
   for(let i=0;i<8;i++){
     const z=-i*2.893;
     face(edge,z-1.446,33.39,.183,41.76,2.799,i%3?'#435a6b':'#4b7289',glass);
     face(s*(width/2+.159),z,33.39,.416,41.76,i%3?.151:.409,white)
   }
   for(let j=0;j<13;j++)
     face(s*(width/2+.156),-11.61,13.22+j*3.397,.315,j%4?.111:.572,23.26,j%4?'#9ba6ae':white)
 }
 for(let j=0;j<13;j++)face(0,.153,13.22+j*3.397,width,j%4?.08:.572,.248,j%4?'#8d9ca5':white);
 face(8.101,-11.64,55.472,10.12,2.989,23.001,'#5c717d',glass);
 // Slim lights along the worksite and the corbel on the nearest pole.
 for(const [x,z] of forecourtLights){
   const f=draw(west);
   f(x,z,4.847,.186,9.621,.181,'#838580',kit.posts);
   f(x,z,8.931,2.33,.128,.16,'#363f42');
   for(const sign of [-1,1]){
     rod(west,[x,z,7.92],[x+sign*.923,z,8.956],.044,'#434849');
     f(x+sign*1.02,z,8.83,.149,.368,.163,ink)
   }
 }
}
