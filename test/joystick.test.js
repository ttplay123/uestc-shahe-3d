import {body} from '../src/posture.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {d2,data,xin,lerpXY} from '../src/places.js';
import {canWalk,onCampus} from '../src/routes.js';
import {site,sitePoint,siteLocal} from '../src/worksite.js';
import {steering,stickAxes,walkingSpeed,runningSpeed,followCamera,reach,advance} from '../src/walking.js';

const forward=Math.PI/2-site.az,alley=forward+Math.PI/2;
const diff=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));
const near=(a,b,tol=.001)=>assert.ok(Math.abs(a-b)<tol,a+' vs '+b);

test('Turning away from a survey edge keeps the camera at full reach and the walker inside',()=>{
 // Xin 6 now has a physical wall behind the cars. Test its different
 // clearance and camera sweep separately from these unbuilt edges.
 for(const [zone,i] of [[0,25],[0,28]]){
   const [ring]=data.campus[zone],a=ring[i-1],b=ring[i];
   const f=xin.frame(lerpXY(a,b,.5),Math.atan2(b[1]-a[1],b[0]-a[0]));
   const s=onCampus(f.at(0,1))?1:-1,yaw=-f.az+(s<0?Math.PI:0);
   const hit=advance(f.at(0,2*s),yaw,1,0,1,true);
   assert.ok(Math.abs(f.local(hit)[1])<.13&&onCampus(hit));
   assert.ok(!canWalk(f.at(0,-s))&&canWalk(f.at(0,-s),true));
   assert.ok(!canWalk(f.at(0,-6*s),true));
   const slid=advance(hit,yaw,1,.7,4.8/runningSpeed,true);
   assert.ok(onCampus(slid)&&Math.abs(f.local(slid)[0])>2.5);
   for(const stick of [false,true])for(const fps of [15,60]){
     let p=hit,lens=yaw;
     const controls=steering();
     for(let j=0;j<fps;j++){
       const state=controls.drive(p,lens,-1,0,1/fps,false,false,stick);
       assert.ok(Math.abs(state.yaw-lens)<=5.7/fps+.00001);
       p=state.point;lens=state.yaw;
       const arm=followCamera(p,lens,.04);
       near(arm.dist,reach);near(arm.wide,0);
       assert.ok(canWalk(p)&&onCampus(p)&&canWalk(arm.pt,true))
     }
     assert.ok(d2(hit,p)>.45*walkingSpeed&&d2(hit,p)<walkingSpeed,'turning from rest requires braking');
     near(controls.receipt.real,walkingSpeed);near(Math.cos(lens-yaw),1,.000001)
   }
 }
})

test('At a physical Xin wall or railing the body slides, the lens stays on this side and can turn away',()=>{
 const ring=data.campus[1][0];
 for(const i of [9,10,12,17]){
   const a=ring[i-1],b=ring[i];
   const f=xin.frame(lerpXY(a,b,.5),Math.atan2(b[1]-a[1],b[0]-a[0]));
   const s=onCampus(f.at(0,1))?1:-1,yaw=-f.az+(s<0?Math.PI:0);
   const hit=advance(f.at(0,2*s),yaw,1,0,1,true);
   const gap=f.local(hit)[1]*s;
   assert.ok(gap>body.street&&gap<.72&&onCampus(hit)&&canWalk(hit));
   assert.ok(!canWalk(f.center)&&!canWalk(f.center,true));
   const slid=advance(hit,yaw,1,.7,4.8/runningSpeed,true);
   assert.ok(onCampus(slid)&&Math.abs(f.local(slid)[0])>2.5);
   for(const stick of [false,true])for(const fps of [15,60]){
     let p=hit,lens=yaw;
     const controls=steering();
     for(let j=0;j<fps;j++){
       const state=controls.drive(p,lens,-1,0,1/fps,false,false,stick);
       assert.ok(Math.abs(state.yaw-lens)<=5.7/fps+.00001);
       p=state.point;lens=state.yaw;
       const arm=followCamera(p,lens,.04);
       assert.ok(arm.dist>.24&&arm.dist<=reach);
       assert.ok(f.local(arm.pt)[1]*s>.16&&canWalk(arm.pt,true));
       assert.ok(canWalk(p)&&onCampus(p))
     }
     assert.ok(d2(hit,p)>.45*walkingSpeed&&d2(hit,p)<walkingSpeed,'turning from rest requires braking');
     near(controls.receipt.real,walkingSpeed);near(Math.cos(lens-yaw),1,.000001);
     // Follow the same retreat distance with the new walking speed.
     for(let j=0;j<2*fps;j++){
       const state=controls.drive(p,lens,-1,0,1/fps,false,false,stick);
       p=state.point;lens=state.yaw;
       const arm=followCamera(p,lens,.04);
       assert.ok(canWalk(p)&&canWalk(arm.pt,true)&&f.local(arm.pt)[1]*s>.16)
     }
     // A manual half-turn looks away from the boundary after backing up.
     controls.turn(Math.PI);lens+=Math.PI;
     assert.ok(followCamera(p,lens,.04).dist>3.71)
   }
 }
});

