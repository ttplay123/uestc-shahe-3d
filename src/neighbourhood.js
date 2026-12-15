import {basis,data} from './places.js';
import {planters} from './crossings.js';

export function serviceFronts({plane,label,posts,lobby,glowing,hitBox}){
 const cream='#f8e6b8',trim='#d5ba81',paper='#f7f4ec',ink='#254043';
 for(const site of data.edits.services){
   const {id,az,center,width:w,depth}=site;
   const f=plane(center,az),p=basis(center,az),printer=id==='L10',xin=id==='A14';
   const z=printer?depth*.5:.41;
   const shade=printer?'#23596a':xin?'#146559':'#9e3826';
   if(printer){
     f(0,0,2.08,w,4.16,depth,'#e0d5bd');
     f(0,z+3.37,.013,w+1.8,.05,7.07,'#b4ac9e');
     for(let i=-10;i<=10;i++)for(let j=0;j<5;j++){
       f(i*1.49,z+.73+j*1.39,.04,1.472,.013,1.37,(i+j)%3?'#c8c1b5':'#c1bcb1')
     }
     for(const {u:x,v,w:pw,d} of planters){

       f(x,v,.34,pw-.08,.66,d-.08,'#998776');
       f(x,v,.702,pw,.115,d,'#dfd3bc');
       f(x,v,.83,.76,.26,2.68,'#708540');
       for(let k=-4;k<=4;k++)f(x,v+k*.28,1.03,.52,.3+(k%2)*.05,.43,'#6a7d47',posts)
     }
     f(0,0,4.27,w+.44,.31,depth+.42,'#9d9b90');
     f(0,0,4.47,w+.56,.14,depth+.53,'#eeeade');
     f(0,0,4.57,w-.43,.14,depth-.45,'#b1afa2');
     for(const u of [-10.2,-8.6,8.6,10.2]){
       f(u,-3.88,4.98,1.4,.72,1.52,'#cccfc8');
       for(let j=-3;j<=3;j++)f(u+j*.155,-3.88,5.35,.083,.05,1.36,'#777e7b')
     }
     for(const s of [-1,1]){
       for(let i=-1;i<=1;i++){
         f(s*(w/2+.01),i*3.3,1.8,.11,1.71,2.84,'#47616a',lobby);
         for(let j=-1;j<=1;j++)f(s*(w/2+.089),i*3.3+j*.69,1.8,.084,1.77,.05,paper);
         f(s*(w/2+.09),i*3.3,1.01,.23,.13,2.91,'#aa9e88')
       }
       f(s*(w/2+.034),0,3.43,.25,.82,depth+.3,shade);
       label('文印中心',p(s*(w/2+.174),0),az+s*Math.PI/2,3.54,.69,3.44,paper,null,'sans',id)
     }
     for(let i=-4;i<=4;i++){
       f(3.1*i,-z,1.72,2.72,1.72,.09,ink,lobby);
       f(3.1*i,-z-.062,1.72,.07,1.73,.06,cream)
     }
   }
   hitBox(id,center,az,w,4.13,printer?depth:1.35,2.07);
   if(!printer){
     const h=xin?4.85:5.8;
     f(0,z+h/2,.012,w+.67,.045,h,'#b5ac9e');
     for(let j=0;j<Math.round(w);j++){
       const step=w/Math.round(w);
       f((j+.5)*step-w/2,z+h/2,.037,step-.019,.009,h-.14,j%3?'#c6bbaa':'#c3b9a8')
     }
     for(let j=1;j<h;j+=1.21)f(0,z+j,.045,w,.007,.031,'#a09687')
   }
   f(0,z,1.72,w,3.41,.2,'#bfa481');
   f(0,z+.21,1.39,w-.32,2.75,.35,'#243839');
   f(0,z+.55,.048,w+.23,.095,1.57,'#aea598');
   f(0,z+.36,.28,w-.03,.42,.15,printer?'#777a73':'#79412c');
   const size=printer?20:xin?6:12,dx=(w-.48)/size;
   for(let i=0;i<size;i++){
     const u=(i+.5-size/2)*dx,door=Math.abs(u)<1.39;
     f(u,z+.403,door?1.33:1.62,dx-.035,door?2.51:2.19,.11,door?'#365052':i%3===1?'#577072':'#40565b',lobby);
     f(u+dx/2,z+.481,1.47,.058,2.89,.058,printer?'#d6dcdd':trim);
     if(door){
       f(u,z+.5,.44,dx-.03,.14,.038,trim);
       if(Math.abs(u)<dx)f(Math.sign(u)*.13,z+.57,1.27,.043,.55,.07,paper)
     }else{
       f(u,z+.53,.97,dx,.083,.44,trim);
       if(!printer){
         f(u,z+.48,.75,dx-.06,.45,.05,shade);
         for(let j=-1;j<=1;j++)f(u+.24*j,z+.521,.76,.064,.22,.056,trim)
       }else if(i%2){
         f(u,z+.59,1.06,1.1,.15,.43,'#b8b9b3');
         f(u,z+.602,1.17,.86,.12,.39,'#fffdf8');
         f(u,z+.696,1.27,.38,.055,.21,'#dbd7ca')
       }
     }
   }
   f(0,z+.48,2.23,w-.26,.08,.076,trim);
   f(0,z+.74,2.82,w+.33,.1,1.19,'#9c896c');
   for(let u=1.46-w/2;u<w/2;u+=2.6)f(u,z+.93,2.749,1.06,.049,.13,'#ffe5ae',glowing);
   f(0,z+.68,3.35,w+.18,1.04,.24,shade);
   for(const y of [2.88,3.82])f(0,z+.84,y,w+.19,.056,.12,printer?paper:trim);
   if(printer){
     label('文印中心',p(0,z+.832),az,5.75,.89,3.35,paper,null,'sans',id);
     for(const [u,text] of [[-7.08,'打印复印'],[7.08,'学生卡补办']]){
       f(u,z+.59,2.48,4.33,.48,.12,'#edf0e4');
       label(text,p(u,z+.665),az,3.5,.43,2.48,'#184b5e',null,'sans',id);
       for(let j=0;j<3;j++)f(u+j*.46-.46,z+.502,1.66,.36,.53,.034,paper)
     }
     for(const s of [-1,1]){
       f(s*12.77,z+.52,1.49,1.65,2.77,.19,'#d4cdbb');
       f(s*12.77,z+.707,1.58,1.26,1.18,.21,shade);
       f(s*12.77,z+.837,1.6,.99,.98,.064,paper);
       for(let j=0;j<6;j++)f(s*12.77,z+.878,1.25+j*.129,.8,.034,.025,'#757f7d')
     }
   }else{
     label(xin?'风华餐厅  新疆菜':'西北美食屋',p(0,z+.85),az,xin?5.61:6.47,.89,3.35,cream,null,'kai',id);
     for(const s of [-1,1]){
       f(s*(w/2-.125),z+.48,1.44,.28,2.9,.33,shade);
       f(s*(w/2-.125),z+.68,1.4,.1,2.67,.024,trim);
       const x=s*(w/2-.65);
       f(x,z+1.1,2.54,.34,.4,.34,xin?'#d79139':'#b43526',posts);
       for(const y of [2.75,2.33])f(x,z+1.1,y,.28,.051,.28,trim,posts);
       f(x,z+1.1,2.21,.038,.21,.038,'#bb6736')
     }
     if(!xin){
       for(const s of [-1,1]){
         f(s*5.21,z+.54,1.6,1.17,1.38,.086,cream);
         label('西北菜',p(s*5.21,z+.6),az,1.07,.37,1.91,shade,null,'sans',id);
         for(let j=0;j<4;j++)f(s*5.21,z+.598,1.15+j*.128,.72,.03,.024,'#855243')
       }
     }
   }
 }
 const {center,az,width:w,depth:d}=data.edits.grill;
 const f=plane(center,az);
 hitBox('A14',center,az,w,1.15,d,.575);
 for(const s of [-1,1]){
   for(const v of [-.285,.285]){
     f(s*.94,v,.405,.067,.84,.069,'#353c3c');
     f(s*.94,v,.078,.119,.145,.135,'#252d2d')
   }
   f(0,s*.335,.81,w,.32,.091,'#5c6464');
   for(let j=-9;j<=9;j++)f(j*.104,s*.389,.81,.047,.068,.013,'#232929');
   f(s*1.1,0,.82,.065,.34,d,'#656f6c')
 }
 f(0,0,.29,2.11,.062,.65,'#717877');
 f(0,0,.87,w-.08,.1,.59,'#312e2a');
 for(let i=-10;i<=10;i++){
   const x=i*.094;
   f(x,0,.955,.021,.031,.72,'#b5b6ab');
   f(x,.08,.997,.021,.027,.84,'#bd975e');
   for(let j=0;j<5;j++){
     const col=['#9a4930','#d18546','#c0643c','#bd6a39','#874936'][(i+3*j+10)%5];
     f(x,-.19+.095*j,1.023,.067,.077,.082,col)
   }
 }
 f(0,-.43,1.12,w,.48,.07,'#737e7d');
 for(let j=0;j<9;j++)f(-.93+j*.23,-.44,1.13,.033,.44,.11,'#929f9f');
 for(const u of [-1.05,1.05])f(u,-.43,1.67,.061,1.32,.061,'#787870');
 f(0,-.19,2.26,w+.15,.19,.81,'#858e89');
 f(0,-.25,2.43,w-.26,.17,.58,'#adb4ac');
 f(-.64,-.31,2.637,.37,.34,.38,'#6e7775')
}
