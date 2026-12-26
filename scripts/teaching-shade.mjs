import sharp from 'sharp';
import {writeFile} from 'node:fs/promises';
import {teachingLevels} from '../src/teaching-plan.js';
import {design} from '../src/teaching-design.js';
import {within} from '../src/teaching-grid.js';
import {fieldOrigin,fieldWidth,fieldHeight,fieldScale,probeStep,probeBase,probeOffset} from '../src/teaching-atlas.js';

// A shallow voxel volume at each level stores diffuse enclosure. The
// shader samples slightly in front of a surface to get corner shadows,
// also on the walls, overhangs, casings and the sides of the stairs.
// 12 heights in the RGB channels of four tiles, one filtered lookup pair.
const W=fieldWidth/2,H=fieldHeight/2,N=12,S=W*H,scale=fieldScale/2;
const fill=new Float32Array(S*N);
function bake(level,objects){
 const [x0,z0,u,v]=fieldOrigin(level);
 const Y0=probeBase+(level.layer?probeOffset:0);
 for(const o of objects){
   const {x,z,y,w,d,h,a,c,type}=o;
   if(type!=='box'&&type!=='post'&&type!=='slab'||o.rx||o.rz||c==='glow'||c==='day'||c==='amber')continue;
   const ring=type==='slab'&&o.path;
   const post=type==='post';
   if(!ring&&(Math.min(w,d)<.053&&h<.7||w*d*h<.019||Math.max(w,d,h)<.28))continue;
   const half=ring?h*.5:h/2;
   const center=y+(ring?half:0);
   const height=Math.max(.203,half+.024);
   const y1=Math.max(0,Math.ceil((center-Y0-height)/probeStep-.56));
   const y2=Math.min(N-1,Math.floor((center-Y0+height)/probeStep+.56));
   if(y2<y1)continue;
   const C=Math.cos(a),s=Math.sin(a);
   const cx=(x-x0)*scale+u/2-.5,cz=(z-z0)*scale+v/2-.5;
   const dx=Math.max(.176,w/2+.024),dz=Math.max(.176,d/2+.024);
   const ex=dx*Math.abs(C)+dz*Math.abs(s),ez=dx*Math.abs(s)+dz*Math.abs(C);
   let l=-ex,r=ex,t=-ez,b=ez;
   if(ring){
     l=Math.min(...ring.map(p=>p[0]));t=Math.min(...ring.map(p=>p[1]));
     r=Math.max(...ring.map(p=>p[0]));b=Math.max(...ring.map(p=>p[1]))
   }
   const i0=Math.max(0,Math.floor(cx+l*scale)),i1=Math.min(W-1,Math.ceil(cx+r*scale));
   const j0=Math.max(0,Math.floor(cz+t*scale)),j1=Math.min(H-1,Math.ceil(cz+b*scale));
   for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){
     const p=(i-cx)/scale,q=(j-cz)/scale;
     const dist=ring?(within(p,q,ring)?1:-1):post?dx-Math.hypot(p,q):
       Math.min(dx-Math.abs(p*C-q*s),dz-Math.abs(p*s+q*C));
     const plan=Math.min(1,.5+dist*scale);
     if(plan<=0)continue;
     for(let k=y1;k<=y2;k++){
       const blend=Math.min(1,.5+(height-Math.abs(Y0+probeStep*k-center))/probeStep);
       const id=i+j*W+S*k;
       fill[id]=Math.max(fill[id],plan*blend)
     }
   }
 }
}
// Two compact separable kernels. Running sums keep setup linear in the
// number of probes. No mobile raymarch or screen-space flicker.
function diffuse(source,xz,vertical){
 let from=source,to=new Float32Array(from.length);
 function blur(n,stride,r){
   if(!r)return;
   const block=n*stride;
   for(let i=0;i<from.length;i+=block)for(let j=i;j<i+stride;j++){
     let sum=0,p=j;
     for(let k=0;k<r;k++)sum+=from[j+stride*k];
     for(let k=0;k<n;k++,p+=stride){
       if(k+r<n)sum+=from[p+stride*r];
       if(k>r)sum-=from[p-stride*(r+1)];
       to[p]=sum/(1+Math.min(r,k)+Math.min(r,n-k-1))
     }
   }
   const tmp=to;to=from;from=tmp
 }
 for(let i=0;i<2;i++){
   blur(W,1,xz);
   blur(H,W,xz);
   blur(N,S,vertical)
 }
 return from
}
export async function bakeShade(){
 const records=teachingLevels.map(design);
 for(const lev of teachingLevels){
   const shapes=records.filter(r=>r.id===lev.id).flatMap(r=>r.shapes);
   for(const o of lev.objects){
     if(o.decor||!['tea','patioTable','shortTable','counter','ruby','tub','pot','kiosk','blueVase'].includes(o.kind))continue;
     shapes.push({...o,type:'box',y:o.y+o.h/2,w:o.w*.848,d:o.d*.856})
   }
   bake(lev,shapes)
 }
 const contact=diffuse(fill.slice(),1,1);
 const broad=diffuse(fill,4,2);
 const pixels=new Uint8Array(N*S);
 for(let k=0;k<N;k++){
   const tile=Math.floor(k/3),origin=(tile%2)*W+Math.floor(tile/2)*S*2;
   for(let j=0;j<H;j++){
     let id=k*S+j*W,dest=(origin+j*W*2)*3+k%3;
     for(let i=0;i<W;i++,id++,dest+=3){
       pixels[dest]=Math.min(255,Math.round(255*(contact[id]*.577+broad[id]*.644)))
     }
   }
 }
 const blob=await sharp(pixels,{raw:{width:fieldWidth,height:fieldHeight,channels:3}})
   .webp({quality:92,smartSubsample:true,effort:6}).toBuffer();
 await writeFile(new URL('../src/art/teaching-shade.webp',import.meta.url),blob);
 console.info('Teaching shade probes',N*S,blob.length)
}
