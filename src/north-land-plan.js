import {site,span,grid,frame,axis,gates,st} from './north-grid.js';
import {gymFace as gym} from './west-layout.js';
import {within,plateau,ramps,poolWall,pitchFence,fieldBlocked,frames} from './field-plan.js';
import {garageBlocked} from './garage-layout.js';
import {loopBlocked} from './loop-layout.js';
import {data,d2} from './places.js';
import {spatialIndex} from './solids.js';

// Perimeter kerb coordinates are shared by the ground tessellation,
// planting and physical collision, including the square tree beds.
const ring=points=>points.map(p=>site(...p));
export const garden=ring([[2.36,218.36],[7.73,212.63],[21.1,212.51],[39.02,212.17],
 [41.04,213.67],[41.16,236.23],[33.31,240.09],[15.9,240.34],[8.14,238.44],[1.24,226.49]]);
export const groves=[
 [[8.67,235.08],[15.42,236.1],[18.06,232.28],[12.04,229.89]],
 [[25.11,237.53],[38.69,232.74],[38.09,227.07],[25.96,229.16]],
 [[29.21,222.36],[38.97,224.17],[39.51,214.02],[34.3,214.4]],
 [[16.32,214.13],[24.05,214.04],[24.65,218.84],[18.51,220.65]],
 [[4.23,221.61],[7.23,228.87],[9.37,227.35],[6.1,220.03]]
].map(ring);
export const garageBorder=ring([[-174.47,-21.98],[-173.35,-21.98],[-173.13,3.38],[-174.23,3.38]]);
export const planters=[
 [[29.03,212.3],[40.54,212.09],[40.85,213.65],[29.03,213.89]],
 [[4.05,217.08],[2.88,219.28],[1.84,223.33],[1.96,226.47],[.26,226.47],[.22,222.83],[1.2,219.04],[2.81,216.38]],
 [[-162.3,-21.94],[-82.62,-22.16],[-80.7,-19.86],[-80.92,-15.27],[-163.12,-14.95]],
 [[30.85,130.17],[33.07,130.22],[33.17,148.94],[30.91,149.16]],
 [[125.41,179.62],[126.66,179.62],[126.66,190.02],[125.41,190.02]],
 [[125.41,193.87],[126.66,193.87],[126.66,200.36],[125.41,200.36]],garageBorder
].map(ring);
const fixtures=spatialIndex(10);
export const landBlocked=fixtures.blocked;
for(const p of [...groves,...planters])fixtures.polygon(p);

// Planting borders share their footprints with walking and map views.
// Keep a crossing in the tree strip at the print shop.
export const hedges=[
 [[-162.14,-21.54],[-83.28,-21.76],.673,.438,.126],
 [[-160.94,-16.04],[-83.52,-16.26],1.25,.686,.31],
 [[-173.91,-21.82],[-173.69,3.12],.864,.668,.068,true],
 [[-167.15,14.01],[-164.66,30.23],.78,.84],
 [[-158.1,42.2],[-86.11,41.75],.87,.571],
 [[-157.79,47.6],[-95.95,46.64],1.14,.921],
 [[-182.3,62],[-176.46,53.12],.823,.506],
 [[-212.64,107.51],[-221.92,127.84],1.03,.718],
 [[-197.01,203.06],[-153.26,219.46],.977,.57],
 [[-69.24,-20.48],[-66.51,-20.49],.68,.423],
 [[-53.55,-18.7],[-26.15,-18.74],.773,.54,0,true],
 [[-58.97,-83.71],[14.29,-83.83],.77,.479],
 [[30.24,-85.58],[39.02,-85.62],.811,.482],
 [[41.71,-80.71],[41.83,-51.61],.85,.641],
 [[-69.31,-83.47],[-69.7,-45.18],.77,.511],
 [[126.02,199.42],[126.04,194.5],.779,.495],
 [[142.22,199.75],[164.2,199.8],1.26,.648,0,true],
 [[31.19,131.08],[31.29,148.61],.73,.46],
 [[32.71,131.21],[32.81,148.63],.56,.61],
 [[29.54,212.97],[39.97,212.91],.86,.672,0,true],
 [[2.91,217.86],[1.25,221.74],.718,.57],
 [[126.1,189.42],[126.04,180.64],.779,.495],
 [[1.25,221.8],[1.16,225.8],.718,.57]
].map(([a,b,w,h,y=0,flowers=false])=>({f:span(site(...a),site(...b)),w,h,y,flowers}));
for(const {f,w,h} of hedges)if(h>=.48)fixtures.box(f.center,f.az,f.len,w*.78);

