import test from 'node:test';
import assert from 'node:assert/strict';
import {PerspectiveCamera,Vector3} from 'three';
import {overviewTilt,frameOverview} from '../src/overview.js';

test('overview protects the far side of the south gate, preserving target, zoom and bearing',()=>{
 const aim=new Vector3(77,8,104);
 for(const [aspect,limit] of [[2.09,13],[.46,17]]){
   const c=new PerspectiveCamera(51,aspect);
   for(const a of [0,1.82,5.2]){
     const delta=new Vector3(Math.sin(a)*276,-6.6,Math.cos(a)*276);
     const r=delta.length();
     c.position.copy(aim).add(delta);
     assert.ok(frameOverview(c,aim));
     const v=c.position.clone().sub(aim);
     assert.ok(Math.abs(v.length()-r)<1e-8);
     assert.ok(Math.abs(Math.asin(v.y/r)*180/Math.PI-limit)<1e-6);
     assert.ok(Math.abs(v.x*Math.cos(a)-v.z*Math.sin(a))<1e-6);
     assert.ok(c.getWorldDirection(new Vector3()).dot(v.normalize())<-.999999);
     assert.equal(frameOverview(c,aim),false)
   }
 }
});
test('no jump over a zoom threshold, and the original close, low doorway shots stay available',()=>{
 for(const ratio of [.48,1,2]){
   for(let i=1;i<6600;i++){
     const step=overviewTilt(i/10,ratio)-overviewTilt((i-1)/10,ratio);
     assert.ok(step>=0&&step<.0007)
   }
 }
 const c=new PerspectiveCamera(51,2);
 c.position.set(0,2.1,46);
 assert.equal(frameOverview(c,new Vector3(0,8.5,0)),false);
 c.position.set(192,92,341);
 assert.equal(frameOverview(c,new Vector3(77,8,104)),false)
});
