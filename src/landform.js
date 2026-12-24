import * as T from 'three';
import {atlasWidth as width,atlasHeight as height,texels} from './lawn-grid.js';
import {bindGround,contacts,pavingDatum} from './ground-contact.js';
import {layKerbs,pavingRise} from './road-edges.js';
import {sidewalkRise,bankHeight} from './edge-profile.js';
import {plantEdges} from './garden-edges.js';
import {refineGround} from './terrain-faces.js';

const sites=new WeakMap();
const clamp=x=>Math.min(1,Math.max(0,x));
const fade=x=>x*x*(3-2*x);
function undulation(x,y){
 // Shallow swales, not independently jittered vertices. The shorter wave
 // breaks up the long grade when cycling along a row of trees.
 const a=Math.sin(x*.79+Math.sin(y*.83))*Math.cos(y*.67-.29*x);
 const b=Math.sin(x*1.53+.92*y)*Math.sin(.54*x-1.35*y);
 return Math.max(.008,.061+.031*a+.018*b+.012*Math.sin(x*.284+y*.435))
}

// Natural, uncovered islands are part of the terrain mesh itself. A
// vertex can rise only if *all four* incident squares are natural grass.
// Keeping runs of unused vertices out of each row also keeps the distant
// part of the 1.5 km base plane cheap on mobile.
export function landscapeFloor(extent,mask,faces){
 const pos=[],uv=[],indices=[],half=extent/2;
 let prev=[];
 function row(y,xs){
   const current=[];
   for(const [x,h] of xs){
     current.push(pos.length/3);pos.push(x,y,h);
     uv.push(.5+x/extent,.5+y/extent)
   }
   if(prev.length){
     let i=0,j=0;
     while(i<prev.length-1||j<current.length-1){
       const a=prev[i],b=current[j];
       const take=j+1===current.length||i+1<prev.length&&pos[prev[i+1]*3]<=pos[current[j+1]*3];
       const c=take?prev[++i]:current[++j];
       indices.push(a,c,b);
       faces.add(pos[a*3],pos[a*3+1],pos[a*3+2],pos[c*3],pos[c*3+1],pos[c*3+2],pos[b*3],pos[b*3+1],pos[b*3+2])
     }
   }
   prev=current
 }
 // Small unmapped remnants are mostly the thin strips at the fence.
 // Half-stride sampling retains their shallow relief right up to the path.
 const stride=2,spacing=stride/texels,nx=width/stride,ny=height/stride;
 const heights=new Float32Array(nx*ny);
 for(let j=1;j<ny-1;j++)for(let i=1;i<nx-1;i++){
   const pixel=(ny-j)*stride*width+i*stride;
   if(mask[pixel]!==255)continue;
   let ok=true;
   for(let v=-stride;v<stride&&ok;v++){
     const k=pixel+v*width;
     for(let u=-stride;u<stride;u++)if(mask[k+u]!==255){ok=false;break}
   }
   if(ok)heights[j*nx+i]=undulation((i-nx/2)*spacing,(j-ny/2)*spacing)
 }
 row(-half,[[-half,0],[half,0]]);
 for(let j=0;j<ny;j++){
   const y=(j-ny/2)*spacing,xs=[[-half,0]];
   for(let i=0;i<nx;i++){
     const n=j*nx+i;
     if(heights[n]||heights[n-1]||heights[n+1]||
        heights[n-nx]||heights[n-nx-1]||heights[n-nx+1]||
        heights[n+nx]||heights[n+nx-1]||heights[n+nx+1])
       xs.push([(i-nx/2)*spacing,heights[n]])
   }
   xs.push([half,0]);row(y,xs)
 }
 row(half,[[-half,0],[half,0]]);
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(indices);
 g.computeVertexNormals();
 return g
}

export function prepareGround(scene,paving,mask){
 const {locate,runs}=layKerbs(scene,paving),faces=contacts();
 const garden=plantEdges(scene,paving,mask,locate);
 // Feather the measured turf to zero at the paving, kerb and courtyard
 // boundaries. A smooth sub-texel weight avoids a staircase at diagonals.
 function coverage(i,j){
   if(i<2||j<2||i>=width-2||j>=height-2)return 0;
   const k=i+j*width,v=mask[k];
   if(v!==36&&v!==42&&v!==57)return 0;
   if(mask[k-1]!==v||mask[k+1]!==v||mask[k-width]!==v||mask[k+width]!==v)return 0;
   let sum=0;
   for(const t of [-2*width,0,2*width])
     for(const s of [-2,0,2])if(mask[k+s+t]===v)sum++;
   return fade(clamp((sum-4)/5))
 }
 function lift(x,y){
   const verge=pavingRise(locate,x,y);
   const X=width/2+x*texels-.5,Y=height/2-y*texels-.5,i=Math.floor(X),j=Math.floor(Y);
   const n=mask[j*width+i];
   if(n!==36&&n!==42&&n!==57)return verge;
   const u=fade(X-i),v=fade(Y-j);
   const wt=(1-v)*((1-u)*coverage(i,j)+u*coverage(i+1,j))+
               v*((1-u)*coverage(i,j+1)+u*coverage(i+1,j+1));
   return verge+wt*undulation(x,y)*(1-verge/sidewalkRise)
 }
 // Grass has a separate, slightly higher shoulder behind its narrow
 // edging. Interpolate toward the interior over one stride, so a blade
 // and a tyre sample precisely the triangles drawn at the raised seam.
 function liftLawn(x,y){
   const ground=lift(x,y),b=garden.bank(x,y);
   if(!b.h)return ground;
   const r=fade(clamp(1-Math.abs(b.side)/1.34));
   return ground+r*Math.max(0,pavingRise(locate,x,y)+bankHeight*b.h-ground)
 }
 const obj={...garden,locate,lift,liftLawn,faces,runs,datum:pavingDatum(paving),asphalt:paving.north.asphalt};
 sites.set(scene,obj);bindGround(obj);
 return obj
}

export function levelFaces(scene,parts,raised){
 const land=raised&&sites.get(scene);
 const points=[],indices=[],delta=[];
 for(const [outer,...holes] of parts){
   const toV=ring=>ring.map(p=>new T.Vector2(...p));
   const vertices=[outer,...holes].flat(),offset=points.length;
   const base=T.ShapeUtils.triangulateShape(toV(outer),holes.map(toV)).flat();
   if(land){
     const {points:list,z,tris}=refineGround(vertices,base,land.plots.has(parts)?land.liftLawn:land.lift);
     for(let i=0;i<list.length;i++){
       points.push(list[i]);delta.push(z[i])
     }
     for(let i=0;i<tris.length;i+=3){
       const a=tris[i],b=tris[i+1],c=tris[i+2];
       indices.push(offset+a,offset+b,offset+c);
       land.faces.add(list[a][0],list[a][1],z[a],list[b][0],list[b][1],z[b],list[c][0],list[c][1],z[c])
     }
   }else{
     for(const p of vertices){points.push(p);delta.push(0)}
     for(const t of base)indices.push(t+offset)
   }
 }
 return {points,indices,delta}
}
