import {deliveryWing as serviceAnnex} from '../src/video-rooms.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import clip from 'polygon-clipping';
import {Group,ShapeUtils,Vector2,BoxGeometry,MeshBasicMaterial,InstancedMesh,Matrix4,Color,PerspectiveCamera} from 'three';
import {data,north,places,d2,lerpXY} from '../src/places.js';
import {site,uv,st,stand,gymBarrier,gymReturn,gates,branch,fork} from '../src/north-grid.js';
import {arcade,washDoors,flank,clubDoor,roomDoor,hall,hallDoors,outerWalk,laneLine} from '../src/stand-layout.js';
import {at,bus} from '../src/loop-layout.js';
import {canWalk,routeFrom,sampleRoute,turns} from '../src/routes.js';
import {advance,runningSpeed,walkingSpeed,groundLevel,followCamera} from '../src/walking.js';
import {approachingDoor} from '../src/closed-doors.js';
import {fences,pitchFence,pitchTurf,pitchWalk,passage,ramps,sideA,sideB,sideC,plateau,apronC,fieldTop,poolWall,grade,pitchDoors,within} from '../src/field-plan.js';
import {fieldGates} from '../src/field-gates.js';
import {balustrades,standLayer,standInfo,aisle,run,front,rear} from '../src/stand-plan.js';
import {gymFlights,rearGym,sideLanes,smallDoor,gymRise,gymApproach} from '../src/gym-plan.js';
import {sideGate,gymFace} from '../src/west-layout.js';
import {east,printShop} from '../src/east-plan.js';
import {food,turnStair,escalator,longTables,booths,room,fengDoor,serviceSide} from '../src/food-plan.js';
import {wanPoint} from '../src/activity.js';
import {carParks} from '../src/garage-layout.js';
import {northSurfaces} from '../src/north-surface-plan.js';
import {northTrees} from '../src/trees.js';
import {roadArrows,northLights,cycleRow,hedges} from '../src/north-land-plan.js';
import letters from '../src/art/library-letters.json' with {type:'json'};
import {staticPack,viewTest} from '../src/campus-visibility.js';

const {nodes,anchors}=data.network;
const location=p=>uv(p).map(n=>n.toFixed(2)).join(',')+' level '+(p[2]??0);
const here=(f,points)=>points.map(p=>f.at(...p));
const upper=(s,t)=>[...st(s,t),standLayer];
function checkEdge(a,b,open=false,level){
 const n=Math.ceil(d2(a,b)/.097);
 for(let i=0;i<=n;i++){
   const p=lerpXY(a,b,i/n);
   if(level)p[2]=level;
   if(canWalk(p)!==open)assert.fail('unexpected '+(open?'obstruction':'gap')+' at '+location(p))
 }
}
// Do not pass a level hint, snap positions to the next waypoint or
// teleport between floors. Exercise the same step solver as the player.
function walkBoth(points){
 for(const order of [points,points.slice().reverse()]){
   for(const run of [false,true]){
     let p=order[0];
     assert.ok(canWalk(p),location(p));
     for(const dest of order.slice(1)){
       const length=d2(p,dest),yaw=Math.atan2(dest[0]-p[0],dest[1]-p[1]);
       const steps=Math.ceil(length/.135),dt=length/steps/(run?runningSpeed:walkingSpeed);
       for(let i=0;i<steps;i++){
         const q=advance(p,yaw,1,0,dt,run);
         if(!canWalk(q)||Math.abs(groundLevel(q)-groundLevel(p))>.24)
           assert.fail('invalid step '+location(p)+' → '+location(q));
         p=q;
         if(i%4===0||i===steps-1){
           const lens=followCamera(p,yaw,-.132).pt;
           if(!canWalk(lens,true))assert.fail('camera blocked at '+location(lens)+' from '+location(p))
         }
       }
       assert.ok(d2(p,dest)<.095,location(p)+' stopped before '+location(dest));
       assert.equal(p[2]??0,dest[2]??0,location(dest))
     }
   }
 }
}

