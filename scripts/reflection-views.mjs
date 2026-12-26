// Optional authoring pass, like entry-views.mjs. Re-run when these
// skylines change. Only the local campus renderer supplies pixels.
import {build} from 'esbuild';
import {createRequire} from 'node:module';
import {writeFile} from 'node:fs/promises';
import sharp from 'sharp';
import {libraryMesh} from './library-pack.mjs';
import {packedLawn} from './lawn.mjs';
const {chromium}=createRequire(import.meta.url)('playwright');
const side=256;
const source=`
 import * as T from 'three';
 import {world,terrain} from './src/environment.js';
 import {v3} from './src/architecture.js';
 import {main} from './src/places.js';
 import {west} from './src/west-layout.js';
 import {libraryPoint} from './src/library-layout.js';
 const sites=[v3(libraryPoint(0,6.5),8.6),v3(main(8,22),7.4),v3(main(141.86,17.91),6.1),v3(west.at(-11.4,8.56),6.417)];
 // Three negates X for CubeTexture files. The top of the +Y face is -Z.
 const directions=[[-1,0,0],[1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]];
 const size=${side},canvas=document.querySelector('canvas');
 const camera=new T.PerspectiveCamera(90,1,.35,3000);
 const maps=terrain.map(x=>{const img=new Image();img.src=x.url;return img});
 let engine;
 window.capture=async(time)=>{
   if(!engine){
     engine=await world(canvas,false,maps,camera);
     await engine.shaders;
     engine.overlay(false);engine.renderer.setSize(size,size);
     engine.scene.traverse(o=>{
       for(const m of [o.material].flat())if(m?.envMap?.isCubeTexture)m.visible=false
     });
   }
   const atlas=document.createElement('canvas');
   atlas.width=6*size;atlas.height=sites.length*size;
   const ctx=atlas.getContext('2d',{alpha:false});
   engine.setTime(time);
   for(const [row,eye] of sites.entries()){
     camera.position.copy(eye);
     for(const [col,[x,y,z]] of directions.entries()){
       camera.up.set(0,y?0:1,-y);
       camera.lookAt(eye.x+x,eye.y+y,eye.z+z);
       camera.updateMatrixWorld();
       engine.render(camera);
       ctx.drawImage(canvas,col*size,row*size)
     }
   }
   if(engine.renderer.getContext().isContextLost())throw Error('WebGL lost');
   return atlas.toDataURL().split(',')[1]
 };
`;
const result=await build({stdin:{contents:source,resolveDir:process.cwd()},bundle:true,write:false,
 loader:{'.jpg':'dataurl','.webp':'dataurl'},target:'chrome110',format:'iife',
 define:{__TEACHING_MESH__:JSON.stringify(await libraryMesh('teaching-fittings')),__LIBRARY_MESH__:JSON.stringify(await libraryMesh()),__LAWN_ATLAS__:JSON.stringify(await packedLawn()),__CAMPUS_FILES__:'{}'}});
const browser=await chromium.launch({channel:'chrome',args:['--enable-gpu','--enable-unsafe-swiftshader']});
try{
 const page=await browser.newPage({viewport:{width:side,height:side}});
 const errors=[];
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,500))});
 page.on('pageerror',e=>errors.push(e.message));
 await page.setContent('<canvas></canvas>');
 await page.addScriptTag({content:result.outputFiles[0].text});
 if(errors.length)throw Error(errors.join('\n'));
 const images=[];
 for(let t=0;t<3;t++){
   const png=await page.evaluate(time=>window.capture(time),t);
   if(errors.length)throw Error(errors.join('\n'));
   const source=sharp(Buffer.from(png,'base64'));
   const webp=await source.webp({quality:85,effort:6}).toBuffer();
   console.log('Light',t,webp.length,'bytes');
   images.push(webp)
 }
 for(const [i,img] of images.entries())await writeFile('src/art/reflection-'+i+'.webp',img);
}finally{await browser.close()}
