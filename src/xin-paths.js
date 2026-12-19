import * as T from 'three';
import {xin} from './places.js';
import {pavement} from './paving.js';
import {lookout,terrace,deckRails,brickLanes,stoops,xinGrove} from './xin-layout.js';
import {xinGround} from './xin-ground.js';
import {trunkRadius} from './trees.js';
const {yard,store,home,frame}=xin;
const ink='#393d39';
export function xinPaths(scene,kit){
 const {draw,rod,posts,segment,low,sign}=kit;
 xinGround(scene,kit);
 const area=(face,kind,x0,v0,x1,v1,y)=>{
   const g=new T.Group();g.position.set(face.center[0],0,-face.center[1]);g.rotation.y=face.az;
   pavement(g,kind,x0,v0,x1,v1,y);scene.add(g)
 };
 const h=draw(home);
 for(const [,a,,b] of brickLanes)for(const u of [32.46,-28.38]){
   h(u,(a+b)/2,.065,.21,.03,b-a,'#423f37');
   for(let v=a+.05;v<b;v+=.109)h(u,v,.082,.205,.015,.025,'#938b78')
 }
 const y=draw(yard);
 area(yard,'slabs',-9.93,-.18,9.51,20.5,.808);
 y(0,10.17,.393,19.15,.786,20.6,'#807866');
 for(const s of [-1,1]){
   for(let i=0;i<5;i++)for(let j=0;j<11;j++){
     const x=3.03+j*.58+(i%2)*.23;
     y(s*x,20.51,.105+i*.15,.565,.136,.24,['#a7977e','#93846e','#b5a58c','#a1927b'][(i+5*j)%4])
   }
   y(s*6.31,20.56,.78,6.68,.094,.41,'#b6ad95');
   const x=5.43*s,v=15.24;
   y(x,v,.91,3.86,.26,3.9,'#62553e');
   for(const a of [-1,1]){
     y(x+1.91*a,v,1.01,.18,.41,3.94,'#b5a991');
     y(x,v+1.89*a,1.01,3.77,.41,.18,'#978f7d')
   }
 }
 const {left,right,edge,front,h:deckHeight}=terrace;
 area(lookout,'slabs',-2.55,front,2.55,1.75,deckHeight+.008);
 area(lookout,'slabs',left,edge,right,front,deckHeight+.008);
 for(const {face,w,d,n,t,h,foot,back} of stoops){
   const q=draw(face),light=[home,xin.one,xin.two].includes(face);
   if(face!==yard)q(0,(d+back)/2,h/2,w,h,d-back,light?'#e1dac5':'#a5a39d');
   if(face!==yard&&face!==lookout)area(face,'slabs',-w/2,back,w/2,d,h+.005);
   for(let j=0;j<n;j++){
     const v=foot-(j+.5)*t,z=h*(j+1)/n;
     q(0,v,z/2,w,z,t+.002,light?'#ded3b6':face===store?'#908f8a':'#aca79b');
     if(light){
       for(const s of [-1,1])sign(face,2.202*s,v+t*.5+.006,z-.081,.361,.113,'stepNotice');
       q(0,v+t*.218,z+.006,w,.011,.014,'#897761');
       if(!low)for(let k=-8;k<=8;k++)q(k*.586,v+t*.5+.002,z-.08,.004,.156,.003,'#aba89a')
     }
     q(0,v+t*.34,z+.004,w,.011,.029,light?'#887350':'#585a54')
   }
   if(face===store){
     for(let i=0;i<n;i++){
       q(0,d+t*i+.361,h*(1-i/n)-.024,w+.029,.039,.048,'#777570');
       for(let j=1;j<3;j++)q((j/3-.5)*w,d+t*(i+.5),h*(1-i/n)+.002,.011,.005,t-.047,'#676968')
     }
     for(const s of [-1,1])q(s*1.589,5.319,.653,.231,.013,.034,'#e6c636')
   }
   if(light)for(const s of [-1,1]){
     q(s*5.07,1.26,.716,.21,1.43,2.54,'#d5d6c5');
     for(let i=0;i<4;i++)q(s*5.07,d+t*(i+.5),.67-i*.063,.21,1.34-.126*i,t,'#d5d6c5');
     rod(face,[s*5.07,d,1.44],[s*5.07,foot,.92],.19,'#d8d4c5')
   }
   if(face===lookout){
     for(const s of [-1,1]){
       const x=(w/2-.09)*s;
       for(const k of [.56,1.04]){
         q(x,(d+back)/2,h+k,.065,.065,d-back,'#677171');
         rod(face,[x,d,h+k],[x,foot,k],.065,'#7f8988')
       }
       for(let i=0;i<=n;i+=4)q(x,d+t*i,h*(1-i/n)+.51,.069,1.07,.069,'#4d5758',posts);
       for(let v=d-1.25;v>=back;v-=1.25)q(x,v,h+.51,.07,1.07,.07,'#656f70',posts)
     }
   }
 }
 const q=draw(lookout);
 q((left+right)/2,(edge+front)/2,deckHeight-.153,right-left,.306,front-edge,'#b6b09f');
 for(const [a,b,c,d] of deckRails){
   const n=Math.ceil(Math.hypot(c-a,d-b)/.26);
   for(const z of [.14,1.064])segment(lookout.at(a,b),lookout.at(c,d),deckHeight+z,.08,.061,ink);
   for(let i=0;i<=n;i++){
     const w=i%6?.032:.075;
     q(a+(c-a)*i/n,b+(d-b)*i/n,deckHeight+.54,w,1.064,w,'#545b5b')
   }
 }
 for(const tree of xinGrove){
   const f=frame(tree,0),r=trunkRadius(tree)*2.14,a=draw(f);
   a(0,0,.712,r,1.44,r,'#e6e2d4',posts);
   if(tree[2]<5||tree[2]>6)continue;
   for(let i=0;i<7;i++){
     const t=i*Math.PI*2/7;
     rod(f,[0,0,2.35],[Math.cos(t)*.83,Math.sin(t)*.83,1.02],.17,'#736654');
     rod(f,[0,0,2.11],[Math.cos(t)*.69,Math.sin(t)*.69,1.06],.19,'#eee7d9')
   }
 }
}
