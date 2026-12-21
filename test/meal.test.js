import test from 'node:test';
import assert from 'node:assert/strict';
import {places,match,data,d2,lerpXY,basis} from '../src/places.js';
import {canWalk,mealLoop,routeFrom,sampleRoute,turns} from '../src/routes.js';
import {advance,walkingSpeed,runningSpeed,followCamera,footLevel} from '../src/walking.js';
import {stair,frontPoint,localStair,dining,wanPoint,wanyou,walkHeight,glassSlide} from '../src/activity.js';
import {along,hallZone,atRear,hallLocal,counters,pillars,tables,screens,dividers} from '../src/hall.js';
import {at as street,rails,cycles,garageAt,hoops,mirrors,bins,bus,boards,shops,lamps} from '../src/loop-layout.js';

test('The meal walk crosses the square, connects both dining rooms and returns along Fourth Teaching Building',()=>{
 const loop=mealLoop(),directions=turns(loop),{anchors,nodes}=data.network;
 assert.deepEqual(routeFrom('A58','A58',false,'meal').points,loop.points);
 assert.equal(routeFrom('A58','A58'),null);
 assert.ok(loop.length>1000&&loop.length<1200);
 assert.equal(loop.points[0],loop.points.at(-1));
 assert.equal(loop.points[0],nodes[anchors.A58]);
 assert.equal(directions.length,18);
 const hall=data.edits.hall;
 assert.deepEqual(loop.points.slice(loop.points.indexOf(nodes[hall.front]),loop.points.indexOf(nodes[hall.rear])+1),
   [hall.front,hall.frontCross,hall.turnA,hall.turnB,hall.rear].map(id=>nodes[id]));
 assert.ok(Math.abs(directions.reduce((s,d)=>s+d.len,0)-loop.length)<.001);
 assert.ok(loop.segments.every(s=>s.hint&&s.len>0));
 const turn=i=>{const a=loop.segments[i].yaw-loop.segments[i-1].yaw;return Math.atan2(Math.sin(a),Math.cos(a))};
 for(const {idx,text} of directions){
   if(text.startsWith('左转'))assert.ok(turn(idx)<-1,text);
   if(text.startsWith('右转'))assert.ok(turn(idx)>1,text)
 }
 const i=loop.points.indexOf(nodes[anchors.L08]),j=loop.points.indexOf(nodes[anchors.A15]);
 assert.ok(i>j&&j>0);
 const row=[anchors.L07,anchors.L15,anchors.L16,hall.shopCorner,anchors.L17,anchors.L18,anchors.L19,anchors.L04,hall.frontCorner];
 assert.deepEqual(loop.points.slice(i+1,i+1+row.length),row.map(j=>nodes[j]));
 assert.ok(Math.abs(hallLocal(loop.points[i+1])[1]-3.6)<.03);
 assert.ok(directions.some(d=>d.text.includes('第四教学楼')&&d.at>loop.length*.6));
 const rooms=new Set();
 for(let d=0;d<loop.length;d+=.48){
   const {p}=sampleRoute(loop,d),label=hallZone(p);
   if(label)rooms.add(label)
 }
 assert.deepEqual([...rooms],['阳光餐厅 · 前厅','美食休闲广场','阳光餐厅 · 后厅','阳光餐厅 · 后门通道'])
});

test('The recorded walk is continuous at foot and running speed, including camera clearance around corners',()=>{
 const loop=mealLoop();
 for(const fast of [false,true]){
   let p=loop.points[0];
   for(const s of loop.segments){
     p=advance(p,s.yaw,1,0,s.len/(fast?runningSpeed:walkingSpeed),fast);
     assert.ok(d2(p,s.to)<.003,s.hint+' '+s.start)
   }
 }
 for(const s of loop.segments){
   for(const meters of [0,.7,Math.min(2.3,s.len),s.len*.5]){
     const p=lerpXY(s.from,s.to,meters/s.len);
     for(const angle of [s.yaw,s.yaw+Math.PI*.42,s.yaw-Math.PI*.42]){
       const c=followCamera(p,angle,-.08);
       assert.ok(canWalk(c.pt,true)&&Number.isFinite(c.y)&&c.y>1,s.hint)
     }
   }
 }
});

