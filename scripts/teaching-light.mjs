import sharp from 'sharp';
import {bakeShade} from './teaching-shade.mjs';
import {teachingLevels} from '../src/teaching-plan.js';
import {design} from '../src/teaching-design.js';
import {fieldOrigin,fieldWidth as W,fieldHeight as H,fieldScale as scale} from '../src/teaching-atlas.js';

// Bake diffuse light pools and the soft occlusion of non-moving objects.
// No ray traces, point-light loops, or canvas work during a scene change.
// Red holds ambient access, green diffuse energy, blue amber contribution.
const data=new Uint8Array(W*H*3),energy=new Float32Array(W*H),heat=energy.slice(),ao=energy.slice();
function raster(lev){
 const [x0,z0,u,v]=fieldOrigin(lev);
 function visit(x,z,rx,rz,fn){
   const a=(x-x0)*scale+u-.5,b=(z-z0)*scale+v-.5;
   const l=Math.max(0,Math.floor(a-rx*scale)),r=Math.min(W-1,Math.ceil(a+rx*scale));
   const t=Math.max(0,Math.floor(b-rz*scale)),B=Math.min(H-1,Math.ceil(b+rz*scale));
   for(let j=t;j<=B;j++)for(let i=l;i<=r;i++)fn(i+W*j,(i-a)/scale,(j-b)/scale)
 }
 function shadow(o,w,d,power=1,r=.535){
   const {x,z,a}=o,c=Math.cos(a),s=Math.sin(a);
   const rx=(w*Math.abs(c)+d*Math.abs(s))/2,rz=(w*Math.abs(s)+d*Math.abs(c))/2;
   visit(x,z,rx+r*2,rz+r*2,(k,u,v)=>{
     const dx=Math.max(0,Math.abs(u*c-v*s)-w/2),dz=Math.max(0,Math.abs(v*c+u*s)-d/2);
     const q=dx*dx+dz*dz;
     ao[k]+=power*(.718*Math.exp(-q*38)+.439*Math.exp(-q/(r*r)))
   })
 }
 function warm(o){
   const {x,z,r,power,warm}=o;
   visit(x,z,r*2,r*2,(k,u,v)=>{
     const t=(u*u+v*v)/(r*r),E=power*(Math.exp(-1.482*t)+.21*Math.exp(-7.6*t));
     energy[k]+=E;heat[k]+=E*warm
   })
 }
 const {lights}=design(lev);
 lights.forEach(warm);
 for(const s of lev.walls){
   if(s.kind==='rail'||s.upperOnly)continue;
   shadow(s,s.w,s.d,1.32,.618)
 }
 for(const o of lev.objects){
   if(o.decor||['shell','staff','patio'].includes(o.kind))continue;
   const small=o.w*o.d<2;
   const pier=['drum','octagon','square','halo','courtPost'].includes(o.kind);
   const scale=pier?1.048:small?.887:.993;
   shadow(o,o.w*scale,o.d*scale,pier?1.483:small?.918:1.159,pier?.769:small?.448:.678)
 }
 if(lev.layer){
   for(const [x,z,w,d] of [[177,42.1,7.46,.593],[172.74,40.21,.51,2.96],[181.33,41.13,.57,1.37]])shadow({x,z,a:0},w,d)
 }
}
for(const lev of teachingLevels)raster(lev);
for(let i=0;i<W*H;i++){
 data[3*i]=Math.round(255*Math.exp(-ao[i]*.914));
 data[3*i+1]=Math.round(255*(1-Math.exp(-energy[i]*.548)));
 data[3*i+2]=Math.round(255*(1-Math.exp(-heat[i]*.593)))
}
const bytes=await sharp(data,{raw:{width:W,height:H,channels:3}}).webp({quality:84,smartSubsample:true,effort:6}).toBuffer();
await import('node:fs/promises').then(m=>m.writeFile(new URL('../src/art/teaching-light.webp',import.meta.url),bytes));
console.info('Teaching lightmap',W,H,bytes.length);
await bakeShade();
