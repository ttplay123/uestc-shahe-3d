import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {growable} from '../scripts/lawn.mjs';
import {campusPaving as paving} from '../src/campus-paving.js';
import {prepareGround,landscapeFloor,levelFaces} from '../src/landform.js';
import {groundY,tyreLift,earthLift} from '../src/ground-contact.js';
import {stripeRuns} from '../src/road-markings.js';
import {roadArrows} from '../src/north-land-plan.js';
import {at,az} from '../src/loop-layout.js';
import {within} from '../src/field-plan.js';
import {cushions,humpProfile,humpHeight} from '../src/speed-cushions.js';
import {streetGeometry} from '../src/street-mesh.js';
import {campusVisibility} from '../src/campus-visibility.js';
import {neighbourhood,groundForBlade} from '../src/lawn-blades.js';
import {site,axis,uv} from '../src/north-grid.js';
import {canWalk} from '../src/routes.js';
import {groundLevel,footLevel,structuralLevel} from '../src/walking.js';
import {mountBike,dismountBike,pedalStep,canRide,cruise,cycleAt} from '../src/cycling.js';
import {parking,racks} from '../src/bike-parking.js';
import {frontDoors,frontNotice,porch,entryY,porches} from '../src/video-rooms.js';
import {hospital,hospitalNotice,gateParts} from '../src/east-campus-plan.js';
import {walkLens} from '../src/walk-lens.js';
import artwork from '../src/art/streetscape.json' with {type:'json'};

const close=(a,b,tol=1e-6)=>assert.ok(Math.abs(a-b)<tol,a+' vs '+b);
const scene=new T.Scene(),mask=await growable(),land=prepareGround(scene,paving,mask);
const base=landscapeFloor(1536,mask,land.faces),surfaces=[];
for(const [zone,fields] of Object.entries(paving))for(const [kind,polys] of Object.entries(fields)){
 if(['asphalt','garden','inlay','trail'].includes(kind))continue;
 surfaces.push({zone,kind,polys,...levelFaces(scene,polys,true)})
}
test.afterEach(()=>parking.reset());

test('The Blender meshes retain metric geometry, material indices and nondegenerate faces after quantisation',()=>{
 for(const key of ['reader','canopy','shelter','booth','arrow','hump','end','tuft','sprig','grill','screen','drain','canteen','sorting','sedge']){
   const [p,f,colors]=artwork[key];
   assert.equal(f.length%4,0);
   const g=streetGeometry(key),pos=g.attributes.position,normal=g.attributes.normal;
   assert.equal(g,streetGeometry(key));
   assert.equal(pos.count,3*f.length/4);
   assert.equal(g.attributes.color.count,pos.count);
   assert.ok(pos.array.every(Number.isFinite));
   assert.ok(normal.array.every(Number.isFinite));
   for(let j=0;j<f.length;j+=4){
     const [a,b,c]=f.slice(j,j+3).map(i=>new T.Vector3().fromArray(p,3*i));
     assert.ok(a.sub(b).cross(c.sub(b)).lengthSq()>0,key+' zero triangle '+j/4);
     assert.ok(colors[f[j+3]])
   }
 }
 assert.ok(streetGeometry('tuft').attributes.position.count>streetGeometry('sprig').attributes.position.count)
});

test('Refinement preserves the footprint, holes and winding of every paved or grass patch',()=>{
 const area=ring=>Math.abs(T.ShapeUtils.area(ring.map(([x,y])=>new T.Vector2(x,y))));
 for(const {zone,kind,polys,points:p,indices:f,delta:z} of surfaces){
   let actual=0;
   assert.ok(p.length===z.length&&z.every(h=>h>=0&&h<.11));
   for(let i=0;i<f.length;i+=3){
     const a=p[f[i]],b=p[f[i+1]],c=p[f[i+2]];
     const twice=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
     assert.ok(twice>=-1e-8,zone+' '+kind);
     actual+=twice*.5
   }
   const expected=polys.reduce((s,[outer,...holes])=>s+area(outer)-holes.reduce((t,h)=>t+area(h),0),0);
   close(actual,expected,.0002)
 }
 const z=base.attributes.position;
 let high=0;
 for(let i=0;i<z.count;i++)if(z.getZ(i)>.04)high++;
 assert.ok(high>200);
 assert.ok(land.faces.count>20000)
});

