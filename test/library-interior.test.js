import {test} from 'node:test';
import assert from 'node:assert/strict';
import {L,rearGate,sides,wet,library,at,local,base,interior,libFloor,room,cornerRoom,queue} from '../src/library-furniture.js';
import {walls,passage,wcDoor} from '../src/library-walls.js';
import {insideLibrary,librarySpace,libraryAction,useLibraryAction,animateLibrary,resetLibrary,wcPanels,
  libraryLocation,libraryNotice} from '../src/library-plan.js';
import {canWalk,cycleSpace} from '../src/routes.js';
import {advance,groundLevel,footLevel,walkingSpeed,cameraCeiling,indoorAxis} from '../src/walking.js';
import {walkLens} from '../src/walk-lens.js';
import {body} from '../src/posture.js';
import {mountBike,dismountBike,pedalStep,cycleAt,canRide} from '../src/cycling.js';
import {parking} from '../src/bike-parking.js';
import {rearBikes} from '../src/library-layout.js';
import {siteLocal,rearFlags,bikePad,apronPaving} from '../src/worksite.js';
import {libraryDiagram} from '../src/library-map.js';
import {libraryAreas} from '../src/library-design.js';
import {distantLibrary} from '../src/library-far.js';
import {shutter} from '../src/library-entrance.js';
import {unpackLibrary} from '../src/library-mesh.js';
import {libraryMesh} from '../scripts/library-pack.mjs';

const close=(p,q,eps=1e-5)=>assert.ok(Math.abs(p-q)<=eps,p+' vs '+q);
const show=p=>[...local(p),libFloor(p)].map(v=>+v.toFixed(3)).join(', ');
const yaw=(dx,dd)=>Math.atan2(dx,dd)-library.az;
// Exercise the production movement integrator, including layer selection,
// guided entry, sliding, the actual body radius, and discrete tread heights.
function walk(start,path,{running=false,step=.049,observe}={}){
 let p=at(...start);
 assert.ok(canWalk(p),'invalid start '+show(p));
 for(const [x,d,n=libFloor(p)] of path){
   let prev=Infinity;
   for(let k=0;k<1600;k++){
     const [u,v]=local(p),m=Math.hypot(x-u,d-v);
     if(m<.038||prev-m<1e-6)break;
     const dir=yaw(x-u,d-v),dt=Math.min(step,m/(running?4.48:walkingSpeed));
     const q=advance(p,dir,1,0,dt,running);
     assert.ok(canWalk(q),'illegal '+show(q));
     if(insideLibrary(q))assert.ok(Math.abs(groundLevel(q)-groundLevel(p))<.182,show(q));
     observe?.(q,p,dir,dt);
     prev=m;p=q
   }
   const [u,v]=local(p);
   assert.ok(Math.hypot(u-x,v-d)<.114&&n===libFloor(p),'expected '+[x,d,n]+' from '+start+' reached '+show(p))
 }
 return p
}
const stride=(p,dx,dd,dt=1.27)=>advance(p,yaw(dx,dd),1,0,dt,true);

