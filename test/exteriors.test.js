import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import sharp from 'sharp';
import {site,frame,uv} from '../src/north-grid.js';
import {memorial,deck,apron,tread,plazaLevel,plazaRing} from '../src/memorial-plan.js';
import {ribbonWindows,wings,serviceEnd} from '../src/software-plan.js';
import {firstFace,firstSide,firstCurtains,paneSetback,screenBays,teaching3,softLobby,annexLobby} from '../src/east-campus-plan.js';
import {streetGeometry} from '../src/street-mesh.js';
import {glazing} from '../src/glazing.js';
import {paneCount} from '../src/frontage-details.js';
import {faceWest,faceSouth,landing} from '../src/medical-plan.js';
import {glassKey} from '../src/entry-glass.js';
import atlas from '../src/art/entry-views.json' with {type:'json'};
import {firstHall,firstUpper,upperY,upperTop} from '../src/first-plan.js';
import {design} from '../src/teaching-design.js';
import {windows,windowBlocked} from '../src/windows.js';
import {canWalk,onCampus} from '../src/routes.js';
import {footLevel,groundLevel} from '../src/walking.js';
import {main} from '../src/places.js';
import {plantingCuts,osmanthus,groveSoil,groveLip} from '../src/worksite.js';
import {cedar,cedarRadius,libraryPoint,bikes} from '../src/library-layout.js';
import {districts} from '../src/video-districts.js';
import {trees,trunkRadius} from '../src/trees.js';
import {gateBallX} from '../src/south-layout.js';
import {balls} from '../src/north-land-plan.js';
import {racks} from '../src/bike-parking.js';
import {surfaceIndex,pavingDatum} from '../src/ground-contact.js';
import {campusPaving as paving} from '../src/campus-paving.js';
import {growable} from '../scripts/lawn.mjs';
import {cell} from '../src/lawn-grid.js';
import {within} from '../src/field-plan.js';

const close=(a,b,margin=1e-6)=>assert.ok(Math.abs(a-b)<margin,a+' vs '+b);
function probe(name){
 const ob=new T.Mesh(streetGeometry(name),new T.MeshBasicMaterial({side:T.DoubleSide}));
 return (x,y,z=3,dx=0,dz=-1)=>{
   const r=new T.Raycaster(new T.Vector3(x,y,z),new T.Vector3(dx,0,dz));
   return r.intersectObject(ob,false)
 }
}

test('The plaza approach sees the red faces of all eight letters and the open round aperture',()=>{
 const [x,z]=memorial.local(site(192.7,-31.56));
 assert.ok(z>12&&z>Math.abs(x));
 const a=-.044,c=Math.cos(a),s=Math.sin(a),wall=probe('memorial');
 const hole=(x,y)=>wall(x*c+3*s,y,-.17+3*c-x*s,-s,-c);
 for(let i=0;i<24;i++){
   const angle=i*Math.PI/12;
   const rays=r=>hole(-2.02+r*Math.cos(angle),4.298+r*Math.sin(angle));
   assert.equal(rays(.287).length,0);
   assert.ok(rays(.44).length>=2);
 }
 const g=streetGeometry('motto'),chars=Array.from({length:8},()=>new T.Box3());
 for(let j=0;j<g.attributes.position.count;j++){
   const p=new T.Vector3().fromBufferAttribute(g.attributes.position,j);
   if(p.y<.206)continue;
   // Compare glyph bearings at the baseline, before the common slant.
   p.x-=((p.y-.197)/.821-.5)*.12;
   const x=p.x-(p.x<0?-.223:.223);
   chars[Math.round(x/.89+3.5)].expandByPoint(p);
   if(p.z>2.88)assert.ok(g.attributes.color.getX(j)>g.attributes.color.getY(j)*4)
 }
 for(const [i,bounds] of chars.entries()){
   const size=bounds.getSize(new T.Vector3());
   close(size.z,.172,.001);assert.ok(size.x>.66&&size.y>.62);
   if(i>0)assert.ok(bounds.min.x>chars[i-1].max.x+.052)
 }
 assert.ok(chars[4].min.x-chars[3].max.x>.31);
 assert.ok(!canWalk(memorial.at(0,2.808))&&canWalk(memorial.at(0,4.31)))
});

test('Three curved granite steps have flat treads and continuous eye heights around all corners',()=>{
 for(let i=0;i<3;i++){
   const offset=(i+.5)*tread;
   for(const p of plazaRing(offset)){
     close(plazaLevel(p,true),.18+i*.138);
     close(footLevel(p),.18+i*.138);
     close(groundLevel(p),.042+(i+.5)*.138)
   }
 }
 close(plazaLevel(memorial.at(0,apron-.02),true),deck+.018);
 close(plazaLevel(memorial.at(0,apron+.02),true),deck);
 assert.equal(plazaLevel(site(190,-33),true),0)
});

