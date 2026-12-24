// Distant silhouettes for the orbit camera. These never overlap their full
// counterparts and use neither the book/sign atlas nor the Blender asset pack.
import {section,split} from './library-kit.js';
import {base,L,sides,trees,islands,parasols} from './library-furniture.js';

const skin='#d8dbd8',frame='#c7cdcc';
function gallery({box,face}){
 const top=L.roof-.17;
 box(0,(L.rail+L.stairEnd)/2,top/2,L.core*2+.204,L.stairEnd-L.rail+.214,top,skin,'skin');
 box(7.385,15.59,top/2,3.571,3.664,top,skin,'skin');
 for(let n=1;n<=4;n++){
   const y=base(n);
   if(n<4){
     const z=y+L.rise*.5+1.811;
     box(0,L.stairEnd+.136,z,7.43,.071,2.079,'#72848b','pane');
     for(let j=-2;j<=2;j++)box(j*1.487+.742,L.stairEnd+.182,z,.067,.044,2.081,frame);
     box(0,L.stairEnd+.182,z+.324,7.438,.044,.073,frame)
   }
   for(const s of sides){
     const along=(x,d,X,D)=>{
       const {q,w}=face(x*s,d,X*s,D);
       q(w/2,0,y+1.857,w,.162,4.13,skin,'skin');
       q(w/2,-s*.122,y+1.948,w,.046,2.471,
         ['','#536e92','#8b999f','#587788','#667e8c'][n],'pane');
       split(0,w,Math.round(w/1.264),(u,b)=>q(u+b*.5,-s*.155,y+1.943,.074,.031,2.485,frame));
       q(w/2,-s*.153,y+2.541,w,.041,.063,frame);
     };
     along(L.core,L.walk,L.glass,L.walk);
     // When viewed from the inner court the wing glazing faces inwards.
     along(L.glass,L.walk,L.glass,L.bath);
     box(s*L.glass,39.75,y+1.862,.193,5.31,4.1,skin,'skin');
     box(s*L.inner,42.966,y+1.87,.147,4.068,4.1,skin,'skin');
     box(s*(L.inner-.082),42.966,y+2.108,.058,4.061,2.472,'#93a6ab','pane');
     const parapet=(x,d,X,D)=>{
       const {q,w}=face(x*s,d,X*s,D),h=n===1?.501:1.117;
       q(w/2,0,y+h-.726,w,.234,1.45,'#c7cac9','skin');
       q(w/2,0,y+h,w,.292,.073,n===1?'#c2c6be':'#5b6261','metal')
     };
     parapet(s>0?9.17:L.core,L.rail,L.inner,L.rail);
     parapet(L.inner,L.rail,L.inner,n===1?L.first:40.933);
     if(n===1)parapet(L.inner,L.last,L.inner,40.933);
     box(s*25.47,L.back-.53,y+1.815,12.832,.038,2.883,'#a8b0ac','pane')
   }
 }
}
function court({box,orb,polygon}){
 const h=L.garden;
 box(0,(L.rail+L.back)/2,h-.066,L.inner*2,L.back-L.rail,.132,'#b2b5ae','walkway');
 box(0,(L.back+L.backRail)/2,h-.066,L.sideGate*2,L.backRail-L.back,.132,'#b3b5ad','walkway');
 box(0,L.backRail,1.102,L.sideGate*2,.159,2.204,'#99c3b9','frost');
 box(0,L.backRail,2.213,L.sideGate*2,.21,.104,'#59655f','metal');
 for(const s of sides){
   box(s*L.sideGate,46.978,1.106,.135,4.353,2.212,'#354241');
   box(s*(L.low+L.inner)/2,(L.first+L.last)/2,.36,L.inner-L.low,L.last-L.first,.719,'#bdbdaf','stone');
   box(s*17.79,34.652,.63,.779,12.235,1.012,'#698059','leaf');
   box(s*17.79,18.265,.63,.779,6.803,1.012,'#698059','leaf')
 }
 islands.forEach((r,i)=>polygon(r,i?h+.116:h+.491,i?.106:.487,i?'#8a9a5e':'#647a4e','lawn'));
 const tree=(x,d,t,open=false)=>{
   box(x,d,t*.39,.136,.142,t*.78,'#63584b','bark');
   for(let i=-1;i<=1;i++){
     const b=t*(open?.159:.473);
     orb(x+i*t*.164,d+Math.sin(x+i)*t*.153,t*(i?.735:.855),b*1.21,b*1.09,b,
       i>0?'#4b7138':i<0?'#597643':'#658541','leaf',x+i)
   }
 };
 trees.forEach(([x,d,t],i)=>tree(x,d,t,i<3||i===4||i===10));
 for(let j=-6;j<=6;j++)tree(4.99*j,L.backRail+2.027,5.35+.602*Math.sin(j*3.77));
 for(const [x,d] of parasols){
   box(x,d,1.113,.113,.114,2.214,'#866344');
   orb(x,d,2.421,3.296,3.316,.843,'#eadfc1','mat')
 }
}
// Keep the street-facing side from becoming see-through as the furniture
// leaves the view, without a second set of panes in the near model.
function interior({box}){
 for(const s of sides)for(const n of [1,2]){
   const h=base(n)+1.936;
   box(s*31.37,23.875,h,.063,26.042,2.392,'#81969d','pane');
   box(s*31.37,n===1?7.212:1.077,h,.063,n===1?6.594:19.464,2.392,'#6e8493','pane');
   if(n===2){
     if(s<0)box(0,1.093,h,33.1,.059,3.277,'#476680','pane');
     box(s*28.817,L.front+.642,h,6.18,.059,3.277,'#536f83','pane');
     box(s*21.44,-3.962,h,13.392,.056,3.277,'#526e84','pane',-s*.795)
   }
 }
 box(0,1.20,2.866,31.643,.062,3.595,'#8b9490','pane')
}
export function distantLibrary(){
 return [gallery,court,interior].map((draw,j)=>{
   const role=['farGallery','farCourt','farInterior'][j];
   return {role,n:0,side:0,make:()=>section('图书馆远景 · '+role,0,role,0,draw)}
 })
}
