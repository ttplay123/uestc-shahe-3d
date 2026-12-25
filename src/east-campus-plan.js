import {medicalSite,medicalLevel,medStone,plinth} from './medical-plan.js';
export {medStone} from './medical-plan.js';
import {serviceEnd} from './software-plan.js';
import {memorial,plazaTrees,plazaLevel} from './memorial-plan.js';
import {sector,rectUV,uvPoly} from './sector.js';
import {grid,site,offset} from './north-grid.js';

export const district=sector();
const {row,park,light,garden,fence,door,stair,bench,ball,box,mark,roads,grass,slabs,tile,brick,concrete,path,line,crossing,carriage}=district;
const left=-Math.PI/2,right=Math.PI/2;
const yellow='#d7b358';
const lane=(w,...points)=>path('asphalt',w,...points);
const foot=(w,...points)=>path('slabs',w,...points);
const area=(list,...boxes)=>list.push(...boxes.map(b=>rectUV(...b)));

// 01. The side door and the illuminated name on the entrance hall are
// on the long side facing the inter-building road. Retain the main doors
// of the academic exchange centre facing the library.
export const firstLong=door('A54','第一教学楼',grid(201.31,-252.08,Math.PI),5.589,.679,5,5.16,1.851,0,'gold',4.471);
export const firstSide=door('A54','一教侧门',grid(253.26,-244.28,Math.PI),5.66,.617,4,2.07,1.59,0,'side',3.06);
for(const s of [-1,1])box(firstSide.f,2.491*s,.334,.749,.799);
// A stone-clad reveal surrounds the inset doors. The plate at the head
// is continuous, but the side returns stop at the stair landing.
export const firstFace=grid(239.4,-243.68,Math.PI+.00352);
export const firstWalls=[[-22.67,-16.003],[-11.719,22.734]];
// The glass is 124 mm inside the stone. Its sill projects 116 mm,
// so the collision extent relative to each pane is 240 mm.
export const firstCurtains=[[[-17.614,.972]],Array.from({length:7},(_,i)=>[-9.64+i*4.875,3.035])];
export const paneSetback=.124;
for(const [l,r] of firstWalls)box(firstFace,(l+r)/2,-.362,r-l,.742);
export const sideRamp=grid(258.93,-242.26);
box(sideRamp,0,-.627,5.91,.096);box(sideRamp,0,.617,5.91,.096);
export const firstStops=[
 [[280.4,-224.9],[280.4,-235.43]],
 [[262.09,-246.1],[278.09,-246.1]],
 [[338.24,-143.63],[345.79,-143.63]]
];
// The pedestrian lane and the vehicle lane share a stop line. The
// readers, shelter posts and the guard cabin have separate footprints.
export const hospital=grid(280.4,-230.165,left);
export const gateParts={
 readers:[-2.54,-1.25,.04].map(x=>offset(hospital,x,.117)),
 booth:offset(hospital,-3.835,-.177),
 sorting:offset(hospital,-7.643,3.557),
 canopy:offset(hospital,-1.25,.117),
 shelter:{...offset(hospital,-5.943,2.148),width:.79,depth:.76}
};
const unavailable={name:'通行提示',message:'前方是校医院，暂未开放',priority:true};
export function hospitalNotice(p){
 const [x,z]=hospital.local(p);
 return x>=-5.58&&x<=5.6&&z>-.46&&z<5.74?unavailable:null
}
fence(firstStops[0],'checkpoint',1.58);
for(const edge of firstStops.slice(1))fence(edge,'sliding',1.61);
box(gateParts.booth,0,.064,1.94,2.33);
box(gateParts.sorting,0,0,1.737,.607);
garden(277.464,-235.932,277.373,-245.586,1.179,.253);
for(const r of gateParts.readers)box(r,0,0,.305,1.154);
for(const f of [gateParts.shelter,gateParts.canopy]){
 for(const x of [-1.33,1.33])for(const z of [-1.33,1.33])
   box(f,x*(f.width||1),z*(f.depth||1),.061,.061)
}
box(gateParts.shelter,0,-.638,1.81,.64);
box(hospital,4.928,0,.533,.53);
box(hospital,2.51,0,4.19,.365);
fence([[280.4,-224.9],[281.8,-222.1]],'upright',1.86);
fence([[338.24,-143.63],[338.24,-153.62]],'upright',1.79);
fence([[335.41,-131.21],[335.41,-142.19],[338.24,-142.19]],'dark',2.04);
ball(262.7,-238.36,.151,'hydrant');ball(330.12,-89.12,.167,'hydrant');
ball(336.48,-130.21,.142,'hydrant');
area(roads,[264.98,-235.18,309.44,-230.49],[268.78,-246.36,275.61,-232.94]);
lane(7.33,[271.67,-232.84],[272.63,-224.62],[273.86,-213],[274.45,-196],[272.25,-181],[267.51,-165],[264.13,-151],[263.98,-132],[265.96,-118],[270.57,-96.44]);
area(slabs,[240,-241.37,279.97,-236.17],[253,-245.51,265.51,-237.65],[265,-246.31,278.38,-235.59],
 [262,-232.44,281.04,-185.11],[276.7,-230.76,281.73,-222.36],[280.71,-230.83,290.51,-227.33],[260.3,-216.84,275.62,-158.64],[187.33,-254.12,218.11,-236.19]);
