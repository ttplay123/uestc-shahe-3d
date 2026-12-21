import {trees as southTrees,southZone} from './south-layout.js';
import {gateTrees} from './west-layout.js';
import {d2,angle,places,data} from './places.js';
import {tunnel,tunnelLocal} from './passage.js';
import {frontPoint as dining} from './activity.js';
import {fronts,porticoLocal,porticos} from './porticos.js';
import {clearOfCrossing} from './crossings.js';
import {clearOfSite} from './worksite.js';
import {spatialIndex} from './solids.js';
import {avenue,inLoop,loopBlocked} from './loop-layout.js';
import {inXinRoad,xinGrove,xinBlocked} from './xin-layout.js';
import candidates from './grove.json' with {type:'json'};

const library=porticos.find(p=>p.id==='A58');
const paths=spatialIndex(12);
for(const [i,j] of data.network.edges){
 const a=data.network.nodes[i],b=data.network.nodes[j];
 paths.box([(a[0]+b[0])/2,(a[1]+b[1])/2],Math.atan2(b[1]-a[1],b[0]-a[0]),d2(a,b)+1.5,1.7)
}
const gaps=Object.entries(fronts).map(([key,[p,az,dist]])=>{
 const extended={A14:8,L11:13,L09:16,L10:51,G02:24,G03:26,G04:19,A58:52,A15:41,A12:42,A38:52,A47:29,A22:35,A41:38,B09:26,A54:18,L01:22,L02:14,L03:18,L04:22,L05:21,L06:19,L07:21,L08:21}[key];
 return[p,Math.cos(az),Math.sin(az),key==='L12'?6:extended||dist+2.5,extended?6:2.8]
});
gaps.push([[144.21,-246.46],Math.cos(angle),Math.sin(angle),31,9.5]);
gaps.push([dining(-7,0),Math.cos(angle),Math.sin(angle),47,14.9]);
const pitchViews=data.edits.pitches.map(({id,az})=>[places[id].entry,Math.cos(az),Math.sin(az)]);
export function scenicTree([x,y,r,h]){
 if(southZone([x,y],.35))return false;
 if(x< -215&&(inXinRoad([x,y],.46)||xinBlocked([x,y],.49)||xinGrove.some(t=>d2(t,[x,y])<2.8)))return false;
 if(inLoop([x,y])||loopBlocked([x,y],.48))return false;
 const [u,v]=porticoLocal(library,[x,y]);
 if(Math.abs(u)<36&&v>3&&v<65)return false;
 if(paths.blocked([x,y],.42))return false;
 if(!clearOfSite([x,y],r*.95))return false;
 if(!clearOfCrossing([x,y],r*.85+1.2)||data.edits.services.some(s=>d2(s.center,[x,y])<s.width*.57+r*.63))return false;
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
export const trunkRadius=([,,r,h])=>Math.max(.108,Math.min(.32,r*.024+h*.009));
export const trees=candidates.filter(scenicTree).concat(avenue,xinGrove,gateTrees,southTrees);
const trunks=spatialIndex();
for(const tree of trees)trunks.disc(tree,trunkRadius(tree));
export const treeBlocked=trunks.blocked;
