import {printShop} from './east-plan.js';
import {hallDoors,washDoors,clubDoor,roomDoor} from './stand-layout.js';
import {third,software,gymPorch} from './academic-plan.js';
import {gymFace} from './west-layout.js';
import {gymRise,gymFlights,rearGym,smallDoor} from './gym-plan.js';
import {site as mapped,st,stand} from './north-grid.js';
import {turnStair,escalator,serviceSide} from './food-plan.js';
import {mainDoors,porchSides} from './south-layout.js';
import {south,basis,angle,main,data,places,d2,xin} from './places.js';
import {canWalk} from './routes.js';
import {windows} from './windows.js';
import {porticos} from './porticos.js';
import {sideDoor} from './library-layout.js';
import {sitePoint,site} from './worksite.js';
import {dining,stair,wanPoint,wanyou} from './activity.js';
import {washrooms,washWidth,stepDepth} from './hall.js';
import {shops} from './loop-layout.js';
import {xinDoors,endEntries,utilityDoor} from './xin-layout.js';

// Work in door coordinates. The normal points towards the approaching visitor.
export const closedDoors=[];
function entrance(id,pt,az,width,name=places[id]?.name,level=0,message){
 closedDoors.push({id,name,pt,az,width,level,c:Math.cos(az),s:Math.sin(az),message})
}
for(const {id,origin,az,w} of porticos){
 if(id==='A15'||id==='B09')continue;
 const at=basis(origin,az);
 if(id==='A58'){
   entrance(id,at(0,.44),az,15.8);
   continue
 }
 const panes=Math.max(4,Math.round(w/2.7)*2);
 entrance(id,at(0,.44),az,1.8*w/panes)
}
for(const f of hallDoors)entrance('A21',f.at(0,.08),f.az,f.width);
entrance('A44',third.at(0,.268),third.az,3.67);
entrance('A27',software.at(0,1.25),software.az,4.32,'科技实验大楼');
entrance('A38',gymPorch.at(0,1.27),gymPorch.az,5.78,'体育馆侧门',.306);
entrance('A38',gymFace.at(1,.74),gymFace.az,5.48);
entrance('A38',rearGym.at(smallDoor,1.3),rearGym.az,2.76,'体育馆后门',.56);
for(const {f,landing} of gymFlights)entrance('A38',f.at(landing,1),f.az,3.05,'体育馆二层',gymRise);
entrance('A54',south.first.at(0,-3.39),south.first.az,8.61);
entrance('A47',south.front.at(0,.21),south.front.az,6.12);
for(const f of south.arcades)entrance('A47',f.at(0,.27),f.az,f.width-.73,'二教 · '+f.side+'侧通道');
for(const x of mainDoors)entrance('A51',main(x,1.69),angle,x===0?5.55:2.38);
for(const f of porchSides)entrance('A51',f.at(0,.46),f.az,2.51,'主楼侧门');
entrance('A58',sitePoint(sideDoor.x+.448,sideDoor.z),site.az+Math.PI/2,4.1,'图书馆侧门');
entrance('L05',dining(stair.u,1.49),stair.az,2.45,places.L05.name,stair.rise);
entrance('A12',mapped(155,126.41),angle,5.87,'风华餐厅',.396);
entrance('A12',serviceSide.at(-16.16,1.26),serviceSide.az,2.81,'风华餐厅后勤通道');
entrance('L13',escalator.at(0,.28),escalator.az,2.72,'风华二楼',4.72);
entrance('A15',turnStair.at(1.33,.32),turnStair.az,2.32,'阳光餐厅二楼',4.72);
for(const [x,X,name] of washDoors)entrance('A23',st((x+X)/2,10.4),stand.az+Math.PI,X-x,'看台下 · '+name);
entrance('A23',roomDoor.at(0,.02),roomDoor.az,roomDoor.width,'看台下 · 小房间');
entrance('A23',clubDoor.at(0,.081),clubDoor.az,2.12,'健身俱乐部 · 力量训练区');
entrance('L13',wanPoint(0,.43),wanyou.az,2.97,places.L13.name,wanyou.rise);
for(const r of washrooms)entrance(r.name,basis(r.center,r.az)(0,stepDepth),r.az,washWidth,r.name);
const {serviceYard,facade}=xin.guiFront;
entrance('B09',facade.at(serviceYard.door,serviceYard.front),facade.az,4.55,'桂苑餐厅旁铁皮房');
entrance('L20',utilityDoor.at(0,.49),utilityDoor.az,1.79,'欣苑活动室旁侧门',.31);
for(const {id,name,face} of endEntries)entrance(id,face.at(0,.42),face.az,2.37,name,.149,
  id==='B08'?'侧门平时关闭，请从欣3正门进出':undefined);
