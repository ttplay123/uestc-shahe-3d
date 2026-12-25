// Horizontal footprints for props. Keep the swept disk independent of rendering LOD.
export function spatialIndex(size=8) {
 // Include the camera's soft margin for objects in neighbouring cells.
 const border=.9,cells=new Map();
 const hash=(x,y)=>x*65536+y;
 function put(x,y,dx,dy,value){
   for(let i=Math.floor((x-dx-border)/size);i<=Math.floor((x+dx+border)/size);i++)
     for(let j=Math.floor((y-dy-border)/size);j<=Math.floor((y+dy+border)/size);j++){
       const key=hash(i,j);
       if(!cells.has(key))cells.set(key,[]);
       cells.get(key).push(value)
     }
 }
 function disc([x,y],radius,owner){put(x,y,radius,radius,{x,y,radius,owner})}
 function box([x,y],a,w,d,owner){
   const c=Math.cos(a),s=Math.sin(a);
   put(x,y,(Math.abs(c*w)+Math.abs(s*d))/2,(Math.abs(s*w)+Math.abs(c*d))/2,{x,y,c,s,u:w/2,v:d/2,owner})
 }
 // A raised planting bed blocks its whole footprint, including points
 // restored from old shared links. Check the individual kerbs for disk contact.
 function polygon(ring){
   let l=Infinity,b=Infinity,h=-Infinity,t=-Infinity;
   for(let i=0;i<ring.length;i++){
     const [x,y]=ring[i],[u,v]=ring[(i+1)%ring.length];
     l=Math.min(l,x);b=Math.min(b,y);h=Math.max(h,x);t=Math.max(t,y);
     box([(x+u)/2,(y+v)/2],Math.atan2(v-y,u-x),Math.hypot(u-x,v-y),.133)
   }
   put((l+h)/2,(b+t)/2,(h-l)/2,(t-b)/2,{ring})
 }
 function blocked([x,y],r,ignore){
   const cell=cells.get(hash(Math.floor(x/size),Math.floor(y/size)));
   if(!cell)return false;
   for(const b of cell){
     if(b.owner?.away||ignore&&b.owner===ignore)continue;
     if(b.ring){
       let inside=false;
       for(let i=0,j=b.ring.length-1;i<b.ring.length;j=i++){
         const [s,t]=b.ring[i],[u,v]=b.ring[j];
         if((t>y)!==(v>y)&&x<s+(u-s)*(y-t)/(v-t))inside=!inside
       }
       if(inside)return true;
       continue
     }
     const dx=x-b.x,dy=y-b.y;
     if(b.radius){
       if(dx*dx+dy*dy<(b.radius+r)**2)return true
     }else{
       const u=Math.max(Math.abs(b.c*dx+b.s*dy)-b.u,0),v=Math.max(Math.abs(b.s*dx-b.c*dy)-b.v,0);
       if(u*u+v*v<r*r)return true
     }
   }
   return false
 }
 return {disc,box,polygon,blocked}
}
