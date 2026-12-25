import {replant} from './north-land-plan.js';
import {gymFace} from './west-layout.js';
import {site,uv} from './north-grid.js';
import {east} from './east-plan.js';
import {trees as southTrees,southZone} from './south-layout.js';
import {gateTrees,west,streetLine} from './west-layout.js';
import {d2,angle,places,data,xin} from './places.js';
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
 // Retire backdrop points swallowed by the extended carriageway and
 // by the bicycle bay at the rear garden. Surveyed trees are added below.
 const [wx,wz]=west.local([x,y]);
 if(wx>115&&wx<135.25&&wz>=streetLine(wx)-.52&&wz<=streetLine(wx,3)+.52)return false;
 const [ru,rv]=uv([x,y]);
 if(ru>92.8&&ru<101.21&&Math.abs(rv+90.75)<1.671)return false;
 if(x< -215&&(inXinRoad([x,y],.46)||xinBlocked([x,y],.49)||xinGrove.some(t=>d2(t,[x,y])<2.8)))return false;
 if(inLoop([x,y])||loopBlocked([x,y],.48))return false;
 const [u,v]=porticoLocal(library,[x,y]);
 if(Math.abs(u)<36&&v>3&&v<65)return false;
 if(Math.abs(u)<32.8&&v<0&&v> -49.2)return false; // A58 has its own planted court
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
function keep([x,y]){
 const [u,v]=uv([x,y]);
 // Replant the playing area, both sides of the stand and the garden
 // according to the images instead of leaving random trunks on paving.
 const [gx,gz]=gymFace.local([x,y]);
 return !(u> -18.4&&u<18&&v> -11&&v<17.4||u> -20&&u<53&&v>=216&&v<275||u>-106&&u<28&&v>298&&v<365||u> -72.86&&u<178&&v>-191.51&&v< -100.09||u>178&&v> -226&&v<82||u>264&&v< -196||u>13&&u<18&&v>21&&v<41||u>19&&u<26.85&&v> -100&&v< -81||
   u>115&&u<=178&&v> -38&&v< -21.58||
   v> -35.96&&v< -24.93&&u>-205&&u<121||u>128&&v>204.31&&v<212.19||
   v>244&&v<319&&u> -194&&u< -8||Math.abs(gx)<36.13&&gz<12.52&&gz> -60.86||u> -244&&u<18&&v>47&&v<255||u> -184&&u< -78&&v> -17&&v<=47||
   u>=-20&&u<55&&v>181&&v<250||u>98&&u<132&&v>122&&v<204)
}
// Preserve the gap in the canopies over the bend beyond the east gate.
const previous=candidates.filter(scenicTree).concat(avenue).filter(keep).map(t=>{
 // The older survey put these two trunks against the edge of the
 // footway behind the main building, one under a parked front wheel.
 if(t[0]===139.9&&t[1]===-47.2)return [...site(116.92,-90.71),...t.slice(2)];
 if(t[0]===70.2&&t[1]===-70.4)return [...site(43.47,-89.91),...t.slice(2)];
 const [u,v]=east.local(t);
 if(Math.abs(u)>=2.1||v>=-10||v<=-26)return t;
 return [...(v< -19?east.at(-9.36,-21.39):east.at(2.04,-17.69)),...t.slice(2)]
}).concat(xinGrove,gateTrees,southTrees);
export const northTrees=replant(previous);
const riverTrees=[[-11.87,2.32,4.74,14.8],[-17.48,-9.14,4.83,14.48],
 [-7.9,-15.27,4.78,12.41],[12.2,-6.65,5.07,14.3],[16.25,-8.4,4.41,13.79],
 [15.26,-23.52,4.74,14.17],[20.79,-25.05,5.14,12.27]]
 .map(([x,z,r,h])=>[...east.at(x,z),r,h,'evergreen',2.62]);
// Street trees seen between the two residence wings. These are outside
// the boundary and behind both carriageways, on the far sidewalk.
const avenueTrees=[[-29.2,12.45],[-21.67,13.72],[-6.58,10.41],[-.36,11.04],
 [5.79,10.8],[19.68,12.73],[26.55,11.58]].map(([x,h],i)=>
 [...xin.north.row.at(x,-62.47+.58*Math.sin(i)),4.29+.44*(i%3),h,'evergreen',3.23]);
// Behind the return and water tank there is a strip of tall canopy
// before the residential blocks. Keep its trunks outside the mesh.
const backdropTrees=[[-47.97,53.46,5.6,13.94],[-54.52,55.84,6.06,15.19],
 [-62.07,53.35,4.5,12.77],[-49.52,61.32,5.63,14.29],[-45.63,66.01,4.63,12.24],
 [-57.72,64.53,6.32,15.31],[-43.86,57.03,3.59,9.76],
 [-12.4,-24.42,3.72,10.39],[9.46,-25.08,4.28,9.89],[15.61,-23.84,3.68,10.04]]
 .map(([x,v,r,h])=>[...xin.north.row.at(x,v),r,h,'evergreen',3.08]);
// Shade on the narrow road between the third teaching block and
// the white panels. Inside trunks are centred in the planting strip.
const laneTrees=[];
for(let i=0;i<20;i++){
 const v=-25.68-i*5.971+.77*Math.sin(i*12.931);
 laneTrees.push([...site(345.18,v),3.24+.41*Math.cos(i*4.69),12.12+1.68*Math.sin(i*5.28),'evergreen',2.89]);
 if(i%3!==0)laneTrees.push([...site(347.44,v-2.75),3.67,14.66+2.17*Math.sin(i*3.18),'plane',3.83]);
 if(i%2===0)laneTrees.push([...site(356.92,v+2.89),4.11,15.51+1.54*Math.sin(i),'evergreen',3.131])
}
for(const [u,v] of [[283.86,-227.01],[290.13,-227.77],[296.96,-226.55],[304.31,-227.39],
                    [277.47,-236.855],[277.421,-241.621],[280.46,-239.39],[283.79,-237.32],[289.07,-237.18],[280.54,-245.82]])
 laneTrees.push([...site(u,v),3.72,12.88+1.34*Math.sin(u),'evergreen',2.741]);
export const trees=previous.concat(northTrees,riverTrees,avenueTrees,backdropTrees,laneTrees);
const trunks=spatialIndex();
for(const tree of trees)trunks.disc(tree,trunkRadius(tree));
export const treeBlocked=trunks.blocked;
