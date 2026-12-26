// Compile a planting mask from the original, full-resolution campus map.
// The phone's preview and the final terrain use the very same planting.
// A texel records the surface height in mm. 255 is natural ground at
// zero and 0 means no growth (including pavement, courts and buildings).
import sharp from 'sharp';
import {libraryPoint} from '../src/library-layout.js';
import {fileURLToPath} from 'node:url';
import {deflateRawSync} from 'node:zlib';
import {campusPaving} from '../src/campus-paving.js';
import {basis,data,south,xin} from '../src/places.js';
import {span,site as toWorld} from '../src/north-grid.js';
import {groves,planters} from '../src/north-land-plan.js';
import {fourth} from '../src/academic-plan.js';
import {estimatedDoors} from '../src/closed-doors.js';
import {carParks} from '../src/garage-layout.js';
import {porchSides,shrubRows} from '../src/south-layout.js';
import {admissionsFace} from '../src/west-layout.js';
import {lawn,planting,awningBeds,marketBeds} from '../src/xin-layout.js';
import {palmBed} from '../src/xin-verges.js';
import {reservedGround} from '../src/north-surface-plan.js';
import {tunnel,tunnelWorld,portal} from '../src/passage.js';
import {lawnTennis} from '../src/field-plan.js';
import {site,plantingCuts,groveSoil} from '../src/worksite.js';
import {standRing,hallRing,turnWall} from '../src/stand-layout.js';
import {atlasWidth as width,atlasHeight as height,texels} from '../src/lawn-grid.js';

const px=x=>x*texels+width/2;
const py=y=>height/2-y*texels;
const first=n=>Math.max(0,Math.ceil(n-.5));

