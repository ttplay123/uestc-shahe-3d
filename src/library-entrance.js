import {L} from './library-furniture.js';

// The two black gates pivot at the cabinets. The clear winter strips
// above the threshold have a fixed head rail and flexible lower hems.
export const bladeProfile=[[-.5,-.5],[-.5,.477],[.14,.493],[.364,.461],[.48,.389],[.5,.31],[-.219,-.5]];
const edge=[-2.194,-1.826,-1.489,-1.18,-.885,-.59,-.295,0,.295,.59,.885,1.18,1.489,1.826,2.194];
const top=2.247,step=.544,depth=-.354;
const clamp=t=>Math.max(0,Math.min(1,t));
const ease=a=>{const t=clamp(a);return t*t*(3-2*t)};
export function strips(k,s){
 const {box,kinetic}=k;
 const mid=L.entry*s;
 box(mid,depth,top+.031,4.475,.114,.079,'#bac0bd','metal');
 for(let i=0;i<edge.length-1;i++){
   const x=mid+(edge[i]+edge[i+1])*.5,w=edge[i+1]-edge[i];
   box(x,depth,top-.012,w-.02,.063,.041,'#858e8b','metal');
   for(let j=0;j<4;j++){
     const h=top-step*(j+.5),code=i*4+j;
     kinetic('pvc',code,x,depth,h,w-.008,.008,step,i%2?'#b9ccd1':'#c2d3d4','glass');
     kinetic('seam',code,x-w*.5,depth,h,.011,.014,step,'#475156','metal');
   }
 }
}
export function shutter(a,point,eye){
 const [,type,id,x,d,h,w,b,t]=a;
 const s=Math.sign(x);
 if(type==='flap'){
   const side=id%2===1?1:-1;
   const lane=L.entry+(Math.floor(id/2)%2?1:-1)*L.channel*.5;
   const near=p=>p?ease(1.932-Math.hypot((p[0]-lane*s)*1.733,p[1]-d)):0;
   const progress=Math.max(near(point),near(eye));
   const angle=side*progress*1.517+(s*side<0?Math.PI:0);
   return [progress,x+(Math.cos(angle)-s*side)*w*.5,d+Math.sin(angle)*w*.5,h,w,b,t,angle]
 }
 const i=Math.floor(id/4),j=id%4;
 const u=(edge[i]+edge[i+1])/2;
 const lane=u>0?.59:-.59;
 const near=p=>p?ease(1.572-Math.hypot((p[0]-L.entry*s-u)*1.353,(p[1]-d)*.91)):0;
 const progress=Math.max(near(point),near(eye));
 const lift=progress*(.77+.23*Math.cos(u*2.89));
 // The top strip stays vertical. Each succeeding joint deflects a
 // little more, without a moving edge losing contact with its neighbour.
 let dx=0,dd=0,dy=0;
 for(let l=0;l<=j;l++){
   const angle=lift*[.26,.593,.481,.179][l],bend=Math.sin(angle)*step;
   const rx=Math.sign(u-lane)*bend*.927,rd=s*bend*.375,ry=step*Math.cos(angle);
   if(l===j)return [progress,x+dx+rx/2,d+dd+rd/2,h+dy+(step-ry)/2,w,b,t,0,-rx,ry,rd];
   dx+=rx;dd+=rd;dy+=step-ry
 }
}
