import {xin,d2,lerpXY} from './places.js';
import {gardenEdge} from './xin-layout.js';

const steel='#626c73',sill='#d2caba',dark='#37414a',pearl='#e0e1da',cool='#bcbfc2';
const glass=['#638499','#416277','#7596a9','#516e85','#44626d'];
const sides=[-1,1];

// Buildings across the boundary visible on the left leaving the tunnel.
// Use their mapped edges, so the corner views agree with the long elevations.
export function xinNeighbours({draw,bricks,lobby,segment,low,label}){
 function facade(a,b){
   const f=xin.frame(lerpXY(a,b,.5),Math.atan2(b[1]-a[1],b[0]-a[0]));
   return {f,q:draw(f),w:d2(a,b)}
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
 g(19.53,12.54,3.37,6.04,6.74,6.39,'#888b86');
 g(16.48,12.54,5.036,.139,2.143,5.83,'#475b60',lobby);
 g(16.19,12.54,6.54,.72,.498,6.42,cool);
 for(let i=-13;i<=13;i++)g(16.189,12.54+i*.221,7.44,.057,1.32,.044,steel);
 g(16.19,12.54,8.08,.078,.078,6.22,steel);
 for(const [z,name,col] of [[11.29,'台 球','#ad312d'],[13.78,'棋 牌','#3655a5']])
   label(name,xin.gate.at(16.062,z),xin.gate.az-Math.PI/2,1.804,.695,7.545,col,null,'sans');
 const b=draw(gardenEdge);
 b(31,-.77,.079,62,.158,.22,'#767870');
 b(31,-2.9,.055,62,.109,4.06,'#495738');
 b(31,-5.03,1.084,62,2.168,.32,'#817365');
 b(31,-5.03,2.183,62,.144,.414,'#636257');
 for(let i=1;i<62;i+=3.21){
   b(i,-4.91,1.16,.391,2.32,.33,'#817566');
   b(i,-4.53,1.16,3.12,1.12,.85,'#394d32');
   if(!low)b(i+.92,-4.59,1.39,1.12,.93,.929,'#465d38')
 }
}