// Even/odd fill at texel centres. A hole preserves the layer beneath it.
function paint(map,rings,value){
 const rows=new Map();
 for(const ring of rings){
   let [x,y]=ring.at(-1);
   if(!Number.isFinite(x)||!Number.isFinite(y))throw Error('Expected a lawn polygon with coordinate pairs');
   x=px(x);y=py(y);
   for(const [u,v] of ring){
     const X=px(u),Y=py(v);
     const end=Math.min(height,first(Math.max(Y,y)));
     for(let row=first(Math.min(Y,y));row<end;row++){
       if(!rows.has(row))rows.set(row,[]);
       rows.get(row).push(x+(row+.5-y)*(X-x)/(Y-y))
     }
     x=X;y=Y
   }
 }
 for(const [j,list] of rows){
   list.sort((a,b)=>a-b);
   for(let k=0;k+1<list.length;k+=2){
     const l=first(list[k]),r=Math.min(width,first(list[k+1]));
     if(l<r)map.fill(value,j*width+l,j*width+r)
   }
 }
}
// Thin strips inside the Xin walls are mostly a pale blur in the
// low-resolution street drawing. Paint the full verge up to the fence.
// The campus limit, actual paving, thresholds and buildings still win.
const fenceLawns=[
 [[-455,31.1],[-438.41,34.9],[-436.28,49.92],[-455,39.55]],
 [[-446.95,-3.21],[-444.21,-33.88],[-439.17,-34.43],[-442.72,-1.72]],
 [[-437.38,-55.36],[-435.56,-79.11],[-430.49,-78.41],[-433.62,-55.34]],
 [[-428.51,52.16],[-407.91,58.48],[-416.72,77.33],[-426.22,61.12]],
 [[-392.07,-79.05],[-363.74,-82.11],[-363.52,-78.067],[-391.97,-75.355]],
 [[-400.06,-68.34],[-397.61,-68.64],[-395.18,-53.47],[-398.89,-53.04]]
];
export async function growable(){
 const {data:map,info}=await sharp(fileURLToPath(new URL('../src/art/terrain-campus.webp',import.meta.url)))
   .removeAlpha().raw().toBuffer({resolveWithObject:true});
 if(info.width!==width||info.height!==height||info.channels!==3)throw Error('Unexpected campus raster');
 const mask=new Uint8Array(width*height);
 for(const land of data.campus)paint(mask,land,255);
 // The base drawing still covers many small courtyards. Its green wash
 // is only a fallback where no measured surface has claimed the ground.
 const verges=new Uint8Array(mask.length);
 for(const outline of fenceLawns)paint(verges,[outline.map(p=>toWorld(...p))],1);
 for(let i=0;i<mask.length;i++)if(mask[i]&&!verges[i]){
   const k=i*3,g=map[k+1];
   if(g<84||g-map[k]<5||g-map[k+2]<15)mask[i]=0
 }
 for(const [zone,surfaces] of Object.entries(campusPaving)){
   for(const [name,areas] of Object.entries(surfaces)){
     const h=zone==='north'&&(name==='grass'||name==='beds')?42:
       zone==='south'&&name==='lawn'?36:zone==='west'&&name==='beds'?57:0;
     for(const poly of areas)paint(mask,poly,h)
   }
 }
 const bed=(f,r,h)=>paint(mask,[r.map(p=>f.at(...p))],h);
 bed(xin.reform,lawn,128);
 for(const {kind,ring,rise} of planting)paint(mask,[ring],kind==='grass'||kind==='shade'?Math.round(rise*1000):0);
 bed(xin.club,palmBed,0);
 for(const shape of awningBeds)bed(xin.store,shape,0);
 for(const shape of marketBeds)bed(xin.guiFront.hall,shape,0);
 // A building (unlike the paved polygons) can have several separate
 // footprints. Preserve inner courtyards but clear every built wing.
 for(const b of data.buildings)if(b.kind!=='roof')for(const poly of b.rings)paint(mask,poly,0);
 for(const [,poly] of data.context.blocks)paint(mask,poly,0);
 for(const [kind,rings] of data.grounds)if(kind!=='green')paint(mask,rings,0);
 // The library forecourt, construction bypass, sports decks and ramps
 // have their own floor meshes outside the district paving batches.
 for(const r of [...reservedGround,lawnTennis,site.ring,standRing,turnWall,hallRing])paint(mask,[r],0);
 // Cut out raised doorsteps, paths and planted masonry boxes which sit
 // on top of the base drawing rather than in the paving polygons.
 const clear=(at,x,z,w,d)=>paint(mask,[[at(x-w/2,z-d/2),at(x+w/2,z-d/2),
   at(x+w/2,z+d/2),at(x-w/2,z+d/2)]],0);
 for(const {center,az,width} of estimatedDoors)clear(basis(center,az),0,.802,width+.28,1.01);
 for(const {f,booth} of carParks)if(booth)clear(f.at,...booth,2.95,2.923);
 for(const {x,z,w,d} of shrubRows)clear(south.axis.at,x,z,w+.08,d+.08);
 for(const {cap,soil} of plantingCuts){
   paint(mask,cap,0);
   paint(mask,[soil],Math.round(1000*groveSoil))
 }
 // Raised kerbs can separate two *green* surfaces of equal height.
 // The raster alone cannot distinguish those boundaries.
 for(const ring of [...groves,...planters])for(let j=0;j<ring.length;j++){
   const edge=span(ring[j],ring[(j+1)%ring.length]);
   clear(edge.at,0,0,edge.len+.12,.54)
 }
 // Projecting ground-floor balconies in the backdrop along the gym road.
 const block=data.context.blocks.find(r=>r[2]===1342679338);
 const wall=span(...block[1][0].slice(1,3).reverse());
 clear(wall.at,0,1.08,wall.len,2.25);
 clear(fourth.at,0,1.43,fourth.len,2.86);
 clear(admissionsFace.at,0,1.205,admissionsFace.len-.23,2.41);
 for(const f of porchSides)for(const x of [-2.73,2.73])clear(f.at,x,3.23,.61,.601);
 const shop=data.edits.services.find(s=>s.id==='L12');
 const walk=shop.access.map(i=>data.network.nodes[i]);
 for(let i=1;i<walk.length;i++){
   const path=span(walk[i-1],walk[i]);
   clear(path.at,0,0,path.len+.75,3.12)
 }
 clear(basis(shop.center,shop.az),0,1.23,shop.width+.33,2.61);
 // Fully modelled courtyard. Keep map-derived turf and blades below the brick walks.
 clear(libraryPoint,0,-31.32,38.64,36.61);
 clear(libraryPoint,0,-47.25,65.54,4.67);
 // The terrain shader cuts away the stairwells at grade. Do the same
 // in the planting pass so no blades float above the descending treads.
 for(const [end,span] of [[0,tunnel.left],[tunnel.len,tunnel.right]]){
   clear(tunnelWorld,end+(end?-1:1)*span/2,0,span+1.23,2*(portal.wall+portal.cap+.23))
 }
 for(const lake of data.context.water)paint(mask,lake,0);
 return mask
}

export async function packedLawn(mask){
 mask??=await growable();
 return deflateRawSync(mask,{level:9}).toString('base64')
}
