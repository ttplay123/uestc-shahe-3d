import {body} from '../src/posture.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {data,places,d2,lerpXY,xin,match} from '../src/places.js';
import {canWalk,routeFrom,sampleRoute,turns,contains} from '../src/routes.js';
import {advance,groundLevel,footLevel,runningSpeed,walkingSpeed,followCamera,cameraCeiling,stickAxes,steering} from '../src/walking.js';
import {gui,guiLocal,alongGui as at,nearGuiFlight,guiFlights,guiZone,guiNotice,alleyCabinet,buffet,buffetPier,buffetEdge,buffetRuns,endStalls,bakery,returnDesk,trayCart,inAlley,inGui,fixtures,guiSeats} from '../src/gui.js';
import {serving} from '../src/gui-counters.js';
import {tunnelLocal} from '../src/passage.js';
import {surface,bridgeZ,guiSteps,local,bridge} from '../src/crossings.js';
import {closedDoors,approachingDoor} from '../src/closed-doors.js';
import {utilityDoor,backFence,endEntries,plantFront,cycadsByTank,palms,hedges,corridor,parkedCars,gardenEdge} from '../src/xin-layout.js';
import diningArt from '../src/art/gui-signs.json' with {type:'json'};

const {gate,club,one,two,guiFront:{roadside:r,streetLimit}}=xin;
const {nodes}=data.network;
const near=(a,b,epsilon=.004)=>assert.ok(Math.abs(a-b)<=epsilon,a+' vs '+b);
const aim=(a,b)=>Math.atan2(b[0]-a[0],b[1]-a[1]);
function run(a,b,fast=true){
 return advance(surface(a),aim(a,b),1,0,d2(a,b)/(fast?runningSpeed:walkingSpeed),fast)
}
function walkBoth(points){
 for(const fast of [true,false])for(const path of [points,points.toReversed()]){
   let p=surface(path[0]);assert.ok(canWalk(p));
   for(const target of path.slice(1)){
     const q=run(p,target,fast);
     assert.ok(d2(q,target)<.01,'blocked '+p+' to '+target+' at '+q);
     assert.ok(canWalk(q));p=q
   }
 }
}
function solid(p){
 assert.ok(!canWalk(p),'walker crossed '+p);
 assert.ok(!canWalk(p,true),'camera crossed '+p)
}

test('Both stair approaches stop on the ground floor and name the closed second floor',()=>{
 for(const [i,[a,b]] of [[at(2.48),at(2.48,8.74)],[at(7.45,-18.39),at(14.51,-18.39)]].entries()){
   assert.equal(nearGuiFlight(a),undefined);solid(b);
   for(const fast of [false,true]){
     const p=run(a,b,fast),flight=nearGuiFlight(p);
     assert.ok(inGui(p));assert.equal(flight,guiFlights[i]);
     assert.equal(flight.message,'桂苑二楼暂未开放');
     near(groundLevel(p),gui.level);near(footLevel(p),gui.level);
     const camera=followCamera(p,aim(a,b),.04);
     assert.ok(canWalk(camera.pt,true)&&camera.y<cameraCeiling(camera.pt));
     assert.ok(!nearGuiFlight(run(p,a,fast)))
   }
 }
 // Passing through the central aisle or leaving by any exit has no warning.
 for(let t=-1;t<gui.length+.9;t+=.22)assert.equal(nearGuiFlight(at(t)),undefined);
 for(let x=-23;x<=0;x+=.24)assert.equal(nearGuiFlight(at(gui.sideT,x)),undefined)
});

test('The central cross-aisle reaches the return desk and the side door, with a loop around the blue seats',()=>{
 const {sideT:t,sideX:x}=gui;
 walkBoth([at(-7.15),at(t),at(t,x),at(t,x-2.08),at(-11.26,x-2.08)]);
 walkBoth([at(t),at(9.85),at(9.85,18.18),at(20.41,18.18),at(20.41),at(9.85)]);
 walkBoth([at(7.45,-16.73),at(7.45,-1.61),at(15.4,-1.61),at(22.11)]);
 assert.ok(guiSeats.some(([,x,c])=>x>0&&c)&&guiSeats.some(([,x,c])=>x<0&&!c));
 for(const f of fixtures)solid(at(f.t,f.x));
 const location=kind=>fixtures.find(f=>f.kind===kind);
 assert.ok(location('bakery').x<0&&location('escalator').x>0);
 assert.ok(location('return').t<t&&location('sideSteps').t>t)
});