test('Sports perimeter, gym end barrier, pool, internal mesh and terrace rails have no passable seams',()=>{
 for(const path of [sideA,sideB,sideC,pitchFence,poolWall,gymBarrier,gymReturn])
   for(let i=1;i<path.length;i++)checkEdge(path[i-1],path[i]);
 for(const {a,b} of fences)checkEdge(a,b);
 for(const [a,b,c,d] of balustrades)checkEdge(st(a,b),st(c,d),false,standLayer)
});

test('Only A and B have exterior ramps. C is a flush turnstile with a continuous infield transition',()=>{
 assert.deepEqual(ramps.map(r=>r.k).sort(),['A','B']);
 const {C}=gates;
 assert.equal(C.lanes.length,3);
 assert.equal(C.posts.length,2);
 assert.ok(C.lanes[2]>C.posts[1]&&C.half-C.posts[1]<C.posts[1]-C.posts[0]);
 for(const u of [-C.half,...C.posts,C.half])assert.equal(canWalk(C.at(u,0)),false);
 for(const lane of C.lanes)for(const delta of [-.041,0,.041]){
   const x=lane+delta;
   walkBoth([C.at(x,-14),C.at(x,9)]);
   for(let z=-14;z<1.6;z+=.1)assert.equal(groundLevel(C.at(x,z)),0);
   for(let z=1.6;z<8;z+=.1){
     const dh=groundLevel(C.at(x,z+.1))-groundLevel(C.at(x,z));
     assert.ok(dh>=0&&dh<.013)
   }
   assert.equal(groundLevel(C.at(x,8)),grade)
 }
 for(const {k,f,len} of ramps){
   assert.equal(f.lanes.length,k==='A'?3:1);
   for(const lane of f.lanes){
     const entry=f.at(lane,-len-1),end=f.at(lane,2.52);
     assert.equal(groundLevel(entry),0);
     assert.ok(Math.abs(groundLevel(f.at(lane,-len/2))-grade/2)<1e-6);
     assert.equal(groundLevel(end),grade);
     walkBoth([entry,end])
   }
 }
});

test('The two C combs rotate independently and stay open for the trailing camera, not the narrow lane',()=>{
 const scene=new Group(),noop=()=>{},f=gates.C;
 const step=fieldGates({scene,draw:()=>noop,rod:noop,rail:noop,label:noop,sheet:noop,
  pt:noop,quad:noop,tri:noop,bench:noop});
 const arms=scene.children.filter(o=>o.isInstancedMesh);
 assert.equal(arms.length,2);
 const angles=()=>arms.map(o=>Math.round((o.rotation.y-f.az)*180/Math.PI));
 step(null);assert.deepEqual(angles(),[0,0]);
 for(const sign of [-1,1])for(const i of [0,1]){
   const near=f.at(f.lanes[i],sign*.3),far=f.at(f.lanes[i],-sign*4);
   step(near);assert.deepEqual(angles(),i?[0,90]:[90,0]);
   step(far,near);assert.deepEqual(angles(),i?[0,90]:[90,0]);
   step(far);assert.deepEqual(angles(),[0,0])
 }
 step(f.at(f.lanes[2],0));assert.deepEqual(angles(),[0,0])
});

test('Offset walkers and runners clear all three C lanes in both directions without crossing steel',()=>{
 const C=gates.C;
 for(const sign of [-1,1])for(const [lane,x] of C.lanes.entries())for(const hz of [12,60,120]){
   const lo=[-C.half,...C.posts][lane],hi=[...C.posts,C.half][lane];
   for(const v of [-.24,0,.24])for(const delta of [-.037,0,.037])for(const run of [false,true]){
     const speed=run?runningSpeed:walkingSpeed;
     let p=C.at(x+v,-1.86*sign);
     for(let j=0;j<Math.ceil(5*hz/speed);j++){
       const q=advance(p,(sign>0?Math.PI:0)-C.az+delta,1,0,1/hz,run);
       assert.ok(canWalk(q)&&d2(p,q)<=speed/hz+1e-6);
       const [u,z]=C.local(q);
       if(Math.abs(z)<.3)assert.ok(u>lo+.4&&u<hi-.4);
       if(z>=0&&z<=C.arm)for(const post of C.posts)assert.ok(Math.abs(u-post)>.356);
       p=q
     }
     assert.ok(C.local(p)[1]*sign>1.4)
   }
 }
});