area(grass,[281.04,-230.49,308.99,-220.14],[217.04,-246.02,277.93,-235.27],[258.71,-281.86,277.49,-246.23],[261,-229.44,282.84,-165.35]);
row(265,-249,264.82,-273.44,5);row(245.04,-241.02,223.13,-240.61,4,2.42,11.73);row(268.11,-219,268.07,-185,6,2.54,12,'ginkgo');
row(279.25,-218.93,279.36,-189.08,5,2.46,10.93,'ginkgo');
park(277.74,-227.51,277.74,-226.445,2,-.06);
park(283.15,-228.57,287.71,-228.57,6,1.514);
park(249.13,-239.48,258.42,-239.51,11,1.438);
for(const v of [-214,-202,-194])park(267.91,v-1.43,267.91,v+1.43,4,.06);
line(260,-232.76,276.76,-232.76,.097,yellow,3);
for(const [u,v,U,V] of [[200,-184.71,201.95,-180.45],[203.87,-184.71,205.82,-180.45],
 [239.72,-224.67,241.02,-221.87],[242.09,-224.67,243.39,-221.87],[244.22,-224.67,245.57,-221.87]])line(u,v,U,V,.096,yellow);

// 02. The middle of the plaza is intentionally open. Curved columns
// stand on the building side of the bend rather than on the cycle lane.
export const yifuCurve=[[273.72,-115],[270.65,-124.52],[269.26,-131.65],[268.71,-138.34],[268.58,-144.49],
 [268.98,-150.68],[270.33,-157.95],[272.72,-165.43]];
export const yifu=door('A41','逸夫楼',grid(268.15,-141.29,left),11.42,.392,3,2.184,1.075,0,'stone',8.71);
box(yifu.f,0,-.09,11.42,.47);
for(const s of [-1,1])box(yifu.f,s*(11.42-.45)/2,.13,.45,.291);
export const arcColumns=[];
for(const [i,[u,v]] of yifuCurve.entries()){
 const p=site(u-1.049,v);
 district.collision.disc(p,.474);arcColumns.push({u:u-1.049,v})
}
area(roads,[181.14,-167.89,191.86,-93.34],[155.34,-100.256,344.692,-92.61]);
area(slabs,[187.13,-166.29,267.17,-153.31],[188.7,-161,198.1,-95.26],
 [192,-109.16,266.61,-99.21],[254.41,-159.44,267.13,-100.83],[263.63,-121.39,274.51,-99.32]);
