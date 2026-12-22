// Build step only. Neighbouring districts may have cut the same edge at
// different points, particularly where the bridge meets two footways.
// Give all four a final common set of vertices at Float32 precision.
import {compilePaving} from './paving-mesh.js';
import {northSurfaces} from './north-surface-plan.js';
import {southSurfaces} from './south-surface-plan.js';
import {westSurfaces} from './west-surface-plan.js';
import {xinSurfaces} from './xin-surface-plan.js';

const districts={north:northSurfaces,south:southSurfaces,west:westSurfaces,xin:xinSurfaces};
const parts={};
for(const [district,surfaces] of Object.entries(districts)){
 for(const [kind,polys] of Object.entries(surfaces)){
   parts[district+'/'+kind]=polys.map(poly=>poly.map(r=>[...r,r[0]]))
 }
}
// Just over one float unit at the far end of the survey (512 metres).
const mesh=compilePaving(parts,.000034);
export const campusPaving=Object.fromEntries(Object.entries(districts).map(([district,surfaces])=>[
 district,Object.fromEntries(Object.keys(surfaces).map(kind=>[kind,mesh[district+'/'+kind]]))
]));
