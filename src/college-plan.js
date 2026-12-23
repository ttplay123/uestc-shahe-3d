import {grid,offset,span,site} from './north-grid.js';
import {sector,rectUV,uvPoly} from './sector.js';

export const quad=sector();
const {slabs,tile,roads,grass,path,garden,box,door,mark,row,light,park}=quad;
const plaza=(x,z,X,Z)=>tile.push(rectUV(x,z,X,Z));
const flags=(...args)=>slabs.push(rectUV(...args));
const pathOf=(w,...pts)=>path('slabs',w,...pts);
const across=-.00779;
export const softwareEnd=span(site(11.49,25.89),site(11.58,44.86));
export const fieldDoor=grid(-9.124,45.057,Math.PI+across);
export const institute=grid(-8.615,25.945,across);
export const fourthFace=span(site(-62.94,-14.48),site(-25.92,-14.11));
// Recessed ground-floor panes share their collision and glazing layout.
export const fourthPanes=[-16.452,-8.242,-4.123,0,3.899,10.965,14.394].map((x,i)=>({
  f:offset(fourthFace,x,.103),w:i===4?1.191:2.393
}));
for(const x of [-42.304,-39.255,-36.119,-32.997,-29.641,-24.826]){
 fourthPanes.push({f:grid(x,5.296,Math.PI-.0051),w:x===-29.641||x===-24.826?1.217:1.891})
}
export const teachingEntries=[-11.929,fourthFace.len*2/9].map(x=>offset(fourthFace,x,.156));
export const back=grid(-27.421,5.203,Math.PI-.0051);
export const linkAxis=span(site(-46.751,5.057),site(-46.721,14.23));
export const westEntry=grid(-41.08,45.336,Math.PI+across);
// There are two large porticos on opposite long elevations. The high
// inscription wraps onto the end wall, which carries windows only.
function portal(key,name,f,w,h,n,toe,run,g,style='side'){
 const d=door(key,name,f,w,h,n,toe,run,0,style,g);
 d.custom=true;return d
}
portal('A27','科技实验大楼',fieldDoor,9.329,.424,3,5.634,1.394,5.22,'school');
portal('A27','信息与软件工程学院',institute,9.799,.605,4,8.617,2.318,6.182);
portal('A27','科技实验大楼侧门',westEntry,2.54,.106,1,.976,.377,1.85);
for(const [i,f] of teachingEntries.entries()){
 portal('A33','第四教学楼',f,3.213,.263,2,3.42,.552,2.041,i?'side':'school')
}
portal('A33','第四教学楼内院侧门',back,2.87,.343,2,3.09,.599,2.219);
for(const s of [-1,1]){
 box(fieldDoor,s*5.913,2.082,1.073,4.184);
 for(const z of [1.401,4.69])box(institute,s*5.479,z,.817,.817)
}
box(softwareEnd,0,.594,18.974,1.21);
box(institute,0,.018,15.211,.571);box(fieldDoor,0,.041,12.966,.463);
for(let i=0;i<=9;i++)box(fourthFace,(i/9-.5)*fourthFace.len,2.723,.394,.478);
for(const [x,w] of [[-5.061,10.49],[14.49,6.073]])box(fourthFace,x,3.441,w,.822);
// A29 is the elevated link between the halls. The original footprint
// obscured both the crossing passage and the row of bikes beyond it.
for(const x of [-48.364,-44.967])for(const v of [5.392,13.855])mark(x,v,.51,.48);
for(const u of [-43.749,-40.473,-37.206,-33.94,-30.67,-24.14])mark(u,7.19,.403,.392);
export const cooling=[-23.127,-22.243].flatMap(u=>[3.516,4.597].map(v=>grid(u,v,Math.PI)));
for(const f of cooling)box(f,0,0,.926,1.016);
export const palms=[-17.21,-.16].map(u=>grid(u,19.093));
for(const f of palms)box(f,0,0,5.394,3.987);
const soil=(...args)=>grass.push(rectUV(...args));
soil(-74.56,-25.176,19.36,53.72);soil(25.27,-23.51,46.354,52.63);
tile.push(uvPoly([[-41.1,5.35],[-23.45,5.2],[-23.31,-2.42],[-20.4,-2.49],[-18.4,-4.11],[1.83,-3.46],[11,-5.65],[16.6,-6.8],[18,4.4],[16.99,12],[11.31,16.4],[10.72,25.86],[-41.29,26.15]]));
plaza(-41.44,6.55,12.341,26.26);
plaza(-65.123,5.016,-40.91,14.52);
plaza(-22.46,22.01,10.88,26.436);
plaza(-17.22,44.811,-1.085,53.12);
plaza(-4.526,48.529,-1.122,52.08);
flags(-67.801,-22.226,-22.848,-13.79);
flags(-65.03,44.35,15.48,51.9);
flags(-64.983,3.49,-40.4,6.338);
flags(10.8,13.288,13.71,24.56);
flags(11.28,24.391,15.924,46.08);
flags(-22.08,-5.183,18.43,.61);
flags(15.89,-23.08,19.21,52.32);
flags(26.511,-24.39,31.23,54.477);
pathOf(6.443,[-76,9.18],[-63.71,9.664],[-43.34,9.526]);
pathOf(3.985,[-76.03,33.74],[-57.1,33.48]);
pathOf(3.256,[-19.354,-21.08],[-19.38,-4.225],[-17.098,-1.66]);
pathOf(2.364,[-19.1,-15],[-15.65,-14.85],[5.25,-14.45],[14.19,-12.91],[18.4,-12.94]);
pathOf(5.713,[11.96,-1.903],[22.18,-1.531]);
pathOf(7.421,[8.391,8.623],[23.873,6.219]);
pathOf(2.77,[-18.94,10.12],[-21.38,12.911],[-21.58,22.13]);
pathOf(2.326,[-41.036,45.18],[-41.04,55.846]);
for(const t of [
 [-40.22,15.49,-21.25,15.49], [3.194,22.46,10.41,22.46],[-69.24,-20.48,-66.51,-20.49],
 [-39.4,8.143,-30.917,8.143],[-65.17,6.18,-51.08,6.28],[-57.14,12.75,-49.24,12.56],
 [-17.43,-5.91,10.7,-5.96],[-17.67,-7.281,-17.67,-12.46],
 [14.986,29.19,14.986,42.67],[-59.73,46.67,-42.64,46.54],[-35.34,46.6,-16.695,46.6],
 [34.913,-21.82,34.913,-2.44],[34.936,5.51,34.936,37.81],[13.71,-17.52,13.71,-15.47],
 [-70.54,-1,-70.382,-19.01]
])garden(...t,1.238,.578);
for(const [u,v,U,V,n,r=2.914] of [
 [-36.8,19.45,-24.21,19.45,3,3.637],[4.21,20.5,9.65,20.5,2],
 [-14.23,-9.22,9.11,-8.96,4],[-69.4,14.71,-60.92,14.01,3],[-70.31,4.32,-67.65,4.2,2],
 [-60,51.67,-18.226,51.56,7,3.51],[.073,51.409,13.327,51.453,3,3.535],
 [-69.114,-23.112,14.374,-23.216,12],[-69.217,-37.542,45.144,-37.687,16],
 [-12.843,-17.86,10.886,-17.764,5],
 [31.251,-20.223,31.259,50.98,11],[15.109,-20.101,15.22,-9.73,3],
 [15.324,15.121,15.309,48.87,6],[-153.97,45.857,-94.395,45.368,9],
 [-71.891,44.213,-71.808,-20.568,11],[-69.253,21.135,-60.32,21.118,2],[-64.13,39.11,-64.526,26.55,3],
 [33.32,68.55,33.56,177.58,15],[15.2,70,15.23,160,12]
])row(u,v,U,V,n,r,11.66,'plane',2.783);
for(const [x,y,n,a=0] of [
 [-53.843,11.41,7],[-40.462,11.741,6],[-32.687,9.911,3],[-20.364,4.37,4,1],
 [-15.2,2.443,5],[-3.83,-2.151,9],[5.73,15.841,8],[12.39,18.566,6,1],[10.504,-3.573,5],
 [-49.383,48.817,7],[-33.74,48.426,6],[-23.44,48.412,5],[6.92,48.412,6],
 [-62.11,-19.964,8],[-46.18,-19.932,8],[-28.476,-19.911,8]
]){
 const d=(n-1)*.503;
 if(a)park(x,y-d,x,y+d,n,.09);
 else park(x-d,y,x+d,y,n,1.518)
}
export const receptacles=[[-70.604,-23.383],[15.671,-22.141],[31.51,-22.677],[32.292,-37.938]].map(([u,v])=>grid(u,v,v< -30?Math.PI:0));
for(const f of receptacles)box(f,0,0,2.251,.77);
light(-63.61,-23.008,12.71,-23.109,5,.11);
light(-60.189,50.798,-19.18,50.82,4,Math.PI);light(3.43,50.796,12.072,50.82,2,Math.PI);
light(-71.497,38.641,-71.508,-14.061,4,-Math.PI/2);
light(-37.67,14.4,5.416,14.491,3,1);
quad.line(18.836,-24.012,27.629,-24.012,.147);
quad.line(19.794,-19.652,19.794,-22.922,.117);
quad.line(18.75,-22.922,21.43,-22.922,.136);
export const speedHump=grid(-72.436,-31.175,Math.PI*.5);
roads.push(rectUV(-79.517,-35.307,-69.654,-26.418));
