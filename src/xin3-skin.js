import {home,plan} from './xin3-plan.js';

// Split only the render contour, keeping the original footprint for mapping,
// outdoor collisions, picking and route destinations.
export function xin3Skin(poly){
 const ring=[];
 for(const [i,p] of poly[0].entries()){
   if(i){
     const a=poly[0][i-1],[x,v]=home.local(a),[u,z]=home.local(p);
     if(v<-11.8&&z<-11.8){
       const cuts=[plan.left+plan.stairEnd,plan.right-plan.stairEnd];
       for(const t of (x<u?cuts:cuts.reverse())){
         const k=(t-x)/(u-x);
         if(k>0&&k<1)ring.push([a[0]+(p[0]-a[0])*k,a[1]+(p[1]-a[1])*k])
       }
     }
   }
   ring.push(p)
 }
 return [ring,...poly.slice(1)]
}

// A full-height replacement has its own walls, reveals and glass. Remove
// the obsolete wall between the wing and the main block on both sides.
export function xin3Opening(id,p,q){
 if(id!=='B06'&&id!=='B08'&&id!=='B07')return 0;
 const [x,z]=home.local([(p[0]+q[0])/2,(p[1]+q[1])/2]);
 if(id==='B07')return x<-31.28&&Math.abs(z-18.27)<.09?Infinity:0;
 if(id==='B08')return x<-37.8?0:Infinity;
 if(Math.abs(z)<.05)return x<-31.1?Infinity:3.25;
 if(z<-11.8&&x>plan.left+plan.stairEnd&&x<plan.right-plan.stairEnd)return 0;
 return Infinity
}
