import {groups,places,list,match,osmLink,panoramaUrl,topOf} from './places.js';
import {data} from './places.js';
import {turns,arrivals,canChooseVia} from './routes.js';
import {$,all,icon,iconButton,escapeText as esc,mount,symbol} from './ui.js';

const shell=$('#left'),query=$('#query');
function heading(text,back=false){
 return '<div class="panelhead"><div class="rowTitle">'+(back?iconButton('backPanel','返回地点列表','ArrowLeft'):'')+
 '<h2>'+esc(text)+'</h2></div><div class="headActions">'+iconButton('panelMap','切换平面图或三维视图','Map')+
 iconButton('foldPanel','收起面板','ChevronUp')+iconButton('closePanel','关闭','X')+'</div></div>'
}
function links(url,words,ico){
 return '<a href="'+esc(url)+'" target="_blank" rel="noopener">'+icon(ico,15)+esc(words)+icon('ArrowUpRight',13)+'</a>'
}
const shortRef=(str,i)=>str.includes('（')?'校园全景':str.length>10?'校园全景 '+(i+1):str;
function options(selected){
 return groups.slice(1).map(g=>'<optgroup label="'+g+'">'+list.filter(p=>p.kind===g).map(p=>
   '<option value="'+p.id+'"'+(selected===p.id?' selected':'')+'>'+esc(p.name)+'</option>').join('')+'</optgroup>').join('')
}
const portal=(name,key,ico,id)=>'<label>'+icon(ico,17)+'<select id="'+key+'" aria-label="'+name+'">'+options(id)+'</select></label>';
const lineIcon=t=>t.startsWith('右转')?'CornerUpRight':t.startsWith('左转')?'CornerUpLeft':t.includes('下行')?'ArrowDownToLine':t.startsWith('走出')?'ArrowUpFromLine':'MoveUp';
export function routeSteps(trip,jump=false){
 return '<ol class="steps">'+turns(trip).map(s=>{
   const row=icon(lineIcon(s.text),16)+esc(s.text)+'<span>'+Math.round(s.len)+' 米</span>';
   return '<li>'+(jump?'<button data-leg="'+s.idx+'" title="从这里漫游" aria-label="从此处漫游，'+esc(s.text)+'">'+row+icon('Play',13)+'</button>':row)+'</li>'
 }).join('')+
   '<li>'+icon('Flag',16)+'到达'+esc(places[trip.b].name)+'附近</li></ol>'
}
export function panels(app){
 let group='全部',lastTop=0;
 function show(type,html){
   shell.hidden=!type;shell.dataset.kind=type;
   delete shell.dataset.folded;
   if(type)document.body.dataset.panel=type;else delete document.body.dataset.panel;
   shell.innerHTML=html||'';
   if(type){
     mount(shell);$('#closePanel').onclick=()=>app.close();
     $('#panelMap').hidden=!app.can3D();
     $('#panelMap').onclick=()=>app.switchView();
     $('#foldPanel').onclick=()=>{
       const fold=!shell.dataset.folded;
       if(fold)shell.dataset.folded='true';else delete shell.dataset.folded;
       const el=$('#foldPanel');
       el.ariaLabel=el.title=fold?'展开面板':'收起面板';
       el.setAttribute('aria-expanded',String(!fold));
       app.layout();if(type==='route')app.fit()
     };
     if($('#backPanel'))$('#backPanel').onclick=()=>app.explore(true)
   }
   app.layout()
 }
 function browse(back=false){
   const rows=match(query.value,group);
   const filters=groups.map(g=>'<button data-group="'+g+'" aria-pressed="'+(g===group)+'" class="'+(g===group?'on':'')+'">'+g+'</button>').join('');
   const items=rows.map(p=>'<button class="item" data-place="'+p.id+'">'+
   '<span class="glyph" data-kind="'+p.kind+'">'+icon(symbol(p),18)+'</span><span class="name"><b>'+esc(p.name)+
   '</b><span>'+p.zone+' · '+p.kind+(p.b?' · '+p.id:'')+'</span></span><span class="end">'+icon('ChevronRight',16)+'</span></button>').join('');
   show('explore',heading((query.value.trim()?'搜索结果':'校园地点')+' · '+rows.length)+
      '<div id="filters">'+filters+'</div><div class="scroll results">'+(items||'<p class="empty">没有符合条件的地点</p>')+'</div>');
   for(const b of all('[data-group]'))b.onclick=()=>{group=b.dataset.group;browse()};
   const tabs=$('#filters'),chosen=tabs.querySelector('.on');
   tabs.scrollLeft=chosen.offsetLeft+chosen.clientWidth/2-tabs.clientWidth/2;
   if(back)$('#left .results').scrollTop=lastTop;
   for(const b of all('[data-place]'))b.onclick=()=>{
      lastTop=$('#left .results').scrollTop;app.select(b.dataset.place)
   }
 }
 function detail(p){
   const facts=[];
   if(p.b){
     const b=p.b;
     const levels=[...new Set([b.levels,...b.partlevels].filter(Boolean))].sort((a,b)=>a-b);
     if(p.id==='A54')facts.push('实拍校正 · 两层');
     else if(levels.length)facts.push('地图记录 '+levels.join('、')+' 层');
     facts.push('模型最高约 '+Math.round(topOf(b))+' 米')
   }else if(p.id==='B00')facts.push('欣苑 1 至 6 栋 · 男生宿舍');
   const refs=p.refs.map((r,i)=>links(panoramaUrl(r),p.refs.length===1?'校园全景':shortRef(r,i),'Camera'));
   if(p.b)refs.push(links(osmLink(p.b),'地图来源','ExternalLink'));
   if(['A54','L01','L03','L04','A17','L09','L10'].includes(p.id))refs.push(links('https://gis.uestc.edu.cn/#/','学校地图','Map'));
   if(p.id==='L06')refs.push(links(data.edits.shops.find(s=>s.id==='L06').source,'顺丰网点查询','Package'));
   const gate=data.edits.gates.find(g=>g.id===p.id);
   if(gate||p.id==='L09')refs.push(links('https://www.openstreetmap.org/node/'+(gate?.osm||6442973779),'地图位置','ExternalLink'));
   if(p.id==='T02')refs.push(links('https://www.openstreetmap.org/way/558240062','天桥位置','ExternalLink'));
   const construction=p.id==='C01';
   if(construction)refs.push(links(data.edits.construction.source,'施工公示','ExternalLink'),links(data.edits.construction.location,'项目位置','Map'));
   const library={T01:'欣苑口',T00:'主区口',C01:'施工区',A58:'图书馆'};
   const neighbours={A15:'正门',L14:'右侧门',L08:'后门',L09:'西北美食屋',L03:'瑞幸咖啡',L05:'二楼学活',L04:'侧门超市',L07:'书亦烧仙草'};
   const food={A12:'风华餐厅',L13:'万友餐厅',A14:'新疆菜',L12:'校园文创店',L09:'西北美食屋',L10:'文印中心',G02:'东门'};
   const cafe={A15:'阳光餐厅',A12:'风华餐厅',L13:'万友餐厅',L10:'文印中心',G02:'东门'};
   const sports={S01:'西操场',S02:'篮球场',A23:'看台',A21:'羽毛球馆',S03:'游泳池',S04:'网球场',S06:'板式网球场',A38:'体育馆',S05:'五人制足球场'};
   const teaching={A51:'主楼',A54:'一教',A47:'二教',A44:'三系楼',A33:'四教',A27:'科技实验大楼',A58:'图书馆',S02:'篮球场'};
   const crossing={A38:'体育馆',G05:'西门侧门',G03:'西门',T02:'过街天桥',G04:'欣苑大门',L11:'桂苑临街门',B09:'桂苑院内门',B00:'欣苑公寓'};
   const guiDoors={B09:'桂苑正门',L21:'桂苑侧门',L11:'桂苑临街门',L02:'校园超市',G04:'欣苑大门',T02:'过街天桥',B13:'继续教育学院'};
   const shortcut={L11:['G04','沿街到欣苑大门'],G04:['L11','沿街到桂苑'],L21:['L02','经过热泵到超市'],L02:['L21','去桂苑侧门']}[p.id];
   const cluster=p.id==='L09'?cafe:library[p.id]?library:neighbours[p.id]?neighbours:food[p.id]?food:
     p.id==='A38'?{G05:'西门侧门',G03:'西门',S05:'五人制足球场',S01:'西操场',A23:'看台',A21:'羽毛球馆'}:
     sports[p.id]?sports:teaching[p.id]?teaching:
     ['G03','G05','T02','G04'].includes(p.id)?crossing:
     ['B09','L21','L11','B13'].includes(p.id)?guiDoors:
     ['B10','B07','B06'].includes(p.id)?{B10:'欣1',B07:'欣2',B06:'欣3',B04:'观景台',B05:'欣5',L02:'校园超市',B09:'桂苑餐厅',T01:'隧道口'}:
     ['B04','B05','L02'].includes(p.id)?{B06:'欣3',B04:'观景台',B05:'欣5',L02:'校园超市',B09:'桂苑餐厅',L21:'桂苑侧门',B12:'教改楼',L20:'欣苑活动室',T01:'隧道口'}:
     ['B12','L20','B16'].includes(p.id)?{B12:'教改楼',L20:'欣苑活动室',B16:'员工公寓',L02:'校园超市',L06:'顺丰驿站',B09:'桂苑餐厅'}:
     ['B18','L06'].includes(p.id)?{B18:'欣苑 6 栋',L06:'顺丰驿站',L20:'欣苑活动室',G04:'欣苑大门',T01:'隧道口'}:
     ['A06','L01'].includes(p.id)?{A06:'学生宿舍 14 栋',L01:'菜鸟驿站'}:
     p.id==='B00'?{T02:'过街天桥',G04:'欣苑大门',L11:'桂苑临街门',B09:'桂苑餐厅',L21:'桂苑侧门',L02:'校园超市',L20:'欣苑活动室',L06:'顺丰驿站'}:p.id==='A17'?{L04:'好邻居校园超市'}:null;
   const canShop=p.id==='L02'&&app.can3D();
   const inCafe=p.id==='L09'&&app.can3D();
   const libraryWalk=p.id==='A58'&&app.can3D()?'<div class="dormList" aria-label="图书馆室内漫游">'+
     '<button id="enterLibrary">'+icon('DoorOpen',15)+'从正门入馆</button></div>':'';
   const dormWalk=p.id==='B06'&&app.can3D()?'<div class="dormList" aria-label="欣三室内漫游">'+
     '<button id="enterXin3">'+icon('DoorOpen',15)+'进入一楼大厅</button></div>':'';
   const paired=shortcut&&(crossing[p.id]||canShop);
   const shortcuts=cluster?'<div class="dormList" aria-label="附近地点">'+
     (inCafe?'<button id="enterCafe">'+icon('DoorOpen',15)+'进店看看</button>':'')+Object.entries(cluster).filter(([id])=>id!==p.id).map(([id,text])=>
     '<button data-neighbour="'+id+'" title="'+esc(places[id].name)+'">'+text+'</button>').join('')+
     (library[p.id]?'<button id="libraryRoute">'+icon('Route',14)+'地道到图书馆</button>':'')+
     (app.can3D()&&library[p.id]?'<button id="libraryWindow">'+icon('Camera',14)+(p.id==='A58'||construction?'四楼窗边':'停车场与便道')+'</button>':'')+
     (['A15','A58','L08','L14'].includes(p.id)?'<button id="mealRoute">'+icon('Route',15)+'图书馆往返阳光餐厅</button>':'')+
     (paired?'<div class="routePair">':'')+
     (canShop?'<button id="enterMarket">'+icon('ShoppingBasket',15)+'进店逛逛</button>':'')+
     (shortcut?'<button id="guiRoute">'+icon('Route',14)+shortcut[1]+'</button>':'')+
     (crossing[p.id]?'<button id="crossRoute">'+icon('Route',14)+(p.id==='L11'||p.id==='B09'?'穿过桂苑餐厅':p.id==='B00'?'欣苑进出路线':'过桥路线')+'</button>':'')+
     (paired?'</div>':'')+'</div>':'';
   const pitch=data.edits.pitches.find(s=>s.id===p.id);
   if(pitch)refs.push(links('https://www.openstreetmap.org/way/'+pitch.osm,'场地轮廓','ExternalLink'));
   const pitchLinks=p.id.startsWith('S05')?'<div class="dormList pitchList" aria-label="从西向东">'+
     (pitch?'<button data-field="S05">全区</button>':'')+
     data.edits.pitches.map(s=>'<button aria-pressed="'+(s.id===p.id)+'" data-field="'+s.id+'">第 '+s.westIndex+' 片</button>').join('')+'</div>':'';
   const nearby=p.id==='B00'?'<div class="dormList" aria-label="欣苑楼栋">'+['B10','B07','B06','B02','B05','B18'].map((k,i)=>'<button data-dorm="'+k+'">'+(i+1)+' 栋</button>').join('')+'</div>':'';
   show('detail',heading(p.zone+' · '+p.kind,true)+'<div class="scroll">'+
     '<div class="headerrow"><h3 class="placeTitle">'+esc(p.name)+'</h3><span class="glyph" data-kind="'+p.kind+'">'+icon(symbol(p),19)+'</span></div>'+
     '<p class="intro">'+esc(p.detail)+'</p>'+(facts.length?'<p class="source">'+esc(facts.join(' · '))+'</p>':'')+dormWalk+libraryWalk+nearby+pitchLinks+shortcuts+
     '<div class="actions"><button class="primary" id="routeHere">'+icon('Route')+(construction?'到围挡外':'到这里')+'</button>'+
     (app.can3D()?'<button class="secondary" id="walkHere">'+icon('Footprints')+(construction?'便道步行':p.id==='T00'?'从出口步行':['A51','A47','A54'].includes(p.id)?'从正门步行':'附近步行')+'</button>':'')+'</div>'+
     (refs.length?'<div class="extra">'+refs.join('')+'</div>':'')+'</div>');
   for(const b of all('[data-dorm]'))b.onclick=()=>app.select(b.dataset.dorm);
   for(const b of all('[data-field]'))b.onclick=()=>app.select(b.dataset.field);
   for(const b of all('[data-neighbour]'))b.onclick=()=>app.select(b.dataset.neighbour);
   if($('#libraryRoute'))$('#libraryRoute').onclick=()=>app.plan(p.id==='T01'?'T01':'T00','A58',false,true,'tunnel');
   if($('#mealRoute'))$('#mealRoute').onclick=()=>app.plan('A58','A58',false,true,'meal');
   if($('#libraryWindow'))$('#libraryWindow').onclick=()=>app.preset(p.id==='A58'||construction?'libraryWindow':'libraryLane');
   if(shortcut)$('#guiRoute').onclick=()=>app.plan(p.id,shortcut[0],false);
   if($('#crossRoute'))$('#crossRoute').onclick=()=>{
     if(p.id==='L11'||p.id==='B09')return app.plan(p.id,p.id==='L11'?'B09':'L11',false);
     if(p.id==='G05')return app.plan('G05','G04',false,true,'gate');
     if(p.id==='B00')return app.plan('G03','B00',false,true,'gate');
     return p.id==='G04'?app.plan('G04','G03',false,true,'gate'):app.plan('G03','G04',false,true,'gate')
   };
   $('#routeHere').onclick=()=>app.plan(p.id==='G00'?'A51':'G00',p.id);
   if($('#enterMarket'))$('#enterMarket').onclick=()=>app.walk('L02',false,0,'shop');
   if(inCafe)$('#enterCafe').onclick=()=>app.walk('L09',false,0,'shop');
   if(libraryWalk)$('#enterLibrary').onclick=()=>app.walk('A58',false,0,'entrance');
   if(dormWalk)$('#enterXin3').onclick=()=>app.walk('B06',false,0,'lobby');
   if($('#walkHere'))$('#walkHere').onclick=()=>app.walk(p.id)
 }
 function route({a,b,mapped,via},trip){
   const current=via||(trip?.segments.some(s=>s.tunnel)?'tunnel':trip?.segments.some(s=>s.kind==='guiHall')?'gui':'gate');
   const choices=canChooseVia(a,b)?'<div class="arrival" aria-label="欣苑进出路线" role="group">'+Object.entries(arrivals).map(([key,title])=>
     '<button data-via="'+key+'" aria-pressed="'+(key===current)+'" '+(key==='gui'&&mapped?'disabled title="室内通道为示意，限非地图模式"':'')+'>'+
     icon({gate:'DoorOpen',gui:'Utensils',tunnel:'ArrowDownToLine'}[key],15)+title+'</button>').join('')+'</div>':'';
   const viable=trip?.segments.length>0,remark=[];
   if(viable){
     if(trip.segments.some(s=>s.kind==='bridge'))remark.push('经过街天桥，有台阶');
     else if(trip.stairs>0)remark.push(trip.segments.some(s=>s.tunnel)?'经地下通道，有台阶':'含台阶');
     if(trip.gap>0)remark.push('含约 '+Math.round(trip.gap)+' 米推定通路');
     if(trip.segments.some(s=>s.kind==='detour'))remark.push('图书馆旁施工，请沿围挡外通行');
     if(b==='C01')remark.push('终点在围挡外，工地禁止进入');
     if(trip.segments.some(s=>s.kind==='guiHall'))remark.push('穿过桂苑餐厅一楼，通道尺寸按实拍估算');
     if(trip.segments.some(s=>s.kind==='guiWalk'))remark.push('人行道在天桥与桂苑之间');
     if([trip.a,trip.b].includes('L21'))remark.push('侧门外正对墙，出门左转可回院内');
     if(trip.segments.some(s=>s.kind==='diningHall'))remark.push('经阳光餐厅两厅，尺寸按实景估算');
     if(trip.altered)remark.push('起终点已就近匹配已记录道路');
     if(b.startsWith('S05')){
       if(mapped)remark.push('仅沿地图道路，终点在场外。关闭此选项可经体育馆后方铁门进场');
       else if(!a.startsWith('S05'))remark.push('入口在体育馆后方，西门直道一侧有围栏')
     }
   }
   const stats=viable?'<div class="tripstats"><b>'+Math.round(trip.length)+' 米</b><span>步行约 '+trip.minutes+' 分钟</span></div>'+
    (remark.length?'<p class="routeNote warn">'+remark.join(' · ')+'</p>':'')+
    '<div class="actions">'+(app.can3D()?'<button id="previewRoute" class="primary">'+icon('Play',17)+'沿路漫游</button>':'')+
    '<button id="fit" class="secondary">'+icon('Scan',17)+'全程</button></div>'+
    '<div class="legend"><span>地图道路</span>'+(trip.gap?'<span class="approx">推定通路</span>':'')+
    (trip.segments.some(s=>s.tunnel)?'<span class="under">地下通道</span>':'')+(trip.segments.some(s=>s.kind==='bridge')?'<span class="over">过街天桥</span>':'')+'</div>'+
    routeSteps(trip,trip.via==='meal'&&app.can3D())+'<p class="routeNote">'+
      (!mapped&&b.startsWith('S05')?'终点在'+(b==='S05'?'铁门内的场边通道':'球场边门内')+'。':'终点位于附近步道。')+'开放状况以现场为准。</p>':
    '<p class="empty">'+(a===b?'起点和终点相同':trip?'两个地点共用一处步道接入点':'未找到连接两地的步行道路')+'</p>';
   if(trip?.via==='meal'){
     show('route',heading('图书馆往返阳光餐厅')+'<div class="scroll">'+stats+
       '<div class="actions"><button id="directRoute" class="secondary">'+icon('Route',16)+'仅看去程</button></div></div>');
     $('#directRoute').onclick=()=>app.plan('A58','A15',false);
     for(const btn of all('[data-leg]'))btn.onclick=()=>app.walk(a,true,Number(btn.dataset.leg));
     if($('#previewRoute'))$('#previewRoute').onclick=()=>app.walk(a,true);
     $('#fit').onclick=()=>app.fit();
     return
   }
   show('route',heading('步行路线')+'<div class="scroll"><div class="tripInputs">'+portal('起点','from','CircleDot',a)+
     portal('终点','to','Flag',b)+iconButton('swap','交换起终点','ArrowDownUp','icon swap')+'</div>'+
     choices+'<label class="routeSettings"><input id="mapped" type="checkbox" '+(mapped?'checked':'')+'>仅走地图已记录道路</label>'+stats+'</div>');
   for(const btn of all('[data-via]'))btn.onclick=()=>app.plan(a,b,mapped,true,btn.dataset.via);
   const onChange=()=>app.plan($('#from').value,$('#to').value,$('#mapped').checked,true,via);
   $('#from').onchange=$('#to').onchange=$('#mapped').onchange=onChange;
   $('#swap').onclick=()=>app.plan(b,a,mapped,true,via);
   if($('#previewRoute'))$('#previewRoute').onclick=()=>app.walk(a,true);
   if($('#fit'))$('#fit').onclick=()=>app.fit()
 }
 return {browse,detail,route,hide:()=>show(''),reset:()=>{group='全部';lastTop=0}}
}
