import {d2,basis,angle,places,data} from './places.js';
import {canWalk} from './routes.js';
import {tunnel,tunnelLocal} from './passage.js';
import {dining} from './activity.js';
import {fronts} from './porticos.js';
import {along,hall} from './hall.js';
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
standing.L05.pitch=.26;
standing.L08={pos:along(-10.45),target:along(0),pitch:.052};
standing.A15={pos:along(hall.exit+21),target:along(hall.exit),pitch:.063};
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
