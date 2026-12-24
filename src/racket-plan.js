import {grid} from './north-grid.js';
import {sector,rectUV} from './sector.js';
import {pu} from './swim-lane.js';

export const courts=sector();
const {path,row,light,slabs,grass,brick,line,box,mark,fence,garden,ball}=courts;
const road=(w,...pts)=>path('asphalt',w,...pts);
const flags=(w,...pts)=>path('slabs',w,...pts);
// No paint across either crossing. The same polyline supports the lane,
// the white gate apron, dorm loop and the trackside approach.
export const dormRoad=[[-79.712,315.451],[-70.519,303.224],[-62.112,290.241],
 [-44.742,266.737],[-32.991,251.167],[-21.012,234.977],[-11.861,222.617],[-3.342,211.355],[.82,207.413]];
road(7.436,...dormRoad);
for(const [a,b] of [[[-77.983,313.231],[-71.354,304.198]],[[-62.112,290.241],[-47.24,270.116]],
 [[-42.538,263.852],[-34.579,253.316]],[[-31.323,248.973],[-15.276,227.298]],[[-11.51,222.16],[-4.3,212.86]]])line(...a,...b,.111,'#d5b76e',5.419);
flags(3.363,[-50.77,274.951],[-41.77,281.897],[-29.611,287.53],[-20.18,284.89]);
grass.push(rectUV(-69.472,218.386,-6.33,293.71),rectUV(-88.223,283.481,-42,321.361));
for(const [u,v,U,V,n] of [[-69.354,293.459,-43.21,258.206,7],[-37.763,248.692,-15.653,218.801,6],
 [-69.633,312.997,-47.195,282.718,6],[-40.735,273.016,-12.34,234.63,7]])row(u,v,U,V,n,3.334,12.71,'plane',2.42);
for(const [x,y,X,Y] of [[-70.458,293.22,-44.136,257.761],[-37.982,248.31,-15.597,218.1]])garden(x,y,X,Y,1.17,.657);
light(-69.924,292.26,-45.677,258.89,4,-1.164);
light(-38.038,247.952,-16.247,218.861,4,-1.014);

// The passage between the tennis mesh and white padel railings continues
// towards the swimming pool. Its three stone balls leave two walkable gaps.
export const between=[[-34.46,252.46],[-47.78,250.9],[-66.5,244.14],[-77.54,249.181],[-128.91,228.49],[-139.02,222.2]];
path('brick',3.176,...between);
flags(4.298,...between);
slabs.push(rectUV(-40.302,253.154,-39.23,254.321));
for(const [x,y] of [[-39.024,250.566],[-39.465,252.196],[-40.12,253.54]])ball(x,y,.264);
fence([[-38.845,254.143],[-47.8,252.772],[-66.811,245.954]],'upright',2.841);
fence([[-58.98,257.77],[-46.31,261.3],[-72.2,291.73]],'mesh',3.574);
fence([[-72.2,291.73],pu(78,-1.86)],'upright',2.735);
fence([[-61,243.15],[-43.52,249.039],[-36.222,238.31],[-28.632,225.41]],'upright',2.66);
fence([[-28.632,225.41],[-31.524,221.243]],'upright',2.66);
fence([[-32.3,216.814],[-26.16,209.68],[-26.24,199.84],[-29.24,186.0]],'upright',2.665);
slabs.push(rectUV(-54.478,233.889,-36.183,243.777),rectUV(-27.463,201,-11.31,211.4));
flags(3.775,[-44.31,239.91],[-36.2,244.198],[-28.418,245.301]);
flags(3.858,[-31.42,217.97],[-22.31,222.779],[-16.57,228.24]);
brick.push(rectUV(-19.087,201.826,-7.42,210.51));
path('brick',4.993,[-21.6,199.1],[-15.92,205.8],[-7.6,208]);
road(6.372,[-10.619,196.496],[-1.843,204.423],[2.01,207.559]);
slabs.push(rectUV(-3.622,195.512,4.318,199.939));
export const announce=grid(.252,196.937,Math.PI);
export const poolParking=grid(-5.324,196.714,Math.PI-.332);
box(announce,0,0,7.067,.472);
mark(-5.324,196.714,1.217,1.382,-.332);
slabs.push(rectUV(-6.573,195.67,5.671,199.906),rectUV(12.461,175.409,18.942,195.173));
garden(-1.481,196.174,4.632,196.099,.826,.613);
for(const t of [[-19.55,216.24],[-25.5,216.8]])row(...t,...t,1,3.21,11.81,'plane',2.443);
// The pale side grille opposite the shops is a closed service entrance.
export const fieldSide=grid(13.401,183.342,Math.PI/2);
fence([[-4.886,195.311],[5.136,195.311],[13.401,186.537]],'upright',2.628);
fence([[13.401,180.151],[11.704,180.1]],'upright',2.628);
box(fieldSide,0,0,6.397,.186);
export const retractors=Array.from({length:7},(_,i)=>grid(25.417,202.847+1.545*i));
// Gaps align with both through paths across the junction.
for(const f of retractors)courts.collision.disc(f.center,.128);
courts.crossing(11.736,207.646,6,8.64);
export const paintedBox=grid(19.037,207.334);
export const mapStand=grid(-38.829,254.895,1.19);
box(mapStand,0,0,1.311,.211);
export const cornerSign=grid(-79.383,51.734,Math.PI/2);
box(cornerSign,0,0,1.184,.719);
export const approachPosts=[-78.93,-74.423].map(x=>grid(x,44.586));
for(const f of approachPosts)box(f,0,0,.29,2.54);
export const laneBins=grid(2.586,198.694,Math.PI);
export const parkingGuide=grid(-3.902,197.371,Math.PI+.421);
box(laneBins,0,0,2.709,.732);box(parkingGuide,0,0,.174,.156);
