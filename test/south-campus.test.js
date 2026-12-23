import test from 'node:test';
import assert from 'node:assert/strict';
import clip from 'polygon-clipping';
import {Box3,Vector3,Vector2,ShapeUtils} from 'three';
import {south,main,angle,data,d2,places,match,lerpXY,height} from '../src/places.js';
import {approachingDoor,closedDoors,estimatedDoors} from '../src/closed-doors.js';
import {standing,fronts} from '../src/entrances.js';
import {canWalk,routeFrom,sampleRoute,turns,contains} from '../src/routes.js';
import {advance,groundLevel,footLevel,walkingSpeed,runningSpeed,followCamera,cameraCeiling} from '../src/walking.js';
import {surface} from '../src/crossings.js';
import {mainPosts,gateChecks,gateShutters,gateBallX,studs,trees,cycles,mopeds,bins,poles,wayfinders,shrubRows,porchSides,southNotice} from '../src/south-layout.js';
import {campusRails,campusRailBlocked,campusNotice} from '../src/campus-boundary.js';
import {secondGate} from '../src/south-layout.js';
import {southSurfaces} from '../src/south-surface-plan.js';
import {skyline} from '../src/south-skyline.js';
import {southScreens,volume} from '../src/south-sight.js';

const {front,first,arcades,axis}=south;
const {nodes,edges,anchors}=data.network;
const path=(a,b,step=.09)=>{
 const n=Math.ceil(d2(a,b)/step);
 return Array.from({length:n+1},(_,i)=>lerpXY(a,b,i/n))
};
const between=(f,u,v,V)=>path(f.at(u,v),f.at(u,V));
const near=(a,b)=>assert.ok(Math.abs(a-b)<.0001,a+' vs '+b);

test('The auditorium entrance, approach, title and walk start face the library, never Teaching 2',()=>{
 assert.equal(match('学术交流中心')[0].id,'A54');
 const [x,z]=axis.local(first.center);
 near(axis.local(first.at(0,5))[0],x-5);
 near(axis.local(first.at(0,5))[1],z);
 assert.ok(first.local(places.A58.entry)[1]>250);
 assert.equal(fronts.A54[1],first.az);
 assert.equal(standing.A54.target,first.center);
 assert.ok(first.local(standing.A54.pos)[1]>9);
 assert.equal(places.A54.entry,nodes[south.steps]);
 near(first.local(places.A54.entry)[0],0);
 assert.ok(first.local(places.A54.entry)[1]>1.74);
 const entries=closedDoors.filter(d=>d.id==='A54');
 assert.equal(entries.length,3);
 assert.equal(entries.filter(d=>d.az===first.az).length,1);
 assert.equal(entries.filter(d=>d.az===south.returnBay.az).length,2);
 assert.equal(approachingDoor(first.at(0,-2.1),-first.az,.9)?.id,'A54');
 assert.equal(approachingDoor(first.at(0,-2.1),Math.PI-first.az,.9),undefined);
 assert.equal(approachingDoor(south.returnBay.at(4,-1.72),-south.returnBay.az)?.id,'A54');
 assert.equal(approachingDoor(south.returnBay.at(4,-1.72),Math.PI-south.returnBay.az),undefined);
 assert.ok(canWalk(south.returnBay.at(4,-1.72)));
 assert.ok(!canWalk(south.returnBay.at(4,-3.48)));
 assert.ok(!canWalk(south.returnBay.at(1.156,.011)));
 for(const u of [-2.7,0,2.7])for(const p of between(first,u,-2.86,13.71)){
   assert.ok(canWalk(p));
   assert.ok(groundLevel(p)>=0&&groundLevel(p)<=.901)
 }
 for(let j=0;j<6;j++)near(footLevel(first.at(0,1.74-.355*(j+.5))),.15*(j+1));
 near(groundLevel(first.at(0,-1.45)),.9);
 assert.ok(!canWalk(first.at(0,-3.46)));
 for(const s of [-1,1])for(const u of [3.87,6.7,8.5])assert.ok(!canWalk(first.at(u*s,.06)))
});