test('A58 local axes and upper storeys survive world and shared-view round trips',()=>{
 for(const [x,d,n] of [[-32.55,47.15,1],[31.01,-8.52,2],[19.48,42.12,3],[-31.17,43.68,4]]){
   const p=at(x,d,n),[a,b]=local(p);
   close(x,a);close(d,b);assert.equal(libFloor(p),n);
   assert.equal(p[2],n>1?n+20:undefined);
   assert.ok(insideLibrary(p))
 }
 assert.equal(librarySpace([0,0]),undefined);
 assert.equal(librarySpace([0,0,22]),false);
 assert.equal(librarySpace(at(22,25,4)),false);
 assert.equal(librarySpace(at(-22,25,3)),false);
 assert.equal(librarySpace(at(0,2,3)),false);
 assert.equal(librarySpace(at(0,5,4)),false);
 assert.equal(librarySpace(at(0,3.941,1)),false); // front counter
 assert.equal(librarySpace(at(0,6.18,1)),true) // behind the desk, between the chairs
});
test('Front steps, two pairs of gates, guided approach and full return via the opposite side',()=>{
 for(const s of sides)for(const lane of [4.63,5.22,5.81]){
   const x=lane*s;
   const p=walk([x,-7.24],[[x,-2.193],[x,4.59],[x,8.771],[0,9.22],[-x,8.771],[-x,4.59],[-x,-3.31],[-x,-7.24]],{running:lane===5.22});
   assert.equal(insideLibrary(p),false)
 }
 for(const x of [-6.4,-5.22,-4.04,4.04,5.22,6.4])assert.equal(canWalk(at(x,L.portal)),false);
 for(const x of [0,1.04,-1.43,8.28,10.64,-14.131]){
   const out=stride(at(x,-2.934),0,1);
   assert.ok(!insideLibrary(out),'should stop at fixed frontage '+show(out))
 }
 const note=libraryNotice(at(0,1.12),yaw(0,-1));
 assert.match(note.message,/玻璃门常闭/)
});
test('The other side of the entrance barriers stays reachable past the sign and turntable in either direction',()=>{
 for(const s of sides){
   const path=[[4.63,3.557],[3.692,3.557],[3.422,3.088],[3.187,2.748],[2.751,2.392],[2.352,1.322],[1.08,1.058],[0,1.263]];
   const both=path.slice(0,-1).reverse().map(([x,d])=>[-x*s,d]);
   walk([4.63*s,4.11],[...path.map(([x,d])=>[s*x,d]),...both,[-s*4.63,4.11]]);
   assert.ok(!canWalk(at(s*3.653,2.247)));
   assert.ok(!canWalk(at(s*2.732,3.248)))
 }
 assert.ok(!canWalk(at(1.481,2.036)));
 assert.ok(!canWalk(at(0,-.382)))
});
test('The left and right reading wings keep different desk axes, every chair faces its own table',()=>{
 for(const n of [1,2]){
   const {desks,chairs}=interior[n];
   assert.ok(chairs.length>100);
   for(const {x,d,az,id} of chairs){
     const t=desks[id];
     // Blender fronts point along local +Y. The ray of sight must strike
     // the seat's own edge, including the end seats on the square tables.
     const fx=-Math.sin(az),fd=Math.cos(az);
     const dx=t.x-x,dd=t.d-d,reach=dx*fx+dd*fd;
     const half=Math.abs(fx)*t.w/2+Math.abs(fd)*t.b/2;
     assert.ok(reach>half+.1&&reach<half+.35,'seat pitch '+n+'F '+[x,d,t.kind]);
     assert.ok(Math.abs(dx*fd-dd*fx)<(t.w+t.b)*.5-half,'seat points beyond the corner');
     if(t.kind!=='square')close(Math.abs(fd),Math.abs(Math.cos(t.az)));
     assert.ok(!canWalk(at(x,d,n)))
   }
 }
 assert.equal(interior[1].booths.length,3);
 assert.equal(walls[1].filter(w=>w.kind==='discussion').length,1);
 assert.ok(walls[1].filter(w=>w.kind==='booth'||w.kind==='discussion').every(w=>w.x>0));
 for(const s of sides){
   assert.equal(interior[1].shelves.filter(o=>o.kind==='compact'&&o.s===s).length,26);
   assert.equal(interior[2].shelves.filter(o=>o.kind==='open'&&o.s===s).length,5)
 }
});
test('V04 square tables, P59 paired tables and the two rows outside the carrels stay distinct',()=>{
 const {desks,chairs}=interior[1];
 const type=k=>desks.filter(t=>t.kind===k);
 assert.equal(type('square').length,12);
 for(const t of type('square')){
   close(t.w,t.b);
   assert.ok(t.x>0);
   const seats=chairs.filter(c=>c.id===t.id);
   assert.ok(seats.length>=2&&seats.length<=4);
   assert.equal(new Set(seats.map(c=>c.az)).size,seats.length);
 }
 for(const t of type('history')){
   assert.ok(t.x<0&&t.b>t.w);
   for(const s of sides)assert.equal(chairs.filter(c=>c.id===t.id&&Math.sign(c.x-t.x)===s).length,4)
 }
 const last=type('pair');
 assert.equal(last.length,3);
 assert.ok(last.every(t=>t.b>t.w&&t.seats===2));
 assert.equal(last.filter(t=>t.d<7.9).length,2);
 assert.equal(last.filter(t=>t.d>7.9).length,1);
 assert.ok(last.every(t=>t.d<7.9||t.x>26));
 // V04: the wall chairs can be pulled out a little. There is no
 // second circulation aisle between their backs and the exhibit.
 const near=type('square').filter(t=>t.d<7);
 assert.equal(near.length,6);
 for(const t of near){
   const c=chairs.find(q=>q.id===t.id&&q.az===0);
   const gap=c.d-.255-room.wall-.184;
   assert.ok(gap>.18&&gap<.38);
   assert.equal(canWalk(at(c.x,room.wall+.422)),false)
 }
 walk([8.992,7.334],[[22.625,7.334],[22.625,7.953],[23.097,9.882],[23.097,13.347]]);
});
test('Three glazed carrels have desks against a side wall and both chairs face into the desktop',()=>{
 const {desks,chairs,booths}=interior[1];
 const bays=desks.filter(o=>o.kind==='sideDesk');
 assert.equal(bays.length,3);
 assert.equal(walls[1].filter(w=>w.kind==='boothLeaf').length,3);
 for(const [i,d] of booths.entries()){
   const t=bays[i],seats=chairs.filter(c=>c.id===t.id);
   assert.ok(t.w>2*t.b&&t.x-t.w/2>room.glass);
   close(t.d+t.b/2,d+1.24-.029,.03);
   assert.equal(seats.length,2);
   assert.ok(seats[0].x<t.x&&seats[1].x>t.x);
   for(const c of seats){
     assert.ok(c.d<t.d-t.b*.5);close(Math.cos(c.az),1)
   }
   assert.ok(!canWalk(at(29.95,d-.489)));
   const path=[[28.639,d-.17],[29.665,d-.17],[30.573,d-.17],[30.916,d-.413],[31.346,d-.413]];
   walk([28.639,7.846],[...path,...path.slice(0,-1).reverse(),[28.639,7.846]])
 }
});
test('Both entrance lounges can be traversed past the display and back without leaking outdoors',()=>{
 const {tables,chairs,shelves}=interior[1];
 assert.equal(tables.filter(t=>t.kind==='display').length,2);
 assert.equal(tables.filter(t=>t.kind==='tea').length,10);
 assert.equal(tables.filter(t=>t.kind==='wing').length,24);
 assert.ok(chairs.some(t=>t.kind==='stool'&&t.d<0));
 assert.ok(shelves.some(t=>t.kind==='periodicals'&&t.x<0));
 assert.ok(!canWalk(at(queue[0],queue[1])));
 for(const s of sides){
   const path=[[5.805,3.612],[7.112,2.885],[9.46,2.885],[16.876,2.885],[25.279,2.885],
     [25.38,1.719],[25.38,-.837]].map(([x,d])=>[x*s,d]);
   const start=[5.805*s,2.155];
   for(const running of [true,false])walk(start,[...path,...path.slice(0,-1).reverse(),start],{running});
   assert.match(libraryLocation(at(24.347*s,2.592)),/休息区/);
   for(const d of [-.91,.52,2.86])assert.ok(!canWalk(at(room.end*s,d)));
   for(const x of [19,21,24,25.54])assert.ok(!canWalk(at(s*x,room.alcove)));
   // Enough clearance for the 54.6 cm avatar plus walking tolerance.
   for(let u=7.03;u<25.33;u+=.083)for(const d of [2.773,3.042])assert.ok(canWalk(at(s*u,d)),[s*u,d].join());
 }
});
test('The two upper banks have opposite lengths from each doorway, six vs three seats per side',()=>{
 const {desks,chairs,shelves}=interior[2];
 const upper=desks.filter(o=>o.bank);
 assert.ok(upper.length>20);
 for(const t of upper){
   const seating=chairs.filter(c=>c.id===t.id);
   for(const s of sides)assert.equal(seating.filter(c=>Math.sign(c.x-t.x)===s).length,t.seats);
   if(t.bank==='window'||t.x<0||t.bank==='short'){
     assert.equal(t.kind,'study');assert.ok(seating.every(c=>c.kind==='grey'))
   }else assert.ok(t.kind==='joined'&&seating.every(c=>c.kind==='slat'));
   if(t.bank==='window')continue;
   assert.ok(t.b>t.w);
   const long=t.bank==='long';
   assert.equal(t.seats,long?6:3);close(t.b,long?2*room.short:room.short);
   assert.ok(long?t.d-t.b/2>room.aisle+.97:t.d+t.b/2<room.aisle-.97);
 }
 assert.equal(walls[2].filter(w=>w.kind==='cornerGlass').length,1);
 assert.ok(walls[2].every(w=>w.kind!=='cubicle'));
 assert.ok(!canWalk(at(-8,1.8,2)));
 assert.ok(canWalk(at(8,1.8,2)));
 assert.ok(cornerRoom.back<room.aisle-room.sideDoor/2);
 assert.ok(canWalk(at(-10.6,8,2)));
 for(const s of sides){
   const end=shelves.find(q=>q.kind==='end'&&Math.sign(q.x)===s);
   assert.ok(Math.abs(end.d-room.aisle)<end.b*.5);
   // Aisle, nearer return around the shelf, then the light steel tables.
   const path=[[0,room.aisle],[21.659*s,room.aisle],[23.24*s,2.885],[25.668*s,2.885],
     [25.668*s,-2.036],[25.475*s,-3.518],[29.067*s,-3.518],[31.413*s,-3.518],[31.413*s,-7.45]];
   walk([0,10.344,2],[...path,...path.slice(0,-1).reverse(),[0,10.344]],{running:s>0});
   for(let u=0;u<23.45;u+=.073)for(const d of [room.aisle-.667,room.aisle+.667])
     assert.ok(canWalk(at(u*s,d,2)),[u*s,d].join())
 }
});
test('Each reading seat, tea group and stool can be approached from the hall with the actual player radius',()=>{
 // Flood only the two reading floors. Starting beyond the turnstiles on
 // 1F and inside the central hall on 2F rules out detours via the garden.
 for(const n of [1,2]){
   const unit=.08,W=801,H=271,cells=new Uint8Array(W*H);
   const index=(x,d)=>Math.round(x/unit)+400+(Math.round(d/unit)+120)*W;
   for(let row=0;row<H;row++)for(let col=0;col<W;col++){
     const p=at((col-400)*unit,(row-120)*unit,n);
     if(librarySpace(p)===true)cells[row*W+col]=1
   }
   const flood=[n===1?index(5.8,4.6):index(0,4.6)];
   assert.equal(cells[flood[0]],1);
   cells[flood[0]]=2;
   for(let j=0;j<flood.length;j++)for(const shift of [-1,1,W,-W]){
     const i=flood[j]+shift;
     if(cells[i]===1){cells[i]=2;flood.push(i)}
   }
   const {chairs,tables}=interior[n];
   for(const {x,d,kind} of [...chairs,...tables.filter(t=>t.kind==='wing')]){
     if(d>=L.walk)continue;
     let near=false;
     for(let i=-12;i<=12&&!near;i++)for(let j=-12;j<=12;j++){
       if(i*i+j*j<=144&&cells[index(x,d)+i+j*W]===2){near=true;break}
     }
     assert.ok(near,n+'F inaccessible '+[kind,x,d])
   }
 }
});
test('The two V03/V04 reading routes and 2F V08/V11 routes join the stacks, court door and stairs',()=>{
 for(const s of sides){
   walk([5.37*s,6.33],[[5.37*s,7.92],[22.88*s,7.92],[22.88*s,25.15],[19.54*s,25.15],[19.54*s,12.53],[0,12.53]]);
   walk([0,12.54,2],[[0,room.aisle],[22.24*s,room.aisle],[22.24*s,12.52],[21.95*s,13.16],
     [21.95*s,33.68],[21.95*s,25.15],[19.54*s,25.15],[19.54*s,12.53],[0,12.53]]);
   for(const [x,d] of [[22.94,16.34],[22.94,27.98]])assert.ok(canWalk(at(x*s,d)));
   for(let j=0;j<4;j++){
     const x=(24.192+1.864*j)*s;
     walk([x,12.731,2],[[x,36.166]],{running:true})
   }
 }
 const closed=stride(at(28.34,6.85),0,-1);
 assert.ok(local(closed)[1]>3.844);
 assert.match(libraryNotice(closed,yaw(0,-1)).name,/讨论室/);
 assert.match(libraryNotice(at(30.99,7.05,2),yaw(1,0)).message,/未开放/);
 assert.ok(!canWalk(at(28.365,3.84)))
});
test('Both return flights climb 1–4 and descend in reverse without a landing teleport or a lens jump',()=>{
 const pose={eye:body.eyes,lift:0,drop:0};
 for(const s of sides){
   const route=[];
   for(let n=1;n<=3;n++)route.push([0,20.45,n],[s*4,20.45,n],[s*4,12.523,n+1],[0,12.523,n+1]);
   for(let n=3;n>=1;n--)route.push([-s*4,12.523,n+1],[-s*4,20.45,n],[0,20.45,n],[0,12.523,n]);
   let prev,street;
   const p=walk([0,12.523],route,{running:s<0,step:.042,observe(q,p,dir,dt){
     assert.ok(Math.abs(footLevel(q)-footLevel(p))<.184,show(q));
     const eye=walkLens(q,dir,0,false,pose,prev,dt);
     assert.equal(eye.point,q);assert.ok(Math.abs(eye.tilt)<.364);
     if(prev)assert.ok(Math.abs(prev.eye-eye.eye)<.143,show(q));
     prev=eye;
     const cam=walkLens(q,dir,0,true,pose,street,dt);
     assert.ok(cam.eye<=cameraCeiling(cam.point)+1e-5,show(q));
     assert.ok(canWalk(cam.point,true)&&cam.dist<=2.721&&cam.eye>groundLevel(cam.point)+.71,show(q));
     street=cam
   }});
   close(groundLevel(p),base(1));
   for(let n=1;n<=3;n++){
     for(let j=0;j<L.steps;j++){
       const v=L.start+(L.landing-L.start)*(j+.5)/L.steps;
       close(footLevel(at(0,v,n)),base(n)+L.rise/2*(j+1)/L.steps);
       close(footLevel(at(4*s,v,n+1)),base(n+1)-L.rise/2*j/L.steps)
     }
     assert.ok(!canWalk(at(L.split*s,17,n)))
   }
 }
 const stopped=stride(at(0,12.381,4),0,1);
 assert.ok(local(stopped)[1]<L.start);
 assert.match(libraryNotice(stopped,yaw(0,1)).message,/顶层/);
 assert.ok(!canWalk(at(0,L.landing,4)))
});
test('Each gallery is walkable to the end. Upper rooms, the single right lift and all glazed returns stop the player',()=>{
 for(let n=1;n<=4;n++){
   for(const s of sides){
     walk([0,12.54,n],[[19.61*s,12.54],[19.61*s,43.8],[31*s,43.8]]);
     const outside=stride(at(26.847*s,43.83,n),0,1);
     assert.ok(local(outside)[1]<L.back);
     const [x,d]=passage.stairs(s);
     assert.ok(!canWalk(at(x-.44*s,d,n)));
     if(n>2){
       assert.ok(!canWalk(at(s*28.35,L.end,n)));
       const door=stride(at(19.531*s,L.bookDoor,n),s,0);
       assert.ok(Math.abs(local(door)[0])<L.glass);
       assert.match(libraryNotice(door,yaw(s,0)).message,/仅开放走廊/);
       assert.ok(local(stride(at(0,12.523,n),0,-1))[1]>L.walk)
     }
   }
   const lift=stride(at(7.38,12.37,n),0,1);
   assert.match(libraryNotice(lift,yaw(0,1)).message,/电梯暂未开放/);
   assert.equal(walls[n].filter(l=>l.kind==='liftFace').length,1);
   assert.equal(libraryNotice(at(-7.38,12.555,n),yaw(0,1)),undefined)
 }
});
test('Only the two mid-gallery staircases descend into the garden. Both rear iron gates and the entire back rail are shut',()=>{
 for(const s of sides){
   walk([s*19.6,25.17],[[s*12.54,25.17],[s*2,23.5],[-s*12.54,25.17],[-s*19.6,25.17]]);
   const p=walk([s*19.6,25.17],[[s*10.3,25.17],[s*10.32,33.09],[0,35.82],[0,47.37],[s*31.7,47.37]]);
   close(groundLevel(p),L.garden);
   assert.match(libraryLocation(p),/后院小径/);
   const blocked=stride(p,s,0);
   assert.ok(Math.abs(local(blocked)[0])<L.sideGate);
   assert.match(libraryNotice(blocked,yaw(s,0)).message,/停车场/);
   for(let j=0;j<=L.flights;j++){
     const u=L.low+(L.inner-L.low)*j/L.flights;
     close(groundLevel(at(s*u,L.bookDoor)),L.garden+(L.floor-L.garden)*j/L.flights)
   }
   for(let d=14.26;d<=44.8;d+=.121){
     if(d>L.first-.4&&d<L.last+.4)continue;
     assert.ok(!canWalk(at(L.inner*s,d)),String(d))
   }
   for(let d=45;d<49.15;d+=.062)assert.ok(!canWalk(at((L.sideGate-.011)*s,d)));
   for(let x=5.72;x<18.8;x+=.1)assert.ok(!canWalk(at(s*x,L.rail-.01)));
   for(let n=2;n<=4;n++)assert.ok(!canWalk(at(s*L.inner,L.bookDoor,n)))
 }
 for(let x=-32.74;x<=32.74;x+=.085)assert.ok(!canWalk(at(x,L.backRail-.036)));
 assert.equal(cameraCeiling(at(0,36)),Infinity)
});

