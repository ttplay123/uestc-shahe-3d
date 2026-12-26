import {roundJunctions} from './road-returns.js';
import {innerPaths} from './garden-plan.js';
import {districts} from './video-districts.js';
import {pf} from './video-rooms.js';
// Compiled once to non-overlapping metre-scale polygons. All changes of
// material, including the ramps below ground, terminate at a shared edge.
import clip from 'polygon-clipping';
import {compilePaving} from './paving-mesh.js';
import {trees} from './trees.js';
import {site,span,st,gates,uv,frame} from './north-grid.js';
import {laneWidth,outerWalk,flank,hall,arcade,wallHedge} from './stand-layout.js';
import {at,rearOffset} from './loop-layout.js';
import {gymFace as gym} from './west-layout.js';
import {westSurfaces} from './west-surface-plan.js';
import {southSurfaces} from './south-surface-plan.js';
import {sitePoint,apronPaving,rearFlags,bikePad} from './worksite.js';
import {libraryPoint} from './library-layout.js';
import {data,main} from './places.js';
import {plateau,ramps,poolWall,pitchFence,frames,lawnTennis,within} from './field-plan.js';
import {carParks} from './garage-layout.js';
import {east,gatePaving} from './east-plan.js';
import {garden,groves,planters,garageBorder} from './north-land-plan.js';

const ring=(f,l,t,r,b)=>[f(l,t),f(r,t),f(r,b),f(l,b)];
const rect=(...bounds)=>ring(site,...bounds);
const uvRing=pts=>pts.map(p=>site(...p));
const disc=([x,y],r,n=16)=>Array.from({length:n},(_,i)=>{
 const a=i*2*Math.PI/n;return [x+Math.cos(a)*r,y+Math.sin(a)*r]
});
const asphalt=[],slabs=[],plazaTiles=[],brick=[],grass=[],concrete=[],gardenTiles=[];
const street=dest=>(...bounds)=>dest.push(ring(at,...bounds));
const road=street(asphalt),path=street(slabs),plaza=street(plazaTiles);
function ribbon(dest,points,w){
 const r=w/2;
 for(let i=1;i<points.length;i++){
   const f=span(points[i-1],points[i]);dest.push(ring(f.at,-f.len/2,-r,f.len/2,r))
 }
 for(const p of points)dest.push(disc(p,r,12))
}
{
 road(128.74,-398,137.34,-324.37);
 path(125.39,-399,128.74,-323.79);
 road(131.2,-329.33,168.32,-324.06);
 path(128.93,-324.2,134.48,-297.92);
 path(128.89,-290.37,134.46,-233.33);
 road(-58.81,-298.02,134.58,-290.36);
 path(-59.5,-290.39,129.05,-286.16);
 road(104.42,-321.74,129.01,-297.91);
 // The avenue continues between the ginkgos beyond nodes 64/65.
 // Keep the original bearing through to the T opposite the memorial.
 road(-130.15,-233.44,256.6,-223.53);
 path(-130.15,-223.54,130.2,-219.62);
 path(-130.15,-237.22,131.41,-233.43);
 road(128.39,-224.06,136.32,-143.32);
 road(29.37,-146.92,138.12,-137.93);
 road(128.41,-138.03,137.71,-132.37);
 path(118.39,-138.09,128.42,-136.25);
 path(128.36,-132.48,137.63,-128.36);
 path(38.84,-138.18,128.6,-136.11);
 path(39.1,-150.58,128.42,-146.87);
 path(126.34,-222.8,128.43,-147.1);
 road(29.26,-223.97,37.42,13.47);
 road(-137,-107.74,29.98,-100.38);
 road(-66,6.32,37.36,13.84);
 road(-69.49,-104.11,-62.13,7.35);
 path(37.4,-223.59,41.8,-149.8);
 path(25.55,-221.9,29.31,-146.9);
 path(25.72,-146.94,29.27,-107.68);
 path(37.4,-137.93,38.86,-29.97);
 path(24.45,-100.54,29.28,6.42);
 path(rearOffset-4.9,13.83,rearOffset+4.9,21.86);
 path(5.2,51.54,12.97,55.72);
 plaza(-62.23,-100.44,25.79,-68.85);
 plaza(-146.3,-100.44,-69.39,-71.63);
 plaza(15.62,-34.1,25.68,5.89);
 plaza(12.26,-68.99,25.7,-34.03);
 plaza(-51,.11,22.91,6.38);
 path(39.95,-205.3,69.22,-193.54);
 // Paved returns support the entire bicycle, including both wheels.
 path(92.81,-219.75,106.35,-217.43);
 path(41.82,-195.02,44.19,-178.82);
}
// Side street along the three departments, and the stone-ball walk
// leading to the circle behind the main building.
asphalt.push(rect(50.58,-96.84,58.62,-31.57));
slabs.push(rect(46.62,-94.46,62.48,-32.56),rect(37.22,-89.28,46.72,-86.79),rect(16.6,-89.47,26.71,-81.27),
 rect(-72.86,-102.62,112.17,-99.68),rect(-75.03,-126.57,-70.7,-97.01),
 rect(-46.68,-102.34,-43.19,-88.2),rect(-49.47,-123.83,-46,-99.62),
 rect(-72.97,-123.52,-46.28,-121.54),rect(-69.14,-29,-55.83,-21.5),rect(-66.13,-21.56,-63.72,-14.93),
 rect(-22.2,-26.44,-17.98,-12.6),rect(-83.92,-101.99,-72.77,-31.7));
