// Earcut respects the surveyed outline and all the holes. Before
// subdividing, swap *internal* diagonals that span an entire city block.
// Otherwise a single thin ear along a 120 m footway can turn into
// thousands of slivers. Directed half-edges never cross material seams.
const next=i=>i%3===2?i-2:i+1,prev=i=>i%3===0?i+2:i-1;
function shorten(p,t){
 const n=t.length;
 if(n<6)return;
 const mate=new Int32Array(n).fill(-1),edge=new Map(),m=p.length;
 function link(i,j){mate[i]=j;if(j!==-1)mate[j]=i}
 for(let i=0;i<n;i++){
   const x=t[i],y=t[next(i)],j=edge.get(y*m+x);
   if(j===undefined)edge.set(x*m+y,i);
   else link(i,j)
 }
 for(let pass=0;pass<10;pass++){
   let changes=0;
   for(let i=0;i<n;i++){
     const j=mate[i];
     if(j<i)continue;
     const ib=next(i),ic=prev(i),ja=next(j),jd=prev(j);
     const a=t[i],b=t[j],c=t[ic],d=t[jd],A=p[a],B=p[b],C=p[c],D=p[d];
     const u=C[0]-D[0],v=C[1]-D[1];
     if(u*u+v*v>=.996*((A[0]-B[0])**2+(A[1]-B[1])**2))continue;
     if((A[1]-D[1])*u-(A[0]-D[0])*v<1e-8||
        (B[0]-D[0])*v-(B[1]-D[1])*u<1e-8)continue;
     const l=mate[ib],r=mate[ic],s=mate[ja],q=mate[jd];
     t[i]=c;t[ib]=d;t[ic]=b;
     t[j]=d;t[ja]=c;t[jd]=a;
     link(ib,q);link(ic,l);link(ja,r);link(jd,s);
     changes++
   }
   if(!changes)break
 }
}

// The split criterion depends only on the two endpoints and the same
// continuous height field on both sides. So a slab and a lawn sample
// their common edge at exactly the same vertices.
export function refineGround(points,triangles,lift){
 const z=[],p=points.slice();
 let tris=triangles;
 for(const [x,y] of p)z.push(lift(x,y));
 shorten(p,tris);
 const split=new Map();
 for(let iteration=0;iteration<16;iteration++){
   if(iteration===2||iteration===4){shorten(p,tris);split.clear()}
   const m=p.length,out=[];
   function divide(a,b){
     const A=p[a],B=p[b];
     const dx=B[0]-A[0],dy=B[1]-A[1],d=dx*dx+dy*dy;
     if(d<.44)return -1;
     // Triangular indexing is stable as the point array grows.
     const key=a<b?b*(b-1)/2+a:a*(a-1)/2+b;
     let id=split.get(key);
     if(id!==undefined)return id;
     const x=(A[0]+B[0])*.5,y=(A[1]+B[1])*.5,h=lift(x,y);
     let cut=d>76||Math.abs(h-(z[a]+z[b])*.5)>.017;
     if(!cut&&d>14.44){
       cut=h>0||z[a]>0||z[b]>0||
         lift(x+dx*.25,y+dy*.25)>.006||lift(x-dx*.25,y-dy*.25)>.006
     }
     id=-1;
     if(cut){
       id=p.length;p.push([x,y]);z.push(h)
     }
     split.set(key,id);
     return id
   }
   const bisect=(a,b,c,u)=>out.push(a,u,c,u,b,c);
   function corner(a,b,c,u,v){
     out.push(u,b,v);
     const A=p[a],C=p[c],U=p[u],V=p[v];
     if((A[0]-V[0])**2+(A[1]-V[1])**2<(U[0]-C[0])**2+(U[1]-C[1])**2)
       out.push(a,u,v,a,v,c);
     else out.push(a,u,c,u,v,c)
   }
   for(let i=0;i<tris.length;i+=3){
     const a=tris[i],b=tris[i+1],c=tris[i+2];
     const u=divide(a,b),v=divide(b,c),w=divide(c,a);
     if(u!==-1&&v!==-1&&w!==-1)out.push(a,u,w,u,b,v,w,v,c,u,v,w);
     else if(u!==-1&&v!==-1)corner(a,b,c,u,v);
     else if(v!==-1&&w!==-1)corner(b,c,a,v,w);
     else if(w!==-1&&u!==-1)corner(c,a,b,w,u);
     else if(u!==-1)bisect(a,b,c,u);
     else if(v!==-1)bisect(b,c,a,v);
     else if(w!==-1)bisect(c,a,b,w);
     else out.push(a,b,c)
   }
   if(p.length===m)break;
   tris=out
 }
 return {points:p,z,tris}
}
