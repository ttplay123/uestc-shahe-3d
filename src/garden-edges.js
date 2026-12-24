import * as T from 'three';
import {groundPack} from './campus-visibility.js';
import {groveSoil} from './worksite.js';
import {cell,texels,atlasWidth,atlasHeight} from './lawn-grid.js';
import {border as face} from './edge-profile.js';
import {surfaceIndex} from './ground-contact.js';
import {pavingRise,shoulderField} from './road-edges.js';

// The material on the other side matters. A path needs a low edging,
// a motor lane already has a tall kerb, and an isolated hedge its own cap.
const pavingKinds=new Set(['slabs','concrete','brick','plaza','bands','forecourt','threshold']);
function key(a,b){
 return a[0]<b[0]||a[0]===b[0]&&a[1]<b[1]?a+';'+b:b+';'+a
}
function each(parts,visit){
 for(const rings of parts)for(let i=0;i<rings.length;i++){
   const r=rings[i];
   let area=0;
   for(let j=0;j<r.length;j++){
     const a=r[j],b=r[(j+1)%r.length];area+=a[0]*b[1]-b[0]*a[1]
   }
   // Clockwise outside. Each normal points INTO the planting.
   visit((area<0)===(i===0)?r:[...r].reverse())
 }
}
const fade=t=>t<=0?0:t>=1?1:t*t*(3-2*t);
const stone= ['#8b8273','#d3cbbc','#bdb7a7','#afab99','#6e695e'].map(s=>new T.Color(s));
const bedTone= ['#726d61','#beb8ab','#afa899','#989589','#625e55'].map(s=>new T.Color(s));
export function plantEdges(scene,paving,mask,road){
 const hard=new Map(),plots=new Set(),sheets=surfaceIndex(),borders=[];
 function lawn(polys){
   plots.add(polys);
   sheets.add(polys,1)
 }
 for(const [z,parts] of Object.entries(paving)){
   for(const [k,ps] of Object.entries(parts)){
     if(k==='grass'||k==='lawn')lawn(ps);
     else if(pavingKinds.has(k))each(ps,r=>{
       for(let i=0;i<r.length;i++)hard.set(key(r[i],r[(i+1)%r.length]),z)
     })
   }
 }
 function turf(x,y){
   if(Math.abs(x)*texels>=atlasWidth*.5||Math.abs(y)*texels>=atlasHeight*.5)return false;
   const m=mask[cell(x,y)];
   return m===255||m===groveSoil*1000||(m===36||m===42)&&!!sheets.sample(x,y)
 }
 for(const [zone,ps] of [['north',paving.north.grass],['south',paving.south.lawn]]){
   each(ps,ring=>{
     const sides=[];
     for(let i=0;i<ring.length;i++){
       const A=ring[i],B=ring[(i+1)%ring.length];
       const u=B[0]-A[0],v=B[1]-A[1],length=Math.hypot(u,v);
       if(length<.001)continue;
       const nx=v/length,ny=-u/length;
       const paved=hard.get(key(A,B));
       const n=paved?Math.ceil(length/1.29):1;
       for(let j=0;j<n;j++){
         const x=A[0]+u*j/n,y=A[1]+v*j/n;
         sides.push({x,y,nx,ny,paved,len:length/n});
       }
     }
     const count=sides.length;
     for(let i=0;i<count;i++){
       const a=sides[(i+count-1)%count],b=sides[i];
       const dot=a.nx*b.nx+a.ny*b.ny;
       const joint=!!a.paved&&!!b.paved&&dot>-.4;
       b.px=joint?(a.nx+b.nx)/(1+dot):b.nx;
       b.py=joint?(a.ny+b.ny)/(1+dot):b.ny;
       if(!b.paved&&!a.paved)continue;
       const q=road(b.x,b.y),dist=Math.abs(q.side);
       // Join the raised footway where the two courses meet. Drop the
       // last stone into the road return rather than crossing its paint.
       b.h=(joint?1:.38)*(q.h?fade((dist-.16)/.65):1);
       b.height=pavingRise(road,b.x,b.y)
     }
     for(let i=0;i<count;i++){
       const a=sides[i],b=sides[(i+1)%count];
       if(!a.paved||a.len<.013||Math.max(a.h,b.h)<.01)continue;
       const x=(a.x+b.x)*.5+a.nx*.13,y=(a.y+b.y)*.5+a.ny*.13;
       if(!sheets.sample(x,y))continue;
       const end=!b.paved||a.nx*b.nx+a.ny*b.ny<=-.4?{...b,px:a.nx,py:a.ny}:b;
       borders.push({a,b:end,len:a.len,zone})
     }
   })
 }
 const bank=shoulderField(borders);
 const points=[],colors=[],idx=[],uv=[];
 for(const {a,b,zone,len} of borders){
   const base=zone==='south'?.036:.042;
   const palette=zone==='south'?bedTone:stone;
   const tone=.955+.055*Math.sin(23*a.x+36*a.y);
   for(let i=1;i<face.length;i++){
     const k=points.length/3,c=palette[i-1];
     for(const end of [a,b]){
       for(const [l,h] of [face[i-1],face[i]]){
         const level=h<0?Math.min(-.017,end.height+h):end.height+end.h*h;
         points.push(end.x+l*end.px,base+level,-end.y-l*end.py);
         colors.push(c.r*tone,c.g*tone,c.b*tone);
         uv.push(end===a?0:len,l)
       }
     }
     idx.push(k,k+1,k+2,k+1,k+3,k+2)
   }
 }
 const g=new T.BufferGeometry();
 for(const [k,a,n]of [['position',points,3],['color',colors,3],['uv',uv,2]])g.setAttribute(k,new T.Float32BufferAttribute(a,n));
 g.setIndex(idx);g.computeVertexNormals();
 const m=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
 const mesh=new T.Mesh(g,m);
 mesh.name='Garden edging';mesh.receiveShadow=true;groundPack(mesh);scene.add(mesh);
 return {borders,bank,plots,turf}
}
