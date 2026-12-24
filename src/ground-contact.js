import {humpHeight} from './speed-cushions.js';

// Most of the road deck is a few centimetres above the natural base.
// Keep that datum separate from local relief and the structural storey.
// Even/odd fill on the surveyed polygons also handles islands and holes.
export function surfaceIndex(){
 const rows=new Map(),row=y=>Math.floor(y/3);
 function add(parts,tag){
   for(const rings of parts)for(const ring of rings){
     let [x,y]=ring.at(-1);
     for(const [u,v] of ring){
       if(v!==y){
         const edge={x,y,v,k:(u-x)/(v-y),tag};
         for(let i=row(Math.min(y,v));i<=row(Math.max(y,v));i++){
           if(!rows.has(i))rows.set(i,[]);
           rows.get(i).push(edge)
         }
       }
       x=u;y=v
     }
   }
 }
 function sample(x,y){
   const list=rows.get(row(y));
   if(!list)return 0;
   let flags=0;
   for(let i=0;i<list.length;i++){
     const e=list[i];
     if((e.y>y)!==(e.v>y)&&x<e.x+(y-e.y)*e.k)flags^=e.tag
   }
   return flags
 }
 return {add,sample}
}

export function pavingDatum(paving){
 const sheets=surfaceIndex();
 for(const [zone,parts] of Object.entries(paving))for(const [name,polys] of Object.entries(parts)){
   if(name==='garden'||name==='inlay'||name==='trail')continue;
   const flag=zone==='south'?1:zone==='west'&&name==='asphalt'?2:zone==='west'&&name==='beds'?8:4;
   sheets.add(polys,flag)
 }
 return (x,y)=>{
   const f=sheets.sample(x,y);
   return (f&8)?.057:(f&4)?.042:(f&2)?.038:(f&1)?.036:0
 }
}

// Only non-flat faces need an entry. Keep coefficients in a compact
// typed table, using three-metre bins so wheels and ankles can query
// exactly the displayed triangles without raycasting against buildings.
const key=(i,j)=>i*1024+j;
const bin=x=>Math.floor(x/3);
export function contacts(){
 // Millimetre slivers between a rounded kerb and a path lose significant
 // digits at campus coordinates in float32. Use small pages of doubles
 // so appending a patch never doubles and copies the whole terrain.
 const cells=new Map(),pages=[];
 let count=0;
 function add(ax,ay,h,bx,by,j,cx,cy,k){
   if(!(h||j||k))return;
   const u=bx-ax,v=by-ay,w=cx-ax,t=cy-ay,area=u*t-v*w;
   if(Math.abs(area)<1e-12)return;
   const offset=count++;
   const map=pages[offset>>>12]??=new Float64Array(4096*9);
   let n=(offset&4095)*9;
   map[n++]=ax;map[n++]=ay;map[n++]=h;
   map[n++]=t/area;map[n++]=-w/area;map[n++]=j-h;
   map[n++]=-v/area;map[n++]=u/area;map[n++]=k-h;
   const x0=bin(Math.min(ax,bx,cx)),x1=bin(Math.max(ax,bx,cx)),y0=bin(Math.min(ay,by,cy)),y1=bin(Math.max(ay,by,cy));
   for(let x=x0;x<=x1;x++)for(let y=y0;y<=y1;y++){
     const id=key(x,y);
     const existing=cells.get(id);
     if(existing)existing.push(offset);else cells.set(id,[offset])
   }
 }
 function sample(x,y){
   const a=cells.get(key(bin(x),bin(y)));
   if(!a)return 0;
   for(let i=0;i<a.length;i++){
     const offset=a[i],map=pages[offset>>>12],j=(offset&4095)*9;
     const dx=x-map[j],dy=y-map[j+1];
     const u=map[j+3]*dx+map[j+4]*dy;
     if(u<-1e-9||u>1+1e-9)continue;
     const v=map[j+6]*dx+map[j+7]*dy;
     if(v>=-1e-9&&u+v<1+1e-9)return map[j+2]+u*map[j+5]+v*map[j+8]
   }
   return 0
 }
 return {add,sample,get count(){return count}}
}

// A circular tyre starts climbing before the axle reaches a lip.
// Minimise penetration along the lower arc of the 336 mm wheel. The
// useful span is limited by the tallest rideable grade change.
const arc=[];
for(let i=-12;i<=12;i++)if(i){
 const x=i*.021;
 arc.push([x,.336-Math.sqrt(.336**2-x*x)])
}
export function tyreLift(x,y,s,c){
 if(!land)return .042+humpHeight(x,y);
 let z=groundY(x,y);
 for(let i=0;i<arc.length;i++){
   const a=arc[i],d=a[0];
   if(z+a[1]>.161)continue;
   z=Math.max(z,groundY(x+d*s,y+d*c)-a[1])
 }
 return z
}

let land;
export function bindGround(active){land=active}
export const earthLift=(x,y)=>land?land.faces.sample(x,y):0;
const clamp=t=>Math.max(0,Math.min(1,t));
const ease=t=>t*t*(3-2*t);
// Exact contact for tyres and shoes. The eye gets a short walking
// transition instead of a vertical step at the front face of each stone.
export const groundY=(x,y,smooth=false)=>sampleGrade(x,y,smooth,true);
export const groundLift=(x,y,smooth=false)=>sampleGrade(x,y,smooth,false);
function sampleGrade(x,y,smooth,absolute){
 const h=humpHeight(x,y);
 if(!land)return h;
 const s=land.locate(x,y),d=s.side,base=absolute?land.datum(x,y):0;
 if(s.h&&d>-.197&&d<.218){
   const top=s.h*.102,stone=absolute?s.run.zone==='south'?.036:s.run.zone==='west'?.038:.042:0;
   const edge=d<.009?(.077+.025*clamp((d+.017)/.026))*s.h:
     d<=.148?top:(.102-.01*clamp((d-.148)/.026))*s.h;
   if(smooth){
     const lean=ease(clamp((d+.197)/.34));
     const tail=ease(clamp((d-.101)/.117));
     return Math.max(base+h,stone+(base-stone)*tail+top*lean*(1-tail)+tail*land.faces.sample(x,y))
   }
   if(d>=-.017&&d<=.174)return Math.max(base+h,stone+edge)
 }
 return base+Math.max(h,land.faces.sample(x,y))
}
