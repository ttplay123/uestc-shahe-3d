// Export the same four walkable decks, not a second hand-placed model.
// node scripts/teaching-assembly.mjs path/to/scene.json
// blender -b --factory-startup --python-exit-code 1 -P scripts/teaching.py -- path/to/scene.json path/to/teaching.blend
import {writeFile} from 'node:fs/promises';
import {Matrix4,Object3D} from 'three';
import {teachingLevels} from '../src/teaching-plan.js';
import {design} from '../src/teaching-design.js';
import {ink} from '../src/teaching-kit.js';
import {transform,extrusion} from '../src/teaching-batches.js';

const dest=process.argv[2];
if(!dest)throw new Error('Pass a staging .json path');
const dummy=new Object3D();
const up=new Matrix4().makeRotationX(Math.PI/2),down=up.clone().invert();
const matrix=new Matrix4();
function record(o){
 const [style,color]=ink(o.c);
 const d={type:o.type,name:o.name,style,color,n:o.n};
 if(o.path){
   // Includes holes and the small bevels on the gilt lettering.
   const g=extrusion(o).applyMatrix4(up);
   d.tri=Array.from(g.attributes.position.array);
   g.dispose()
 }else{
   matrix.multiplyMatrices(up,transform(o,dummy)).multiply(down).transpose();
   d.matrix=matrix.toArray()
 }
 return d
}
const levels=teachingLevels.map(design).map(({shapes,...level})=>({...level,shapes:shapes.map(record)}));
await writeFile(dest,JSON.stringify({version:1,levels},(k,v)=>{
 if(typeof v!=='number')return v;
 if(!Number.isFinite(v))throw Error('Invalid transform '+k);
 return Math.round(v*1e7)/1e7
}));
console.log('Metric assembly:',levels.map(l=>l.label+' '+(l.layer?2:1)+'F × '+l.shapes.length).join(' · '))