test('The worksite lane has a single closed grille and a clear paved return around the parked cycles',()=>{
 const yard=libraryAreas().find(z=>z.role==='yard').make().items;
 const outer=yard.filter(([t,x,d,y,w,b,h,col,style])=>t==='b'&&x>0&&style==='punched');
 assert.equal(outer.length,2,'one pair of steel leaves');
 assert.deepEqual([rearGate.columns,rearGate.rows],[4,5]);
 for(const [,x,d,h,w,b,t] of outer){
   close(x,L.sideGate);
   assert.ok(d-w/2>rearGate.near&&d+w/2<rearGate.far);
   assert.ok(t>2&&t<2.22&&b<.01)
 }
 const path=[[43.56,39.14],[43.56,42.068],[40.204,42.068],[40.204,46.124],[33.48,46.124]];
 for(const running of [false,true]){
   const end=walk(path[0],path.slice(1),{running});
   assert.ok(!insideLibrary(end));
   const stop=stride(end,-1,0);
   assert.ok(local(stop)[0]>L.sideGate&&local(stop)[0]<L.sideGate+.642);
   walk(path.at(-1),path.slice(0,-1).reverse(),{running});
   walk([36.37,42.542],[[40.64,42.542]],{running})
 }
 for(const s of sides){
   for(let d=rearGate.near;d<=rearGate.far+.001;d+=.037){
     for(const delta of [-.022,0,.022]){
       const p=at((L.sideGate+delta)*s,d);
       assert.ok(!canWalk(p)&&!canWalk(p,true)&&!cycleSpace(p),'gate leakage '+show(p))
     }
   }
 }
 for(let x=33.41;x<40.63;x+=.066){
   const p=at(x,46.124);
   assert.ok(canWalk(p)&&canWalk(p,true)&&cycleSpace(p),show(p));
   close(groundLevel(p),.049,.002);
   close(footLevel(p),.049,.002)
 }
 for(const [x,d] of [[33.36,42.816],[36.25,48.552],[38.23,47.275],[38.35,43.68]]){
   assert.ok(!canWalk(at(x,d)),'planting or bicycle missing '+[x,d])
 }
});

