import test from 'node:test';
import assert from 'node:assert/strict';
import {plazaBenches,libraryPoint,localLibrary} from '../src/library-layout.js';
import {canWalk} from '../src/routes.js';
import {advance,walkingSpeed} from '../src/walking.js';
import {at,local,libFloor,serviceSeats,interior,benches,parasols} from '../src/library-furniture.js';
import {insideLibrary,libraryAction,libraryPace,librarySpace} from '../src/library-plan.js';
import {outdoorSets,videoRoom} from '../src/video-rooms.js';
import {stand,st,standLocal,site} from '../src/north-grid.js';
import {sections,aisle,run,standLayer} from '../src/stand-plan.js';
import {dormAction} from '../src/xin3-plan.js';
import {seats,seatAt} from '../src/campus-seats.js';
import {sitDown,updateSeat,seatLens,lookAround} from '../src/seat-view.js';
import {seatSpace} from '../src/seat-space.js';

const toward=(p,q)=>Math.atan2(q[0]-p[0],q[1]-p[1]);
const norm=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1]);
const where=s=>s.area+' #'+s.id+' '+s.kind+' '+s.p;
const librarySeats=seats.filter(s=>s.area==='library');

// Test the path the user sees, including the narrow gap after pulling
// an individual chair out of a batch. Keep the original walkability
// checks: the last automatic step must still end on the original tile.
function sit(state,seat){
 assert.ok(state,'no plan '+where(seat));
 const space=seatSpace(seat);
 const dt=1/23;
 let before=state.point,draw=0,contact=false,entered=false;
 assert.ok(state.plan.duration>0&&state.plan.duration<9,where(seat));
 for(let i=0;i<215&&state.moving;i++){
   assert.ok(updateSeat(state,dt,true));
   const d=norm(state.point,before);
   assert.ok(d<.142,'jump '+d+' '+where(seat));
   assert.equal(state.point[2],seat.p[2]);
   assert.ok(state.seat===seat);
   if(state.t===0){
     const point=space.local(state.point),shift=space.local(state.chair);
     assert.ok(space.clear(point,state.plan.r-.004,shift),'obstruction '+where(seat)+' '+state.phase+' '+point);
     if(state.draw>0&&state.draw<1){
       assert.ok(state.grasp>.99&&state.hand&&state.walking,where(seat));
       contact=true
     }
   }else if(!entered){
     assert.equal(state.draw,seat.loose?1:0,where(seat));
     assert.ok(norm(before,state.plan.world(state.plan.stage))<.092,'early lowering '+where(seat));
     entered=true
   }
   if(state.t===1)assert.ok(norm(state.point,state.chair)<.00001,where(seat));
   if(!seat.loose)assert.deepEqual(state.chair,seat.p);
   before=state.point;draw=Math.max(draw,state.draw)
 }
 assert.equal(state.phase,'seated',where(seat));
 assert.ok(entered&&state.t===1&&state.draw===0&&norm(state.point,seat.p)<.00001);
 assert.equal(draw,seat.loose?1:0);
 assert.equal(contact,!!seat.loose)
}
function leave(state){
 const {seat,origin}=state;
 state.leaving=true;
 let done=false;
 for(let i=0;i<205;i++){
   const point=state.point;
   const more=updateSeat(state,1/25,false);
   assert.ok(norm(state.point,point)<.161,'return jump '+where(seat));
   if(!more){done=true;break}
 }
 assert.ok(done,'stuck '+where(seat));
 assert.ok(norm(state.point,origin)<.00001&&canWalk(state.point));
 assert.deepEqual(state.chair,seat.p);
 assert.equal(state.t,0)
}

