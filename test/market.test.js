import {body} from '../src/posture.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {PerspectiveCamera} from 'three';
import {places,xin,d2,lerpXY,match} from '../src/places.js';
import {market,marketFixtures,insideMarket,marketPart,marketNotice} from '../src/market-plan.js';
import {marketDiagram,marketVisibility} from '../src/market-view.js';
import {standing} from '../src/entrances.js';
import {approachingDoor} from '../src/closed-doors.js';
import {canWalk,routeFrom} from '../src/routes.js';
import {advance,groundLevel,footLevel,cameraCeiling,followCamera,steering,runningSpeed,walkingSpeed,marketPace} from '../src/walking.js';

const {store}=xin,{at,local}=store;
const bearing=(a,b)=>Math.atan2(b[0]-a[0],b[1]-a[1]);
const rows=[
 [[-10.56,-1.32],[-2.81,-1.32],[-2.81,-2.63],[.16,-2.63]],
 [[-10.56,-3.43],[.16,-3.43]],
 [[-10.56,-5.61],[-2.69,-5.61],[-2.69,-4.03],[.16,-4.03]],
 [[-10.56,-7.57],[.16,-7.57]]
];
const around=[[-10.56,-5.61],[-2.69,-5.61],[-2.69,-7.38],[.16,-7.38]];
const shopping=[[0,10.7],[0,1.79],[0,-.65],[.16,-7.57],[2.605,-7.57],
 [-8.78,-7.57],[-8.78,-13.28],[-10.84,-13.28],[-10.84,-8.71],[-10.56,-7.57],
 [-10.56,-3.43],[.16,-3.43],[0,-.65],[0,1.79],[0,10.7]];

// Use normal input and the distance travelled on each frame. A blocked
// frame or a slide along the wrong side of an aisle is a failed passage.
function trace(path,run,stick,fps){
 const control=steering(),points=path.map(q=>at(...q));
 let p=points[0];
 for(const b of points.slice(1)){
   let yaw=bearing(p,b);
   // A right-hand pan changes the view while the left thumb is still down.
   control.turn();
   for(let i=0;d2(p,b)>.001;i++){
     assert.ok(i<fps*12,'timed out at '+local(p));
     const pace=insideMarket(...local(p))?marketPace:1;
     const speed=(run?runningSpeed:walkingSpeed)*pace,prior=control.receipt?.speed||0;
     const dt=Math.min(1/fps,d2(p,b)/speed);
     const {point,yaw:angle}=control.drive(p,yaw,1,0,dt,run,false,stick);
     const travel=(prior+control.receipt.speed)*.5*pace*dt;
     assert.ok(travel>0&&Math.abs(d2(point,p)-travel)<.0001,'clipped at '+local(p)+' towards '+local(b));
     assert.ok(canWalk(point)&&Math.abs(groundLevel(point)-groundLevel(p))<.24);
     yaw=angle;p=point
   }
 }
}

test('The awning, route endpoint and walk start lead through the same glass opening',()=>{
 assert.equal(match('欣苑小卖部')[0].id,'L02');
 assert.ok(d2(standing.L02.pos,at(0,10.7))<.001);
 assert.ok(d2(routeFrom('L21','L02').points.at(-1),places.L02.entry)<.01);
 assert.ok(canWalk(at(.04,-.64)));
 for(let v=-1;v<6.9;v+=.1){
   const p=at(0,v);
   assert.ok(canWalk(p)&&canWalk(p,true));
   assert.ok(!approachingDoor(p,-store.az,groundLevel(p)));
   assert.ok(!marketNotice(store,p,-store.az));
   if(v<5.4)assert.equal(footLevel(p),market.level)
 }
 for(const u of [-4,-1.2,1.2,3])for(const lens of [true,false])assert.ok(!canWalk(at(u,.05),lens));
});

test('Both open glass doors keep their handles clear of the wide centre of the mat',()=>{
 for(const z of [.44,.83,1.22])for(const sign of [-1,1]){
   const panel=at(sign*(market.halfDoor+.089),z);
   for(const lens of [true,false]){
     assert.ok(!canWalk(panel,lens));
     assert.ok(canWalk(at(sign*.68,z),lens))
   }
 }
 for(const lens of [true,false])assert.ok(!canWalk(at(-1,3.6),lens));
 for(const u of [-.65,.65])trace([[u,1.92],[u,.4],[u,-.66]],true,true,18)
});

test('Follow the photographed round trip to the water, coolers and both noodle aisles, including the turn at the green wall',()=>{
 for(const path of [shopping,shopping.slice().reverse()]){
   trace(path,false,false,60);trace(path,true,true,15)
 }
 assert.equal(marketFixtures.filter(s=>s.kind==='noodles'&&s.az).length,3);
 assert.ok(market.back-market.annex>=5&&market.back-market.annex<=6);
 assert.match(marketPart(-8.78,-11),/泡面/);
 assert.match(marketPart(2.47,-7.6),/大桶水与面包/);
 assert.match(marketPart(.24,-3),/收银区/);
 assert.equal(marketPart(0,.3),undefined)
});