test('The apron at C covers the whole wedge between the fence and stairs without overlapping the track',()=>{
 const parts=[fieldTop,...apronC].map(r=>[r]),joined=clip.union(...parts);
 const size=ps=>ps.reduce((v,r)=>v+area(r),0);
 assert.ok(size(clip.difference([plateau],joined))<1e-7);
 assert.ok(size(clip.difference(joined,[plateau]))<1e-7);
 assert.ok(Math.abs(size(parts)-size(joined))<1e-7);
 for(const s of [-.35,.12,.61,1.32,2.94,4.82]){
   for(let t=9.12;t<flank(s)+3.5;t+=.157)assert.ok(!surfaceAt(st(s,t),'grass'),'gap at '+[s,t])
 }
});

test('Track, basketball and stand routes cross the actual gates, including the pool return through B',()=>{
 const {A,B,C}=north.gateNodes;
 for(const [a,b,key] of [['A58','S01',A],['L09','S02',A],['S03','A23',B],['S03','S01',B],['G03','A23',C]]){
   for(const [from,to] of [[a,b],[b,a]]){
     const r=routeFrom(from,to);
     assert.deepEqual(r.points.filter(p=>[A,B,C].some(id=>p===nodes[id])),[nodes[key]],from+' to '+to);
     assert.ok(!routeFrom(from,to,true).segments.some(s=>s.kind==='fieldWalk'));
     for(const seg of r.segments.filter(s=>s.kind==='fieldWalk'))checkEdge(seg.from,seg.to,true)
   }
 }
});

test('From the back of the gym enter by the iron gate, then reach each of the four pitch gates',()=>{
 assert.equal(pitchDoors.length,4);
 for(const [i,door] of pitchDoors.entries()){
   const id=data.edits.pitches[i].id;
   walkBoth([door.at(-2.2,0),door.at(2.2,0)]);
   const r=routeFrom('G03',id);
   assert.ok(r.points.includes(nodes[north.behind]));
   assert.ok(r.points.includes(nodes[north.gateNodes.F]));
   assert.ok(r.points.some(p=>d2(p,door.center)<.002));
   assert.ok(turns(r).some(s=>s.text.includes('铁门')));
   assert.equal(routeFrom(id,'G03',true).segments.some(s=>s.infer),false);
   for(let dist=0;dist<r.length;dist+=.29){
     const p=sampleRoute(r,dist).p;
     if(!canWalk(p))assert.fail(id+' crossing '+location(p))
   }
 }
});

test('The white fence meets the rear flight beyond its first landing. The road can reach the whole lower stair',()=>{
 const l=gymFlights[3],g=gymFace,x=p=>g.local(p)[0];
 const fence=x(gymBarrier[0]),base=x(l.f.at(l.x(0),l.mid));
 assert.ok(fence<base-l.breaks[1][1]);
 assert.ok(fence>x(l.f.at(l.landing,l.mid)));
 assert.ok(Math.abs(x(gymReturn[1])-fence)<.02);
 for(const shift of [-1.18,0,1.18]){
   const stair=t=>l.f.at(l.x(t),l.mid+shift);
   assert.ok(gymApproach(stair(-1.3)));
   assert.ok(!gymApproach(stair(-5.4)));
   walkBoth([stair(-5.4),stair(0),l.f.at(l.landing,l.mid+shift)])
 }
 for(const z of [-63.46,-53.2])assert.equal(canWalk(g.at(fence,z)),false);
 for(const x of [-38.8,-36.38,-34.1]){
   for(let z=-57;z<=10;z+=.25){
     const p=g.at(x,z);
     assert.ok(surfaceAt(p,'asphalt')&&canWalk(p)&&groundLevel(p)===0,location(p))
   }
   walkBoth([g.at(x,-57),g.at(x,10)])
 }
});