test('The circular stick rejects thumb drift while preserving slow movement and deliberate diagonals',()=>{
 for(const radius of [27,31.5,38]){
   assert.deepEqual(stickAxes(.08*radius,-.1*radius,radius),[0,0]);
   const [x,y]=stickAxes(radius*.05,-radius*.47,radius);
   assert.equal(x,0);assert.ok(y<-.25&&y>-.5);
   for(const sign of [-1,1]){
     const [u,v]=stickAxes(40*sign,8,radius);
     near(u,sign);assert.equal(v,0);
     const [a,b]=stickAxes(41*sign,-41,radius);
     near(a,sign*Math.SQRT1_2);near(b,-Math.SQRT1_2)
   }
   let last=0;
   for(let i=0;i<=100;i++){
     const [u,v]=stickAxes(i*.4,-40,radius);
     assert.ok(u>=last-.0001&&u-last<.04);
     near(Math.hypot(u,v),1);last=u
   }
 }
});

test('A slightly off-axis phone gesture traverses the narrow red path without a lateral collision',()=>{
 for(const fps of [15,30,60])for(const running of [false,true]){
   const controls=steering(),dt=1/fps;
   let p=sitePoint(12.72,3),yaw=alley;
   for(let i=0;i<(25/(running?runningSpeed:walkingSpeed)+.19)*fps;i++){
     const [side,v]=stickAxes([5,7,6,8,5][i%5],-41,31.5);
     const out=controls.drive(p,yaw,-v,side,dt,running,false,true);
     p=out.point;yaw=out.yaw;
     near(diff(yaw,alley),0);
     assert.ok(canWalk(p)&&canWalk(followCamera(p,yaw,.02).pt,true))
   }
   near(siteLocal(p)[0],12.72);
   assert.ok(siteLocal(p)[1]>=28-.001)
 }
});

test('A wall slide does not pull the stick camera off the intended bearing',()=>{
 for(const sign of [-1,1]){
   const controls=steering();
   let p=sitePoint(12.72,9),yaw=alley;
   const [side,v]=stickAxes(36*sign,-30,31.5),goal=alley+Math.atan2(side,-v);
   for(let i=0;i<180;i++){
     const out=controls.drive(p,yaw,-v,side,1/60,true,false,true);
     assert.ok(Math.abs(diff(out.yaw,yaw))<=5.7/60+.00001);
     near(diff(out.yaw,alley),0,1e-9);near(diff(out.heading,goal),0,1e-9);
     p=out.point;yaw=out.yaw;
     assert.ok(canWalk(p)&&canWalk(followCamera(p,yaw,.03).pt,true))
   }
   const [x,z]=siteLocal(p);
   assert.ok(x>=11.28+body.street&&x<=14.18-body.street&&z>16);
   controls.reset();const rest=controls.drive(p,yaw,0,0,.05,true);
   assert.equal(rest.yaw,yaw);assert.equal(rest.point,p)
 }
});

test('With optional auto-follow three intentional stick turns can reach the library plaza without manual lens correction',()=>{
 for(const hz of [15,30,60]){
   const controls=steering();
   controls.follow(true);
   let p=sitePoint(0,0),yaw=forward;
   for(const [dx,dy,u,v,heading] of [[5,-40,12.72,0,forward],[42,-3,12.72,32.12,alley],[-42,4,70.36,32.12,forward],[40,6,70.36,74.17,alley]]){
     const [side,z]=stickAxes(dx,dy,31.5),goal=sitePoint(u,v);
     // Stop the gesture at the next junction, allowing for acceleration
     // and a small arc as the student turns through ninety degrees.
     const gap=()=> (goal[0]-p[0])*Math.sin(heading)+(goal[1]-p[1])*Math.cos(heading);
     for(let i=0;gap()>.0001;i++){
       assert.ok(i<30*hz);
       const out=controls.drive(p,yaw,-z,side,Math.min(gap()/runningSpeed,1/hz),true,false,true);
       p=out.point;yaw=out.yaw;assert.ok(canWalk(p))
     }
     controls.release();near(diff(yaw,heading),0);
     assert.ok(d2(p,goal)<.07)
   }
 }
})
