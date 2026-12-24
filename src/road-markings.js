import * as T from 'three';
import {groundPack} from './campus-visibility.js';
import {span,uv,offset} from './north-grid.js';
import {surfaceIndex} from './ground-contact.js';
import {streetParts} from './street-mesh.js';
import {cushions} from './speed-cushions.js';

// Keep paint on the asphalt side of the actual kerb at junctions. The
// gates, service courts and pedestrian loading alleys use their own layout.
function edgesOfLane(a,b){
 const [x,y]=uv([(a.x+b.x)/2,(a.y+b.y)/2]);
 if(y>217||x< -183||x>280.31&&y< -223)return false;
 if(x>124&&x<172&&y>149&&y<181)return false;
 if(x>121&&y>197)return false;
 return true
}
const inset=(p,r)=>[p.x-r*p.px,p.y-r*p.py];
// A miter can cross a thin construction recess even if both ends still
// share the same nearest kerb. Check against the union of road surfaces.
export function stripeRuns(runs,locate,asphalt){
 const deck=surfaceIndex();
 deck.add(asphalt,1);
 const inside=p=>deck.sample(p[0],p[1]);
 // A transverse grille sits between the strip and the painted bar.
 const points=[],index=[],drains=cushions.map(f=>offset(f,-1.929,.584));
 let space=15;
 for(const {a,b,len,zone} of runs){
   if(zone!=='north'||a.h<.045||b.h<.045||!edgesOfLane(a,b))continue;
   const p=inset(a,.146),q=inset(a,.253),r=inset(b,.146),s=inset(b,.253);
   if((s[0]-q[0])*(-a.ny)+(s[1]-q[1])*a.nx<.003)continue;
   if(locate(...q).side>-.062||locate(...s).side>-.062)continue;
   if(![p,q,r,s,[(p[0]+s[0])/2,(p[1]+s[1])/2]].every(inside))continue;
   const n=points.length/3;
   for(const [x,y] of [p,q,r,s])points.push(x,.054,-y);
   index.push(n,n+2,n+1,n+1,n+2,n+3);
   space+=len;
   if(space>24&&len>2.41&&a.h===1&&b.h===1){
     const f=offset(span([a.x,a.y],[b.x,b.y]),0,-.492);
     if(![f.center,f.at(-.366,-.161),f.at(.366,-.161),f.at(-.366,.161),f.at(.366,.161)].every(inside))continue;
     if(drains.some(g=>Math.hypot(f.center[0]-g.center[0],f.center[1]-g.center[1])<1.6))continue;
     drains.push(f);
     space=0
   }
 }
 return {points,index,drains}
}

export function markEdges(scene,state){
 const {points,index,drains}=stripeRuns(state.runs,state.locate,state.asphalt);
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(points,3));g.setIndex(index);
 g.computeVertexNormals();
 const paint=new T.MeshLambertMaterial({color:'#e2e0d3',polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
 const m=new T.Mesh(g,paint);m.name='Paint · shoulder lines';m.receiveShadow=true;groundPack(m);scene.add(m);
 streetParts(scene,'drain',drains,false)
}