asphalt.push(rect(18.17,-97.51,28.12,-84.85));
slabs.push(rect(15.24,-93.41,28.03,-80.82),rect(11.37,27.09,21.84,42.1),
 rect(16.27,22.84,21.03,47.34),rect(12.71,15.07,16.86,28.92));
// The grove west of the lawns is paved in flags, with an open well at each trunk.
plazaTiles.push(disc(site(54.93,-133.06),8.69,36),rect(50.97,-181.66,58.91,-99.69));
grass.push(rect(-73.86,-148.7,141.8,-86),rect(-77,-93.21,166.49,-32),
 rect(-78.68,-30.47,24.58,61.84),rect(25.9,-29.9,172,93.39));
path(37.38,-137.93,39.1,-20.94);
// Finish the straight road to the school gate. The curb is level at
// each car-park entrance and raised along the grass embankment.
path(136.22,-225.97,255.72,-219.23);
path(136.92,-236.71,255.72,-233.21);
for(const {f,len,width,name} of carParks){
 asphalt.push(ring(f.at,-width/2,-1,width/2,name==='gym'?10.3:name==='corner'?5.31:5.56));
 slabs.push(ring(f.at,-width/2-1.17,-len,width/2+1.17,5.64))
}
grass.push(rect(-177.9,-26.35,-78.07,-12.9),rect(-171.2,38.25,-78.1,64.19));
// The middle apron has no painted traffic lane between the shops.
slabs.push(rect(98.99,116.27,130.19,181.42),rect(104,171.16,140,205.24),
 rect(131.28,181.5,148,202.52),rect(46.13,211.36,117.72,218.18),
 rect(41.76,210,48.74,254.38),rect(26.44,239.15,46.77,245.89),
 rect(111.91,204.83,130.13,243.21),rect(120,211.48,148.32,217.48));
asphalt.push(rect(117.22,93.76,124.75,206.81),gatePaving);
// Keep the view through the barrier open to the tree-lined side road.
// It follows the mapped bend along the river outside the walkable campus.
// The cross street ends on the matching road in the city texture.
const approach=[[-47,19.61],[-34,12.32],[-21,3.74],[-10.36,-5.27],
 [-5.12,-8.71],[0,-10.19],[21,-17.6],[39,-20.39],[59,-27.49]];
for(const [dest,r] of [[asphalt,3.14],[slabs,4.35]]){
 const edge=side=>approach.map(([x,z])=>east.at(x,z+side*r*(x<0?1.15:1.06)));
 dest.push([...edge(-1),...edge(1).reverse()])
}
ribbon(asphalt,[east.at(-1.13,-10),east.at(-5.44,-19.77)],5.21);
brick.push(ring(east.at,-east.edge,-3.52,east.edge,13.77),
 uvRing([[125.08,195.16],[132.67,195.16],[132.67,201.1],[139.7,203.7],
 [135.22,209.4],[124.98,204.2]]),
 // The footway wraps the print shop and abuts the small planted
 // corner at the guardhouse. No exposed wedge of the base map here.
 [east.at(7.38,13.77),site(138.36,201.52),site(148.31,201.52),
  east.at(12.38,2.86),east.at(10.85,2.46),east.at(8.91,2.46),east.at(7.38,2.46)]);
