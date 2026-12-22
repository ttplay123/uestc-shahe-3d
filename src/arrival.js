// Runs while the application bundle is still in flight. Do not forward
// practice keystrokes into the walk controller on the first frame.
(()=>{
 const get=id=>document.getElementById(id);
 const screen=get('progress'),walker=get('arrivalStudent');
 const events=new AbortController(),options={signal:events.signal};
 const keys=screen.querySelectorAll('kbd'),tabs=screen.querySelectorAll('[data-scheme]');
 const notes=[
   '按住 W 或 ↑ 前进。行走中也可以用 A、D 调整方向。',
   '第三人称轻点掉头，按住继续走。第一人称按住后退。',
   '轻点向左微调，长按转得更快，松开就停。',
   '轻点向右微调，长按转得更快，松开就停。',
   '按住 Shift 或按 R 切换跑步，在开阔处直跑会自动加速。',
   '按空格跳跃。蹲下时也可以直接跳。',
   '按 C 蹲下，再按一次站起来。',
   '靠近单车按 E 骑行，室外也能按 B 取车。室内按 E 或 1 开关浴帘和隔间门。',
   '按 V 在第一人称和第三人称之间切换。'
 ];
 function scheme(mode){
   for(const tab of tabs)tab.setAttribute('aria-pressed',String(tab.dataset.scheme===mode));
   get('introTouch').hidden=mode!=='touch';
   get('introKeys').hidden=mode!=='keys'
 }
 for(const tab of tabs)tab.addEventListener('click',()=>scheme(tab.dataset.scheme),options);
 scheme(matchMedia('(pointer:coarse)').matches?'touch':'keys');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)'),poster=walker.src;
 let cycle;
 function preview(){
   if(reduced.matches){walker.src=poster;return}
   cycle=new Image();
   cycle.fetchPriority='high';
   cycle.onload=()=>{if(cycle&&!reduced.matches&&!screen.hidden)walker.src=cycle.src};
   cycle.src=walker.dataset.cycle
 }
 preview();
 reduced.addEventListener('change',preview,options);
 const pressed=new Set();
 const clear=()=>{pressed.clear();for(const k of keys)k.classList.remove('press')};
 function practice(e){
   if(e.metaKey||e.ctrlKey||e.altKey||e.target.matches?.('button')&&e.code==='Space')return;
   keys.forEach((key,i)=>{
     const codes=key.dataset.key.split(' ');
     if(!codes.includes(e.code))return;
     e.preventDefault();e.stopImmediatePropagation();
     if(e.repeat)return;
     if(e.type==='keydown'){
       scheme('keys');
       get('keyHint').textContent=notes[i];pressed.add(e.code)
     }else pressed.delete(e.code);
     key.classList.toggle('press',codes.some(c=>pressed.has(c)))
   })
 }
 window.addEventListener('keydown',practice,{...options,capture:true});
 window.addEventListener('keyup',practice,{...options,capture:true});
 window.addEventListener('blur',clear,options);
 get('retryCampus').onclick=()=>location.reload();
 function fail(){
   if(screen.hidden)return;
   screen.classList.add('arrivalError');
   get('arrivalNote').textContent=navigator.onLine?'校园载入失败，请重试':'连接已断开，请联网后重试';
   get('retryCampus').hidden=false
 }
 screen.addEventListener('campuserror',fail,options);
 window.addEventListener('error',e=>{
   if(e.target?.id==='campusApp'||e.filename&&e.filename===get('campusApp')?.src)fail()
 },{...options,capture:true});
 screen.addEventListener('campusready',()=>{
   events.abort();
   walker.removeAttribute('src');
   get('arrivalScene').removeAttribute('src');
   cycle=null
 },{once:true})
})();
