import test from 'node:test';
import assert from 'node:assert/strict';
import clip from 'polygon-clipping';
import {ShapeUtils,Vector2} from 'three';
import {data,xin,d2,lerpXY} from '../src/places.js';
import {canWalk,contains,routeFrom,sampleRoute} from '../src/routes.js';
import {trees,trunkRadius} from '../src/trees.js';
import {advance,runningSpeed,walkingSpeed,followCamera} from '../src/walking.js';
import {xinBlocked,parkedCars,planting,xinGrove,lawn,marketBeds,awningBeds} from '../src/xin-layout.js';
import {parkingRows,parkingBays,oldTrees,binBay,vanBay,palmBed} from '../src/xin-verges.js';
import {xinSurfaces} from '../src/xin-surface-plan.js';
import {arrows,centerDashes} from '../src/xin-markings.js';
import letters from '../src/art/gui-letters.json' with {type:'json'};

const {gardenEdge:edge,guiFront:{serviceYard,facade,hall},yard}=xin;
const {nodes}=data.network;
const paved=(pt,parts=xinSurfaces.asphalt)=>parts.some(([outer,...holes])=>
 contains(pt,outer)&&!holes.some(h=>contains(pt,h)));
const yaw=(a,b)=>Math.atan2(b[0]-a[0],b[1]-a[1]);
function walk(a,b){
 for(const running of [true,false]){
   const duration=d2(a,b)/(running?runningSpeed:walkingSpeed);
   const p=advance(a,yaw(a,b),1,0,duration,running);
   assert.ok(d2(p,b)<.015,'blocked from '+a+' to '+b+' at '+p)
 }
}
const area=poly=>Math.abs(poly.reduce((v,[x,y],i)=>{
 const [u,z]=poly[(i+1)%poly.length];return v+x*z-u*y
},0)*.5);
const size=multi=>multi.reduce((sum,[r,...holes])=>sum+area(r)-holes.reduce((s,h)=>s+area(h),0),0);
const beds=[...planting.map(b=>b.ring),palmBed.map(p=>xin.club.at(...p)),lawn.map(p=>xin.reform.at(...p)),
 ...marketBeds.map(b=>b.map(p=>hall.at(...p))),...awningBeds.map(b=>b.map(p=>xin.store.at(...p)))];

test('Xinyuan finishes meet edge to edge and do not cover the planting beds',()=>{
 const parts=Object.entries(xinSurfaces);
 const plantingArea=clip.union(...beds.map(r=>[r]));
 for(const [i,[name,surface]] of parts.entries()){
   assert.ok(size(surface)>1,name);
   for(const [other,polys] of parts.slice(i+1)){
     // Allow only floating-point errors at collinear intersections.
     assert.ok(size(clip.intersection(surface,polys))<.0001,name+' vs '+other)
   }
   assert.ok(size(clip.intersection(surface,plantingArea))<.003,name+' vs planting')
 }
 // Sample both transitions between the patterned dorm courts and the main road.
 for(const v of [8.27,38.8])for(let u=26.18;u<38;u+=.083){
   const p=xin.home.at(u,v);
   assert.equal(+paved(p)+ +paved(p,xinSurfaces.court),1,'surface count at '+p)
 }
});

test('Three.js triangles still cover every cut exactly at GPU vertex precision',()=>{
 for(const [kind,parts] of Object.entries(xinSurfaces))for(const [outer,...holes] of parts){
   const points=loop=>loop.map(([x,y])=>new Vector2(Math.fround(x),Math.fround(y)));
   const border=points(outer),cuts=holes.map(points),vertices=[border,...cuts].flat();
   const triangles=ShapeUtils.triangulateShape(border,cuts);
   let covered=0;
   for(const tri of triangles){
     const face=ShapeUtils.area(tri.map(i=>vertices[i]));
     assert.ok(face>0,kind+' has a reversed or collapsed face');
     covered+=face
   }
   assert.ok(Math.abs(covered-size([[outer,...holes]]))<1e-7,kind+' has a gap or folded edge')
 }
});

test('All surveyed trees have soil around their roots and no tree emerges from hardscape',()=>{
 for(const p of xinGrove){
   const [x,v]=yard.local(p);
   const raised=Math.abs(Math.abs(x)-5.43)<.1&&Math.abs(v-15.24)<.1;
   assert.ok(raised||beds.some(r=>contains(p,r)),'missing tree bed '+p)
 }
 for(const tree of trees){
   if(!contains(tree,data.campus[1][0]))continue;
   for(let i=0;i<=8;i++){
     const r=i===8?0:trunkRadius(tree),angle=Math.PI*.25*i;
     const p=[tree[0]+r*Math.cos(angle),tree[1]+r*Math.sin(angle)];
     for(const surface of Object.values(xinSurfaces))assert.ok(!paved(p,surface),'paved root '+p)
   }
 }
 for(const [i,bed] of beds.entries())for(const other of beds.slice(i+1))
   assert.ok(size(clip.intersection([bed],[other]))<.001,'overlap at bed '+i)
});