// In the local street frame x points west, z north. 0 = +z,
// 1 = +x, 2 = -z, -1 = -x. Every forward arrow is on its right.
export const roadArrows=[
 [154,-230.85,-1],[113.1,-230.74,-1],[170,-226.12,1],[103,-226.03,1],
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
const clear=(p,r)=>!clearance.blocked(p,r)&&!loopBlocked(p,r)&&!garageBlocked(p,r)&&!fieldBlocked(p,r);
export const benches=[],balls=[],cycleRow=[],northLights=[],boards=[],northFences=[];
function fence(a,b,kind='traffic'){
 const f=span(a,b);
 northFences.push({a,b,f,kind});fixtures.box(f.center,f.az,f.len+.042,.123)
}
function bench(a,b,back=false){
 const f=span(site(...a),site(...b));
 benches.push({f,back});fixtures.box(f.center,f.az,f.len,.61)
}
for(const [a,b] of [
 [[8.74,212.93],[14.32,212.91]],[[14.39,212.91],[20,212.85]],[[20.08,212.85],[25.83,212.83]],
 [[5.07,220.69],[7.41,226.19]],[[5.32,227.43],[7.58,232.82]],
 [[18,221.54],[22.22,220.3]],[[24.55,232.41],[25.42,236.98]]
])bench(a,b);
bench([37.94,226.76],[34.24,227.39],true);
for(const [u,v,r=.36] of [
 ...[50.74,52.85,54.96,57.07,59.18].map(x=>[x,-102.16,.333]),
 ...[42.84,45.18,47.57].map(x=>[x,214.16,.341]),
 ...[58.49,60.75,63.01,65.27,67.53,89.46,91.72,93.98,96.24,98.5].map(x=>[x,214.28,.341])
]){
 const p=site(u,v);if(!clear(p,r+.12))continue;
 balls.push({p,r});fixtures.disc(p,r)
}
for(const [a,b] of [[[-219.11,-36.39],[-184.14,-36.32]],[[-181.16,-36.31],[-130.82,-36.17]],
 [[-128.71,-36.17],[-86.78,-36.03]],[[125.71,211.39],[131.63,212.24]],[[131.63,212.24],[140.39,215.74]],
 [[126.33,206.38],[132.49,207.71]]]){
 fence(site(...a),site(...b))
}
for(const [u,v,turn=0,w=1.03] of [[2.66,218.92,-.91,.64],[41.82,217.28,1.56,.68],
 [-72.5,-27.67,.1,1.44],[-166.22,43.39,-1.84,1.5],[61.9,-47,-2.62,.63],[125.74,207.18,-1.57,.59]]){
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
   cycleRow.push({p,az,type:i%5});fixtures.box(p,az,1.82,.49)
 })
}
park([-200.3,94.15],[-204.32,105.99],12,.28);
park([-204.38,83.84],[-207.49,91.59],7,.31);
park([-24.18,201.01],[-21.87,207.2],5,-.33);
park([122.89,178.2],[122.92,186.7],8,0);
park([128.11,174.85],[138.2,174.85],11,1.52);
park([131.13,179.31],[134.44,179.31],4,-1.61);
park([129.53,195.18],[138.55,195.28],9,1.48);
park([52.16,215.94],[59.93,215.96],8,1.48);
park([26.9,160.42],[26.95,165.01],5,.04);
park([45.8,-88.06],[38.28,-88.12],5,1.64);
const illumination=(a,b,n,turn=0)=>string(site(...a),site(...b),n,(p,i)=>{
 if(!clear(p,.39)||fixtures.blocked(p,.4))return;
 northLights.push({f:frame(p,axis+turn),height:6.51+.19*(i%3)});fixtures.disc(p,.111)
});
illumination([-164,-22.37],[-84.7,-22.73],6);
illumination([-171.82,38.62],[-98.32,42.01],5);
illumination([-201.64,100.71],[-210.84,123.38],3,.29);
illumination([-216.62,145.58],[-202.49,189.49],4,-.31);
illumination([-201.12,198.86],[-150.44,220.42],5,.34);
illumination([126.87,200.57],[31.12,203.31],8,Math.PI);
illumination([45.18,-87.13],[36.64,-87.13],2);
illumination([14.65,-87.13],[-58.52,-87.16],5);
illumination([60.42,-86.16],[60.19,-37.98],4,-Math.PI/2);
illumination([11.96,214.52],[39.45,214.53],3,0);
illumination([-30.07,246.42],[-5.72,218.76],4,-1.03);
illumination([126,189.72],[126.1,181.64],2,-Math.PI/2);
illumination([136.36,110],[190.55,111],4,Math.PI);
for(const z of [-46.26,-29.35,-12.46]){
 const p=gym.at(-39.44,z);
 if(!clear(p,.48))continue;
 northLights.push({f:frame(p,gym.az+Math.PI/2),height:6.18});
 fixtures.disc(p,.108)
}