test('One diagonal public entrance and two differently oriented pedestrian recesses at Teaching 2',()=>{
 assert.equal(match('二教')[0].id,'A47');
 assert.equal(anchors.A47,south.door);
 assert.equal(standing.A47.target,front.center);
 assert.equal(estimatedDoors.some(d=>d.id==='A47'||d.id==='A54'),false);
 const entries=closedDoors.filter(d=>d.id==='A47');
 assert.equal(entries.length,3);
 assert.equal(entries.filter(d=>d.name===places.A47.name).length,1);
 assert.equal(approachingDoor(front.at(0,1.39),-front.az)?.name,places.A47.name);
 near(front.local(places.A47.entry)[0],0);
 near(front.local(places.A47.entry)[1],2.16);
 for(const [i,f] of arcades.entries()){
   assert.equal(f.side,i?'一教':'主楼');
   near(f.az,i?angle:angle-Math.PI/2);
   assert.ok(f.local(places[i?'A54':'A51'].xy)[1]>0);
   assert.ok(f.depth>8);
   assert.ok(approachingDoor(f.at(.4,1.03),-f.az)?.name.includes(f.side));
   assert.equal(approachingDoor(f.at(0,f.depth),-f.az),undefined);
   for(const s of [-1,1])assert.ok(!canWalk(f.at(s*(f.width/2-.23),2.71)))
 }
 for(const f of [front,...arcades]){
   assert.ok(!canWalk(f.at(0,.25)));
   assert.ok(!canWalk(f.at(0,-1.18)));
   for(const u of f===front?[-2,-1,0,1,2]:[-1.42,0,1.42])
     for(const p of between(f,u,.76,f===front?19.5:f.depth+4)){
       assert.ok(canWalk(p)&&canWalk(p,true));
       near(groundLevel(p),0)
     }
 }
});
test('Cameras can retreat or face either way beneath each overhang',()=>{
 for(const f of [first,front,...arcades]){
   for(const u of [-1.5,0,1.5])for(const p of between(f,u,f===first?-2.85:.73,13.1)){
     for(const dir of [0,Math.PI]){
       const lens=followCamera(p,dir-f.az,-.06);
       assert.ok(canWalk(lens.pt,true));
       assert.ok(lens.y<=cameraCeiling(lens.pt)+.001)
     }
   }
 }
});
test('Walking, running, route replay and turn prompts agree on the outward and return journeys',()=>{
 const ids=['A58','A47','A54','A51','G00'];
 for(const a of ids)for(const b of ids)if(a!==b){
   const route=routeFrom(a,b);
   assert.equal(route.points[0],places[a].entry);
   assert.equal(route.points.at(-1),places[b].entry);
   for(let t=0;t<=route.length;t+=.179){
     const {p}=sampleRoute(route,t);
     assert.ok(canWalk(p)&&canWalk(p,true),a+' to '+b+' at '+t)
   }
   for(const speed of [walkingSpeed,runningSpeed]){
     let p=route.points[0];
     for(const s of route.segments){
       p=advance(p,s.yaw,1,0,d2(s.from,s.to)/speed,speed===runningSpeed);
       assert.ok(d2(p,s.to)<.01,a+' to '+b+' at '+s.to)
     }
   }
 }
 const instructions=(a,b)=>turns(routeFrom(a,b)).map(t=>t.text).join(' ');
 assert.match(instructions('A58','A47'),/沿主楼前.*向左前方.*弧形玻璃雨棚/);
 assert.match(instructions('A54','A47'),/右转.*向右前方.*二教正门/);
 assert.match(instructions('A47','A58'),/校友之家.*右转.*图书馆小广场/);
 assert.match(instructions('A47','A54'),/学术交流中心/);
 for(const id of ['A47','A54']){
   const strict=routeFrom(id,'A58',true);
   assert.equal(strict.altered,true);
   assert.ok(strict.segments.every(s=>!s.infer))
 }
});
test('Every public network segment in the surveyed area clears the new planting, kerbs and furniture',()=>{
 let tested=0;
 for(const [a,b] of edges){
   const [x,z]=axis.local(nodes[a]);
   if(x< -195||x>220||z>84||z< -84)continue;
   let h=groundLevel(nodes[a]);
   for(const q of path(nodes[a],nodes[b],.085)){
     const p=surface(q),y=groundLevel(p);
     assert.ok(canWalk(p),a+' to '+b+' at '+q);
     assert.ok(Math.abs(y-h)<.23);
     h=y
   }
   tested++
 }
 assert.ok(tested>60)
});
test('The main building has a continuous landing, front steps, side stairs and a ramp',()=>{
 for(const x of mainPosts)assert.ok(!canWalk(main(x,4.13)));
 for(const f of porchSides){
   assert.ok(canWalk(f.at(0,1.52)));
   assert.equal(approachingDoor(f.at(0,1.52),-f.az)?.id,'A51');
   assert.ok(!canWalk(f.at(2.73,3.23)))
 }
 for(const [a,b] of [[main(0,7.15),main(0,2.59)],[main(31.64,2.392),main(19.14,2.392)],[main(-22.16,2.51),main(-19.13,2.51)]]){
   let h=0;
   for(const p of path(a,b,.056)){
     assert.ok(canWalk(p));
     const y=groundLevel(p);
     assert.ok(y>=h-.001&&y-h<.031);
     h=y
   }
   near(h,.9)
 }
});
test('Pedestrian lanes remain open at the south gate while the two motor gates stay closed',()=>{
 const lanes=gateChecks.slice(1).map((x,i)=>(x+gateChecks[i])/2);
 for(const x of [-8.68,11.77]){
   assert.ok(canWalk(main(x,70.87))&&!canWalk(main(x,72.31)));
   assert.match(southNotice(main(x,70.87),Math.PI-angle).message,/常闭/);
   assert.equal(southNotice(main(x,70.87),-angle),undefined)
 }
 for(const x of lanes){
   for(const p of between(axis,x,66.81,79.78))assert.ok(canWalk(p)&&canWalk(p,true),String(axis.local(p)));
   assert.ok(southNotice(main(x,79.74),Math.PI-angle)?.message.includes('建设北路'));
   assert.equal(southNotice(main(x,79.74),-angle),undefined);
   assert.equal(southNotice(main(x,79.74),null),undefined);
   assert.ok(!canWalk(main(x,80.23))&&!canWalk(main(x,82)));
   const stop=advance(main(x,68),Math.PI-angle,1,0,4,true);
   assert.ok(axis.local(stop)[1]>79.67&&axis.local(stop)[1]<80)
 }
 for(const x of gateBallX)assert.ok(!canWalk(main(x,78.5)));
 for(const x of gateChecks)assert.ok(!canWalk(main(x,75.77)));
 for(const [a,b] of gateShutters)assert.ok(!canWalk(main((a+b)/2,72.31)));
 for(const p of [main(.94,71.48),main(-16,74.36),main(19.15,71.88)])assert.ok(!canWalk(p))
});
test('Only raised traffic posts obstruct pedestrians. Trees, racks and planting are solid',()=>{
 for(const {x,z,up} of studs)assert.equal(canWalk(main(x,z)),!up);
 for(const {x,z} of shrubRows)assert.ok(!canWalk(main(x,z)));
 for(const {p} of [...cycles,...mopeds])assert.ok(!canWalk(p));
 for(const f of [...poles,...bins,...wayfinders])assert.ok(!canWalk(f.center));
 for(const p of trees)assert.ok(!canWalk(p))
});
test('Road, turf and paving agree at the rounded junctions without overlapping finishes',()=>{
 const zone=p=>Object.entries(southSurfaces).filter(([,parts])=>parts.some(([r,...holes])=>
   contains(p,r)&&!holes.some(h=>contains(p,h)))).map(([id])=>id);
 for(const [x,z,id] of [[-131.28,24,'asphalt'],[131.32,24,'asphalt'],[95,24,'asphalt'],
   [146,10,'slabs'],[138,52,'slabs'],[44,13,'lawn'],[5,24,'plaza'],[-29,24,'plaza'],[29,24,'plaza'],[-33.1,24,'bands'],[33.1,24,'bands'],[137.7,5.6,'beds']])
   assert.deepEqual(zone(main(x,z)),[id]);
 const finishes=Object.values(southSurfaces);
 for(const [i,f] of finishes.entries())for(const g of finishes.slice(i+1)){
   const overlap=clip.intersection(f,g);
   for(const [ring] of overlap){
     const twiceArea=ring.slice(1).reduce((sum,[x,y],j)=>sum+x*ring[j][1]-y*ring[j][0],0);
     assert.ok(Math.abs(twiceArea)<.003,'overlapping material at '+ring[0])
   }
 }
});
test('Backdrop masses remain within existing off-campus footprints with unknown heights',()=>{
 for(const [id,x,z,w,d] of skyline){
   const [floors,[ring]]=data.context.blocks.find(r=>r[2]===id);
   assert.equal(floors,null);
   for(const a of [-1,1])for(const b of [-1,1])
     assert.ok(contains(main(x+a*w/2,z+b*d/2),ring))
 }
});
test('Occlusion planes are inside real walls, clear of the teaching passages and below their eaves',()=>{
 for(const [i,z,a,b,h] of southScreens){
   const walls=data.solid.filter(([idx,n])=>{
     const building=data.buildings[idx];
     return ['A47','A54','A62','A66','A51','A58'].includes(building.id)&&height(building,n)>h
   }).flatMap(([,levels,poly])=>poly);
   for(let k=a;k<=b;k+=.08){
     const p=i?main(k,z):main(z,k);
     assert.ok(walls.some(([outer,...holes])=>contains(p,outer)&&!holes.some(r=>contains(p,r))));
     for(const f of arcades){
       const [x,v]=f.local(p);
       assert.ok(Math.abs(x)>f.width/2||v<=0||v>=f.depth)
     }
   }
 }
});
test('The whole batch must be occluded. Partial views, roofs and the near side of a screen survive',()=>{
 const box=(a,b)=>new Box3(new Vector3(...a),new Vector3(...b));
 for(const s of [-1,1]){
   const behind=volume([1,0,-8,8,12],[0,s*12],2);
   assert.ok(behind(box([-10,-s*15,0],[10,-s*15,12])));
   assert.ok(!behind(box([-50,-s*15,0],[1,-s*15,12])));
   assert.ok(!behind(box([-2,-s*15,0],[1,-s*15,32])));
   assert.ok(!behind(box([-2,s*3,0],[1,s*3,5])));
   assert.ok(!behind(box([-2,-3,0],[1,3,5])))
 }
});

