import {west,sideGate} from './west-layout.js';
import {basis,data,xin} from './places.js';
import {canWalk} from './routes.js';
import {estimatedDoors} from './closed-doors.js';
import {fronts} from './porticos.js';
import {along,hall} from './hall.js';
import {gui,alongGui} from './gui.js';
import {deck} from './crossings.js';
import {site,bypass} from './worksite.js';
import {lookout} from './xin-layout.js';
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
for(const {id,center,az} of estimatedDoors){
 const at=basis(center,az);
 for(const v of [8.5,6.4,4.8,3.5]){
   if(Array.from({length:24},(_,i)=>at(0,.82+(v-.82)*i/23)).every(p=>canWalk(p))){
     standing[id]={pos:at(0,v),target:center,pitch:.035};break
   }
 }
}
standing.A47.pitch=.205;
standing.A54.pitch=.165;
standing.T02={pos:deck.at(deck.len-1.25,0),target:deck.from,pitch:-.089};
standing.G03={pos:west.at(-.31,7.96),target:west.at(0,-2),pitch:.1};
standing.G05={pos:sideGate.at(.14,5.04),target:sideGate.at(0,-6),pitch:.073};
for(const id of ['G02','G04'])standing[id].pitch=.048;
standing.L10.pitch=.063;
standing.L09.pitch=.089;
standing.L12={pos:basis(...fronts.L12.slice(0,2))(0,14.85),target:fronts.L12[0],pitch:.038};
standing.A14={pos:basis(...fronts.A14.slice(0,2))(7.2,4.21),target:fronts.A14[0],pitch:.04};
standing.L11={pos:alongGui(gui.length+6.29),target:gui.street.center,pitch:.032};
standing.L21={pos:xin.guiFront.side.at(-.26,2.83),target:gui.side.center,pitch:.026};
standing.B09={pos:alongGui(-10.5),target:gui.court.center,pitch:.052};
standing.B04={pos:lookout.at(.25,-13.14),target:lookout.at(.25,-44),pitch:-.136};
standing.L05.pitch=.26;
standing.L08={pos:along(-10.45),target:along(0),pitch:.052};
standing.A15={pos:along(hall.exit+21),target:along(hall.exit),pitch:.063};
standing.L07.pitch=.064;
for(const {id,door} of [...data.edits.sunshineShops,...data.edits.shops]){
 if(door===undefined)continue;
 const [center,az]=fronts[id],at=basis(center,az);
 const pos=at(door,id==='L04'?10.7:id==='L07'?9.35:8.27);
 if(canWalk(pos))standing[id]={pos,target:at(door,0),pitch:.064}
}
for(const id of ['L02','B05','B06','B12','B13','B18'])standing[id].pitch=id==='B05'?.21:.11;
standing.L06={pos:xin.parcel.at(-2.41,5.38),target:xin.parcel.at(-.52,.62),pitch:.15};
standing.T00={pos:bypass[0],target:bypass[1],pitch:.022};
standing.C01={pos:bypass[3],target:site.center,pitch:.18};
export {scenicTree} from './trees.js';
