import {readFile} from 'node:fs/promises';
import {pack} from 'gltfpack';
import sharp from 'sharp';

function writeJSON(bin,doc){
 const json=Buffer.from(JSON.stringify(doc));
 const head=Buffer.concat([bin.subarray(0,20),json,Buffer.alloc((4-json.length%4)%4,32)]);
 const out=Buffer.concat([head,bin.subarray(20+bin.readUInt32LE(12))]);
 out.writeUInt32LE(out.length,8);
 out.writeUInt32LE(head.length-20,12);
 return out
}

// Keep the editable GLB untouched. The positions remain floating point:
// the foot contact controller reads the skinned vertices in metres.
export async function packedStudent(){
 const raw=await readFile(new URL('../src/art/student.glb',import.meta.url));
 const n=raw.readUInt32LE(12),gltf=JSON.parse(raw.subarray(20,20+n));
 const bytes=raw.subarray(28+n);
 for(const image of gltf.images){
   const view=gltf.bufferViews[image.bufferView],a=view.byteOffset||0;
   const tex=await sharp(bytes.subarray(a,a+view.byteLength)).webp({quality:93,effort:5}).toBuffer();
   if(tex.length>=view.byteLength)continue;
   tex.copy(bytes,a);
   view.byteLength=tex.length;
   image.mimeType='image/webp'
 }
 // gltfpack copies each referenced view to the compressed file, discarding
 // the padding after each new WebP image. Retain all three clips and bones.
 const source=writeJSON(raw,gltf);
 let output;
 await pack(['-i','student.glb','-o','mobile.glb','-cc','-ce','ext','-kn','-km','-ac',
   '-vpf','-vp','15','-vt','14','-ar','16','-af','0'],{
   read(){return source},
   write(name,data){output=Buffer.from(data)}
 });
 if(!output?.length)throw Error('Missing student model');
 // WebP-only images must be declared via the glTF texture extension.
 const result=JSON.parse(output.subarray(20,20+output.readUInt32LE(12)));
 for(const t of result.textures){
   if(result.images[t.source]?.mimeType!=='image/webp')continue;
   (t.extensions??={}).EXT_texture_webp={source:t.source};
   delete t.source;
   for(const list of [result.extensionsUsed,result.extensionsRequired])
     if(!list.includes('EXT_texture_webp'))list.push('EXT_texture_webp')
 }
 return writeJSON(output,result)
}