test('Seated view towards the return desk, space to queue at the bakery, and two clear cross aisles',()=>{
 const nearSeats=guiSeats.filter(([t,x])=>t<gui.sideT&&x<0);
 assert.equal(nearSeats.length,9);
 assert.ok(nearSeats.some(([t,x])=>Math.abs(x-bakery.x)<1&&t>bakery.t));
 assert.ok(nearSeats.some(([t,x])=>x< -15&&t<5));
 for(const [t,x,blue] of nearSeats){
   assert.equal(blue,false);solid(at(t,x));
   for(const [u,v] of guiSeats){
     if(t!==u||x!==v)assert.ok(Math.abs(u-t)>1.58||Math.abs(v-x)>1.76)
   }
 }
 walkBoth([at(4.06),at(4.06,-9.65),at(7.45,-9.65),at(7.45,-17.32),at(3.57,-17.32)]);
 for(const t of [7.06,7.45,7.85])walkBoth([at(t),at(t,gui.sideX-2.08)])
});

test('The pastry-side tables can see every letter on the return sign, with room to reach the cart',()=>{
 const boxes=[],panels={};
 serving({
   draw:f=>(u,v,y,w,h,d)=>boxes.push({f,u,v,y,w,h,d}),
   sign:(f,u,v,y,w,h,k)=>{panels[k]={f,u,v,y,w,h}},rod(){}
 });
 const desk=returnDesk,cart=trayCart;
 near(cart.t-cart.span/2,bakery.wall);
 near(cart.t+cart.span/2,desk.t-desk.span/2);
 assert.ok(desk.t+desk.span/2<gui.sideT-1.39);
 for(const k of ['return','returnBase','returnFront'])assert.ok(panels[k]&&diningArt[k]);
 const s=panels.return;
 // Check the five glyphs against actual model boxes. The old partition
 // overlapped the first one even when the aisle itself was unobstructed.
 for(const eye of [at(5.41,-9.645),at(7.475,-13.36)])for(const i of [-2,-1,0,1,2]){
   const target=s.f.at(s.u+i*s.w*.202,s.v);
   for(const b of boxes){
     if(b.y+b.h/2<gui.level+1.58||b.y-b.h/2>s.y+.25)continue;
     const [a,c]=b.f.local(eye),[e,g]=b.f.local(target);
     let lo=0,hi=1;
     for(const [start,end,mid,size] of [[a,e,b.u,b.w],[c,g,b.v,b.d],[gui.level+1.58,s.y+.25,b.y,b.h]]){
       if(Math.abs(end-start)<1e-7){
         if(Math.abs(start-mid)>size/2)lo=2;
         continue
       }
       const p=(mid-size/2-start)/(end-start),q=(mid+size/2-start)/(end-start);
       lo=Math.max(lo,Math.min(p,q));hi=Math.min(hi,Math.max(p,q))
     }
     assert.ok(lo>hi,'return sign character '+(i+3)+' is behind a partition')
   }
 }
 solid(at(cart.t,cart.x+.66));
 walkBoth([at(2.88,-17.32),at(7.45,-17.32),at(7.45,gui.sideX-2.09)])
});

test('Sloping buffet meets the last window. The full service aisle can be walked in both directions',()=>{
 assert.equal(buffetRuns.length,2);assert.ok(buffet.back>buffet.t+1.4);
 assert.deepEqual(endStalls.map(([key])=>key),['sichuan','noodle','roast','rice','set']);
 const [straight,diagonal]=buffetRuns;
 assert.ok(d2(straight.f.at(straight.w/2,.675),diagonal.f.at(-diagonal.w/2,.675))<.001);
 for(let x=buffet.start+.09;x<buffet.end;x+=.11){
   solid(at(buffetEdge(x)+.27,x));
   // The perpendicular Sichuan window occupies the last half-metre
   // of the aisle at the inside corner, even on the diner side.
   const queue=at(buffetEdge(x)-.76,x);
   if(x<19.5-body.radius-.04)assert.ok(canWalk(queue));
   if(x>19.5-body.radius+.04)assert.ok(!canWalk(queue))
 }
 walkBoth([at(20.37),at(20.37,buffet.bend),at(buffetEdge(18.2)-1.05,18.2),at(9.8,18.2),at(9.8)])
});

test('The last self-service bay meets the tiled corner and both blue plaques have their own artwork',()=>{
 const {x,t,w,d}=buffetPier;
 for(const p of [buffetRuns[1].f.at(buffetRuns[1].w/2,.675),at(buffet.back,19.55)]){
   const [u,v]=guiLocal(p);
   assert.ok(Math.abs(t-u)<d/2&&Math.abs(x-v)<w/2);
   solid(p)
 }
 assert.ok(canWalk(at(buffetEdge(18.33)-.85,18.33)));
 assert.ok(diningArt.buffetIn&&diningArt.buffetOut);
 assert.notDeepEqual(diningArt.buffetIn,diningArt.buffetOut);
 for(const key of ['自选区入口','自选区出口','自由搭配','四川蘸水菜'])assert.equal(match(key)[0].id,'B09')
});