test('Both east sidewalks lead to the readers. The recessed print shop faces the canteen across a level forecourt',()=>{
 assert.equal(places.G02.name,'东门');
 for(const sign of [-1,1]){
   const lane=z=>east.at(sign*east.walk,z);
   walkBoth([lane(12),lane(.21)]);
   for(let z=.21;z<12;z+=.12)assert.ok(surfaceAt(lane(z),'brick'));
   assert.equal(canWalk(lane(-.38)),false);
   assert.equal(canWalk(east.at(sign*1.75,.92)),false)
 }
 const {at,door,rise,toe,lip,steps}=printShop;
 const front=at(door,lip),low=at(door,toe);
 walkBoth([site(121.44,196.98),site(126.12,196.98),site(135.25,196.98),places.L10.entry,low,front]);
 assert.equal(steps,1);
 assert.ok(Math.abs(groundLevel(front)-rise)<1e-8&&groundLevel(low)<.001);
 for(let i=0;i<=steps;i++){
   const p=at(door,toe+(lip-toe)*i/steps);
   assert.ok(Math.abs(groundLevel(p)-i*rise/steps)<1e-6)
 }
 assert.ok(d2(at(door,7.25),places.L10.entry)<.01);
 assert.ok(d2(low,places.L09.entry)<d2(front,places.L09.entry));
 for(const part of routeFrom('L09','G02').segments)checkEdge(part.from,part.to,true)
});

test('The covered blue pavement starts at the gate and meets the turf along a shared edge',()=>{
 assert.equal(pitchWalk.at(-1),pitchFence[0]);
 assert.equal(pitchWalk.at(-2),pitchFence.at(-1));
 assert.equal(pitchWalk[0],pitchTurf.at(-1));
 assert.ok(Math.abs(area([pitchFence])-area([pitchWalk])-area([pitchTurf]))<1e-8);
 assert.equal(clip.intersection([pitchWalk],[pitchTurf]).length,0);
 const start=nodes[north.gateNodes.F];
 for(const z of [-.7,0,.7]){
   const first=passage.at(-40,z);
   for(let i=1;i<=40;i++)assert.ok(within(lerpXY(start,first,i/40),pitchWalk));
   for(let x=-40;x<=40;x+=.5)assert.ok(within(passage.at(x,z),pitchWalk))
 }
});

test('Climb the flight left of the white doors, turn on all side landings and exit below the seating',()=>{
 const path=[[30.83,-3.525],[30.83,1.55],[11.12,1.55],[11.12,12],[9.15,12],
   [9.15,.84],[7.16,.84],[7.16,9.86],[5.06,9.86],[5.06,2.09],[2.94,2.09]];
 walkBoth([st(43,-3.525),...path.map(p=>upper(...p)),st(2.94,10.02),st(3.8,10.88),st(4.53,12.92),
  st(5.27,13.42),st(19.78,13.42),st(20.6,14.24),st(20.6,28.12),st(22,30.46),st(25.05,laneLine(25.05))]);
 const up=upper(11.12,13.42),below=st(11.12,13.42);
 assert.ok(canWalk(up)&&canWalk(below));
 assert.equal(standInfo(below),'看台下檐廊');
 assert.equal(standInfo(up),'西操场看台');
 assert.ok(groundLevel(up)-groundLevel(below)>6);
 assert.equal(standInfo(st(20.6,17)),'健身俱乐部门外');
 assert.equal(standInfo(st(20.6,23)),undefined);
 assert.equal(groundLevel(upper(11.12,12)),rear)
});

test('The stair toe has two clear turns. The C gate, handrail and inner tanks do not share a footprint',()=>{
 const {C}=gates;
 const split=[upper(2.94,5.6),st(2.94,10.02),st(.12,9.32),st(-2.65,8.63)];
 walkBoth([...split,st(-4.4,8.1),st(-5.16,6.04),C.at(.062,-2.3),C.at(.062,3.66)]);
 walkBoth([...split,st(-4,10.35),st(-4.5,12.51),st(-4.45,laneLine(-4.45)),st(25.05,laneLine(25.05))]);
 assert.ok(!canWalk(st(1.01,2.07))&&!canWalk(st(5,-.04)));
 checkEdge(st(.42,flank(.42)),st(5.7,flank(5.7)));
 for(const s of [1.26,2.94,4.82])assert.ok(!surfaceAt(st(s,flank(s)-.46),'grass'))
});

