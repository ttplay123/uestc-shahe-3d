import test from 'node:test';
import assert from 'node:assert/strict';
import clip from 'polygon-clipping';
import {Sphere,ShapeUtils,Vector2,Vector3} from 'three';
import {westScreens} from '../src/west-sight.js';
import {data,d2,places,match,lerpXY,basis} from '../src/places.js';
import {standing} from '../src/entrances.js';
import {canWalk,routeFrom,sampleRoute,turns,contains} from '../src/routes.js';
import {advance,groundLevel,followCamera,cameraCeiling,runningSpeed,walkingSpeed} from '../src/walking.js';
import {surface,deck,bridge,flights,xinApron,apronStrips} from '../src/crossings.js';
import {tunnelWorld} from '../src/passage.js';
import {west,sideGate,gymFace,westNotice,nameWall,gateTrees,gatePlan,works,footpath,hoarding,workFence,lampSites,
  bollards,speedGates,streetLine,blockedWest} from '../src/west-layout.js';
import {westSurfaces} from '../src/west-surface-plan.js';
import {xinSurfaces} from '../src/xin-surface-plan.js';

const {at}=west;
test('The gatehouse and the separate path beside the name wall are both usable in each direction',()=>{
 assert.equal(match('西门')[0].id,'G03');
 assert.equal(match('西门侧门')[0].id,'G05');
 assert.equal(match('校名墙左侧')[0].id,'G05');
 assert.equal(places.G05.entry,data.network.nodes[348]);
 assert.ok(d2(places.G03.entry,places.G05.entry)>30);
 for(const id of ['G03','G05','T02'])assert.ok(canWalk(standing[id].pos));
 assert.equal(groundLevel(standing.T02.pos),bridge.rise);
 for(const [from,to] of [['G05','G03'],['G03','G05'],['G05','A38'],['A38','G05'],
   ['G04','G05'],['G05','G04'],['L11','G05'],['G05','L11']]){
   const route=routeFrom(from,to);
   assert.ok(route.length>0);
   if(from!=='A38'&&to!=='A38'){
     assert.ok(route.segments.some(s=>s.kind==='westWalk'&&s.infer));
     assert.ok(turns(route).some(t=>t.text.includes('侧门')));
     assert.ok(!routeFrom(from,to,true).segments.some(s=>s.infer))
   }
   for(let t=0;t<=route.length;t+=.119){
     const {p}=sampleRoute(route,t);
     assert.ok(canWalk(p)&&canWalk(p,true),from+' to '+to+' at '+t)
   }
   for(const speed of [walkingSpeed,runningSpeed]){
     let p=places[from].entry;
     for(const s of route.segments){
       p=advance(p,s.yaw,1,0,d2(s.from,s.to)/speed,speed===runningSpeed);
       assert.ok(d2(p,s.to)<.01,from+' to '+to+' at '+s.to)
     }
   }
 }
});
test('Small stick errors and off-centre starts can clear the readers without passing through metal',()=>{
 for(const sign of [-1,1])for(const angle of [-.115,0,.115]){
   for(let i=-20;i<=6;i++){
     const start=at(i/10,sign>0?2.08:-6.67);
     assert.ok(canWalk(start));
     const end=advance(start,-west.az+(sign<0?Math.PI:0)+angle,1,0,13/runningSpeed,true);
     assert.ok(sign*(west.local(end)[1]+2.22)<-3.7);
     assert.ok(canWalk(end))
   }
 }
 for(const f of [west,sideGate])for(const d of [-1,1]){
   const lanes=f===west?[-.217,0,.217]:[-.127,0,.127,1.207,1.36,1.512];
   for(const x of lanes)for(let z=-7;z<=4;z+=.22){
     const p=f.at(x,z);
     assert.ok(canWalk(p));
     const lens=followCamera(p,-f.az+(d>0?0:Math.PI),-.06);
     assert.ok(canWalk(lens.pt,true));
     assert.ok(lens.y<=cameraCeiling(lens.pt)+.001)
   }
 }
});
test('Only the pedestrian bays open. Construction fence, folded gates, turnstiles and planting stay solid',()=>{
 for(const p of [...bollards.map(v=>at(...v)),...gatePlan.map(r=>lerpXY(r[0],r[2],.5)),
  ...speedGates.map(x=>at(x,-2.22)),nameWall.at(-5,1.25),nameWall.at(7,0),...gateTrees,
  at(5.52,-.858),at(10.8,-1.84),at(15.6,0),at(22,-12),at(42,-18)]){
   assert.ok(!canWalk(p)&&!canWalk(p,true),'barrier '+p)
 }
 const ring=data.edits.construction.ring;
 assert.ok(d2(at(...hoarding.at(-1)),ring[0])<.0001);
 assert.ok(d2(at(...workFence.at(-1)),ring.at(-2))<.0001);
 for(const edge of [hoarding,workFence])for(const [i,v] of edge.entries())if(i){
   for(let t=0;t<=1;t+=.015){
     const p=at(...lerpXY(edge[i-1],v,t));
     assert.ok(!canWalk(p)&&!canWalk(p,true))
   }
 }
 for(const [x,label] of [[5.12,'车辆通道'],[10.9,'施工专用通道'],[15.08,'施工专用通道']]){
   const p=at(x,4.19);
   assert.ok(canWalk(p));
   const stop=advance(p,-west.az,1,0,1.25,true);
   assert.ok(west.local(stop)[1]>0&&canWalk(stop));
   assert.equal(westNotice(stop,-west.az).name,label);
   assert.ok(!westNotice(stop,Math.PI-west.az)&&!westNotice(stop,null))
 }
 assert.match(westNotice(at(0,3),-west.az).message,/双向/);
 const fromCampus=at(5.36,-3.66);
 assert.ok(canWalk(fromCampus));
 const stop=advance(fromCampus,Math.PI-west.az,1,0,1,true);
 assert.ok(west.local(stop)[1]<-1);
 assert.match(westNotice(stop,Math.PI-west.az).message,/右侧/);
 assert.equal(westNotice(at(1,streetLine(1)-.81),Math.PI-west.az).name,'一环路');
 for(const i of [1,5,9])assert.ok(!canWalk(footpath(works)[i]));
});
test('Lateral sweeps below the new median never hit a surface lamp or the stair above',()=>{
 const lamp=at(...lampSites[3]);
 assert.ok(blockedWest(lamp,.16));
 for(const offset of [-1.65,-1.4,-.78,0,.72,1.46,1.65]){
   for(let t=37;t<103;t+=.083){
     const p=tunnelWorld(t,offset);
     assert.ok(canWalk(p)&&canWalk(p,true)&&groundLevel(p)<-3.7);
     assert.ok(groundLevel(surface(p))>=0||!surface(p)[2])
   }
 }
 for(const leg of [deck,...flights]){
   for(const v of [-1.18,0,1.18])for(let u=0;u<leg.len;u+=.165)
     assert.ok(canWalk(surface(leg.at(u,v))),leg.b+' at '+u+' '+v)
 }
});
test('West visibility screens only hide objects fully behind masonry and leave both routes open',()=>{
 const eyeAt=(f,x,z,h=1.63)=>{
   const [u,v]=f.at(x,z);
   return new Vector3(u,h,-v)
 };
 const eye=eyeAt(gymFace,0,24),tests=westScreens(eye);
 const hidden=(pos,r=.5)=>tests.some(test=>test(new Sphere(pos,r)));
 assert.ok(hidden(eyeAt(gymFace,0,-60,8)));
 assert.ok(!hidden(eyeAt(gymFace,0,-60,69)));
 assert.ok(!hidden(eyeAt(gymFace,0,-60,8),43));
 assert.ok(!hidden(eyeAt(gymFace,0,.7,5)));
 assert.ok(!westScreens(eyeAt(gymFace,0,24,54)));
 for(const f of [west,sideGate]){
   const visible=westScreens(eyeAt(f,0,4));
   for(let z=-12;z<4;z+=.73)
     assert.ok(!visible.some(test=>test(new Sphere(eyeAt(f,0,z),.2))))
 }
});
const insideSurface=(p,parts)=>parts.some(([ring,...holes])=>contains(p,ring)&&holes.every(h=>!contains(p,h)));
test('The Xinyuan landing covers the tunnel roof without pouring pavement into the boulevard',()=>{
 const draw=basis(xinApron.origin,xinApron.az);
 const areas=[...Object.values(westSurfaces),...Object.values(xinSurfaces)];
 for(const [a,b,c,d] of apronStrips)for(let x=a+.02;x<b;x+=.143)for(let z=c+.05;z<d;z+=.114){
   const p=surface(draw(x,z));
   if(!canWalk(p))continue;
   assert.equal(areas.filter(parts=>insideSurface(p,parts)).length,1,'uncovered or duplicate surface at '+p);
   assert.ok(!insideSurface(p,westSurfaces.asphalt));
   assert.equal(groundLevel(p),0)
 }
 for(const [loop] of xinSurfaces.plaza)for(const p of loop){
   const [x,z]=west.local(p);
   if(x>0&&x<99)assert.ok(z>=streetLine(x,3)-.00004)
 }
 for(const p of gateTrees)assert.ok(insideSurface(p,westSurfaces.beds))
});
test('Clipped west paving still triangulates at GPU vertex precision',()=>{
 const loop=ring=>ring.map(([x,y])=>new Vector2(Math.fround(x),Math.fround(y)));
 for(const [kind,parts] of Object.entries(westSurfaces))for(const [outer,...holes] of parts){
   const border=loop(outer),holes2=holes.map(loop),points=[border,...holes2].flat();
   let area=0;
   for(const face of ShapeUtils.triangulateShape(border,holes2)){
     const size=ShapeUtils.area(face.map(i=>points[i]));
     assert.ok(size>0,kind+' has a degenerate triangle');
     area+=size
   }
   const expected=Math.abs(ShapeUtils.area(border))-holes2.reduce((s,h)=>s+Math.abs(ShapeUtils.area(h)),0);
   assert.ok(Math.abs(area-expected)<1e-7,kind+' has a folded edge or a gap')
 }
});
test('Paving, roadway, apron, beds and construction surface meet without overlapping',()=>{
 const parts=Object.entries(westSurfaces);
 for(const [i,[type,area]] of parts.entries()){
   assert.ok(area.length);
   for(const [other,second] of parts.slice(i+1)){
     const common=clip.intersection(area,second);
     let n=0;
     for(const [r] of common)for(let j=1;j<r.length-1;j++)
       n+=Math.abs((r[j][0]-r[0][0])*(r[j+1][1]-r[0][1])-(r[j][1]-r[0][1])*(r[j+1][0]-r[0][0]))*.5;
     assert.ok(n<.0003,type+' overlaps '+other+' by '+n)
   }
 }
});
