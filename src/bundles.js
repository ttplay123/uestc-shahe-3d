// The build includes only fixed, content-addressed URLs. Nothing from
// location.hash or the search box can select a script or a remote host.
function readBundle(key){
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
 const blob=await readBundle(key).catch(()=>readBundle(key));
 const src=atob(blob),bytes=new Uint8Array(src.length);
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

// Upgrade the same objects already bound to the ground shaders, sign
// batches and shop materials. Retain the small map if a request fails.
export function details(maps,textures,dirty){
 const started=new Set();
 function request(key,slots,plan=false){
   if(started.has(key))return;
   started.add(key);
   idle(async()=>{
     try{
       const urls=await readBundle(key);
       if(!Array.isArray(urls)||urls.length!==slots.length)throw Error('Incomplete '+key);
       const images=await Promise.all(urls.map(decode));
       images.forEach((img,i)=>{
         if(plan)maps[i]=img;
         const texture=slots[i];
         if(texture){
           texture.dispose();
           texture.image=img;
           texture.needsUpdate=true
         }
       });
       dirty()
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
