import {north} from '../src/places.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {places,list,data,d2,match,itinerary,panoramaUrl,topOf,basis,xin} from '../src/places.js';
import {routeFrom,canWalk,sampleRoute,turns,contains} from '../src/routes.js';
import {standing} from '../src/entrances.js';
import {trees} from '../src/trees.js';
import {passage,tunnel,tunnelWorld,tunnelLocal} from '../src/passage.js';
import {walkHeight,stair,dining} from '../src/activity.js';

test('Two parcels, known dining halls and six distinct Xinyuan residences',()=>{
  assert.equal(data.campus.length,2);
  assert.equal(data.buildings.length,84);
  assert.equal(data.edits.construction.history.building.ref,'w544286898');
  assert.equal(match('A12')[0].name,'风华餐厅');
  assert.equal(match('a15')[0].name,'阳光餐厅');
  assert.deepEqual(match('风华').map(p=>p.id),['A12','A14','L13']);
  assert.equal(data.buildings.find(b=>b.id==='A14').osmName,'风华餐厅');
  assert.equal(data.edits.services.find(s=>s.id==='A14').facade,'A14');
  const homes=['B10','B07','B06','B02','B05','B18'];
  assert.equal(new Set(homes.map(id=>data.network.anchors[id])).size,6);
  homes.forEach((key,i)=>{
    assert.equal(places[key].name,'欣苑 '+(i+1)+' 栋');
    assert.equal(match('欣苑'+(i+1)+'号楼')[0].id,key);
    assert.equal(match('欣苑'+(i+1)+'幢')[0].id,key);
    assert.equal(places[key].zone,'欣苑片区');
    assert.equal(places[key].kind,'宿舍')
  });
  assert.ok(match('男生宿舍').length>=7);
  assert.equal(match('图书馆')[0].id,'A58');
  assert.equal(match('二食堂')[0].id,'A15');
  assert.equal(match('二教')[0].id,'A47');
  assert.ok(itinerary.every(id=>Object.hasOwn(places,id)));
  assert.equal(new Set(itinerary).size,itinerary.length);
});
test('Address book, heights, source links, network and polygons are internally consistent',()=>{
  const {network:{nodes,edges,anchors}}=data;
  assert.equal(list.length,93);
  assert.equal(match('光电学院')[0].id,'A35');
  assert.equal(match('体育馆侧门')[0].id,'G05');
  assert.equal(match('眺望台')[0].id,'B04');
  assert.equal(match('阳光餐厅右侧门')[0].id,'L14');
  assert.ok(!list.some(p=>p.id===data.edits.construction.history.building.id));
  for(const p of list){
    assert.ok(p.entry&&p.entry.every(Number.isFinite),p.id);
    assert.ok(p.label.every(Number.isFinite));
    assert.equal(anchors[p.id],nodes.indexOf(p.entry));
    for(const key of p.refs)assert.match(panoramaUrl(key),/^https:\/\/720yun\.com\/t\/48e26ma6qli\?scene_id=\d+$/);
  }
  for(const [u,v] of edges)assert.ok(nodes[u]&&nodes[v]&&d2(nodes[u],nodes[v])>0);
  for(const b of data.buildings){
    assert.ok(topOf(b)>0&&topOf(b)<100,b.id);
    for(const poly of b.rings)for(const ring of poly){
      assert.ok(ring.length>=4);
      assert.deepEqual(ring[0],ring.at(-1));
    }
  }
});
test('Four mapped pitches stay separate, with the running track and both northern padel areas preserved',()=>{
  const fields=data.edits.pitches;
  assert.deepEqual(fields.map(f=>f.osm),[488588529,665501092,665501093,665501094]);
  assert.equal(new Set(fields.map(f=>data.network.anchors[f.id])).size,4);
  assert.equal(data.grounds.filter(([k])=>k==='soccer').length,5);
  assert.equal(data.grounds.filter(([k])=>k==='padel').length,2);
  assert.equal(match('小足球场')[0].id,'S05');
  assert.equal(match('五人制足球场')[0].id,'S05');
  assert.equal(match('板式网球')[0].id,'S06');
  for(const [i,field]of fields.entries()){
    assert.equal(field.westIndex,i+1);
    assert.ok(data.grounds.some(([k,p])=>k==='soccer'&&JSON.stringify(p[0])===JSON.stringify(field.ring)));
    assert.equal(fields.filter(f=>contains(field.center,f.ring)).length,1);
    assert.ok(canWalk(places[field.id].entry));
    const end=places[field.id].entry;
    assert.ok(contains(end,field.ring));
    const walk=routeFrom('G00',field.id);
    assert.equal(walk.points.at(-1),end);
    assert.ok(walk.points.includes(data.network.nodes[north.gateNodes.F]));
    const mapped=routeFrom('G00',field.id,true);
    assert.equal(mapped.points.at(-1),data.network.nodes[north.recorded[field.id]]);
    assert.ok(mapped.altered&&!mapped.segments.some(s=>s.infer));
    if(i)assert.ok(fields[i-1].center[0]<field.center[0]);
    assert.ok(field.center[1]<0);
    assert.ok(d2(field.ring[0],field.ring[1])>43);
    assert.ok(d2(field.ring[1],field.ring[2])>18)
  }
  for(const c of data.edits.courts){
    assert.ok(c.center[1]>160);
    assert.ok(!canWalk(c.center)); // net down the middle
    for(const x of [-4,4])assert.ok(canWalk(basis(c.center,c.az)(x,0)));
    assert.ok(!canWalk(basis(c.center,c.az)(10,0)));
    assert.ok(canWalk(basis(c.center,c.az)(0,5)))
  }
});
test('Campus names and map access points match local references',()=>{
  for(const alias of ['一教','第一教学楼','学术交流中心','学术报告厅','A54']){
    assert.equal(match(alias)[0]?.name,'第一教学楼')
  }
  assert.equal(places.A54.b.osmName,'学术报告厅');
  for(const q of ['快递站','取件点','菜鸟驿站'])assert.equal(match(q)[0]?.id,'L01');
  assert.ok(places.L01.xy[0]<places.A06.xy[0]);
  const parcelWalk=routeFrom('A06','L01');
  assert.ok(parcelWalk.length>74&&parcelWalk.length<78);
  assert.ok(parcelWalk.points.includes(data.network.nodes[364])); // now via the west end of dorm 14
  assert.ok(!canWalk(places.L01.xy));
  for(const pt of [places.L01.entry,standing.L01.pos,standing.A54.pos])assert.ok(canWalk(pt));
  const inside=trees.filter(p=>data.campus.some(g=>contains(p,g[0])));
  assert.ok(inside.length>1200);
  assert.ok(!inside.some(p=>contains(p,data.edits.station.ring)))
});
test('Xinyuan, both sides of Sunshine Hall and the original market have distinct locations',()=>{
  assert.equal(data.grounds.filter(([type])=>type==='basketball').length,10);
  assert.equal(match('欣5小卖部')[0].id,'L02');
  assert.equal(match('阳光餐厅小卖部')[0].id,'L03');
  assert.equal(match('阳光餐厅二楼')[0].id,'L05');
  assert.equal(match('篮球场超市')[0].id,'L04');
  assert.deepEqual(match('校园超市').map(p=>p.id),['A17','L02','L04']);
  assert.ok(contains(places.L02.xy,places.B05.b.rings[0][0]));
  assert.equal(places.L02.zone,'欣苑片区');
  for(const key of ['L02','L03','L04','L05','A15']){
    assert.ok(canWalk(places[key].entry),key);
    assert.ok(canWalk(standing[key].pos),key)
  }
  assert.equal(new Set(['A15','L03','L04','L05'].map(k=>data.network.anchors[k])).size,4);
  for(const {id,center,ring} of data.edits.shops){
    assert.ok(!canWalk(center));
    assert.ok(contains(center,ring));
    assert.equal(places[id].xy[0],center[0])
  }
  assert.ok(places.L02.xy[1]<places.B05.xy[1]&&places.L02.xy[1]>places.B09.xy[1]);
  assert.ok(routeFrom('L02','L05',false,'tunnel').segments.some(seg=>seg.tunnel));
});
test('SF is on the left before the right turn from the gate, across the road from Xinyuan 6',()=>{
  for(const alias of ['SF欣苑集装箱店','顺丰','顺丰驿站','欣苑顺丰','欣苑6栋顺丰'])assert.equal(match(alias)[0].id,'L06');
  assert.equal(match('菜鸟驿站')[0].id,'L01');
  const site=places.L06;
  assert.equal(site.zone,'欣苑片区');
  const [u,v]=xin.six.local(site.xy),[turn]=xin.six.local(data.network.nodes[300]);
  assert.ok(u<0&&u>turn&&u-turn<10);
  assert.ok(v>xin.six.local(site.entry)[1]+4&&d2(site.entry,site.xy)<6);
  assert.ok(routeFrom('G04','L06').points.includes(places.B18.entry));
  assert.ok(canWalk(standing.L06.pos)&&canWalk(site.entry));
  assert.equal(routeFrom('T01','L06',true).gap,0);
  assert.ok(routeFrom('L01','L06',false,'tunnel').segments.some(s=>s.tunnel));
  const shop=data.edits.shops.find(s=>s.id==='L06');
  assert.equal(shop.source,'https://www.sf-express.com/chn/sc/outlets-query');
  assert.equal(shop.outlet,'SF欣苑集装箱店');
  for(const pt of shop.ring)assert.ok(!places.B18.b.rings.some(r=>contains(pt,r[0])))
});
test('The stair at the activity centre has two flights, landings and a mapped-only bypass',()=>{
  const up=routeFrom('A15','L05'),down=routeFrom('L05','A15'),strict=routeFrom('G00','L05',true);
  assert.ok(turns(up).some(s=>s.text==='沿楼梯上二楼'));
  assert.ok(turns(down).some(s=>s.text==='沿楼梯下一楼'));
  assert.ok(up.segments.every(s=>!s.tunnel));
  assert.ok(up.stairs>9&&up.stairs<11);
  assert.ok(strict.altered&&!strict.segments.some(s=>s.kind==='activitySteps'));
  assert.equal(walkHeight(places.L05.entry),stair.rise);
  assert.equal(walkHeight(standing.L05.pos),0);
  assert.ok(!canWalk(dining(stair.u+stair.width/2,stair.foot-3)));
  assert.ok(!canWalk(dining(stair.u,.8)));
  assert.ok(canWalk(dining(stair.u,stair.top)));
  assert.ok(Math.abs(walkHeight(dining(stair.u,stair.top+stair.run+.5))-stair.rise/2)<.01);
  let last=0;
  for(let d=0;d<up.length;d+=.1){
    const pt=sampleRoute(up,d).p,z=walkHeight(pt);
    assert.ok(canWalk(pt));
    assert.ok(z>=last-.001&&z-last<.08);
    last=z
  }
  assert.ok(Math.abs(last-stair.rise)<.01)
});
test('Each named pair routes both ways, with estimated paths either enabled or disabled',()=>{
  for(const strict of [false,true]){
    for(let i=0;i<list.length;i++){
      const a=list[i].id;
      assert.equal(routeFrom(a,a,strict),null);
      for(let j=i+1;j<list.length;j++){
        const b=list[j].id,context=[a,b,strict].join(' ');
        const rt=routeFrom(a,b,strict),rev=routeFrom(b,a,strict);
        assert.ok(rt.length>=0&&Number.isFinite(rt.length),context);
        assert.ok(Math.abs(rt.length-rev.length)<1e-5,context);
        assert.equal(rt.points.length,rt.segments.length+1);
        if(strict)assert.ok(!rt.segments.some(s=>s.infer),context);
        const turnDistance=turns(rt).reduce((sum,step)=>sum+step.len,0);
        assert.ok(Math.abs(turnDistance-rt.length)<1e-5,context);
        assert.ok(d2(sampleRoute(rt,-1).p,rt.points[0])<.001,context);
        assert.ok(d2(sampleRoute(rt,rt.length+1).p,rt.points.at(-1))<.001,context);
      }
    }
  }
});
test('The walking graph preserves the main campus to Xinyuan crossing',()=>{
  const path=routeFrom('G00','B10');
  const metres=path.segments.filter(s=>s.tunnel).reduce((sum,s)=>sum+s.len,0);
  assert.ok(Math.abs(metres-tunnel.len)<1,'underpass length');
  // The shutter is now closed. Start at the inset on the plaza side.
  assert.ok(path.length>720&&path.length<722);
  assert.equal(path.points.at(-2),data.network.nodes[405]); // turn between the two facing entrances
  assert.ok(path.stairs>46);
  assert.ok(turns(path).some(t=>t.text.includes('地下通道')));
  for(const s of path.segments.filter(s=>s.tunnel)){
    for(let u=0;u<=s.len;u+=.25){
      const p=sampleRoute(path,s.start+u).p;
      assert.ok(canWalk(p));
      assert.ok(Math.abs(tunnelLocal(p)[1])<.55)
    }
  }
  const route=routeFrom('G00','A12');
  assert.ok(route.gap>0&&routeFrom('G00','A12',true).length>route.length);
});
test('Underground movement follows the stairs and is continuous at both exits',()=>{
  const {len,height}=tunnel;
  assert.equal(passage(tunnelWorld(-.1)),0);
  assert.equal(passage(tunnelWorld(len+.1)),0);
  assert.equal(passage(tunnelWorld(len/2)),-height);
  assert.equal(passage(tunnelWorld(len/2,3)),0);
  assert.equal(canWalk(tunnelWorld(len/2,2.35)),false);
  for(let x=0;x<len;x+=.2){
    assert.ok(Math.abs(tunnelLocal(tunnelWorld(x,1))[0]-x)<1e-8);
    assert.ok(Math.abs(passage(tunnelWorld(x+.2))-passage(tunnelWorld(x)))<.08)
  }
});
