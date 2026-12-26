// Optional offline authoring pass. Run from the project directory with
// Playwright accessible to Node and the Chrome channel installed.
// No video, campus photograph, EXIF or remote request enters the atlas.
import {build} from 'esbuild';
import sharp from 'sharp';
import {createRequire} from 'node:module';
import {writeFile} from 'node:fs/promises';
import {libraryMesh} from './library-pack.mjs';
import {packedLawn} from './lawn.mjs';
const {chromium}=createRequire(import.meta.url)('playwright');
const width=224,height=96,cols=5;
const source=`
 import * as T from 'three';
 import {world,terrain} from './src/environment.js';
 import {glassKey} from './src/entry-glass.js';
 window.capture=async()=>{
   const canvas=document.querySelector('canvas');
   const size=288;
   const camera=new T.PerspectiveCamera(94,1,.079,3100);
   const maps=terrain.map(x=>{const img=new Image();img.src=x.url;return img});
   const engine=await world(canvas,false,maps,camera);
   await engine.shaders;engine.overlay(false);
   const {scene,renderer}=engine;
   renderer.setSize(size,size);
   const gates=scene.getObjectByName('Entry glass');
   gates.visible=false;
   const m=new T.Matrix4();
   const scratch=document.createElement('canvas');scratch.width=scratch.height=size;
   const ctx=scratch.getContext('2d',{willReadFrequently:true});
   const keys=[],cols=${cols},rows=Math.ceil(gates.count/cols);
   const pano=document.createElement('canvas'),w=${width},h=${height};
   pano.width=w*cols;pano.height=h*rows;
   const output=pano.getContext('2d');
   const focal=size*.5/Math.tan(47*Math.PI/180);
   for(let i=0;i<gates.count;i++){
     gates.getMatrixAt(i,m);
     keys.push(glassKey(m));
     const e=m.elements,az=Math.atan2(e[8],e[10]);
     camera.position.set(e[12]+Math.sin(az)*.465,e[13],e[14]+Math.cos(az)*.465);
     const image=output.createImageData(w,h);
     for(const half of [0,1]){
       const yaw=(.5-half)*Math.PI*.5;
       camera.rotation.set(0,Math.PI+az+yaw,0,'YXZ');
       camera.updateMatrixWorld();
       engine.render(camera);
       ctx.drawImage(canvas,0,0);
       const frame=ctx.getImageData(0,0,size,size).data;
       for(let x=0;x<w/2;x++){
         const theta=Math.PI*((x+.5)/w-.25),a=size*.5+Math.tan(theta)*focal;
         for(let y=0;y<h;y++){
           const angle=((y+.5)/h-.5)*68*Math.PI/180;
           const b=size*.5+Math.tan(angle)*focal/Math.cos(theta);
           const j=(Math.floor(a)+size*Math.floor(b))*4;
           const k=(x+half*w/2+y*w)*4;
           image.data.set(frame.subarray(j,j+4),k)
         }
       }
     }
     output.putImageData(image,i%cols*w,Math.floor(i/cols)*h);
   }
   return {keys,cols,rows,png:pano.toDataURL().split(',')[1]}
 };
`;
const result=await build({stdin:{contents:source,resolveDir:process.cwd()},bundle:true,write:false,
 loader:{'.jpg':'dataurl','.webp':'dataurl'},
 define:{__TEACHING_MESH__:JSON.stringify(await libraryMesh('teaching-fittings')),__LIBRARY_MESH__:JSON.stringify(await libraryMesh()),__LAWN_ATLAS__:JSON.stringify(await packedLawn()),__CAMPUS_FILES__:'{}'},
 plugins:[{name:'omit-previous-atlas',setup(b){
   b.onLoad({filter:/entry-views\.json$/},()=>({contents:'{"keys":[],"cols":1,"rows":1,"data":""}',loader:'json'}))
 }}],target:'chrome110',format:'iife'});
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
try{
 const p=await browser.newPage({viewport:{width:288,height:288}});
 const errors=[];
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,600))});
 p.on('pageerror',e=>errors.push(e.message));
 await p.setContent('<canvas width="288" height="288"></canvas>');
 await p.addScriptTag({content:result.outputFiles[0].text});
 if(errors.length)throw Error(errors.join('\n'));
 const {png,keys,rows}=await p.evaluate(()=>window.capture());
 if(errors.length)throw Error(errors.join('\n'));
 if(keys.length<18||new Set(keys).size!==keys.length)throw Error('Check glass coordinates');
 const img=sharp(Buffer.from(png,'base64'));
 for(let i=0;i<keys.length;i++){
   const {channels}=await img.clone().extract({left:i%cols*width,top:Math.floor(i/cols)*height,width,height}).raw().toBuffer().then(s=>sharp(s,{raw:{width,height,channels:4}}).stats());
   if(channels[1].stdev<3||channels[3].min<255)throw Error('Check exposure at '+keys[i])
 }
 const webp=await img.removeAlpha().blur(.72).webp({quality:60,effort:6}).toBuffer();
 await writeFile('src/art/entry-views.json',JSON.stringify({keys,cols,rows,data:webp.toString('base64')})+'\n');
 console.log('Reflections',keys.length,'WebP bytes',webp.length);
}finally{await browser.close()}