test('White corridor wall ends at the left turn. Only the two tiled recesses open to the right',()=>{
 checkEdge(st(5.7,arcade.outer),st(19.1,arcade.outer));
 for(const x of [6.13,8.58,10.77,14.26,15.59,17.73,21.6])assert.equal(canWalk(st(x,11.93)),false);
 for(const [x,X,name] of washDoors){
   const u=(x+X)/2;
   walkBoth([st(u,13.47),st(u,10.91)]);
   assert.ok(!canWalk(st(u,10.22)));
   assert.match(approachingDoor(st(u,11.17),Math.PI-stand.az)?.name||'',new RegExp(name))
 }
 for(const [i,f] of [clubDoor,...hallDoors].entries()){
   assert.ok(canWalk(f.at(0,.82)));
   assert.ok(!canWalk(f.at(0,0)));
   assert.equal(approachingDoor(f.at(0,.82),-f.az)?.id,i===0?'A23':'A21')
 }
 checkEdge(st(22.1,14.3),st(22.1,19.94));
 checkEdge(st(22.52,21.86),st(76.9,21.86))
});

test('The small room faces the weights. The pool-facing gable has its own left door',()=>{
 const opposite=roomDoor.local(clubDoor.center),pool=hallDoors[2];
 assert.ok(opposite[1]>2.9&&opposite[1]<3.1);
 assert.ok(Math.cos(roomDoor.az-clubDoor.az)<-.999);
 assert.ok(roomDoor.atT-roomDoor.width/2>17.2&&roomDoor.atT+roomDoor.width/2<arcade.end);
 assert.equal(hallDoors.length,3);
 assert.ok(pool.local(st(hall.far,hall.inner))[0]<-pool.width/2);
 assert.ok(pool.local(st(hall.far,(hall.outer+hall.inner)/2))[0]>4);
 for(const [f,name] of [[roomDoor,'小房间'],[pool,'羽毛球馆']]){
   for(const x of [-.3,0,.3]){
     for(const z of [.61,.85,1.53]){
       const p=f.at(x,z);
       assert.ok(canWalk(p));
       assert.ok(approachingDoor(p,-f.az)?.name.includes(name));
       assert.ok(!approachingDoor(p,Math.PI/2-f.az)?.name.includes(name))
     }
     let face=f.at(x,1.53);
     for(let i=0;i<36;i++)face=advance(face,-f.az,1,0,1/30,true);
     const [,gap]=f.local(face);
     assert.ok(gap>.21&&gap<.57&&canWalk(face));
     assert.ok(approachingDoor(face,-f.az)?.name.includes(name));
     assert.equal(canWalk(f.at(x,-.04)),false)
   }
   walkBoth([f.at(-1.46,.62),f.at(1.46,.62)])
 }
 checkEdge(st(21.44,17.54),st(21.44,25.38),true)
});

test('The club looks onto open pavement. The gable is on the right and both paths reach the pool',()=>{
 assert.equal(standInfo(st(51,56.6)),'羽毛球馆旁草坪');
 assert.equal(standInfo(st(51,98)),undefined);
 assert.equal(standInfo(st(93,31.6)),'羽毛球馆 · 泳池一侧');
 assert.ok(hall.near-29.15>=10&&Math.abs(hall.far-90.2)<.01);
 for(const x of [19.64,20.6,21.57])checkEdge(st(x,13.57),st(x,laneLine(x)),true);
 for(const t of [25.5,28.1,32.77,37.6]){
   checkEdge(st(29.19,t),st(39.68,t),true);assert.equal(canWalk(st(40.72,t)),false)
 }
 for(const t of [22.51,22.98,23.46])checkEdge(st(32,t),st(91.2,t),true);
 walkBoth([st(20.6,17),st(20.6,22.98),st(94.9,22.98),nodes[360]]);
 walkBoth([st(-4.45,laneLine(-4.45)),...outerWalk.slice(1,11),nodes[360]]);
 for(const d of [-2.31,2.31]){
   const side=d*Math.hypot(1,.82);
   checkEdge(st(-6,laneLine(-6)+side),st(30.5,laneLine(30.5)+side),true)
 }
 checkEdge(st(5.7,flank(5.7)),st(14.12,flank(14.12)))
});

