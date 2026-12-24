import {plazaTrees} from './memorial-plan.js';
import {squareBeds,terrace,terraceLevel} from './garden-plan.js';
import {districts,districtBlocked} from './video-districts.js';
import {site,span,grid,frame,axis,gates,st,uv,stand} from './north-grid.js';
import {flank,laneLine,wallHedge,curbBins,noticeStrip} from './stand-layout.js';
import {east,eastRails} from './east-plan.js';
import {gymFace as gym} from './west-layout.js';
import {within,plateau,ramps,poolWall,pitchFence,fieldBlocked,frames} from './field-plan.js';
import {garageBlocked} from './garage-layout.js';
import {loopBlocked,bumpLanes} from './loop-layout.js';
import {data,d2} from './places.js';
import {spatialIndex} from './solids.js';

// Perimeter kerb coordinates are shared by the ground tessellation,
// planting and physical collision, including the square tree beds.
const ring=points=>points.map(p=>site(...p));
export const garden=terrace;
export const groves=squareBeds.map(b=>b.ring);
export const garageBorder=ring([[-174.47,-21.98],[-173.35,-21.98],[-173.13,3.38],[-174.23,3.38]]);
export const planters=[
 [[29.03,212.3],[40.54,212.09],[40.85,213.65],[29.03,213.89]],
 [[4.05,217.08],[2.88,219.28],[1.84,223.33],[1.96,226.47],[.26,226.47],[.22,222.83],[1.2,219.04],[2.81,216.38]],
 [[-162.3,-21.94],[-82.62,-22.16],[-80.7,-19.86],[-80.92,-15.27],[-163.12,-14.95]],
 [[30.85,130.17],[33.07,130.22],[33.17,148.94],[30.91,149.16]],
 [[125.12,180.18],[132.56,180.18],[132.56,188.39],[132.56,191.99],[132.56,195.1],[125.12,195.1]],
 [[127.83,198.86],[132.56,198.86],[132.56,201.74],[129.15,201.49],[127.78,200.69]],
 [[8.41,212.65],[26.01,212.44],[26.01,213.71],[8.41,213.92]]
].map(ring);
// The tree strip is beside the shop pavement. The triangular road
// markings across from it stay entirely on uninterrupted asphalt.
planters.push(garageBorder,ring([[27.48,177.17],[30.54,177.17],[30.91,199.15],
 [30.61,200.27],[29.97,200.83],[28.63,200.83],[28.43,200.11]]));
const verge=(x,z)=>gym.at(x,z);
planters.push([verge(-40.43,-57.61),verge(-39.52,-57.61),verge(-39.52,11.46),verge(-40.95,11.46)]);
// Low planting backing the blue booth on the print-shop side.
planters.push([[8.95,-.08],[12.38,-1.09],[12.38,2.86],[10.85,2.46],[8.95,2.46]]
 .map(p=>east.at(...p)));
planters.push([[-2.81,-.54],[2.81,-.54],[2.81,.54],[-2.81,.54]].map(p=>noticeStrip.at(...p)));
for(const d of districts)planters.push(...d.rings);
const fixtures=spatialIndex(10);
export const landBlocked=fixtures.blocked;
for(const p of [...groves,...planters])fixtures.polygon(p);

