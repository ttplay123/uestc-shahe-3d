import test from 'node:test';
import assert from 'node:assert/strict';
import {PerspectiveCamera,Matrix4,BoxGeometry,Vector3} from 'three';
import {trimCourtyard} from '../src/woodland.js';
import {data,height} from '../src/places.js';
import {canWalk} from '../src/routes.js';
import {groundLevel,cameraCeiling,followCamera,footLevel} from '../src/walking.js';
import {plan as P,home,ends,rooms,hallwayItems,dormAt as at,dormLayer,dormNotice,storey,stairPitch} from '../src/xin3-plan.js';
import {dormVisibility} from '../src/xin3-view.js';
import {dormDiagram} from '../src/xin3-map.js';
import {xin3Opening,xin3Skin} from '../src/xin3-skin.js';
import {outerWalls,circulation} from '../src/xin3-hall.js';
import {stairFacade,stairs} from '../src/xin3-stairs.js';
import {wetArea} from '../src/xin3-wet.js';

const across=Math.PI/2-home.az,forward=-home.az;
test('Xin 3 render cuts retain the roof and adjacent fronts but remove the old partitions',()=>{
 const b=data.buildings.find(x=>x.id==='B06'),[edge]=xin3Skin(b.rings[0]);
 assert.ok(Math.abs(height(b)-(storey(P.floors)+P.rise))<.04);
 assert.equal(edge.length,b.rings[0][0].length+2);
 const cuts=edge.slice(1).map((q,i)=>xin3Opening('B06',edge[i],q));
 assert.equal(cuts.filter(t=>t===0).length,1);
 assert.equal(cuts.filter(t=>t===3.25).length,1);
 assert.equal(xin3Opening('B08',at(P.windows,0),at(P.windows,18.27)),Infinity);
 assert.equal(xin3Opening('B07',at(P.left,18.26),at(P.windows,18.28)),Infinity);
 assert.equal(xin3Opening('B07',at(P.windows,18.3),at(28.63,18.61)),0);
 assert.equal(xin3Opening('B10',at(-20,0),at(-10,0)),0)
});
test('All floors have the expected geometry, signs, return flight and number of appliance drums',()=>{
 for(let n=1;n<=6;n++){
   const boxes=[],numbers=[],plates=[],hoops=[],movable=[];
   function check(...values){assert.ok(values.every(Number.isFinite))}
   const d={
     box(x,z,y,w,h,t,col,type=0,...angles){
       check(x,z,y,w,h,t,...angles);
       assert.ok(w>0&&h>0&&t>0&&col);
       boxes.push([x,z,y,w,h,t])
     },
     rod(a,b,d){check(...a,...b,d);assert.ok(d>0)},
     hoop(x,z,y,d){check(x,z,y,d);hoops.push(d)},
     panel(id,x,z,y,w,h){check(x,z,y,w,h);(typeof id==='number'?numbers:plates).push(id)},
     shade(...v){check(...v)},
     movable(build){
       const before=boxes.length;build();
       movable.push(boxes.slice(before))
     }
   };
   outerWalls(d,n,d);circulation(d,n);
   for(const e of ends){stairFacade(d,e.stairs,n);stairs(d,n,e);wetArea(d,n,e)}
   assert.deepEqual(numbers,rooms[n-1].map(o=>o.no));
   assert.equal(plates.filter(t=>t==='floor'+n).length,2);
   assert.equal(plates.filter(t=>t==='plan').length,n===1?1:0);
   assert.equal(plates.filter(t=>t==='淋浴室').length,2);
   assert.equal(hoops.filter(d=>d===.446).length,3);
   assert.equal(boxes.filter(([,,,w,h,t])=>w===.397&&t===.403&&h===.058).length,n===5?1:0);
   assert.equal(movable.length,n===5?1:0);
   if(n===5)assert.ok(movable[0].some(([,,,w,h,t])=>w===.397&&t===.403&&h===.058));
   for(const e of ends)for(const x of [e.stairs+.839,e.stairs-.839]){
     if(n===6)continue;
     for(let j=0;j<P.steps;j++){
       const v=P.first-(P.first-P.last)*(j+.5)/P.steps;
       const h=footLevel(at(x,v,n+Number(x<e.stairs)))-storey(n);
       assert.ok(boxes.some(([u,z,y,w,t])=>w>1.52&&Math.abs(u-x)<.002&&Math.abs(z-v)<.001&&Math.abs(y+t/2-h)<.0001))
     }
   }
 }
});
test('Outside geometry stays visible through sashes, lattice, lobby doors and the wing, also in portrait',()=>{
 const isolate=dormVisibility();
 for(const ratio of [.462,1.674]){
   const cam=new PerspectiveCamera(70,ratio,.044,1800);
   function closed(p,angle,pitch=0){
     cam.position.set(p[0],groundLevel(p)+1.68,-p[1]);
     cam.rotation.set(pitch,-angle,0,'YXZ');
     return isolate(cam)
   }
   for(const e of ends){
     assert.equal(closed(at(e.X(4.212),P.axis,3),forward-Math.PI/2*e.s),false);
     assert.equal(closed(at(e.stairs+.812,-9.637,4),forward),false);
     assert.equal(closed(at(e.wash,-8.41,6),forward),false);
     assert.equal(closed(at(e.X(4.161),-8.431,2),forward),false)
   }
   assert.equal(closed(at(0,-3.5),Math.PI+forward),false);
   assert.equal(closed(at(-32.38,7.12,4),across),false);
   assert.equal(closed(at(0,-2.3),forward),true);
   assert.equal(closed(at(-32.48,8.13),across),true);
   assert.equal(closed(at(0,2.44),forward),false);
   assert.equal(closed(at(20.235,-5.678,3),Math.PI+forward),true)
 }
});
test('Live floor guide follows the current storey, from the shared bath to the windowed wing',()=>{
 for(let n=1;n<=P.floors;n++){
   for(const [x,v,title] of [[0,P.axis,'主走廊'],[-32.28,16,'单侧连廊'],[27.57,-8.39,'右端公共区'],[-36.39,-3.946,'左端公共区']]){
     const svg=dormDiagram(at(x,v,n),forward);
     assert.ok(svg.includes(title)&&svg.includes('>'+n+'45<'));
     assert.doesNotMatch(svg,/undefined|NaN|Infinity/);
     if(n>1)assert.ok(!svg.includes('值班室'))
   }
   for(const {x,v} of hallwayItems[n-1])assert.ok(!canWalk(at(x,v,n)));
   for(let x=P.left+.62;x<P.right-.54;x+=.29)assert.ok(canWalk(at(x,P.axis,n)));
 }
 assert.equal(dormDiagram(at(0,2),0),'');
 assert.equal(dormDiagram(at(0,-1),Infinity),'');
 for(const layer of [2,3,9,11,16.2,17,NaN])assert.ok(!dormLayer(layer));
 assert.match(dormNotice(at(P.windows-.624,P.side),across).message,/关闭/);
 assert.match(dormNotice(at(ends[1].stairs+.81,P.axis-.81,6),forward).message,/顶层/)
});
test('The over-shoulder sightline passes under low door headers including when climbing',()=>{
 for(const n of [2,4,5])for(const e of ends){
   const runs=[[e.stairs+.84,-8.396,forward],[e.wash,-8.021,forward],[e.wash,-3.667,Math.PI+forward]];
   for(const [x,v,heading] of runs){
     const p=at(x,v,n);
     const arm=followCamera(p,heading,stairPitch(p,heading)-.126);
     const head=footLevel(p)+1.832;
     const [u,z]=home.local(arm.pt);
     for(let i=0;i<=20;i++){
       const t=i/20,sight=head+(arm.y-head)*t;
       const q=at(x+(u-x)*t,v+(z-v)*t,n);
       assert.ok(sight<cameraCeiling(q)+.058,'lintel occludes the head at '+[x,v,n,i])
     }
   }
 }
});
test('Branches clear both Xin 3 walls without moving the street side of the crown',()=>{
 const g=new BoxGeometry(2,2,2);
 for(const x of [-28.18,27.6]){
   const base=home.at(x,2.28);
   const m=new Matrix4().makeRotationY(home.az).scale(new Vector3(4.32,5,4.32)).setPosition(base[0],6,-base[1]);
   const trimmed=trimCourtyard(g,m);
   const p=trimmed.attributes.position;
   for(let i=0;i<p.count;i++){
     const a=new Vector3().fromBufferAttribute(p,i).applyMatrix4(m);
     const [u,z]=home.local([a.x,-a.z]);
     assert.ok(u>P.windows+.309&&z>1.102);
     if(g.attributes.position.getZ(i)>0)assert.ok(Math.abs(z-6.6)<.001)
   }
 }
});
