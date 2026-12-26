import {mkdir,readFile,readdir,unlink,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {deflateRawSync,gzipSync} from 'node:zlib';
import sharp from 'sharp';
import {build} from 'esbuild';
import './catalog.mjs';
import {libraryMesh} from './library-pack.mjs';
import {packedLawn} from './lawn.mjs';
import {packedStudent} from './student.mjs';
import {pack} from 'gltfpack';

// Use relative, immutable URLs, including when opening docs/index.html on
// disk. Classic scripts can pass bytes to the file:// page without fetch,
// relaxed browser permissions, a service worker, or a second WebGL canvas.
const read=p=>readFile(p,'utf8');
const files=new Map();
function asset(name,bytes,type='js'){
 const id=createHash('sha256').update(bytes).digest('hex').slice(0,16);
 const file=name+'-'+id+'.'+type;
 files.set(file,bytes);
 return './assets/'+file
}
function packFile(name,value){
 return asset(name,'document.currentScript.payload='+JSON.stringify(value)+';\n')
}
const student=packFile('student',deflateRawSync(await packedStudent(),{level:9}).toString('base64'));
// One shared, non-blocking mesh for all parked and rideable bicycles.
const vehicle=await readFile('src/art/bicycle.glb');
let bicycle;
await pack(['-i','bike.glb','-o','fleet.glb','-cc','-ce','ext','-kn','-km','-vpf','-vp','16'],{
 read:()=>vehicle,write:(_,bytes)=>{bicycle=packFile('bicycle',deflateRawSync(bytes,{level:9}).toString('base64'))}
});
if(!bicycle)throw Error('Missing bicycle model');
const poster=await readFile('src/art/arrival-still.webp');
const view=asset('view',await readFile('src/art/arrival-view.webp'),'webp');
const walk=asset('walk',await readFile('src/art/arrival-walk.webp'),'webp');
const previews=new Map();
async function textures(group,items){
 const images=await Promise.all(items.map(async ([name,width])=>{
   const data=await readFile('src/art/'+name+'.webp');
   const sample=await sharp(data).resize({width}).webp({quality:72,alphaQuality:78,effort:5}).toBuffer();
   previews.set(name+'.webp',sample);
   return 'data:image/webp;base64,'+data.toString('base64')
 }));
 return packFile(group,images)
}
const terrain=await textures('terrain',[['terrain-outside',320],['terrain-campus',800]]);
const signs=await textures('xinyuan',[['xin-signs',512],['gui-signs',512],['dorm-signs',288]]);
const shop=await textures('market',[['market',448]]);
// The first frame only needs the small atlases. Fetch the full six
// faces of each viewpoint for the chosen time from a separate file.
const reflectionFiles={},reflectionPreviews=[];
for(let i=0;i<3;i++){
 const webp=await readFile('src/art/reflection-'+i+'.webp');
 const thumb=await sharp(webp).resize(6*40,4*40).webp({quality:79,effort:5}).toBuffer();
 reflectionPreviews.push('data:image/webp;base64,'+thumb.toString('base64'));
 reflectionFiles['reflection'+i]=packFile('reflection'+i,'data:image/webp;base64,'+webp.toString('base64'))
}
const samples={name:'preview-textures',setup(b){
 b.onLoad({filter:/\.webp$/},({path})=>{
   const sample=previews.get(path.split(/[\\/]/).pop());
   if(sample)return {contents:sample,loader:'dataurl'}
 })
}};
// Bake polygon cuts once. No clipping library or field calculations on a phone.
const paving={name:'campus-surfaces',setup(build){
 build.onLoad({filter:/[\\/](north|south|west|xin)-surface-plan\.js$/},async({path})=>{
   const {campusPaving}=await import('../src/campus-paving.js');
   const district=path.split(/[\\/]/).pop().split('-')[0];
   let contents='export const '+district+'Surfaces='+JSON.stringify(campusPaving[district]);
   if(district==='west'){
     const {yellowGrid}=await import('../src/west-surface-plan.js');
     contents+=',yellowGrid='+JSON.stringify(yellowGrid)
   }
   return {contents}
 })
}};
const result=await build({plugins:[paving,samples],entryPoints:['src/app.js'],bundle:true,write:false,
 define:{__TEACHING_MESH__:JSON.stringify(await libraryMesh('teaching-fittings')),__LIBRARY_MESH__:JSON.stringify(await libraryMesh()),__LAWN_ATLAS__:JSON.stringify(await packedLawn()),__CAMPUS_FILES__:JSON.stringify({student,terrain,signs,shop,bicycle,...reflectionFiles,previews:reflectionPreviews})},
 loader:{'.webp':'dataurl','.jpg':'dataurl'},minify:true,charset:'utf8',format:'iife',
 target:['chrome110','edge110','safari16'],legalComments:'none'});
let license=await read('src/art/student-notices.txt');
for(const lib of ['three','lucide','dijkstrajs']){
 const path='node_modules/'+lib+'/';
 const txt=await read(path+'LICENSE').catch(()=>read(path+'LICENSE.md').catch(()=>read(path+'LICENSE.txt')));
 license+='\n'+lib+'\n'+txt;
}
const app=asset('campus','/*\n'+license.replace(/\*\//g,'* /')+'\n*/\n'+result.outputFiles[0].text);
const [tpl,css,arrival,boot]=await Promise.all(['site.html','site.css','arrival.css','arrival.js'].map(p=>read('src/'+p)));
const html=tpl.replace('/*STYLE*/',()=>css+'\n'+arrival)
 .replace('/*BOOT*/',()=>boot)
 .replaceAll('%STILL%','data:image/webp;base64,'+poster.toString('base64'))
 .replaceAll('%VIEW%',view).replaceAll('%WALK%',walk).replaceAll('%STUDENT%',student).replaceAll('%APP%',app);
const dir='docs/assets/';
await mkdir(dir,{recursive:true});
for(const [file,bytes] of files)await writeFile(dir+file,bytes);
await writeFile('docs/index.html',html);
await writeFile('docs/.nojekyll','');
// Only prune obsolete assets generated by this builder.
for(const file of await readdir(dir)){
 if(!files.has(file)&&/^(?:campus|student|bicycle|terrain|xinyuan|market|walk|view|reflection[0-2])-[a-f0-9]{16}\.(?:js|webp)$/.test(file))await unlink(dir+file)
}
const size=bytes=>gzipSync(bytes).length;
const first=[html,...[app,student,walk,view].map(s=>files.get(s.slice(9)))];
console.log('Built docs/index.html and',files.size,'assets. Estimated transfer with gzip:');
console.log('HTML',size(html),'bytes; through first playable frame',first.reduce((sum,b)=>sum+size(b),0),'bytes.');
for(const [name,bytes] of files)console.log(name,size(bytes),'bytes');