area(grass,[190.89,-165.42,275.62,-99.38],[178,-196,181.89,-99.13]);
// The two eastbound approaches are distinct. Route 2 turns into the
// narrow drive on the plaza side of the stone, route 5 follows Medicine.
roads.push(uvPoly([[186.38,-115.98],[267.65,-115.39],[267.65,-109.07],[186.38,-109.66]]));
area(slabs,[191.81,-119.92,265.34,-100.11]);
tile.push(uvPoly([[194,-154.8],[252,-154.8],[257,-151],[256,-118.01],[197,-118.43],[194,-121]]));
garden(201.459,-104.82,254.43,-104.49,2.97,.61);
garden(199.14,-117.16,253.03,-116.78,1.786,.56);
const {width:sw,depth:sd}=plinth;
district.rings.push([[-1,-1],[1,-1],[1,1],[-1,1]].map(([x,z])=>medStone.at(x*sw/2,z*sd/2)));
garden(200.39,-157.69,254.09,-157.69,1.872,.423);
row(207.18,-101.88,254.71,-101.58,8,3.63,13.19,'evergreen',3.82);
row(201.39,-119.71,249.31,-119.36,8,3.72,13.34,'evergreen',3.5);
row(197.98,-157.37,251.72,-157.37,9,3.57,13.11,'plane',3.06);
row(193.94,-175,194.14,-162.45,3);
row(178.87,-166,179.33,-104.35,9,4.01,13.67,'plane',3.04);
for(const u of [158.65,165.57,172.79])row(u,-124,u,-104.69,4,2.922,10.8,'plane');
park(193.081,-146.13,193.081,-140.99,7,.09);park(193.08,-137.37,193.08,-129.93,9,.127);
park(193.08,-122.59,193.08,-118.76,5,.09);
for(const x of [209,221,233,245])bench(x,-107.08+(x-201)*.0062,.0062,2.784);
for(const v of [-119,-123,-148,-153.1])bench(256.99,v,left,2.311);
for(let i=0;i<13;i++)if(i!==5)ball(195.04,-152.07+i*2.792,.22);
mark(260.81,-107.38,1.053,3.831);
box(yifu.f,-4.15,1.345,.829,.482);mark(213.17,-246.76,5.179,.314,-.04);
mark(220.709,23.12,7.649,2.147);
for(const tree of plazaTrees)box(tree,0,0,1.812,1.812);
light(192.61,-160.04,192.61,-119.28,4,right);
row(194.35,-101.64,194.35,-101.64,1,3.433,12.872,'evergreen',3.68);
carriage(186.36,-159.64,186.36,-118.22,10.38);
line(186.36,-116.7,186.36,-101.25,.121,yellow,5.37);
line(186.36,-101.16,191.56,-101.16,.227);
line(180.98,-91.64,186.31,-91.64,.22);
carriage(193.32,-96.42,262.39,-96.42,7.51);
carriage(276.06,-96.42,337.62,-96.42,7.51);

// 03. A low plinth and three oblique stone leaves on one side of the bus
// road, the Information & Software building behind the opposite verge.
export const medicine=medicalSite(district);
export const softLobby=door('A22','信软大厦',grid(224.58,1.931),9.33,.593,4,2.59,1.686,1.644,'school',6.813);
export const annexLobby=door('A19','信软大厦附楼',grid(294.46,6.26),7.31,.32,2,1.527,.857,.921,'side',4.11);
box(serviceEnd,0,1.61,6.317,3.29);
// Low hedges stop at the door approaches, with lawn at either end.
for(const [x,x1,z] of [[204.2,216.45,2.46],[232.54,245.25,2.46],[256.3,265.8,2.46],
 [268.1,288.92,3.613],[301,312,3.692]])garden(x,z,x1,z,1.066,.536,false,false);
garden(199.094,13.17,199.091,19.664,.916,.518,false,false);
garden(199.11,5.547,199.096,9.457,.916,.518,false,false);
garden(218.67,-85.51,222.87,-85.51,1.32,.787);
area(roads,[180.97,-96.66,191.61,104.811],[186.21,-23.732,341.956,-15.32],
 [338.98,-143.63,344.731,-19.23]);
area(grass,[190.93,-92.78,338.98,-20.09],[173,-96.94,182.42,97],[191.26,-15.42,312.01,79.31],[311.61,-15.42,337.61,33.43],
 [312.62,-153.79,345.96,-89.99],[268.9,-234.11,342.92,-106.41]);
area(slabs,[191.46,-92.75,196.147,-23.01],[191.55,-92.74,216.41,-62.33],
 [215.37,-92.79,226.17,-82.94],[210.61,-92.86,262.3,-89.68],
 [225.86,-83.89,274.2,-79.76],[191.39,-21.28,337.64,-12.73],
 [218.15,-14.21,231.67,5.1],[246.6,-14.05,254.61,4.83],[290.12,-14.51,299.99,6.93],
 [316.38,-15.31,344.67,-3.39],[337.57,-143.63,345.37,-18.65],
 [275.26,-105.18,340.99,-100.099],[273.04,-92.83,339.73,-89.24]);
foot(2.479,[226,-56],[296,-56],[326,-41]);
foot(3.121,[193.27,-32.75],[193.27,-21.43],[198,-15],[205.36,-15]);
for(const [u,v,U,V,n] of [[227,-86.4,260,-86.4,6],[178,-88,178,-43,7],[193.16,-64,193.16,-45,4],
 [181,-12.69,181,36,7],[195,-9,195,30,7],[197.7,-40.32,231,-40.32,6],[221.83,-26.57,233.6,-26.57,3],
 [239.9,-43.01,309,-43.01,10],[318.21,-28.2,333.1,-28.2,3],[207,-2,215,-2,3],[233.68,.1,242.62,.1,3],
 [271,-3,285,-3,3]])row(u,v,U,V,n,3.09,11.843,'evergreen',2.749);
// Keep the full centre line of each crossing open.
for(const u of [197,204.5,212,219.5,229.66,234.5,242,254.2,259.31,264.5,272,279.5,287,299.11,304.2,310.24,317])
 row(u,-10.3,u,-10.3,1,3.23,12.18,'plane');