test('Only the four rear rows of the centre stand have fixed seats',()=>{
 for(let i=0;i<10;i++){
   const t=aisle+run*(i+.5);
   assert.equal(canWalk(upper(53,t)),i<6);
   if(i<6)assert.equal(groundLevel(upper(53,t)),front);
   for(const s of [18,37,69,89])assert.ok(!canWalk(upper(s,t)))
 }
});

test('All four gym flights reach the glazed upper landing. Both campus side turnstiles and the rear door work',()=>{
 assert.equal(gymFlights.length,4);
 assert.equal(sideLanes.length,2);
 for(const l of gymFlights){
   const {f}=l,p=f.at(l.landing,1.71);
   walkBoth([f.at(l.x(-2.45),l.mid),f.at(l.landing,l.mid),p]);
   assert.equal(groundLevel(p),gymRise);
   assert.equal(approachingDoor(p,-f.az,gymRise)?.name,'体育馆二层')
 }
 walkBoth(here(rearGym,[[smallDoor,12],[smallDoor,1.92]]));
 for(const x of sideLanes)walkBoth(here(sideGate,[[x,-6.11],[x,4.41]]))
});

test('Glass shop door, dining aisles and noodle counter can be approached without walking through furniture',()=>{
 assert.equal(longTables.length,6);
 walkBoth(here(food,[[11,1],[9.699,1],[9.699,4.91],[8.62,4.91],[8.62,6.61]]));
 assert.equal(canWalk(food.at(10.36,6.26)),false);
 for(const f of [...longTables,...booths.map(b=>b.f)])assert.equal(canWalk(f.center),false);
 assert.equal(groundLevel(food.at(8.5,1)),room.floor);
 walkBoth(here(food,[[16,1],[8.5,1],[8.5,-3.29],[7.44,-4.19],[5.77,-4.19],[5.77,-5.26]]));
 walkBoth(here(food,[[11,1],[3.46,1],[3.46,-4],[5.96,-4],[5.96,4.7]]))
});

test('Stairs by the snack shop, escalator and both branches of the straight-top yellow stair are reversible',()=>{
 walkBoth(here(turnStair,[[-4.5,1],[-1.305,1],[-1.305,8.827],[1.305,8.827],[1.305,1.18]]));
 walkBoth(here(escalator,[[0,15],[0,.93]]));
 for(const sign of [-1,1]){
   const branchPoints=Array.from({length:11},(_,i)=>{
     const v=fork.split+(fork.end-fork.split)*i/10;
     return wanPoint(sign*branch(v),v)
   });
   walkBoth([wanPoint(0,1.23),wanPoint(0,8),wanPoint(1.55*sign,8),...branchPoints,wanPoint(sign*4.07,16)])
 }
});

const surfaceAt=(p,k)=>northSurfaces[k].some(([o,...holes])=>within(p,o)&&holes.every(r=>!within(p,r)));
const loop=r=>r.map(([x,y])=>new Vector2(x,y));
const area=([outer,...holes])=>Math.abs(ShapeUtils.area(loop(outer)))-holes.reduce((s,h)=>s+Math.abs(ShapeUtils.area(loop(h))),0);

test('Every material triangulates at float32 precision and fits its neighbours without double paving',()=>{
 const all=Object.entries(northSurfaces);
 for(const [i,[k,parts]] of all.entries()){
   assert.ok(parts.length);
   for(const [outer,...holes] of parts){
     const border=loop(outer),inner=holes.map(loop),vertices=[border,...inner].flat();
     for(const {x,y} of vertices)assert.ok(x===Math.fround(x)&&y===Math.fround(y));
     let actual=0;
     for(const face of ShapeUtils.triangulateShape(border,inner)){
       const triangle=ShapeUtils.area(face.map(j=>vertices[j]));
       assert.ok(triangle>0,k);
       actual+=triangle
     }
     assert.ok(Math.abs(actual-area([outer,...holes]))<1e-7,k+' has a folded polygon at '+location(outer[0]))
   }
   for(const [other,next] of all.slice(i+1)){
     const common=clip.intersection(parts,next).reduce((n,p)=>n+area(p),0);
     assert.ok(common<.0003,k+' overlaps '+other+' by '+common+' m²')
   }
 }
});

