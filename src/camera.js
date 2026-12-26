import {at as libraryAt,local as libraryLocal,library as libraryFrame,libLayer} from './library-furniture.js';
import {insideLibrary,libraryLocation,libraryNotice,libraryAction,useLibraryAction,animateLibrary,resetLibrary} from './library-plan.js';
import {teachingLocation,teachingNotice,secondLayer} from './teaching-plan.js';
import {miniTeaching} from './teaching-map.js';
import {miniLibrary} from './library-map.js';
import {surveyLocation} from './survey-location.js';
import {videoRoom,parcel,pf} from './video-rooms.js';
import * as T from 'three';
import {frameOverview} from './overview.js';
import {OrbitControls} from 'three/examples/jsm/controls/OrbitControls.js';
import {south,data,places,topOf,center,main,basis,angle,d2,lerpXY,xin} from './places.js';
import {miniMarket,shelfColour} from './market-view.js';
import {miniNorth} from './north-locator.js';
import {miniDorm} from './xin3-map.js';
import {standLayer,standInfo} from './stand-plan.js';
import {mapGround,mapFeatures,replacedFootprints} from './north-map.js';
import {gymHeight,gymRise,gymApproach} from './gym-plan.js';
import {fieldHeight,onPitch,sportAt,ramps as fieldRamps} from './field-plan.js';
import {uv,st,branch,fork,gates as sportsGates,site as mapped} from './north-grid.js';
import {food,inFood,foodStairLevel,escalator,atFengDoor} from './food-plan.js';
import {dormAt,dormLayer,dormNotice,dormLocation,insideDorm,dormAction,useDormAction,animateDorm,resetDorm} from './xin3-plan.js';
import {xinSurfaces} from './xin-surface-plan.js';
import {southSurfaces} from './south-surface-plan.js';
import {westSurfaces} from './west-surface-plan.js';
import {parkingBays} from './xin-verges.js';
import {campusNotice,campusRails,southernLines} from './campus-boundary.js';
import {southNotice} from './south-layout.js';
import {boundaryNotice,boundarySpans} from './xin-boundary.js';
import {marketRing,marketFixtures,marketPart,marketNotice} from './market-plan.js';
import {courtLocation} from './xin-north-plan.js';
import {xinDoors,lookout,onLookout,terrace,planting,lockers,stoops,lawn,awningBeds,marketBeds,bikeScreen} from './xin-layout.js';
import {apron as guiApron,outdoorSeats,outline,gallery,shopfronts} from './gui-terrace.js';
import {canWalk,contains,sampleRoute} from './routes.js';
import {v3} from './architecture.js';
import {world,terrain} from './environment.js';
import {walkHeight,stairRim,frontPoint,dining,stair,wanPoint,wanHeight,wanSpace,wanyou} from './activity.js';
import {standing,fronts} from './entrances.js';
import {shops} from './loop-layout.js';
import {details} from './bundles.js';
import {grassContact} from './turf-trail.js';
import {student,readStudent} from './student.js';
import {panelLabel,inMotion} from './xin3-panels.js';
import {posture,outerSprint,actionKey,moveKeys} from './posture.js';
import {bicycleScene} from './bicycle-view.js';
import {hospitalNotice} from './east-campus-plan.js';
import {pu,setLaneLight,settleGate,gateNotice} from './swim-lane.js';
import {mountBike,cycleAt,pedalStep,dismountBike,brakeToRest,canRide} from './cycling.js';
import {parking,fleetColors} from './bike-parking.js';
import {walkKeys} from './walk-keys.js';
import {rotated,screenAxes} from './walk-display.js';
import {walkLens} from './walk-lens.js';
import {seatAt} from './campus-seats.js';
import {sitDown,updateSeat,lookAround,seatLens} from './seat-view.js';
import {seatMarker} from './seat-marker.js';
import {moveChair} from './chair-rig.js';
import {steering,stickAxes,footLevel,groundLevel,structuralLevel,touchesTerrain,cameraCeiling} from './walking.js';
import {approachingDoor} from './closed-doors.js';
import {hallZone,indoorPortals} from './hall.js';
import {gui,guiZone,guiNotice,guiSeats,guiPillars,fixtures,alongGui} from './gui.js';
import {tunnelLocal,tunnel} from './passage.js';
import {site,sitePoint,siteLocation,siteRect,bypass,corners,osmanthus} from './worksite.js';
import {entryAt} from './porticos.js';
import {west,sideGate,nameWall,gatePlan,footpath,works,westSites,westNotice,pavementRails,forecourtGarden,glassLine,monument} from './west-layout.js';
import {surface,bridgeAt,onBridge,nearGate,leaving,ramps,deck,flights,gates,nearExit,xinApron,apronStrips,pavementLayer} from './crossings.js';
export const narrow=()=>!rotated()&&matchMedia('(max-width:720px) and (orientation:portrait)').matches;
const rad=(a)=>a*Math.PI/180;
const clamp=T.MathUtils.clamp;
const cx=(a,b,t)=>a+(b-a)*t;
const wrap=v=>Math.atan2(Math.sin(v),Math.cos(v));
const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
const fencedApproach=footpath(works);
const westPath=data.network.edges.filter(edge=>edge[2]==='westWalk')
 .map(([a,b])=>[data.network.nodes[a],data.network.nodes[b]]);
const newSites=[...data.edits.services,...gates.filter(g=>g.id!=='G03'),...westSites,gui.street,gui.side,...shops];
const serviceViews=new Set([...newSites.map(s=>s.id),'T02','A15','S02','L05','L01','L08','L14',...data.edits.shops.map(s=>s.id)]);
const servicePoints=[...data.edits.services,...data.edits.shops,...shops,{...data.edits.station,id:'L01'}];
const maps=terrain.map(({url})=>{const image=new Image();image.src=url;return image});
const spots={
 libraryWindow:[[...sitePoint(51.52,42.41),15.25],[...sitePoint(46.5,-19),4.85]],
 libraryLane:[[...sitePoint(11.76,38.38),12.66],[...sitePoint(11.64,11.13),.97]],
 C01:[[...sitePoint(50,87),58],[...sitePoint(42,-24),5]],
 T02:[[...deck.at(53,-28),24],[...deck.at(16,0),4.2]],
 G03:[[...west.at(7.7,17.92),3.19],[...west.at(6.17,-.08),2.87]],
 G05:[[...sideGate.at(12.43,12.65),2.16],[...sideGate.at(8.37,.14),3.867]],
 B04:[[...lookout.at(-2.5,2.72),9.8],[...lookout.at(1.47,-21),3.56]],
 S05:[[...mapped(-119.5,-14),61],[...mapped(-119.5,13),1]],
 S06:[[-67,147,44],[-119.79,194.04,1.4]],

 A54:[[...south.first.at(-.5,17.95),3.55],[...south.first.at(-.8,0),5.25]],
 main:[[192,-341,92],[77,-104,8]],wide:[[269,-505,243],[10,5,2]],
 G01:[[...main(131.36,59.62),3.04],[...main(131.36,77.24),1.61]],
 G00:[[...main(12.3,114.56),2.21],[...main(5.33,71),4.67]],Y00:[[...main(1.4,55.28),2.07],[...main(.12,0),8.95]],
 A51:[[...main(13.28,48.5),3.01],[...main(0,0),9.73]],Y01:[[68.5,-56.2,21.2],[106,-139,4.8]],
 A58:[[-13.6,-184.5,11.2],[-62,-203,7]],A24:[[120,-12,46],[95,58,17]],A38:[[-141,-122,33],[-213,-45,6]],
 A12:[[113,132,14],[101,183,5]],A15:[[51,77,15],[17,157,4.3]],B00:[[-207,-304,122],[-335,-116,7]],
 S01:[[-56,-22,107],[-150,89,1]],S02:[[-94,79,123],[-51,97,1]],A41:[[225,-89,27],[305,-52,8]],
 A22:[[261,27,31],[222,86,9]],B09:[[-325,-206,24],[-272,-152,4]],
 B05:[[-265,-162,65],[-318,-100,9]],T00:[[-107,-139,10],[-139,-150,2]],T01:[[-282,-202,11],[-254,-189,2]]
};
for(const {id,center:point,az} of data.edits.pitches){
  spots[id]=[[...basis(point,az)(-33,3),35],[...point,1]]
}
for(const {id,p,az,side} of shops){
 const at=basis(p,az);
 spots[id]=[[...at(id==='L16'?-3.2:side?-2.65:1.3,side?8.2:9.6),2.73],[...at(0,.84),2.08]]
}
for(const id of ['A06','A11']){
 const [p,a]=fronts[id];
 spots[id]=[[...basis(p,a)(0,14.5),3.27],[...p,2.6]]
}
for(const [id,d,h,u,z] of [['L14',14,3.15,-1.1,1.95],['L01',17.5,6.35,5.05,1.82],['L07',16.8,4.9,-3.4,2.08],['L08',16.6,4.5,3.82,2.03],['L02',13,5.87,-6.08,2.12],['L03',15.9,4.5,-.4,2.43],['L04',11.3,2.92,-4.1,2.27],['L05',23.3,6.89,1.64,3.18],['L06',10.5,4.23,2.8,1.76]]){
  const [pt,a]=fronts[id];
  spots[id]=[[...basis(pt,a)(u,d),h],[...basis(pt,a)(0,id==='L05'?4.4:0),z]]
}
for(const [id,d,h,u,targetH] of [
 ['A14',4.25,2.71,8.73,1.95],['L11',8.95,2.76,1.86,1.89],
 ['L12',11.8,2.66,1.93,2.03],
 ['G02',16.85,3.28,-2.4,1.78],['G04',16,3.22,1.1,1.86],
 ['B09',24,7,0,4.8],
 ['A41',33,12,1,6.4],['A47',35.45,4.55,3.6,12.87],['A22',32,11,0,6.4],
 ['A38',47,11,1,6.2],['A58',43.5,8,0,7.8],['T00',17,5.4,0,2],['T01',15,4.8,0,2]
]){
 const [pt,az]=fronts[id];spots[id]=[[...basis(pt,az)(u,d),h],[...pt,targetH]]
}
spots.T00=[[...sitePoint(11.3,.02),2.96],[...site.origin,1.79]];
for(const [id,u,d,h,z] of [
 ['B05',.83,22.19,4.63,2.66],['B06',-1.05,13.09,3.04,2.72],
 ['B10',.53,10.63,2.27,2.7],['B07',-.41,10.19,2.27,2.7],
 ['L20',-4.88,8.06,2.41,1.9],['L21',-.39,2.916,2.21,2.08],
 ['B12',1.1,9.15,3.01,2.43],['B13',3.43,11.75,2.91,2.68],
 ['B18',-2.25,9.73,3.23,2.62],['L02',1.15,12.42,2.39,2.29],
 ['L06',-2.03,8.43,2.78,1.65],['B09',1.38,16.69,2.55,4.41],
 ['G04',.92,14.27,2.54,1.79],['T01',.68,9.54,2.76,1.78]
]){
 const [pt,az]=fronts[id];spots[id]=[[...basis(pt,az)(u,d),h],[...pt,z]]
}
// Stand in the gap between the palm row and the apartment gallery.
spots.B16=[[...xin.club.at(-3.94,-10.21),2.15],[...xin.club.at(.97,-18.97),2.87]];
// Keep the eye within the lane. Moving backwards to fit a footprint
// would put it in a canopy, behind the shop, or inside the opposite building.
const streetViews={
 A01:[[-29.42,353.52,2.7],[-29.52,364.43,3.241],14.4,7.43],
 A02:[[-67.99,354.73,2.7],[-68.12,365.64,3.241],14.4,7.43],
 A03:[[-3.59,325.21,2.7],[-3.77,336.12,3.241],14.4,7.43],
 A04:[[-96.87,343.52,2.7],[-85.96,343.624,2.123],14.77,7.69],
 A05:[[-110.62,355.73,1.934],[-117.52,359.53,2.637],10.22,6.61],
 S03:[[...pu(-10,-33),8],[...pu(-35,-26),1.1],34.32,17.5],
 S04:[[...pu(62,-9.9),10.74],[...pu(41,-25),1.23],32.78,18.62],
 A35:[[82.04,-96.53,2.74],[78.72,-84.62,3.664],18.39,9.83],
 A41:[[250.96,-144.37,3.39],[268.73,-141.39,4.76],28.6,13.8],
 A22:[[223.64,-15.58,3.25],[224.59,2.41,5.28],21.56,11.94],
 A26:[[292.89,-96.2,2.93],[300,-82.96,4.09],22.41,10.2],
 A28:[[185.31,-97.91,2.46],[201.15,-80.53,3.22],28.41,10.11],
 A19:[[296.7,-8.38,3.17],[294.46,6.26,4.18],21.7,11.3],
 L09:[[122.38,167,1.91],[115.8,167,2.67],11.8,6.03],
 L10:[[133.74,195.21,2.23],[140.45,195.51,2.327],7.82,5.61],
 L01:[[...uv(pf(14.95,-6.63)),2.738],[...uv(pf(11,0)),1.741],12,5.27],
 A14:[[184.41,118.08,2.235],[194,117.16,1.966],11.9,4.42],
 L12:[[190.8,85.53,2.416],[198.5,84.35,2.13],8.29,4.7],
 A17:[[188.1,92.58,2.057],[198.5,95.56,2.856],16.89,6.27],
 L13:[[154.1,104.55,3.16],[155.35,119.4,3.54],24.55,11.88],
 A12:[[164.14,105.16,3.117],[161.97,127,4.2],40.44,13.5],
 A27:[[-7.92,60.668,2.931],[-9.132,45.308,4.871],22.96,12.718],
 A44:[[16.62,-98.67,4.08],[23.09,-81.3,5.25],24.86,15.66],
 A33:[[-60.5,-27.87,2.51],[-53.36,-14.36,4.262],23.62,11.36],
 A21:[[...uv(st(23.7,34.7)),3.36],[...uv(st(47,33.6)),3.75],39,20],
 A23:[[...uv(st(41,-50)),9.81],[...uv(st(50,7.7)),6.86],91,34]
};
for(const [key,[eye,target]] of Object.entries(streetViews))
 spots[key]=[eye,target].map(([u,v,h])=>[...mapped(u,v),h]);