// Planting borders share their footprints with walking and map views.
// Keep a crossing in the tree strip at the print shop.
export const hedges=[
 [[-162.14,-21.54],[-83.28,-21.76],.673,.438,.126],
 [[-160.94,-16.04],[-83.52,-16.26],1.25,.686,.31],
 [[-173.91,-21.82],[-173.69,3.12],.864,.668,.068,true],
 [[-166.77,17.98],[-164.66,30.23],.78,.84],
 [[-158.1,42.2],[-86.11,41.75],.87,.571],
 [[-157.79,47.6],[-95.95,46.64],1.14,.921],
 [[-182.3,62],[-176.46,53.12],.823,.506],
 [[-197.01,203.06],[-153.26,219.46],.977,.57],
 [[-58.97,-83.71],[14.29,-83.83],.77,.479],
 [[30.24,-85.58],[39.02,-85.62],.811,.482],
 [[41.71,-80.71],[41.83,-51.61],.85,.641],
 [[-69.31,-83.47],[-69.7,-45.18],.77,.511],
 [[128.47,199.53],[131.95,199.53],.967,1.032],
 [[128.96,200.82],[131.82,201.13],.878,.965],
 [[130.85,188.21],[130.85,194.49],1.16,1.026],
 [[131.12,180.99],[131.12,187.09],1.19,.785],
 [[151.52,195.17],[164.2,195.16],1.26,.648,0,true],
 [[31.19,131.08],[31.29,148.61],.73,.46],
 [[32.543,131.21],[32.594,148.63],.56,.61],
 [[8.79,213.28],[25.62,213.07],.906,.736,.1],
 [[29.54,212.97],[39.97,212.91],.86,.672,0,true],
 [[29.61,177.62],[30.04,199.72],.88,.723],
 [[28.71,191.98],[29.01,199.98],.818,.608],
 [[2.91,217.86],[1.25,221.74],.718,.57],
 [[127.6,194.48],[127.64,180.77],.932,.525],
 [[1.25,221.8],[1.16,225.8],.718,.57]
].map(([a,b,w,h,y=0,flowers=false])=>({f:span(site(...a),site(...b)),w,h,y,flowers}));
hedges.push({f:span(verge(-39.968,-57.23),verge(-40.16,11.16)),w:.713,h:.854,y:.07});
hedges.push({f:span(east.at(9.51,1.74),east.at(11.73,1.74)),w:1.05,h:.93,y:.11});
hedges.push({f:wallHedge,w:.49,h:.83,y:0});
for(const [x,t] of curbBins)fixtures.disc(st(x,t),.236);
for(const {f,w,h} of hedges)if(h>=.48)fixtures.box(f.center,f.az,f.len,w*.78);

// In the local street frame x points west, z north. 0 = +z,
// 1 = +x, 2 = -z, -1 = -x. Every forward arrow is on its right.
export const roadArrows=[
 ...bumpLanes.map(([x,z,d])=>[x-2.15*d,z,d]),
 [122.81,-230.85,-1],[146.64,-226.09,1],
 [35.17,-125.67,2],[31.21,-112,0],[31.2,-59.65,0],[35.4,-73.3,2],
 [-45.77,11.93,1],[-41.8,8.05,-1],[-9.31,11.87,1],[.29,8.16,-1],
 [-43.6,-102.16,1],[-29.71,-105.93,-1]
];

for(const x of [-27.66,27.44])fixtures.box(gym.at(x,6.88),gym.az,3.64,3.29);
const clearance=spatialIndex(12);
for(const [a,b] of data.network.edges){
 const f=span(data.network.nodes[a],data.network.nodes[b]);
 clearance.box(f.center,f.az,f.len+1.24,1.79)
}
for(const {f,len,half} of ramps)clearance.box(f.at(0,-len/2),f.az,2*half,len+.86);
for(const f of frames)clearance.box(f.center,f.az,28.5,18.7);
const clear=(p,r)=>!districtBlocked(p,r)&&!clearance.blocked(p,r)&&!loopBlocked(p,r)&&!garageBlocked(p,r)&&!fieldBlocked(p,r);
export const benches=[],balls=[],cycleRow=[],northLights=[],boards=[],northFences=[];
function fence(a,b,kind='traffic'){
 const f=span(a,b);
 northFences.push({a,b,f,kind});fixtures.box(f.center,f.az,f.len+.042,.123)
}
function bench(a,b,back=false){
 const f=span(site(...a),site(...b));
 benches.push({f,back});fixtures.box(f.center,f.az,f.len,.61)
}
for(const [u,v,r=.36] of [
 ...[50.72,52.573,54.335,56.319,58.374].map(x=>[x,-102.16,.333]),
 ...[32.07,34.25,36.82,39.37].map(x=>[x,203.57,.298]),
 ...[42.84,45.18,47.57].map(x=>[x,214.16,.341]),
 ...[58.49,60.75,63.01,65.27,67.53,89.46,91.72,93.98,96.66,98.5].map(x=>[x,214.28,.341])
]){
 const p=site(u,v);if(v!==-102.16&&!clear(p,r+.12))continue;
 balls.push({p,r});fixtures.disc(p,r)
}
for(const [a,b] of [[[-219.11,-36.39],[-184.14,-36.32]],[[-181.16,-36.31],[-130.82,-36.17]],
 [[-128.71,-36.17],[-86.78,-36.03]]])fence(site(...a),site(...b));