slabs.push(ring(east.at,-9.69,-3.8,east.edge,16.18));
grass.push(ring(east.at,-13.9,-8.18,17.6,13.34));
plazaTiles.push(rect(97.41,102.97,119.34,134.31),rect(122.9,104.5,194.1,128.21),
 rect(95.25,188.96,116.08,204.45),rect(41.89,198.45,113.18,205.33));
grass.push(rect(24,98,113,206),rect(126.41,171.19,191.28,204.48),uvRing([[112.05,219.92],[148.86,219.92],[148.86,239.78],
 [133.05,249.8],[112.05,249.8]]));
// Loading lane below the high bridge between kitchen and annex.
asphalt.push(rect(124.27,150.16,126.14,173.46),rect(124.24,171.89,169.11,175.27));
slabs.push(rect(125.01,165.15,169.11,184.35),rect(129.51,178.08,150.28,202.21),
 rect(187.66,78.77,208.99,112.63),rect(191.32,109.4,206.61,127.7));
const parcelApron=[pf(-10.31,-1.56),pf(35.39,-1.56),pf(35.39,6.59),pf(-10.31,6.59)];
slabs.push(parcelApron);
ribbon(brick,uvRing([[24.84,247.9],[24.84,277.15],[22.56,282.8],[19.75,287.17],[9.01,304.25],[3.41,315.81],[-1.34,322.74],[-4.11,324.68]]),4.18);
// The diagonal branch is a filled fork, all the way up to the right
// hand lane. Keep the road continuous across the former triangular island.
asphalt.push(uvRing([[18.69,174.05],[26.77,175.18],[28.44,204.86],[37.86,208.09],
 [19.3,212.04],[1,212.16],[-6.87,207.2],[-13.95,201.96],[-10.09,196.02],
 [-5.4,194.38],[.36,201.51],[3.03,200.02],[16.6,182.48]]));
ribbon(asphalt,uvRing([[20.34,179.05],[12.41,194.38],[1.32,208.38]]),7.61);
gardenTiles.push(garden);
slabs.push(rect(39.55,207,50.89,253.1),rect(5.34,210.57,46.31,216.82),
 rect(16.9,234.09,44.88,242.87),uvRing([[.18,218.24],[2.41,209.04],[13.28,210.78],[9.19,220.19]]));
ribbon(brick,uvRing([[.65,209.84],[-5,215.6],[-18.88,207.35]]),4.52);
grass.push(rect(-67,178,47.65,254.8),...groves);
for(const f of frames){
 concrete.push(ring(f.at,-14.32,-9.29,13.86,9.29));
 ribbon(brick,[f.at(13.86,0),f.at(21.9,0),f.at(26.61,0)],2.51)
}
// Around the sports centre. Two separate paths run alongside the
// bleachers, then join at the pool fence. The small gate is a spur.
const {nodes:n}=data.network;
const lane=(ids,w,dest=asphalt)=>ribbon(dest,ids.map(p=>typeof p==='number'?n[p]:site(...p)),w);
ribbon(asphalt,[...outerWalk,n[358],n[112]],laneWidth);
lane([112,[-131.58,224.91],[-124.09,228.18]],3.87,slabs);
// Draw a continuous edge along the oblique wall. Both ends of the
// through lane flare into the forecourt, not into the building itself.
const c=gates.C;
asphalt.push([gym.at(-27.15,-66.86),c.at(-9.37,-.06),c.at(-c.half,0),c.at(c.half,0),
 st(0,5.16),st(0,8.68),st(2.047,9.07),st(-2.1,14.127),
 st(-6,14.51),st(-19,3.53),gym.at(-35.3,-62.13)]);
const levelApron=[c.at(-7.31,-2.59),c.at(-7.31,.01),c.at(c.half,.01),st(0,5.16),
 st(0,8.68),st(3.985,8.68),st(3.985,10.96),st(.42,flank(.42)),st(-3.54,9.98),c.at(-5.42,-3.27)];