test('Shoulder lines and drain corners stay over asphalt, including narrow recesses at the works',()=>{
 const {asphalt}=paving.north;
 const inside=p=>asphalt.some(([ring,...holes])=>within(p,ring)&&holes.every(h=>!within(p,h)));
 const {points:p,index,drains}=stripeRuns(land.runs,land.locate,asphalt);
 assert.ok(index.length>6000&&drains.length>100);
 for(let i=0;i<p.length;i+=3)assert.ok(inside([p[i],-p[i+2]]),'stripe outside road');
 for(let i=0;i<index.length;i+=3){
   const [a,b,c]=index.slice(i,i+3).map(j=>j*3);
   assert.ok((p[b+2]-p[a+2])*(p[c]-p[a])-(p[c+2]-p[a+2])*(p[b]-p[a])>0)
 }
 for(const f of drains)for(const x of [-.366,.366])for(const z of [-.161,.161])assert.ok(inside(f.at(x,z)))
});

test('A profiled kerb has a real step, but a clear return at crossings, the curtain and the gate',()=>{
 const lengths={};
 for(const {zone,a,b,len} of land.runs){
   lengths[zone]=(lengths[zone]||0)+len;
   assert.ok(Math.abs(b.h-a.h)<=len/1.19+.0001);
   assert.ok(a.h>=0&&b.h>=0&&a.h<=1&&b.h<=1)
 }
 for(const zone of ['north','south','west','xin'])assert.ok(lengths[zone]>500);
 for(const [u,v] of [[142.4,171.9],[187,-95],[276.53,-232.8],[169,124.7]]){
   const p=site(u,v);assert.ok(canWalk(p));
   assert.ok(groundY(...p)<.065,'expected lowered crossing at '+u+'/'+v)
 }
 // A dropped footway edge in the middle of the straight still
 // has physical trim, unlike an open vehicle lane across a junction.
 for(let v=-51.5;v<=-49.05;v+=.07){
   const h=groundY(...site(338.88,v))-.042;
   assert.ok(h>.006&&h<.035);
 }
 const edge=site(338.88,-45),drive=site(339.6,-45);
 close(groundY(...edge)-groundY(...drive),.102);
 close(footLevel(edge),.144);
 assert.equal(structuralLevel(edge),0);
 let prev=0;
 for(let i=0;i<=76;i++){
   const p=site(339.36-.01*i,-45);
   const y=groundLevel(p);
   if(i)assert.ok(Math.abs(y-prev)<.012);
   prev=y
 }
 const dir=axis-Math.PI/2;
 const before=site(339.12,-45);
 assert.ok(tyreLift(...before,Math.sin(dir),Math.cos(dir))>groundY(...before)+.023)
});

test('Both Fenghua entrances have three footfalls, a smooth eye height and a continuous landing',()=>{
 assert.ok(!canWalk(frontNotice.center)&&!canWalk(frontNotice.center,true));
 const toe=127-porch.depth;
 for(const {u} of frontDoors){
   assert.ok(porches.some(([a,b])=>u>a&&u<b));
   let old=groundLevel(site(u,toe-.1));
   for(let i=-5;i<=180;i++){
     const v=toe+i*.02,p=site(u,v);
     assert.ok(canWalk(p)&&canWalk(p,true));
     const h=groundLevel(p);
     assert.ok(h>=old-1e-7&&h<=old+.008);
     old=h;
     if(i>0)close(footLevel(p),entryY*Math.min(3,Math.ceil(i*.02/porch.tread))/3);
   }
   close(old,entryY);
   assert.ok(!canRide(site(u,126.1),-axis))
 }
});

