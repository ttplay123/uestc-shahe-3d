import {body} from '../src/posture.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {data,basis,d2,lerpXY} from '../src/places.js';
import {canWalk} from '../src/routes.js';
import {treeBlocked,trees,trunkRadius} from '../src/trees.js';
import {windowBlocked,windows} from '../src/windows.js';
import {sitePoint,corners,siteLocal} from '../src/worksite.js';
import {library,libraryPoint,libraryLevel,localLibrary,news,trees as plazaTrees,bikes,sideDoor,ramp} from '../src/library-layout.js';
import {advance,followCamera,groundLevel,footLevel,runningSpeed} from '../src/walking.js';
import {surface} from '../src/crossings.js';

test('Every modeled stem stops the walker and camera. Sprint and camera sweeps stop outside the bark',()=>{
 assert.ok(trees.length>3000);
 let swept=0;
 for(const tree of trees){
   const [x,y]=tree,r=trunkRadius(tree);
   assert.ok(treeBlocked(tree,.16)&&!canWalk(tree)&&!canWalk(tree,true));
   assert.ok(treeBlocked([x+r+body.street-.001,y],body.street));
   if(swept>=64)continue;
   const start=[x-1.68,y];
   if(!canWalk(start)||!canWalk([x-.94,y]))continue;
   const end=advance(start,Math.PI/2,1,0,.62,true);
   const cam=followCamera(start,-Math.PI/2,0);
   assert.ok(d2(end,tree)>=r+body.street-.001&&end[0]<x);
   assert.ok(d2(cam.pt,tree)>=r+.159&&canWalk(cam.pt,true));
   swept++
 }
 assert.equal(swept,64)
});
test('Ground-floor glass, jambs and projecting sills are solid, including when distant LOD is active',()=>{
 let count=0,swept=0;
 for(const {center,az,ground} of windows){
   if(!ground)continue;
   const f=basis(center,az);
   assert.ok(windowBlocked(f(0,.27),.16)&&!canWalk(f(0,.27),true));
   assert.ok(!canWalk(f(0,body.street+.23)));
   count++;
   if(swept===52||!canWalk(f(0,2.42))||!canWalk(f(0,.89)))continue;
   const start=f(0,2.42);
   const halt=advance(start,-az,1,0,.72,true);
   assert.ok(d2(halt,center)>body.street+.286&&canWalk(halt));
   const cam=followCamera(start,Math.PI-az,0);
   assert.ok(d2(cam.pt,center)>.446&&canWalk(cam.pt,true));
   swept++
 }
 assert.ok(count>1300);assert.equal(swept,52)
});
test('All pedestrian links, including branches at relocated windows, have usable clearance',()=>{
 const {nodes,edges}=data.network;
 for(const [a,b,kind] of edges){
   const n=Math.ceil(d2(nodes[a],nodes[b])/.20);
   for(let j=0;j<=n;j++){
     const pos=lerpXY(nodes[a],nodes[b],j/n);
     const p=kind==='stairs'||kind==='tunnel'?pos:surface(pos);
     assert.ok(canWalk(p),'Blocked '+a+'→'+b+' '+kind+' at '+j+'/'+n)
   }
 }
});
test('The photographed passage runs along the wing. The ramp and six treads meet the entrance platform',()=>{
 const [third]=siteLocal(corners[2]);
 assert.ok(third>69.5&&third<71);
 assert.ok(!canWalk(sitePoint(12.76,34.4)));
 // The hoarding return is closed, but the former second barrier on
 // the approach to the library is an open, paved gap between bikes.
 assert.ok(canWalk(sitePoint(15.6,38))&&canWalk(sitePoint(15.6,38),true));
 for(const p of [sitePoint(12.76,32.1),sitePoint(24,32.12),sitePoint(70.36,43)])assert.ok(canWalk(p));
 let prev=0;
 for(let z=ramp.foot;z>=2;z-=.08){
   const p=libraryPoint(ramp.x,z);
   assert.ok(canWalk(p)&&groundLevel(p)>=prev-.001);
   assert.ok(Math.abs(groundLevel(p)-footLevel(p))<.01);prev=groundLevel(p)
 }
 const start=libraryPoint(ramp.x,16);
 const end=advance(start,-library.az,1,0,13.5/runningSpeed,true);
 assert.ok(Math.abs(localLibrary(end)[1]-2.5)<.025&&footLevel(end)>.94);
 const across=advance(end,Math.PI/2-library.az,1,0,1.35/runningSpeed,true);
 assert.ok(Math.abs(footLevel(across)-footLevel(end))<.002);
 for(const u of [ramp.x-ramp.width/2,ramp.x+ramp.width/2])assert.ok(!canWalk(libraryPoint(u,6)));
 const treads=new Set();
 for(let d=4;d<6.12;d+=.02)treads.add(footLevel(libraryPoint(0,d)).toFixed(3));
 assert.equal(treads.size,6);
 assert.ok(!canWalk(sitePoint(sideDoor.x+.24,sideDoor.z)));
 assert.ok(!canWalk(sitePoint(sideDoor.x+.448+body.street-.01,sideDoor.z)));
 assert.ok(!canWalk(sitePoint(sideDoor.x+.58,sideDoor.z),true));
 assert.ok(canWalk(sitePoint(sideDoor.x+1.03,sideDoor.z)));
 assert.ok(libraryLevel(sitePoint(sideDoor.top,sideDoor.z))>.9)
});
test('The four reading cabinets and the plaza props use the same footprints as their meshes',()=>{
 assert.equal(news.length,4);assert.ok(bikes.length>30);
 for(const p of [...news,...plazaTrees].map(t=>libraryPoint(...t)).concat(bikes.map(b=>b.p))){
   assert.ok(!canWalk(p)&&!canWalk(p,true))
 }
})
