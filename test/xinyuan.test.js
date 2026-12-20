import {body} from '../src/posture.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {xin,places,data,d2,basis,lerpXY,match} from '../src/places.js';
import {xinDoors,stoops,lookout,lookoutRoads,terrace,inXinRoad,lockers,brickLanes,roadLines} from '../src/xin-layout.js';
import {standing} from '../src/entrances.js';
import {canWalk,routeFrom,turns,contains} from '../src/routes.js';
import {surface} from '../src/crossings.js';
import {advance,groundLevel,footLevel,followCamera,runningSpeed,walkingSpeed,cameraCeiling} from '../src/walking.js';
import {closedDoors,approachingDoor} from '../src/closed-doors.js';
import {tunnel,tunnelFlights,tunnelWorld,portal,levelAt} from '../src/passage.js';
import {trees} from '../src/trees.js';

const {nodes}=data.network;
const {home,yard,court,six,platform,college,gate,store,parcel}=xin;
const towards=(a,b)=>Math.atan2(b[0]-a[0],b[1]-a[1]);
function follow(points,running=false){
 let p=surface(points[0]);
 for(const b of points.slice(1)){
   const angle=towards(p,b),length=d2(p,b);
   p=advance(p,angle,1,0,length/(running?runningSpeed:walkingSpeed),running);
   assert.ok(d2(p,b)<.012,'stuck at '+p+' on the way to '+b)
 }
 return p
}

test('Xinyuan doors follow the confirmed approach. The platform and fixed panes do not trigger notices',()=>{
 assert.equal(match('教改楼')[0].id,'B12');
 assert.equal(match('继续教育学院')[0].id,'B13');
 assert.notDeepEqual(places.B13.b.rings,places.B12.b.rings);
 assert.equal(closedDoors.filter(d=>d.id==='B05').length,3);
 assert.equal(closedDoors.filter(d=>d.id==='B18').length,1);
 for(const {face,id} of xinDoors){
   const actual=closedDoors.find(d=>d2(d.pt,face.at(0,.42))<.001);
   if(id==='B06'){
     assert.equal(actual,undefined);
     assert.ok(canWalk(face.at(0,.34))&&canWalk(face.at(0,-.84)));
     continue
   }
   assert.equal(actual?.id,id);
   assert.ok(!canWalk(face.at(0,.34)));
   const pt=advance(face.at(0,3.89),-face.az,1,0,1,true);
   assert.ok(approachingDoor(pt,-face.az,groundLevel(pt))===actual);
   assert.ok(!approachingDoor(pt,Math.PI-face.az,groundLevel(pt)))
 }
 for(const [f,u] of [[platform,0],[college,-10],[xin.tea,0],[xin.screen,0]]){
   assert.ok(!approachingDoor(f.at(u,1.31),-f.az));
   assert.ok(!canWalk(f.at(u,.14)))
 }
 for(const f of court){
   const [u,v]=f.local(yard.at(0,10.2));
   assert.ok(v>8&&Math.abs(u)<2.42)
 }
 assert.ok(contains(places.L02.xy,places.B05.b.rings[0][0]));
 assert.ok(!contains(store.at(0,1.14),places.B05.b.rings[0][0]));
 assert.ok(xin.sign.local(nodes[83])[1]>28);
 assert.ok(six.local(places.L06.xy)[1]>six.local(places.B18.entry)[1])
});

test('Both walking speeds follow the photos and all three access options in both directions',()=>{
 const pairs=[['B06','T01'],['B06','L02'],['T01','B05'],['B13','B12'],['B05','G04'],['G04','L06'],['B09','B06']];
 for(const [a,b] of pairs)for(const run of [true,false]){
   const r=routeFrom(a,b);
   follow(r.points,run);follow(routeFrom(b,a).points,run)
 }
 const back=routeFrom('T01','B06');
 assert.deepEqual(back.points.filter(p=>[xin.bend,82,83,89,78,90,132].some(i=>nodes[i]===p)),[xin.bend,82,83,89,78,90,132].map(i=>nodes[i]));
 assert.ok(turns(back).some(t=>t.text.includes('右转，左侧是继续教育学院')));
 assert.ok(turns(routeFrom('B06','T01')).some(t=>t.text.includes('平台前左转')));
 assert.ok(turns(routeFrom('G04','L06')).some(t=>t.text.includes('左手边，靠围墙')));
 assert.ok(turns(back).some(t=>t.text.includes('左转进红砖院道')));
 for(const [via,k] of [['gate','gateIn'],['gui','guiHall'],['tunnel','tunnel']]){
   const r=routeFrom('A58','B06',false,via);
   assert.ok(r.segments.some(s=>s.kind===k));
   for(const other of ['gateIn','guiHall','tunnel'].filter(t=>t!==k))assert.ok(!r.segments.some(s=>s.kind===other))
 }
});

test('G04 uses the left shelter to enter and right to exit, with no pedestrian shortcut across vehicle barriers',()=>{
 for(const strict of [false,true]){
   for(const [start,end,sign] of [['G03','G04',-1],['G04','G03',1]]){
     const r=routeFrom(start,end,strict),lanes=r.segments.filter(s=>s.kind.startsWith('gate'));
     assert.equal(lanes.length,3);
     assert.ok(lanes.every(s=>s.kind===(sign===-1?'gateIn':'gateOut')));
     for(const p of [lanes[1].from,lanes[1].to])assert.ok(Math.abs(gate.local(p)[0]-sign*4.34)<.01);
     assert.ok(turns(r).some(t=>t.text.includes('蓝棚')))
   }
 }
 for(const s of [-1,1]){
   const out=gate.at(s*4.34,-5.96);
   follow([gate.at(s*4.34,4.54),out,gate.at(5.43,-7.05),gate.at(32.81,-7.05)],true);
   for(const u of [0,.5,1,1.5,2,2.5]){
     assert.ok(!canWalk(gate.at(s*u,0)));
     assert.ok(!canWalk(gate.at(s*u,0),true))
   }
 }
 for(const [f] of lockers)assert.ok(!canWalk(f.center));
 assert.ok(gate.local(places.L06.xy)[0]>gate.local(places.B18.xy)[0]);
 const last=nodes[300],a=nodes[432],b=parcel.center;
 assert.ok((last[0]-a[0])*(b[1]-a[1])-(last[1]-a[1])*(b[0]-a[0])>0)
});

