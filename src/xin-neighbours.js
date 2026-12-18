import {xin,d2,lerpXY} from './places.js';
import {parking} from './xin-parking.js';
import {gardenEdge} from './xin-layout.js';

const steel='#626c73',sill='#d2caba',dark='#37414a',pearl='#e0e1da',cool='#bcbfc2';
const glass=['#638499','#416277','#7596a9','#516e85','#44626d'];
const sides=[-1,1];

// Buildings across the boundary visible on the left leaving the tunnel.
// Use their mapped edges, so the corner views agree with the long elevations.
export function xinNeighbours(kit){
 const {draw,bricks,lobby,segment,low,label}=kit;
 function facade(a,b){
   const f=xin.frame(lerpXY(a,b,.5),Math.atan2(b[1]-a[1],b[0]-a[0]));
   return {f,q:draw(f),w:d2(a,b)}
 }
 if(xin.skyline){
   const [floors,[p]]=xin.skyline,h=floors*3.12;
   for(const pair of [[0,3],[1,0]]){
     const {q,w}=facade(p[pair[0]],p[pair[1]]);
     q(0,.095,h/2,w+.13,h,.241,'#c0beb6');
     const span=w/6;
     for(let i=0;i<6;i++){
       const x=(i-2.5)*span,proj=i===1||i===4;
       q(x,.25,h*.52,span-.22,h*.968,proj?1.143:.22,proj?'#555e67':'#80736d');
       q(x-span*.46,.54,h/2,.184,h,.759,'#d4d4c7');
       for(let l=1;l<floors;l++){
         q(x,proj?.858:.372,l*3.12+1.78,span-.433,proj?2.45:1.781,.146,glass[(i+3*l)%5],lobby);
         if(proj&&!low){
           q(x,.953,l*3.12+1.632,span-.335,.114,.132,'#464f58');
           q(x+.18,.95,l*3.12+1.643,.084,2.95,.104,'#555a60')
         }
       }
     }
     for(const l of [floors-5,floors])q(0,.66,l*3.12,w+.421,.448,1.163,'#545e64')
   }
 }
 for(const [count,[points],id] of xin.streetBlocks){
   const brick=id===846885149,h=count*3.12;
   const {q:gable,w:span}=facade(points[1],points[0]);
   const {q,w,f}=facade(points[0],points[3]);
   const wall=brick?'#fff6f0':cool,mat=brick?bricks:undefined;
   gable(0,.093,h/2,span+.12,h,.216,wall,mat);
   gable(0,.37,h,span+.91,.31,1.32,steel);
   q(0,.115,h*.5,w+.19,h,.242,wall,mat);
   q(0,.65,h+.05,w+.34,.24,1.82,steel);
   q(0,.89,h+.173,w+.42,.08,1.42,'#9ba3a0');
   if(brick){
     gable(span/2-.74,.26,h*.5,.083,h,.108,'#c0bfb5');
     const n=8,d=w/n;
     for(let j=0;j<n;j++){
       const x=(j+.5)*d-w/2;
       if((j%2)===1)q(x,1.094,h+.332,d*.792,.123,2.62,'#5c6b6b');
       q(x,.47,h*.51,1.29,h*.971,.096,'#443e39');
       for(let i=0;i<5;i++)q(x+(i-2)*.273,.57,h*.51,.061,h*.97,.132,'#b8a789');
       for(let i=0;i<(low?count*4:count*8);i++)q(x,.62,i*(low?.78:.39),1.26,.061,.093,'#ccbaa0');
       for(const sign of sides){
         const u=x+sign*(d*.25+.311),wide=d*.5-.94;
         const depth=(j%3===1?.31:0)+.997;
         q(u,depth*.49,h*.5,wide,h-.21,depth,'#ecdabe');
         for(let k=1;k<count;k++){
           const y=k*3.12;
           q(u,depth+.03,y+.041,wide+.55,.14,.65,steel);
           q(u,depth+.135,y+1.951,wide-.27,2.024,.298,dark);
           for(let i=-1;i<=1;i++){
             const pane=(wide-.3)/3;
             q(u+pane*i,depth+.296,y+1.794,pane-.053,1.49,.04,glass[(j+3*k+i+1)%5],lobby);
             if(!low)q(u+pane*i,depth+.292,y+2.747,pane-.053,.313,.029,'#435d69',lobby)
           }
           q(u,depth+.269,y+.96,wide,.125,.33,sill);
           q(u,depth+.324,y+2.992,wide+.193,.106,.846,'#7b7a75');
           q(u,depth+.359,y+.452,wide-.131,.752,.139,'#eee0cb');
           if(!low&&j<6)for(const s of sides)q(u+s*(wide*.5-.23),depth+.252,y+1.898,.119,2.024,.262,dark);
           const pillar=u+sign*(wide-.27)*.5;
           q(pillar,depth*.55,y+1.59,.318,3.014,depth+.316,'#ebe8e0',bricks);
           if((j*4+k+sign)%4===1){
             q(u-.39,depth+.383,y+.709,.85,.516,.354,'#deded1');
             q(u-.51,depth+.565,y+.706,.44,.357,.026,steel)
           }
         }
       }
     }
   }else{
     const u=span*.124;
     gable(span*.373,.276,h/2,.115,h,.116,dark);
     for(let k=0;k<count;k++){
       const y=k*3.12;
       gable(u,.219,y+1.738,5.05,1.889,.09,'#838988');
       for(const sign of sides){
         gable(u+sign*2.55,.291,y+1.73,.114,2.05,.243,pearl);
         gable(u+sign*1.623,.308,y+1.69,1.59,1.62,.106,glass[(k+2)%5],lobby);
         gable(u+sign*1.623,.37,y+1.69,.063,1.68,.079,dark);
         gable(u,.332,y+1.738+sign*.966,5.16,.129,.31,pearl)
       }
       if(k%3===1){
         gable(u,.483,y+1.19,.916,.611,.51,'#ece8d6');
         gable(u+.108,.758,y+1.19,.426,.423,.042,steel)
       }
     }
     // Rounded balcony slabs are arcs, with individual rails at close range.
     for(let j=0;j<Math.floor(w/4.68);j++){
       const x=-w*.5+2.46+4.68*j;
       for(let k=1;k<count;k++){
         const y=k*3.12;
         q(x,.26,y+1.5,3.266,2.72,.128,dark);
         for(const s of sides)q(x+.789*s,.339,y+1.526,1.51,2.59,.05,glass[(j+k+2)%5],lobby);
         const point=t=>f.at(x+1.67*Math.sin(t),.334+1.121*Math.cos(t));
         const steps=low||j>5?4:7;
         for(let i=0;i<steps;i++){
           const a=point(-Math.PI*.5+i*Math.PI/steps),b=point(-Math.PI*.5+(i+1)*Math.PI/steps);
           segment(a,b,y+.018,.238,.249,cool);
           segment(a,b,y+.979,.074,.062,steel);
           if(!low&&j<6)q(...f.local(a),y+.52,.043,.96,.042,dark)
         }
       }
     }
   }
 }
 const g=draw(xin.gate);
 // Low connecting roof and garden wall at the change from grey to red brick.
 g(19.53,12.54,4.337,6.04,8.674,6.39,'#888b86');
 g(16.48,12.54,7.074,.139,2.669,5.83,'#475b60',lobby);
 for(let i=-2;i<=2;i++)g(16.391,12.54+i*1.11,7.071,.07,2.67,.072,'#393d42');
 g(16.19,12.54,8.54,.72,.498,6.42,cool);
 for(let i=-13;i<=13;i++)g(16.189,12.54+i*.221,9.44,.057,1.32,.044,steel);
 g(16.19,12.54,10.08,.078,.078,6.22,steel);
 for(let i=0;i<2;i++){
   g(17.537,14.313+i*.883,9.111,.852,.796,.818,'#d6d6c9');
   for(let j=-2;j<=2;j++)g(17.097,14.313+i*.883,9.06+.109*j,.06,.057,.662,'#747b7b')
 }
 for(const [z,name,col] of [[11.29,'台 球','#ad312d'],[13.78,'棋 牌','#3655a5']])
   label(name,xin.gate.at(16.062,z),xin.gate.az-Math.PI/2,1.804,.695,9.545,col,null,'sans');
 const b=draw(gardenEdge);
 parking(kit);
 b(31,-5.03,1.084,62,2.168,.32,'#817365');
 b(31,-5.03,2.183,62,.144,.414,'#636257');
 for(let i=1;i<62;i+=3.21){
   b(i,-4.91,1.16,.391,2.32,.33,'#817566');
   b(i,-4.53,1.16,3.12,1.12,.85,'#394d32');
   if(!low)b(i+.92,-4.59,1.39,1.12,.93,.929,'#465d38')
 }
}
