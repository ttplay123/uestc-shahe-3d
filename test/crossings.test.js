import test from 'node:test';
import assert from 'node:assert/strict';
import {places,data,d2,match,basis} from '../src/places.js';
import {standing,scenicTree} from '../src/entrances.js';
import {canWalk,routeFrom,sampleRoute,turns,contains} from '../src/routes.js';
import {deck,bridge,flights,bridgeAt,surface,local,gates,boothU,leaving,nearExit,planters} from '../src/crossings.js';
import {walkingSpeed,runningSpeed,advance,footLevel,groundLevel,followCamera} from '../src/walking.js';
import {tunnel,tunnelWorld,tunnelLocal} from '../src/passage.js';
import grove from '../src/grove.json' with {type:'json'};

test('Dining branches, print services and gates have independent and searchable entries',()=>{
 const keys={A14:['新疆菜','烧烤架','风华小餐厅'],L09:['西北美食屋','西北美食坊','西北菜'],L10:['文印中心','补办学生卡','打印'],
    G02:['东门','保安亭'],G03:['西门','西校门'],G04:['欣苑大门','欣苑公寓入口'],L11:['桂苑门','桂苑临街门'],T02:['天桥','过街天桥','欣苑天桥']};
 const ids=Object.keys(keys);
 for(const id of ids){
   for(const name of keys[id])assert.equal(match(name)[0]?.id,id,name);
   assert.ok(canWalk(standing[id].pos)&&canWalk(places[id].entry),id);
   assert.deepEqual(routeFrom('G00',id).points.at(-1),places[id].entry)
 }
 assert.equal(new Set(ids.map(id=>data.network.anchors[id])).size,ids.length);
 assert.equal(places.G04.zone,'欣苑片区');
 const [xin,nw,print]=data.edits.services;
 assert.equal(xin.parent,'A12');assert.equal(nw.parent,'A15');
 assert.ok(contains(nw.osmPoint,places.A15.b.rings[0][0]));
 assert.ok(print.ring.every(p=>contains(p,data.campus[0][0])&&!contains(p,places.A12.b.rings[0][0])));
 for(const obj of [...data.edits.services,data.edits.grill]){
   if(obj===nw){
     const at=basis(nw.center,nw.az);
     assert.ok(canWalk(obj.center)&&canWalk(obj.center,true));
     for(const x of [-6,-3,1.7,4,6])assert.ok(!canWalk(at(x,0))&&!canWalk(at(x,0),true))
   }else assert.ok(!canWalk(obj.center)&&!canWalk(obj.center,true));
   assert.ok(!grove.filter(scenicTree).some(p=>contains(p,obj.ring)))
 }
 for(const {u,v} of planters)assert.ok(!canWalk(basis(print.center,print.az)(u,v)));
 const grill=data.edits.grill;
 const start=basis(grill.center,grill.az)(0,1.2);
 assert.ok(canWalk(start));
 const hit=advance(start,-grill.az,1,0,1,true);
 assert.ok(d2(hit,grill.center)>.8&&d2(hit,grill.center)<1.01)
});

test('The tracked gate-to-gate trip can be walked or run without crossing rails or falling into the tunnel',()=>{
 for(const [a,b] of [['G03','G04'],['G04','G03'],['A38','B09'],['B09','A38']]){
   const r=routeFrom(a,b,true);
   assert.equal(r.gap,0);
   assert.equal(r.segments.filter(s=>s.kind==='bridgeSteps').length,2);
   assert.ok(!r.segments.some(s=>s.tunnel));
   assert.deepEqual(turns(r).filter(t=>t.text.includes('天桥')).map(t=>t.text),['沿台阶走上天桥','沿天桥横过一环路','沿台阶走下天桥']);
   for(const speed of [walkingSpeed,runningSpeed]){
     let p=places[a].entry,z=groundLevel(p);
     for(const s of r.segments){
       const length=d2(s.from,s.to),n=Math.ceil(length/.16);
       for(let j=1;j<=n;j++){
         p=advance(p,s.yaw,1,0,length/n/speed,speed===runningSpeed);
         const planned=sampleRoute(r,s.start+s.len*j/n).p;
         assert.ok(canWalk(p)&&canWalk(planned));
         assert.ok(d2(p,planned)<.01);
         const h=groundLevel(p);
         assert.ok(Math.abs(h-z)<.23&&h>=0);
         assert.equal(h.toFixed(4),groundLevel(planned).toFixed(4));z=h
       }
     }
     assert.ok(d2(p,places[b].entry)<.01)
   }
 }
 assert.ok(routeFrom('G03','G04').length>127&&routeFrom('G03','G04').length<130);
 assert.ok(routeFrom('G00','B10').segments.some(s=>s.tunnel))
});