test('Room beyond the street door for the turn onto the bridge and the return, with a solid far boundary',()=>{
 const stair=guiSteps,foot=stair.at(stair.end,0);
 assert.ok(streetLimit-r.local(foot)[0]>10);
 assert.ok(local(stair,r.at(streetLimit,9.18))[0]>stair.len+7);
 for(const v of [4.12,5.04,6.31,7.7,9.28,10.72]){
   const stop=run(r.at(1.27,v),r.at(16,v));
   assert.ok(r.local(stop)[0]>streetLimit-.65&&r.local(stop)[0]<streetLimit);
   assert.match(guiNotice(stop,aim(r.center,r.at(14,0))).message,/欣苑大门/);
   assert.equal(guiNotice(stop,aim(stop,r.at(0,v))),undefined)
 }
 for(const offset of [-1,0,1]){
   walkBoth([r.at(0,1),r.at(0,4.78),r.at(2.92,5.33),stair.at(stair.len+1.94,offset),stair.at(stair.end+1,offset),stair.at(stair.top+.1,offset)]);
   walkBoth([r.at(streetLimit-1.15,9.27),stair.at(stair.end+1,offset),stair.at(stair.top+.1,offset)])
 }
 for(const fast of [false,true])for(const v of [4.1,4.56,5.04,6]){
   const dest=stair.at(stair.end-1.63,0);
   const p=run(r.at(1.14,v),dest,fast);
   const [u,across]=local(stair,p);
   assert.ok(u<stair.end&&Math.abs(across)<1.32,'early turn stopped at '+[u,across]);
   assert.ok(canWalk(p)&&groundLevel(p)>0&&groundLevel(p)<bridge.rise)
 }
 for(const ids of [['L11','T02'],['T02','L11']])walkBoth(routeFrom(...ids).points)
});

test('Exit through the side curtain. The opposite wall and five-metre dead end are solid and the left connects to the shop',()=>{
 const t=gui.sideT,x=gui.sideX-2.08;
 assert.equal(match('桂苑侧门')[0].id,'L21');
 const lane=at(t,x);assert.ok(inAlley(lane));assert.match(guiZone(lane),/侧门/);
 const across=run(at(t,-17),at(t,-36)),right=run(lane,at(23,x));
 // Stop at the front of the cabinet. Past it, the plaster wall itself
 // must also be solid all the way to the blind end.
 const wall=run(at(9.72,x),at(9.72,-33));
 assert.ok(guiLocal(wall)[1]>gui.alleyWall&&guiLocal(wall)[1]<gui.alleyWall+1.2);
 const front=alleyCabinet.x+alleyCabinet.d/2;
 assert.ok(guiLocal(across)[1]>front+body.street-.001&&guiLocal(across)[1]<front+body.street+.16);
 solid(at(alleyCabinet.t,alleyCabinet.x));
 solid(at(7.182,gui.alleyWall+.561));
 assert.ok(guiLocal(right)[0]>t+4&&guiLocal(right)[0]<t+5);
 assert.match(guiZone(right),/不通/);assert.match(guiZone(at(-2,x)),/热泵/);
 for(let u=1.55;u<=12.28;u+=.23)solid(at(u,gui.alleyWall+.16));
 for(const p of [at(-2.39,-26.71),at(5.26,-23.78),at(2.344,-23.74),at(-6.19,-30.78)])solid(p);
 const trip=routeFrom('L21','L02');assert.ok(trip.length<65);
 assert.ok(turns(trip).some(s=>s.text.includes('热泵')));
 assert.ok(turns(trip).some(s=>s.text.includes('蓝色雨棚')));
 walkBoth(trip.points);
 for(const id of ['B09','L11'])walkBoth(routeFrom('L21',id).points)
});

test('The street door is bounded on the left. The tactile strip on the right stays above the underpass both ways',()=>{
 const left=run(r.at(0,5.04),r.at(19,5.04));
 assert.ok(r.local(left)[0]>streetLimit-body.street-.16&&r.local(left)[0]<=streetLimit-body.street+.001);
 walkBoth([r.at(0,.05),r.at(0,5.04),r.at(-48.5,5.04)]);
 for(const [a,b] of [['G04','L11'],['L11','G04']]){
   const trip=routeFrom(a,b);
   assert.ok(!trip.segments.some(s=>s.kind==='guiHall'||s.kind==='bridgeSteps'||s.tunnel));
   assert.ok(trip.segments.some(s=>s.kind==='guiWalk'));
   assert.ok(trip.segments.some(s=>s.kind===(a==='L11'?'gateIn':'gateOut')));
   let over=0;
   for(let d=0;d<trip.length;d+=.23){
     const {p,angle}=sampleRoute(trip,d);
     assert.ok(canWalk(p));near(groundLevel(p),0);near(footLevel(p),0);
     if(Math.abs(tunnelLocal(p)[1])<1.52){
       over++;assert.equal(p[2],1);near(bridgeZ(p),0);
       const under=p.slice(0,2);assert.ok(groundLevel(under)<-1);
       const arm=followCamera(p,angle,.02);assert.ok(arm.y>1&&canWalk(arm.pt,true))
     }
   }
   assert.ok(over>=9);
   walkBoth(trip.points)
 }
});

