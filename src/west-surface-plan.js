// Compiled into disjoint surface rings for the standalone page. The
// first two cross-sections use the exact ends of the B04 carriageways.
import clip from 'polygon-clipping';
import {west,footpath,gymFace as gym,outline,streetSections,works,gateTrees,bridgeTreePit} from './west-layout.js';
import {lookoutRoads} from './xin-layout.js';
import {trees} from './trees.js';
import {xinSurfaces} from './xin-surface-plan.js';

const ends=[];
for(const {face,from,to,radius} of lookoutRoads)for(const t of [from,to]){
 if(west.local(face.at(t,0))[0]<-49)continue;
 for(const s of [-1,1])ends.push(face.at(t,s*radius))
}
ends.sort((a,b)=>west.local(a)[1]-west.local(b)[1]);
const line=i=>[ends[i],...streetSections.slice(1).map(([x,a,m,b])=>west.at(x,[a,m-.914,m+.914,b][i]))];
const band=(a,b)=>[...line(a),...line(b).reverse()];
const grid=[[-36.8,17.21],[-33.54,18.72],[-30.92,18.31],[-21.54,8.36],[-9.19,3.15],
 [-8.73,1.21],[23.59,1.21],[23.61,5.719],[15,7.215],[0,9.81],[-9,11.93],[-23,15.98],[-36.18,21.01]];
const drive=[[2.95,2.46],[2.95,-5.84],[1.458,-14.4],[-3.45,-29.3],[-3.52,-49.04],
 [3.54,-49.04],[3.63,-30.45],[5.65,-25.02],[7.95,-17.94],[8.04,2.44]];
const outer=[[135,-16.92],[58.41,-17.95],[54.14,-17.95],[54.14,-4.37],
 [23.43,-2.62],[22.91,-5.79],[-5.93,-5.79],[-9.65,-3.67],[-40.07,11.02],
 [-47.32,16.08],[-47.17,26.51]];
const street=[...line(0),...footpath(outer)];
const driveway=footpath(grid);
const sidewalk=[[-2.62,1.17],[1.22,1.17],[1.239,-5.84],[1.466,-14.4],[-3.45,-29.3],
 [-5.49,-29.3],[-3.387,-8.91]];
const forecourt=[...line(3),...footpath([[135,36.27],[88.72,36.41],[79.17,32.93],
 [72.82,33.7],[61.33,33.46],[8.53,40.06],[-1.88,41.237],[-28.03,51.7]])];
const service=outline(gym,-39.14,12.97,26.99,18.182);
const admissions=footpath([[58.91,-11.43],[135,-10.36],[135,-3.71],[58.91,-4.78]]);
const base=[footpath(drive),driveway,service,admissions,outline(gym,21.76,12.995,25.41,17.19),
 footpath([[-23.62,-3.74],[-18.62,-7.76],[-11.48,-23.74],[-9.13,-21.02],[-16.8,-4.71],[-21.87,.35]]),band(0,1),band(2,3)];
const union=polys=>clip.union(...polys.map(p=>[p]));
const open=polys=>polys.map(poly=>poly.map(r=>r.slice(0,-1).map(([x,y])=>[Math.fround(x),Math.fround(y)])));
const paths=union([street,footpath([[-24,2.91],[-17.69,-17.1],[-5.49,-29.3],[-3.27,-9.11],[-1.48,-5.71],[-1.23,2.114]]),
 footpath([[-83.23,29.31],[-47.32,14.25],[-33.8,13.92],[-38.41,22.85],[-81.82,42.31]]),outline(gym,-34,.07,35.12,22.911),footpath(sidewalk),forecourt]);
const road=union(base);
const frontageTrees=trees.map(t=>west.local(t)).filter(([x,z])=>x>115&&x<134&&z>-16.4&&z<3.65);
const pits=gateTrees.map(p=>west.local(p)).filter(([x,z])=>x< -40||x>24&&z<0);
const beds=union([...[...frontageTrees,...pits].map(([x,z])=>outline(west,x-.92,z-.92,x+.92,z+.92)),band(1,2),bridgeTreePit,
  outline(west,-27.417,3.621,-24.63,5.79),outline(west,-10.06,-25.37,-6.18,-8.76),outline(west,-15.87,-6.78,-12.31,-4.04),outline(gym,-12.64,18.78,-4.191,22.64)]);
const residence=clip.union(...Object.values(xinSurfaces).filter(s=>s.length));
const reserved=clip.union(residence,[footpath(works)]);
const flags=union([footpath([[-45.76,14.96],[-39.77,12.38],[-37.05,19.08],[-42.89,21.72]]),footpath(sidewalk)]);
export const westSurfaces={
 asphalt:open(clip.difference(road,reserved,beds,flags)),
 slabs:open(clip.difference(paths,road,beds,flags,reserved)),
 plaza:open(clip.difference(flags,beds,reserved)),beds:open(clip.difference(beds,residence)),
 concrete:open(clip.difference([footpath(works)],beds))
};
export const yellowGrid=grid;