test('Both plaza joints are straight and the rendered triangles do not cover neighbouring paving',()=>{
 const area=r=>Math.abs(ShapeUtils.area(r));
 const vec=r=>r.map(([x,y])=>new Vector2(x,y));
 for(const [key,parts] of Object.entries(southSurfaces))for(const [outer,...holes] of parts){
   const a=vec(outer),h=holes.map(vec),p=[a,...h].flat();
   const expected=area(a)-h.reduce((sum,r)=>sum+area(r),0);
   const actual=ShapeUtils.triangulateShape(a,h).reduce((sum,ids)=>sum+area(ids.map(i=>p[i])),0);
   assert.ok(Math.abs(actual-expected)<.001,key+' triangulation '+actual+' vs '+expected)
 }
 const includes=(k,x,z)=>southSurfaces[k].some(([r,...holes])=>
    contains(main(x,z),r)&&!holes.some(h=>contains(main(x,z),h)));
 // No grass sliver between the four sidewalk ends and the stone border.
 for(const side of [-1,1])for(const z of [34.11,66.2]){
   for(let x=33.61;x<37;x+=.048)assert.ok(includes('slabs',side*x,z))
 }
 for(const sign of [-1,1])for(let z=19.37;z<28.64;z+=.076){
   for(const [x,k] of [[27.78,'plaza'],[29,'plaza'],[32.73,'plaza'],[32.75,'bands'],[33.59,'bands'],[33.61,'asphalt']])
     assert.ok(includes(k,x*sign,z),k+' '+x+' at '+z)
 }
});
test('The fenced South Gate 2 and closed motor lanes stop runners, routes and the camera',()=>{
 for(const [l,r,z] of [[secondGate.l,secondGate.r,secondGate.z],...gateShutters.map(([l,r])=>[l,r,72.31])]){
    for(let x=l+.22;x<r;x+=.26){
      assert.ok(!canWalk(main(x,z))&&!canWalk(main(x,z),true));
      const p=main(x,z-5);
      if(canWalk(p))assert.ok(axis.local(advance(p,Math.PI-angle,1,0,2,true))[1]<z-.3)
    }
 }
 assert.ok(canWalk(nodes[anchors.A63]));
 for(const gate of ['G01','G00'])for(const mapped of [false,true]){
   const route=routeFrom('A47',gate,mapped);
   assert.ok(route&&canWalk(route.points.at(-1)));
   for(let t=0;t<route.length;t+=.14)assert.ok(canWalk(sampleRoute(route,t).p))
 }
 assert.match(southNotice(places.G01.entry,Math.PI-angle).message,/封闭/);
 assert.equal(southNotice(places.G01.entry,-angle),undefined)
});
test('The remaining campus railings are solid from post to post and clear all existing routes',()=>{
 assert.ok(campusRails.length>60);
 for(const {a,b,f} of campusRails){
   for(const p of path(a,b,.193))assert.ok(campusRailBlocked(p,.16));
   assert.ok(campusNotice(f.at(0,1.6),-f.az))
 }
 for(const [i,j] of edges)for(const p of path(nodes[i],nodes[j],.11))
    assert.ok(!campusRailBlocked(p,.337),i+' to '+j+' at '+p)
});