test('All four stairways have landings, solid sides and level third-person views',()=>{
 assert.equal(flights.length,4);assert.ok(Math.abs(deck.len-33.23)<.1);
 for(const leg of flights){
   let h=bridge.rise;
   for(let t=0;t<leg.len;t+=.12){
     const p=surface(leg.at(t,0)),z=groundLevel(p);
     assert.ok(canWalk(p)&&z<=h+.001&&h-z<.091);
     assert.ok(footLevel(p)-z<.17&&footLevel(p)>=z-.0001);
     const cam=followCamera(p,Math.PI/2-leg.az,0);
     assert.ok(cam.y>z+.47&&canWalk(cam.pt,true));
     h=z
   }
   assert.equal(h,0);
   const mid=leg.at(leg.top+leg.run/2,0);
   const out=advance(surface(mid),Math.PI/2-leg.az,0,1,1,true);
   assert.ok(Math.abs(local(leg,out)[1])<bridge.width/2);
 }
 for(const s of [-1,1]){
   const p=advance(places.T02.entry,Math.PI/2-deck.az,0,s,1,true);
   assert.ok(Math.abs(local(deck,p)[1])<bridge.width/2);
   assert.equal(groundLevel(p),bridge.rise)
 }
});

test('The Xinyuan corner is walkable diagonally from the gate to the first tread and back',()=>{
 const gate=gates.find(g=>g.id==='G04'),stair=flights.find(l=>l.b===bridge.guiFoot);
 const at=(out,side)=>surface(stair.at(stair.end+out,side));
 for(let out=.55;out<8.85;out+=.28)for(let side=0;side<4.9;side+=.25){
   const p=at(out,side);
   assert.ok(canWalk(p)&&canWalk(p,true));
   assert.equal(groundLevel(p),0)
 }
 for(const start of [gate.at(0,-3),gate.at(-1.6,-4.5),gate.at(-.7,-5.5),gate.at(0,-7)]){
   for(const speed of [walkingSpeed,runningSpeed])for(const sign of [-1,0,1]){
     const end=at(-.18,sign*.9);
     const yaw=Math.atan2(end[0]-start[0],end[1]-start[1]),time=d2(start,end)/speed;
     const up=advance(start,yaw,1,0,time,speed===runningSpeed);
     assert.ok(d2(end,up)<.01&&groundLevel(up)>0);
     const down=advance(up,yaw,-1,0,time,speed===runningSpeed);
     assert.ok(d2(start,down)<.01&&groundLevel(down)===0)
   }
 }
 // Aiming higher than the first tread should slide past the rail tip.
 const start=gate.at(0,-3),target=at(-3,0);
 const yaw=Math.atan2(target[0]-start[0],target[1]-start[1]);
 const up=advance(start,yaw,1,0,d2(start,target)/runningSpeed,true);
 assert.ok(groundLevel(up)>.64&&canWalk(up));
 assert.ok(!canWalk(at(-.8,bridge.width/2-.04)));
 assert.ok(!canWalk(gate.at(-5.66,-1.8)));
 const aboveWall=at(.86,3.4);
 assert.ok(canWalk(aboveWall)&&!canWalk(aboveWall.slice(0,2)));
 const covered=at(.55,.45),below=covered.slice(0,2);
 assert.equal(covered[2],1);
 assert.equal(groundLevel(covered),0);
 assert.ok(groundLevel(below)<-4&&canWalk(below));
});

test('Overlapping map coordinates have independent bridge and underpass heights',()=>{
 let overlaps=0;
 for(let t=0;t<tunnel.len;t+=.16){
   const p=tunnelWorld(t),surfacePoint=surface(p);
   assert.ok(canWalk(p));
   if(!surfacePoint[2]||!canWalk(surfacePoint))continue;
   assert.ok(bridgeAt(surfacePoint));
   assert.ok(!bridgeAt(p)&&groundLevel(p)<-4&&groundLevel(surfacePoint)>=0);
   assert.ok(tunnelLocal(p)[0]<tunnel.len-tunnel.right);
   overlaps++
 }
 assert.ok(overlaps>25);
 const p=advance(tunnel.from,Math.PI/2-tunnel.az,1,0,tunnel.len/runningSpeed,true);
 assert.ok(d2(p,tunnel.to)<.01)
});

test('Gate booths and columns stop people. Only an outward movement at the east exit requests restart',()=>{
 for(const g of gates){
   if(g.id==='G04'){
     assert.ok(!canWalk(g.at(0,0)));
     for(const s of [-1,1]){
       assert.ok(canWalk(g.at(s*4.34,0)));
       assert.ok(!canWalk(g.at(s*3.02,1.8)));
     }
   }else{
     assert.ok(!canWalk(g.at(boothU(g),0)));
     if(g.id==='G02'){
      for(const sign of [-1,1])assert.ok(canWalk(g.at(sign*5.55,0)));
      assert.ok(!canWalk(g.at(0,.922)))
    }else assert.ok(canWalk(g.at(0,0)))
   }
   for(const side of [-5.55,5.55])assert.equal(leaving(g.at(side,3),g.at(side,2)),g.id==='G02');
   assert.equal(leaving(g.at(0,3),g.at(0,2)),false);
   assert.ok(!leaving(g.at(0,2),g.at(0,3)));
   assert.ok(!leaving(g.at(0,2),g.at(0,2)));
 }
 const g=gates[0];
 assert.equal(nearExit(standing.G02.pos),false);
 // After "continue exploring", a small backwards step stays in the buffer.
 assert.equal(nearExit(g.at(5.55,2.89)),false);
 assert.equal(nearExit(g.at(5.55,2.89),1.1),true);
 assert.equal(nearExit(g.at(5.55,4.11),1.1),false);
 const p=advance(standing.G02.pos,-g.az,1,0,11.4/runningSpeed,true);
 assert.ok(nearExit(p)&&leaving(standing.G02.pos,p))
})
