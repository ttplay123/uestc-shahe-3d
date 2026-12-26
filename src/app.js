import {teachingDiagram} from './teaching-map.js';
import {libraryDiagram} from './library-map.js';
import {places,data} from './places.js';
import {routeFrom,canWalk} from './routes.js';
import {makeCamera,shots,titleFor,narrow,libraryView} from './camera.js';
import {$,all,icon,mount,escapeText as esc,toast,download,setIcon,makeLabels,symbol} from './ui.js';
import {panels} from './panels.js';
import {northDiagram} from './north-locator.js';
import {marketDiagram} from './market-view.js';
import {dormDiagram} from './xin3-map.js';
import {floorOf} from './xin3-plan.js';
import {walkDisplay} from './walk-display.js';
import {movement} from './movement.js';
import {canRide} from './cycling.js';

const body=document.body,left=$('#left'),query=$('#query'),presets=$('#presets');
const pages=$('link[rel="canonical"]').href;
let rig,travel,panel,current=null,route=null,filters={a:'G00',b:'B00',mapped:false,via:''};
let pins=true,pose='main',lastPanel='',ready=false;
const press=(btn,on)=>{btn.classList.toggle('on',on);btn.setAttribute('aria-pressed',on)};
const walkStart=()=>current?.id||route?.a||(libraryView(pose)?pose==='libraryWindow'?'A58':'T00':Object.hasOwn(places,pose)?pose:'Y00');
function title(key){
 pose=key;$('#presetName').textContent=titleFor(key);
 for(const b of all('[data-pose]'))press(b,b.dataset.pose===key)
}
function overlay(){
 if(left.hidden||body.dataset.panel==='explore'&&narrow()||body.dataset.active)return{x:0,y:0};
 const rect=left.getBoundingClientRect();
 if(narrow()){
   const upper=Math.max($('#head').getBoundingClientRect().bottom,$('#searchWrap').getBoundingClientRect().bottom);
   return{x:0,y:Math.round((rect.top+upper-innerHeight)*.5)+(lastPanel==='route'?16:0),free:rect.top-upper}
 }
 return{x:Math.round((rect.right-24)*.5),y:0}
}
function layout(){
 lastPanel=body.dataset.panel||'';
 for(const b of all('[data-mode]'))press(b,b.dataset.mode===(lastPanel==='detail'?'explore':lastPanel));
 if($('#panelMap')&&rig)setIcon($('#panelMap'),rig.plan?'Box':'Map',rig.plan?'切换至三维视图':'切换至平面图');
 rig?.cssShift()
}
function resetQuery(){
 query.value='';$('#cancelQuery').hidden=true;panel.reset()
}
function clearForMotion(keepTrip=false){
 presets.hidden=true;query.blur();resetQuery();panel.hide();
 if(!keepTrip){route=null;rig.route(null)}
 rig.showPlace(null,false)
}
function close(){
 travel.stop(false);presets.hidden=true;resetQuery();query.blur();
 current=null;route=null;rig.route(null);rig.showPlace(null,false);panel.hide()
}
function preset(key){
 close();if(libraryView(key)&&rig.plan&&rig.can3D)rig.togglePlan(false);
 title(key);rig.shot(key)
}
function select(id){
 if(!id){
   if(!presets.hidden){presets.hidden=true;rig.dirty();return}
   if(lastPanel)close();
   return
 }
 const p=places[id];if(!p)return;
 travel.stop(false);query.blur();presets.hidden=true;
 if(route&&lastPanel==='route'&&route.via!=='meal'){
   plan(filters.a,id,filters.mapped);return
 }
 current=p;route=null;rig.route(null);panel.detail(p);title(id);rig.showPlace(p)
}
function explore(back=false){
 travel.stop(false);presets.hidden=true;
 current=null;route=null;rig.route(null);rig.showPlace(null,false);
 panel.browse(back)
}
function plan(a,b,mapped=filters.mapped,refocus=true,via=''){
 if(!Object.hasOwn(places,a)||!Object.hasOwn(places,b))return;
 travel.stop(false);query.blur();presets.hidden=true;resetQuery();current=null;
 filters={a,b,mapped,via};
 rig.showPlace(null,false);
 try{route=routeFrom(a,b,mapped,via);filters.via=route?.via||''}catch{route=null}
 panel.route(filters,route);
 rig.route(route,refocus)
}
function clock(i){
 if(!Number.isInteger(i)||i<0||i>2)return;
 const changed=(rig.time===2)!==(i===2);
 rig.clock(i);body.dataset.light=i;for(const b of all('[data-sun]'))press(b,Number(b.dataset.sun)===i);
 if(changed&&route&&route.via!=='meal'&&rig.active!=='walk'){
   const next=routeFrom(route.a,route.b,route.mapped,route.via);
   if(next&&Math.abs(next.length-route.length)>.01){
     plan(route.a,route.b,route.mapped,false,route.via);
     toast(i===2?'泳池旁白门夜间上锁，已改为绕行路线':'泳池旁白门已开，路线已更新')
   }
 }
}
function tag(on){
 pins=on;press($('#tagView'),on);rig.pins(on)
}
function locatorChanged(flat,shop=false){
 const local={teaching:['楼层图','查看当前楼层和出入口'],library:['楼层图','查看图书馆当前楼层图'],dorm:['楼层图','查看欣三当前楼层图'],food:['店内图','查看西北美食屋平面图'],
   feng:['餐厅图','查看风华餐厅一楼的窗口和出口'],parcel:['驿站图','查看取件架和收银门'],
   tier:['看台图','查看看台座席和侧梯'],arcade:['看台图','查看看台下檐廊'],market:['店内图','查看超市平面图']}[shop];
 const name=local?.[0]??(flat?'三维视图':'平面图');
 $('#switchText').textContent=name;
 $('#mapSwitch').ariaLabel=$('#mapSwitch').title=local?.[1]??'切换至'+name;
 $('#mapSwitch [data-icon]').dataset.icon=flat?'Box':'Map';
 $('#mapSwitch [data-icon]').replaceChildren();mount($('#mapSwitch'));
}
function planChanged(flat){
 body.dataset.plan=flat;
 locatorChanged(flat);
 for(const b of all('[data-sun]'))b.disabled=flat;
 if(flat)title(current?.id||'wide');
 else if(rig)title(rig.pose)
 if($('#panelMap'))setIcon($('#panelMap'),flat?'Box':'Map',flat?'切换至三维视图':'切换至平面图')
}
function noGL(){
 body.classList.add('mapOnly');
 for(const el of all('[data-mode="walk"],[data-mode="tour"],#lightGroup,#mapSwitch'))el.hidden=true
}
function recovering(shown){
 $('#glWait').hidden=!shown;
 if(shown)body.dataset.recovering='true';
 else delete body.dataset.recovering
}
function makeLink(){
 const hash=new URLSearchParams();
 if(route?.via==='meal')hash.set('tour','meal');
 else if(route){hash.set('from',route.a);hash.set('to',route.b);if(route.mapped)hash.set('mapped','1');if(route.via)hash.set('via',route.via)}
 else if(current)hash.set('place',current.id);
 else if(Object.hasOwn(places,pose)||shots.includes(pose))hash.set('shot',pose);
 if(rig.time)hash.set('light',rig.time);
 if(!pins)hash.set('labels','0');
 const state=rig.state();
 const view=state.map(n=>typeof n==='number'?Math.round(n*1000)/1000:n);
 // Rounding a point against a rail or a landing to millimetres can put
 // it just inside the collider. Preserve the exact pair only in that case.
 if(view[0]==='w'&&!canWalk([view[1],view[2],view[7]])){
   view[1]=state[1];view[2]=state[2]
 }
 if(view[0]==='r'&&!canRide([view[1],view[2]],view[3])){
   view[1]=state[1];view[2]=state[2];view[3]=state[3]
 }
 hash.set('view',view.join(','));
 const site=location.protocol==='file:'?pages:location.origin+location.pathname;
 return site+'#'+hash
}
function restoreHash(){
 const h=new URLSearchParams(location.hash.slice(1));
 const a=h.get('from'),b=h.get('to'),p=h.get('place'),s=h.get('shot');
 if(h.get('tour')==='meal')plan('A58','A58',false,true,'meal');
 else if(Object.hasOwn(places,a)&&Object.hasOwn(places,b))plan(a,b,h.get('mapped')==='1',true,h.get('via')||'');
 else if(Object.hasOwn(places,p))select(p);
 else if(shots.includes(s)||Object.hasOwn(places,s))preset(s);
 if(h.has('light'))clock(Number(h.get('light')));
 if(h.get('labels')==='0')tag(false);
 if(h.has('view'))rig.restore(h.get('view').split(','))
}
function openDialog(el){
 travel.pauseIfMoving();rig.releaseInputs();presets.hidden=true;el.showModal()
}
function restartCampus(){
 $('#exitCampus').close();
 close();filters={a:'G00',b:'B00',mapped:false,via:''};
 if(location.hash)history.replaceState(null,'',location.href.split('#')[0]);
 tag(true);clock(0);title('main');rig.restart();layout()
}
function connect(){
 $('#stayOnMap').onclick=()=>{travel.stop(false);rig.togglePlan(true)};
 const go=i=>preset(shots[(Math.max(0,shots.indexOf(pose))+i+shots.length)%shots.length]);
 presets.innerHTML=shots.map(k=>'<button data-pose="'+k+'">'+icon(places[k]?symbol(places[k]):k==='main'?'Landmark':'Scan',17)+esc(titleFor(k))+'</button>').join('');
 mount(presets);title('main');
 for(const b of all('[data-pose]'))b.onclick=()=>preset(b.dataset.pose);
 $('#prevPlace').onclick=()=>go(-1);$('#nextPlace').onclick=()=>go(1);
 $('#preset').onclick=()=>{presets.hidden=!presets.hidden;rig.dirty();if(!presets.hidden)presets.querySelector('.on')?.scrollIntoView({block:'nearest'})};
 document.addEventListener('pointerdown',e=>{
   if(!presets.hidden&&!e.target.closest('#quick,#presets')){presets.hidden=true;rig.dirty()}
 });
 $('#brand').onclick=$('#resetView').onclick=$('#restore').onclick=()=>preset('main');
 $('#topView').onclick=()=>preset('wide');
 $('#zoomIn').onclick=()=>rig.zoom(1.37);$('#zoomOut').onclick=()=>rig.zoom(.73);
 $('#compass').onclick=()=>rig.orient();$('#tagView').onclick=()=>tag(!pins);
 $('#mapSwitch').onclick=()=>{
    if(body.dataset.active==='walk'){
      const [,x,z,yaw,,,,layer]=rig.state(),p=[x,z,layer];
      const north=teachingDiagram(p,yaw)||libraryDiagram(p,yaw)||northDiagram(p,yaw),dorm=dormDiagram(p,yaw),plan=north?.plan||dorm||marketDiagram(p,yaw);
      if(plan){
        $('#shopTitle').textContent=north?.title??(dorm?'欣苑 3 栋 · '+Math.max(1,floorOf(p))+' 楼':'校园超市三分店');
        $('#marketMap').innerHTML=plan;
        openDialog($('#shopGuide'));return
      }
    }
    travel.stop();rig.togglePlan()
 };
 $('#campusPlan').onclick=()=>{
    $('#shopGuide').close();travel.stop();rig.togglePlan(true)
 };
 for(const b of all('[data-sun]'))b.onclick=()=>clock(Number(b.dataset.sun));
 if(!document.fullscreenEnabled)$('#fs').hidden=true;
 walkDisplay(rig,$('#walkLandscape'));
 const fullButton=$('#walkFull');
 fullButton.hidden=!document.fullscreenEnabled;
 async function fullScreen(){
   try{
     if(document.fullscreenElement)await document.exitFullscreen();
     else await document.documentElement.requestFullscreen()
   }catch{toast('当前浏览器未允许全屏')}
 }
 $('#fs').onclick=fullScreen;
 fullButton.onclick=()=>{
   $('#controlGuide').close();
   fullScreen()
 };
 document.addEventListener('fullscreenchange',()=>{
   const full=!!document.fullscreenElement;
   setIcon($('#fs'),full?'Minimize':'Maximize',full?'退出全屏':'全屏');
   fullButton.querySelector('span').textContent=full?'退出全屏':'全屏漫游'
 });
 query.onfocus=()=>{if(lastPanel!=='explore')explore()};
 query.oninput=()=>{$('#cancelQuery').hidden=!query.value;if(query.value)panel.reset();explore()};
 query.onkeydown=e=>{
   if(e.isComposing)return;
   if(e.key==='Enter'){e.preventDefault();$('#left .item')?.click()}
   if(e.key==='ArrowDown'){e.preventDefault();$('#left .item')?.focus()}
 };
 $('#cancelQuery').onclick=e=>{e.preventDefault();resetQuery();query.focus();explore()};
 for(const btn of all('[data-mode]'))btn.onclick=()=>{
    const mode=btn.dataset.mode;
    if(lastPanel===mode)return close();
    if(mode==='explore'){resetQuery();explore()}
    if(mode==='route'){
      if(current)plan(current.id==='G00'?'A51':'G00',current.id);
      else plan(filters.a,filters.b,filters.mapped,true,filters.via)
    }
    if(mode==='walk')travel.walk(walkStart());
    if(mode==='tour')travel.tour()
 };
 window.addEventListener('keydown',e=>{
    if(e.isComposing||document.querySelector('dialog[open]'))return;
    if(e.key==='Escape'){
      if(rig.active)travel.stop();else if(!presets.hidden){presets.hidden=true;rig.dirty()}else close()
    }else if(e.target.matches('select,textarea,input'))return;
    else if(e.code==='KeyH'&&!e.repeat&&!e.metaKey&&!e.ctrlKey&&!e.altKey){e.preventDefault();openDialog($('#controlGuide'))}
    else if(e.key==='/'&&!rig.active){e.preventDefault();query.focus()}
    else if(e.target.matches('.item')&&['ArrowUp','ArrowDown'].includes(e.key)){
      e.preventDefault();
      if(e.key==='ArrowDown')e.target.nextElementSibling?.focus();else (e.target.previousElementSibling||query).focus()
    }
 });
 $('#restartCampus').onclick=restartCampus;
 $('#walkHelp').onclick=()=>openDialog($('#controlGuide'));
 $('#more').onclick=()=>openDialog($('#about'));
 $('#dataDownload').onclick=()=>{
   const payload=new Blob([JSON.stringify(data)],{type:'application/json'});
   const url=URL.createObjectURL(payload);download(url,'shahe-odbl.json');setTimeout(()=>URL.revokeObjectURL(url),2000)
 };
 $('#share').onclick=()=>{
    const offline=location.protocol==='file:';
    $('#permalink').value=makeLink();$('#offlineNote').hidden=!offline;openDialog($('#sharePanel'))
 };
 $('#copyLink').onclick=async()=>{
   const address=$('#permalink');let ok=false;
   try{await navigator.clipboard.writeText(address.value);ok=true}catch{
     address.focus();address.select();try{ok=document.execCommand('copy')}catch{}
   }
   if(ok){$('#sharePanel').close();toast('链接已复制')}
   else{$('#offlineNote').textContent='浏览器未允许访问剪贴板。链接已选中。';$('#offlineNote').hidden=false}
 };
 $('#saveImage').onclick=()=>{download(rig.photo(),'沙河漫游-'+titleFor(pose)+'-'+['日间','黄昏','夜晚'][rig.time]+'.png')};
 for(const btn of all('[data-close]'))btn.onclick=()=>btn.closest('dialog').close();
 for(const dialog of all('dialog'))dialog.addEventListener('click',e=>{
    if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientY<r.top||e.clientX>r.right||e.clientY>r.bottom)dialog.close()}
 });
 window.addEventListener('hashchange',()=>{$('#exitCampus').close();close();tag(true);clock(0);restoreHash()});
 window.addEventListener('resize',()=>{if(route&&lastPanel==='route')rig.fitRoute(route,true)})
}