// Flood from the lobby, not from the individual seats. No exterior
// shortcuts, no jumping over a counter and no selecting through glass.
// Each shared segment on a winning path is tested both ways in the
// actual movement integrator, not just at the path's two extremities.
for(const n of [1,2])test('Walk from the '+n+'F lobby to every library seat, sit, stand and get back',()=>{
 const width=661,k=10,layer=n===1?undefined:22;
 const cell=(x,d)=>Math.round((d+10)*k)*width+Math.round((x+33)*k);
 const point=i=>at(i%width/k-33,Math.floor(i/width)/k-10,n);
 const start=n===1?cell(5.8,5.4):cell(0,4.6);
 const pending=[start],parent=new Int32Array(width*601).fill(-1);
 const checked=new Set([start]);
 function step(i,j){
   const a=point(i),b=point(j);
   const p=advance(a,toward(a,b),1,0,.1/(walkingSpeed*libraryPace(a)),false);
   return p[2]===layer&&norm(p,b)<.0005
 }
 assert.ok(canWalk(point(start)));
 parent[start]=0;
 for(let i=0;i<pending.length;i++){
   const u=pending[i];
   for(const j of [u-1,u+1,u-width,u+width]){
     if(parent[j]!==-1)continue;
     const p=point(j);
     if(!insideLibrary(p)||!canWalk(p)){parent[j]=-2;continue}
     // The gate guides gently steer travellers toward the open lanes.
     if(n===1&&Math.abs(j%width/k-33)<7&&j<150*width&&(!step(u,j)||!step(j,u)))continue;
     parent[j]=u;pending.push(j)
   }
 }
 const targets=librarySeats.filter(s=>libFloor(s.p)===n);
 const {chairs,tables}=interior[n];
 const expected=chairs.length+tables.filter(o=>o.kind==='wing').length+
   (n===1?serviceSeats.length+3*benches.length+8*parasols.length:0);
 assert.equal(targets.length,expected);
 for(const seat of targets){
   const [x,d]=local(seat.p);
   const center=cell(x,d),cells=[];
   for(let k=-9;k<=9;k++)for(let j=-9;j<=9;j++){
     const index=center+j+k*width;
     if(parent[index]>0)cells.push(index)
   }
   cells.sort((a,b)=>norm(point(a),seat.p)-norm(point(b),seat.p));
   const hit=cells.find(i=>{
     const p=point(i),yaw=toward(p,seat.p);
     return norm(p,seat.p)<.92&&!libraryAction(p,yaw)&&seatAt(p,yaw)===seat
   });
   assert.ok(hit,'unreachable '+where(seat)+' '+[x,d]);
   for(let i=hit;!checked.has(i);i=parent[i]){
     assert.ok(step(parent[i],i)&&step(i,parent[i]),'blocked route '+local(point(i))+' to '+where(seat));
     checked.add(i)
   }
   const origin=point(hit);
   const state=sitDown(seat,origin,toward(origin,seat.p),-.16,true);
   sit(state,seat);
   const cam=seatLens(state,true,false,null,0);
   assert.ok(cam.dist>1.34&&librarySpace(cam.point,true,.11),where(seat));
   assert.ok(norm(state.point,seat.p)<.001);
   assert.equal(seatAt([origin[0],origin[1],23],state.heading),undefined);
   lookAround(state,.36,-.13,false);
   updateSeat(state,.1,false);
   const eyes=seatLens(state,false,true,cam,.1);
   assert.ok(eyes.eye>seat.floor+seat.h+.75&&eyes.eye<seat.floor+seat.h+.85);
   assert.ok(librarySpace(eyes.point,true,.07));
   leave(state)
 }
});

test('Walk both ways along every bleacher row. The lower arcade never picks seats above it',()=>{
 const found=new Set();
 for(const [left,right,first] of sections)for(let row=first;row<10;row++){
   const t=aisle+row*run+.117;
   const a=[...st(left-.81,t),standLayer],b=[...st(right+.81,t),standLayer];
   for(const [start,end] of [[a,b],[b,a]]){
     let p=start;
     const yaw=toward(start,end);
     for(let i=0;i<Math.ceil(norm(start,end)/.096);i++){
       const q=advance(p,yaw,1,0,.096/2,false,2);
       const [s,v]=standLocal(q);
       assert.ok(q[2]===standLayer&&norm(p,q)>.02&&Math.abs(v-t)<.15&&canWalk(q),'blocked '+[s,t]);
       const chair=seatAt(q,Math.PI-stand.az);
       if(chair){
         if(!found.has(chair.id)){
           const view=sitDown(chair,q,Math.PI-stand.az,-.15,true);
           sit(view,chair);leave(view)
         }
         found.add(chair.id);
         assert.equal(seatAt(q.slice(0,2),Math.PI-stand.az),undefined)
       }
       p=q;
       if(start===a?s>right+.42:s<left-.42)break
     }
   }
 }
 assert.equal(found.size,seats.filter(c=>c.area==='stand').length)
});

