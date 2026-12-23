import {surveyedDoors} from './video-districts.js';
import {gymFace} from './west-layout.js';
import {site as mapped,snackDoor} from './north-grid.js';
import {mainPosts} from './south-layout.js';
import {south,basis,angle,d2,indexById,places,data,center,lerpXY,xin} from './places.js';
import {tunnel,portals} from './passage.js';
import {dining,stair,wanyou} from './activity.js';
export const residences=['B10','B07','B06','B02','B03','B18','B05','A11','A01','A02','A03','A04','A05','A06'];
export function residenceEdge(id){
 const site=indexById[id],e=places[id].entry,r=site.rings[0][0],segs=[];
 const front=data.edits.residenceFronts[id];
 if(front){
   // Project the surveyed approach onto the long facade facing the dining hall.
   const p=r[front.edge],q=r[front.edge+1],l=d2(p,q);
   const t=((e[0]-p[0])*(q[0]-p[0])+(e[1]-p[1])*(q[1]-p[1]))/(l*l);
   const cen=lerpXY(p,q,t),az=Math.atan2(q[1]-p[1],q[0]-p[0]);
   const outside=(e[0]-cen[0])*Math.sin(az)-(e[1]-cen[1])*Math.cos(az);
   return {cen,az:outside>0?az:az+Math.PI,l}
 }
 for(let i=1;i<r.length;i++){
   const p=r[i-1],q=r[i],l=d2(p,q);
   if(l<8)continue;
   const cen=[(p[0]+q[0])*.5,(p[1]+q[1])*.5],az=Math.atan2(q[1]-p[1],q[0]-p[0]);
   const sign=(e[0]-cen[0])*Math.sin(az)-(e[1]-cen[1])*Math.cos(az);
   segs.push({dist:d2(cen,e)/Math.sqrt(l),cen,az:sign>=0?az:az+Math.PI,l});
 }
 return segs.sort((a,b)=>a.dist-b.dist)[0]
}
// Position, facade angle, walking distance and optional lateral offset.
export const fronts={
 A54:[south.first.center,south.first.az,13.7],
 L01:[data.edits.station.center,data.edits.station.az,10.4],
 L08:[data.edits.rear.center,data.edits.rear.az,9.65],
 L14:[data.landmarks.L14[1],angle,10.8],
 A38:[gymFace.at(1,.6),gymFace.az,15.31],
 A47:[south.front.center,south.front.az,13.8],
 B09:[data.edits.gui.court.center,data.edits.gui.court.az,17.5],
 L11:[data.edits.gui.street.center,data.edits.gui.street.az,7.2],
 L21:[data.edits.gui.side.center,data.edits.gui.side.az,3.13],
 A12:[mapped(169,127.02),angle,21],
 A17:[mapped(198.5,95.24),angle-Math.PI/2,12.6],
 L13:[wanyou.origin,wanyou.az,21.4],
 A15:[[23.4,144.3],angle,23],
 A58:[[-59.65,-202.46],angle+Math.PI/2,33],
 T00:[tunnel.from,portals[0][1],8.5],
 T01:[tunnel.to,portals[1][1],8.5]
};
for(const {id,center,az} of [...data.edits.gates,...data.edits.services]){
  fronts[id]=[center,az,{A14:9.1,L09:11.6,L10:17.7,L12:7.9,G02:13.2,G03:18.1,G04:13.6}[id]]
}
for(const {id,center,az} of data.edits.shops){
  fronts[id]=[center,az,{L02:11.7,L03:12.1,L04:14.8,L06:8.95,L07:11.25}[id]]
}
for(const {id,side} of data.edits.sunshineShops){
  fronts[id]=[places[id].xy,data.edits.streetFrame.az+side*Math.PI/2,side?8.5:9.6]
}
for(const {id,f,w,style} of surveyedDoors){
 if(!['side','gold'].includes(style))fronts[id]=[f.center,f.az,Math.max(w*1.17,8.9)]
}
fronts.L09=[snackDoor,angle+Math.PI/2,7.56];
fronts.L05=[dining(stair.u,stair.glass),stair.az,11.8];
for(const id of residences){
  if(surveyedDoors.some(d=>d.id===id))continue;
  const edge=residenceEdge(id);
  if(edge)fronts[id]=[edge.cen,edge.az,id==='B05'?10.5:12.6]
}
for(const [id,face] of Object.entries({...xin.dorms,L02:xin.store,L20:xin.club})){
  fronts[id]=[face.center,face.az,{B02:7.7,B03:6.8,B05:18.4,B06:10.9,B12:8.8,B13:9.2,B18:8.1,B10:10.5,B07:10.5,L02:10.7,L20:6.2}[id]]
}

