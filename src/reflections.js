import {CubeTexture,SRGBColorSpace} from 'three';
import {readBundle} from './bundles.js';

// One row per fixed eye, six CubeTexture faces per row. The data is from
// scripts/reflection-views.mjs. Keeping the cube and its dimensions stable
// lets every reflective material reuse its program, even after a time change.
export function reflectionMaps(low,redraw){
 const size=low?96:256;
 const faces=Array.from({length:6},()=>{
   const c=document.createElement('canvas');
   c.width=c.height=size;
   return c.getContext('2d',{alpha:false,willReadFrequently:true})
 });
 const texture=new CubeTexture(faces.map(ctx=>ctx.canvas));
 texture.colorSpace=SRGBColorSpace;
 const rows=__CAMPUS_FILES__.previews;
 const images=[],started=new Set();
 let time=0,site=-1,current;
 function show(){
   const img=images[time]||small[time];
   if(site<0||img===current)return;
   if(!img){
     for(const ctx of faces){ctx.fillStyle=['#a5b8ca','#be9582','#253343'][time];ctx.fillRect(0,0,size,size)}
     texture.needsUpdate=true;current=img;return
   }
   const side=img.width/6;
   for(const [i,ctx] of faces.entries()){
     ctx.drawImage(img,i*side,site*side,side,side,0,0,size,size)
   }
   texture.needsUpdate=true;current=img
 }
 async function decode(url){
   const img=new Image();img.src=url;await img.decode();
   if(!img.width||img.width%6||img.height*6!==img.width*4)throw Error('Invalid reflection atlas');
   return img
 }
 const small=[];
 // A bad preview must not cancel the whole WebGL scene. If a time
 // is selected while decoding, apply the result only for that time.
 const ready=Promise.all((rows||[]).map(async (url,n)=>{
   try{small[n]=await decode(url)}
   catch(error){console.warn('预览反射载入失败',error)}
   if(time===n&&site>=0){show();redraw?.()}
 }));
 async function upgrade(n){
   started.add(n);
   try{
     images[n]=await decode(await readBundle('reflection'+n));
     if(time===n){show();redraw?.()}
   }catch(error){
     console.warn('保留预览反射',error);
     window.addEventListener('online',()=>{started.delete(n);redraw?.()},{once:true})
   }
 }
 return {texture,ready,select(row,n){
   if(!rows)return;
   if(site!==row||time!==n){site=row;time=n;current=null;show()}
   if(!started.has(n))upgrade(n)
 }}
}