test('Continuous gallery glazing stops at both doorways and at the return flights',()=>{
 assert.deepEqual(wings.map(w=>w.floors),[4,4,3,4]);
 for(const {id,length,modules,f,door,floors,pitch,end} of wings){
   close(modules.reduce((n,m)=>n+m.w,0),length);
   for(const m of modules){
     const rows=ribbonWindows.filter(b=>b.id===id&&b.index===m.index&&b.az===f.az);
     assert.equal(rows.length,floors-(m.entry?1:end&&m.x<12.69?3:0));
     for(const row of rows){
       const [x,z]=f.local(row.center);
       close(x,m.x);close(z,row.level===floors-1?.826:.199);
       assert.ok(row.h*.5+row.y<(row.level+1)*pitch);
       if(row.ground&&door)assert.ok(Math.abs(x-door)>row.w*.5+2.95)
     }
   }
 }
 for(const e of [softLobby,annexLobby])assert.ok(canWalk(e.f.at(0,e.toe+.44)));
 // The hedge lies between the stair and the pavement.
 assert.ok(!canWalk(serviceEnd.at(0,1.9))&&!canWalk(serviceEnd.at(0,4.2)));
 for(let x=-4;x<=4;x+=.1)assert.ok(canWalk(serviceEnd.at(x,5.48)))
});

test('A54 recessed fixed panes and A26 perforated blocks have real clearances',()=>{
 const panes=windows.filter(b=>b.id==='A54');
 // The old upper strip was 36 simulated windows over three fake
 // storeys. The second floor has a continuous, transparent 5-bay wall.
 assert.equal(panes.filter(b=>!b.ground).length,0);
 const windows2=design(firstUpper).shapes.filter(s=>s.type==='glass'&&s.c==='sky');
 assert.equal(windows2.length,5);
 assert.ok(windows2.every(o=>o.y-o.h/2>upperY&&o.y+o.h/2<upperTop&&o.w>4.4));
 const side=firstHall.doors.find(o=>o.type==='darkGlass');
 assert.ok(side.w>3.2&&side.leaf>1);
 assert.equal(panes.filter(b=>b.ground).length,firstCurtains.flat().length);
 for(const [x,w] of firstCurtains.flat()){
   const p=firstFace.at(x,-paneSetback);
   assert.ok(Math.abs(firstSide.f.local(p)[0])>w/2+2.7);
   assert.ok(windowBlocked(firstFace.at(x,.106),.011));
   assert.ok(!canWalk(firstFace.at(x,.188)))
 }
 const holes=probe('breezeBlock');
 assert.equal(holes(.203,.042).length,0);
 assert.ok(holes(0,.131).length>=2&&holes(.412,.08).length>=2);
 for(const x of screenBays)assert.ok(!canWalk(teaching3.f.at(x,.357)));
 assert.ok(canWalk(teaching3.f.at(0,2.74)));
 for(const pane of windows.filter(b=>b.id==='A26'&&b.ground)){
   assert.equal(paneCount(pane.style,pane.id),3);
   assert.ok(pane.y-pane.h/2>.536&&pane.y+pane.h/2<3.59)
 }
});

test('Changing distance, quality or light updates every glass pane with its own frame',()=>{
 for(const low of [false,true]){
   const scene=new T.Scene(),g=glazing(scene,low);
   const visit=([x,y])=>g.update({position:new T.Vector3(x,1.57,-y)});
   const get=key=>scene.getObjectByName('Elevation · '+key);
   assert.ok(g.fittings.pipeTie.length>0);
   assert.ok(g.fittings.pipeTie.every(v=>g.fittings.rainPipe.includes(v)));
   for(const [location,divisions] of [[site(304,-92),3],[site(221,-15),4],[site(195,74),2]]){
     visit(location);
     const pane=get('glass'+divisions);
     assert.ok(pane.count>0);
     const day=pane.instanceColor.array.slice(0,3);
     g.light(1);visit(location);
     assert.notDeepEqual(pane.instanceColor.array.slice(0,3),day);
     for(let k=2;k<=4;k++){
       const frame=get('sash'+k),glass=get('glass'+k);
       assert.equal(frame.count,glass.count);assert.equal(frame.visible,glass.visible);
       assert.deepEqual(frame.instanceMatrix.array.subarray(0,16*frame.count),glass.instanceMatrix.array.subarray(0,16*glass.count))
     }
     g.light(0);visit(location);assert.deepEqual(pane.instanceColor.array.slice(0,3),day)
   }
   visit([2400,2600]);assert.ok(scene.children.every(o=>!o.visible&&!o.count))
 }
});

test('The WebP reflection atlas has a distinct cell per portal and covers the surveyed doors',async()=>{
 assert.equal(new Set(atlas.keys).size,atlas.keys.length);
 assert.ok(atlas.keys.length>=34&&atlas.keys.length<=atlas.cols*atlas.rows);
 const buffer=Buffer.from(atlas.data,'base64'),src=sharp(buffer);
 const {format,width,height}=await src.metadata();
 assert.equal(format,'webp');assert.ok(buffer.length<120000);
 assert.equal(width,224*atlas.cols);assert.equal(height,96*atlas.rows);
 for(const f of [faceSouth,faceWest])for(const x of [-2.132,2.132]){
   const [u,v]=f.at(x,.105),y=landing.height+.041+3.217/2;
   assert.ok(atlas.keys.includes(glassKey(new T.Matrix4().makeTranslation(u,y,-v))),'missing corner glass reflection')
 }
 // D now has open glass leaves with direct views through to the hall.
 for(const entry of [teaching3,softLobby,annexLobby]){
   const [x,y]=entry.f.at(0,.203),h=entry.h+(entry.style==='side'?3.44:3.89)*.5;
   const key=glassKey(new T.Matrix4().makeTranslation(x,h,-y));
   assert.ok(atlas.keys.includes(key),entry.title+' '+key)
 }
});