// Give the browser a paint between geometry generation and the first GL
// draw. A static file can still take a few seconds to start on a cold GPU.
function loading(note){
 $('#arrivalNote').textContent=note;
 if(document.hidden)return;
 return new Promise(done=>requestAnimationFrame(()=>setTimeout(done,0)))
}
async function init(){
 const shop=new URLSearchParams(location.hash.slice(1)).get('place')==='L02';
 await loading(shop?'正在准备欣苑和校园超市':'正在准备校园建筑和道路');
 mount();
 const renderTicks=makeLabels(select);
 rig=await makeCamera({
   canvas:$('#campus'),flat:$('#flat'),mini:$('#locator'),pad:$('#pad'),
   overlay,noGL,planChanged,locatorChanged,select,recovering,loading,
   renderTicks(args){
     renderTicks(args);
     if(!ready&&rig){
       ready=true;
       body.dataset.ready='true';
       $('#stage').inert=false;
       $('#progress').dispatchEvent(new Event('campusready'));
       $('#progress').hidden=true;
       if(!rig.can3D)toast('此浏览器暂不支持三维显示，已打开平面图',5000);
       else if(!rig.hasFigure)toast('角色暂时无法载入，可先用第一人称漫游，刷新后重试',6000)
     }
   },
   stopTour:()=>travel?.stop(),arrived:()=>travel.arrived(),journeyProgress:(...args)=>travel.journeyProgress(...args),
   exitCampus:()=>openDialog($('#exitCampus')),
   walkState:state=>travel?.walkState(state),hint:text=>toast(text,1550),
   doorNotice:(door,idle)=>travel?.doorNotice(door,idle),
   resumeWalk:()=>travel.walk(walkStart())
 });
 travel=movement(rig,{title,layout,clearForMotion,resumeRoute:()=>plan(filters.a,filters.b,filters.mapped,false,filters.via)});
 panel=panels({layout,select,explore,plan,close,preset,walk:travel.walk,fit:()=>rig.fitRoute(route),can3D:()=>rig.can3D,switchView:()=>rig.togglePlan()});
 connect();planChanged(rig.plan);clock(0);layout();restoreHash();rig.dirty()
}
init().catch(error=>{
 console.error(error);
 $('#progress').dispatchEvent(new Event('campuserror'))
});