test('Paved Y junction, right-hand lane markings, vehicle-only descents and clear avenues',()=>{
 for(let v=186;v<=206;v+=2)for(let u=15;u<=24;u++)assert.ok(surfaceAt(site(u,v),'asphalt'));
 for(const [x,z,d] of roadArrows){
   assert.ok(surfaceAt(at(x,z),'asphalt'));
   if(d===0||d===2)assert.equal(d===0,x<33.34);
   else{
     const centre=z< -200?-228.485:z<0?-104.06:10.08;
     assert.equal(d===1,z>centre)
   }
 }
 assert.equal(carParks.length,3);
 for(const {f,len,width} of carParks)for(const sign of [-1,1]){
   const p=f.at(sign*width*.26,-len/2);
   assert.ok(!canWalk(p));
   for(const k in northSurfaces)assert.ok(!surfaceAt(p,k))
 }
 for(const p of [...northTrees,...cycleRow.map(c=>c.p),...northLights.map(l=>l.f.center)])
   for(const k of ['asphalt','brick'])assert.ok(!surfaceAt(p,k),location(p)+' on '+k)
});

test('Destination anchors match accessible frontages and the west gate route stays inside campus',()=>{
 assert.equal(places.A21.name,'羽毛球馆');
 assert.equal(places.A44.name,'三系楼');
 for(const id of ['A12','A21','A23','A27','A38','A44','L09','L13','S01','S02','S03','S05']){
   const r=routeFrom('G03',id);
   assert.equal(r.points.at(-1),nodes[anchors[id]]);
   assert.ok(canWalk(places[id].entry));
   assert.ok(d2(places[id].entry,r.points.at(-1))<.01)
 }
 const r=routeFrom('G03','A38');
 assert.ok(!r.points.includes(nodes[anchors.G05]));
 assert.ok(r.points.includes(nodes[392]));
 assert.equal(anchors.A38,346);
 assert.equal(anchors.A44,208)
});

test('Library calligraphy has three separate closed shapes with counters and finite vertices',()=>{
 assert.equal(letters.length,3);
 for(const [w,h,parts] of letters){
   assert.ok(w>0&&h>0&&parts.some(p=>p.length>1));
   for(const contours of parts)for(const ring of contours){
     assert.equal(ring.length%2,0);
     assert.ok(ring.length>=6&&ring.every(Number.isFinite))
   }
 }
});

test('Visibility tests keep partly visible geometry and separate true occlusion from off-screen geometry',()=>{
 const camera=new PerspectiveCamera(60,1,.1,150);
 camera.position.set(0,55,0);
 const box=(x,z,a=1)=>({x,y:55,z,a,b:1,e:1});
 const visible=viewTest(camera);
 assert.ok(visible(box(0,-20)));
 assert.ok(visible(box(12,-20)));
 assert.ok(!visible(box(30,-20)));
 assert.ok(!visible(box(0,5)));
 assert.ok(!visible(box(0,-180)));
 const point=(x,h=2)=>{
   const [u,v]=food.at(x,0);
   return {x:u,y:h,z:-v,a:.12,b:.12,e:.12}
 };
 const eye=point(7.5),wall=point(0);
 camera.position.set(eye.x,eye.y,eye.z);
 camera.lookAt(wall.x,wall.y,wall.z);
 const roomView=viewTest(camera);
 assert.ok(roomView(point(2)));
 assert.ok(!roomView(point(-3)));
 assert.ok(roomView({...point(-3),b:4}))
});

