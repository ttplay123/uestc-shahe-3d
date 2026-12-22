import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {Vector3} from 'three';

test('Blender asset is self-contained, has real wheel and pedal pivots and no extra material batches',async()=>{
 const glb=readFileSync(new URL('../src/art/bicycle.glb',import.meta.url));
 const doc=JSON.parse(glb.subarray(20,20+glb.readUint32LE(12)));
 assert.ok(doc.asset.generator.includes('Blender'));
 assert.ok(!doc.images&&!doc.buffers[0].uri);
 assert.equal(doc.materials.length,1);
 const {scene}=await new GLTFLoader().parseAsync(new Uint8Array(glb).buffer,'');
 const get=s=>scene.getObjectByName(s);
 const pos=n=>get(n).getWorldPosition(new Vector3());
 let n=0,triangles=0;
 scene.traverse(o=>{
   if(!o.isMesh)return;
   n++;triangles+=o.geometry.index.count/3;
   assert.ok(o.geometry.attributes.color)
 });
 assert.ok(n===8&&triangles<18000);
 assert.equal(get('FrontWheel').parent,get('Fork'));
 assert.equal(get('PedalL').parent,get('Crank'));
 assert.equal(get('Kick').parent,get('Frame'));
 assert.ok(Math.abs(pos('FrontWheel').distanceTo(pos('RearWheel'))-1.058)<1e-6);
 for(const side of ['FrontWheel','RearWheel']){
   const wheel=get(side);
   wheel.geometry.computeBoundingBox();
   assert.ok(Math.abs(pos(side).y+wheel.geometry.boundingBox.min.y)<.002)
 }
 for(const a of [0,1,2,3,4,5,6]){
   get('Crank').rotation.x=a;
   for(const side of ['PedalL','PedalR']){
     get(side).rotation.x=-a;
     const s=side==='PedalL'?1:-1;
     const expected=new Vector3(.148*s,.307+.16*s*Math.cos(a),-.042+.16*s*Math.sin(a));
     assert.ok(expected.distanceTo(pos(side))<.00001);
     assert.ok(get(side).getWorldDirection(new Vector3()).z>.999)
   }
 }
});