test('All four aisles are continuous. The third opens onto both ends of the packaged snack display',()=>{
 rows.forEach((row,j)=>assert.ok(marketPart(-6,row[0][1]).includes('第 '+(j+1)+' 道')));
 assert.match(marketPart(-2.69,-5.59),/真空包装卤味/);
 for(const path of [...rows,around,[[-10.56,-7.56],[-10.56,-1.32]]]){
   for(const dir of [path,path.slice().reverse()]){
     trace(dir,true,false,20);trace(dir,false,true,30)
   }
 }
});

test('Store map follows the shared layout and bearing and is available only inside',()=>{
 const image=marketDiagram(at(-5.8,-5.56),-store.az);
 for(const text of ['泡面区','面包','大桶水','第 1 道','第 2 道','第 3 道','第 4 道','员工通道'])assert.ok(image.includes(text));
 assert.equal(image.match(/<rect /g).length,marketFixtures.length+1);
 assert.ok(image.includes('rotate(0)'));
 assert.ok(marketDiagram(at(-8.89,-10.55),Math.PI/2-store.az).includes('rotate(90)'));
 assert.equal(marketDiagram(at(0,1.12),0),'');
 assert.equal(marketDiagram(at(-6,-10.5),0),'');
 assert.equal(marketDiagram(at(0,-1),NaN),'')
});

test('The shopper and camera cannot go through the displays. Notices only face staff access',()=>{
 for(const {kind,x,v} of marketFixtures){
   const p=at(x,v);
   for(const eye of [false,true])assert.ok(!canWalk(p,eye),kind)
 }
 const stop=advance(at(.13,-6.8),-store.az,1,0,2,true);
 assert.ok(canWalk(stop)&&local(stop)[1]>market.back+.08+body.radius-.001);
 assert.match(marketNotice(store,stop,-store.az).message,/仅限工作人员/);
 for(const angle of [null,Math.PI-store.az,Math.PI/2-store.az])assert.ok(!marketNotice(store,stop,angle));
 assert.ok(!marketNotice(store,at(-2.75,-7.66),-store.az));
 const end=advance(at(-4,-5.58),Math.PI/2-store.az,1,0,2,true);
 assert.ok(local(end)[0]<=-1.94-body.radius+.001&&local(end)[0]>-1.94-body.radius-.13)
});

test('The third-person lens clears the shelf ends, doorway, awning and low ceiling',()=>{
 for(const row of [shopping,...rows,around])for(let j=1;j<row.length;j++){
   const a=at(...row[j-1]),b=at(...row[j]);
   for(let t=0;t<1;t+=.17){
     const p=lerpXY(a,b,t);
     for(let i=0;i<8;i++){
       const cam=followCamera(p,bearing(a,b)+i*Math.PI/4,i%2?-.52:.16);
       assert.ok(canWalk(cam.pt,true));
       assert.ok(cam.y<=cameraCeiling(cam.pt)+.003&&cam.y>=groundLevel(cam.pt)+1);
       for(const k of [.2,.4,.6,.8])assert.ok(canWalk(lerpXY(p,cam.pt,k),true))
     }
   }
 }
});

test('Culling uses the camera position and field of view and restores the outside through the door',()=>{
 const isolated=marketVisibility();
 for(const aspect of [390/844,16/9,2.3]){
   const lens=new PerspectiveCamera(67,aspect,.023,3000);
   const hidden=(x,v,u,w)=>{
     const [a,b]=at(x,v),[c,d]=at(u,w);
     lens.position.set(a,2.28,-b);lens.lookAt(c,2.28,-d);return isolated(lens)
   };
   assert.equal(hidden(.04,-.64,0,-7.6),true);
   assert.equal(hidden(-6,-7.6,-10,-8),true);
   assert.equal(hidden(-8.76,-10,-8.76,-13),true);
   assert.equal(hidden(0,2,0,-8),false);
   assert.equal(hidden(-1.85,-3.4,0,0),false);
   assert.equal(hidden(.04,-7.54,0,.6),false);
   // In portrait the glass may occupy the whole view, with both jambs
   // of the entrance outside the frame. Keep the street in both windows.
   if(aspect<.5){
     assert.equal(hidden(2.74,-1.17,2.74,0),false);
     assert.equal(hidden(-2.59,-.81,-2.59,0),false)
   }
   assert.equal(hidden(-5.9,-3.45,.94,0),false);
   lens.position.y=11;
   assert.equal(isolated(lens),false)
 }
});