test('Approach notices point back to the courtyard and never fire while following the wall',()=>{
 const t=gui.sideT,x=gui.sideX-2.08;
 for(const [p,ahead,away,along,msg] of [
   [at(t,x),at(t,x-5),at(t,x+5),at(t-5,x),/左转经过热泵/],
   [at(t+3.56,x),at(t+6,x),at(t,x),at(t+3.56,x-2),/前方不通/],
   [r.at(streetLimit-.9,5),r.at(streetLimit+2,5),r.at(0,5),r.at(streetLimit-.9,7),/沿盲道往回可到欣苑大门/]
 ]){
   assert.ok(canWalk(p));
   assert.match(guiNotice(p,aim(p,ahead)).message,msg);
   for(const dir of [aim(p,away),aim(p,along),null])assert.equal(guiNotice(p,dir),undefined)
 }
 for(const [i,p] of [at(2.48,1.98),at(10.05,-18.39)].entries())assert.equal(guiNotice(p,null),guiFlights[i])
});

test('Keyboard and lightly drifting touch gestures use the same line through the side door and street',()=>{
 for(const [a,b] of [[at(7.45),at(7.45,-22.1)],[at(7.45,-22.1),at(-11.68,-22.1)],[r.at(-1,5.04),r.at(-48.5,5.04)]]){
   for(const hz of [15,60])for(const fast of [true,false])for(const touch of [false,true]){
     const control=steering(),speed=fast?runningSpeed:walkingSpeed;
     const n=Math.ceil(d2(a,b)*hz/speed)+hz;
     let p=surface(a),yaw=aim(a,b);
     for(let i=0;i<n&&d2(p,b)>.001;i++){
       const dt=Math.min(1/hz,d2(p,b)/speed);
       const [x,z]=touch?stickAxes(i%2?6:-4,-39,31.5):[0,-1];
       const state=control.drive(p,yaw,-z,x,dt,fast,false,touch);
       p=state.point;yaw=state.yaw;
       if(i%12===0){
         const camera=followCamera(p,yaw,.045);
         assert.ok(canWalk(camera.pt,true)&&camera.y<=cameraCeiling(camera.pt)+.002)
       }
     }
     near(d2(p,b),0)
   }
 }
});

test('Facing dorm entrances, end doors and both doors by the activity room have visible, reachable thresholds',()=>{
 assert.ok(Math.cos(one.az-two.az)<-.999);
 assert.ok(one.local(two.center)[1]>7&&two.local(one.center)[1]>7);
 assert.equal(match('欣苑活动室')[0].id,'L20');assert.equal(match('员工公寓')[0].id,'B16');
 assert.ok(contains(places.L20.xy,xin.clubRing));assert.ok(!contains(places.B16.xy,xin.clubRing));
 assert.ok(xin.staffParts.some(p=>contains(places.B16.xy,p.ring)));
 for(const [f,id,h] of [[one,'B10',.64],[two,'B07',.64],[club,'L20',.31],[utilityDoor,'L20',.31],...endEntries.map(e=>[e.face,e.id,.149])]){
   const p=run(f.at(0,4.36),f.at(0,-2.33)),z=groundLevel(p);
   near(z,h);near(footLevel(p),h);
   assert.equal(approachingDoor(p,-f.az,z)?.id,id);
   assert.equal(approachingDoor(p,Math.PI-f.az,z),undefined)
 }
 for(const u of [0,1.88,1.99,3.08,4.29])near(groundLevel(club.at(u,1.51)),.31);
 assert.ok(closedDoors.some(d=>d.id==='B16'));
 walkBoth(routeFrom('B10','B07').points);
 walkBoth(routeFrom('B12','L20').points);
 walkBoth(routeFrom('L20','L06').points);
 for(const p of [plantFront.center,corridor.at(0,1.37),...palms.map(a=>club.at(...a)),...cycadsByTank.map(a=>club.at(...a)),...hedges.map(a=>xin.reform.at(...a))])solid(p);
 for(const [x,v,X,V] of backFence)for(let i=0;i<=12;i++)solid(lerpXY(club.at(x,v),club.at(X,V),i/12));
 for(const {u,v} of parkedCars)solid(gardenEdge.at(u,v));
 for(let i=8;i<=38;i+=.45)assert.ok(canWalk(gate.at(.3,i)))
});
