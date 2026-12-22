import {ShapeUtils,Vector2} from 'three';

// Earcut can bridge a hairpin backwards at float32 precision (notably
// the very long, narrow sliver beside the existing west gym paving).
// Validate the triangles Three will actually receive. Rotate the start
// of the ring if necessary, without moving a single shared edge.
function checkedBoundary([rim,...holes]){
 const loop=r=>r.map(([x,y])=>new Vector2(x,y));
 const area=r=>Math.abs(ShapeUtils.area(loop(r)));
 const expected=area(rim)-holes.reduce((sum,r)=>sum+area(r),0);
 for(let i=0;i<rim.length;i++){
   const start=i%2===0?i/2:rim.length-(i+1)/2;
   const outer=start?rim.slice(start).concat(rim.slice(0,start)):rim;
   const border=loop(outer),inner=holes.map(loop);
   const triangles=ShapeUtils.triangulateShape(border,inner);
   const vertices=[border,...inner].flat();
   let actual=0;
   for(const face of triangles){
     const a=ShapeUtils.area(face.map(k=>vertices[k]));
     if(a<=0){actual=NaN;break}
     actual+=a
   }
   if(Math.abs(actual-expected)<1e-7)return [outer,...holes]
 }
 throw new Error('Invalid paving near '+rim[0])
}

// Build-time only. Input polygons include a repeated closing point.
export function compilePaving(parts,tolerance=1e-8){
 // Split long edges at shared junctions BEFORE conversion to GPU floats.
 // Otherwise a separately rounded pavement end can poke into the tarmac.
 const points=Array.from(new Map(Object.values(parts).flat(3).map(p=>[p.join(','),p])).values());
 function sharedEdge([x,y],[u,v]){
  const dx=u-x,dy=v-y,length=Math.hypot(dx,dy),extra=[];
  if(length<Math.max(1e-5,tolerance))return [[x,y]];
  for(const p of points){
    const a=p[0]-x,b=p[1]-y;
    if(Math.abs(a*dy-b*dx)>tolerance*length)continue;
    const along=(a*dx+b*dy)/length;
    if(along>tolerance&&along<length-tolerance)extra.push([along,p])
  }
  return [[x,y],...extra.sort((a,b)=>a[0]-b[0]).map(o=>o[1])]
 }
 function joined(r){
  return r.slice(0,-1).flatMap((p,i)=>sharedEdge(p,r[i+1])).map(p=>p.map(Math.fround))
    .filter(([x,y],i,a)=>{
      const prev=a[(i+a.length-1)%a.length];return x!==prev[0]||y!==prev[1]
    })
 }
 return Object.fromEntries(Object.entries(parts).map(([kind,area])=>{
  const shapes=area.map(poly=>poly.map(joined)).filter(([r])=>r.length>2)
    .map(poly=>poly.filter(r=>r.length>2)).map(checkedBoundary);
  return [kind,shapes]
 }));
}