// Entry frames are shared by facade geometry, the pedestrian and the chase camera.
export const porticos=[
 ['A58',2.44,32.32,4.91,4.28,'#e5dfd1','图书馆'],
 ['A15',2.1,18.6,4.65,4.25,'#dfcba4'],
 ...residences.filter(id=>fronts[id]&&!xin.dorms[id]&&!surveyedDoors.some(d=>d.id===id)).map(id=>[id,.69,5.1,3.46,2.7,'#c5baa6',places[id].name])
].map(([id,offset,w,h,d,shade,sign])=>{
 const [pt,az]=fronts[id],origin=basis(pt,az)(0,offset);
 return {id,origin,az,w,h,d,shade,sign,c:Math.cos(az),s:Math.sin(az),post:w*.4,row:d*.84}
});
export {mainPosts};
const entranceAreas=[...porticos,{id:'A51',origin:center,az:angle,c:Math.cos(angle),s:Math.sin(angle),w:39.36,h:5.88,d:5.32}];
export function porticoLocal(site,[x,y]){
 const dx=x-site.origin[0],dy=y-site.origin[1];
 return [dx*site.c+dy*site.s,dx*site.s-dy*site.c]
}
export function entryAt(pt){
 for(const site of entranceAreas){
   if(Math.abs(pt[0]-site.origin[0])>site.w/2+8||Math.abs(pt[1]-site.origin[1])>site.w/2+8)continue;
   const [u,v]=porticoLocal(site,pt);
   if(Math.abs(u)<site.w/2+1.1&&v> -1.2&&v<site.d+1.38)return {site,u,v}
 }
}
export function entrySolid(entry,r){
 if(!entry)return false;
 const {site:{id,w,post,row},u,v}=entry,x=Math.abs(u);
 if(id==='A51')return x<18.25+r&&v<1.69+r||
   Math.abs(v-4.13)<.615+r&&mainPosts.some(column=>Math.abs(u-column)<.615+r);
 if(Math.abs(x-post)<.265+r&&Math.abs(v-row)<.265+r)return true;
 if(id==='A15'&&Math.abs(x-4.25)<.295+r&&Math.abs(v-.31)<.295+r)return true;
 if(id==='A15'||id==='B09')return false; // both dining halls have passable doors
 return x<w*.47+r&&v<.44+r
}
export function entryLevel(entry,smooth=false){
 if(!entry)return 0;
 const {site:{d,w,id},u,v}=entry;
 if(id==='A15'||id==='B09'||id==='A58')return 0;
 const x=Math.abs(u);
 if(id==='A51'){
   if(x>19.46||v>6.725)return 0;
   if(smooth)return Math.min(.9,Math.max(0,(6.725-v)*.408));
   return v<4.135?.9:Math.max(0,Math.min(6,Math.ceil((6.725-v)/.37)))*.15
 }
 if(v<-.18||v>d+1.03||x>w/2+.46)return 0;
 if(smooth){
   return Math.max(0,Math.min(.45,(d+1.03-v)*.51,(w/2+.46-x)*.78))
 }
 if(v<=d+.18&&x<=w/2)return .45;
 if(v<=d+.41&&x<=w/2)return .48;
 if(v>=d+.26&&v<=d+.72&&x<=w/2+.23)return .32;
 if(v>=d+.57&&v<=d+1.03)return .16;
 return 0
}