row(234.62,-51.98,306.42,-51.98,9,3.96,13.77,'plane');
light(192.74,-72.38,192.74,-35.34,3,left);
for(const u of [201.66,216.12,240.05,259.25,278.44,301.117,316.83])light(u,-12.16,u,-12.16,1,0);
row(193.22,-90.41,193.22,-90.41,1,3.28,12.05,'evergreen',3.49);
row(193.17,-82.29,193.17,-82.29,1,3.18,11.82,'evergreen',3.46);
row(200.94,-91.13,217.49,-91.13,3,3.19,12.77,'evergreen',3.64);
park(192.94,-88.92,192.94,-84.35,6,.023);
park(193.11,-72.25,193.11,-66.13,8,.086);
park(198.18,-62.03,198.18,-57.26,6,.047);
for(const [u,U] of [[202.39,204.54],[210.38,211.17],[213.41,215.98],[219,225.4]])
 park(u,-90.91,U,-90.91,1+Math.round((U-u)/.735),1.5);
for(const u of [241.18,263.43,288.09,312.21])park(u-2.874,-13.99,u+2.874,-13.99,7,1.481);
garden(198.08,-63.48,198.081,-44.16,1.425,.718);
// Walk behind the red letters and around the three stone leaves.
box(memorial,-.74,-.712,7.79,2.252);
box(memorial,2.553,.275,4.101,2.263);
box(memorial,0,2.808,7.962,.474);
area(concrete,[194.19,-38.51,220.13,-23.58],[235.08,-41.65,322.09,-23.51],[333.84,-21.034,345.45,-8.42]);
export const buses=[1,3,4,5,7].map((slot,i)=>{
 const f=grid(242.11+slot*8.35,-33.32,Math.PI/2+(i%2?.049:-.037));
 box(f,0,0,10.81,2.637);return f
});
for(let i=0;i<=10;i++)line(238+i*8.35,-40.74,238+i*8.35,-26.351,.124);
for(const v of [-40.74,-26.351])line(238,v,321.5,v,.123);
carriage(195.33,-19.49,335.03,-19.49,8.221);
// Videos 3 and 6.2 show a T facing the raised memorial, followed
// by the offset coach lane. Don't paint across either intersection.
carriage(186.31,-86.74,186.31,-46.63,10.54);
line(186.31,-46.51,186.31,-36.47,.121,yellow);
line(186.31,-36.47,191.34,-36.47,.258);
line(179.91,-34.53,179.91,-29.83,.269);
export const avenueBin=grid(171.96,-35.73,Math.PI);
box(avenueBin,0,0,1.29,.492);
for(const v of [-36.51,-23.16])row(120.51,v,175.68,v+.18,8,3.955,14.31,'ginkgo',3.52);
light(131.27,-36.61,165.15,-36.50,3);
garden(162.03,-39.781,176.98,-39.731,1.632,.449,false,false);
carriage(186.31,-12.82,186.31,87.549,10.44);
crossing(194.49,-19.5,9,3.391,Math.PI/2);
mark(338.44,-7.249,12.441,7.019);mark(340.89,-14.229,4.43,5.849);
mark(337.01,-14.581,2.03,6.991);
fence([[339.49,-11.96],[345.71,-11.96],[345.71,-19.34]],'dark',1.987);

// 04. Retain an uninterrupted cycling lane along the metal fence.
export const teaching3=door('A26','第三教学楼',grid(299.99,-82.943),8.77,.447,3,2.399,1.387,1.132,'stone',5.81);
for(const s of [-1,1])box(teaching3.f,s*3.708,1.131,.612,.552);
export const screenBays=[5.871,10.137];
box(teaching3.f,8.004,-.276,8.016,1.396);
export const thirdSide=door('A26','三教侧门',grid(320.98,-82.39),4.08,.449,3,2.29,1.115,0,'side',3.121);
area(slabs,[289.141,-90.98,335.69,-81.27],[269.48,-89.96,277.34,-83.043]);
garden(345.21,-25,345.182,-141.913,.729,.384,true);
row(335.78,-29.13,335.78,-90.16,10,2.74,11.08,'plane');
row(336.574,-106.15,336.57,-126.4,4,2.485,10.22);
row(278,-102.82,325,-102.82,8,2.911,12.63,'ginkgo');
row(282.01,-85.142,293.747,-85.142,3,2.54,10.15);row(306.65,-85.16,314.995,-85.16,3);
row(329.81,-83.262,331.29,-87.698,2,2.238,9.64);
park(322.98,-86.41,327.624,-86.41,6,1.431);park(290.03,-87.52,293.78,-87.52,5,1.461);
light(337.67,-126.52,337.67,-105.14,2,left);light(337.28,-90.31,337.28,-25.3,5,left);
mark(330.91,-137.41,5.419,3.353);mark(327.75,-134.73,3.13,2.018);mark(336.71,-140.29,2.51,3.12);
fence([[325.77,-139.91],[325.77,-132.91],[331.04,-132.91]],'dark',1.284);
// The white edge line follows both bends at the T, including the drains.

