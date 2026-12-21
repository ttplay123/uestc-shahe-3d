import {readFile,writeFile,mkdir}from'node:fs/promises';
import {deflateRawSync} from 'node:zlib';
import {build} from 'esbuild';
import './catalog.mjs';
// Bake Xinyuan's polygon cuts. The clipping library and survey operations
// are not needed on a mobile device, nor does the site require a server.
// Keep the map portable. Store compressed model bytes in the single HTML,
// and only inflate them in WebGL mode. No CDN or cross-origin GLB fetch.
const model={name:'student-glb',setup(b){
 b.onLoad({filter:/\.glb$/},async({path})=>({
   contents:deflateRawSync(await readFile(path),{level:9}),loader:'binary'
 }))
}};
const paving={name:'campus-surfaces',setup(build){
 build.onLoad({filter:/[\\/]south-surface-plan\.js$/},async()=>{
   const {southSurfaces}=await import('../src/south-surface-plan.js');
   return {contents:'export const southSurfaces='+JSON.stringify(southSurfaces)}
 })
 build.onLoad({filter:/[\\/]xin-surface-plan\.js$/},async()=>{
   const {xinSurfaces}=await import('../src/xin-surface-plan.js');
   return {contents:'export const xinSurfaces='+JSON.stringify(xinSurfaces)}
 })
 build.onLoad({filter:/[\\/]west-surface-plan\.js$/},async()=>{
   const {westSurfaces,yellowGrid}=await import('../src/west-surface-plan.js');
   return {contents:'export const westSurfaces='+JSON.stringify(westSurfaces)+',yellowGrid='+JSON.stringify(yellowGrid)}
 })
}};
const result=await build({plugins:[paving,model],entryPoints:['src/app.js'],bundle:true,write:false,loader:{'.webp':'dataurl','.jpg':'dataurl'},minify:true,charset:'utf8',format:'iife',target:['chrome110','edge110','safari16'],legalComments:'none'});
const read=p=>readFile(p,'utf8');
const [tpl,css]=await Promise.all([read('src/site.html'),read('src/site.css')]);
const script=result.outputFiles[0].text.replace(/<\/script/gi,'<\\/script');
let license=await read('src/art/student-notices.txt');
for(const lib of ['three','lucide','dijkstrajs']){
 const path='node_modules/'+lib+'/';
 const txt=await read(path+'LICENSE').catch(()=>read(path+'LICENSE.md').catch(()=>read(path+'LICENSE.txt')));
 license+='\n'+lib+'\n'+txt;
}
const html=tpl.replace('/*STYLE*/',()=>css).replace('/*APP*/',()=> '/*\n'+license.replace(/\*\//g,'* /')+'\n*/\n'+script);
await mkdir('docs',{recursive:true});
await writeFile('docs/index.html',html);await writeFile('docs/.nojekyll','');
console.log('Built docs/index.html',Math.round(Buffer.byteLength(html)/1024),'KiB');
