import {d2,basis,angle,places,data} from './places.js';
import {canWalk} from './routes.js';
import {tunnel,tunnelLocal} from './passage.js';
import {dining} from './activity.js';
import {fronts} from './porticos.js';
import {along,hall} from './hall.js';
import {gui,alongGui} from './gui.js';
import {clearOfCrossing,flights,bridge} from './crossings.js';
import {site,clearOfSite,bypass} from './worksite.js';
export {fronts,residenceEdge,residences} from './porticos.js';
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
const westApproach=flights.find(leg=>leg.b===bridge.mainFoot);
standing.T02={pos:westApproach.at(westApproach.len+5.4,0),target:westApproach.from,pitch:.22};
for(const id of ['G02','G03','G04'])standing[id].pitch=.048;
standing.L10.pitch=.063;
standing.L09.pitch=.089;
standing.L12={pos:basis(...fronts.L12.slice(0,2))(0,14.85),target:fronts.L12[0],pitch:.038};
standing.A14={pos:basis(...fronts.A14.slice(0,2))(7.2,4.21),target:fronts.A14[0],pitch:.04};
standing.L11={pos:alongGui(gui.length+7.77),target:gui.street.center,pitch:.032};
standing.B09={pos:alongGui(-10.5),target:gui.court.center,pitch:.052};
standing.L05.pitch=.26;
standing.L08={pos:along(-10.45),target:along(0),pitch:.052};
standing.A15={pos:along(hall.exit+21),target:along(hall.exit),pitch:.063};
standing.L07.pitch=.064;
standing.L02.pos=basis(...fronts.L02.slice(0,2))(-3.89,10.88);
standing.T00={pos:bypass[0],target:bypass[1],pitch:.022};
standing.C01={pos:bypass[3],target:site.center,pitch:.18};
const gaps=Object.entries(fronts).map(([key,[p,az,dist]])=>{
 const extended={A14:8,L11:13,L09:16,L10:51,G02:24,G03:26,G04:19,A58:52,A15:41,A12:42,A38:52,A47:29,A22:35,A41:38,B09:26,A54:18,L01:22,L02:14,L03:18,L04:22,L05:21,L06:19,L07:21,L08:21}[key];
 return[p,Math.cos(az),Math.sin(az),key==='L12'?6:extended||dist+2.5,extended?6:2.8]
});
gaps.push([[144.21,-246.46],Math.cos(angle),Math.sin(angle),31,9.5]);
gaps.push([dining(-7,0),Math.cos(angle),Math.sin(angle),47,14.9]);
const pitchViews=data.edits.pitches.map(({id,az})=>[places[id].entry,Math.cos(az),Math.sin(az)]);
export function scenicTree([x,y,r,h]){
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
