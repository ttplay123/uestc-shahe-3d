import {pf,shopFronts} from './video-rooms.js';
import {P} from './swim-lane.js';
import {east,printShop} from './east-plan.js';
import {third,software} from './academic-plan.js';
import {site as mapped,st} from './north-grid.js';
import {west,sideGate} from './west-layout.js';
import {basis,data,xin,south,main} from './places.js';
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
standing.A44={pos:third.at(0,9.67),target:third.center,pitch:.149};
standing.A27={pos:software.at(0,9.96),target:software.center,pitch:.215};
standing.A51={pos:main(2.125,13.91),target:main(2.125,-9),pitch:.062};
standing.A47={pos:south.front.at(0,10.87),target:south.front.center,pitch:.058};
standing.A54={pos:south.first.at(0,11.07),target:south.first.center,pitch:.071};
standing.T02={pos:deck.at(deck.len-1.25,0),target:deck.from,pitch:-.089};
standing.G03={pos:west.at(-.31,7.96),target:west.at(0,-2),pitch:.1};
standing.G05={pos:sideGate.at(.14,5.04),target:sideGate.at(0,-6),pitch:.073};
standing.G04.pitch=.048;
standing.G02={pos:east.at(east.walk,13.2),target:east.at(east.walk,0),pitch:.048};
standing.L10={pos:printShop.at(printShop.door,11.4),target:printShop.at(printShop.door,5.05),pitch:.083};
standing.L09.pitch=.089;
standing.L01={pos:pf(shopFronts[1],-4.63),target:pf(shopFronts[1],0),pitch:.04};
standing.A23={pos:st(46,-11),target:st(35,-1),pitch:.184};
standing.A21={pos:st(80.7,46.81),target:st(84.5,41.35),pitch:.113};
standing.A05={pos:mapped(-114.915,354.959),target:mapped(-117.523,359.53),pitch:.145};
standing.S03={pos:P(-.82,-25.16),target:P(-20.22,-29.45),pitch:.074};
standing.S04={pos:P(34.612,1.066),target:P(41.583,-14.55),pitch:.041};
standing.S05={pos:mapped(-168.4,39.9),target:mapped(-160.14,35.49),pitch:.015};
standing.S01={pos:mapped(-60.6,152.9),target:st(53,3),pitch:.02};
standing.S02={pos:mapped(-35.1,174.58),target:mapped(-25,134),pitch:.013};
standing.L12={pos:basis(...fronts.L12.slice(0,2))(0,14.85),target:fronts.L12[0],pitch:.038};
standing.A14={pos:basis(...fronts.A14.slice(0,2))(1.39,7.65),target:fronts.A14[0],pitch:.04};
standing.L11={pos:alongGui(gui.length+6.29),target:gui.street.center,pitch:.032};
standing.L21={pos:xin.guiFront.side.at(-.26,2.83),target:gui.side.center,pitch:.026};
standing.B09={pos:alongGui(-10.5),target:gui.court.center,pitch:.052};
for(const [id,f] of [['B03',xin.north.international],['B02',xin.north.four]])
 standing[id]={pos:f.at(-.54,6.65),target:f.center,pitch:.107};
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
