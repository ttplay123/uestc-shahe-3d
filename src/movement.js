import {places,itinerary} from './places.js';
import {$,icon,iconButton,mount,setIcon,escapeText as esc} from './ui.js';

export function movement(rig,app){
 const walkBar=$('#walkBar'),tourBar=$('#tourBar'),pad=$('#pad');
 let index=0,timer=0,playing=false,finished=false,speed=6,wasJourney=false;
 const exit=iconButton('stopMode','退出','X');
 const bar='<div class="progressline"><i></i></div>';
 const toggle=(id,key)=>'<button id="'+id+'" class="walkToggle" aria-keyshortcuts="'+key+'"></button>';
 let startName='',lastState='';
 const notice=$('#entryNotice');
 const use=$('#interact'),run=$('#sprintTouch'),bend=$('#crouchTouch'),jump=$('#jumpTouch');
 const touch=matchMedia('(any-pointer:coarse)');
 function padLayout(){
   pad.hidden=rig.active!=='walk'||!touch.matches&&innerWidth>900
 }
 window.addEventListener('resize',padLayout);
 touch.addEventListener('change',padLayout);
 // Trigger on touch-down, independent of fingers still holding the stick.
 // A synthetic click may follow the tap. Keyboard clicks have detail zero.
 function bindGame(button,action){
   button.addEventListener('pointerdown',e=>{
     if(e.button!==0||button.disabled)return;
     e.preventDefault();action()
   });
   button.onclick=e=>{if(e.detail===0)action()}
 }
 bindGame(use,()=>rig.action('use'));
 bindGame(run,rig.changePace);
 const riding=()=>document.body.hasAttribute('data-cycling');
 bindGame(bend,()=>rig.action(riding()?'cycle':'crouch'));
 let braking=null;
 jump.addEventListener('pointerdown',e=>{
   if(e.button!==0||braking!==null)return;
   e.preventDefault();
   if(!riding()){rig.action('jump');return}
   braking=e.pointerId;jump.setPointerCapture(e.pointerId);
   rig.action('brake')
 });
 function releaseBrake(e){
   if(braking!==e.pointerId)return;
   braking=null;rig.action('release')
 }
 for(const name of ['pointerup','pointercancel','lostpointercapture'])jump.addEventListener(name,releaseBrake);
 jump.onclick=e=>{
   if(e.detail!==0)return;
   if(riding()){rig.action('brake');setTimeout(()=>rig.action('release'),750)}
   else rig.action('jump')
 };
 function controls(on){
   document.body.toggleAttribute('data-cycling',on);
   braking=null;
   jump.innerHTML=icon(on?'CircleStop':'ArrowUpFromLine',24)+'<span>'+(on?'刹车':'跳跃')+'</span>';
   jump.ariaLabel=on?'按住刹车':'跳跃';
   jump.setAttribute('aria-keyshortcuts',on?'Space S ArrowDown':'Space 3');
   bend.innerHTML=icon(on?'Footprints':'ArrowDownToLine',19)+'<span></span>';
   bend.setAttribute('aria-keyshortcuts',on?'B E 1':'C 2');
   run.ariaLabel=on?'切换骑行加速':'切换跑步';
   mount(jump);mount(bend)
 }
 let currentDoor=null,noticeTimer=0;
 function clearNotice(){
   clearTimeout(noticeTimer);noticeTimer=0;currentDoor=null;
   notice.hidden=true
 }
 function doorNotice(door,idle){
   if(!door){
     if(!currentDoor)return;
     if(!idle)clearNotice();
     else if(!noticeTimer)noticeTimer=setTimeout(clearNotice,1750);
     return
   }
   if(noticeTimer){clearTimeout(noticeTimer);noticeTimer=0}
   if(currentDoor===door)return;
   currentDoor=door;
   notice.querySelector('strong').textContent=door.name;
   notice.querySelector('span').textContent=door.message||'室内场景暂未开放';
   notice.hidden=false
 }
 const sitting={approach:'走向座位',turn:'转身',grasp:'准备拉椅',pull:'拉开椅子',release:'松手',
   align:'走到椅前',lower:'正在坐下',settle:'调整坐姿',seated:'坐下休息',leaving:'离开座位'};
 function walkState({third,inLibrary,running,fast,nearby,crouched,jumping,auto,interact,busy,bike,braking,seated,phase}){
   if(walkBar.hidden)return;
   const on=!!bike;
   if(on!==riding())controls(on);
   if(!wasJourney){
     const label=on?Math.round(bike.speed*3.6)+' km/h':sitting[phase]||'自由漫游';
     const station=$('#stationTitle');
     if(station.textContent!==label)station.textContent=label
   }
   const flags=[third,inLibrary,running,fast,nearby,crouched,jumping,auto,interact,busy,on,braking,bike?.stopping].join();
   if(flags===lastState)return;
   lastState=flags;
   function set(btn,on,glyph,text,action){
     btn.setAttribute('aria-pressed',String(on));btn.title=action;btn.ariaLabel=action;
     btn.innerHTML=icon(glyph,18)+'<span>'+text+'</span>';
     mount(btn)
   }
   set($('#perspective'),third,third?'PersonStanding':'Eye',third?'第三人称':'第一人称',third?'切换到第一人称':'切换到第三人称');
   if(wasJourney)return;
   const toggle=$('#cycleToggle');
   toggle.hidden=seated||!!inLibrary&&!on;
   set(toggle,on,'Bike',bike?.stopping?'停车':on?'下车':'单车',on?'停车下车 (1 / B)':'室外骑车 (1 / B)');
   if(on)set($('#gait'),running,'Gauge',running?'加速中':'加速',running?'切回巡航速度 (R)':'加速骑行 (R)');
   else set($('#gait'),running,running?'Gauge':'Footprints',fast?'加速跑':running?'跑步':crouched?'蹲行':'步行',running?'切换到步行':'切换到跑步');
   run.setAttribute('aria-pressed',String(running));
   run.querySelector('span').textContent=on?(auto?'加速中':running?'巡航':'加速'):auto?(fast?'加速跑':'自动跑'):running?'步行':'跑步';
   bend.setAttribute('aria-pressed',String(crouched));
   bend.ariaLabel=bend.querySelector('span').textContent=on?'下车':crouched?'起身':'蹲下';
   jump.setAttribute('aria-pressed',String(on?!!braking:jumping));
   if(use.querySelector('span').textContent!==interact)use.querySelector('span').textContent=interact;
   use.toggleAttribute('data-seat',seated||interact==='坐下');
   use.disabled=busy;use.hidden=!interact;
   if(interact&&currentDoor&&!currentDoor.priority)clearNotice();
   $('#distance').textContent=on?(bike.stopping?'正在停车':braking?'刹车':running?'加速骑行':nearby||'单车骑行'):nearby||startName
 }
 // On some touch browsers releasing the joystick suppresses the next
 // synthetic click. Use a completed tap on the button itself, preserving
 // keyboard activation and cancelling the duplicate compatibility click.
 function bindAction(button,action){
   button.onclick=action;
   button.addEventListener('touchend',e=>{
     if(e.touches.length||!e.changedTouches.length)return;
     const {clientX:x,clientY:y}=e.changedTouches[0];
     if(!e.cancelable||!button.contains(document.elementFromPoint(x,y)))return;
     e.preventDefault();action()
   },{passive:false})
 }
 function bindExit(){bindAction($('#stopMode'),()=>stop())}
 function stop(restore=true){
   clearNotice();use.hidden=true;if(riding())controls(false);
   if(!rig.active)return;
   clearTimeout(timer);playing=false;
   const showRoute=wasJourney&&restore;
   rig.leave();delete document.body.dataset.active;
   pad.hidden=walkBar.hidden=tourBar.hidden=true;
   walkBar.replaceChildren();tourBar.replaceChildren();
   wasJourney=false;
   if(showRoute)app.resumeRoute();else app.layout()
 }
 function resume(){
   const paused=playing;
   playing=!paused;rig.pause(paused);
   if(finished){finished=false;$('#stationTitle').textContent='沿路漫游'}
   setIcon($('#pauseWalk'),paused?'Play':'Pause',paused?'继续':'暂停')
 }
 function walk(id,journey=false,leg=0,entry=''){
   if(!rig.can3D)return;
   stop(false);
   app.clearForMotion(journey);
   if(!rig.walk(id,journey,leg,entry)){app.resumeRoute();return}
   document.body.dataset.active=rig.active;
   wasJourney=journey;speed=6;playing=true;finished=false;
   padLayout();
   walkBar.hidden=false;lastState='';startName=places[id]?.name||'沙河校区';
   walkBar.innerHTML='<div class="station"><span id="stationTitle">'+(journey?'沿路漫游':'自由漫游')+'</span><small id="distance">'+
     (journey?'':esc(startName))+'</small></div>'+
     (journey?iconButton('pauseWalk','暂停','Pause','icon green')+'<button class="icon speed" id="pace" title="漫游速度" aria-label="漫游速度">1×</button>':
      toggle('cycleToggle','1 B')+toggle('gait','R'))+toggle('perspective','V')+
     (journey?'':iconButton('returnSpot','回到步行起点','RotateCcw'))+exit+(journey?bar:'');
   mount(walkBar);
   bindAction($('#perspective'),rig.changeView);
   if(!journey){
     bindAction($('#gait'),rig.changePace);
     bindAction($('#cycleToggle'),()=>rig.action('cycle'))
   }
   bindExit();
   if(journey){
    $('#pauseWalk').onclick=resume;
    $('#pace').onclick=()=>{speed=speed===6?12:speed===12?24:speed===24?3:6;rig.speed(speed);$('#pace').textContent=speed/6+'×'}
   }else bindAction($('#returnSpot'),()=>walk(id,false,0,entry));
   app.layout()
 }
 function journeyProgress(dist,total,segment,room){
   if(!wasJourney)return;
   const label=room||segment?.hint||journeyLabel(segment);
   const left='剩余 '+Math.ceil(total-dist)+' 米';
   $('#distance').textContent=label&&!finished?label+(innerWidth<=720?'\n':' · ')+left:left;
   $('#walkBar .progressline i').style.width=(dist/total*100)+'%'
 }
 function journeyLabel(segment){
   if(!segment)return '';
   if(segment.construction)return '施工便道';
   const {kind,ascending}=segment;
   if(kind==='bridgeSteps')return ascending?'走上天桥':'走下天桥';
   if(kind==='activitySteps')return ascending?'上楼 · 学生活动中心':'下楼 · 学生活动中心';
   if(kind==='wanyouSteps')return ascending?'上楼 · 万友餐厅':'下楼 · 风华餐厅';
   const labels={guiHall:'桂苑餐厅一楼',guiSide:'桂苑侧门',guiWalk:'桂苑临街步道',guiApproach:'桂苑临街门',bridge:'过街天桥',diningHall:'阳光餐厅一楼',stairs:'台阶',tunnel:'地下通道'};
   return labels[kind]||(segment.infer?'推定通路':'')
 }
 function arrived(){
   playing=false;finished=true;
   $('#stationTitle').textContent='已抵达附近';
   setIcon($('#pauseWalk'),'RotateCcw','重新出发')
 }
 function schedule(){
   clearTimeout(timer);
   if(playing)timer=setTimeout(()=>{
     if(index===itinerary.length-1){playing=false;finished=true;setIcon($('#auto'),'RotateCcw','重新导览')}
     else station(index+1)
   },6400);
 }
 function station(i){
   index=(i+itinerary.length)%itinerary.length;
   const id=itinerary[index];
   finished=false;
   rig.showPlace(places[id]);app.title(id);
   $('#tourTitle').textContent=places[id].name;
   $('#tourCount').textContent='校园导览 · '+(index+1)+' / '+itinerary.length;
   $('#tourBar .progressline i').style.width=((index+1)/itinerary.length*100)+'%';
   setIcon($('#auto'),playing?'Pause':'Play',playing?'暂停':'继续');
   schedule()
 }
 function tour(){
   if(!rig.can3D)return;
   stop(false);app.clearForMotion(false);
   rig.tour(true);document.body.dataset.active='tour';
   tourBar.hidden=false;
   tourBar.innerHTML='<div class="station"><span id="tourTitle"></span><small id="tourCount"></small></div>'+
    iconButton('prior','上一站','SkipBack')+iconButton('auto','暂停','Pause','icon green')+iconButton('following','下一站','SkipForward')+exit+bar;
   mount(tourBar);
   bindExit();
   $('#prior').onclick=()=>station(index-1);
   $('#following').onclick=()=>station(index+1);
   $('#auto').onclick=()=>{
     playing=!playing;
     if(finished)return station(0);
     setIcon($('#auto'),playing?'Pause':'Play',playing?'暂停':'继续');
     schedule()
   };
   app.layout();playing=true;station(0)
 }
 function pauseIfMoving(){
   if(!playing)return;
   if(rig.active==='tour')$('#auto').click();
   if(rig.active==='journey')resume()
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden)pauseIfMoving()});
 return {walk,walkState,doorNotice,journeyProgress,arrived,tour,stop,pauseIfMoving}
}
