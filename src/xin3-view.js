import * as T from 'three';
import {plan as P,ends,wcWindow,home,insideDorm,storey,stairAt} from './xin3-plan.js';

const {left:L,right:R,back:B,top:U,bottom:V,axis:Z,wing:W,windows:A}=P;
const north=ends.flatMap(e=>[[e.wash,.757],[e.stairs,1.74]]);
const wing=[(W+A)*.5,(A-W)*.5+.068],lobby=[0,1.69];
const south=ends.map(e=>[e.wash,.757]).concat([wing,lobby]);

// Conservatively trace both edges of a clear window through the corridor.
// Only hide the campus if one solid wall or one complete frustum plane
// rules out every sightline. Keep both storeys in view on stair landings.
function blocked(x,v,edge,a,b,slots){
 if(!((v>edge+.056&&a.v<edge&&b.v<edge)||(v<edge-.056&&a.v>edge&&b.v>edge)))return false;
 const t=p=>x+(edge-v)*(p.x-x)/(p.v-v);
 const p=t(a),q=t(b),lo=Math.min(p,q),hi=Math.max(p,q);
 return !slots.some(([u,r])=>hi>u-r&&lo<u+r)
}
export function dormVisibility(){
 const clip=new T.Matrix4(),screen=new T.Frustum(),openings=[];
 function opening(kind,x,v,u,z,bottom,top,side){
   const p=home.at(x,v),q=home.at(u,z);
   openings.push({kind,a:{x,v},b:{x:u,v:z},side,
     points:[p,q].flatMap(([wx,wy])=>[bottom,top].map(h=>new T.Vector3(wx,h,-wy)))})
 }
 const y=storey(1),cap=storey(P.floors)+P.ceiling;
 opening('lobby',-1.31,0,1.31,0,y,y+2.414);
 opening('wing',A,0,A,18.31,storey(2)+.725,cap);
 for(const e of ends){
   opening('end',e.outer,Z-.83,e.outer,Z+.83,y+.748,cap,e);
   const {center,width,sill}=wcWindow;
   opening('wc',e.outer,center-width/2,e.outer,center+width/2,y+sill,cap,e);
   opening('stair',e.stairs-1.1,B,e.stairs+1.04,B,y+2.72,cap,e);
   opening('wet',e.X(.81),B,e.X(5.67),B,y+.906,cap,e)
 }
 return camera=>{
   const {x:wx,y,z}=camera.position,eye=[wx,-z];
   if(!insideDorm(eye)||y>cap||y<P.basement)return false;
   const [x,v]=home.local(eye);
   const stair=stairAt(x,v);
   // From a side room, only its own doorway can lead into the corridor.
   const doors=v<=V+.056?south:[x<W?south[0]:x<A?wing:x>R-P.wc?south[1]:lobby];
   camera.updateMatrixWorld();
   screen.setFromProjectionMatrix(clip.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
   for(const {kind,a,b,side,points} of openings){
     if(kind==='lobby'&&(y>storey(2)||v>V+.05&&Math.abs(x)>1.73))continue;
     if(kind==='wc'&&v>V+.056&&side.D(x)>P.wc+.1)continue;
     if(kind==='wing'&&(x>A+.074||y<storey(2)&&!stair||v>V+.06&&x<W))continue;
     if((kind==='stair'||kind==='wet')&&v<U-.06){
       if(stair?(kind!=='stair'||side!==stair):(kind!=='wet'||side.D(x)>P.bath+.12))continue
     }
     if(blocked(x,v,U,a,b,north)||blocked(x,v,V,a,b,doors))continue;
     if(screen.planes.some(plane=>points.every(p=>plane.distanceToPoint(p)<-.082)))continue;
     return false
   }
   return true
 }
}
