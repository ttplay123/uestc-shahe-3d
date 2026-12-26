import {data,d2,basis,lerpXY} from './places.js';

const {a,b,width}=data.edits.covered;
const start=data.network.nodes[a],end=data.network.nodes[b];
const len=d2(start,end),az=Math.atan2(end[1]-start[1],end[0]-start[0]);
const c=Math.cos(az),s=Math.sin(az);
const at=basis(start,az);
export function inCovered(p,r=0){
 const x=p[0]-start[0],y=p[1]-start[1],along=x*c+y*s;
 return along>=-.87&&along<len+.87&&Math.abs(x*s-y*c)<width/2-.1-r
}
export function coveredSides([ring]){
 const left=ring.findIndex(p=>d2(p,start)<.01),right=ring.findIndex(p=>d2(p,end)<.01);
 const last=ring.length-1;
 const side=(i,dir)=>{
   const p=ring[i],q=ring[(i+last+dir)%last];
   return lerpXY(p,q,width*.5/d2(p,q))
 };
 const strip=(i,j)=>{
   const a=side(i,1),b=side(j,-1),pts=[a];
   for(let k=(i+1)%last;k!==j;k=(k+1)%last)pts.push(ring[k]);
   return [pts.concat([b,a])]
 };
 return [strip(left,right),strip(right,left)]
}
export function cover(plane,glowing){
 const f=plane(start,az);
 f(len/2,0,3.73,len+.16,1.04,width+.09,'#d5cdbc');
 f(len/2,0,4.45,len+.202,.44,width+.12,'#e5dfd2');
 f(len/2,0,.015,len+.08,.03,width,'#ada8a1');
 for(const y of [-1,1])f(len/2,y*(width/2-.04),.62,len,.94,.09,'#a69987');
 for(let i=1;i<=3;i++)f(len*i*.25,0,3.19,.19,.068,1.5,'#fff4cd',glowing)
}
