// All three buildings share the axes of the main portico, in metres.
// +x is towards Teaching 2 and +z towards the main square. Local +z is
// the visible face of a wall or the front of a piece of furniture.
import {spatialIndex} from './solids.js';
import {main,angle} from './places.js';

export const secondLayer=32,pi=Math.PI,quarter=pi/2;
export const turns=[-1,1];
export function shift(x,z,a,u,v){
 const c=Math.cos(a),s=Math.sin(a);
 return [x+c*u+s*v,z-s*u+c*v]
}
export function localAt(x,z,a,u,v){
 return shift(0,0,-a,u-x,v-z)
}
export function lineFrame(x,z,X,Z){
 return {x:(x+X)/2,z:(z+Z)/2,a:Math.atan2(z-Z,X-x),w:Math.hypot(X-x,Z-z)}
}
export function rect(x,z,X,Z){return [[x,z],[X,z],[X,Z],[x,Z]]}
export function within(x,z,ring){
 let yes=false;
 for(let i=0,j=ring.length-1;i<ring.length;j=i++){
   const [a,b]=ring[i],[u,v]=ring[j];
   if((b>z)!==(v>z)&&x<(u-a)*(z-b)/(v-b)+a)yes=!yes
 }
 return yes
}
function bounds(points){
 let l=Infinity,t=Infinity,r=-Infinity,b=-Infinity;
 for(const [x,z] of points){
   l=Math.min(x,l);r=Math.max(x,r);t=Math.min(z,t);b=Math.max(z,b)
 }
 return {l,t,r,b}
}
const key=(x,z)=>Math.floor(x/8)*1024+Math.floor(z/8);
export function level(id,label,layer=0){
 const surfaces=[],walls=[],objects=[],shadows=[],doors=[],seats=[],index=spatialIndex(5),cells=new Map();
 function collision(x,z,w,d,a=0,owner){
   // spatialIndex is north-up. This layout frame is south-positive.
   index.box([x,z],-a,w,d,owner);
   shadows.push({x,z,w,d,a})
 }
 function post(x,z,r,owner){
   index.disc([x,z],r,owner);shadows.push({x,z,w:r*1.63,d:r*1.63,a:0})
 }
 function store(record){
   const f={...record,...bounds(record.ring)};
   surfaces.push(f);
   for(let x=Math.floor((f.l-.0001)/8);x<=Math.floor((f.r+.0001)/8);x++)
    for(let z=Math.floor((f.t-.0001)/8);z<=Math.floor((f.b+.0001)/8);z++){
       const id=x*1024+z;
       if(!cells.has(id))cells.set(id,[]);
       cells.get(id).push(f)
    }
   return f
 }
 function slab(ring,y,cap,material,name,options={}){
   return store({ring,y,cap,material,name,...options})
 }
 function floor(x,z,X,Z,y,cap,material,name,options={}){
   return slab(rect(x,z,X,Z),y,cap,material,name,{rect:true,...options})
 }
 // Rise runs from the low boundary to the high one. Smooth contact
 // for the camera, actual tread elevation at the shoes.
 function stair(x,z,X,Z,w,y,Y,n,cap,material,name,options={}){
   const f=lineFrame(x,z,X,Z),len=f.w;
   const ring=rect(-len/2,-w/2,len/2,w/2).map(p=>shift(f.x,f.z,f.a,...p));
   return slab(ring,y,cap,material,name,{step:{...f,w,len,Y,n,c:(X-x)/len,s:(Z-z)/len,x0:x,z0:z},...options})
 }
 function at(x,z){
   const list=cells.get(key(x,z));
   if(list)for(const f of list){
     if(x<f.l-1e-6||x>f.r+1e-6||z<f.t-1e-6||z>f.b+1e-6)continue;
     if(f.rect||within(x,z,f.ring)||f.step&&inStep(f,x,z))return f
   }
 }
 function wall(x,z,X,Z,y,H,kind='paint',d=.18,options={}){
   const f={...lineFrame(x,z,X,Z),d,y,H,kind,...options};
   walls.push(f);
   if(!f.decor)collision(f.x,f.z,f.w,d,f.a);
   return f
 }
 function chain(vertices,y,H,kind,d,options){
   for(let j=1;j<vertices.length;j++)wall(...vertices[j-1],...vertices[j],y,H,kind,d,options)
 }
 function item(kind,x,z,a,y,w,d,h,options={}){
   const o={kind,x,z,a,y,w,d,h,...options};
   objects.push(o);
   if(o.round)post(x,z,o.round,o);
   else if(!o.decor&&w&&d)collision(x,z,o.padW??w,o.padD??d,a,o);
   return o
 }
 // Open leaves pivot at the two jambs. Keep a physical, rounded
 // clearance on both faces rather than relying on the wall behind.
 function door(name,x,z,a,w,y,type,options={}){
   const door={name,x,z,a,w,y,type,...options,hinges:[]};
   doors.push(door);
   const leaf=door.leaf??w*.46;
   const clear=door.clear??w;
   // A blue frontage may contain several clear lanes sharing one
   // lintel. Keep each pair of folded leaves just far enough apart
   // for both sets of long pull handles. All positions are local.
   const bays=door.bays??1,pitch=clear/bays;
   if(clear<w)for(const s of turns){
     const side=shift(x,z,a,s*(w+clear)/4,0);
     collision(...side,(w-clear)/2,.116,a)
   }
   for(let i=0;i<bays;i++)for(const s of turns){
     const u=(i+.5-bays*.5)*pitch+s*(pitch/2-(bays>1?.112:.041));
     const pos=shift(x,z,a,u,0);
     collision(...pos,.115,.254,a);
     if(!leaf)continue;
     const turn=(door.into??1)*s*(quarter-.038);
     door.hinges.push({u,s,turn,width:leaf});
     const at=shift(...pos,a+turn,-s*leaf/2,0);
     collision(...at,leaf,bays>1?.172:.116,a+turn)
   }
   return door
 }
 function seat(kind,x,z,a,y,w,d,h,desk=0,options={}){
   const s=item(kind,x,z,a,y,w,d,h,options);
   const p=main(x,z);
   if(layer)p.push(layer);
   seats.push({p,face:pi-a-angle,floor:y,h,kind,desk,owner:s});
   return s
 }
 return {id,label,layer,surfaces,walls,objects,shadows,doors,seats,collision,post,slab,floor,stair,wall,chain,item,door,seat,at,blocked:index.blocked}
}
function inStep({step:s},x,z){
 const t=(x-s.x)*s.c+(z-s.z)*s.s,v=(z-s.z)*s.c-(x-s.x)*s.s;
 return Math.abs(t)<=s.len*.5+1e-6&&Math.abs(v)<=s.w*.5+1e-6
}
export function elevation(f,x,z,feet=false){
 const s=f.step;
 if(!s)return f.y;
 const t=Math.min(1,Math.max(0,((x-s.x0)*s.c+(z-s.z0)*s.s)/s.len));
 return f.y+(s.Y-f.y)*(feet&&s.n?Math.ceil(t*s.n-1e-6)/s.n:t)
}
