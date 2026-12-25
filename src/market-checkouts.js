import {xin} from './places.js';
import {marketFixtures} from './market-plan.js';

const pale='#fff9ef',dark='#242628',aluminium='#a5acad',brass='#b8a88d',oak='#b68b64';
const colours=['#eb6825','#71aa52','#f2c749','#85462e','#d52c30','#447ab1'];
const pair=[-1,1];

export function marketCounters(kit){
 const {frame,round,bulbs,low,glass}=kit;
 function register(item){
   const left=item.kind==='desk';
   const {x,v,w,h,d}=item;
   const f=frame(x,v,left?Math.PI/2:-Math.PI/2),q=f.box;
   // The pair of cream checkout islands face the queue. A separate smaller
   // dark service desk sits by the stationery on the other side of the door.
   const body=left?'#4f5050':'#f5dfb7';
   q(0,0,.069,d-.085,.138,w-.075,dark);
   q(0,0,h*.52,d-.048,h-.156,w-.042,body);
   q(0,0,h-.043,d,.086,w,left?dark:brass);
   q(0,0,h-.01,d-.016,.026,w-.01,left?'#3e4042':'#efdfba');
   for(let j=-1;j<=1;j++){
     const offset=j*d*.307;
     q(offset,-w/2+.015,h*.55,d*.295,h-.191,.026,left?oak:'#dfc6a4');
     q(offset,-w/2-.012,h*.77,.129,.019,.028,dark);
     if(j)q(j*d*.165,w/2-.016,h*.516,.007,h-.19,.006,left?aluminium:brass)
   }
   // POS base, till, scanner, keys, front display and the rear staff screen.
   const p=f.child(left?.129:-.27,-.005),b=p.box;
   b(0,0,h+.044,.577,.088,.423,dark);
   b(0,-.044,h+.121,.254,.073,.234,pale);
   b(0,-.023,h+.269,.109,.282,.12,aluminium);
   for(const side of pair){
     const m=p.child(0,side*.085,side>0?0:Math.PI),l=m.box;
     const color=left?dark:pale;
     l(0,0,h+.408,.516,.326,.076,color,undefined,-.14);
     l(0,.038,h+.41,.462,.267,.023,side>0?'#32414b':'#c2d8d9',bulbs,-.14);
     l(0,.061,h+.494,.44,.051,.011,side>0?'#456473':'#507381',bulbs,-.14);
     for(let j=0;j<3;j++){
       l(-.092,.072+j*.007,h+.43-j*.049,.23-j*.04,.012,.01,side>0?'#86aba1':'#faf4ea',bulbs,-.14)
     }
   }
   b(.453,.227,h+.058,.201,.081,.243,dark);
   b(.453,.236,h+.107,.151,.021,.149,'#243f4a',bulbs);
   b(.45,.235,h+.119,.129,.007,.011,'#f6655b',bulbs);
   b(.394,-.181,h+.033,.211,.057,.285,'#545856');
   if(!low)for(let i=0;i<3;i++)for(let j=0;j<4;j++)
     b(.33+i*.056,-.261+j*.054,h+.075,.048,.024,.042,j===3&&i===2?'#6bb377':pale);
   for(let i=0;i<(left?1:2);i++){
     const t=f.child(i?.807:-d/2+.19,.074);
     t.box(0,0,h+.036,.331,.062,.556,'#c8beba');
     for(let j=0;j<3;j++)for(let k=0;k<(low?3:5);k++){
       const u=(j-1)*.105,z=-.212+.42*k/(low?2:4),s=.119+((j+2*k)%3)*.032;
       t.box(u,z,h+.064+s/2,.096,s,low?.153:.08,colours[(j+3*k+i)%6]);
       t.panel(i?11:14,u,z+(low?.078:.042),h+.064+s/2,.1,s,[j*.29,.15+k*.126,j*.29+.265,.3+k*.126]);
       if(!low){
         t.child(u+.049,z,Math.PI/2).panel(7,0,0,h+.064+s/2,.078,s,[.1,.08,.21,.25]);
         t.child(u-.049,z,-Math.PI/2).panel(14,0,0,h+.064+s/2,.078,s,[.31,.21,.43,.41]);
         t.floor(11,u,z,h+.067+s,.096,.08,[.24,.26,.37,.38])
       }
     }
     for(const a of pair)t.box(a*.169,0,h+.11,.017,.18,.563,'#dae8dd',glass)
   }
   if(!left){
     // A tucked-in stool and metal foot rail behind each till.
     kit.chair(xin.store.at(x+.865,v+.04),()=>{
       q(.04,-.865,.497,.398,.069,.342,'#573427');
       q(.04,-1,.735,.394,.465,.049,'#53382c');
       for(const a of pair)for(const c of pair)q(.04+a*.157,-.866+c*.133,.234,.047,.468,.046,'#4d3021');
     });
     q(0,-.564,.14,d-.19,.033,.033,aluminium)
   }
 }
 function baskets({x,v}){
   const q=frame(x,v).box;
   q(0,0,.046,.496,.089,.513,dark);
   for(let i=0;i<9;i++){
     const colour=i<6?'#ae363e':'#3d5d9b',y=.082+i*.051;
     for(const s of pair){
       q(0,s*.228,y,.492,.036,.033,colour);
       q(s*.23,0,y,.033,.036,.478,colour);
       if(i>0)continue;
       for(let j=-4;j<=4;j++){
         q(j*.05,s*.211,.284,.026,.419,.02,colour);
         q(s*.214,j*.05,.284,.018,.419,.031,colour)
       }
     }
   }
   for(const s of pair)q(0,s*.19,.52,.481,.019,.026,'#676766')
 }
 function boxedWater({x,v,w,d,kind}){
   const water=kind==='water',f=frame(x,v,water?0:Math.PI/2);
   const span=water?w:d,depth=water?d:w;
   const n=water?4:2;
   for(let i=0;i<n;i++){
     const s=(i+.5-n/2)*span/n,dx=span/n-.037;
     const red=i===0||!water&&i===1;
     const g=f.child(s,0);
     const height=water?i===0?.627:.39:.641;
     const steps=i===0?3:2,step=height/steps;
     for(let j=0;j<steps;j++){
       const z=depth/2-.04;
       g.box(0,0,(j+.5)*step,dx,step-.009,2*z,red?'#98252a':'#d3e2d8');
       g.panel(water?24:25,0,z+.003,(j+.5)*step,dx,step-.011,
          red?[.02,.15,.47,.51]:[.54,.48,.98,.84]);
       g.panel(red?'red':'spring',0,z+.007,(j+.55)*step,dx*.81,.095)
     }
     // Shrink-wrapped cases and large handled bottles against the staff wall.
     const cols=water?2:4,rows=water?2:4;
     for(let k=0;k<cols;k++)for(let j=0;j<rows;j++){
       const t=g.child(dx*((k+.5)/cols-.5),(depth-.11)*((j+.5)/rows-.5));
       const r=water?.231:.118,bh=water?.454:.224,leg=water?1:2;
       for(let l=0;l<leg;l++){
         const y=height+l*(bh+.105);
         t.box(0,0,y+bh*.5,r,bh,r,'#bccfca',round);
         t.box(0,0,y+bh*.52,r+.009,bh*.42,r+.009,red?'#973b33':'#177957',round);
         t.panel(red?'red':'spring',0,r*.52+.012,y+bh*.52,r*.868,bh*.123);
         t.box(0,0,y+bh+.021,r*.68,.047,r*.68,'#dce6d9',round);
         t.box(0,0,y+bh+.071,r*.43,.059,r*.43,red?'#af302b':'#27785c',round);
         if(water){
           t.box(0,0,y+bh+.138,.18,.026,.025,red?'#b33521':'#288658');
           for(const u of pair)t.box(u*.078,0,y+bh+.096,.022,.081,.025,'#ccd9c8');
           if(!low)for(const h of [.044,.101,.396,.421])t.box(0,0,y+h,r+.01,.016,r+.01,'#deece3',round)
         }
       }
     }
   }
 }
 function chiller({x,v,w,d,h}){
   const f=frame(x,v,-Math.PI/2),q=f.box;
   q(0,-.035,h/2,d,h,w-.071,'#0b563c');
   const side=f.child(-d/2,0,-Math.PI/2);
   side.panel('spring',0,.004,1.423,w*.93,.165);
   side.panel(24,0,.006,.601,w*.9,.862,[.55,.06,.98,.91]);
   const z=w/2;
   f.panel(21,0,z-.068,.92,d*.87,1.51);
   q(0,z-.017,.922,d-.063,1.554,.021,'#9bd4cb',glass);
   for(const s of pair){
     q(s*(d/2-.031),z-.028,.933,.052,1.639,.059,'#16755d');
     q(s*(d/2-.065),z-.022,.933,.018,1.529,.022,'#e8fffd',bulbs)
   }
   f.panel('spring',0,z-.061,1.807,d-.019,.191);
   q(.177,z+.012,.949,.031,.479,.031,'#dadada');
   for(let i=0;i<4;i++)q(0,z-.059,.028+i*.026,d-.032,.01,.034,dark)
 }
 for(const item of marketFixtures){
   const {kind,x,v,w,d,h}=item;
   if(kind==='desk'||kind==='checkout')register(item);
   else if(kind==='baskets')baskets(item);
   else if(kind==='water'||kind==='cases')boxedWater(item);
   else if(kind==='spring')chiller(item);
   else if(kind==='divider'||kind==='pillar'){
     const f=frame(x,v);
     f.box(0,0,h/2,w,h,kind==='pillar'?d+.004:d,kind==='pillar'?'#fffdf6':oak);
     f.box(0,0,.057,w+.018,.116,d+.023,'#817b75');
     if(kind==='pillar'){
       f.child(0,0,Math.PI).panel('noSmoking',0,d/2+.004,1.953,.25,.251);
       f.box(w/2+.017,0,1.514,.069,3.012,.069,'#d0d0cd',round)
     }
   }
 }
}
