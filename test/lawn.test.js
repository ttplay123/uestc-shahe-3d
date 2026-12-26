import test from 'node:test';
import assert from 'node:assert/strict';
import {Scene,PerspectiveCamera,RepeatWrapping} from 'three';
import {growable,packedLawn} from '../scripts/lawn.mjs';
import {cell,atlasWidth,atlasHeight,unpackLawn} from '../src/lawn-grid.js';
import {groundForBlade,neighbourhood,shortGrass} from '../src/lawn-blades.js';
import {grassContact,sward} from '../src/lawn-surface.js';
import {st,site} from '../src/north-grid.js';
import {data,main,xin} from '../src/places.js';
import {libraryPoint} from '../src/library-layout.js';
import {sitePoint} from '../src/worksite.js';
import {tunnel,tunnelWorld} from '../src/passage.js';
import {track} from '../src/field-plan.js';
import {atRear,floors} from '../src/hall.js';
import {canWalk} from '../src/routes.js';

const atlas=await growable();
const at=p=>atlas[cell(...p)];
const blade=p=>groundForBlade(atlas,...p);

test('Grass never crosses the open underpass stairwells at street height',()=>{
 for(const sign of [1,-1]){
   const span=sign>0?tunnel.left:tunnel.right;
   for(let d=0;d<=span;d+=.16)for(let x=-2.36;x<=2.36;x+=.16){
     const pt=tunnelWorld(sign>0?d:tunnel.len-d,x);
     assert.equal(at(pt),0);assert.equal(blade(pt),-1)
   }
 }
});
test('the packed map retains the height of each walkable lawn, including the former diagonal seam',async()=>{
 assert.equal(atlas.length,atlasWidth*atlasHeight);
 const packed=await packedLawn(atlas);
 assert.ok(packed.length<100000);
 assert.deepEqual(unpackLawn(packed),atlas);
 for(const [p,h] of [
   [st(42,56),42],[st(51,56.4),42],[st(52,57.25),42],[st(67,63.2),42],
   [site(-127,45),42],[site(-127,46),42],[main(50,44),36],[xin.reform.at(1,8),128],[[285,46],42]
 ]){
   assert.ok(canWalk(p),String(p));
   assert.equal(at(p),h,String(p));
   assert.equal(blade(p),h===255?0:h*.001,String(p))
 }
 // At the fourth hall the old patch is now an edged planting bed.
 assert.equal(canWalk(site(-38,16)),false);
 assert.equal(at(site(-38,16)),0);
 for(let s=45;s<72;s+=.25){
   const p=st(s,56.42);
   assert.ok(canWalk(p));
   assert.equal(at(p),42)
 }
});

test('grass stays off the lane, pool, courts, stand, indoor floors and separate paving meshes',()=>{
 const bare=p=>{
   assert.equal(at(p),0,String(p));
   assert.equal(blade(p),-1,String(p))
 };
 for(let s=38;s<87;s+=.5)for(const t of [44,45.65,48.1])bare(st(s,t));
 for(const p of [st(60,41),st(104,60),st(44,6),track.center,sitePoint(12,18)])bare(p);
 for(const {center} of data.edits.pitches)bare(center);
 for(let x=-30;x<32;x+=1)for(let z=6;z<40;z+=1)bare(libraryPoint(x,z));
 for(const {x,t,w,d} of floors){
   for(let i=1;i<w-1;i++)for(let j=1;j<d-1;j++)bare(atRear(x-w/2+i,-t+d/2-j))
 }
 for(const p of [[-499,0],[499,0],[0,-397],[0,397]])assert.equal(blade(p),-1)
});

test('roots retreat from hard edges and level changes in all eight directions',()=>{
 const map=new Uint8Array(atlas.length),i=cell(0,0);
 const neighbours=[-1,1,-atlasWidth,atlasWidth,1-atlasWidth,1+atlasWidth,-1-atlasWidth,-1+atlasWidth];
 map[i]=42;
 for(const n of neighbours)map[i+n]=42;
 assert.equal(groundForBlade(map,0,0),.042);
 for(const n of neighbours){
   for(const other of [0,36,255]){
     map[i+n]=other;
     assert.equal(groundForBlade(map,0,0),-1)
   }
   map[i+n]=42
 }
});

test('moving or turning the camera keeps each surviving clump fixed, using fewer roots on phones',()=>{
 const [x,y]=st(53,56),all=()=>true,none=()=>false;
 const field=neighbourhood(atlas,false),phone=neighbourhood(atlas,true);
 const n=field.select(x,y,all),m=phone.select(x,y,all);
 assert.ok(n>1000&&m>500&&m<n*.55);
 assert.equal(field.select(x,y,all),undefined);
 const first=field.roots.slice(0,4*n);
 assert.equal(field.select(x,y,none),0);
 assert.equal(field.select(x,y,all),n);
 assert.deepEqual(field.roots.subarray(0,4*n),first);
 const next=field.select(x+1,y,all);
 const near=(arr,count)=>{
   const set=new Map();
   for(let i=0;i<count*4;i+=4){
     const [u,h,z,fade]=arr.subarray(i,i+4);
     if(Math.hypot(u-x,z+y)>3.5)continue;
     assert.equal(h,Math.fround(blade([u,-z])));
     set.set(u+','+z,fade)
   }
   return set
 };
 const before=near(first,n);
 assert.ok(before.size>2500);
 assert.deepEqual(near(field.roots,next),before)
});

test('one instanced mesh per scene stops drawing above the field, with independent foot contact',()=>{
 const scene=new Scene(),c=new PerspectiveCamera(),all=()=>true;
 const contact=grassContact(scene),tile=sward();
 assert.equal(tile,sward());assert.equal(tile.wrapS,RepeatWrapping);assert.equal(tile.wrapT,RepeatWrapping);
 assert.equal(contact,grassContact(scene));
 assert.notEqual(contact.value,grassContact(new Scene()).value);
 const update=shortGrass(scene,atlas,true);
 const [x,y]=st(51,56.4);
 c.position.set(x,1.64,-y);update(c,all);
 assert.equal(scene.children.length,1);
 const mesh=scene.children[0],g=mesh.geometry;
 assert.ok(g.isInstancedBufferGeometry&&g.instanceCount>0&&mesh.visible);
 const version=g.getAttribute('root').version;
 update(c,all,true);
 assert.equal(g.getAttribute('root').version,version);
 assert.ok(mesh.material.depthTest&&!mesh.material.depthWrite);
 c.position.y=85;update(c,all);assert.ok(!mesh.visible);
 c.position.y=1.7;update(c,all);assert.ok(mesh.visible&&mesh.material.depthWrite);
 update(c,()=>false);assert.ok(!mesh.visible)
});
