import test from 'node:test';
import assert from 'node:assert/strict';
import {data,places,d2,lerpXY,match,basis} from '../src/places.js';
import {canWalk,contains,routeFrom,turns} from '../src/routes.js';
import {site,siteLocal,sitePoint,siteLocation,grove,osmanthus,corners,junction} from '../src/worksite.js';
import {advance,followCamera,runningSpeed,walkingSpeed} from '../src/walking.js';
import {standing} from '../src/entrances.js';

test('The canopy courtyard replaces the lawn, with solid trunks and a continuous walking lane between trees',()=>{
 assert.ok(osmanthus.length>=3);
 for(const {p,r} of osmanthus){
   assert.ok(contains(p,grove.ring));
   const [east,south]=siteLocal(p);
   assert.ok(grove.beds.some(([a,b,u,v])=>east>a&&east<u&&south>b&&south<v));
   assert.ok(!canWalk(p)&&!canWalk(p,true));
   assert.match(siteLocation(p),/桂花/);
   const [x,z]=siteLocal(p);
   for(let i=0;i<8;i++){
     const a=i*Math.PI*.25;
     const start=sitePoint(x+1.86*Math.sin(a),z+1.86*Math.cos(a));
     const yaw=Math.atan2(p[0]-start[0],p[1]-start[1]);
     const hit=advance(start,yaw,1,0,.7,true);
     assert.ok(d2(hit,p)>.655&&d2(hit,p)<.85);
     const cam=followCamera(start,yaw+Math.PI,0);
     assert.ok(canWalk(cam.pt,true)&&d2(cam.pt,p)>.39);
   }
   for(const tree of osmanthus)if(tree.p!==p)assert.ok(d2(tree.p,p)>r+tree.r)
 }
 for(let x=14;x<78;x+=.2)assert.ok(canWalk(sitePoint(x,32.12)));
});
test('Corner three has a through road in both directions. Its old post, sign and collision are gone',()=>{
 const [corner,end]=junction;
 assert.equal(corner,corners[2]);
 assert.ok(d2(corner,end)>10&&d2(corner,end)<12);
 const oldPost=sitePoint(83.16,32.12);
 assert.ok(canWalk(oldPost)&&canWalk(oldPost,true));
 for(const running of [false,true])for(const dir of [1,-1])for(const z of [30.3,32.12,33.2]){
   const start=sitePoint(dir>0?70.36:102.9,z),goal=sitePoint(dir>0?102.9:70.36,z);
   const p=advance(start,Math.PI/2-site.az,dir,0,d2(start,goal)/(running?runningSpeed:walkingSpeed),running);
   assert.ok(d2(p,goal)<.02,'clear along the fence at '+z)
 }
 for(let j=0;j<=80;j++)assert.ok(canWalk(lerpXY(corner,end,j/80)));
 for(const [a,b] of [['T00','A38'],['T01','A38'],['A38','T00']]){
   const r=routeFrom(a,b,false,'tunnel');
   assert.ok(r.points.includes(corner)&&r.points.includes(end));
   assert.ok(turns(r).some(s=>s.text.startsWith('直行')&&r.segments[s.idx].from===corner));
   assert.ok(!turns(r).some(s=>s.text.includes('图书馆小广场')))
 }
 const strict=routeFrom('T00','A38',true);
 assert.ok(!strict.segments.some(s=>s.kind==='detour'));
 assert.ok(turns(routeFrom('T00','A58')).some(t=>t.text==='右转，走到图书馆小广场'))
});
test('The campus gift shop occupies its own A17 frontage by the Xinjiang counter, with a walkable doorstep',()=>{
 const shop=data.edits.services.find(s=>s.id==='L12');
 for(const term of ['文创','文创店','校园文创店'])assert.equal(match(term)[0].id,'L12');
 assert.equal(match('校园超市')[0].id,'A17');
 assert.equal(shop.facade,'A17');
 assert.ok(d2(places.A14.label,shop.center)>30&&d2(places.A14.label,shop.center)<36);
 assert.ok(canWalk(standing.L12.pos)&&canWalk(places.L12.entry));
 assert.ok(!canWalk(shop.center)&&!canWalk(shop.center,true));
 const at=basis(shop.center,shop.az);
 for(let k=-shop.width/2;k<=shop.width/2;k+=.25)assert.ok(!canWalk(at(k,.44)));
 for(const [a,b] of [['A14','L12'],['A17','L12'],['L12','A14']]){
    const r=routeFrom(a,b);
    assert.equal(r.points.at(-1),places[b].entry);
    assert.ok(r.length<40);
    for(const seg of r.segments){
      const p=advance(seg.from,seg.yaw,1,0,seg.len/runningSpeed,true);
      assert.ok(d2(p,seg.to)<.005)
    }
 }
})