for(const [x,a,b] of eastRails)fence(east.at(x,a),east.at(x,b));
for(const [u,v,turn=0,w=1.03] of [[2.66,218.92,-.91,.64],[41.82,217.28,1.56,.68],
 [-72.87,-22.37,.12,1.44],[-166.22,43.39,-1.84,1.5],[61.9,-47,-2.62,.63]]){
 const f=grid(u,v,turn);
 if(!clear(f.center,.62))continue;
 boards.push({u,v,f,w});fixtures.box(f.center,f.az,w,.24)
}
function string(a,b,n,visit){
 for(let i=0;i<n;i++){
   const t=n===1?0:i/(n-1);
   visit([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t],i)
 }
}
function park(a,b,n,angle){
 string(site(...a),site(...b),n,(p,i)=>{
   if(!clear(p,.88)||fixtures.blocked(p,.67))return;
   const az=axis+angle+.125*Math.sin(i*9.78);
   const bike={p,az,type:i%5};cycleRow.push(bike);fixtures.box(p,az,1.82,.49,bike)
 })
}
park(uv(gates.C.at(-2.49,-1.24)),uv(gates.C.at(-6.27,-1.24)),5,gates.C.az-axis+1.32);
park(uv(st(23.84,24.81)),uv(st(27.91,24.91)),5,.04);
park(uv(st(71.8,41.919)),uv(st(78.4,41.919)),4,stand.az-axis);
for(const z of [-66.29,-65.34,-61.63,-60.86]){
 const p=gym.at(22.18,z),az=gym.az+.12*Math.sin(z*6);
 const bike={p,az,type:z< -64?0:2};cycleRow.push(bike);fixtures.box(p,az,1.82,.49,bike)
}
park([-24.18,201.01],[-21.87,207.2],5,-.33);
park([138.49,178.7],[138.49,192.43],13,0);
park([131.66,171.14],[139.44,171.14],9,1.52);
// Two bicycles per bay, clear of the white corridor columns.
for(let i=0;i<5;i++){
 const u=147.81+i*3.13;
 park([u-.61,175.255],[u+.61,175.255],2,1.092)
}
park([141.77,187.11],[147.96,187.11],7,1.61);
park([176.24,109.14],[183.31,109.14],7,1.55);
park([192.13,89.65],[192.32,100.41],7,0);
park([52.16,215.94],[59.93,215.96],8,1.48);
park([27.58,160.42],[27.63,165.01],5,.04);
park([45.8,-88.06],[38.28,-88.12],5,1.64);
const illumination=(a,b,n,turn=0)=>string(site(...a),site(...b),n,(p,i)=>{
 if(!clear(p,.39)||fixtures.blocked(p,.4))return;
 northLights.push({f:frame(p,axis+turn),height:6.51+.19*(i%3)});fixtures.disc(p,.111)
});
for(const [x,v,az] of [[28.96,198.76,-1.45],[129.2,200.24,-1.07],[126.26,188.25,-1.58],[137.46,223.19,1.7]]){
 const f=grid(x,v,az);
 northLights.push({f,height:6.65});fixtures.disc(f.center,.117)
}
illumination([-164,-22.37],[-84.7,-22.73],6);
illumination([-171.82,38.62],[-98.32,42.01],5);
illumination(uv(st(-8,laneLine(-8)+5.69)),uv(st(29.4,laneLine(29.4)+6.86)),4,.45);
illumination(uv(st(39.8,50.22)),uv(st(86.7,50.22)),4,-.31);
illumination(uv(st(96.8,42.88)),uv(st(127.9,6.22)),4,.34);
illumination([114.96,202.61],[31.12,203.31],7,Math.PI);
illumination([45.18,-87.13],[36.64,-87.13],2);
illumination([14.65,-87.13],[-58.52,-87.16],5);
illumination([61.677,-86.16],[61.694,-37.98],4,-Math.PI/2);
illumination([11.96,214.52],[39.45,214.53],3,0);
illumination([126,189.72],[126.1,181.64],2,-Math.PI/2);
illumination([136.36,110],[190.55,111],4,Math.PI);
for(const z of [-46.26,-29.35,-12.46]){
 const p=gym.at(-39.819,z);
 if(!clear(p,.48))continue;
 northLights.push({f:frame(p,gym.az+Math.PI/2),height:6.18});
 fixtures.disc(p,.108)
}