lane([344,386,172],4.72,slabs);
// The rear lane is straight. Its two returns stop at the stair edges.
lane([[-177.65,35.36],[-169.1,40.7],[-165.55,35.5],[-163.4,35.5]],2.64,brick);
lane([172,[-175.52,-14.12],[-179.51,-24.14]],5.32);
asphalt.push([gym.at(25.32,-66.86),gym.at(34.47,-66.86),gym.at(43.95,-54.24),
 gym.at(43.19,-51.62),gym.at(38.96,-51.88),gym.at(32.16,-60.39),gym.at(25.32,-60.39)]);
lane([[-240.28,-23.88],[-236.47,-20],[-211,-24.8],[-179.51,-24.14]],4.92,slabs);
asphalt.push(ring(gym.at,-39.52,-65.39,-33.18,18.18),
 ring(gym.at,-42.36,-66.86,30.71,-60.39),ring(gym.at,-39.52,12.97,29.42,18.182));
slabs.push(ring(gym.at,-40.38,-65.47,36.17,-49.67),ring(gym.at,-40.49,-51.27,-31.59,18.3),
 ring(gym.at,-37.32,-.74,37.94,15.6),ring(gym.at,31.1,-55.52,41.43,13.81),
 [st(-.17,8.61),st(5.9,8.61),st(5.9,flank(5.9)+.07),st(-.17,flank(-.17)+.07)],
 ring(st,0,-.65,107.1,11.97),ring(st,4.08,8.68,arcade.right,arcade.outer),
 ring(st,arcade.left-.036,arcade.outer-.034,arcade.right+.078,arcade.end+.054),
 ring(st,arcade.right,11.92,107.1,18.26),ring(st,hall.far,18.12,94.7,44.13));
// The passage behind the club and the wide space in front of the gable
// are connected, but have different widths. The point where the diagonal
// ends is shared by both paving polygons.
concrete.push([st(-1.12,11.56),st(-1.12,16.14),st(.42,flank(.42)+7.92),st(31.14,44.91),st(hall.near,45.29),
 st(hall.near,arcade.end),st((arcade.end-flank(0))/.82,arcade.end),st(.42,flank(.42))],
 ring(st,arcade.right,arcade.end-.084,hall.far,hall.inner),ring(st,hall.near-.32,hall.outer,hall.far,44.21),
 ring(st,arcade.glassEnd-.075,18.12,hall.far+.072,arcade.end+.066));
grass.push(ring(wallHedge.at,-wallHedge.len/2-1,-1.03,wallHedge.len/2+1,1.03),rect(-203.82,-24.94,-160.84,96.22),rect(-227.6,62,-122.14,223.62),
 ring(st,3.4,12.51,106.08,45.4));
 // Follow the campus wall past the badminton hall. The old bounding
 // rectangle ended in the middle of an uninterrupted lawn. The pool
 // perimeter, the lane and the flagstones are cut out by emit below.
 const verge=ring(st,21,40,100,91);
 for(const [strip] of clip.intersection([verge],data.campus[0]))grass.push(strip);

// The planted verge tapers into the outside of the bend. At the
// construction bypass and the side of the library, carry the stone
// apron past the trunks so that the pit cut below has a complete rim.
grass.push(uvRing([[244.92,82.26],[257.72,82.26],[249.46,98.14],[247.97,100.04],[245.18,101.58]]));
slabs.push(uvRing([[-224.16,-20.28],[-211.01,-24.26],[-203.79,-23.879],[-203.79,-11.752]]),
 rect(-157.76,-210.61,-114.54,-203.734),rect(-114.73,-211.37,-106.796,-203.611));

// Finish hard against the planter. Extra coverage here is cut away
// by the planters and the carriageway before any triangles are emitted.
slabs.push(rect(-17.839,-7.49,-12.403,-4.98),rect(206.37,111.99,209.463,119.446));
// At the tennis courts the brick path and concrete sideline were
// surveyed on different bearings. Close the taper on the court side.
concrete.push(uvRing([[21.07,288.047],[22.179,288.727],[10.738,306.178],[10.132,305.673]]));
// Carry the paving through the tee where two almost collinear
// segments of the gym approach used to leave a thin grass notch.
slabs.push(uvRing([[-189.89,-6.094],[-189.012,-5.725],[-189.06,-5.582],[-189.94,-5.949]]));
const byKind={asphalt,slabs,plazaTiles,brick,grass,concrete,gardenTiles};
for(const d of districts){
 asphalt.push(...d.roads);slabs.push(...d.slabs);plazaTiles.push(...d.tile);
 brick.push(...d.brick);grass.push(...d.grass);concrete.push(...d.concrete);
 for(const {kind,w,points} of d.walks)ribbon(byKind[kind],points,w)
}