test('Static packs keep positions and colours paired, and restore every instance for the next shadow capture',()=>{
 const mesh=new InstancedMesh(new BoxGeometry(),new MeshBasicMaterial(),120);
 const list=Array.from({length:120},(_,i)=>[new Matrix4().makeTranslation(i%2?21:1,0,0),new Color(i%2?0x00ff00:0xff0000)]);
 assert.ok(staticPack(mesh,list));
 const m=mesh.instanceMatrix,c=mesh.instanceColor,all=m.array.slice(),colors=c.array.slice();
 const select=mesh.userData.filterRuns;
 select(b=>b.x>10);
 assert.equal(mesh.count,60);
 assert.equal(m.array[12],21);
 assert.deepEqual([...c.array.slice(0,3)],[0,1,0]);
 const stamp=m.version;
 select(b=>b.x>10);
 assert.equal(m.version,stamp);
 select(()=>false);assert.equal(mesh.count,0);
 select(null);assert.equal(mesh.count,120);
 assert.deepEqual(m.array,all);
 assert.deepEqual(c.array,colors);
 assert.ok(m.version>stamp);
 mesh.dispose();mesh.geometry.dispose();mesh.material.dispose()
});

test('Clipped planting strips leave the shop crossing, service bridge and garage approach clear',()=>{
 for(const {f,w} of hedges)for(const across of [-.38,0,.38]){
   for(let i=0;i<=32;i++){
     const p=f.at(f.len*(i/32-.5),w*across);
     assert.ok(surfaceAt(p,'grass')||surfaceAt(p,'beds'),'planting extends into pavement at '+location(p))
   }
 }
 assert.ok(bus[1]<-228.47&&surfaceAt(at(...bus),'asphalt'));
 assert.equal(canWalk(serviceAnnex.center),false);
 assert.equal(canWalk(serviceSide.at(-9.6,0)),false);
 assert.equal(canWalk(serviceSide.at(-9.6,1.15)),true);
 walkBoth([site(121.56,173.83),site(145,173.83)]);
 for(const a of ['L09','G02']){
   const trip=routeFrom(a,'L10');
   for(const edge of trip.segments)checkEdge(edge.from,edge.to,true)
 }
 const p=fengDoor.at(0,1);
 walkBoth([fengDoor.at(0,8),p]);
 assert.equal(approachingDoor(p,-fengDoor.az,groundLevel(p)),undefined);
 walkBoth([p,fengDoor.at(0,-7.89)]);
 assert.ok(groundLevel(p)>.31&&groundLevel(p)<.4)
});

test('Every new direction follows an actual edge and every new guide segment can be walked',()=>{
 const {directions}=north,{edges}=data.network;
 for(const [from,destinations] of directions)for(const [to,text] of destinations){
   const a=nodes.indexOf(from),b=nodes.indexOf(to);
   assert.ok(edges.some(([u,v])=>u===a&&v===b||u===b&&v===a),text);
   checkEdge(from,to,true)
 }
 for(const [u,v,k] of edges)if(k==='fieldWalk')checkEdge(nodes[u],nodes[v],true)
});

test('The return route reverses the gate and staircase instructions as well as the geometry',()=>{
 const guide=(a,b)=>turns(routeFrom(a,b)).map(s=>s.text).join(' ');
 assert.match(guide('G03','S05D'),/体育馆正面.*绕到后方.*白栅栏前左转.*从铁门进入.*第 4 片/);
 assert.match(guide('S05B','G03'),/穿过边门.*从铁门离开.*体育馆后门/);
 assert.match(guide('A58','S02'),/上坡.*进操场.*乒乓球台/);
 assert.match(guide('S02','A58'),/从乒乓球台旁.*离开操场.*下坡/);
 assert.match(guide('S03','A23'),/小白门进入操场.*白门左侧的小梯/);
 assert.match(guide('A23','S03'),/小白门离开操场.*游泳池/);
 assert.match(guide('L09','L13'),/沿黄色弧梯上到汇合平台.*直上万友餐厅/);
 assert.doesNotMatch(guide('L13','A12'),/上楼|上到汇合平台/);
 const from=routeFrom('A12','L13'),to=routeFrom('L13','A12');
 assert.ok(Math.abs(from.length-to.length)<1e-6);
 for(const {from:a,to:b,len} of from.segments)
   assert.ok(Math.abs(Math.hypot(d2(a,b),groundLevel(b)-groundLevel(a))-len)<1e-5)
});