for(const d of districts){
 for(const args of d.parking)park(...args);
 for(const args of d.lamps)illumination(...args)
}
// Rows are laid out in the local survey frames. Keep both feet of the
// pedestrian ramps and the eye-level view through all gates clear.
export function replant(existing){
 const trees=[];
 const trunks=spatialIndex(8);
 for(const p of existing)trunks.disc(p,.4);
 for(const {center} of plazaTrees){
   trees.push([...center,3.69,14.65,'evergreen',4.24]);trunks.disc(center,.46)
 }
 for(const [i,{u,v,w}] of squareBeds.entries()){
   const t=site(u,v);
   trees.push([...t,w*.65,11.71+(i%5)*.83,['evergreen','plane','ginkgo','plane'][i%4],2.52]);trunks.disc(t,.451)
 }
 const buildings=data.buildings.filter(b=>!['A31','A23','A38'].includes(b.id)).flatMap(b=>b.rings);
 function add(p,r=3.23,h=11.7,kind='evergreen',stem=1.04){
   // Set trunks in from the surveyed path edge and keep the end of
   // the pool rack off the tree well. Apply before indexing solids.
   const [u,v]=uv(p);
   if(Math.hypot(u+180.45,v+2.3)<.03)p=site(u,v-.43);
   else if(Math.hypot(u+208.48,v-169.99)<.03)p=site(u,v+.42);
   else if(Math.hypot(u+65.16,v-14.36)<.03)p=site(u-.51,v);
   else if(Math.hypot(u+163.23,v-291.55)<.03)p=site(u+.44,v+.44);
   else if(Math.hypot(u+21.302,v-220.93)<.024)p=site(u+.18,v-.39);
   else if(Math.hypot(u-219.56,v-26.83)<.03)p=site(u-.48,v);
   else if(Math.hypot(u-335.78,v+83.38)<.03)p=site(u+.46,v);
   if(terraceLevel(p)>.01||!clear(p,.61)||trunks.blocked(p,2.5)||within(p,plateau)||within(p,pitchFence)||within(p,poolWall))return;
   if(buildings.some(([outer,...holes])=>within(p,outer)&&!holes.some(g=>within(p,g))))return;
   if([...balls,...cycleRow].some(t=>d2(t.p,p)<1.33)||benches.some(({f})=>{
     const [x,z]=f.local(p);return Math.abs(x)<f.len/2+.39&&Math.abs(z)<.8
   })||[...boards,...northLights].some(({f})=>d2(f.center,p)<1.38))return;
   const [x,z]=gym.local(p);
   if(x> -33.7&&x<33.6&&z> -61.2&&z<12.48)return;
   if(!within(p,data.campus[0][0]))return;
   trees.push([...p,r,h,kind,stem]);trunks.disc(p,.45)
 }
 const row=(a,b,n,kind,r=3.6,h=12.2,stem=1.07)=>string(a,b,n,(p,i)=>{
   add(p,r*(1+.118*Math.sin(i*2.4)),h*(1+.115*Math.cos(i*2.7)),kind,stem)
 });
 const hedge=(a,b,...rest)=>row(site(...a),site(...b),...rest);
 for(const [u,v,r,h,t] of [
   [10.42,233.33,2.97,11.4],[15.9,233.25,2,10.44,'ginkgo'],[20.21,228.36,3.11,14.64,'plane'],
   [27.25,234.71,3.51,15.9,'evergreen'],[35.76,230.82,3.11,14.61,'plane'],[35,218.62,2.97,13.61],
   [21.13,217.68,3.53,12.87,'ginkgo'],[6.26,224.43,2.93,13.38,'plane'],[10.94,216.46,3.22,13.82],
   [-167.52,41.55,5.37,15.53],[-165.84,34.48,4.97,14.89],[-172.71,33.47,4.31,13.18],
   [-174.83,40.72,4.04,14.32],[-183.4,38.31,3.9,13.62],[-168.31,29.94,4.17,13.64]
 ])add(site(u,v),r,h,t);
 for(const x of [-3.88,3.64])row(gates.A.at(x,-21.42),gates.A.at(x,-5.33),4,x<0?'evergreen':'plane',2.38,9.22,2.26);
 hedge([89.58,203.23],[110.51,203.28],5,'evergreen',3.12,10.61,2.06);
 hedge([-31.55,194.43],[-42,191.32],3,'evergreen',4.03,12.4);
 hedge([-50.91,253.18],[-67.45,282.51],6,'ginkgo',2.64,10.3);
 hedge([-33.71,230.29],[-13.03,214.69],6,'evergreen',3.89,13.4);
 hedge([4.52,232.81],[12.26,242.86],4,'evergreen',3.02,12.6);

 hedge([52.16,213.62],[117.53,213.62],9,'evergreen',3.24,11.21);
 hedge([38,203.19],[75.41,203.24],7,'evergreen',3,9.77,2.1);
 hedge([115.19,192.57],[115.26,177.71],3,'evergreen',2.6,10.7);
 hedge([126.21,191.77],[126.13,181.86],3,'plane',3.44,12.86,3.62);
 add(site(131.14,200.25),3.21,14.1,'plane',4.63);
 add(site(135.48,222.55),4.42,12.95);
 add(east.at(10.71,.94),3.42,13.74,'evergreen',2.66);
 hedge([151.94,198.73],[180.79,198.68],6,'evergreen',3.77,13.95);
 hedge([132.66,220.42],[122.01,229.33],4,'evergreen',3.63,13.21);
 hedge([136.35,102.48],[190,102.51],9,'evergreen',3.98,13.88);
 hedge([28.71,185.28],[29.15,196.18],3,'ginkgo',2.17,12.01,2.7);
 hedge([31.94,131.88],[32.13,147.67],4,'evergreen',2.73,11.63);
 hedge([-161.3,-18.16],[-82.44,-18.64],14,'evergreen',4.61,14.6);
 hedge([-159.28,-21.28],[-85.21,-21.58],9,'plane',3.25,11.17);
 hedge([-222.54,-19.76],[-182,-20.46],7,'ginkgo',3.46,13.6);
 hedge([-181.14,-13.21],[-180.1,3.15],4,'evergreen',3.03,11.38);
 hedge([-166.92,18.61],[-166.5,30.45],4,'evergreen',4.23,12.8);
 hedge([-158.64,44.48],[-84.44,43.08],15,'evergreen',4.36,14.77);
 hedge([-156.44,47.84],[-88.44,47.12],11,'plane',2.78,10.5);
 hedge([-177.56,47.13],[-170.26,60.02],4,'evergreen',3.95,13.81);
 hedge([-160.65,50.49],[-182.79,72.68],7,'evergreen',3.14,12.7);
 row(gym.at(35.32,-47.62),gym.at(35.11,-1.72),8,'evergreen',3.01,12.68);
 row(gym.at(-24.52,-68.33),gym.at(23.75,-68.41),6,'plane',3.34,12.38);
 // No tree wells in the two-metre alley between the two buildings.
 row(st(-9,14.62),st(7.8,29.63),4,'evergreen',3.52,13.67);
 row(st(21.4,41.53),st(33.3,52.19),3,'evergreen',3.52,13.67);
 add(noticeStrip.center,2.65,10.81,'evergreen',2.56);
 for(const s of [4.7,8.3,12.6,15.85])add(st(s,flank(s)+2.38),2.83,11.49,'evergreen',2.4);
 row(st(39,50.8),st(87.91,50.8),10,'evergreen',3.75,14.94);
 row(st(39.2,42.19),st(68.41,42.19),6,'evergreen',2.81,10.74,2.43);
 add(st(80.6,42.19),2.43,11.61,'evergreen',2.22);
 add(st(88.51,42.19),2.55,12.2,'evergreen',2.53);
 row(st(96.99,42.77),st(127.68,6.14),8,'evergreen',3.35,13.46);
 hedge([-67,-85.29],[15.99,-85.66],13,'evergreen',3.69,13.02);
 hedge([43.91,-81.5],[43.75,-42.49],6,'evergreen',3.88,12.61);
 hedge([-66.08,-42.02],[38.35,-42.05],17,'ginkgo',3.02,14.5);

 hedge([61,-83.6],[61,-38.45],7,'evergreen',3.77,12.26);

 for(const d of districts)for(const args of d.treeLines)hedge(...args);
 return trees
}