// 06A. White housing with a switchback stair, a short lawn cut-through,
// then the street shops. This avoids the old empty green rectangle.
export const hotelWindows=grid(232.919,22.017,Math.PI+.00391);
box(hotelWindows,0,.291,58.68,.437);
export const whiteFront=grid(197.56,60.5,left);
box(whiteFront,0,-12.809,31.99,15.275);box(whiteFront,-5.33,-2.581,21.31,5.161);
box(whiteFront,10.665,-2.643,10.651,5.115);
export const frontageBays=[];
function bays(id,f,l,r,n,floors,w=1.92,h=1.91,skip=[]){
 for(let i=0;i<n;i++){
   const x=l+(r-l)*i/(n-1);
   for(let j=0;j<floors;j++){
     if(j===0&&skip.includes(i))continue;
     frontageBays.push({id,f,x,y:1.978+j*(id==='A54'?3.883:3.442),w,h,ground:j===0})
   }
 }
}
bays('A67',whiteFront,-14.25,3.36,6,3,1.788,1.652,[1,4]);
bays('A67',offset(whiteFront,-15.997,-10.227,-Math.PI/2),-8.02,8.1,5,3,1.426,1.572,[1]);
bays('A67',offset(whiteFront,0,-20.446,Math.PI),-14.27,14.28,9,3,1.67,1.832);
bays('A67',offset(whiteFront,15.997,-12.809,Math.PI/2),-5.403,5.415,4,3,1.31,1.544);
bays('A54',firstFace,-19.34,20.37,12,4,1.663,2.24,Array.from({length:12},(_,i)=>i));
for(const [entry,depth] of [[softLobby,3.12],[annexLobby,.739],[teaching3,1.76],[thirdSide,1.255],[firstSide,.46]]){
 entry.depth=depth;box(entry.f,0,-depth/2,entry.w,depth)
}
area(slabs,[190.52,40.301,202.955,79.04],[191.45,-18.7,196.94,43.6],[196.641,9.81,203.561,12.925]);
foot(2.446,[191.33,35.18],[198.9,35.18],[207.091,32.12],[220.95,32.12],[220.95,23.814]);
row(179.19,-23,179.19,85.67,15,3.061,12.3,'plane',3.059);
row(193.79,37.41,193.74,74.42,6,3.27,11.771,'plane');
row(111.4,87.3,170.21,87.32,8,3.49,12.69);row(85,51.84,85,83,5,3.65,13.27);
row(164,44.44,164,74,5,3.921,12.441);row(232.41,37.188,232.41,52.164,3);
garden(194.73,58,194.75,75.67,1.19,.74);for(const [a,b] of [[13.82,18.03],[22.1,42.11],[46.37,62]])garden(178.686,a,178.664,b,1.27,.65);
for(const v of [-49,-9,19,68])park(192.963,v-2.683,192.963,v+2.683,6,.15);
light(192.32,.8,192.32,78.63,6,left);
// Groves in the spaces behind the frontages. Keep the plaza, vehicle
// bays and the path from the annex to the white wing free of trunks.
for(const u of [204,211,218,225,241,248,255,262,269,276,283,290,297,304]){
 row(u,42.28+(u%3)*1.341,u+1.12,75.99,6,3.82,13.412,'plane',2.03);
}
for(const v of [26.83,37.06])row(213.21,v,308.51,v,16,3.19,12.783,'evergreen');
for(const v of [-49.1,-61.33])row(224.9,v,325.33,v,16,3.427,13.03,'ginkgo',3.27);
for(const v of [-131.22,-140.74,-148.59,-183.45,-190.48,-196.11])row(300.3,v,334.16,v,6,3.68,13.179);
for(const v of [-227.14,-231.66])row(290.66,v,340.81,v,10,3.313,12.76,'plane');

export function regraded(p,foot=false){
 const [u,v]=sideRamp.local(p);
 if(Math.abs(u)<2.97&&Math.abs(v)<.67)return .617*(2.97-u)/5.94;
 return medicalLevel(p,foot)||plazaLevel(p,foot)
}
