import test from 'node:test';
import assert from 'node:assert/strict';
import {Group} from 'three';
import {xin} from '../src/places.js';
import {xinFronts} from '../src/xin-fronts.js';
import {portalShell} from '../src/xin-portal.js';
import {tunnelLocal} from '../src/passage.js';
import {buildCrossings} from '../src/overpass.js';
import {deck} from '../src/crossings.js';

// Inspect the same instances that Three.js draws, including those in separate
// material batches. A light that touches the soffit must still have a distinct
// visible face, even if the depth buffer happens to favour it on one device.
const skip=()=>{};
const kit=()=>({sign:skip,rod:skip,label:skip,segment:skip,crest:skip,hitBox:skip,pitch:skip,
 posts:[],subway:[],glowing:[],lobby:[],boxes:[],mirrors:[]});
const faceBox=([x,v,y,width,height,depth,color,material])=>[x,v,y,width,depth,height,color,material];
function checkFaces(boxes,axis,side){
 const [s,t]=[0,1,2].filter(k=>k!==axis);
 const plane=b=>b[axis]+side*b[axis+3]/2;
 const overlap=(a,b,i)=>Math.min(a[i]+a[i+3]/2,b[i]+b[i+3]/2)-Math.max(a[i]-a[i+3]/2,b[i]-b[i+3]/2);
 for(const [i,a] of boxes.entries())for(const b of boxes.slice(i+1)){
   if(a[6]===b[6]&&a[7]===b[7])continue;
   if(overlap(a,b,s)<.004||overlap(a,b,t)<.004)continue;
   assert.ok(Math.abs(plane(a)-plane(b))>.001,'Coincident '+a[6]+' and '+b[6]+' at '+plane(a))
 }
}
test('Dorm entrance soffits, fascia and lamp faces have separate depths',()=>{
 const entrances=[xin.home,xin.one,xin.two,xin.six,xin.reform,...xin.court];
 const shots=entrances.map(()=>[]),draw=f=>(...b)=>{
   if(entrances.includes(f)&&b[1]>.7&&b[2]>3)shots[entrances.indexOf(f)].push(faceBox(b))
 };
 const setup=kit(),scene=new Group();
 xinFronts({...setup,draw},scene);
 const fascias=scene.children.filter(obj=>obj.geometry?.type==='ExtrudeGeometry');
 assert.equal(fascias.length,2);
 for(const mesh of fascias){
   mesh.geometry.computeBoundingBox();
   const bounds=mesh.geometry.boundingBox;
   assert.ok(bounds.min.y>3&&bounds.max.y<4&&bounds.max.x-bounds.min.x>3);
   const [u,v]=xin.store.local([mesh.position.x,-mesh.position.z]);
   assert.ok(Math.abs(u)<.001&&v>.35&&v<5.77)
 }
 for(const canopy of shots){
   assert.equal(canopy.filter(b=>b[7]===setup.glowing).length,2);
   checkFaces(canopy,1,1);
   checkFaces(canopy,2,-1)
 }
});
test('Underpass wall bands follow both flights with separate inward faces',()=>{
 const setup=kit();
 portalShell({...setup,draw:()=>skip});
 for(const sign of [-1,1]){
   const panels=setup.subway.map(([matrix,color])=>{
     const m=matrix.elements;
     const [u,v]=tunnelLocal([m[12],-m[14]]);
     return [u,v*sign,m[13],Math.hypot(m[0],m[2]),Math.hypot(m[8],m[10]),m[5],color.getHex()]
   }).filter(b=>b[1]>0);
   assert.ok(panels.filter(b=>b[3]>2).length>=12);
   checkFaces(panels,1,-1)
 }
});
test('Footbridge deck is the only exposed walking plane on top of the support',()=>{
 const parts=[],plane=origin=>origin===deck.from?(...b)=>{if(b[3]>deck.len-.01&&b[5]>2)parts.push(faceBox(b))}:skip;
 buildCrossings({...kit(),plane});
 assert.ok(parts.length>=2);
 checkFaces(parts,2,1)
});