// Align all earlier sections to their exact outlines, never to an
// approximate bounding box. Narrow slivers from CSV source precision
// are discarded before sending the opaque geometry to the browser.
const previous=[...Object.values(westSurfaces),...Object.values(southSurfaces)].flat();
// The bay, flags and bypass use one continuous outline. Merge their
// local edges before rotating and rounding to avoid thin gaps between
// a long edge and the two shorter edges that meet it.
const siteBounds=[[-.68,-2.64,14.21,1.65],[11.04,1.46,14.29,28.6],
 ...apronPaving,rearFlags,bikePad,[68.24,33.99,72.12,56.52],[96.35,27.7,105.69,36.4]];
const siteGround=clip.union(...siteBounds.map(bounds=>[ring((x,z)=>[x,z],...bounds)]));
export const reservedGround=[
 ...carParks.map(c=>c.hole),plateau,poolWall,pitchFence,lawnTennis,
 ...data.grounds.filter(([k])=>k==='tennis').map(([,r])=>r[0]),
 ...ramps.map(({f,half,len})=>ring(f.at,-half,-len,half,0)),
 ring(libraryPoint,-31.72,5.08,32.68,40.24),
 // B1 is paved, right down to the foot of the arched staircase.
 ring(main,162.773,-29.749,190.382,-3.093),
 ...siteGround.map(([outer])=>outer.slice(0,-1).map(p=>sitePoint(...p)))
];
const snap=([x,y])=>[Math.round(x*10000)/10000,Math.round(y*10000)/10000];
const union=rings=>clip.union(...rings.map(r=>[r.map(snap)]));
let occupied=clip.union(previous,union(reservedGround));
function emit(rings){
 const raw=union(rings);
 const part=rings===asphalt?roundJunctions(raw):raw,out=clip.difference(part,occupied);
 occupied=clip.union(occupied,part);
 return out
}
// Paved parking beside the gym, kitchen and recessed annex.
const bikeBays=emit([rect(14.18,62.77,16.85,79.043),rect(334.206,-18.42,339.435,-11.55),ring(gym.at,21.14,-66.77,23.36,-64.72),ring(gym.at,21.14,-62.03,23.36,-60.41),
 rect(130.67,170.21,140.48,172.17),rect(146.08,174.411,161.61,176.84),
 rect(137.19,177.6,139.69,193.43),rect(140.11,184.93,150.61,192.07),rect(136.21,191.47,140.29,199.86),
 rect(191.15,88.34,193.31,102.22),parcelApron,
 rect(-129.021,351.93,-105.84,354.091),rect(-86.11,350.78,-67.01,352.87),
 rect(-54.051,350.704,-40.65,352.814),rect(-26.834,358.977,-22.579,361.113)]);
const border=emit([garageBorder]);
const gateApron=emit([levelApron]);
const diagonal=[];
for(const path of innerPaths)ribbon(diagonal,uvRing(path),1.969);
// Carve the screen garden out of the forecourt before laying the flags.
const carriageways=emit(asphalt),screenLawn=emit([rect(304.54,-87.68,317.21,-81.14)]);
const parts={
 asphalt:carriageways,beds:[...border,...emit([...groves,...planters.filter(p=>p!==garageBorder)])],garden:emit(gardenTiles),
 brick:emit(brick),plaza:emit(plazaTiles),slabs:emit(slabs),concrete:[...bikeBays,...gateApron,...emit(concrete)],grass:clip.union(screenLawn,emit(grass))
};

