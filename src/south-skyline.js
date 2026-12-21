import * as T from 'three';
import {prng} from './architecture.js';
import {south} from './places.js';

// Only the silhouettes immediately beyond the photographed road and the
// distant view past the library. These are recessed into mapped blocks
// without storey data. Their apparent heights are estimates from the ride.
export const skyline=[
 // OSM footprint, centre x/z, upper mass width/depth, height, cladding
 [1342583772,190.99,134.9,26.67,20.41,78,0],
 [1342583778,143.86,136.48,29.92,22.15,86,0],
 [1342583778,89.43,136.37,26.62,21.03,71,1],
 [1342583779,-31.15,192.13,28.87,23.81,74,1],
 [1342583783,-98.21,143.78,29.2,22.42,81,2],
 [1342583784,-152.65,140.59,32.82,18.42,62,0],
 [1342583780,-227.52,142.45,32.26,19.15,72,0],
 [1342679341,-385.51,-8.74,35.13,13.36,69,2],
 [1342679344,-372.86,-42.93,22.17,12.58,65,1]
];
const finishes=['#cab99c','#d0c3ac','#84919b'];
function cladding(k){
 const ctx=document.createElement('canvas').getContext('2d'),rng=prng(217+k);
 ctx.canvas.width=512;ctx.canvas.height=1024;
 const rect=(x,y,w,h,col)=>{ctx.fillStyle=col;ctx.fillRect(x,y,w,h)};
 rect(0,0,512,1024,finishes[k]);
 for(let row=0;row<24;row++){
   const y=row*1024/24;
   rect(0,y,512,4,k===2?'#546275':'#827e76');
   rect(0,y+4,512,2,k===2?'#a4b4c2':'#ded6bc');
   for(let i=0;i<10;i++){
     const x=i*51.2,broad=k!==0||i%5===1||i%5===3;
     const u=broad?x:x+4,v=broad?51:43;
     rect(u,y+6,v,33,'#39404a');
     const glass=k===2?['#637b91','#8797ac','#5c6c79']:['#7b858e','#565e6a','#9aa5aa','#686868'];
     for(let j=0;j<3;j++)rect(u+2+j*(v-2)/3,y+8,(v-3)/3-2,27,glass[Math.floor(rng()*glass.length)]);
     rect(u,y+26,v,2,'#4b5258');
     if(!broad&&rng()>.65){
       rect(x+32,y+30,15,11,'#ccc7bc');
       rect(x+34,y+32,8,7,'#9c9d97')
     }
   }
 }
 const map=new T.CanvasTexture(ctx.canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=3;
 return new T.MeshLambertMaterial({map})
}
export function southSkyline({draw,localBatches}){
 const q=draw(south.axis),rows=[[],[],[]];
 for(const [,x,z,w,d,h,k] of skyline){
   const stone=finishes[k],dark=k===2?'#455261':'#7a7060';
   q(x,z,h/2,w,h,d,'#fff',rows[k]);
   for(const s of [-1,1]){
     for(const t of [-1,1]){
       const u=x+s*(w/2-.542),v=z+t*(d/2-.427);
       q(u,v,h/2,1.33,h+1.23,1.71,stone);
       q(u,v,h+.901,1.351,.756,1.632,dark)
     }
     for(const n of k===1?[.28,.54,.73]:[.36,.69]){
       q(x+s*w*n/2,z,h/2,k===1?1.82:.995,h+.71,d+1.01,stone);
       q(x,z+d*s*n/2,h/2,w+.821,h+.7,1.046,stone)
     }
   }
   q(x,z,h+.218,w+.71,.77,d+.959,dark);
   q(x,z,h+1.573,w*.689,2.47,d*.83,stone);
   q(x,z,h+2.918,w*.715,.29,d*.849,dark);
   if(k===2)q(x,z,h+3.631,w*.455,1.222,d*.618,stone)
 }
 for(const [k,batch] of rows.entries())localBatches(batch,new T.BoxGeometry(),cladding(k),false,159)
}
