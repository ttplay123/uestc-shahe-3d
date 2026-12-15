import {basis,angle,d2,indexById,places,data} from './places.js';
import {canWalk} from './routes.js';
import {tunnel,tunnelLocal} from './passage.js';
import {dining,stair} from './activity.js';
export const residences=['B10','B07','B06','B02','B03','B18','B05','A11','A01','A02','A03','A04','A05','A06'];
export function residenceEdge(id){
 const site=indexById[id],e=places[id].entry,r=site.rings[0][0],segs=[];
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
 A54:[[305.9,-153.23],Math.PI+.335,15.5],
 L01:[data.edits.station.center,data.edits.station.az,10.4],
 L08:[data.edits.rear.center,data.edits.rear.az,9.65],
 A38:[[-193.9,-67.3],.741,27],
 A41:[[302.1,-52.1],-1.17,24],
 A47:[[289.7,-138.7],.335,18.5],
 A22:[[212,78.1],.335,19],
 B09:[[-282.2,-161.8],-1.341,17.5],
 A12:[[108,171],angle,24.7],
 A15:[[23.4,144.3],angle,23],
 A58:[[-59.65,-202.46],angle+Math.PI/2,33],
 T00:[tunnel.from,angle+Math.PI/2,8.5],
 T01:[tunnel.to,angle-Math.PI/2,8.5]
};
for(const {id,center,az} of data.edits.shops){
  fronts[id]=[center,az,{L02:11.7,L03:12.1,L04:14.8,L06:8.95,L07:11.25}[id]]
}
fronts.L05=[dining(stair.u,0),angle,stair.foot+4.1];
for(const id of residences){
  const edge=residenceEdge(id);
  if(edge)fronts[id]=[edge.cen,edge.az,id==='B05'?10.5:12.6]
}
export const standing={};
for(const [id,[poi,az,distance]] of Object.entries(fronts)){
 const map=basis(poi,az);
 for(const factor of [1,.9,1.12,.73,.64,.55,.45]){
   for(const u of [0,1.8,-1.8,4,-4]){
     const pos=map(u,distance*factor);
     if(canWalk(pos)){standing[id]={pos,target:poi,pitch:id.startsWith('T')?-.08:id.startsWith('B')?.17:.13};break}
   }
   if(standing[id])break
 }
}
standing.L05.pitch=.26;
standing.L08.pitch=.055;
standing.L07.pitch=.064;
standing.L02.pos=basis(...fronts.L02.slice(0,2))(-3.89,10.88);
const gaps=Object.entries(fronts).map(([key,[p,az,dist]])=>{
 const extended={A58:52,A15:41,A12:42,A38:52,A47:29,A22:35,A41:38,B09:26,A54:18,L01:22,L02:14,L03:18,L04:22,L05:21,L06:19,L07:21,L08:21}[key];
 return[p,Math.cos(az),Math.sin(az),extended||dist+2.5,extended?6:2.8]
});
gaps.push([[144.21,-246.46],Math.cos(angle),Math.sin(angle),31,9.5]);
gaps.push([dining(-7,0),Math.cos(angle),Math.sin(angle),47,14.9]);
const pitchViews=data.edits.pitches.map(({id,az})=>[places[id].entry,Math.cos(az),Math.sin(az)]);
export function scenicTree([x,y,r,h]){
 const site=data.edits.station,dx=x-site.center[0],dy=y-site.center[1];
 if(Math.abs(dx*Math.cos(site.az)+dy*Math.sin(site.az))<site.width/2+r*.72&&
    Math.abs(dx*Math.sin(site.az)-dy*Math.cos(site.az))<site.depth/2+r*.8)return false;
 const [along,side]=tunnelLocal([x,y]);
 if(along>-7&&along<tunnel.len+7&&Math.abs(side)<3.2+r*.58)return false;
 for(const [[px,py],c,s] of pitchViews){
   const dx=x-px,dy=y-py,forward=dx*c+dy*s;
   if(forward>0&&forward<19&&Math.abs(dx*s-dy*c)<1.55)return false
 }
 for(const [[px,py],c,s,len,w] of gaps){
   const dx=x-px,dy=y-py;
   if(Math.abs(dx)>len+13||Math.abs(dy)>len+13)continue;
   const d=s*dx-c*dy;
   if(d>=-1&&d<len+2.5&&Math.abs(c*dx+s*dy)<w+r*.9)return false;
 }
 return true
}
