import test from 'node:test';
import assert from 'node:assert/strict';
import clip from 'polygon-clipping';
import {campusPaving} from '../src/campus-paving.js';
import {data} from '../src/places.js';
import {frame,uv} from '../src/north-grid.js';
import {within} from '../src/field-plan.js';
import {trees} from '../src/trees.js';
import {cycles,lamps} from '../src/loop-layout.js';
import {cycleRow,northLights} from '../src/north-land-plan.js';
import {specimen} from '../src/woodland.js';

const surface=(p,key)=>campusPaving.north[key].some(([o,...holes])=>within(p,o)&&holes.every(h=>!within(p,h)));
function area([[x,y],...ring]){
 let twice=0;
 for(let i=0;i+1<ring.length;i++){
   const [a,b]=ring[i],[c,d]=ring[i+1];
   twice+=(a-x)*(d-y)-(c-x)*(b-y)
 }
 return Math.abs(twice/2)
}

// Run this against the final arrays shipped to WebGL. Testing each
// district before the final common cut cannot detect a cross-border seam.
test('All paved districts meet without overlapping materials after the final Float32 weld',()=>{
 const layers=Object.entries(campusPaving).flatMap(([area,set])=>
   Object.entries(set).map(([kind,shapes])=>[area+'/'+kind,shapes]));
 for(const [i,[name,a]] of layers.entries()){
   for(const [other,b] of layers.slice(0,i)){
     const common=clip.intersection(a,b).reduce((sum,[outer,...holes])=>
       sum+area(outer)-holes.reduce((n,r)=>n+area(r),0),0);
     assert.ok(common<1e-8,name+' meets '+other+' over '+common+' m²')
   }
 }
 assert.deepEqual(clip.intersection(campusPaving.north.grass,data.context.water),[])
});

test('Ginkgo trunks have open soil and parked wheels stay clear of traffic lanes and planters',()=>{
 const grove=trees.filter(t=>{
   const [u,v]=uv(t);
   return u>-72&&u< -47&&v>-122&&v< -100
 });
 assert.ok(grove.length>=12);
 for(const t of grove)assert.ok(surface(t,'soil'),uv(t).join(','));
 for(const p of [...trees,...lamps.map(l=>l.p),...northLights.map(l=>l.f.center)]){
   assert.ok(!surface(p,'asphalt')&&!surface(p,'brick'),uv(p).join(','))
 }
 for(const {p,az} of [...cycles,...cycleRow]){
   const f=frame(p,az);
   for(const x of [-.815,-.52,0,.52,.815]){
     const wheel=f.at(x,0);
     for(const key of ['asphalt','brick','beds','grass'])assert.ok(!surface(wheel,key),key+' at '+uv(wheel))
   }
 }
});

// On a distance change the surviving vertices have to agree in position,
// tint, normal and collapse anchor. A different random draw produces a flash.
test('Near and distant trees keep the same crown and primary branches',()=>{
 for(const seed of [23,31]){
   const tiers=[0,1,2].map(level=>specimen(seed,level));
   for(let level=0;level<2;level++){
     for(const part of level?['crown','branches']:['crown']){
       const low=tiers[level][part].attributes,high=tiers[level+1][part].attributes;
       for(const [name,source] of Object.entries(high)){
         const shared=source.array.filter((_,i)=>high.woodLod.getW(Math.floor(i/source.itemSize))<=level);
         assert.deepEqual(shared,low[name].array,part+' '+name+' at tier '+level)
       }
     }
   }
   for(const tier of tiers)for(const geo of Object.values(tier))geo?.dispose()
 }
});
