// Screen Orientation is optional (notably in iOS browsers and webviews).
// Rotate the *whole* walk stage on portrait-only screens. Stick and drag
// deltas are in physical CSS pixels, so apply the inverse rotation once.
export const rotated=()=>document.body.hasAttribute('data-rotated');
export const screenAxes=(x,y,turned=rotated())=>turned?[y,-x]:[x,y];

export function walkDisplay(rig,button){
 let requested=false,owned=false,locked=false,revision=0;
 const doc=document,body=doc.body,stage=doc.getElementById('stage');
 function sync(){
   const rotate=requested&&rig.active==='walk'&&innerHeight>innerWidth;
   const changed=rotated()!==rotate;
   body.toggleAttribute('data-rotated',rotate);
   button.setAttribute('aria-pressed',String(requested));
   button.textContent=requested?'还原':'横屏';
   button.title=requested?'恢复自动方向':'横屏漫游';
   if(changed)rig.releaseInputs();
   if(rotate){
     stage.style.width=innerHeight+'px';stage.style.height=innerWidth+'px'
   }else{
     stage.style.removeProperty('width');stage.style.removeProperty('height')
   }
   if(changed||rotate)rig.resize()
 }
 function unlock(){
   if(locked){try{screen.orientation.unlock()}catch{}locked=false}
 }
 function restore(){
   if(!requested)return;
   requested=false;revision++;unlock();sync();
   if(owned&&doc.fullscreenElement)doc.exitFullscreen().catch(()=>{});
   owned=false
 }
 async function landscape(){
   if(requested){restore();return}
   if(rig.active!=='walk')return;
   const token=++revision;
   requested=true;sync();
   if(!screen.orientation?.lock)return;
   try{
     if(!doc.fullscreenElement&&doc.fullscreenEnabled){
       await doc.documentElement.requestFullscreen();
       if(token!==revision){
         if(!requested&&doc.fullscreenElement)await doc.exitFullscreen();
         return
       }
       owned=true
     }
     locked=true;
     await screen.orientation.lock('landscape')
   }catch{
     // The portrait fallback is already visible, even if lock() hangs.
     if(token===revision)unlock()
   }
   if(token===revision)sync()
 }
 button.addEventListener('click',landscape);
 window.addEventListener('resize',sync);
 doc.addEventListener('fullscreenchange',()=>{
   if(requested&&!doc.fullscreenElement){owned=false;restore()}
   else sync()
 });
 // Do not undo landscape when the return-to-start button restarts a walk.
 new MutationObserver(()=>{if(rig.active!=='walk')restore()})
   .observe(body,{attributes:true,attributeFilter:['data-active']});
 sync()
}
