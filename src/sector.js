import {grid,frame,span,site,axis,limit} from './north-grid.js';
import {spatialIndex} from './solids.js';

// A measured frontage, garden or barrier is entered once. The drawing,
// pedestrian index, camera and local map all consume the same schedule.
export function sector(){
 const collision=spatialIndex(9),items=[],steps=[],doors=[],green=[],seats=[],edges=[],treeLines=[],parking=[],lamps=[],posts=[];
 const rings=[],slabs=[],roads=[],grass=[],brick=[],concrete=[],tile=[],walks=[],bands=[],zebra=[],drives=[];
 const box=(f,x,z,w,d)=>collision.box(f.at(x,z),f.az,w,d);
 const mark=(u,v,w,d,angle=0)=>collision.box(site(u,v),axis+angle,w,d);
 function fence(points,type='upright',h=1.76){
   const p=points.map(a=>site(...a));
   for(let j=1;j<p.length;j++){
     const f=span(p[j-1],p[j]);edges.push({f,type,h});
     box(f,0,0,f.len+.034,type==='sliding'?.31:.145)
   }
 }
 function garden(u,v,U,V,w=1.37,h=.51,flowers=false,wall=true){
   const f=span(site(u,v),site(U,V));
   green.push({f,w,h,flowers,wall});box(f,0,0,f.len,w-.02);
   rings.push(rectAt(f.at,-f.len/2,-w/2,f.len/2,w/2))
 }
 function row(u,v,U,V,n,r=2.76,h=11,kind='evergreen',stem=2.43){
   treeLines.push([[u,v],[U,V],n,kind,r,h,stem])
 }
 function park(u,v,U,V,n,yaw=0){parking.push([[u,v],[U,V],n,yaw])}
 function light(u,v,U,V,n,yaw=0){lamps.push([[u,v],[U,V],n,yaw])}
 function bench(u,v,turn=0,length=2.86,back=true,base=0){
   const f=grid(u,v,turn);
   seats.push({f,length,back,base});box(f,0,0,length,.562)
 }
 function ball(u,v,r=.3,kind='granite'){
   posts.push({f:grid(u,v),r,kind});collision.disc(site(u,v),r)
 }
 function stair(f,w,h,n,toe,run,b=0){
   const item={f,w,h,n,toe,run,b};steps.push(item);return item
 }
 function door(id,title,f,w,h,n,toe,run,porch,style='plaza',glass=w*.65){
   const obj={id,title,porch,style,glass,...stair(f,w,h,n,toe,run)};
   doors.push(obj);
   box(f,0,.048,glass+.31,.227);
   if(porch>0)for(const s of [-1,1])box(f,s*(w/2-.29),porch-.414,.438,.438);
   return obj
 }
 function level(p,foot=false){
   for(const {f,w,h,n,toe,run,b} of steps){
     if(Math.abs(p[0]-f.center[0])>w*.51+toe||Math.abs(p[1]-f.center[1])>w*.51+toe)continue;
     const [x,z]=f.local(p);if(Math.abs(x)>w/2||z<0||z>toe)continue;
     const t=limit((toe-z)/run);
     return b+h*(foot?Math.ceil(t*n-1e-6)/n:t)
   }
   return 0
 }
 function path(kind,w,...points){walks.push({kind,w,points:points.map(p=>site(...p))})}
 function line(u,v,U,V,width=.091,color='#e4e3d7',dash=0){
   const f=span(site(u,v),site(U,V));bands.push({f,width,color,dash})
 }
 function crossing(u,v,n,l,turn=0){zebra.push({f:grid(u,v,turn),n,l})}
 function carriage(u,v,U,V,w=7.6,dashes=true){
   const f=span(site(u,v),site(U,V));
   drives.push({f,w,dashes})
 }
 return {collision,blocked:collision.blocked,box,mark,items,steps,doors,green,seats,edges,treeLines,parking,
   lamps,posts,rings,slabs,roads,grass,brick,concrete,tile,walks,bands,zebra,drives,
   fence,garden,row,park,light,bench,ball,stair,door,level,path,line,crossing,carriage}
}
export const rectAt=(f,x,z,X,Z)=>[f(x,z),f(X,z),f(X,Z),f(x,Z)];
export const rectUV=(...p)=>rectAt(site,...p);
export const uvPoly=pts=>pts.map(p=>site(...p));