test('Road centres stay clear including the turn beyond SF. The lookout ends at a rail',()=>{
 const path=[75,76,77,432,data.network.anchors.B18,data.network.anchors.L06,300,410,163];
 for(let i=1;i<path.length;i++){
   const a=nodes[path[i-1]],b=nodes[path[i]],frame=basis(a,Math.atan2(b[1]-a[1],b[0]-a[0]));
   for(let j=0;j<d2(a,b);j+=1.5){
     const p=frame(j,0);
     assert.ok(inXinRoad(p,.1));
     assert.ok(!trees.some(t=>d2(p,t)<2.28))
   }
 }
 follow([nodes[132],nodes[287],nodes[286]],true);
 for(const run of [true,false]){
   const stop=advance(lookout.center,-lookout.az,1,0,26/(run?runningSpeed:walkingSpeed),run);
   const [u,v]=lookout.local(stop);
   assert.ok(v<terrace.edge+.73&&v>terrace.edge+body.street&&Math.abs(u)<.01);
   assert.equal(groundLevel(stop),terrace.h);
   assert.ok(canWalk(lookout.at(0,-1.85)));
   assert.ok(!canWalk(lookout.at(0,terrace.edge)));
   assert.ok(!canWalk(lookout.at(terrace.right,-10)));
   follow([stop,lookout.at(4,-12),lookout.at(-5,-12),lookout.at(0,-6),nodes[286],nodes[287]],run)
 }
 assert.ok(!canWalk(home.at(3.81,1.11))&&!canWalk(home.at(-7.22,1.68)))
});

test('The lookout route reaches a clear view of both carriageways and returns to the dorm',()=>{
 assert.ok(canWalk(standing.B04.pos)&&groundLevel(standing.B04.pos)===terrace.h);
 assert.ok(lookout.local(places.B04.entry)[1]<-10);
 for(const run of [true,false]){
   follow(routeFrom('B06','B04').points,run);
   follow(routeFrom('B04','B06').points,run)
 }
 assert.ok(turns(routeFrom('B06','B04')).some(s=>s.text.includes('临街护栏')));
 assert.ok(lookoutRoads.length>=4);
 for(const {face,from,to,radius} of lookoutRoads){
   assert.ok(inXinRoad(face.at((from+to)/2,0),.1));
   for(const tree of trees){
     const [u,v]=face.local(tree);
     assert.ok(u<from||u>to||Math.abs(v)>radius+.25)
   }
 }
});

test('Xinyuan service lanes meet at junctions, with red pavers on both dorm paths',()=>{
 const paved=new Set(roadLines.flatMap(([ids])=>ids.slice(1).map((b,i)=>[ids[i],b].sort().join('-'))));
 for(const [i,j,k] of data.network.edges){
   if(k!=='service'||nodes[i][0]>-280||nodes[j][0]>-280||[i,j].includes(91))continue;
   if(paved.has([i,j].sort().join('-')))continue;
   for(let a=1;a<10;a++){
     const [u,v]=home.local(lerpXY(nodes[i],nodes[j],a/10));
     assert.ok(brickLanes.some(([x,z,X,Z])=>u>=x&&u<=X&&v>=z&&v<=Z),i+' to '+j)
   }
 }
 for(const ids of [[90,405,134],[132,404,133],[78,407,79,417,163],[132,287,403,280]]){
   follow(ids.map(i=>nodes[i]),true);
   follow(ids.reverse().map(i=>nodes[i]))
 }
});

test('Every stair has a continuous walking height and a solid upper landing',()=>{
 for(const {face,h,foot,n} of stoops){
   const top=face.at(0,1.18),bottom=face.at(0,foot+.59);
   for(const run of [true,false])follow([bottom,top,bottom],run);
   assert.ok(Math.abs(groundLevel(top)-h)<.001);
   for(let i=0;i<=120;i++){
     const p=lerpXY(bottom,top,i/120);
     const z=groundLevel(p);
     assert.ok(footLevel(p)>=z-.001&&footLevel(p)<=z+h/n+.001);
     const view=followCamera(p,-face.az,0);
     assert.ok(view.y<=cameraCeiling(view.pt)+.001&&canWalk(view.pt,true))
   }
 }
});

test('Xinyuan underpass has two flights. A following camera stays below the stepped ceiling in both directions',()=>{
 const {run,gap,count}=tunnelFlights[1];
 assert.equal(count,2);
 const mid=tunnel.len-portal.setback-run-gap/2;
 for(const u of [mid-.88,mid,mid+.88])assert.ok(Math.abs(levelAt(u)+tunnel.height/2)<.001);
 for(let d=-.5;d<tunnel.right+6;d+=.23)for(const s of [-1,1]){
   const p=tunnelWorld(tunnel.len-d),angle=Math.PI/2-tunnel.az+(s<0?Math.PI:0);
   assert.ok(canWalk(p));
   const cam=followCamera(p,angle,-.21);
   assert.ok(cam.y>groundLevel(p)+.42);
   assert.ok(cam.y<=cameraCeiling(cam.pt)+.015&&canWalk(cam.pt,true))
 }
});