test('The hospital warning and a nearby bike can coexist on the public side of the gate',()=>{
 const zone=racks.filter(({p})=>{
   const [x,z]=hospital.local(p);
   return Math.abs(x)<7&&z>=0&&z<=6
 });
 assert.equal(zone.length,2);
 assert.ok(!canWalk(gateParts.sorting.center)&&!canWalk(gateParts.sorting.center,true));
 const p=site(277.09,-229.33),yaw=-hospital.az;
 assert.ok(canWalk(p));
 assert.ok(zone.includes(cycleAt(p,yaw)));
 assert.ok(hospitalNotice(p)?.priority);
 const {bike}=mountBike(p,yaw,cycleAt(p,yaw));
 assert.ok(bike&&hospitalNotice(bike.point));
 assert.equal(zone.filter(b=>b.away).length,1)
});

test('Near and low-power grass is rooted on the rendered slopes, with natural ground at its own datum',()=>{
 const seen=[];
 for(const {zone,kind,points:p,indices:I,delta:z} of surfaces){
   if(!(zone==='north'&&kind==='grass'||zone==='south'&&kind==='lawn'||zone==='west'&&kind==='beds'))continue;
   let n=0,min=1,max=0;
   for(let i=0;i<I.length;i+=57){
     const a=I[i],b=I[i+1],c=I[i+2];
     const x=(p[a][0]+p[b][0]+p[c][0])/3,y=(p[a][1]+p[b][1]+p[c][1])/3;
     const level=groundForBlade(mask,x,y);
     if(level<0||land.locate(x,y).h)continue;
     const h=(z[a]+z[b]+z[c])/3;
     close(earthLift(x,y),h,.00008);
     close(groundY(x,y),level+h,.00008);
     n++;min=Math.min(min,h);max=Math.max(max,h)
   }
   if(n>120)assert.ok(max-min>.05);
   if(n)seen.push(zone)
 }
 assert.ok(seen.includes('north')&&seen.includes('south'));
 const [u,v]=site(333,-57);
 for(const low of [false,true]){
   const field=neighbourhood(mask,low),n=field.select(u,v,()=>true);
   assert.ok(n>600);
   for(let i=0;i<n*4;i+=68){
     const [x,y,z]=field.roots.subarray(i,i+3);
     close(y,groundY(x,-z),.0002)
   }
 }
});

test('The two rubber strips use the Blender profile, taper off at the tips and stay within one traffic lane',()=>{
 assert.equal(cushions.length,2);
 for(const [z,h] of artwork.profile)close(humpProfile(z),h);
 for(const f of cushions){
   const end=f.units*f.unit/2;
   for(const sign of [1,-1]){
     const probe=x=>humpHeight(...f.at(sign*x,0));
     close(probe(0),.068);
     close(probe(end+.064),.068*.61);
     close(probe(end+.12),0);
     const s=land.locate(...f.at(sign*(end+.112),0));
     assert.ok(!s.h||s.side<-.26,'end on shoulder stripe')
   }
 }
});

test('On both inbound lanes, the arrow ends at the strip and the centre line is on the rider’s left',()=>{
 const arrows=roadArrows.map(([x,z,d])=>({p:at(x,z),az:az+d*Math.PI/2}));
 const {drains}=stripeRuns(land.runs,land.locate,paving.north.asphalt);
 const g=streetGeometry('arrow');
 g.computeBoundingBox();
 for(const f of cushions){
   const inbound=arrows.find(a=>Math.hypot(...f.local(a.p))<2.3);
   assert.ok(inbound);
   close(inbound.az,f.az);
   const [x,z]=f.local(inbound.p);
   close(x,0);close(z+g.boundingBox.max.z,-.32);
   const right=land.locate(...f.at(-2.56,0));
   assert.ok(Math.abs(right.side)<.08);
   assert.ok(drains.some(r=>{
     const [x,z]=f.local(r.center);
     return x<-1.8&&z>.42&&z<.7
   }));
   const p=f.at(0,-5.7);
   assert.ok(canRide(p,Math.PI-f.az));
   // The yellow centre line is drawn at z=-228.47 on the loop grid.
   const left=f.local(at(125,-228.47))[0];
   close(left,2.38);
   assert.ok(left>f.units*f.unit/2+.2)
 }
});