test('Four seats per Fenghua patio table with one continuous clear aisle along the windows',()=>{
 const apron=seats.filter(s=>s.area==='apron');
 assert.equal(apron.length,4*outdoorSets.length);
 for(const [u,v] of outdoorSets){
   const group=apron.filter(s=>norm(s.p,site(u,v))<.76);
   assert.equal(group.length,4);
   for(const s of group){
     const p=site(u,126.497);
     const a=toward(p,s.p);
     const nearest=seatAt(p,a);
     assert.ok(canWalk(p)&&nearest?.area==='apron');
     assert.equal(videoRoom(p),undefined);
     const other=site(u,127.316);
     assert.equal(videoRoom(other),'feng');
     assert.notEqual(seatAt(other,toward(other,s.p))?.area,'apron')
   }
 }
 for(const [l,r] of [[130,136.7],[147,152.8],[157.93,163.62],[174,186]]){
   for(let u=l;u<r;u+=.08)assert.ok(canWalk(site(u,126.484)),u+' by the glass')
 }
});

test('Stone benches at the library entrance always seat on the approached long edge',()=>{
 const slabSeats=seats.filter(s=>s.area==='plaza');
 assert.equal(plazaBenches.length,2);
 for(const b of plazaBenches){
   const {x,z,w,h}=b;
   assert.equal(slabSeats.filter(s=>s.owner===b).length,10);
   for(const side of [-1,1])for(const t of [-w/2,-1.23,-.66,0,.61,1.23,w/2]){
     const p=libraryPoint(x+t,z+side*.785);
     assert.ok(canWalk(p));
     const yaw=toward(p,libraryPoint(x+t,z));
     for(const look of [yaw,yaw+1.36,yaw+Math.PI]){
       const s=seatAt(p,look);
       assert.equal(s?.owner,b);
       assert.equal(s.h,h);
       assert.ok(Math.cos(s.yaw-yaw)<-.999);
       const space=seatSpace(s);
       assert.ok(Math.abs(space.local(p)[0])<=.336);
       if(look!==yaw)continue;
       const state=sitDown(s,p,yaw,-.19,true);
       for(const frame of state.plan.frames){
         const v=localLibrary(state.plan.world(frame.p))[1];
         assert.ok((v-z)*side>-.001,'crossed the slab');
       }
       sit(state,s);
       assert.ok(Math.cos(state.yaw-yaw)<-.999);
       assert.ok(seatLens(state,true,false,null,0).dist>1.32);
       leave(state)
     }
   }
 }
});

test('Every other seat has an unblocked standing approach and a third person camera',()=>{
 for(const s of seats){
   if(s.area==='library'||s.area==='stand')continue;
   let point;
   outer:for(const d of [.52,.62,.71,.83,.97,1.06,1.145]){
     for(let j=0;j<48;j++){
       const y=s.yaw+Math.PI*j/24;
       const p=[s.p[0]+d*Math.sin(y),s.p[1]+d*Math.cos(y),...s.p.slice(2)];
       const a=toward(p,s.p);
       if(canWalk(p)&&!dormAction(p,a)&&seatAt(p,a)===s){point=p;break outer}
     }
   }
   assert.ok(point,where(s));
   const view=sitDown(s,point,toward(point,s.p),-.15,true);
   sit(view,s);
   assert.ok(seatLens(view,true,false,null,0).dist>1.32,where(s));
   leave(view)
 }
});
