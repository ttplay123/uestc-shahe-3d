import {body} from '../src/posture.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {data,d2,places,match,lerpXY} from '../src/places.js';
import {canWalk,contains,routeFrom,turns,sampleRoute} from '../src/routes.js';
import {site,sitePoint,siteLocal,corners,bypass,siteRect} from '../src/worksite.js';
import {standing,scenicTree} from '../src/entrances.js';
import {advance,followCamera,runningSpeed,walkingSpeed} from '../src/walking.js';
import grove from '../src/grove.json' with {type:'json'};

test('The confirmed side of the tunnel is closed. Both fence lines and the whole site stop people and the camera',()=>{
 assert.equal(match('工地')[0]?.id,'C01');
 assert.equal(match('工业软件孵化中心')[0]?.id,'C01');
 assert.deepEqual(site.ring[0],site.ring.at(-1));
 for(const ring of [site.ring,site.parkingFence]){
   for(let i=1;i<ring.length;i++){
     const a=ring[i-1],b=ring[i],n=Math.ceil(d2(a,b)/.1);
     for(let j=0;j<=n;j++){
       const p=lerpXY(a,b,j/n);
       assert.ok(!canWalk(p)&&!canWalk(p,true),'fence at '+p)
     }
   }
 }
 for(let x=-43;x<97;x+=1.65)for(let z=-59;z<9;z+=1.35){
   const p=sitePoint(x,z);
   if(contains(p,site.ring))assert.ok(!canWalk(p)&&!canWalk(p,true),'inside '+p)
 }
 for(const p of [site.center,...siteRect(site.pit),...site.cranes.map(pair=>sitePoint(...pair))]){
   assert.ok(contains(p,site.ring));assert.ok(!canWalk(p))
 }
 assert.equal(places.A52,undefined);
 assert.equal(site.history.building.id,'A52');
 assert.ok(contains(site.history.building.xy,site.ring));
 for(const p of [standing.T00.pos,standing.C01.pos,places.C01.entry,...corners]){
   assert.ok(canWalk(p));assert.ok(!contains(p,site.ring))
 }
 for(const p of data.buildings.flatMap(b=>b.rings.flat(2)))assert.ok(!contains(p,site.ring));
 for(const tree of grove.filter(scenicTree))assert.ok(!contains(tree,site.ring))
});

test('At both ends of the narrow footpath running or walking against the walls cannot cross. A wide camera sweep stays outside',()=>{
 const yaw=Math.PI/2-site.az;
 assert.equal(standing.T00.pos,places.T00.entry);
 assert.equal(standing.T00.target,corners[0]);
 for(const running of [false,true]){
   const p=advance(places.T00.entry,yaw,1,0,22/(running?runningSpeed:walkingSpeed),running);
   const [u,v]=siteLocal(p);
   assert.ok(u>13.5&&u<14.18-body.street&&Math.abs(v)<.05);
   const turned=advance(p,yaw+Math.PI/2,1,0,4/(running?runningSpeed:walkingSpeed),running);
   assert.ok(siteLocal(turned)[1]>3.9);
   for(const z of [1.9,2.6,3.16]){
     for(const dir of [-1,1]){
       const q=advance(sitePoint(12.72,z),yaw,dir,0,.94,running);
       const [x]=siteLocal(q);
       assert.ok(x>11.28+body.street&&x<14.18-body.street,x);
       for(let j=0;j<24;j++){
         const cam=followCamera(q,j*Math.PI/12,.06);
         assert.ok(!contains(cam.pt,site.ring)&&canWalk(cam.pt,true));
         assert.ok(cam.y>1.4);
       }
     }
   }
 }
});

test('The three corners, short turns, and library approach work in both directions starting at either tunnel mouth',()=>{
 for(const [from,to] of [['T00','A58'],['T01','A58'],['B00','A58'],['A58','B00'],['A58','T01'],['A58','T00']]){
   const trip=routeFrom(from,to,false,'tunnel'),forward=to==='A58';
   const start=trip.points.indexOf(forward?places.T00.entry:places.A58.entry);
   const end=trip.points.indexOf(forward?places.A58.entry:places.T00.entry);
   const order=trip.points.slice(start,end+1).filter(p=>bypass.includes(p));
   assert.ok(trip.segments.filter(seg=>seg.construction).length>=3);
   assert.deepEqual(order,forward?bypass:[...bypass].reverse());
   const hints=turns(trip).filter(t=>corners.includes(trip.segments[t.idx].from));
   assert.deepEqual(hints.map(h=>h.text.slice(0,2)),forward?['右转','左转','右转']:['左转','右转','左转']);
   const alley=hints[forward?0:1].len;
   assert.ok(alley>29&&alley<34,alley);
   let p=trip.points[0];
   for(const seg of trip.segments){
      p=advance(p,seg.yaw,1,0,d2(seg.from,seg.to)/runningSpeed,true);
      assert.ok(d2(p,seg.to)<.01,from+' → '+to+' at '+seg.to);
      for(let d=0;d<seg.len;d+=.23){
        const {p,angle}=sampleRoute(trip,seg.start+d);
        assert.ok(!contains(p,site.ring)&&canWalk(p));
        if(contains(p,site.ring)||seg.tunnel)continue;
        assert.ok(!contains(followCamera(p,angle,.04).pt,site.ring))
      }
   }
 }
});

test('Closure removes the straight road and the old loop. Mapped-only and default walking choices remain distinct',()=>{
 const {nodes,edges}=data.network;
 for(const [i,j] of site.closed.edges){
   assert.ok(!edges.some(([u,v])=>i===u&&j===v||i===v&&j===u))
 }
 for(const [i,j] of edges){
   const a=nodes[i],b=nodes[j];
   const n=Math.ceil(d2(a,b)/.2);
   for(let k=0;k<=n;k++)assert.ok(!contains(lerpXY(a,b,k/n),site.ring),i+' '+j)
 }
 for(const [a,b] of [['L02','L05'],['L01','L06']]){
   const shorter=routeFrom(a,b),under=routeFrom(a,b,false,'tunnel');
   assert.ok(shorter.segments.some(s=>s.kind==='bridge'));
   assert.ok(shorter.length<under.length);
   assert.ok(under.segments.some(s=>s.tunnel));
   assert.ok(under.segments.every(s=>!site.closed.edges.some(([i,j])=>s.from===nodes[i]&&s.to===nodes[j])))
 }
 for(const a of ['T01','T00','B00']){
    const strict=routeFrom(a,'A58',true,'tunnel');
    assert.ok(!strict.segments.some(s=>s.infer));
    assert.ok(strict.points.includes(corners[0]));
    assert.ok(strict.points.includes(corners[1]));
 }
});