const mask=await growable();
const finish=surfaceIndex();
for(const group of Object.values(paving))for(const [name,polys] of Object.entries(group)){
 const flag=['soil','beds','grass','lawn'].includes(name)?2:name==='asphalt'?4:1;
 finish.add(polys,flag)
}
const ring=(p,r,n=32)=>[p,...Array.from({length:n},(_,j)=>[p[0]+Math.cos(j*2*Math.PI/n)*r,p[1]+Math.sin(j*2*Math.PI/n)*r])];
const location=p=>uv(p).map(q=>q.toFixed(2)).join(', ');

test('The east end of the avenue and the two Yifu approaches have real pavement, not grass or a kerb',()=>{
 for(const [l,r,v,V,half] of [[104,187,-30.11,-29.83,4.71],[186.5,267,-112.824,-112.23,2.916],
   [186.5,267,-96.42,-96.42,3.41]]){
   for(let i=0;i<=350;i++){
     const t=i/350;
     for(const z of [-half,-1.83,0,1.83,half]){
       const p=site(l+t*(r-l),v+t*(V-v)+z);
       assert.equal(finish.sample(...p),4,'asphalt '+location(p));
       assert.ok(!mask[cell(...p)],'grass '+location(p))
     }
   }
 }
 for(const v of [-37.83,-21.65])for(let u=110;u<179;u+=.22){
   const p=site(u,v);
   assert.equal(finish.sample(...p),1,'footway '+location(p))
 }
});

test('Bollard bases, parked bike envelopes and tree trunks fall on their intended finishes',()=>{
 const posts=[...balls,...districts.flatMap(d=>d.posts).map(t=>({...t,p:t.f.center})),
   ...gateBallX.map(x=>({p:main(x,78.5),r:.338}))].filter(t=>t.kind!=='hydrant');
 assert.ok(posts.length>=57&&racks.length>=562);
 for(const {p,r} of posts){
   for(const point of ring(p,r*.93))assert.ok([1,4].includes(finish.sample(...point)),'stone '+location(p))
 }
 for(const {p,az} of racks){
   const f=frame(p,az);
   for(const x of [-.84,-.539,0,.539,.84])for(const z of [-.186,0,.186]){
     const q=f.at(x,z);
     assert.ok(!(finish.sample(...q)&2)&&!mask[cell(...q)],'rack '+location(q))
   }
 }
 const grove=trees.filter(p=>onCampus(p));
 assert.ok(grove.length>1500);
 for(const t of grove)for(const p of ring(t,trunkRadius(t)*1.03)){
   assert.ok(!(finish.sample(...p)&5),'bark on paving '+location(t))
 }
});

test('The library cedar, clipped beds and freestanding bicycles use separate ground',()=>{
 const datum=pavingDatum(paving);
 assert.equal(plantingCuts.length,3);
 for(const {p} of osmanthus){
   assert.ok(plantingCuts.some(c=>within(p,c.soil)));
   close(datum(...p),groveSoil);
   assert.equal(mask[cell(...p)],groveSoil*1000)
 }
 for(const {cap:[outer,inner]} of plantingCuts){
   close(datum((outer[0][0]+inner[0][0])/2,(outer[0][1]+inner[0][1])/2),groveLip)
 }
 const centre=libraryPoint(...cedar);
 assert.ok(!canWalk(centre));
 for(const {p} of bikes){
   assert.ok(Math.hypot(centre[0]-p[0],centre[1]-p[1])>cedarRadius+1.1);
   assert.ok(!plantingCuts.some(c=>within(p,c.cap[0])))
 }
});

test('Hard surface joints remain free of turf at the library, Yifu, the rear walks and the software school',()=>{
 for(const [u,v,U,V] of [[-143.73,-158.98,-141.67,-158.98],[200,-108.995,252,-108.995],
     [-10.037,-128.42,-10.037,-103.01],[115.968,-128.41,115.968,-102.79],
     [191.615,-63.68,191.615,-28.27],[191.65,-10,191.65,32.92],[196.17,-23.756,220.09,-23.756],
     [-61.94,59.935,17.12,60.191],[210.71,-89.59,217.22,-89.59]]){
   const n=Math.ceil(Math.hypot(U-u,V-v)/.15);
   for(let i=0;i<=n;i++){
     const p=site(u+(U-u)*i/n,v+(V-v)*i/n);
     assert.ok(!(finish.sample(...p)&2),'green seam at '+location(p))
   }
 }
});