// Finish the strips *between* survey districts. Earlier surfaces keep
// their exact boundaries, even on a diagonal. End the last strips at
// the campus fence, leaving the river path and the courts untouched.
function finish(kind,...bounds){
 const area=clip.intersection(data.campus[0],union(bounds.map(b=>rect(...b))));
 const patch=clip.difference(area,occupied);
 if(patch.length){
   parts[kind]=clip.union(parts[kind],patch);
   occupied=clip.union(occupied,patch)
 }
}
// Stone flags at the library, including the side returns on the two
// sides of the flight. The striped centre has its own floor mesh.
finish('plaza',[-121.3,-197.9,-114.47,-146.2]);
// Short paved returns into the two library courtyards follow the
// buildings. Keep the central lawns, instead of paving the whole lot.
finish('slabs',[-169.5,-271.4,-164.31,-131.8],
 [-167,-267.36,-113.49,-262.74],[-166.48,-263.67,-161.21,-247.11],
 [-165.06,-251.59,-115.78,-247.07],[-119.31,-248.11,-113.54,-233.85],
 [-124.91,-236.24,-115.76,-229.36],[-156.86,-231.11,-121.65,-226.93],
 [-156.92,-249.71,-152.18,-226.93],[-167.32,-219.98,-121.62,-210.57],
 [-165.79,-204.39,-157.72,-188.25],[-165.79,-190.69,-133.34,-186.79],
 [-138,-187.19,-133.34,-176.79],[-143.46,-180.95,-134.46,-176.86],
 [-143.82,-177.64,-141.63,-158.81],[-143.42,-164.94,-134.83,-161.1],
 [-138.64,-164.21,-133.4,-155.08],[-166.08,-158.97,-133.49,-155.06],
 [-131.1,-139.61,-78.84,-132.55],[-116,-212.18,-79.43,-200.05],
 [-116,-225.55,-92.73,-215.88],[-243,-34.55,-233.5,-32.58],[-219,-28.04,-199.77,-25.61],
 [248.8,-177.09,260.39,-165.9],[190,102.22,209.3,119.4],[167.5,126.74,193.48,171.64],
 [-143,218.98,-67.6,247.3],[-232.95,215.7,-227.38,220.81],
 [-165.81,351,-112.46,361.07],[-153.68,376.28,-3.45,379.14],
 [64.62,233.98,112.2,244.49],[-277.06,40.9,-226.67,69.51]);
finish('grass',
 // Both sides of the small tennis court and the triangular returns at
 // the turn to the dormitories. The small gate remains on paving.
 [-233.63,223.1,-141.59,302.21],[-154.78,274.7,-70,337.61],[-139,229,-68,255],
 [-167,324,54.1,392.5],[21.38,232.05,109.8,326.38],[129.7,203.77,161,220.33],
 // From the foot of the academic buildings to the perimeter, including
 // the long, former one-metre break next to the software school.
 [115.79,-39.7,179.32,92.07],[163.54,-163,178.31,-126.45],
 [168.83,78.67,291.13,172.05],[274.97,-236.34,346.53,81],
 [223.64,-288.33,278.55,-241],
 [198,-275.47,211.27,-270.94],[-36.07,-207.92,146.33,-191.2],
 [-170,-289.69,-108.49,-132.26],[-68.64,-155.32,-53,-146.44],[14.9,170.34,17.74,176.28],
 [25.89,97.13,30.89,98.41]);

// In the footage the dining forecourt has its own grid of small, pale
// pavers, bounded by dark bands. Cut it out of the plaza only once.
const apron=union([rect(128.2,105.4,188.2,127)]);
parts.forecourt=clip.intersection(parts.plaza,apron);
parts.plaza=clip.difference(parts.plaza,apron);

// The pale gold and grey paving share an exact seam on the raised walk.
const pattern=union(diagonal);
parts.inlay=clip.intersection(parts.garden,pattern);
parts.garden=clip.difference(parts.garden,pattern);

// Cut the soil into the ground before triangulation. A stone rim no
// longer has to conceal another layer of unbroken pavement underneath.
const paved=Object.entries(parts).filter(([k])=>k!=='grass'&&k!=='beds').flatMap(([,v])=>v);
const pits=[];
for(const p of trees){
 const [u,v]=uv(p);
 if(u< -285||u>350||v< -283||v>395)continue;
 if(paved.some(([outer,...holes])=>within(p,outer)&&!holes.some(r=>within(p,r)))){
   pits.push(ring(frame(p).at,-.653,-.653,.653,.653))
 }
}
const soil=clip.difference(union(pits),previous,union(reservedGround));
for(const kind of Object.keys(parts))parts[kind]=clip.difference(parts[kind],soil);
parts.soil=soil;
export const northSurfaces=compilePaving(parts);