for(const {id,face,width,base} of xinDoors)if(face!==xin.home)entrance(id,face.at(0,.42),face.az,width,places[id].name,base);
for(const {id,center,az,width,depth,door} of data.edits.shops){
 if(id==='L02')continue;
 const drinks=id==='L03'||id==='L07';
 const u=door??(drinks?-width/2+1.289:id==='L06'?-2.32:0);
 entrance(id,basis(center,az)(u,depth/2+(drinks?.89:.38)),az,drinks?1.87:id==='L06'?1.02:1.65)
}
for(const {id,center,az,depth} of data.edits.services){
 if(id==='L09')continue;
 if(id==='L10'){
   entrance(id,printShop.at(printShop.door,depth/2+.17),az,2.33,undefined,printShop.rise);
   continue
 }
 const v=id==='L12'?.42:.92;
 entrance(id,basis(center,az)(0,v),az,id==='L12'?2.32:2.72)
}
const kiosk=data.edits.station;
entrance('L01',basis(kiosk.center,kiosk.az)(0,kiosk.depth/2+.46),kiosk.az,2.25);
for(const {id,p,az,door} of shops){
 entrance(id,basis(p,az)(door,.895),az,{L15:3.18,L16:1.74,L17:1.88,L18:1.65,L19:1.98}[id])
}

// Named buildings without a surveyed portal get one illustrative entrance.
// Align it to a ground-floor bay reachable from the public path, never a passage.
export const estimatedDoors=[];
const candidates=new Map();
const dedicated=new Set(closedDoors.map(d=>d.id));
for(const b of data.buildings){
 if(!places[b.id]||dedicated.has(b.id)||['A15','B09','B06','B04','A08','A10'].includes(b.id))continue;
 if(b.kind==='roof'||b.kind==='grandstand')continue;
 candidates.set(b.id,[])
}
for(const bay of windows)if(bay.ground)candidates.get(bay.id)?.push(bay);
for(const [id,bays] of candidates){
 const target=places[id].entry;
 bays.sort((a,b)=>d2(a.center,target)-d2(b.center,target));
 for(const {center,az,w} of bays){
   const at=basis(center,az);
   if(canWalk(at(0,-.5))||![0,1,-1].every(x=>[.81,1.4,2.6,3.5].every(v=>canWalk(at(x,v)))))continue;
   if(closedDoors.some(d=>d2(center,d.pt)<3.2))continue;
   const width=Math.min(2.46,w-.24);
   entrance(id,at(0,.29),az,width);
   estimatedDoors.push({id,center,az,width,frame:w+.17});
   break
 }
}

// Test the requested direction before sliding changes it. A stopped walker still
// has intent, while a camera pan, a pass along the facade and a route replay do not.
export function approachingDoor([x,y],heading,level=0){
 if(!Number.isFinite(heading))return;
 const dx=Math.sin(heading),dy=Math.cos(heading);
 let nearest,dist=Infinity;
 for(const door of closedDoors){
   const {pt,width,c,s}=door,rx=x-pt[0],ry=y-pt[1];
   if(Math.abs(rx)>width/2+2||Math.abs(ry)>width/2+2||Math.abs(door.level-level)>1.3)continue;
   const v=rx*s-ry*c,approach=dy*c-dx*s;
   if(v<-.08||v>1.94||approach<.51)continue;
   const u=rx*c+ry*s;
   if(Math.abs(u)>width/2+.51)continue;
   const aimed=u+Math.max(0,v-.41)*(dx*c+dy*s)/approach;
   if(Math.abs(aimed)>width/2+.16)continue;
   const range=v*v+u*u;
   if(range<dist){nearest=door;dist=range}
 }
 return nearest
}
