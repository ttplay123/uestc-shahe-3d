// Horizontal footprints for props. Keep the swept disk independent of rendering LOD.
export function spatialIndex(size=8) {
 const cells=new Map();
 const hash=(x,y)=>x*65536+y;
 function put(x,y,dx,dy,value){
   for(let i=Math.floor((x-dx-.5)/size);i<=Math.floor((x+dx+.5)/size);i++)
     for(let j=Math.floor((y-dy-.5)/size);j<=Math.floor((y+dy+.5)/size);j++){
       const key=hash(i,j);
       if(!cells.has(key))cells.set(key,[]);
       cells.get(key).push(value)
     }
 }
 function disc([x,y],radius){put(x,y,radius,radius,{x,y,radius})}
 function box([x,y],a,w,d){
   const c=Math.cos(a),s=Math.sin(a);
   put(x,y,(Math.abs(c*w)+Math.abs(s*d))/2,(Math.abs(s*w)+Math.abs(c*d))/2,{x,y,c,s,u:w/2,v:d/2})
 }
 function blocked([x,y],r){
   const cell=cells.get(hash(Math.floor(x/size),Math.floor(y/size)));
   if(!cell)return false;
   for(const b of cell){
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
 return {disc,box,blocked}
}