test('Rear parking meets the flags without overlapping, and every cycle is retrievable and rideable',()=>{
 const spans=[...apronPaving,bikePad,rearFlags];
 for(const [i,[x,d,u,v]] of spans.entries()){
   assert.ok(x<u&&d<v);
   for(const [a,b,c,e] of spans.slice(0,i))assert.ok(a>=u||b>=v||c<=x||e<=d)
 }
 assert.equal(rearBikes.length,8);
 for(const [i,source] of rearBikes.entries()){
   const {p,az,lift}=source,[x,d]=local(p);
   const [a,b,c,e]=i<5?rearFlags:bikePad;
   const axles=[-.519,.539].map(t=>[p[0]+Math.cos(az)*t,p[1]+Math.sin(az)*t]);
   for(const q of axles){
     const [u,v]=siteLocal(q);
     assert.ok(a<u&&u<c&&b<v&&v<e&&cycleSpace(q,source));
     close(.042+lift,groundLevel(q),.001)
   }
   if(i>=5){
     const [[u,v],[U,V]]=axles.map(siteLocal);
     assert.ok(U<u&&V<v,'front wheel angled left towards the green fence')
   }
   const approach=i<2?at(x+1.66,d):i<5?at(x,d-1.66):at(x-1.66,d);
   const dir=Math.atan2(p[0]-approach[0],p[1]-approach[1]);
   assert.ok(canWalk(approach)&&!canWalk(p)&&!cycleSpace(p));
   assert.equal(cycleAt(approach,dir),source);
   assert.ok(!cycleSpace(p,rearBikes[(i+1)%rearBikes.length]));
   try{
     const {bike}=mountBike(approach,dir,source);
     assert.ok(bike&&source.away);
     for(let k=0;k<75;k++)pedalStep(bike,1/60,{throttle:1});
     assert.ok(!bike.boarding&&bike.metres>.8&&canRide(bike.point,bike.yaw));
     dismountBike(bike);
     for(let k=0;k<95;k++)pedalStep(bike,1/60);
     assert.ok(bike.done&&canWalk(bike.point))
   }finally{parking.reset()}
   assert.ok(!canWalk(p))
 }
});

