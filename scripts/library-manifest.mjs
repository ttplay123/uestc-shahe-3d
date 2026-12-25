// Run from the repository root. Only compact geometry is shipped to the game.
import {libraryAreas} from '../src/library-design.js';
import {writeFile} from 'node:fs/promises';
import {at,library,rearGate} from '../src/library-furniture.js';
import {bladeProfile} from '../src/library-entrance.js';
import {portal} from './library-portal.mjs';
import {createRequire} from 'node:module';
import {build} from 'esbuild';
import {plateKey} from '../src/library-graphics.js';

const zones=libraryAreas().map(a=>a.make());
zones.push(portal());
const components=new Map(),styles=new Set();
let count=0;
for(const {name,items} of zones)for(const item of items){
 if(!item.flat(2).every(v=>typeof v==='string'||Number.isFinite(v)))
   throw Error('Bad transform '+name+' '+item);
 count++;
 if(item[0]==='m')components.set(item[1],(components.get(item[1])||0)+1);
 if(item[0]==='l')styles.add(item[11])
}
const data={title:'电子科技大学沙河校区 · 图书馆',origin:at(0,0),az:library.az,zones,bladeProfile,rearGate};
const dest=process.argv[2];
// Optional Playwright installation to bake browser typography into
// the .blend. The normal site build does not need a browser.
if(dest&&process.argv[3]){
 const {chromium}=createRequire(import.meta.url)(process.argv[3]);
 const browser=await chromium.launch({channel:'chrome',headless:true});
 try{
   const result=await build({entryPoints:['src/library-graphics.js'],format:'iife',globalName:'graphics',bundle:true,write:false});
   const page=await browser.newPage();
   await page.addScriptTag({content:result.outputFiles[0].text});
   const labels=zones.flatMap(o=>o.items.filter(i=>i[0]==='l'));
   const {urls,entries}=await page.evaluate(labels=>{
     const {pages,entries}=graphics.plates([{items:labels}]);
     return {urls:pages.map(a=>a.toDataURL()),entries:[...entries.entries()]}
   },labels);
   const atlas=new Map(entries);
   data.plates=[];
   for(const [i,url] of urls.entries()){
     const name=dest+'.'+i+'.png';data.plates.push(name);
     await writeFile(name,Buffer.from(url.split(',')[1],'base64'))
   }
   for(const item of labels){
     const {page,u,v,du,dv}=atlas.get(plateKey(item));
     item.push(page,u,v,du,dv)
   }
 }finally{await browser.close()}
}
if(dest)await writeFile(dest,JSON.stringify(data,(_,v)=>typeof v==='number'?Math.round(v*1000000)/1000000:v));
console.log(zones.length+' areas, '+count+' elements, '+components.size+' Blender masters');
console.log(Object.fromEntries(components),[...styles]);