// Rows are laid out in the local survey frames. Keep both feet of the
// pedestrian ramps and the eye-level view through all gates clear.
export function replant(existing){
 const trees=[];
 const trunks=spatialIndex(8);
 for(const p of existing)trunks.disc(p,.4);
 const buildings=data.buildings.filter(b=>!['A31','A23','A38'].includes(b.id)).flatMap(b=>b.rings);
 function add(p,r=3.23,h=11.7,kind='evergreen',stem=1.04){
   if(!clear(p,.61)||trunks.blocked(p,2.5)||within(p,plateau)||within(p,pitchFence)||within(p,poolWall))return;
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
   [-167.52,41.55,5.37,15.53],[-165.84,34.48,4.97,14.89],[-174.03,32.11,4.31,13.18],
   [-174.83,40.72,4.04,14.32],[-183.4,38.31,3.9,13.62],[-168.31,29.94,4.17,13.64]
 ])add(site(u,v),r,h,t);
 for(const x of [-3.88,3.64])row(gates.A.at(x,-21.42),gates.A.at(x,-5.33),4,x<0?'evergreen':'plane',2.38,9.22,2.26);
 hedge([89.58,203.23],[110.51,203.28],5,'evergreen',3.12,10.61,2.06);
 hedge([-31.55,194.43],[-42,191.32],3,'evergreen',4.03,12.4);
 hedge([-51.27,235.18],[-71.31,265.21],7,'ginkgo',3.25,13.8);
 hedge([-33.71,230.29],[-13.03,214.69],6,'evergreen',3.89,13.4);
 hedge([-35.6,250.81],[-9.44,220.81],8,'ginkgo',3.07,14.2);
 hedge([4.52,232.81],[12.26,242.86],4,'evergreen',3.02,12.6);
 hedge([37.75,216.12],[39.25,237.54],5,'evergreen',2.53,9.1);
 hedge([52.16,213.62],[117.53,213.62],9,'evergreen',3.24,11.21);
 hedge([38,203.19],[75.41,203.24],7,'evergreen',3,9.77,2.1);
 hedge([115.19,192.57],[115.26,177.71],3,'evergreen',2.6,10.7);
 hedge([125.97,198.44],[126.13,181.86],3,'evergreen',2.66,10.88,1.94);
 hedge([132.34,198.73],[180.79,198.68],9,'plane',3.77,13.95);
 hedge([136.35,102.48],[190,102.51],9,'evergreen',3.98,13.88);
 hedge([31.94,131.88],[32.13,147.67],4,'evergreen',2.73,11.63);
 hedge([-161.3,-18.16],[-82.44,-18.64],14,'evergreen',4.61,14.6);
 hedge([-159.28,-21.28],[-85.21,-21.58],9,'plane',3.25,11.17);
 hedge([-222.54,-19.76],[-182,-20.46],7,'ginkgo',3.46,13.6);
 hedge([-181.14,-13.21],[-180.1,3.15],4,'evergreen',3.03,11.38);
 hedge([-166.92,12.53],[-166.5,30.45],4,'evergreen',4.23,12.8);
 hedge([-158.64,44.48],[-84.44,43.08],15,'evergreen',4.36,14.77);
 hedge([-156.44,47.84],[-88.44,47.12],11,'plane',2.78,10.5);
 hedge([-177.56,47.13],[-170.26,60.02],4,'evergreen',3.95,13.81);
 hedge([-160.65,50.49],[-187.21,77.1],8,'evergreen',3.14,12.7);
 row(gym.at(-39.54,-56.67),gym.at(-39.62,-51.03),2,'evergreen',3.04,12.81,2.3);
  row(gym.at(-39.76,2.28),gym.at(-40.01,14.9),3,'evergreen',3.37,12.81,2.3);
 row(gym.at(35.32,-51),gym.at(35.11,-1.72),9,'evergreen',3.01,12.68);
 row(gym.at(-32.47,-67.48),gym.at(29.02,-67.53),7,'plane',3.34,12.38);
 hedge([-214.66,109.71],[-227.61,140],7,'evergreen',3.8,14.67);
 hedge([-210.26,90.5],[-231.19,150.43],14,'evergreen',4.23,14.29);
 hedge([-227.67,152.3],[-212.36,193.49],9,'evergreen',3.92,15.66);
 hedge([-218.46,151],[-202.19,191.46],8,'plane',2.85,14.3);
 hedge([-201.68,198.45],[-150.47,219.86],10,'evergreen',3.35,13.46);
 row(st(4,21.55),st(16,23.36),3,'evergreen',2.56,11.2);
 row(st(37,22.28),st(87,22.22),9,'evergreen',2.28,10.27);
 hedge([-67,-85.29],[15.99,-85.66],13,'evergreen',3.69,13.02);
 hedge([43.91,-81.5],[43.75,-42.49],6,'evergreen',3.88,12.61);
 hedge([-66.08,-42.02],[38.35,-42.05],17,'ginkgo',3.02,14.5);
 hedge([-69.02,-20.78],[-22.62,-20.45],8,'evergreen',3.67,13.1);
 hedge([61,-83.6],[61,-38.45],7,'evergreen',3.77,12.26);
 hedge([62.1,-104.21],[112.36,-104.18],8,'plane',3.64,14.22);
 return trees
}