test('Men’s rooms have a privacy turn, an operable row of three and a safe way back. Women’s doors are closed',()=>{
 for(const n of [1,2])for(const s of sides){
   const go=yaw(-s,0),back=yaw(s,0);
   const end=at(23.22*s,43.55,n);
   assert.match(libraryNotice(end,yaw(0,-1)).message,/未开放/);
   assert.ok(local(stride(end,0,-1))[1]>L.end);
   const entry=wet.door*s,x=29.183*s;
   assert.ok(!canWalk(at(entry,wet.screen,n)));
   const path=[[entry,43.8],[entry,41.518],[x,41.518],[x,37.898]];
   walk([19.61*s,43.8,n],[...path,...path.slice(0,-1).reverse(),[19.61*s,43.8]]);
   for(let i=0;i<3;i++){
     resetLibrary();
     const item=wcPanels[n][+(s>0)][i],d=item.center;
     const start=at(x,d,n),door=at(wet.front*s,d,n);
     assert.equal(libraryAction(start,go),item);
     assert.equal(libraryAction(start,back),undefined);
     assert.equal(canWalk(door),false);
     assert.ok(s*local(stride(start,-s,0))[0]>wet.front);
     assert.ok(useLibraryAction(start,go));
     for(let j=0;j<18;j++)animateLibrary(.033,start);
     assert.equal(item.progress,1);
     assert.ok(canWalk(door));
     assert.equal(useLibraryAction(door,go),false);
     // The one-piece door needs room to swing. Stop short, then
     // continue to the standing area and operate it from inside.
     const halfway=walk([x,d,n],[[s*27.532,d]]);
     assert.equal(useLibraryAction(halfway,back),false);
     const p=walk([s*27.532,d,n],[[s*27.136,d]]);
     close(groundLevel(p),base(n)+wet.rise);
     assert.ok(useLibraryAction(p,back));
     for(let j=0;j<18;j++)animateLibrary(.033,p);
     assert.equal(canWalk(door),false);
     assert.ok(useLibraryAction(p,back));
     for(let j=0;j<18;j++)animateLibrary(.033,p);
     walk([s*27.136,d,n],[[x,d]]);
   }
   resetLibrary()
 }
});
test('Maps, location labels and the no-cycle rule follow the active storey and the enclosed garden',()=>{
 const outdoors=at(0,-12);
 assert.equal(insideLibrary(outdoors),false);
 assert.equal(libraryDiagram(outdoors,0),undefined);
 for(const [x,d,n,zone,caption] of [
   [-12.432,7.88,1,'左翼阅览区','密集书库'],[0,12.61,1,'楼梯厅','服务台'],
   [0,12.58,2,'楼梯厅','开架书库'],[19.53,25.25,3,'临院走廊','未开放'],
   [26.32,43.944,4,'廊端','下楼'],[10.25,25.716,1,'内花园','台阶']
 ]){
   const p=at(x,d,n);
   assert.ok(canWalk(p));assert.ok(libraryLocation(p).includes(zone));
   assert.equal(indoorAxis(p),library.az);
   assert.equal(cycleSpace(p),false);
   assert.ok(mountBike(p,0).message.includes('步行区域'));
   const map=libraryDiagram(p,yaw(0,1));
   assert.ok(map.title.includes(n+' 楼'));
   assert.ok(map.plan.includes(caption));
   assert.match(map.plan,/rotate\(0\)/);
   assert.doesNotMatch(map.plan,/NaN|undefined|Infinity/)
 }
});
test('Entrance leaves keep their pivot, width and head rail while clearing every passage',()=>{
 const hardware=libraryAreas().find(a=>a.role==='hall'&&a.n===1).make().items.filter(a=>a[0]==='k');
 const gates=hardware.filter(a=>a[1]==='flap');
 assert.equal(gates.length,8);
 for(const a of gates){
   const [,,id,x,d,,w]=a,s=Math.sign(x),side=id%2?1:-1;
   const c=s*(L.entry+((id>>1)%2?1:-1)*.59);
   const rest=shutter(a,null,null),move=shutter(a,[c,d],null);
   close(rest[1],x);close(rest[2],d);close(move[0],1);
   close(move[4],w);
   close(move[1]-Math.cos(move[7])*w/2,x-s*side*w/2);
   close(move[2]-Math.sin(move[7])*w/2,d);
   assert.ok(Math.abs(move[1]-c)>body.radius+.15);
   assert.ok((move[2]-d)*s>0)
 }
 for(const a of hardware.filter(x=>x[1]==='pvc')){
   const [,,id,x,d,h,,,t]=a;
   const open=shutter(a,[x,d],null);
   close(Math.hypot(...open.slice(8)),t,.0003);
   if(id%4===0){
     close(open[1]+open[8]/2,x);
     close(open[3]+open[9]/2,h+t/2);
     close(open[2]-open[10]/2,d)
   }
 }
});
test('The distant model retains the stair tower, balconies and the garden without loading indoor fittings',()=>{
 const zones=distantLibrary().map(q=>q.make());
 const find=role=>zones.find(t=>t.role===role).items;
 const tower=find('farGallery'),court=find('farCourt');
 assert.equal(tower.filter(([kind,x,d,h,w,b,t,col,mat])=>kind==='b'&&x===0&&mat==='pane'&&w===7.43).length,3);
 for(const s of sides){
   assert.ok(tower.some(([k,x])=>k==='b'&&x===s*L.inner));
   assert.ok(court.some(([k,x])=>k==='b'&&x===s*L.sideGate))
 }
 assert.ok(court.some(([k,x,d])=>k==='b'&&d===L.backRail));
 assert.ok(court.some(([k])=>k==='p'));
 assert.ok(court.some(([k])=>k==='o'));
 const shell=libraryAreas().filter(z=>['skin','roof','shell'].includes(z.role)).map(z=>z.make());
 for(const z of [...shell,...zones]){
   for(const o of z.items){
     assert.ok(!['m','l','k'].includes(o[0]),z.name+' loads a high detail object at startup');
     assert.ok(o.flat(2).every(v=>typeof v==='string'||Number.isFinite(v)))
   }
 }
});
test('Every placed Blender mesh decodes from the actual packed website geometry, with valid indices and units',async()=>{
 const stream=await libraryMesh();
 const g=unpackLibrary(stream);
 const records=libraryAreas().map(a=>a.make()),used=new Set();
 assert.ok(records.length>=40);
 const lifts=records.flatMap(a=>a.items).filter(o=>o[0]==='l'&&o[7]==='电梯');
 assert.equal(lifts.length,4);assert.ok(lifts.every(o=>o[1]>0));
 for(const {name,n,items,role} of records){
   if(n>2)assert.ok(!['reading','tables','stacks','hall','wet'].includes(role));
   for(const e of items){
     assert.ok(e.flat(2).every(x=>typeof x==='string'||Number.isFinite(x)),name);
     if(e[0]==='m'){
       assert.ok(g[e[1]],name+' missing '+e[1]);
       used.add(e[1])
     }
   }
 }
 assert.ok(used.size>=27);
 for(const n of [1,2]){
   const placed=records.filter(o=>o.n===n&&(o.role==='tables'||o.role==='hall'))
     .flatMap(o=>o.items).filter(o=>o[0]==='m');
   const {chairs,desks}=interior[n];
   for(const t of desks){
     const name=t.kind==='study'?'study'+t.seats:t.kind;
     const found=placed.filter(o=>o[1]===name&&o[2]===t.x&&o[3]===t.d);
     assert.equal(found.length,1,'desk omitted or placed twice '+[n,name,t.x,t.d]);
     const [,,,,,a,sx,sd]=found[0];
     const mesh=g[name];mesh.computeBoundingBox();
     const {max,min}=mesh.boundingBox;
     close(a,t.az);
     close((max.x-min.x)*sx,t.len,.012);
     close((max.z-min.z)*sd,t.az?t.w:t.b,.018)
   }
   for(const c of chairs){
     const seats=placed.filter(o=>o[2]===c.x&&o[3]===c.d);
     assert.equal(seats.length,1,'chair omitted or placed twice '+[n,c.x,c.d]);
     close(seats[0][5],c.az,.124)
   }
 }
 for(const part of Object.values(g)){
   const {position,normal,color,finish}=part.attributes;
   for(const a of [normal,color,finish])assert.equal(position.count,a.count);
   assert.ok(part.index.count>0&&part.index.count%3===0);
   assert.ok(part.index.array.every(i=>i>=0&&i<position.count));
   assert.ok(Number.isFinite(part.boundingSphere.radius)&&part.boundingSphere.radius<4);
   part.dispose()
 }
});
