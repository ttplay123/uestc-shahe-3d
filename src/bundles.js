// The build includes only fixed, content-addressed URLs. Nothing from
// location.hash or the search box can select a script or a remote host.
export function readBundle(key){
 return new Promise((resolve,reject)=>{
   const el=document.createElement('script');
   el.src=__CAMPUS_FILES__[key];
   el.fetchPriority=key==='student'?'high':'low';
   el.onload=el.onerror=()=>{
     const value=el.payload;
     el.remove();
     if(value)resolve(value);
     else reject(new Error('Cannot load '+key))
   };
   document.head.append(el)
 })
}
export const studentBytes=()=>modelBytes('student');
export const bicycleBytes=()=>modelBytes('bicycle');
async function modelBytes(key){
 // Retry a transient failure once. Both models have independent fallbacks.
 return base64(await readBundle(key).catch(()=>readBundle(key)))
}
function base64(data){
 if(Uint8Array.fromBase64)return Uint8Array.fromBase64(data);
 const src=atob(data),bytes=new Uint8Array(src.length);
 for(let i=0;i<bytes.length;i++)bytes[i]=src.charCodeAt(i);
 return bytes
}

function idle(fn){
 if(window.requestIdleCallback)requestIdleCallback(fn,{timeout:1100});
 else setTimeout(fn,45)
}
async function decode(url){
 const image=new Image();
 image.src=url;
 await image.decode();
 return image
}

// HTML image uploads with UNPACK_FLIP_Y_WEBGL can occupy a whole frame
// for a shopfront atlas. Prepare the flipped pixels off the draw path.
// Keep the upright originals for the 2D map. Older WebKit implementations
// ignore flipY on ImageBitmap, so test it with two known pixels first.
async function supportsFlip(){
 if(!globalThis.createImageBitmap)return false;
 try{
   const pixels=new ImageData(new Uint8ClampedArray([255,0,0,255,0,0,255,255]),1,2);
   const c=document.createElement('canvas');c.width=1;c.height=2;
   const ctx=c.getContext('2d',{willReadFrequently:true});
   ctx.putImageData(pixels,0,0);
   const sample=await new Promise(resolve=>c.toBlob(resolve));
   ctx.clearRect(0,0,1,2);
   const map=await createImageBitmap(sample,{imageOrientation:'flipY'});
   ctx.drawImage(map,0,0);map.close();
   return ctx.getImageData(0,0,1,1).data[2]===255
 }catch{return false}
}
// Keep the small preview until a replacement has decoded. Upload at
// most one large atlas between frames, outside the camera interpolation.
export function details(maps,textures,dirty,flying=()=>false){
 const started=new Set(),pending=[];
 let flip;
 function flush(){
   if(!flying()){
     const {img,texture,last}=pending.shift();
     texture.dispose();
     texture.image=img;
     texture.needsUpdate=true;
     textures.upload(texture);
     if(last)dirty()
   }
   if(pending.length)requestAnimationFrame(()=>idle(flush))
 }
 // Creating an ImageBitmap from a decoded HTML image can copy tens of
 // megabytes synchronously. Decoding the compressed Blob lets the
 // browser do both decoding and orientation off the main thread.
 async function pixels(url,canFlip){
   const prefix='data:image/webp;base64,';
   if(canFlip&&url.startsWith(prefix)){
     try{
       const blob=new Blob([base64(url.slice(prefix.length))],{type:'image/webp'});
       return await createImageBitmap(blob,{imageOrientation:'flipY',premultiplyAlpha:'none',colorSpaceConversion:'none'})
     }catch{/* Unsupported image options: keep browser-native flipping. */}
   }
   return decode(url)
 }
 function request(key,slots,plan=false){
   if(started.has(key))return;
   started.add(key);
   idle(async()=>{
     try{
       const urls=await readBundle(key);
       if(!Array.isArray(urls)||urls.length!==slots.length)throw Error('Incomplete '+key);
       const canFlip=textures&&await (flip??=supportsFlip());
       // Keep a sign set atomic on failure. Both map orientations refer
       // to the same resolution and the plan can also run without GL.
       const batch=await Promise.all(urls.map(async(url,i)=>{
         const texture=slots[i];
         const img=texture?await pixels(url,canFlip):null;
         const upright=plan?img instanceof Image?img:await decode(url):null;
         return {texture,img,upright}
       }));
       if(plan)batch.forEach(({upright},i)=>maps[i]=upright);
       const uploads=batch.filter(o=>o.texture);
       if(!uploads.length){if(plan)dirty();return}
       uploads.at(-1).last=true;
       if(pending.push(...uploads)===uploads.length)idle(flush)
     }catch(error){
       console.warn('保留预览贴图',key,error);
       window.addEventListener('online',()=>{started.delete(key);request(key,slots,plan)},{once:true})
     }
   })
 }
 return (x,nearStore)=>{
   if(!started.has('terrain'))request('terrain',textures?.ground||[null,null],true);
   if(!textures)return;
   if(x<-201||nearStore)request('signs',textures.signs);
   if(nearStore&&!started.has('shop'))request('shop',[textures.shop])
 }
}