test('At 15–120 Hz each axle rolls up in order and the rider settles without steering or a lens kick',()=>{
 for(const f of cushions)for(const hz of [15,30,60,120])for(const dir of [1,-1]){
   const dt=1/hz,b=mountBike(f.at(0,-dir*4.7),(dir>0?Math.PI:0)-f.az,null,true).bike;
   assert.ok(b);
   b.speed=cruise;
   let lens=null,up=false,down=false,max=0;
   for(let i=0;i<hz*1.36;i++){
     pedalStep(b,dt,{throttle:1});
     const [x,z]=f.local(b.point);
     close(x,0);close(b.speed,cruise);
     if(b.grade>.052&&dir*z<0)up=true;
     if(b.grade<-.052&&dir*z>0){assert.ok(up);down=true}
     max=Math.max(max,b.height);
     assert.ok(Math.abs(b.grade)<.067);
     const v=walkLens(b.point,b.yaw,-.17,false,{bike:b,eye:1.55},lens,dt);
     close(v.tilt,-.17);
     if(lens)assert.ok(Math.abs(v.eye-lens.eye)<.034);
     lens=v
   }
   assert.ok(up&&down&&max>.074&&max<.087);
   close(b.height,.049);close(b.grade,0);
   close(b.compression,0,.0005)
 }
});

test('Borrow away from racks, roll from the road onto the lawn, park and resume on the real slope',()=>{
 const heading=-Math.PI/2-axis,p=site(341.28,-45);
 assert.ok(canRide(p,heading)&&!cycleAt(p,heading));
 const b=mountBike(p,heading,null,true).bike;
 assert.ok(b);
 let peak=0;
 for(let i=0;i<105;i++){
   pedalStep(b,1/60,{throttle:.65});
   peak=Math.max(peak,b.grade)
 }
 assert.ok(peak>.067&&peak<.105&&uv(b.point)[0]<338);
 assert.ok(b.height>.065);
 dismountBike(b);
 for(let i=0;i<120;i++)pedalStep(b,1/60);
 assert.ok(b.done&&parking.parked);
 close(parking.parked.grade,b.grade);close(parking.parked.height,b.height);
 const resumed=mountBike(b.point,b.yaw,parking.parked).bike;
 assert.ok(resumed);
 close(resumed.grade,b.grade);close(resumed.height,b.height)
});

test('Changing view cannot drop a long triangle that straddles a ground tile or change shared vertices',()=>{
 const kerb=scene.children.find(o=>o.name==='Raised pavement edges'),g=kerb.geometry;
 const source=g.index.array.slice(),p=g.attributes.position;
 const view=campusVisibility(scene);
 for(const [u,v] of [[155,113],[271,-231],[340,-45],[-47.6,-122],[-158,157]]){
   const [x,y]=site(u,v);
   view.apply(t=>Math.abs(t.x-x)<=t.a+19&&Math.abs(t.z+y)<=t.e+19);
   const active=kerb.visible?g.drawRange.count:0;
   assert.ok(active<source.length);
   const shown=new Set();
   for(let i=0;i<active;i+=3)shown.add(g.index.array[i]+','+g.index.array[i+1]+','+g.index.array[i+2]);
   for(let i=0;i<source.length;i+=3){
     const a=source[i],b=source[i+1],c=source[i+2];
     const dx=(p.getX(a)+p.getX(b)+p.getX(c))/3-x,dz=(p.getZ(a)+p.getZ(b)+p.getZ(c))/3+y;
     if(Math.max(Math.abs(dx),Math.abs(dz))<19)assert.ok(shown.has(a+','+b+','+c))
   }
   view.restore();
   assert.ok(kerb.visible)
 }
 view.apply(null);
 assert.equal(g.drawRange.count,source.length);
 assert.deepEqual(g.index.array,source);
 assert.equal(g.attributes.position,p)
});
