// The campus game already supplies the porch and its traced inscription.
// Include a matching apron in the standalone, editable building as well.
import {section} from '../src/library-kit.js';
import {entrance,library} from '../src/library-layout.js';
import {L,sides} from '../src/library-furniture.js';

export const portal=()=>section('正门 · 入口外廊与台阶',0,'porch',0,k=>{
 const {box,label}=k,gray='#b2b8bc';
 const {front,run,rise,steps,half}=entrance;
 box(0,-2.2,.468,half*2,3.52,.946,'#696861','stone');
 for(let i=0;i<steps;i++){
   const d=front+(i+.5)*run,t=L.floor-rise*i/steps;
   box(0,-d,t/2,half*2,run,t,'#737574','stone');
   box(0,-d-.142,t,half*2,.031,.012,gray,'metal')
 }
 box(0,-1.91,5.62,33.15,3.88,1.38,'#8b9593','metal');
 for(const s of sides){
   box(17.576*s,-2.897,5.62,2.04,1.901,1.38,gray,'metal');
   box(library.post*s,-library.row,2.86,.53,.53,3.97,gray,'metal')
 }
 for(let i=-15;i<=15;i++){
   box(i*1.2,-3.893,5.62,1.187,.142,1.363,'#d2d5d4','metal');
   box(i*1.17,-3.41,4.865,.206,.206,.063,'#faf7e3','lamp')
 }
 box(0,-3.918,6.331,37.46,.28,.095,'#e5eaeb');
 for(let i=-1;i<=1;i++)for(const s of sides)box(-3.23+i*3.12+s*.408,-3.49,6.693,.042,.064,.707,'#42484b');
 const xs=[-15.64,-12.928,-7.8,-2.64,2.64,7.8,12.928,15.64];
 for(const x of xs)box(x,.25,2.891,.533,1.364,3.881,gray,'metal');
 for(let j=0;j<7;j++){
   const b=xs[j+1]-xs[j]-.55,x=(xs[j]+xs[j+1])/2;
   const gate=Math.abs(j-3)===1;
   box(x,-.229,4.722,b,.423,.349,'#838e8e','metal');
   box(x,-.339,3.982,b,.04,1.143,'#93aba3','glass');
   box(x,-.378,3.302,b,.116,.101,gray,'metal');
   if(gate)label(x,-.444,3.292,.628,.296,0,x<0?'出 口':'入 口','#1d252d','#f4eddb',x<0?'EXIT':'ENTRANCE');
   else{
     box(x,-.339,2.159,b,.027,2.317,'#a3b1b3','glass');
     if(j!==3){
       const low=1.719+.063*Math.cos(j*2.17);
       box(x,-.116,(3.216+low)/2,b-.114,.021,3.216-low,'#d4dad7','drape');
       box(x,-.129,low-.013,b-.096,.037,.036,gray,'metal')
     }
     for(let i=-1;i<=1;i++)box(x+b*i/4,-.35,2.843,.038,.054,3.58,gray,'metal')
   }
 }
 box(0,-.403,3.917,4.58,.147,1.317,'#242c31');
 label(0,-.481,3.917,4.479,1.173,0,'电子科技大学图书馆','#325f84','#f3ede0','UESTC LIBRARY')
})