test('The steel annex closes the former recess. The drive is open between its two trees',()=>{
 const {front,door}=serviceYard;
 assert.ok(d2(nodes[288],facade.at(door,2.08))<.01);
 for(const [x,v] of oldTrees)assert.ok(!canWalk(facade.at(x,v)));
 for(const x of [24,26,29,door,36.8]){
   for(const v of [-12,-6,-1,front-.08]){
     const p=facade.at(x,v);
     assert.ok(xinBlocked(p,.21)&&!canWalk(p)&&!canWalk(p,true));
     assert.ok(Object.values(xinSurfaces).every(s=>!paved(p,s)))
   }
 }
 for(const x of [door,door-1.46,door+1.46]){
   const a=facade.at(x,13.52),b=facade.at(x,1.67);
   walk(a,b);walk(b,a);
   for(let j=0;j<=40;j++)assert.ok(paved(lerpXY(a,b,j/40)))
 }
 const stop=advance(nodes[81],yaw(nodes[81],nodes[288]),1,0,4,true);
 assert.ok(facade.local(stop)[1]>front&&facade.local(stop)[1]<front+.66);
 assert.ok(canWalk(followCamera(stop,yaw(nodes[288],nodes[81]),0).pt,true));
 walk(facade.at(19.64,9.115),facade.at(32.4,9.115))
});

test('Parallel bays precede the green return and nose-out row. Only parked vehicles block the bays',()=>{
 const [first,last]=parkingRows;
 assert.ok(!first.across&&last.across&&last.start-first.end>8);
 assert.ok(first.step>first.front-first.back&&last.step<last.front-last.back);
 const parked=new Map(parkedCars.map(p=>[p.bay,p]));
 for(const [i,{u,v,across,ring}] of parkingBays.entries()){
   const car=parked.get(i),a=edge.at(u,across?3.95:1.05),p=edge.at(u,v);
   assert.ok(ring.every(pt=>paved(pt)));
   if(!car){
     const end=edge.at(u,across?-1.93:-2.41);
     walk(a,end);walk(end,a);continue
   }
   const [x,z]=edge.local(car.face.at(1,0));
   assert.ok(across?z>v+.99:Math.abs(x-u)>.99);
   assert.ok(!canWalk(p));
   for(const sign of [-1,1]){
     const end=car.face.at(sign*(car.length/2-.12),.36);
     assert.ok(!canWalk(end)&&!canWalk(end,true))
   }
 }
 for(const p of [binBay.center,vanBay.center,edge.at(69,.16)])assert.ok(!canWalk(p));
 walk(edge.at(58.6,7.37),edge.at(109.13,7.37))
});

test('Directional markings lie on asphalt, on the right of the travel direction',()=>{
 for(const {base,center,turn} of arrows){
   const [u,v]=base.local(center);
   assert.ok(Math.abs(u)<.01&&v<-.65);
   for(const [x,z] of [[0,0],[-1.43,0],turn?[.51,1.481]:[1.52,0]])assert.ok(paved(base.at(x,z)))
 }
 for(const [a,b] of centerDashes)for(const p of [a,lerpXY(a,b,.5),b])assert.ok(paved(p));
 assert.ok(arrows.some(a=>a.turn))
});

test('Default previews keep right in both directions and join their original junctions without jumps',()=>{
 for(const [a,b] of [['G04','L06'],['B06','T01'],['L02','L20'],['B09','B06'],['L06','L20']]){
   const fwd=routeFrom(a,b),back=routeFrom(b,a);
   assert.ok(!routeFrom(a,b,true).segments.some(s=>s.lane));
   for(const route of [fwd,back]){
     let prev;
     for(const s of route.segments){
       if(s.lane){
         assert.ok(!s.tunnel&&!s.kind.startsWith('bridge'));
         if(prev)assert.ok(d2(prev,s.lane[0])<.001);
         for(let t=0;t<s.len;t+=.13){
           const p=sampleRoute(route,s.start+t).p;
           assert.ok(paved(p)&&canWalk(p)&&canWalk(p,true),a+' to '+b+' '+p)
         }
       }else if(prev)assert.ok(d2(prev,s.from)<.001);
       prev=s.lane?.at(-1)??s.to
     }
     assert.ok(d2(prev,route.points.at(-1))<.001)
   }
   if(a==='G04'){
     for(const x of [35,71,90]){
       const at=r=>r.segments.flatMap(s=>s.lane??[]).map(edge.local).sort((a,b)=>Math.abs(a[0]-x)-Math.abs(b[0]-x))[0][1];
       assert.ok(at(fwd)>at(back)+2.46)
     }
   }
 }
});

test('The street inscription keeps ten separate glyphs and intact apertures',()=>{
 assert.equal(letters.length,10);
 for(const [w,h,parts] of letters){
   assert.ok(w>40&&h>80&&parts.length);
   for(const rings of parts)for(const r of rings){
     assert.ok(r.length>=6&&r.length%2===0);
     assert.ok(r.every((val,i)=>val>=0&&val<(i%2?h:w)))
   }
 }
 assert.ok(letters.filter(([, ,parts])=>parts.some(r=>r.length>1)).length>=4)
});
