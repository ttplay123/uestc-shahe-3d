import dijkstra from 'dijkstrajs';
import {bridge,bridgeAt,bridgeNode,gateAt,onPlanter,surface} from './crossings.js';
import {data,places,d2,lerpXY} from './places.js';
import {tunnelSpace} from './passage.js';
import {guiSpace} from './gui.js';
import {inCovered} from './covered.js';
import {onRail,stair} from './activity.js';
import {hallSpace} from './hall.js';
import {entryAt,entrySolid} from './porticos.js';
import {detourStep,siteBlocked,siteLocation} from './worksite.js';
import {treeBlocked} from './trees.js';
import {windowBlocked} from './windows.js';
import {libraryBlocked} from './library-layout.js';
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
const add=(g,i,j,weight)=>{(g[i]||={})[j]=weight;(g[j]||={})[i]=weight};
const interpolated=t=>['plaza','garden','activitySteps','diningHall','guiApproach','guiEntrance','guiHall','detour'].includes(t);
for(const [u,v,k,id] of edges){

 const costs=Math.hypot(d2(nodes[u],nodes[v]),k==='activitySteps'?stair.rise:k==='bridgeSteps'?bridge.rise:0);
 const through=k==='guiHall'||k==='guiEntrance',under=k==='stairs'||k==='tunnel',onDeck=k==='bridge';
 const byGate=(u===anchors.G04||v===anchors.G04)&&id===543815810&&nodes[u===anchors.G04?v:u][0]>nodes[anchors.G04][0];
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
const selectNode=(id,pref)=>pref&&!strict[anchors[id]]?nearestVertex(places[id].entry,true):anchors[id];
export function routeFrom(a,b,mapped=false,via=''){
 if(!places[a]||!places[b]||a===b)return null;
 const from=selectNode(a,mapped),to=selectNode(b,mapped);
 if(from===to)return{a,b,mapped,points:[nodes[from]],segments:[],length:0,minutes:0};
 // Only visits within the dining complex may use the illustrative indoor shortcut.
 const local=id=>['A15','L03','L04','L05','L07','L08'].includes(id);
 const fromGui=(a==='L11'&&places[b].zone==='欣苑片区')||(b==='L11'&&places[a].zone==='欣苑片区');
 if(!canChooseVia(a,b)||!Object.hasOwn(arrivals,via)||mapped&&via==='gui')via='';
 const roads=via?(mapped?recorded:ways)[via]:mapped?strict:fromGui?courtyard:local(a)&&local(b)?diningGraph:graph;
 const vertex=dijkstra.find_path(roads,from,to).map(Number);
 const points=vertex.map(i=>nodes[i]),segments=[];
 let length=0,stairs=0,gap=0;
 for(let j=1;j<vertex.length;j++){
   const {k,id}=links.get(vertex[j-1]+','+vertex[j]);
   const len=Math.hypot(d2(points[j-1],points[j]),k==='activitySteps'?stair.rise:k==='bridgeSteps'?bridge.rise:0);
   const tunnel=k==='tunnel'||k==='stairs',infer=interpolated(k);
   const yaw=Math.atan2(points[j][0]-points[j-1][0],points[j][1]-points[j-1][1]);
   const ascending=k==='bridgeSteps'?bridgeNode(vertex[j]):k==='activitySteps'&&vertex[j-1]===stair.footNode;
   const construction=siteLocation(lerpXY(points[j-1],points[j],.5)).includes('施工便道');
   segments.push({from:points[j-1],to:points[j],start:length,len,kind:k,id,yaw,tunnel,infer,ascending,construction});
   length+=len;if(k==='steps'||k==='stairs'||k==='activitySteps'||k==='bridgeSteps')stairs+=len;if(infer)gap+=len;
 }
 return{a,b,mapped,via,points,segments,length,stairs,gap,minutes:Math.max(1,Math.ceil((length/1.27+stairs*.62)/60)),altered:from!==anchors[a]||to!==anchors[b]};
}
export function sampleRoute(route,dist){
 const {segments,points,length}=route;
 if(!segments.length)return{p:points[0],angle:0,segment:null};
 dist=Math.min(length,Math.max(0,dist));
 let seg=segments.find(g=>g.start+g.len>=dist)||segments.at(-1);
 const p=lerpXY(seg.from,seg.to,(dist-seg.start)/seg.len);
 return {p:seg.tunnel?p:surface(p),angle:seg.yaw,segment:seg};
}
export function turns(route){
 let out=[],prev=null;
 if(!route.segments.length)return out;
 const compass=['北','东北','东','东南','南','西南','西','西北'];
 let lastAt=0;
 for(const [i,s] of route.segments.entries()){
   const degree=prev?Math.atan2(Math.sin(s.yaw-prev.yaw),Math.cos(s.yaw-prev.yaw))*180/Math.PI:0;
   const turn=detourStep(s,prev);
   let text='';
   if(turn)text=turn;
   else if(s.kind==='coveredPassage')text='穿过翰海楼旁的通道';
   else if(s.kind==='bridgeSteps')text=s.ascending?'沿台阶走上天桥':'沿台阶走下天桥';
   else if(s.kind==='bridge'&&prev?.kind!=='bridge')text='沿天桥横过一环路';
   else if(s.kind==='activitySteps')text=s.ascending?'沿楼梯上二楼':'沿楼梯下一楼';
   else if(s.kind==='guiHall')text='穿过桂苑餐厅，从'+(s.to===nodes[data.edits.gui.inner]?'院内门进入欣苑':'临街门走出');
   else if(s.kind==='guiApproach'&&prev?.kind!=='guiApproach')text=s.from===nodes[data.edits.gui.stair]?'前往桂苑餐厅临街门':'前往天桥北侧楼梯';
   else if(s.kind==='diningHall')text='穿过阳光餐厅一楼，从'+(s.to===nodes[data.edits.hall.front]?'正门':'后门')+'离开';
   else if(s.tunnel&&!prev?.tunnel)text='经地下通道，沿台阶下行';
   else if(!s.tunnel&&prev?.tunnel)text='走出地下通道';
   else if(!prev)text='向'+compass[(Math.round(s.yaw*4/Math.PI)+8)%8]+'出发';
   else if(s.kind==='detour'&&prev.kind!=='detour')text='沿施工便道走';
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
 if(b.kind==='roof'||['A49','A50','B12'].includes(b.id))continue;
 for(const poly of b.rings){
   const xs=poly[0].map(p=>p[0]),ys=poly[0].map(p=>p[1]);
   walls.push([Math.min(...xs),Math.min(...ys),Math.max(...xs),Math.max(...ys),poly])
 }
}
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
export function canWalk(p,camera=false){
 const[x,y]=p;
 const eye=camera===true,r=eye?.16:.42;
 if(treeBlocked(p,r)||windowBlocked(p,r)||libraryBlocked(p,r))return false;
 if(siteBlocked(p,r,contains,touches))return false;
 if(entrySolid(entryAt(p),r))return false;
 const room=hallSpace(p,eye);
 if(room!==undefined)return room;
 if(contains(p,data.edits.station.ring)||touches(p,data.edits.station.ring,r+.46))return false;
 if(onRail(p)||data.edits.shops.some(s=>contains(p,s.ring)||touches(p,s.ring,r+(s.id==='L03'||s.id==='L07'?.89:.38))))return false;
 for(const {center,az} of data.edits.courts){
   const dx=x-center[0],dy=y-center[1];
   if(Math.abs(dx)>13||Math.abs(dy)>13)continue;
   const u=Math.abs(dx*Math.cos(az)+dy*Math.sin(az)),v=Math.abs(dx*Math.sin(az)-dy*Math.cos(az));
   if((Math.abs(u-10)<.36&&v<=5.24)||(Math.abs(v-5)<.36&&u>.77&&u<=10.24))return false
 }
 const gate=gateAt(p,r);
 if(gate===false||onPlanter(p,r))return false;
 if(data.edits.services.some(s=>contains(p,s.ring)||touches(p,s.ring,r+.24)))return false;
 if(contains(p,data.edits.grill.ring)||touches(p,data.edits.grill.ring,r))return false;
 const gui=guiSpace(p,eye),path=bridgeAt(p,-r);
 if(!gate&&!path){
   const rim=bridgeAt(p,.08);
   const apron=gui===true&&rim&&(rim.leg.kind==='footway'||rim.u>=rim.leg.end);
   if(p[2]===1||rim&&!apron)return false
 }
 const passage=path?undefined:tunnelSpace(p,r);
 if(passage!==undefined)return passage;
 if(gui!==undefined)return gui;
 if(!path&&!gate&&d2(p,places.G00.entry)>.64&&!data.campus.some(g=>contains(p,g[0]))&&!data.network.edges.some(([u,v,t])=>{
   if(t!=='tunnel'&&t!=='stairs')return false;
   const a=nodes[u],b=nodes[v];return d2(a,p)+d2(p,b)<d2(a,b)+.28
 }))return false;
 if(inCovered(p,r))return true;
 const clearance=r+.2;
 for(const[x0,y0,x1,y1,poly]of walls){
  if(x<x0-clearance||x>x1+clearance||y<y0-clearance||y>y1+clearance)continue;
  if(contains(p,poly[0])&&!poly.slice(1).some(h=>contains(p,h))||poly.some(ring=>touches(p,ring,clearance)))return false
 }
 return true;
}
