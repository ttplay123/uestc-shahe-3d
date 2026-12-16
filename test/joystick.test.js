import test from 'node:test';
import assert from 'node:assert/strict';
import {d2} from '../src/places.js';
import {canWalk} from '../src/routes.js';
import {site,sitePoint,siteLocal} from '../src/worksite.js';
import {steering,stickAxes,walkingSpeed,runningSpeed,followCamera} from '../src/walking.js';

const forward=Math.PI/2-site.az,alley=forward+Math.PI/2;
const diff=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));
const near=(a,b,tol=.001)=>assert.ok(Math.abs(a-b)<tol,a+' vs '+b);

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
   for(let i=0;i<25*fps/(running?runningSpeed:walkingSpeed);i++){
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
   for(let i=0;i<120;i++){
     const out=controls.drive(p,yaw,-v,side,1/60,true,false,true);
     assert.ok(Math.abs(diff(out.yaw,yaw))<=5.7/60+.00001);
     if(i>70)near(diff(out.yaw,goal),0,.003);
     p=out.point;yaw=out.yaw;
     assert.ok(canWalk(p)&&canWalk(followCamera(p,yaw,.03).pt,true))
   }
   const [x,z]=siteLocal(p);
   assert.ok(x>=11.71&&x<=13.73&&z>15);
   controls.reset();const rest=controls.drive(p,yaw,0,0,.05,true);
   assert.equal(rest.yaw,yaw);assert.equal(rest.point,p)
 }
});

test('Three intentional stick turns can reach the library plaza without manual lens correction',()=>{
 const controls=steering();
 let p=sitePoint(0,0),yaw=forward;
 for(const [dx,dy,distance,heading] of [[5,-40,12.72,forward],[42,-3,32.12,alley],[-42,4,57.64,forward],[40,6,42.05,alley]]){
   const [side,v]=stickAxes(dx,dy,31.5),steps=Math.ceil(distance/(runningSpeed/30));
   for(let i=0;i<steps;i++){
     const out=controls.drive(p,yaw,-v,side,distance/steps/runningSpeed,true,false,true);
     p=out.point;yaw=out.yaw;assert.ok(canWalk(p))
   }
   controls.reset();near(diff(yaw,heading),0)
 }
 assert.ok(d2(p,sitePoint(70.36,74.17))<.02)
})
