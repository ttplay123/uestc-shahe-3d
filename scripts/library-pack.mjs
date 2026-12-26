import {deflateRawSync} from 'node:zlib';
import {readFile} from 'node:fs/promises';

// Separating quantised coordinates, normals and pigment channels keeps a
// bevel or a cream-coloured panel cheap. Index deltas are usually tiny.
export async function libraryMesh(source='library-fittings'){
 const b=await readFile(new URL('../src/art/'+source+'.bin',import.meta.url));
 if(b.toString('ascii',0,4)!=='LBR2')throw Error('Rebuild '+source+' in Blender');
 const out=Buffer.alloc(b.length);
 let o=6;
 b.copy(out,0,0,o);
 for(let j=0;j<b.readUInt16LE(4);j++){
   const v=b.readUInt16LE(o+1),idx=b.readUInt16LE(o+3),header=b[o]+5;
   b.copy(out,o,o,o+header);o+=header;
   for(let i=0;i<v;i++)for(let k=0;k<13;k++)out[o+i+k*v]=b[o+i*13+k];
   o+=v*13;
   let last=0;
   for(let i=0;i<idx;i++){
     const x=b.readUInt16LE(o+i*2),q=(x-last)&65535;
     last=x;out[o+i]=q&255;out[o+i+idx]=q>>>8
   }
   o+=idx*2
 }
 if(o!==out.length)throw Error('Library mesh layout');
 return deflateRawSync(out,{level:9}).toString('base64')
}
