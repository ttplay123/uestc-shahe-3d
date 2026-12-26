import test from 'node:test';
import assert from 'node:assert/strict';
import {setImmediate as turn} from 'node:timers/promises';
import {details,studentBytes} from '../src/bundles.js';

function browser(t){
 const history=[],failed=new Set(),slots=['terrain','signs','shop','student'];
 const files=Object.fromEntries(slots.map(key=>[key,'./assets/'+key+'.js']));
 const events=new EventTarget();
 const payloads={terrain:['outside','campus'],signs:['street','cafe','dorm'],shop:['shelves'],student:btoa('model')};
 const document={
   createElement(tag){assert.equal(tag,'script');return {remove(){this.removed=true}}},
   head:{append(el){
     const key=slots.find(k=>files[k]===el.src);
     assert.ok(key);history.push(key);
     if(failed.has(key))el.onerror();
     else{el.payload=payloads[key];el.onload()}
     assert.ok(el.removed)
   }}
 };
 const idle=fn=>queueMicrotask(fn);
 Object.assign(events,{requestIdleCallback:idle});
 const globals={__CAMPUS_FILES__:files,document,window:events,requestIdleCallback:idle,requestAnimationFrame:idle,Image:class{
   async decode(){if(this.src==='broken')throw new Error('broken image')}
 }};
 for(const [key,value] of Object.entries(globals)){
   const previous=Object.getOwnPropertyDescriptor(globalThis,key);
   Object.defineProperty(globalThis,key,{configurable:true,value});
   t.after(()=>{if(previous)Object.defineProperty(globalThis,key,previous);else delete globalThis[key]})
 }
 return {history,failed,events,payloads}
}
const texture=()=>({image:{src:'preview'},needsUpdate:false,disposed:0,dispose(){this.disposed++}});
const make=()=>({ground:[texture(),texture()],signs:[texture(),texture(),texture()],shop:texture(),
 uploaded:[],upload(t){assert.ok(t.needsUpdate);this.uploaded.push(t.image.src)}});

test('No atlas upload mid-flight, one texture per idle frame, one redraw per complete group',async t=>{
 const {history}=browser(t);
 const frames=[],textures=make(),maps=[];
 let flying=true,renders=0;
 Object.defineProperty(globalThis,'requestAnimationFrame',{value:cb=>frames.push(cb)});
 const visit=details(maps,textures,()=>renders++,()=>flying);
 visit(-320,true);
 await turn();
 assert.equal(history.length,3);
 for(let j=0;j<3;j++){
   assert.equal(frames.length,1);
   frames.shift()();await turn()
 }
 assert.deepEqual(textures.uploaded,[]);
 assert.equal(renders,0);
 flying=false;
 for(let j=1;j<=6;j++){
   assert.equal(frames.length,1);
   frames.shift()();await turn();
   assert.equal(textures.uploaded.length,j)
 }
 assert.deepEqual(textures.uploaded.sort(),['cafe','campus','dorm','outside','shelves','street']);
 assert.equal(frames.length,0);assert.equal(renders,3)
});

test('Terrain, street signs and shelf details download once only when in use',async t=>{
 const {history}=browser(t);
 const maps=[],textures=make();
 let renders=0;
 const visit=details(maps,textures,()=>renders++);
 assert.deepEqual(history,[]);
 for(let i=0;i<90;i++)visit(120,false);
 await turn();
 assert.deepEqual(history,['terrain']);
 assert.equal(renders,1);
 assert.deepEqual(maps,textures.ground.map(t=>t.image));
 assert.equal(maps[1].src,'campus');
 assert.ok(textures.ground.every(t=>t.needsUpdate&&t.disposed===1));
 assert.equal(textures.signs[0].image.src,'preview');
 visit(-275,false);
 await turn();
 assert.deepEqual(textures.signs.map(t=>t.image.src),['street','cafe','dorm']);
 assert.equal(textures.shop.image.src,'preview');
 for(let i=0;i<90;i++)visit(-320,true);
 await turn();
 assert.equal(textures.shop.image.src,'shelves');
 assert.equal(textures.shop.disposed,1);
 assert.equal(renders,3);
 assert.deepEqual(history,['terrain','signs','shop'])
});
test('A failed atlas stays intact, without an endless retry on every frame',async t=>{
 const {history,failed,events,payloads}=browser(t);
 t.mock.method(console,'warn',()=>{});
 const maps=['coarse','core'],textures=make();
 const visit=details(maps,textures,()=>{});
 failed.add('terrain');
 payloads.signs[2]='broken';
 visit(-320,true);
 await turn();
 assert.deepEqual(maps,['coarse','core']);
 assert.ok(textures.signs.every(t=>t.image.src==='preview'&&!t.disposed));
 assert.equal(textures.shop.image.src,'shelves');
 visit(-320,true);
 await turn();
 assert.equal(history.length,3);
 failed.clear();
 payloads.signs[2]='dorm';
 events.dispatchEvent(new Event('online'));
 await turn();
 assert.deepEqual(maps.map(m=>m.src),['outside','campus']);
 assert.equal(textures.signs[2].image.src,'dorm');
 assert.equal(history.length,5)
});
test('Plan-only browsers can enhance the map without a 3D scene',async t=>{
 const {history}=browser(t),maps=[];
 const visit=details(maps,null,()=>{});
 visit(-320,true);
 await turn();
 assert.deepEqual(history,['terrain']);
 assert.equal(maps[1].src,'campus')
});
test('The character comes from the local versioned bundle, with one retry on failure',async t=>{
 const {history,failed}=browser(t);
 assert.equal(new TextDecoder().decode(await studentBytes()),'model');
 failed.add('student');
 await assert.rejects(studentBytes(),/Cannot load student/);
 assert.deepEqual(history,['student','student','student'])
});