test('Furniture, columns, divider walls and glass panes leave only the actual openings clear',()=>{
 assert.ok(tables.length>40&&counters.length>=8&&pillars.length>14);
 for(const [x,v] of [...tables,...pillars])assert.ok(!canWalk(atRear(x,v)));
 for(const {x,t} of [...counters,...dividers])assert.ok(!canWalk(atRear(x,-t)));
 for(const [x,t] of screens)assert.ok(!canWalk(atRear(x,-t)));
 for(const x of [-4.25,4.25])assert.ok(!canWalk(frontPoint(x,2.41)));
 for(const t of [0,5.44,32.3,36.5,40.7,63])assert.ok(canWalk(along(t)));
 assert.ok(!canWalk(atRear(3,-36.5))&&!canWalk(atRear(3,-2)))
});

test('Activity Centre glass aligns with Luckin, with a level threshold before the enclosed stairs',()=>{
 const {u,glass,foot,inset,az}=stair,coffee=data.edits.shops.find(s=>s.id==='L03');
 const door=basis(coffee.center,coffee.az)(-coffee.width/2+1.289,coffee.glass);
 const at=(x,v)=>dining(u+x,v);
 assert.ok(Math.abs(localStair(door)[1]-glass)<1e-6);
 assert.ok(d2(places.L05.xy,at(0,glass))<.001);
 assert.ok(foot<inset&&inset<glass&&glass-foot>1);
 for(let v=glass+4;v>=foot;v-=.08){
   assert.ok(canWalk(at(0,v)));
   assert.equal(walkHeight(at(0,v)),0)
 }
 for(const sign of [-1,1]){
   assert.ok(!canWalk(at(sign*1.2,glass)));
   assert.equal(glassSlide(at(sign*2.5,glass)),0)
 }
 assert.equal(glassSlide(at(0,glass+3.8)),0);
 assert.equal(glassSlide(at(0,glass)),1);
 assert.equal(glassSlide(at(0,foot)),0);
 for(const fast of [false,true]){
   const speed=fast?runningSpeed:walkingSpeed;
   const p=advance(at(0,glass+4),-az,1,0,(glass+5-foot)/speed,fast);
   assert.ok(d2(p,at(0,foot-1))<.002&&footLevel(p)>0);
   assert.ok(d2(advance(p,-az,-1,0,(glass+5-foot)/speed,fast),at(0,glass+4))<.002)
 }
});

test('Indoor activity stairs and the outside Wanyou stairs are separate, with closed upper doors',()=>{
 assert.equal(match('万友')[0].id,'L13');
 assert.equal(match('好邻居')[0].id,'L04');
 assert.match(places.L05.detail,/粉色墙面/);
 assert.ok(stair.foot<stair.inset&&stair.glass>stair.inset);
 assert.ok(Math.abs(localStair(frontPoint(stair.u,0))[1]-stair.inset)<.001);
 for(const [from,to,kind,st,pt] of [['A15','L05','activitySteps',stair,(x,v)=>dining(stair.u+x,v)],['A12','L13','wanyouSteps',wanyou,wanPoint]]){
   const way=routeFrom(from,to),step=way.segments.find(s=>s.kind===kind);
   assert.ok(step);
   assert.ok(Math.abs(walkHeight(way.points.at(-1))-st.rise)<1e-6);
   assert.ok(d2(step.to,way.points.at(-1))<.3);
   assert.equal(step.ascending,true);
   assert.equal(routeFrom(to,from).segments.find(s=>s.kind===kind).ascending,false);
   assert.ok(way.segments.every(s=>s.kind==='plaza'||s.kind===kind));
   const end=advance(step.from,step.yaw,1,0,(st.foot-st.top)/runningSpeed,true);
   assert.ok(d2(end,step.to)<.002&&Math.abs(walkHeight(end)-st.rise)<.002);
   assert.ok(!canWalk(pt(0,.02))&&!canWalk(pt(st.width/2,st.foot/2)));
   for(let v=st.top;v<st.foot;v+=.13){
     const p=pt(0,v);
     assert.ok(canWalk(p)&&Math.abs(footLevel(p)-walkHeight(p))<.18);
     assert.ok(canWalk(followCamera(p,step.yaw,-.1).pt,true))
   }
 }
});

test('Court rails, garage, bus, bikes, street fixtures and stalls have solid footprints',()=>{
 const objects=[...rails,...cycles,...bins,...boards,...shops,...lamps].map(o=>o.p||o.center);
 for(const p of [...objects,...mirrors,...hoops,garageAt(0,-2),street(...bus)]){
   assert.equal(canWalk(p),false,JSON.stringify(hallLocal(p)))
 }
 // The old shortcuts through the southern and eastern court rails are fenced.
 for(const x of [78,79.5])assert.ok(!canWalk(street(x,-136.23)));
 assert.ok(!canWalk(street(38.85,-104.6)));
 assert.ok(!canWalk(street(38.85,-108)))
});
