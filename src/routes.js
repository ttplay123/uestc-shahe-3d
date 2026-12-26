import {teachingSpace} from './teaching-plan.js';
import {librarySpace} from './library-plan.js';
import {leafBlocked,afterDark} from './swim-lane.js';
import {districtBlocked} from './video-districts.js';
import {roomSpace,serviceBlock} from './video-rooms.js';
import {parkedObstacle} from './bike-parking.js';
import {academicBlocked} from './academic-plan.js';
import {landBlocked} from './north-land-plan.js';
import {garageBlocked} from './garage-layout.js';
import {gymSpace} from './gym-plan.js';
import {southBlocked} from './south-layout.js';
import {body} from './posture.js';
import {campusRailBlocked} from './campus-boundary.js';
import dijkstra from 'dijkstrajs';
import {bridge,bridgeAt,bridgeNode,gateAt,surface,pavementLayer} from './crossings.js';
import {foodSpace,foodStairSpace} from './food-plan.js';
import {fieldBlocked} from './field-plan.js';
import {standSpace} from './stand-plan.js';
import {south,north,data,places,d2,lerpXY,xin} from './places.js';
import {tunnelSpace} from './passage.js';
import {shopSpace} from './market-plan.js';
import {dormSpace} from './xin3-plan.js';
import {guiSpace} from './gui.js';
import {inCovered} from './covered.js';
import {stairSpace,stair,wanyou,wanSpace} from './activity.js';
import {hallSpace} from './hall.js';
import {entryAt,entrySolid} from './porticos.js';
import {detourStep,siteBlocked,siteLocation} from './worksite.js';
import {treeBlocked} from './trees.js';
import {loopBlocked} from './loop-layout.js';
import {windowBlocked} from './windows.js';
import {libraryBlocked} from './library-layout.js';
import {alignXinLanes,lanePoint} from './xin-lanes.js';
import {xinBlocked,onLookout} from './xin-layout.js';
const {edges,nodes,anchors}=data.network;
const links=new Map();
const graph={},strict={},diningGraph={},courtyard={};
const ways={gate:{},gui:{},tunnel:{}},recorded={gate:{},tunnel:{}};
export const arrivals={gate:'公寓大门',gui:'穿桂苑',tunnel:'地下通道'};
// Entrance choices apply to trips between parcels. The street door itself is outside.
export function canChooseVia(a,b){
 const zone=id=>places[id]?.zone==='欣苑片区';
 return !!places[a]&&!!places[b]&&zone(a)!==zone(b)&&![a,b].some(id=>id==='L11'||id==='T02')
}
const interpolated=t=>['plaza','garden','activitySteps','wanyouSteps','diningHall','guiApproach','guiEntrance','guiHall','guiSide','guiWalk','detour','xinPath','westWalk','fieldWalk'].includes(t);
function riseOf(k,u,v){
 if(north.stairLevels.has(u)&&north.stairLevels.has(v))
   return Math.abs(north.stairLevels.get(v)-north.stairLevels.get(u));
 return k==='activitySteps'?stair.rise:k==='bridgeSteps'?bridge.rise:0
}
for(const [u,v,k,id] of edges){

 const costs=Math.hypot(d2(nodes[u],nodes[v]),riseOf(k,u,v));
 const through=k==='guiHall'||k==='guiEntrance'||k==='guiSide',under=k==='stairs'||k==='tunnel',onDeck=k==='bridge';
 const byGate=k==='gateIn'||k==='gateOut';
 const add=(g,i,j,weight)=>{(g[i]||={})[j]=weight;if(!byGate)(g[j]||={})[i]=weight};
 if(!through)add(diningGraph,u,v,costs);
 if(k!=='diningHall'){
   add(courtyard,u,v,costs);
   if(!under&&!byGate)add(ways.gui,u,v,costs);
   if(!under&&!through)add(ways.gate,u,v,costs);
   if(!onDeck&&!through)add(ways.tunnel,u,v,costs)
 }
 if(!interpolated(k)){
   if(!under)add(recorded.gate,u,v,costs);
   if(!onDeck)add(recorded.tunnel,u,v,costs)
 }
 if(!through&&k!=='diningHall')add(graph,u,v,costs);
 if(!interpolated(k))add(strict,u,v,costs);
 links.set(u+','+v,{k,id});links.set(v+','+u,{k,id});
}
export function nearestVertex(q,onlyMapped=false){
 let best=Infinity,result=0;
 for(let i=0;i<nodes.length;i++){
  if(!(onlyMapped?strict:graph)[i])continue;
  const d=d2(nodes[i],q);
  if(d<best){best=d;result=i}
 }
 return result;
}
const selectNode=(id,pref)=>pref&&!strict[anchors[id]]?(north.recorded[id]??nearestVertex(places[id].entry,true)):anchors[id];
// Ordered landmarks, not shortest-path routing. The return follows the east side
// of the courts all the way to Fourth Teaching Building before turning west.
const mealLegs=[
 ['从图书馆正门穿过小广场','图书馆小广场',[anchors.A58,462,204,120]],
 ['左转，沿绿围挡走','施工便道',[119,118,465,10,117,63]],
 ['直行，经过五人制足球场','五人制足球场',[116,115,380,114]],
 ['右转，沿篮球场白色围栏走','篮球场',[359,north.mealStops.school,19]],
 ['左转，走到阳光餐厅前路口','篮球场东侧',[20]],
 ['右转，走到餐厅前广场','阳光餐厅前广场',[370]],
 ['左转，走向瑞幸咖啡','瑞幸咖啡',[371]],
 ['右转，经过学生活动中心入口','学生活动中心门前',[427,anchors.A15]],
 ['左转，进阳光餐厅正门','阳光餐厅正门',[437]],
 ['直行，经过右手边的回收台','阳光餐厅前厅',[data.edits.hall.frontCross,data.edits.hall.turnA]],
 ['右转，走到熊猫糕升的糕点柜旁','前厅打餐窗口',[data.edits.hall.turnB]],
 ['左转，穿过美食休闲广场和后厅','阳光餐厅后门',[438,anchors.L08]],
 ['左转，经过书亦、炸鸡店和自助银行','阳光餐厅后门',[anchors.L07,anchors.L15,anchors.L16,data.edits.hall.shopCorner]],
 ['左转，沿电信、小卖部、理发店和好邻居走向篮球场','好邻居 · 篮球场',[anchors.L17,anchors.L18,anchors.L19,anchors.L04,data.edits.hall.frontCorner,20,19]],
 ['继续直行到路尽头','科技实验大楼旁',[north.mealStops.cross,18,17]],
 ['右转，经过第四教学楼','第四教学楼',[387,382,north.mealStops.four,63]],
 ['左转，沿绿围挡原路返回','施工便道',[117,10,465,118,119,120]],
 ['右转，回到图书馆小广场','图书馆小广场',[204,462,anchors.A58]]
];
export function mealLoop(){
 const vertices=mealLegs.flatMap(l=>l[2]);
 const route=assemble('A58','A58',false,'meal',vertices);
 let i=0;
 route.directions=mealLegs.map(([text,hint,ids],j)=>{
   const idx=i,at=route.segments[i].start;
   for(let n=0;n<ids.length-(j?0:1);n++)route.segments[i++].hint=hint;
   return {at,text,idx,len:(route.segments[i]?.start??route.length)-at}
 });
 return route
}
export function routeFrom(a,b,mapped=false,via=''){
 if(via==='meal'&&a==='A58'&&b===a&&!mapped)return mealLoop();
 if(!places[a]||!places[b]||a===b)return null;
 const from=selectNode(a,mapped),to=selectNode(b,mapped);
 if(from===to)return{a,b,mapped,points:[nodes[from]],segments:[],length:0,minutes:0};
 // Only visits within the dining complex may use the illustrative indoor shortcut.
 const local=id=>['A15','L03','L04','L05','L07','L08','L14'].includes(id)||data.edits.sunshineShops.some(s=>s.id===id);
 const fromGui=(i,j)=>i==='L11'&&places[j].zone==='欣苑片区'||i==='L21'&&['L11','B09'].includes(j);
 const atGui=fromGui(a,b)||fromGui(b,a);
 if(!canChooseVia(a,b)||!Object.hasOwn(arrivals,via)||mapped&&via==='gui')via='';
 // Never leave the main campus by the tunnel and cross the footbridge
 // back again just to save a few metres between the gym and library.
 const sameCampus=places[a].zone==='沙河主区'&&places[b].zone==='沙河主区';
 const roads=via?(mapped?recorded:ways)[via]:mapped?strict:atGui?courtyard:local(a)&&local(b)?diningGraph:sameCampus?ways.gate:graph;
 const graphAtTime=afterDark()?withoutPoolGate(roads):roads;
 const vertex=dijkstra.find_path(graphAtTime,from,to).map(Number);
 return assemble(a,b,mapped,via,vertex)
}
function withoutPoolGate(g){
 const [u,v]=north.poolGate;
 if(!g[u]?.[v])return g;
 const edges={...g,[u]:{...g[u]},[v]:{...g[v]}};
 delete edges[u][v];delete edges[v][u];return edges
}
function assemble(a,b,mapped,via,vertex){
 const from=vertex[0],to=vertex.at(-1);
 const points=vertex.map(i=>nodes[i]),segments=[];
 let length=0,stairs=0,gap=0;
 for(let j=1;j<vertex.length;j++){
   const {k,id}=links.get(vertex[j-1]+','+vertex[j]);
   const rise=riseOf(k,vertex[j-1],vertex[j]);
   const len=Math.hypot(d2(points[j-1],points[j]),rise);
   const tunnel=k==='tunnel'||k==='stairs',infer=interpolated(k);
   const yaw=Math.atan2(points[j][0]-points[j-1][0],points[j][1]-points[j-1][1]);
   const ascending=k==='bridgeSteps'?bridgeNode(vertex[j]):k==='wanyouSteps'?vertex[j-1]===wanyou.footNode:k==='activitySteps'&&vertex[j-1]===stair.footNode;
   const construction=siteLocation(lerpXY(points[j-1],points[j],.5)).includes('施工便道');
   segments.push({from:points[j-1],to:points[j],start:length,len,kind:k,id,yaw,tunnel,infer,ascending,construction});
   length+=len;if(k==='steps'||k==='stairs'||rise)stairs+=len;if(infer)gap+=len;
 }
 // In recorded-only mode the path must stay exactly on each mapped edge.
 if(!mapped)alignXinLanes(segments);
 return{a,b,mapped,via,points,segments,length,stairs,gap,minutes:Math.max(1,Math.ceil((length/1.27+stairs*.62)/60)),altered:from!==anchors[a]||to!==anchors[b]};
}
export function sampleRoute(route,dist){
 const {segments,points,length}=route;
 if(!segments.length)return{p:points[0],angle:0,segment:null};
 dist=Math.min(length,Math.max(0,dist));
 let seg=segments.find(g=>g.start+g.len>=dist)||segments.at(-1);
 const p=lanePoint(seg,(dist-seg.start)/seg.len);
 return {p:seg.tunnel?p:surface(p),angle:seg.yaw,segment:seg};
}
export function turns(route){
 if(route.directions)return route.directions;
 let out=[],prev=null;
 if(!route.segments.length)return out;
 const compass=['北','东北','东','东南','南','西南','西','西北'];
 let lastAt=0;
 for(const [i,s] of route.segments.entries()){
   const degree=prev?Math.atan2(Math.sin(s.yaw-prev.yaw),Math.cos(s.yaw-prev.yaw))*180/Math.PI:0;
   const turn=detourStep(s,prev);
   const landmark=north.directions.get(s.from)?.get(s.to);
   let text='';
   if(landmark)text=landmark;
   else if(s.to===nodes[anchors.A23])text='前往看台白门左侧的小梯';
   else if(s.to===nodes[112]&&route.segments[i+1]?.to===nodes[358])text='出门左转，沿白色栏杆走向游泳池';
   else if(s.to===nodes[south.steps])text=(degree<0?'左转，':'右转，')+'走向一教「学术交流中心」台阶';
   else if(s.from===nodes[south.steps])text='从一教正门走向图书馆方向的大路';
   else if(s.from===nodes[south.junction]&&prev?.from===nodes[south.steps])text=degree>0?'右转，沿路走到十字路口':'左转，沿路走向南二门';
   else if(s.to===nodes[south.bend]&&s.from!==nodes[south.door])
     text=(Math.abs(degree)<17?'向前':degree<0?'向左前方':'向右前方')+'穿过二教门前广场';
   else if(s.from===nodes[136]&&s.to===nodes[south.junction])text=(degree>25?'右转，':degree< -25?'左转，':'')+'沿路走向一教西侧';
   else if(s.from===nodes[136]&&s.to===nodes[158]&&prev?.from===nodes[south.bend])text='穿过路口，沿主楼前的林荫路直走';
   else if(s.to===nodes[south.door])text='走到弧形玻璃雨棚下的二教正门';
   else if(s.from===nodes[south.door])text='从二教正门走向单车旁的空地';
   else if(s.from===nodes[122]&&s.to===nodes[152]&&prev?.from===nodes[72])text='左转，沿主楼前的林荫路直走';
   else if(s.from===nodes[152]&&s.to===nodes[122]&&prev?.from===nodes[153])text='直走到校友之家前的路口';
   else if(s.from===nodes[122]&&s.to===nodes[72]&&prev?.from===nodes[152])text='右转，走向图书馆小广场';
   else if(s.from===nodes[120]&&s.to===nodes[121]&&prev?.from===nodes[204])text='右转，沿图书馆前的路直走';
   else if(s.from===nodes[120]&&s.to===nodes[204]&&prev?.from===nodes[121])text='左转，穿过图书馆小广场';
   else if(turn)text=turn;
   else if(s.kind==='westWalk'&&prev?.kind!=='westWalk')text=s.from===nodes[anchors.G05]?'出侧门，沿花坛走向西门门楼':'沿校名石墙外侧走向体育馆侧门';
   else if(s.from===nodes[anchors.G05]&&s.to===nodes[346])text='从校名墙旁的小路进校';
   else if(s.from===nodes[346]&&s.to===nodes[anchors.G05])text='从体育馆旁的侧门出校';
   else if(s.from===nodes[446]&&s.to===nodes[anchors.G03])text='走体育馆侧的行人通道';
   else if(s.kind==='gateIn'&&prev?.kind!==s.kind)text='从外卖柜旁的蓝棚进入欣苑';
   else if(s.kind==='gateOut'&&prev?.kind!==s.kind)text='走右侧蓝棚出苑';
   else if(s.from===nodes[287]&&s.to===nodes[286])text='沿台阶走上欣苑观景台';
   else if(s.to===nodes[anchors.B04])text='直走到临街护栏前';
   else if(s.from===nodes[anchors.B04])text='沿原路返回，走下观景台';
   else if(s.kind==='xinPath'&&s.from===nodes[anchors.T01])text='出隧道向前，走到欣6平台前';
   else if(s.from===nodes[anchors.T01]&&s.to===nodes[76])text='出隧道往左后方走，前往欣苑大门';
   else if(s.from===nodes[anchors.B06]&&s.to===nodes[132])text='出欣3左转，走到红砖院道尽头';
   else if(s.from===nodes[anchors.G04]&&s.to===nodes[76])text='进大门直行，沿欣6门前的路走';
   else if(s.to===nodes[anchors.L06]&&s.from===nodes[anchors.B18])text='顺丰在右转前的左手边，靠围墙';
   else if(s.from===nodes[81]&&s.to===nodes[xin.bend]&&route.segments[i+1]?.to===nodes[xin.lead])text='往欣6平台走，准备左转';
   else if(s.from===nodes[xin.bend]&&s.to===nodes[xin.lead])text='在欣6平台前左转，直走到隧道口';
   else if(s.from===nodes[83]&&s.to===nodes[84])text='朝橙色超市招牌走，沿弯道向左';
   else if(s.from===nodes[89]&&s.to===nodes[78])text='右转，沿欣5超市一侧直行';
   else if(s.from===nodes[89]&&s.to===nodes[88])text='左转，沿教改楼前的路走';
   else if(s.from===nodes[83]&&s.to===nodes[xin.facultyJunction])text='沿路直行，左侧是桂苑，右侧是继续教育学院';
   else if(s.to===nodes[anchors.B12]&&s.kind==='xinPath')text='走向教改楼的宿舍入口';
   else if(s.from===nodes[78]&&s.to===nodes[407])text='沿校园超市对面的林荫路往前走';
   else if(s.from===nodes[79]&&s.to===nodes[xin.clubJunction])text='沿圆弧墙走到活动室门前';
   else if(s.to===nodes[anchors.L20])text='走向美育活动室门口的平台';
   else if(s.from===nodes[79]&&s.to===nodes[417])text='沿棕榈树旁的小路往顺丰方向走';
   else if(s.from===nodes[90]&&s.to===nodes[405])text='进入欣1、欣2之间的红砖院道';
   else if(s.from===nodes[405]&&s.to===nodes[anchors.B10])text='走向欣1入口，身后是欣2';
   else if(s.from===nodes[405]&&s.to===nodes[anchors.B07])text='走向欣2入口，身后是欣1';
   else if(s.to===nodes[anchors.B13]&&s.kind==='xinPath')text='到达继续教育学院雨棚前';
   else if(s.kind==='xinPath'&&s.to===places.L02.entry)text='上台阶，沿蓝色雨棚走到超市门口';
   else if(s.from===nodes[132]&&s.to===nodes[anchors.B06]&&prev?.from===nodes[362])text='左转进红砖院道，前往欣3';
   else if(s.from===nodes[132]&&s.to===nodes[362]&&prev?.from===nodes[anchors.B06])text='在丁字路口右转，经过欣5';
   else if(s.from===nodes[xin.bend]&&s.to===nodes[81])text='右转，左侧是继续教育学院，右侧是桂苑餐厅';
   else if(s.kind==='coveredPassage')text='穿过翰海楼旁的通道';
   else if(s.kind==='bridgeSteps')text=s.ascending?'沿台阶走上天桥':'沿台阶走下天桥';
   else if(s.kind==='bridge'&&prev?.kind!=='bridge')text='沿天桥横过一环路';
   else if(s.kind==='activitySteps')text=s.ascending?'沿楼梯上二楼':'沿楼梯下一楼';
   else if(s.kind==='wanyouSteps')text=s.ascending?'从汇合平台直上万友餐厅':'沿直梯下到汇合平台';
   else if(s.kind==='guiHall'&&prev?.kind!=='guiHall'){
     const end=s.to===nodes[data.edits.gui.crossing]?route.segments[i+1]?.to:s.to;
     text=end===nodes[data.edits.gui.sideDoor]?'走进桂苑餐厅，前往侧门':'穿过桂苑餐厅，从'+(end===nodes[data.edits.gui.inner]?'院内门进入欣苑':'临街门走出')
   }
   else if(s.kind==='guiSide'&&prev?.kind!=='guiSide')text=s.from===nodes[data.edits.gui.lane]?'从桂苑侧门进入一楼':'从餐具回收处旁的侧门走出';
   else if(s.kind==='guiWalk'&&prev?.kind!=='guiWalk')text=s.from===nodes[anchors.L11]?'沿天桥旁的人行道走向欣苑大门':'沿天桥旁的人行道走向桂苑临街门';
   else if(s.to===nodes[data.edits.gui.marketPath[1]]&&s.from===nodes[data.edits.gui.walkOut])text='沿橙色超市招牌走，绕过楼角前往蓝色雨棚';
   else if(s.from===nodes[data.edits.gui.turn]&&s.to===nodes[data.edits.gui.lane])text='沿红砖墙向前，右侧是桂苑侧门';
   else if(s.from===nodes[data.edits.gui.lane])text='沿红砖墙经过热泵机组，回到院内';
   else if(s.kind==='guiApproach'&&prev?.kind!=='guiApproach')text=s.from===nodes[data.edits.gui.stair]?'前往桂苑餐厅临街门':'前往天桥北侧楼梯';
   else if(s.kind==='diningHall'){
     const {front,rear,sideDoor,turnA,turnB,sideTurn}=data.edits.hall;
     const end=s.to===nodes[rear]?'后门':s.to===nodes[front]?'正门':s.to===nodes[sideDoor]?'右侧门':'';
     let next='沿前厅过道走';
     if(end)next=(end==='后门'?'穿过美食休闲广场，':'')+'从'+end+'离开';
     else if(s.from===nodes[rear])next='穿过后厅和美食休闲广场';
     else if(s.from===nodes[sideDoor])next='沿右侧打餐窗口直行';
     else if(s.to===nodes[turnB])next='走到熊猫糕升的 L 形糕点柜旁';
     else if(s.to===nodes[turnA])next='走到前厅横排窗口';
     else if(s.to===nodes[sideTurn])next='走到 13 号窗口旁';
     else if(s.from===nodes[sideTurn])next='沿打餐窗口走向右侧门';
     if(Math.abs(degree)>37)text=(degree>0?'右转，':'左转，')+next;
     else if(prev?.kind!=='diningHall'||end)text=next
   }
   else if(s.tunnel&&!prev?.tunnel)text='经地下通道，沿台阶下行';
   else if(!s.tunnel&&prev?.tunnel)text='走出地下通道';
   else if(!prev)text='向'+compass[(Math.round(s.yaw*4/Math.PI)+8)%8]+'出发';
   else if(s.kind==='detour'&&prev.kind!=='detour')text='沿施工便道走';
   else if(s.kind==='fieldWalk'&&!prev.infer&&s.len>8)text='沿场边步道走';
   else if(s.infer&&!prev.infer&&s.len>8)text='穿过广场';
   else if(!s.tunnel&&Math.abs(degree)>37&&s.start-lastAt>9)text=degree>0?'右转':'左转';
   if(text){out.push({at:s.start,text,len:0,idx:i});lastAt=s.start}
   out.at(-1).len+=s.len;prev=s;
 }
 return out;
}
export function contains(pt,ring){
 let c=false;const[x,y]=pt;
 for(let i=0,j=ring.length-1;i<ring.length;j=i++){
   const [x1,y1]=ring[i],[x2,y2]=ring[j];
   if(((y1>y)!==(y2>y))&&x<(x2-x1)*(y-y1)/(y2-y1)+x1)c=!c;
 }
 return c;
}
const walls=[];
for(const b of data.buildings){
 if(b.kind==='roof'||['A49','A50','A23','A29','A31','A32','A34','A36','A37','A40','A42','A45','A46'].includes(b.id))continue;
 for(const poly of b.rings){
   const xs=poly[0].map(p=>p[0]),ys=poly[0].map(p=>p[1]);
   walls.push([Math.min(...xs),Math.min(...ys),Math.max(...xs),Math.max(...ys),poly,b.id])
 }
}
// Context blocks are scenery outside the walking map. Only an orbiting
// camera close to a boundary can reach them.
const neighbours=data.context.blocks.map(([,poly])=>{
 const x=poly[0].map(p=>p[0]),y=poly[0].map(p=>p[1]);
 return [Math.min(...x),Math.min(...y),Math.max(...x),Math.max(...y),poly]
});
function touches([x,y],ring,r){
 for(let i=1;i<ring.length;i++){
   const [a,b]=ring[i-1],[u,v]=ring[i];
   if(x<Math.min(a,u)-r||x>Math.max(a,u)+r||y<Math.min(b,v)-r||y>Math.max(b,v)+r)continue;
   const dx=u-a,dy=v-b;
   const t=Math.max(0,Math.min(1,((x-a)*dx+(y-b)*dy)/(dx*dx+dy*dy||1)));
   if((x-a-dx*t)**2+(y-b-dy*t)**2<r*r)return true
 }
 return false
}
export const onCampus=p=>data.campus.some(g=>contains(p,g[0]));
// At an unmapped edge use the actual tangent, not a discretised normal.
// This keeps the heading stable when holding a diagonal against the fence.
export function perimeterStep(p,q){
 if(onCampus(q)||!onCampus(p))return;
 const dx=q[0]-p[0],dy=q[1]-p[1];
 for(const [ring] of data.campus){
   for(let i=1;i<ring.length;i++){
     const [a,b]=ring[i-1],x=ring[i][0]-a,y=ring[i][1]-b;
     const det=x*dy-y*dx;
     if(Math.abs(det)<1e-10)continue;
     const u=((p[0]-a)*dy-(p[1]-b)*dx)/det;
     const t=((p[0]-a)*y-(p[1]-b)*x)/det;
     if(u<0||u>1||t<0||t>1)continue;
     const projection=(x*dx+y*dy)/(x*x+y*y);
     if(Math.abs(projection)*Math.hypot(x,y)<.15*Math.hypot(dx,dy))return p;
     return [p[0]+x*projection,p[1]+y*projection]
   }
 }
}
// These footprints are static. Reject distant groups before running the
// polygon tests on every sample of the player and camera paths.
function bounds(ring,extra){
 let left=Infinity,right=-Infinity,low=Infinity,high=-Infinity;
 for(const [x,y] of ring){
   left=Math.min(left,x);right=Math.max(right,x);
   low=Math.min(low,y);high=Math.max(high,y)
 }
 return {left,right,low,high,ring,extra}
}
const shops=data.edits.shops.filter(s=>s.id!=='L02').map(s=>bounds(s.ring,s.id==='L03'||s.id==='L07'?.89:.38));
const services=data.edits.services.filter(s=>s.id!=='L09').map(s=>bounds(s.ring,.24));
const grill=bounds(data.edits.grill.ring,0);
function blockedBy(p,b,r){
 const d=r+b.extra;
 return p[0]>=b.left-d&&p[0]<=b.right+d&&p[1]>=b.low-d&&p[1]<=b.high+d&&
   (contains(p,b.ring)||touches(p,b.ring,d))
}
export function canWalk(p,camera=false){
 return freeSpace(p,camera===true,0)
}
export function lensSpace(p,padding){
 return freeSpace(p,true,padding)
}
// Only a retrieval probe may ignore the selected stationary bike.
// Normal riding still collides with the entire row until one is borrowed.
export const cycleSpace=(p,source)=>freeSpace(p,false,0,true,source);
function freeSpace(p,eye,padding,cycle=false,source){
 const[x,y]=p;
 const r=eye?.16+padding:body.street;
 if(!eye&&!cycle&&parkedObstacle(p,r))return false;
 const lecture=teachingSpace(p,eye?.135+padding:body.radius,cycle);
 if(lecture!==undefined)return lecture;
 const lib=librarySpace(p,eye,eye?.135+padding:body.radius);
 if(lib!==undefined)return lib&&!cycle;
 const dorm=dormSpace(p,eye,eye?.135+padding:undefined);
 if(dorm!==undefined)return dorm&&!xinBlocked(p,r);
 const meal=roomSpace(p,eye?r:body.radius);
 if(meal!==undefined)return meal;
 if(serviceBlock(p,r)||districtBlocked(p,r)||leafBlocked(p,r))return false;
 const shop=foodSpace(p,eye,padding)??foodStairSpace(p,r);
 if(shop!==undefined)return shop;
 const gym=gymSpace(p,r);
 if(gym!==undefined)return gym;
 const upper=standSpace(p,r,eye);
 if(upper!==undefined)return upper;
 if(fieldBlocked(p,r)||garageBlocked(p,r)||landBlocked(p,r)||academicBlocked(p,r))return false;
 if(campusRailBlocked(p,r)||southBlocked(p,r)||treeBlocked(p,r)||windowBlocked(p,r)||libraryBlocked(p,r,source)||loopBlocked(p,r)||xinBlocked(p,r))return false;
 if(x< -298&&x> -350&&y> -155&&y< -105){
   const interior=shopSpace(...xin.store.local(p),eye?r:body.radius);
   if(interior!==undefined)return interior
 }
 if(siteBlocked(p,r,contains,touches))return false;
 const yellow=wanSpace(p,r);
 if(yellow!==undefined)return yellow;
 const insideStair=stairSpace(p,r);
 if(insideStair!==undefined)return insideStair;
 if(entrySolid(entryAt(p),r))return false;
 const room=hallSpace(p,eye,padding);
 if(room!==undefined)return room;
 for(const b of shops)if(blockedBy(p,b,r))return false;
 const gate=gateAt(p,r);
 if(gate===false)return false;
 for(const b of services)if(blockedBy(p,b,r))return false;
 if(blockedBy(p,grill,r))return false;
 const gui=guiSpace(p,eye,padding),path=bridgeAt(p,-r);
 if(!gate&&!path){
   const rim=bridgeAt(p,.08);
   const apron=gui===true&&rim&&(rim.leg.kind==='footway'||rim.u>=rim.leg.end);
   if(p[2]===1||rim&&!apron)return false
 }
 const passage=path||p[2]===pavementLayer?undefined:tunnelSpace(p,r);
 if(passage!==undefined)return passage;
 if(gui!==undefined)return gui;
 if(!path&&!gate&&!onCampus(p)){
   // The edge of a survey is not a wall. Give the trailing lens room for a
   // full turn. The walker, physical walls, shops, gates and rails stay solid.
   if(eye){
     if(!data.campus.some(([ring])=>touches(p,ring,4.5)))return false;
     for(const [x0,y0,x1,y1,poly] of neighbours){
       if(x<x0-r||x>x1+r||y<y0-r||y>y1+r)continue;
       if(contains(p,poly[0])||touches(p,poly[0],r))return false
     }
   }else if(!data.network.edges.some(([u,v,t])=>{
     if(t!=='tunnel'&&t!=='stairs')return false;
     const a=nodes[u],b=nodes[v];return d2(a,p)+d2(p,b)<d2(a,b)+.28
   }))return false
 }
 if(inCovered(p,r))return true;
 const clearance=r+.2;
 for(const[x0,y0,x1,y1,poly,id]of walls){
  if(x<x0-clearance||x>x1+clearance||y<y0-clearance||y>y1+clearance)continue;
  if(id==='B04'&&onLookout(p))continue;
  if(contains(p,poly[0])&&!poly.slice(1).some(h=>contains(p,h))||poly.some(ring=>touches(p,ring,clearance)))return false
 }
 return true;
}
