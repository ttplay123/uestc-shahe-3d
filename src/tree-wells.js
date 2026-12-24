import * as T from 'three';
import {groundPack} from './campus-visibility.js';
import {groundY,surfaceIndex} from './ground-contact.js';
import {frame} from './north-grid.js';
import {streetParts} from './street-mesh.js';

// Rims are cut to the *result* of clipping the pit, including corners
// trimmed by the kerb. Individual courses follow the real terrain at
// each end instead of vanishing inside a rising pavement.
export function treeWells(scene,plots,trees,az,radius,datum){
 const cover=[],inside=surfaceIndex();
 inside.add(plots,1);
 function well(t){
   const f=frame(t,az);
   if(!inside.sample(t[0],t[1]))return;
   for(let i=0;i<6;i++){
     const a=i*1.04719755+.18*Math.sin(t[0]+.13*t[1]),r=radius*.614;
     const x=Math.sin(a)*r,z=Math.cos(a)*r;
     const p=f.at(x,z);
     if(!inside.sample(...p))continue;
     const s=.79+.21*Math.cos(i*t[1]);
     cover.push({center:p,az:a+t[0],width:s,depth:s,scaleY:s,base:Math.max(datum,groundY(...p))-.008})
   }
 }
 for(const t of trees)well(t);
 streetParts(scene,'sedgeLow',cover,false);
 // Split along the exact polygon edges, stitching a shallow bevel to
 // the top of the lip with a dark return on the soil side.
 const p=[],colors=[],index=[];
 for(const [outer] of plots){
   const ring=[];
   for(let i=0;i<outer.length;i++){
     const a=outer[i],b=outer[(i+1)%outer.length];
     const dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy);
     if(len<.012)continue;
     const n=Math.ceil(len/.386);
     for(let j=0;j<n;j++){
       const x=a[0]+j*dx/n,y=a[1]+j*dy/n;
       ring.push({x,y,nx:dy/len,ny:-dx/len,h:Math.max(datum,groundY(x,y))})
     }
   }
   const n=ring.length;
   if(n<3)continue;
   for(let j=0;j<n;j++){
     const a=ring[j],b=ring[(j+n-1)%n],div=Math.max(.91,1+a.nx*b.nx+a.ny*b.ny);
     a.px=(a.nx+b.nx)/div;a.py=(a.ny+b.ny)/div
   }
   const edge=[[-.042,-.056],[-.042,.029],[-.027,.043],[.027,.043],[.042,.029],[.042,-.056]];
   const tints=[.74,1.14,1,1.04,.75];
   for(let j=0;j<n;j++){
     for(let k=0;k<5;k++){
       const m=p.length/3,c=tints[k];
       for(const t of [ring[j],ring[(j+1)%n]])for(let i=k;i<=k+1;i++){
         const [s,h]=edge[i];
         p.push(t.x+s*t.px,t.h+h,-t.y-s*t.py);
         colors.push(c*.376,c*.347,c*.292)
       }
       index.push(m,m+1,m+2,m+1,m+3,m+2)
     }
   }
 }
 if(!p.length)return;
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 g.setIndex(index);g.computeVertexNormals();
 const m=new T.Mesh(g,new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true}));
 m.name='Recessed tree wells';m.receiveShadow=true;
 groundPack(m);scene.add(m)
}
