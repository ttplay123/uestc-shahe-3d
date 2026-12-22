import {inflateSync} from 'three/examples/jsm/libs/fflate.module.js';

// Shared survey coordinates. The high-resolution map covers 960 x 792 m.
export const texels=8/3,atlasWidth=2560,atlasHeight=2112;
export function unpackLawn(base64){
 const data=atob(base64),packed=new Uint8Array(data.length);
 for(let i=0;i<data.length;i++)packed[i]=data.charCodeAt(i);
 const mask=inflateSync(packed);
 if(mask.length!==atlasWidth*atlasHeight)throw Error('Unexpected lawn dimensions');
 return mask
}
export function cell(x,y){
 return Math.floor(atlasHeight/2-y*texels)*atlasWidth+Math.floor(atlasWidth/2+x*texels)
}