spots.A15=[[...frontPoint(-6.7,21.4),3.36],[...frontPoint(-6.7,2.8),4.68]];
spots.L05=[[...frontPoint(stair.u-1.25,14.85),2.65],[...frontPoint(stair.u,.55),4.56]];
export const shots=['main','G00','Y00','Y01','A58','libraryWindow','libraryLane','C01','A54','A47','A44','A33','A27','A41','A12','L13','A15','L03','L05','L04','L01','A14','L09','L10','G02','S02','S01','A23','A21','S03','S04','S06','S05','A38','G03','G05','T02','G04','L11','B00','B09','L02','L06','wide'];
export const libraryView=key=>key==='libraryWindow'||key==='libraryLane';
export function titleFor(key){
 if(key==='libraryWindow')return '图书馆四楼窗边';
 if(key==='libraryLane')return '停车场与便道';
 return key==='main'?'主楼广场':key==='wide'?'校园全貌':places[key]?.name||'沙河校区'
}
const point3=a=>v3(a,a[2]);
function paintWorksite(ctx,polygon,s,small,active,trip){
 polygon([siteRect([11.1,1.5,14.25,29.4])],'#bb8470');
 polygon([siteRect([11.1,29.4,99,36.58])],'#c9c6bd');
 polygon([siteRect([68.24,34,72.12,56.52])],'#d6d5ca');
 for(const bed of site.osmanthus.beds)polygon([siteRect(bed)],'#899c6d');
 for(const {p:[x,y],r} of osmanthus){
   ctx.beginPath();ctx.arc(x,-y,r,0,Math.PI*2);ctx.fillStyle='#447355';ctx.fill();
   if(!small&&s>1.5){
     ctx.beginPath();ctx.arc(x-.38,-y-.52,r*.73,0,Math.PI*2);ctx.fillStyle='#659667';ctx.fill()
   }
 }
 const color=active?'#a54a1c':'#a46731';
 polygon([site.ring],small?'#df9949':'#f7dfba',color,(active?2:1)/s);
 if(small||s<.75)return;
 ctx.save();ctx.clip();
 const [cx,cy]=site.center;
 ctx.beginPath();
 for(let d=-220;d<175;d+=Math.max(3,9/s)){
   ctx.moveTo(cx+d,-cy+95);ctx.lineTo(cx+d+120,-cy-95)
 }
 ctx.lineWidth=1.1/s;ctx.strokeStyle='#cd833955';ctx.stroke();ctx.restore();
 polygon([siteRect(site.pit)],'#cc8a514d',color,1/s);
 for(const [x,y,,az,len] of site.cranes){
    const at=basis(sitePoint(x,y),site.az-az);
    polygon([[at(-9,0),at(len,0)]],null,'#bf7828',1.8/s);
    polygon([[at(-1.5,-1.5),at(1.5,-1.5),at(1.5,1.5),at(-1.5,1.5)]],'#efae44','#9d5818',1/s);
 }
 polygon([siteRect(site.parking)],'#adb7b9','#798889',.75/s);
 polygon([siteRect(site.annex)],'#dfdad0','#938f84',.8/s);
 for(const [x,y] of site.cars)polygon([siteRect([x-2.3,y-1,x+2.3,y+1])],'#f4f7ee','#6a7779',.58/s);
 const [p,q,r]=site.parkingFence;
 for(const line of [[p,q],[q,r]])polygon([line],null,'#205c45',1/s);
 if(!trip&&s>1.15){
   for(const [i,p] of bypass.entries())if(i)polygon([[bypass[i-1],p]],null,'#fffdf6',2.4);
 }
}
// Stand between the tree rows. In portrait, fit the entrance in the
// area above the place sheet without moving back behind the trees.
// Each shot includes the width and height to keep in view, in metres.
const southPortrait={
 A54:[south.first.at(0,20.3),3.67,south.first.at(-.8,0),6,24,15],
 A47:[south.front.at(3.6,35.45),4.55,south.front.at(0,0),11.83,29.5,32],
 A51:[main(3,62),4.1,main(0,0),10.5,45,25]
};
function bird(key){
 let vals=spots[key];
 const portrait=narrow();
 if(portrait){
   if(southPortrait[key]){
     const [eye,h,aim,y]=southPortrait[key];
     return {pos:v3(eye,h),target:v3(aim,y)}
   }
   const close={B12:[.1,9.03,2.06,2.413],B10:[0,10.87,2.27,2.68],B07:[0,10.49,2.27,2.68],L21:[-.06,2.914,2.12,2.047],L20:[-1.63,8.38,1.86,1.92],
     B05:[0,12.6,2.72,2.84],B13:[1.75,11.75,2.42,2.87],B06:[0,13.41,2.12,2.65],B09:[-.78,15.48,2.09,3.97],L06:[.68,8.14,2.1,1.71]};
   if(close[key]){
     const [u,v,y,z]=close[key],[center,az]=fronts[key];
     const at=basis(center,az);
     return {pos:v3(at(u,v),y),target:v3(at(0,0),z)}
   }
 }
 if(portrait&&key==='libraryWindow')vals=[vals[0],[...sitePoint(50.94,-25),7.7]];
 if(key==='main'&&portrait)vals=[[198,-387,115],[100,-134,8]];
 if(key==='wide')vals=portrait?[[275,-1010,1050],[-5,12,0]]:[[245,-614,554],[-20,21,0]];
 if(key==='G00'&&portrait)vals=[[...main(5.5,110.32),2.35],[...main(1.38,70),5.4]];
 if(!vals){
   const pp=places[key],p=pp.label,k=pp.b?topOf(pp.b):5;
   const r=Math.min(165,Math.max(57,pp.b?Math.sqrt(pp.b.area)*2.45:74)),az=pp.zone==='欣苑片区'?.55:.76;
   const point=basis(p,az)(0,r);
   vals=[[point[0],point[1],r*.55+k*.71],[p[0],p[1],k*.28]]
 }
 if(portrait&&key==='G03')vals=[[...west.at(1.48,14.42),2.85],[...west.at(.64,.13),2.96]];
 if(portrait&&key==='G05')vals=[[...sideGate.at(13.12,13.21),2.63],[...sideGate.at(8.28,.04),3.32]];
 const target=point3(vals[1]),pos=point3(vals[0]);
 if(portrait&&!libraryView(key)&&!streetViews[key]&&!['G00','main','wide','Y00','A15','B16','G03','G05'].includes(key)){
   const delta=pos.clone().sub(target);delta.multiplyScalar(key==='S05'?1.42:fronts[key]?1.06:1.31);
   if(['L03','L04'].includes(key))delta.multiplyScalar(1.33);
   if(!newSites.some(s=>s.id===key)&&!['L01','L02','L03','L04','L05','L06','L07','L08','L14','A15'].includes(key))delta.y+=Math.min(35,delta.length()*.2);
   pos.copy(target).add(delta)
 }
 return {pos,target}
}
const constrain=(n,lo,hi)=>clamp(n,lo,hi);
export async function makeCamera(ui){
 const {canvas,flat,mini}=ui;
 let W=0,H=0,ratio=1,ticket=0,last=performance.now(),transition=null,engine=null,plan=false,interrupted=false;
 const camera=new T.PerspectiveCamera(51,1,.19,3600);
 const controls=new OrbitControls(camera,canvas);
 controls.minDistance=6.5;controls.maxDistance=2550;controls.minPolarAngle=.002;controls.maxPolarAngle=Math.PI*.558;
 controls.enableDamping=false;controls.screenSpacePanning=false;controls.panSpeed=1;controls.rotateSpeed=.62;
 controls.zoomSpeed=.97;controls.zoomToCursor=true;
 let mapCenter=[0,0],scale=1,base=1,poseName='main',active='',selection=null,trip=null,showPins=true,autowalk=null,run=0;
 let theta=0,pitch=.01,position=[130,-207],clockMode=0;
 const keys=walkKeys();
 const flatctx=flat.getContext('2d'),tiny=mini.getContext('2d');
 const dirty=()=>{if(!ticket)ticket=requestAnimationFrame(tick)};
 const wake=()=>{if(!ticket&&performance.now()-last>55)last=performance.now()-8;dirty()};
 const inspect=()=>{const o=new T.Spherical().setFromVector3(camera.position.clone().sub(controls.target));return{x:controls.target.x,y:-controls.target.z,h:controls.target.y,r:o.radius,a:o.theta,p:o.phi}};
 const isLow=matchMedia('(pointer:coarse)').matches||navigator.hardwareConcurrency<=4;
 // Decode in parallel with construction. Avoid an unhandled rejection if
 // this browser falls back to the plan while the file is in flight.
 const actor=readStudent().catch(error=>{console.warn('人物载入失败',error);return null});
 try{engine=await world(canvas,isLow,maps,camera,ui.loading,dirty)}
 catch(e){console.warn('二维渲染回退',e);plan=true;ui.noGL()}
 if(!engine)await Promise.allSettled(maps.map(image=>image.decode()));
 else await ui.loading?.('正在准备漫游角色');
 const enhance=details(maps,engine?.textures,dirty,()=>!!transition);
 let shiftX=0,shiftY=0,transTime=680;
 const cssShift=()=>{
   const side=ui.overlay();
   shiftX=side.x;shiftY=side.y;
   camera.zoom=!plan&&!active&&!trip&&libraryView(poseName)&&narrow()?clamp(1.64*W/H,.56,1):
     !plan&&!active&&shiftX&&serviceViews.has(selection?.id)?clamp((W-2*Math.abs(shiftX))/H,.36,1):1;
   if(!plan&&!active&&!trip&&narrow()&&southPortrait[selection?.id]){
     const [eye,h,aim,y,width,height]=southPortrait[selection.id];
     const distance=Math.hypot(d2(eye,aim),h-y);
     const fit=Math.min((W-16)/width,Math.max(104,(side.free||H-138)-26)/height);
     camera.zoom=clamp(fit*distance*2*Math.tan(rad(camera.fov/2))/H,.32,1)
   }
   if(!plan&&!active&&!trip&&!narrow()&&selection?.id==='A47'){
     // On short landscape screens, the bottom modes cover the threshold.
     camera.zoom=clamp((H-131)/H*1.12,.63,1)
   }
   // Frame the front from the plaza side of the tree line on both aspect ratios.
   if(!plan&&!active&&!trip&&selection?.id==='L05'){
     const area=side.free||H-138;
     camera.zoom=clamp(Math.min(1.95*(W-2*Math.abs(shiftX)-53),2.08*(area-34))/H*Math.tan(rad(camera.fov/2)),.21,1)
   }
   if(!plan&&!active&&!trip&&selection?.id==='A15'){
     const span=W-2*Math.abs(shiftX)-(narrow()?43:173);
     camera.zoom=clamp(span/H*Math.tan(rad(camera.fov/2))*.86,.21,1)
   }
   if(!plan&&!active&&!trip&&narrow()&&['B13','B16'].includes(selection?.id)){
     // A wider field keeps the viewpoint in front of the light pole and palms.
     camera.zoom=clamp(W/H*(selection.id==='B13'?1.44:1.52),.42,.9)
   }
   // The side door faces a wall only four metres away. Widen the lens
   // inside the alley instead of moving the camera through the brickwork.
   if(!plan&&!active&&!trip&&selection?.id==='L21'){
     const free=Math.min(side.free||H-121,H-112);
     camera.zoom=clamp(Math.min((W-2*Math.abs(shiftX)-26)/4.35,(free-53)/3.77)*5.68/H*Math.tan(rad(camera.fov/2)),.33,.93)
   }
   if(!plan&&!active&&!trip&&['G03','G05'].includes(selection?.id)){
     // Keep the eye on the campus side of the planted median. Frame
     // the masonry and the opening by varying field of view instead.
     const gate=selection.id==='G03';
     const width=(W-2*Math.abs(shiftX)-(narrow()?29:91))/H;
     const coverage=narrow()?(gate?.864:.615):(gate?.638:.571);
     camera.zoom=clamp(width*coverage*2*Math.tan(rad(camera.fov/2)),.33,.96)
   }
   const street=streetViews[selection?.id??poseName];
   if(!plan&&!active&&!trip&&street){
     const [a,b,width,height]=street;
     const distance=Math.hypot(d2(a,b),a[2]-b[2]);
     const fit=Math.min(Math.max(115,W-2*Math.abs(shiftX)-(narrow()?31:104))/width,
       Math.max(101,(side.free||H-127)-25)/height);
     camera.zoom=clamp(fit*distance*2*Math.tan(rad(camera.fov/2))/H,.27,1)
   }
   if(shiftX||shiftY)camera.setViewOffset(W,H,-shiftX,-shiftY,W,H);
   else camera.clearViewOffset();
   camera.updateProjectionMatrix();dirty()
 };
 function setOrbit(pos,target){
   controls.target.copy(target);camera.position.copy(pos);camera.lookAt(target);camera.updateMatrixWorld();
   controls.update();dirty()
 }
 function resize(){
   const w=canvas.parentElement.clientWidth,h=canvas.parentElement.clientHeight;
   if(w<=0||h<=0)return;
   if(active==='walk'&&(W>H)!==(w>h))releaseInputs();
   else if(padPointer!=null)measurePad();
   const dpr=Math.min(devicePixelRatio||1,isLow?1.45:1.7,Math.sqrt((isLow?1650000:4200000)/(w*h)));
   // Three's setPixelRatio also calls setSize. Allocate the multisampled
   // buffers once, and only if the viewport or its pixel density changed.
   if(engine&&!interrupted&&(W!==w||H!==h||ratio!==dpr))engine.renderer.setDrawingBufferSize(w,h,dpr);
   const reframing=W>0&&(camera.fov===63)!==narrow();
   W=w;H=h;ratio=dpr;
   camera.aspect=W/H;camera.fov=narrow()?63:51;
   if(!active&&!plan)frameOverview(camera,controls.target);
   base=Math.min((W-55)/870,(H-132)/732);
   if(plan&&scale<base*.7)scale=base;
   cssShift();
   if(reframing&&!active&&!trip&&southPortrait[selection?.id]&&poseName===selection.id&&!plan)shot(selection.id,true);
   else if(!active&&(selection?.id===site.id||selection?.id.startsWith('S05')||serviceViews.has(selection?.id)))shot(selection.id,true);
   dirty()
 }
 function prepareMap(){
   // Most visits only use WebGL and the small locator. Leave the full-size
   // map unallocated until it is visible, including during context recovery.
   const w=Math.round(W*ratio),h=Math.round(H*ratio);
   if(flat.width!==w)flat.width=w;
   if(flat.height!==h)flat.height=h;
   flatctx.setTransform(w/W,0,0,h/H,0,0)
 }
 function fly(config,instant=false,time=transTime){
   if(!engine)return;
   const {pos,target}=config;
   if(instant||reduced()){transition=null;setOrbit(pos,target);return}
   const start=inspect(),o=new T.Spherical().setFromVector3(pos.clone().sub(target));
   transition={from:controls.target.clone(),to:target,r0:start.r,r1:o.radius,a0:start.a,a1:start.a+wrap(o.theta-start.a),p0:start.p,p1:o.phi,t:performance.now(),time};
   dirty()
 }
 // Keep the side door and the opposite end of the dining room visible
 // when the place card occupies the lower half of a portrait display.
 function planFocus(p){
   return p.id==='L21'||p.id==='B09'?alongGui(10,-3):[...p.label]
 }
 function planScale(key,factor){
   if(key===site.id){
     const side=ui.overlay();
     return Math.min((W-2*Math.abs(side.x)-38)/208,(side.free||H-130)/137,base*14)
   }
   if(key?.startsWith('S05')){
     const available=ui.overlay();
     return Math.max(.6,Math.min((W-2*Math.abs(available.x)-(narrow()?38:114))/(key==='S05'?100:77),(available.free||H-110)/79,14*base));
   }
   if(['L20','L21','L11','B09','B10','B07','B06','B16'].includes(key)){
     const side=ui.overlay();
     return Math.min((W-2*Math.abs(side.x)-30)/76,(side.free||H-120)/67,base*14)
   }
   if(serviceViews.has(key)){
     const side=ui.overlay(),area=Math.max(135,W-2*Math.abs(side.x)-(narrow()?24:115));
     const h=Math.max(116,(side.free||H-140)-30),d=key==='T02'?107:key==='S02'?166:key==='A15'?110:key==='L02'?61:53;
     return Math.min(area/d,h/d,14*base)
   }
   return base*factor
 }
 function fitSelection(key,view){
   if(streetViews[key]||['L21','G03','G05'].includes(key))return;
   const {pos,target}=view,side=ui.overlay();
   const width=Math.max(120,W-2*Math.abs(side.x)-(narrow()?43:173));
   const height=Math.max(112,(side.free||H-138)-34);
   const focal=camera.zoom*H/(2*Math.tan(rad(camera.fov/2)));
   const back=pos.clone().sub(target).normalize();
   const right=new T.Vector3().crossVectors(camera.up,back).normalize();
   const up=new T.Vector3().crossVectors(back,right);
   let distance=pos.distanceTo(target);
   // Fit the actual corners in the area left by the open panel, including the high signs.
   function include(point,z=0){
     const offset=v3(point,z).sub(target);
     const span=Math.max(Math.abs(offset.dot(right))/width,Math.abs(offset.dot(up))/height);
     distance=Math.max(distance,offset.dot(back)+2*focal*span)
   }
   if(key===site.id){
     for(const p of site.ring)include(p);
     for(const [x,y,h] of site.cranes)include(sitePoint(x,y),h+4);
   }else if(key==='S02'){
     for(const [k,r] of data.grounds)if(k==='basketball')for(const p of r[0])include(p)
   }else if(key==='T02'){
     for(const leg of [deck,...flights]){
       include(leg.from,7);include(leg.to,leg===deck?7:0)
     }
   }else if(key==='A15'){
     for(const x of [-24.8,10.3]){
       include(frontPoint(x,2),10.6);include(frontPoint(x,2))
     }
     include(dining(stair.u,stair.glass))
   }else if(key==='L14'){
     const pt=basis(...fronts.L14.slice(0,2));
     for(const x of [-3.25,3.25]){include(pt(x,1));include(pt(x,1),4.2)}
   }else if(key==='L05'){
     for(const x of [-5,5])include(frontPoint(stair.u+x,1),10.5);
     include(frontPoint(stair.u,1))
   }else if(key.startsWith('S05')){
     for(const {id,ring} of data.edits.pitches){
       if(key==='S05'||id===key)for(const point of ring)include(point)
     }
   }else{
     const shop=key==='L01'?data.edits.station:key==='L08'?data.edits.rear:[...newSites,...data.edits.shops].find(s=>s.id===key);
     if(key==='L08'){
       const [center,az]=fronts.L08,point=basis(center,az);
       for(const x of [-3.85,3.85]){include(point(x,3));include(point(x,3),3.9)}
     }
     if(key==='L06'&&narrow()){
       // The opposing dorm starts 11 m away. Keep the camera in this lane.
       for(const u of [-1.49,1.49])include(xin.parcel.at(u,1.22),2.72)
     }else if(key==='L02'||key==='L06'){
       const face=key==='L02'?xin.store:xin.parcel;
       for(const s of [-1,1]){
         const p=key==='L02'?face.at(s*1.86,5.71):face.at(s*3.055,1.32);
         include(p);include(p,key==='L02'?3.87:3.1)
       }
     }else if(key==='A14'){
       // The opposite wall is close. Fit the whole short frontage from the alley.
       const at=basis(shop.center,shop.az);
       for(const u of [-3.14,3.14]){
         include(at(u,.9));include(at(u,.9),4.5)
       }
       for(const p of data.edits.grill.ring)include(p);
     }else if(key==='L11'){
       for(const u of [-4.58,4.58])for(const v of [0,2.7]){
         const point=basis(shop.center,shop.az)(u,v);include(point);include(point,4.32)
       }
     }else{
       for(const point of shop.ring){include(point);include(point,key==='L06'?3.12:4.25)}
       if(key.startsWith('G'))for(const side of [-1,1])include(basis(shop.center,shop.az)(side*(shop.width/2+1.26),1.7),3.6)
     }
   }
   pos.copy(target).addScaledVector(back,distance)
 }
 function shot(key,instant=false){
   const changedWindow=libraryView(key)!==libraryView(poseName)||streetViews[key]||streetViews[poseName];
   poseName=key;
   controls.minDistance=key==='L21'?2.42:6.5;
   if(changedWindow)cssShift();
   const p=places[key];
   if(plan){
    mapCenter=p?planFocus(p):[-13,21];
    scale=planScale(key,p?(key==='B00'?2.3:3.4):1);
    dirty();return
   }
   const view=bird(key);
   if(key===site.id||key.startsWith('S05')||serviceViews.has(key))fitSelection(key,view);
   fly(view,instant)
 }
 function togglePlan(next=!plan){
   if(!next&&!engine)return;
   transition=null;plan=next;controls.enabled=!plan&&!active;
   canvas.hidden=plan;flat.hidden=!plan&&!interrupted;ui.recovering(interrupted&&!plan);cssShift();
   if(plan){
    mapCenter=selection?planFocus(selection):[-16,17];scale=planScale(selection?.id,selection?2.9:1);
    if(trip)fitRoute(trip,true);
   }else if(trip)fitRoute(trip,true);else if(selection)shot(selection.id,true);
   ui.planChanged(plan);dirty()
 }
 function orient(){
   if(plan){mapCenter=[-12,25];scale=base;dirty();return}
   const s=inspect(),o=new T.Vector3().setFromSphericalCoords(s.r,s.p,0);
   fly({target:controls.target.clone(),pos:controls.target.clone().add(o)})
 }
 function zoom(z){
   if(plan){scale=clamp(scale*z,.56*base,14*base);dirty();return}
   const offset=camera.position.clone().sub(controls.target);
   offset.setLength(clamp(offset.length()/z,controls.minDistance,controls.maxDistance));
   fly({target:controls.target.clone(),pos:controls.target.clone().add(offset)},false,236)
 }
 function showPlace(place,focus=true){
   selection=place;cssShift();engine?.highlightPlace(place);if(place&&focus)shot(place.id);
   dirty()
 }
 function fitRoute(rt,instant=false){
   if(!rt)return;
   const xx=rt.points.map(p=>p[0]),yy=rt.points.map(p=>p[1]);
   const x0=Math.min(...xx),y0=Math.min(...yy),x1=Math.max(...xx),y1=Math.max(...yy);
   const target=v3([(x0+x1)/2,(y0+y1)/2]);
   const fitW=Math.max(125,W-Math.abs(shiftX)*2-(narrow()?77:154));
   const fitH=Math.max(110,(ui.overlay().free||H-Math.abs(shiftY)*2)-(narrow()?80:186));
   const pixels=Math.min(fitW/(x1-x0+55),fitH/(y1-y0+70));
   if(plan){scale=clamp(pixels,.42*base,16*base);mapCenter=[target.x,-target.z];dirty();return}
   const y=clamp(H/(pixels*2*Math.tan(rad(camera.fov/2))),86,2420);
   fly({target,pos:target.clone().add(new T.Vector3(0,y,y*.155))},instant,650)
 }
 function route(rt,focus=true){
   trip=rt;engine?.setRoute(rt);
   if(libraryView(poseName))cssShift();
   if(rt&&focus)fitRoute(rt);dirty()
 }
 function project(pt,h=0){
  if(plan)return [W*.5+shiftX+(pt[0]-mapCenter[0])*scale,H*.5+shiftY-(pt[1]-mapCenter[1])*scale,0];
  const loc=v3(pt,h).project(camera);
  return [(loc.x+1)*W*.5,(1-loc.y)*H*.5,loc.z]
 }
 function planPoint(x,y){return [mapCenter[0]+(x-W/2-shiftX)/scale,mapCenter[1]-(y-H/2-shiftY)/scale]}
 const reservedPins=[];
 function paintMap(ctx,w,h,mid,s,small=false){
    ctx.save();
    ctx.fillStyle='#d3dbd4';ctx.fillRect(0,0,w,h);
    ctx.translate(w/2+(small?0:shiftX),h/2+(small?0:shiftY));ctx.scale(s,s);ctx.translate(-mid[0],mid[1]);
    for(const [i,{w:width,h:height}] of terrain.entries()){
      if(maps[i].naturalWidth&&(!i||!small&&s>.68))ctx.drawImage(maps[i],-width/2,-height/2,width,height)
    }
    ctx.fillStyle=small?'#f4f6e8c2':'#f2f9f1aa';ctx.fillRect(-2000,-2000,4000,4000);
    ctx.lineJoin=ctx.lineCap='round';
    function polygon(rings,fill,edge,width){
      ctx.beginPath();for(const r of rings){r.forEach(([x,y],j)=>j?ctx.lineTo(x,-y):ctx.moveTo(x,-y));ctx.closePath()}
      if(fill){ctx.fillStyle=fill;ctx.fill('evenodd')}
      if(edge){ctx.strokeStyle=edge;ctx.lineWidth=width;ctx.stroke()}
    }
    for(const p of data.campus){
      polygon(p,'#bdd3a582','#718e78',1.1/s)
    }
    for(const [kind,rings] of data.grounds)if(kind==='green')polygon(rings,'#8ab475bb');
    polygon([data.edits.station.ring],selection?.id==='L01'?'#006c59':'#4782ac','#285775',1/s);
    if(!small&&s>.4){
      for(const [key,tint] of [['asphalt','#d2d4cd'],['slabs','#f0ece0'],['plaza','#f5ecda'],['beds','#90ae72']])
        for(const part of westSurfaces[key])polygon(part,tint)
    }
    if(small||s<=.4){
      const apron=basis(xinApron.origin,xinApron.az);
      for(const [a,b,c,d] of apronStrips)polygon([[apron(a,c),apron(b,c),apron(b,d),apron(a,d)]],'#f1e9da',null)
    }
    for(const [a,b,t] of data.network.edges){
      if(t==='fieldWalk')continue;
      const p=data.network.nodes[a],q=data.network.nodes[b];
      ctx.beginPath();ctx.moveTo(p[0],-p[1]);ctx.lineTo(q[0],-q[1]);ctx.strokeStyle=t==='stairs'||t==='tunnel'?'#827664':'#fffff8';
      ctx.lineWidth=Math.max(t==='service'?4.5:2,.7/s);ctx.stroke()
    }
    mapGround(polygon,s,small,selection?.id);
    if(s>.4){
      for(const [key,tint] of [['asphalt','#d0d4cf'],['lawn','#a8c391'],['plaza','#f1ecda'],['slabs','#eae8dc'],['bands','#d8d7c9'],['beds','#879a74']])
        for(const part of southSurfaces[key])polygon(part,tint);
      for(const [key,parts] of Object.entries(xinSurfaces)){
        const tint=key==='trail'?'#afa58b':key==='court'?'#d1a894':key==='asphalt'?'#d4d2c9':'#edeae2';
        for(const part of parts)polygon(part,tint,null)
      }
      polygon([xin.guiFront.serviceYard.ring],'#ac9073','#806e5d',.61/s)
    }
    if(s>1){
      for(const {ring} of parkingBays)polygon([ring],null,'#fff',.58/s);
      for(const {ring} of planting)polygon([ring],'#8fae71','#728d61',.53/s);
      polygon([lawn.map(a=>xin.reform.at(...a))],'#9aba73','#85a275',.57/s);
      for(const bed of awningBeds)polygon([bed.map(p=>xin.store.at(...p))],'#8fae71','#728d61',.53/s);
      for(const bed of marketBeds)polygon([bed.map(p=>xin.guiFront.hall.at(...p))],'#8fae71','#728d61',.53/s);
      polygon([bikeScreen.map(p=>xin.guiFront.hall.at(...p))],null,'#56645c',1.02/s);
      for(const {a,b} of campusRails)polygon([[a,b]],null,'#43574f',1.13/s);
      for(const points of southernLines)polygon([points],null,'#43574f',1.26/s);
      for(const {a,b} of boundarySpans)polygon([[a,b]],null,'#56645c',1.06/s)
    }
    for(const b of data.buildings){
      if(replacedFootprints.has(b.id))continue;
      if(b.id==='B16'){
        for(const {ring} of xin.staffParts)polygon([ring],selection?.id==='B16'?'#016e58':small?'#719188':'#e7dfd3','#7e847a',.8/s);
        polygon([xin.clubRing],selection?.id==='L20'?'#016e58':'#b78263','#faf3e1',.81/s);
        continue
      }
      for(const ring of b.rings)polygon(ring,selection?.id===b.id?'#016e58':small?'#719188':'#e7dfd3',small?'#597869':'#7e847a',.8/s)
    }
    if(s>1.18){
      const stripe=(f,x,v,w,d,tint)=>polygon([[f.at(x-w/2,v-d/2),f.at(x+w/2,v-d/2),f.at(x+w/2,v+d/2),f.at(x-w/2,v+d/2)]],tint);
      for(const f of south.arcades)stripe(f,0,f.depth/2,f.width-.65,f.depth,'#f8f0de');
      for(const [f,w] of [[south.front,7.2],[south.first,12.33]]){
        stripe(f,0,.9,w,2.51,'#91b5aa');
        stripe(f,0,.4,w-.6,.47,'#00715d')
      }
    }
    paintWorksite(ctx,polygon,s,small,selection?.id===site.id,trip);
    polygon([fencedApproach],small?'#df9949':'#f7dfba','#3f7195',.94/s);
    if(!small&&s>.75){
      ctx.save();ctx.clip();ctx.beginPath();
      const [x,y]=west.center;
      for(let i=-80;i<65;i+=Math.max(3,9/s)){
        ctx.moveTo(x+i,-y+65);ctx.lineTo(x+i+48,-y-11)
      }
      ctx.lineWidth=1.1/s;ctx.strokeStyle='#cd833955';ctx.stroke();ctx.restore()
    }
    for(const ring of gatePlan)polygon([ring],'#b8af9e','#695e52',.73/s);
    for(const line of westPath)polygon([line],null,'#f9f6eb',3.13);
    polygon([forecourtGarden],'#779267','#547858',.5/s);
    polygon([glassLine],null,'#50635b',.16+.45/s);
    polygon([[monument.at(-monument.len/2,.33),monument.at(monument.len/2,.33)]],null,'#d1c7b4',.86+.26/s);
    if(!small&&s>1.74){
      for(const {a,b} of pavementRails)polygon([[a,b]],null,'#53665e',.41+.51/s);
      for(const [x,X,z] of [[3.67,7.74,-.89],[8.18,12.04,-1.86],[14.03,17.43,-.66]])
        polygon([[west.at(x,z),west.at(X,z)]],null,'#9a5639',.45+.69/s)
    }
    for(const leg of ramps){
      if(leg.kind==='footway')continue;
      const selected=selection?.id==='T02';
      polygon([[leg.from,leg.to]],null,'#fff',4.5+1.45/s);
      polygon([[leg.from,leg.to]],null,selected?'#006c59':'#498589',3.76+.36/s);
      if(leg!==deck&&!small&&s>1.55){
        for(let d=leg.top;d<leg.end;d+=2.1)polygon([[leg.at(d,-1.64),leg.at(d,1.64)]],null,'#edf9f7',.9/s)
      }
    }
    for(const {id,ring,center} of [...data.edits.shops,...newSites]){
      if(id==='G02')continue;
      const active=selection?.id===id;
      polygon([ring],active?'#006c59':id.startsWith('G')?'#447f76':'#be642b','#f9fbef',.65/s);
      if(!small&&s>2.4){
        ctx.beginPath();ctx.arc(center[0],-center[1],(active?6:5)/s,0,2*Math.PI);
        ctx.fillStyle=active?'#006c59':id.startsWith('G')?'#245b52':'#ae541d';ctx.fill();ctx.strokeStyle='#fcfff9';ctx.lineWidth=1.6/s;ctx.stroke()
      }
    }
    if(s>1.5){
      const {left,right,front,edge}=terrace;
      polygon([[lookout.at(left,front),lookout.at(left,edge),lookout.at(right,edge),lookout.at(right,front)]],'#dedbcb','#967f69',.86/s);
      for(const {face,w,foot,back} of stoops){
        const {at}=face;
        polygon([[at(-w/2,back),at(w/2,back),at(w/2,foot),at(-w/2,foot)]],face===xin.store?'#699bb9':'#cfc6b7','#faf9ef',.69/s)
      }
      if(s>2.32){
        const {at}=xin.store;
        polygon([marketRing(xin.store)],'#fff5dc',selection?.id==='L02'?'#006c59':'#ac805a',1.34/s);
        for(const {x,v,w,d,kind} of marketFixtures){
          const corners=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>at(x+i*w/2,v+j*d/2));
          polygon([corners],shelfColour(kind))
        }
        polygon([[at(-1.13,0),at(1.13,0),at(0,1.83)]],'#0f635d','#fff',.82/s)
      }
      for(const [f,w,brand] of lockers)polygon([[f.at(-w/2,0),f.at(w/2,0)]],null,brand==='taobao'?'#e97025':'#d4a23e',1.12);
      for(const {face:{at},width:w} of xinDoors){
        polygon([[at(-w*.57,.37),at(w*.57,.37),at(0,2.62)]],'#0f635d','#fff',.82/s)
      }
    }
    if(s>1.1){
      const {facade,depth,left,right,foot}=guiApron;
      polygon([[...outline(0),...outline(depth).reverse()]],'#d3dfd1','#6b877b',.79/s);
      polygon([[facade.at(left,depth),facade.at(right,depth),facade.at(right,foot),facade.at(left,foot)]],'#cfc6b7','#faf9ef',.65/s);
      for(const [f,u,v] of outdoorSeats)polygon([[f.at(u-.72,v),f.at(u+.72,v)]],null,'#9d7648',.87)
    }
    const gp=data.network.nodes;
    if(s>1.5){
      const rect=(x,t,w,d,color)=>polygon([[alongGui(t-d/2,x-w/2),alongGui(t+d/2,x-w/2),
        alongGui(t+d/2,x+w/2),alongGui(t-d/2,x+w/2)]],color);
      rect(gui.sideX-2.105,.365,4.21,24.17,'#d9d0be');
      rect(-26.58,-2.31,4.6,7.26,'#8a9893');
      if(s>2.32){
        for(const {x,t,w,d,kind,ring} of fixtures){
          if(ring)polygon([ring],'#579858');
          else rect(x,t,w,d,kind==='sideSteps'||kind==='escalator'?'#a2aaa9':'#ce985b')
        }
        for(const [t,x,cool] of guiSeats)rect(x,t,1.57,1.18,cool?'#598eaa':'#b58f5a');
        for(const [t,x] of guiPillars)rect(x,t,.64,.64,'#40544b')
      }
    }
    // Draw the same three door paths as the route planner. A polyline
    // here must remain open at its two ends to avoid a false diagonal.
    for(const ids of [[gui.inner,gui.outer],[gui.crossing,gui.lane,gui.turn,...gui.marketPath]]){
      ctx.beginPath();
      ids.forEach((id,j)=>{const [x,y]=gp[id];if(j)ctx.lineTo(x,-y);else ctx.moveTo(x,-y)});
      ctx.strokeStyle='#fff9ef';ctx.lineWidth=2.25+.62/s;ctx.stroke();
      ctx.strokeStyle='#97ab9c';ctx.lineWidth=1.14+.3/s;ctx.stroke()
    }
    polygon([gui.side.ring],selection?.id==='L21'?'#006c59':'#bc6428','#fff',.85/s);
    polygon([gui.court.ring],selection?.id==='B09'?'#006c59':'#bc6428','#fff',.85/s);
    if(s>1.6){
      const {nodes}=data.network,h=data.edits.hall;
      for(const ids of [[h.front,h.frontCross,h.turnA,h.turnB,h.rear],[h.frontCross,h.sideCross,h.sideDoor],[h.sideCross,h.sideTurn,h.turnB]]){
        const pts=ids.map(i=>nodes[i]);
        ctx.beginPath();
        pts.forEach(([x,y],idx)=>idx?ctx.lineTo(x,-y):ctx.moveTo(x,-y));
        ctx.strokeStyle='#fff9ef';ctx.lineWidth=2.25+.62/s;ctx.stroke();
        ctx.strokeStyle='#97ab9c';ctx.lineWidth=1.14+.3/s;ctx.stroke()
      }
    }
    const sideDoor=basis(...fronts.L14.slice(0,2));
    polygon([[sideDoor(-2.06,-.55),sideDoor(2.06,-.55),sideDoor(2.06,1.14),sideDoor(-2.06,1.14)]],selection?.id==='L14'?'#006c59':'#bf642b','#fff',.8/s);
    polygon([data.edits.rear.ring],selection?.id==='L08'?'#006c59':'#bf642b','#fff',.8/s);
    polygon([stairRim],selection?.id==='L05'?'#006c59':'#9a7152','#6b5540',.72/s);
    mapFeatures(polygon,s,small,selection?.id);
    const stairColor=selection?.id==='L13'?'#006c59':'#dbac50';
    polygon([[wanPoint(-2,0),wanPoint(2,0),wanPoint(2,fork.merge),wanPoint(3.14,fork.merge),wanPoint(3.14,fork.split),wanPoint(-3.14,fork.split),wanPoint(-3.14,fork.merge),wanPoint(-2,fork.merge)]],stairColor,'#825323',.72/s);
    for(const sign of [-1,1]){
      const arm=side=>Array.from({length:10},(_,i)=>{
        const v=fork.split+(fork.end-fork.split)*i/9;
        return wanPoint(sign*branch(v)+side*fork.half,v)
      });
      polygon([[...arm(1),...arm(-1).reverse()]],stairColor,'#825323',.72/s)
    }
    if(!small&&s>2.5)for(let i=1;i<7;i++){
      const v=stair.top+(stair.foot-stair.top)*i/7;
      polygon([[dining(stair.u-1.56,v),dining(stair.u+1.56,v)]],null,'#fff',.8/s)
    }
    if(trip){
      for(const seg of trip.segments){
        const track=seg.lane??[seg.from,seg.to];ctx.beginPath();ctx.moveTo(track[0][0],-track[0][1]);
        for(let j=1;j<track.length;j++)ctx.lineTo(track[j][0],-track[j][1]);
        ctx.strokeStyle='#fff';ctx.lineWidth=(small?4:8)/s;ctx.stroke();
        ctx.strokeStyle=seg.kind.startsWith('bridge')?'#087c88':seg.tunnel?'#ad6221':seg.infer?'#009177':'#086edc';ctx.lineWidth=(small?2.4:4.7)/s;
        if(seg.tunnel||seg.infer)ctx.setLineDash([6/s,3.25/s]);ctx.stroke();ctx.setLineDash([])
      }
    }
    if(!small)reservedPins.length=0;
    if(!small&&s>1.2&&(selection?.id===site.id||corners.every(p=>trip?.points.includes(p)))){
      ctx.save();ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold '+(12/s)+'px "Microsoft YaHei", sans-serif';
      corners.forEach(([px,py],i)=>{
        const size=9/s;
        const x=px+(i===0?9:i===1?7:0)/s;
        const y=py+(i===0?13:i===1?-15:0)/s;
        const [cx,cy]=project([x,y]);
        reservedPins.push({left:cx-11,top:cy-11,right:cx+11,bottom:cy+11});
        ctx.beginPath();ctx.moveTo(px,-py);ctx.lineTo(x,-y);
        ctx.lineWidth=1.45/s;ctx.strokeStyle='#1b548c';ctx.stroke();
        ctx.beginPath();ctx.arc(x,-y,size,0,Math.PI*2);ctx.fillStyle='#1162ba';ctx.fill();
        ctx.lineWidth=1.5/s;ctx.strokeStyle='white';ctx.stroke();
        ctx.fillStyle='white';ctx.fillText(String(i+1),x,-y+.7/s)
      });ctx.restore()
    }
    ctx.restore()
 }
 // The small plan is static between route, selection and size changes.
 // Only redraw the current dot and field of view as the walker moves.
 const baseMap=document.createElement('canvas').getContext('2d');
 let indoorLocator=false,miniSelection,miniTrip;
 function tinyMap(){
  const w=mini.clientWidth,h=mini.clientHeight;
  if(!w||!h)return;
  const d=2;if(mini.width!==Math.round(w*d)||mini.height!==Math.round(h*d)){mini.width=Math.round(w*d);mini.height=Math.round(h*d)}
  tiny.setTransform(d,0,0,d,0,0);
  const shop=active==='walk'&&(position[0]<-294?
    (miniDorm(tiny,w,h,position,theta)?'dorm':miniMarket(tiny,w,h,position,theta)&&'market'):
    (miniTeaching(tiny,w,h,position,theta)?'teaching':miniLibrary(tiny,w,h,position,theta)?'library':miniNorth(tiny,w,h,position,theta)));
  if(shop!==indoorLocator){indoorLocator=shop;ui.locatorChanged(plan,shop)}
  if(shop)return;
  const mid=[-12,19],s=Math.min((w-8)/855,(h-7)/699);
  if(baseMap.canvas.width!==mini.width||baseMap.canvas.height!==mini.height||
      miniSelection!==selection||miniTrip!==trip){
    baseMap.canvas.width=mini.width;baseMap.canvas.height=mini.height;
    baseMap.setTransform(d,0,0,d,0,0);
    paintMap(baseMap,w,h,mid,s,true);
    miniSelection=selection;miniTrip=trip
  }
  tiny.drawImage(baseMap.canvas,0,0,w,h);
  const q=plan?mapCenter:active==='walk'||active==='journey'?position:[controls.target.x,-controls.target.z];
  const x=w/2+(q[0]-mid[0])*s,y=h/2-(q[1]-mid[1])*s;
  tiny.save();tiny.translate(x,y);
  if(!plan){
    const facing=(active==='walk'||active==='journey')?theta:-controls.getAzimuthalAngle();
    tiny.rotate(facing);tiny.fillStyle='rgba(0,109,168,.34)';
    tiny.beginPath();tiny.moveTo(0,0);tiny.arc(0,0,23,-2.13,-1.01);tiny.closePath();tiny.fill()
  }
  tiny.fillStyle='#0b77ab';tiny.strokeStyle='#fff';tiny.lineWidth=1.6;
  tiny.beginPath();tiny.arc(0,0,4.3,0,Math.PI*2);tiny.fill();tiny.stroke();tiny.restore()
 }
 // Only initialize the rig after WebGL succeeds. A decoder failure must
 // never take the flat map or first-person exploration down with it.
 let avatar=null,drawBikes=null,bike=null,walkingPace=false;
 const brakes=new Set(),prints=engine&&grassContact(engine.scene);
 if(engine){
   const model=await actor;
   if(model)avatar=student(engine.scene,model);
   drawBikes=bicycleScene(engine.scene,isLow,dirty);
   await ui.loading?.('正在生成光影和首个视角');
   await engine.shaders
 }
 let third=!!avatar,running=false,actorYaw=0,nearby='';
 const pose=posture(),outer=outerSprint();
 let stickRun=false,lastLens=null,seated=null;
 const markSeat=engine&&seatMarker(engine.scene);
 function clearSeat(){
   if(seated&&engine)moveChair(engine.scene,null);
   seated=null;
   document.body.removeAttribute('data-seat-phase');
   markSeat?.(null);
   document.body.removeAttribute('data-seated')
 }
 function takeSeat(seat){
   const state=sitDown(seat,position,theta,pitch,third);
   if(!state){ui.hint('前面有遮挡，请从座椅旁边靠近');return}
   releaseInputs();pose.reset();
   keys.view(false,performance.now());
   seated=state;
   document.body.setAttribute('data-seated','');
   ui.doorNotice(null,false)
 }
 const headroom=()=>cameraCeiling(position)-groundLevel(position);
 function resetWalk(){
   clearSeat();prints?.clear();
   if(bike)running=walkingPace;
   bike=null;parking.reset();bikeNotice=null;
   releaseInputs();pose.reset();resetDorm();resetLibrary();avatar?.hide();lastLens=null;
   groundPitch=0
 }
 function toggleBike(source){
   if(bike){
     const message=dismountBike(bike);
     if(message)ui.hint(message);
     return
   }
   if(pose.airborne){ui.hint('落地后再骑车');return}
   const result=mountBike(position,theta,source);
   if(!result.bike){ui.hint(result.message);return}
   releaseInputs();pose.reset();walkingPace=running;running=false;
   bike=result.bike;keys.view(false,performance.now());
   ui.doorNotice(null,false);
   pitch=third?-.045:-.158;
   ui.hint(pad.hidden?'W 踩踏 · A / D 转向 · S 或空格刹车 · 1 下车':'上推骑行，左右转向，下拉刹车')
 }
 function action(kind,allowLoan=false){
   if(active!=='walk'||document.querySelector('dialog[open]'))return;
   wake();
   if(seated){
     if(kind!=='release'&&kind!=='brake')seated.leaving=true;
     dirty();return
   }
   if(kind==='cycle'||bike&&kind==='use'){
     toggleBike(bike?null:cycleAt(position,theta));dirty();return
   }
   if(bike){
     if(kind==='brake')brakes.add('touch');
     if(kind==='release')brakes.delete('touch');
     dirty();return
   }
   if(kind==='crouch'){
     pose.crouch()
   }else if(kind==='jump'){
     if(!pose.jump(headroom())&&!pose.airborne&&headroom()<1.89)ui.hint('头顶空间不足')
   }else if(kind==='use'){
     const item=libraryAction(position,theta)??dormAction(position,theta);
     // A moving or obstructed door still owns the interaction. Never
     // use an unsuccessful door operation as permission to mount.
     if(item){
       if(inMotion(item))return;
       if(!(item.floor>20?useLibraryAction:useDormAction)(position,theta)){
         const inside=item.hinged&&Math.abs(libraryLocal(position)[0])<-item.d;
         ui.hint(inside?'请往里站一点，留出开门空间':'请让开门口，再试一次')
       }
     }else{
       const seat=!pose.airborne&&seatAt(position,theta);
       if(seat)takeSeat(seat);
       else {
         const source=cycleAt(position,theta);
         if(source||allowLoan)toggleBike(source)
       }
     }
   }
   dirty()
 }
 function placeAt(p){
   const lib=teachingLocation(p)??libraryLocation(p);if(lib)return lib;
   const filmed=videoRoom(p);
   if(filmed==='feng')return '风华餐厅 · 一楼';
   if(filmed==='parcel')return '菜鸟驿站 · 取件区';
   if(inFood(p))return '西北美食屋';
   if(atFengDoor(p))return '风华餐厅 · 正门';
   if(foodStairLevel(p))return Math.abs(escalator.local(p)[0])<2?'风华餐厅 · 蓝棚扶梯':'西北美食屋旁 · 折返梯';
   const terrace=standInfo(p);if(terrace)return terrace;
   const level=gymHeight(p);
   if(level>0)return level>=gymRise-.01?'体育馆 · 二层平台':level>.56?'体育馆 · 室外楼梯':'体育馆 · 台阶';
   if(gymApproach(p))return '体育馆 · 室外楼梯口';
   const [cx,cz]=sportsGates.C.local(p);
   if(Math.abs(cx)<1.92&&cz>=-3&&cz<=2.41)return '西操场 · 体育馆旁转闸';
   for(const {f,k,len,half} of fieldRamps){
     const [across,z]=f.local(p);
     if(Math.abs(across)<=half+.08&&z>=-len-.5&&z<=2.4)
       return k==='A'?(z< -3?'小花园旁 · 操场上坡':'西操场 · 乒乓球台旁闸机'):'西操场 · 网球场旁小门'
   }
   if(fieldHeight(p)>0){
     const [u,v]=uv(p);
     if(u> -46&&v>164)return '西操场 · 乒乓球区';
     if(u> -46||v<101&&u> -65)return '篮球场';
     return v>219?'西操场 · 健身区':'西操场 · 田径场'
   }
   if(onPitch(p))return '五人制足球场';
   const surveyed=surveyLocation(p);if(surveyed)return surveyed;
   const dorm=dormLocation(p);if(dorm)return dorm;
   if(p[2]===pavementLayer)return '天桥下人行道';
   if(p[0]<-295){
     const market=marketPart(...xin.store.local(p));
     if(market)return market
   }
   const detour=siteLocation(p);
   if(detour)return detour;
   const room=hallZone(p);
   if(room)return room;
   const guiyuan=guiZone(p);if(guiyuan)return guiyuan;
   const patio=gallery(p);
   if(patio){
     const shop=shopfronts.find(s=>s.face===patio.face&&s.lo<patio.x&&s.hi>patio.x);
     if(shop)return shop.name;
     if(patio.face!==guiApron.facade||Math.abs(patio.x)>3)return '桂苑餐厅 · 檐下座位'
   }
   if(d2(p,gui.street.center)<8.3)return places.L11.name;
   if(d2(p,gui.court.center)<10.8)return '桂苑餐厅院内门';
   if(d2(p,indoorPortals.L08)<6.3)return places.L08.name;
   if(d2(p,indoorPortals.L14)<6.3)return places.L14.name;
   if(d2(p,indoorPortals.A15)<8)return '阳光餐厅正门';
   const [sx,sz]=south.axis.local(p);
   if(sx>140&&sx<191)for(const f of south.arcades){
     const [u,v]=f.local(p);
     if(Math.abs(u)<f.width/2&&v>=0&&v<f.depth+1)return '二教 · '+f.side+'侧通道'
   }
   if(sx>=136&&sx<165&&sz> -3.16&&sz<19.3)return '二教门前广场';
   if(sx>131.5&&sx<144&&sz>43&&sz<61)return '一教 · 学术交流中心';
   if(sx> -132&&sx<132&&sz>18.21&&sz<29.1)return Math.abs(sx)<33.6?'主楼广场':'主楼前林荫路';
   const entry=entryAt(p);
   if(entry)return places[entry.site.id]?.name||'';
   const path=bridgeAt(p),gate=nearGate(p);
   const [along,side]=tunnelLocal(p);
   if(!path&&Math.abs(side)<5.2&&Math.min(along,tunnel.len-along)>-5.3){
     if(walkHeight(p)<-.1)return '地下通道';
     if(along<tunnel.left)return places.T00.name;
     if(along>tunnel.len-tunnel.right)return places.T01.name
   }
   if(d2(p,sideGate.center)<8)return places.G05.name;
   if(gate)return places[gate.id].name;
   if(d2(p,nameWall.center)<16.1)return '西门 · 校名墙';
   if(path)return path.leg.kind==='footway'?'天桥旁人行道':'过街天桥';
   if(walkHeight(p)<-.1)return '地下通道';
   if(wanHeight(p)>.02)return places.L13.name;
   if(walkHeight(p)>.1)return places.L05.name;
   if(p[0]<-220){
     const court=courtLocation(p);
     if(court)return court;
     if(onLookout(p)||d2(p,lookout.center)<9.5)return '观景台';
     if(d2(p,xin.platform.center)<6.63)return '欣6平台';
     if(d2(p,xin.store.center)<8.37)return places.L02.name;
     for(const {face,id} of xinDoors)if(d2(p,face.center)<5.86)return places[id].name
   }
   for(const shop of servicePoints){
     if(d2(p,shop.center)<shop.width*.5+1.2)return places[shop.id].name
   }
   return ''
 }
 const steeringInput=steering(),followSwitch=document.getElementById('walkFollow');
 function manualTurn(delta){
   if(bike){bike.look=wrap(bike.look+delta);theta=bike.yaw+bike.look;return}
   keys.interrupt();theta+=delta;steeringInput.turn(delta)
 }
 const sprint=()=>active==='journey'?autowalk?.speed>=6:!pose.slow&&(running||stickRun||keys.sprint);
 function setLens(extra=0,near=.19){
   const fov=(narrow()?63:51)+extra;
   if(camera.fov===fov&&camera.near===near)return;
   camera.fov=fov;camera.near=near;camera.updateProjectionMatrix()
 }
 function aimWalk(previous=position,dt=0){
   const stance=pose.update(dt,headroom()),dist=d2(position,previous);
   const journey=active==='journey';
   if(bike)stance.bike=bike;
   const lens=seated?seatLens(seated,third,narrow(),lastLens,dt):walkLens(position,theta,pitch+(journey?groundPitch:0),third,stance,lastLens,dt,narrow(),journey);
   if(stance.changing||lens.changing)dirty();
   lastLens=lens;
   let extra=lens.field-(narrow()?63:51);
   if(journey&&trip.b==='L12'&&!trip.altered&&trip.length-run<6){
     const distance=d2(lens.point,places.L12.label)-.705;
     const needed=2*Math.atan(2.84*H/(W*Math.max(1,distance)))*180/Math.PI;
     extra+=clamp(needed-lens.field,0,38)*(1-(trip.length-run)/6)
   }
   setLens(extra,.085);
   if(seated){
     moveChair(engine.scene,seated);
     const phase=seated.leaving?'leaving':seated.phase;
     if(document.body.dataset.seatPhase!==phase)document.body.dataset.seatPhase=phase
   }
   engine.doorway(seated?.point??position,third?lens.point:undefined);
   camera.position.copy(v3(lens.point,lens.eye));
   camera.rotation.set(lens.tilt,-theta,0,'YXZ');camera.updateMatrixWorld();
   if(third||(bike||seated)&&avatar){
     if(dist>.0001)actorYaw=Math.atan2(position[0]-previous[0],position[1]-previous[1]);
     else if(!dt)actorYaw=theta;
     if(avatar.pose({point:seated?.point??position,height:seated?.height??footLevel(position),yaw:actorYaw,distance:seated?.distance??dist,dt,running:sprint(),visible:true,coverage:third?lens.coverage:1,pov:!third,
       bike,seated,motor:active==='walk'&&!bike&&!seated?steeringInput.receipt:null,redraw:dirty,continuous:active==='walk'&&!reduced(),stance}))dirty()
   }else avatar?.hide();
   // Foot and tyre pressure also works with a hidden first-person model.
   const grounded=!seated&&!stance.jumping&&touchesTerrain(position);
   if(prints?.update(position,theta,dt,bike,grounded,sprint()))dirty();
   if(active==='walk')nearby=placeAt(position)||nearby;
   const panel=!seated&&!bike&&active==='walk'&&(libraryAction(position,theta)??dormAction(position,theta));
   const available=!panel&&!seated&&!bike&&active==='walk'&&!pose.airborne;
   const chair=available&&seatAt(position,theta);
   markSeat?.(chair,camera,H,third&&lens.coverage>.52&&position,chair&&third?footLevel(position):0);
   const cycle=available&&!chair&&cycleAt(position,theta);
   ui.walkState({third,inLibrary:insideLibrary(position),running:!!sprint(),fast:!!sprint()&&steeringInput.receipt?.real>4.79,nearby,crouched:stance.crouched,jumping:stance.jumping,
     auto:stickRun&&!running&&!pose.slow,bike,braking:!!bike&&(brakes.size>0||keys.braking||joy[1]>.14||bike.stopping),
     seated:!!seated,phase:seated?.leaving?'leaving':seated?.phase,
     interact:seated?(seated.leaving?'起身中':seated.moving?'取消':'起身'):panel?panelLabel(panel):chair?'坐下':cycle?'骑单车':'',
     busy:!!seated?.leaving||!!panel&&inMotion(panel)});
 }
 function changeView(){
   if(!avatar){ui.hint('人物载入失败，请刷新后再试');return}
   third=!third;keys.view(third&&!bike&&!seated,performance.now());
   if(seated){
     seated.manual=seated.tilt=0;
     lastLens=null;dirty();return
   }
   if(active==='walk'){
     // A high chase angle is not a natural eye direction. Keep the
     // held stroke intact across V, including when turning on a stair.
     if(!third&&!bike)theta=steeringInput.sight(theta);
     if(bike){bike.look=0;theta=bike.yaw}
     pitch=bike?(third?-.045:-.158):third?-.126:-.044
   }
   lastLens=null;dirty()
 }
 function changePace(){
   if(seated)return;
   if(pose.crouched){pose.crouch();running=true}
   else running=!running;
   dirty()
 }
 let joy=[0,0],yawOffset=0,wheelMotion=0,groundPitch=0,exitReady=true;
 let bikeNotice=null;
 function ride(dt,time){
   const input=keys.sample(time),forward=clamp(input.forward-joy[1]+wheelMotion,-1,1);
   const turn=input.turn/(Math.max(dt,.005)*2.618);
   stickRun=outer.update(Math.max(0,-joy[1]),dt);
   wheelMotion*=Math.pow(.02,dt);
   if(Math.abs(wheelMotion)<.02)wheelMotion=0;
   if(pedalStep(bike,dt,{throttle:Math.max(forward,0),fast:sprint(),steering:turn+joy[0],
     brake:brakes.size>0||keys.braking||forward<-.11,looking:fingers.size>0}))dirty();
   theta=bike.yaw+bike.look;position=bike.point;
   // A rider may park and remount within the same gate's notice area.
   // Pass the stable gate object again so the HUD can restore a cleared hint.
   if(bike.message!==bikeNotice?.message)
     bikeNotice=bike.message?{name:'单车骑行',message:bike.message}:null;
   ui.doorNotice(hospitalNotice(position)??gateNotice(position)??bikeNotice,false)
   if(bike.done){
     actorYaw=bike.yaw;bike=null;running=walkingPace;releaseInputs();
     keys.view(third,time);pitch=third?-.126:-.044
   }
 }
 function move(dt,time=performance.now()){
   if(settleGate(position))dirty();
   const previous=position;
   if(seated){
     const input=keys.sample(time);
     if(input.forward||Math.hypot(...joy)>.22||wheelMotion)seated.leaving=true;
     wheelMotion=0;
     if(!seated.leaving)lookAround(seated,input.turn,0,third);
     const stay=updateSeat(seated,dt,third);
     theta=seated.heading;pitch=seated.pitch;
     if(!stay){
       clearSeat();keys.view(third,time);
       actorYaw=theta;steeringInput.reset()
     }
     if((insideLibrary(position)?animateLibrary:animateDorm)(dt,position))dirty();
     aimWalk(position,dt);return
   }
   if(bike){
     ride(dt,time);
     aimWalk(bike?previous:position,dt);return
   }
   if(active==='journey'&&autowalk){
     if(!autowalk.paused){
       run=Math.min(trip.length,run+dt*autowalk.speed);
       if(run>=trip.length){autowalk.paused=true;ui.arrived()}
     }
     const view=sampleRoute(trip,run),ahead=sampleRoute(trip,Math.min(run+3,trip.length));
     position=view.p;
     const inclination=Math.atan2(groundLevel(ahead.p)-groundLevel(position),3);
     groundPitch+=(inclination*.88-groundPitch)*Math.min(1,dt*6);
     const exiting=(trip.b==='L08'||trip.b==='A15'||trip.b==='L14')&&trip.segments.some(s=>s.kind==='diningHall')||
       trip.b==='L11'&&trip.segments.some(s=>s.kind==='guiHall');
     const storefront=!exiting&&(trip.b.startsWith('L')||trip.b==='A15'||trip.b==='A14'||xin.dorms[trip.b]||data.edits.residenceFronts[trip.b]);
     const arrival=trip.altered&&trip.points.at(-1)!==places[trip.b].entry?null:storefront||trip.b==='C01'||trip.b==='A58'?standing[trip.b]?.target:trip.b.startsWith('S05')?places[trip.b].label:null;
     let desired=run>=trip.length-.25?view.angle:Math.atan2(ahead.p[0]-position[0],ahead.p[1]-position[1]);
     if(arrival&&trip.length-run<4.5){
       const direction=Math.atan2(arrival[0]-position[0],arrival[1]-position[1]);
       const t=1-(trip.length-run)/4.5;
       desired+=wrap(direction-desired)*t;
       const finalPitch={L01:.12,L02:.18,L03:.27,L04:.18,L05:.53,L06:.18,L07:.17,L08:.098,L09:.16,L10:.16,L11:.09,L20:.092,L21:.035,L12:.156,A14:.093,A15:.29}[trip.b]??.04;
       pitch=cx(-.09,finalPitch,t);
       if(run>=trip.length){theta=desired+yawOffset;groundPitch=0}
     }
     theta+=wrap(desired+yawOffset-theta)*Math.min(1,dt*7.5);
     if(!autowalk.paused)yawOffset*=Math.pow(.13,dt);
     ui.journeyProgress(run,trip.length,view.segment,hallZone(view.p)||guiZone(view.p));
     aimWalk(previous,dt);return
   }
   const input=keys.sample(time),pace=pose.slow?.52:1;
   const f=wheelMotion-joy[1],side=joy[0];
   stickRun=outer.update(Math.hypot(...joy),dt);
   wheelMotion*=Math.pow(.001,dt);
   if(Math.abs(wheelMotion)<.02)wheelMotion=0;
   steeringInput.follow(followSwitch.checked);
   const control=input.active
     ?steeringInput.keyboard(position,theta,input,dt,sprint(),pace)
     :steeringInput.drive(position,theta,f,side,dt,sprint(),fingers.size>0,joy[0]!==0||joy[1]!==0,pace);
   position=control.point;theta=control.yaw;
   const inLibrary=insideLibrary(position);
   if((inLibrary?animateLibrary:animateDorm)(dt,position))dirty();
   const closed=inLibrary?libraryNotice(position,control.heading):insideDorm(position)?dormNotice(position,control.heading):
     teachingNotice(position,control.heading)??hospitalNotice(position)??gateNotice(position)??(structuralLevel(position)===0?westNotice(position,control.heading)??southNotice(position,control.heading):null)??guiNotice(position,control.heading)??marketNotice(xin.store,position,control.heading)??boundaryNotice(position,control.heading)??campusNotice(position,control.heading)??
     (control.heading===null?null:approachingDoor(position,control.heading,structuralLevel(position)));
   ui.doorNotice(closed,control.heading===null);
   // Re-arm only after clearing the reader. A short shuffle after
   // cancelling the dialog should not immediately ask to exit again.
   if(!exitReady&&!nearExit(position,1.1))exitReady=true;
   if(exitReady&&leaving(previous,position)){
     exitReady=false;releaseInputs();ui.exitCampus()
   }
   if(control.settling)dirty();
   aimWalk(previous,dt)
 }
 function tick(t){
   ticket=0;const dt=Math.min(.09,Math.max(0,(t-last)/1000));last=t;
   // Do not advance a route or walk blindly while the browser is rebuilding
   // WebGL resources. Keep the original camera and show its location on the map.
   if(interrupted&&!plan){
     const moving=active==='walk'||active==='journey';
     const point=moving?position:[controls.target.x,-controls.target.z];
     if(W&&H){
       prepareMap();
       paintMap(flatctx,W,H,point,moving?Math.min(14,Math.min(W,H)/65):Math.max(.5,base*1.4));
       flatctx.beginPath();flatctx.arc(W/2+shiftX,H/2+shiftY,6,0,Math.PI*2);
       flatctx.fillStyle='#1476af';flatctx.fill();flatctx.strokeStyle='white';flatctx.lineWidth=2.4;flatctx.stroke()
     }
     return
   }
   if(transition){
     const m=transition,x=clamp((t-m.t)/m.time,0,1),k=x*x*(3-2*x);
     const target=m.from.clone().lerp(m.to,k);
     const bump=Math.min(110,m.from.distanceTo(m.to)*.18)*Math.sin(Math.PI*k);
     const pos=new T.Vector3().setFromSphericalCoords(cx(m.r0,m.r1,k),cx(m.p0,m.p1,k),cx(m.a0,m.a1,k)).add(target);pos.y+=bump;
     if(x>=1)transition=null;
     setOrbit(pos,target)
   }
   if(active==='walk'||active==='journey'){
     move(dt,t);
     if((autowalk&&!autowalk.paused)||keys.moving||joy.some(n=>n!==0)||wheelMotion)dirty()
   }
   if(plan){
     prepareMap();paintMap(flatctx,W,H,mapCenter,scale)
   }else if(engine){drawBikes?.(camera,bike);engine.render(camera,!!transition)}
   tinyMap();
   ui.renderTicks({W,H,project,plan,reservedPins,visible:(pt,h,id)=>plan||engine.visible(camera,pt,h,id),zoom:plan?scale/base:235/(camera.position.distanceTo(controls.target)||1),selection,trip,active,showPins,
     angle:plan?0:active==='walk'||active==='journey'?-theta:controls.getAzimuthalAngle(),busy:!!transition});
   const focus=plan?mapCenter:active==='walk'||active==='journey'?position:[controls.target.x,-controls.target.z];
   enhance(focus[0],selection?.id==='L02'||d2(focus,xin.store.center)<68);
 }
 let before=null;
 function walk(id,journey=false,leg=0,entry=''){
   if(!engine||journey&&!trip?.segments.length)return false;
   if(plan)togglePlan(false);
   resetWalk();transition=null;before={pos:camera.position.clone(),target:controls.target.clone()};
   controls.enabled=false;active=journey?'journey':'walk';engine.overlay(false);run=0;yawOffset=0;groundPitch=0;
   if(journey){
     const start=trip.segments[leg]||trip.segments[0];
     run=start.start;position=[...start.from];theta=start.yaw;pitch=-.09;
     autowalk={paused:false,speed:6}
   }else if(id==='L09'&&entry==='shop'){
     position=food.at(10.6,1);
     theta=-food.az-Math.PI/2;pitch=-.142
   }else if(id==='L02'&&entry==='shop'){
     position=xin.store.at(.04,-.64);
     theta=-xin.store.az;pitch=-.136
   }else if(id==='A58'&&entry==='entrance'){
     position=libraryAt(4.63,-2.89);
     theta=-libraryFrame.az;pitch=-.03
   }else if(id==='B06'&&entry==='lobby'){
     position=dormAt(0,-.64);
     theta=-xin.home.az;pitch=-.126
   }else{
     const p=places[id]||places.Y00;
     const ready={G00:[141,-237],Y00:[138.2,-231.7],A51:[137,-228],A58:[-34,-193],A12:[91,155],A15:[9,128],B00:[-350,-108],Y01:[96,-111],S01:[-203,91],S02:[-58,70]};
     ready.G01=main(131.35,67.4);
     ready.S05=[-84.7,-21.1];
     const court=data.edits.courts[0];
     ready.S06=basis(court.center,court.az)(-7.7,1.45);
     for(const pitch of data.edits.pitches)ready[pitch.id]=basis(pitch.center,pitch.az)(-16,0);
     position=[...(standing[id]?.pos||ready[id]||p.entry)];
     const target=standing[id]?.target||(id==='S06'?court.center:['G00','Y00','Y01','A51'].includes(id)?center:p.label);
     theta=Math.atan2(target[0]-position[0],target[1]-position[1]);
     pitch=id==='S06'||id?.startsWith('S05')?-.051:standing[id]?.pitch??(id==='A51'||id==='Y00'?.12:.04);
   }
   if(!canWalk(position)&&!journey){
     let base=places[id]?.entry||[135,-220];
     const possible=data.network.nodes.filter(canWalk).sort((a,b)=>d2(a,base)-d2(b,base));position=[...possible[0]]
   }
   nearby='';exitReady=true;steeringInput.reset();last=performance.now();aimWalk();dirty();return true
 }
 function leave(){
   if(active==='tour'){active='';controls.enabled=!plan;dirty();return}
   active='';settleGate(null);resetWalk();controls.enabled=!plan;autowalk=null;engine?.overlay(true);engine?.doorway(null);avatar?.hide();setLens();
   if(before){setOrbit(before.pos,before.target);before=null}dirty()
 }
 function restart(){
   resetWalk();third=!!avatar;running=false;exitReady=true;
   pitch=groundPitch=yawOffset=0;nearby='';shot('main',true)
 }
 function tour(on){if(on&&plan)togglePlan(false);active=on?'tour':'';controls.enabled=true;dirty()}
 function pause(f){if(autowalk){autowalk.paused=f;if(!f&&run>=trip.length){run=0;theta=trip.segments[0].yaw;pitch=-.09;yawOffset=0}dirty()}}
 function speed(f){if(autowalk){autowalk.speed=f;dirty()}}
 function photo(){
   if(engine&&!plan&&!interrupted)engine.render(camera);
   const el=plan||interrupted?flat:canvas,buf=document.createElement('canvas'),c=buf.getContext('2d');
   buf.width=el.width;buf.height=el.height;c.drawImage(el,0,0);
   const px=Math.max(13,Math.round(Math.min(buf.width,buf.height)/42));
   c.font=px+'px "Microsoft YaHei", sans-serif';c.fillStyle='rgba(14,42,34,.82)';
   const mark='沙河漫游  ·  © OpenStreetMap contributors  ·  ODbL';
   const len=c.measureText(mark).width;
   c.fillRect(0,buf.height-px*2,Math.min(buf.width,len+2*px),px*2);c.fillStyle='white';c.fillText(mark,px*.75,buf.height-px*.64,buf.width-px*1.5);
   return buf.toDataURL('image/png')
 }
 let press=null,pan=null;
 const fingers=new Map();
 function hit(x,y){
   if(plan){
     const q=planPoint(x,y);
     if(contains(q,site.ring))return site.id;
     if(contains(q,data.edits.station.ring))return 'L01';
     if(contains(q,stairRim))return 'L05';
     if(wanSpace(q,0))return 'L13';
     if(d2(q,indoorPortals.L14)<Math.max(2.19,Math.min(3.75,13/scale)))return 'L14';
     if(contains(q,data.edits.rear.ring)||d2(q,data.edits.rear.center)<Math.min(3.75,13/scale))return 'L08';
     const bridgePoint=onBridge(q,Math.min(2.2,6/scale));
     if(bridgePoint&&bridgePoint.leg.kind!=='footway')return 'T02';
     if(contains(q,xin.clubRing))return 'L20';
     if(contains(q,gui.side.ring))return 'L21';
     const sites=[...data.edits.shops,...newSites];
     const shop=sites.find(b=>contains(q,b.ring))||sites
       .filter(b=>d2(q,b.center)<Math.min(6.5,16/scale)).sort((a,b)=>d2(q,a.center)-d2(q,b.center))[0];
     if(shop)return shop.id;
     if(data.grounds.some(([k,poly])=>k==='basketball'&&contains(q,poly[0])))return 'S02';
     const pitch=data.edits.pitches.find(p=>contains(q,p.ring));
     if(pitch)return pitch.id;
     const sport=sportAt(q);if(sport)return sport;
     const b=data.buildings.find(b=>places[b.id]&&b.rings.some(r=>contains(q,r[0])&&!r.slice(1).some(h=>contains(q,h))));
     if(b)return b.id==='A14'?'A12':b.id;
     const areas=Object.values(places).filter(p=>!p.b).sort((a,b)=>d2(q,a.label)-d2(q,b.label));
     return d2(q,areas[0].label)<Math.max(13,15/scale)?areas[0].id:null;
   }
   return engine.pick(camera,x/W*2-1,1-y/H*2)
 }
 for(const el of [canvas,flat]){
  el.addEventListener('pointerdown',e=>{
   if(e.button!==0&&e.pointerType==='mouse')return;
   if(active==='tour')ui.stopTour();
   if(!fingers.size)press={x:e.clientX,y:e.clientY,valid:true};else if(press)press.valid=false;
   fingers.set(e.pointerId,[e.clientX,e.clientY]);
   if(active||plan)el.setPointerCapture(e.pointerId);
   transition=null;
  });
  el.addEventListener('pointermove',e=>{
   const old=fingers.get(e.pointerId);
   if(!old){if(e.pointerType==='mouse'&&!active&&!e.buttons)el.classList.toggle('hover',!!hit(e.clientX,e.clientY));return}
   const pt=[e.clientX,e.clientY],[dx,dy]=screenAxes(pt[0]-old[0],pt[1]-old[1]);
   if(press&&Math.hypot(pt[0]-press.x,pt[1]-press.y)>5)press.valid=false;
   if(active==='walk'||active==='journey'){
     const sensitivity=e.pointerType==='touch'?clamp(3.95/Math.max(1,W),.0052,.009):.0046;
     if(seated)lookAround(seated,dx*sensitivity,-dy*sensitivity*.82,third);
     else {
       if(active==='walk')manualTurn(dx*sensitivity);else yawOffset+=dx*.004;
       pitch=clamp(pitch-dy*sensitivity*.82,bike&&!third?-.796:-1.19,1.09)
     }
     dirty()
   }else if(plan){
     if(fingers.size===1){
       mapCenter[0]-=dx/scale;mapCenter[1]+=dy/scale;
       mapCenter[0]=clamp(mapCenter[0],-520,520);mapCenter[1]=clamp(mapCenter[1],-430,440)
     }else{
       const other=[...fingers.entries()].find(([k,v])=>k!==e.pointerId)[1];
       zoom(d2(pt,other)/Math.max(.1,d2(old,other)))
     }
     dirty()
   }
   fingers.set(e.pointerId,pt)
  });
  el.addEventListener('pointerup',e=>{
    fingers.delete(e.pointerId);
    if(press?.valid&&!active&&Math.hypot(e.clientX-press.x,e.clientY-press.y)<6)ui.select(hit(e.clientX,e.clientY));
    press=null
  });
  for(const event of ['pointercancel','lostpointercapture'])el.addEventListener(event,e=>{
    fingers.delete(e.pointerId);press=null
  });
  el.addEventListener('wheel',e=>{
    if(plan){e.preventDefault();zoom(Math.exp(clamp(-e.deltaY*.0015,-.42,.42)))}
    else if(active==='walk'){e.preventDefault();wheelMotion=clamp(wheelMotion-e.deltaY*.008,-2,2);dirty()}
  },{passive:false})
 }
 const pad=ui.pad,nub=pad.querySelector('span');
 let padPointer=null,padX=0,padY=0,padRadius=0;
 // Browser chrome can change the viewport height without a rotation.
 function measurePad(){
   const r=pad.getBoundingClientRect();
   padRadius=r.width*.30;padX=r.left+r.width/2;padY=r.top+r.height/2
 }
 function stick(e){
   const next=stickAxes(...screenAxes(e.clientX-padX,e.clientY-padY),padRadius);
   if((joy[0]||joy[1])&&!next[0]&&!next[1])steeringInput.release();
   joy=next;wake();
   nub.style.transform='translate('+joy[0]*padRadius+'px,'+joy[1]*padRadius+'px)';dirty()
 }
 pad.addEventListener('pointerdown',e=>{
   if(padPointer!=null||e.button!==0)return;
   measurePad();
   // The visible centre is the only origin, even after a slightly
   // off-centre landing. Touching the thumb cap alone is a neutral input.
   padPointer=e.pointerId;pad.setPointerCapture(e.pointerId);
   if(Math.hypot(e.clientX-padX,e.clientY-padY)>padRadius*.55)stick(e)
 });
 pad.addEventListener('pointermove',e=>{if(padPointer===e.pointerId&&pad.hasPointerCapture(e.pointerId))stick(e)});
 function releaseStick(e){
   if(padPointer!==e.pointerId)return;
   padPointer=null;joy=[0,0];outer.reset();stickRun=false;steeringInput.release();nub.style.transform='';dirty()
 }
 for(const event of ['pointerup','pointercancel','lostpointercapture'])pad.addEventListener(event,releaseStick);
 window.addEventListener('keydown',e=>{
  if(!['walk','journey'].includes(active)||document.querySelector('dialog[open]')||e.target.matches('select,input,textarea')||e.isComposing||e.metaKey||e.ctrlKey||e.altKey)return;
  if(e.code==='KeyV'||e.code==='KeyR'&&active==='walk'){
    e.preventDefault();if(!e.repeat)(e.code==='KeyV'?changeView:changePace)();return
  }
  if(active!=='walk')return;
  if(e.code==='KeyB'){e.preventDefault();if(!e.repeat)action('cycle');return}
  if(bike&&e.code==='Space'){
    e.preventDefault();brakes.add(e.code);wake();return
  }
  const kind=actionKey(e.code);
  if(kind){
    e.preventDefault();if(!e.repeat)action(kind,e.code==='Digit1'||e.code==='Numpad1');return
  }
  if(!moveKeys.includes(e.code)&&e.code!=='ShiftLeft'&&e.code!=='ShiftRight')return;
  e.preventDefault();
  if(e.repeat)return;
  keys.view(third&&!bike&&!seated,e.timeStamp);
  if(seated&&['KeyW','KeyS','ArrowUp','ArrowDown'].includes(e.code))seated.leaving=true;
  keys.change(e.code,true,e.timeStamp);
  if(moveKeys.includes(e.code)){wheelMotion=0;steeringInput.turn()}
  wake()
 });
 window.addEventListener('keyup',e=>{
   if(brakes.delete(e.code)){dirty();return}
   if(!moveKeys.includes(e.code)&&e.code!=='ShiftLeft'&&e.code!=='ShiftRight')return;
   keys.change(e.code,false,e.timeStamp);
   if(!joy.some(Boolean)&&!keys.moving)steeringInput.release();
   dirty()
 });
 function releaseInputs(){
   brakes.clear();if(bike)brakeToRest(bike);
   if(padPointer!=null&&pad.hasPointerCapture(padPointer))pad.releasePointerCapture(padPointer);
   padPointer=null;keys.reset();steeringInput.reset();outer.reset();stickRun=false;joy=[0,0];wheelMotion=0;press=null;fingers.clear();nub.style.transform='';dirty()}
 window.addEventListener('blur',releaseInputs);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)releaseInputs()});
 controls.addEventListener('start',()=>{transition=null;if(active==='tour')ui.stopTour()});
 controls.addEventListener('change',()=>{if(!active&&controls.enabled){
   const t=controls.target,rx=clamp(t.x,-465,449)-t.x,rz=clamp(t.z,-456,450)-t.z;
   camera.position.x+=rx;camera.position.z+=rz;t.x+=rx;t.z+=rz;
   frameOverview(camera,t);
 }dirty()});
 function state(){
   if(plan)return ['m',...mapCenter,scale];
   if(seated)return ['w',position[0],position[1],seated.startYaw,seated.startPitch,Number(third),Number(running),...position.slice(2)];
   if(bike)return ['r',...bike.bikePoint,bike.yaw,pitch,Number(third),Number(running),0,bike.look,bike.type];
   if(active==='walk'||active==='journey')return ['w',position[0],position[1],theta,pitch,Number(third),Number(running),...(position[2]?[position[2]]:[])];
   return ['b',...camera.position.toArray(),...controls.target.toArray()]
 }
 function restore(arr){
   const [type,...payload]=arr,number=payload.map(Number);if(!number.every(x=>Number.isFinite(x)&&Math.abs(x)<=3000))return false;
   if(type==='m'&&number.length===3&&number[2]>0){togglePlan(true);mapCenter=number.slice(0,2);scale=clamp(number[2],base*.5,base*14);dirty();return true}
   if(type==='b'&&number.length===6&&number[1]>0&&engine){
     const pos=new T.Vector3(...number.slice(0,3)),target=new T.Vector3(...number.slice(3));transition=null;setOrbit(pos,target);return true
   }
   if(type==='r'&&engine&&[6,9].includes(number.length)&&number.slice(4,6).every(v=>v===0||v===1)){
     const [x,y,yaw,tilt,chase,fast,layer=0,look=0,color=0]=number;
     const p=[x,y];
     if(layer||!Number.isInteger(color)||fleetColors[color]===undefined||!canRide(p,yaw))return false;
     ui.resumeWalk();clearSeat();releaseInputs();pose.reset();
     const restored=mountBike(p,wrap(yaw),null,true);
     if(!restored.bike)return false;
     bike=restored.bike;bike.type=color;bike.look=wrap(look);
     position=p;theta=bike.yaw+bike.look;pitch=clamp(tilt,-1.19,1.09);
     third=!!avatar&&!!chase;walkingPace=false;running=!!fast;
     keys.view(false,performance.now());lastLens=null;avatar?.hide();aimWalk();dirty();return true
   }
   const layer=number[6];
   const saved=layer===1?surface(number.slice(0,2)):layer===secondLayer||layer===pavementLayer||layer===standLayer||dormLayer(layer)||libLayer(layer)?[number[0],number[1],layer]:number.slice(0,2);
   if(type==='w'&&[4,6,7].includes(number.length)&&number.slice(4,6).every(n=>n===1||n===0)&&
      (number.length<7||[0,1,pavementLayer,standLayer,secondLayer].includes(layer)||dormLayer(layer)||libLayer(layer))&&canWalk(saved)&&engine){
     third=!!avatar&&number[4]!==0;running=!!number[5];
     ui.resumeWalk();clearSeat();position=saved;steeringInput.reset();avatar?.hide();theta=number[2];pitch=clamp(number[3],-1.19,1.09);aimWalk();dirty();return true
   }
   return false
 }
 function clock(n){clockMode=n;setLaneLight(n,active==='walk'?position:null);engine?.setTime(n);dirty()}
 function pins(n){showPins=n;dirty()}
 // Three restores its renderer, but an idle view has no animation loop to
 // draw the first frame. Restore lighting, shadow maps and that frame here.
 if(engine){
   const lost=e=>{
     e?.preventDefault();interrupted=true;releaseInputs();
     flat.hidden=false;ui.recovering(!plan)
   };
   canvas.addEventListener('webglcontextlost',lost);
   canvas.addEventListener('webglcontextrestored',()=>{
     interrupted=false;releaseInputs();ui.recovering(false);flat.hidden=!plan;
     last=performance.now();engine.setTime(clockMode);
     engine.renderer.setDrawingBufferSize(W,H,ratio);dirty()
   });
   if(engine.renderer.getContext().isContextLost())lost()
 }
 resize();window.addEventListener('resize',resize);
 new ResizeObserver(()=>{cssShift()}).observe(document.querySelector('#left'));
 shot('main',true);togglePlan(!engine);dirty();
 return{dirty,resize,releaseInputs,cssShift,orient,zoom,shot,showPlace,route,fitRoute,walk,tour,leave,restart,pause,speed,changeView,changePace,action,clock,pins,togglePlan,state,restore,photo,get plan(){return plan},get can3D(){return!!engine},get hasFigure(){return !!avatar},get active(){return active},get pose(){return poseName},get time(){return clockMode}}
}
