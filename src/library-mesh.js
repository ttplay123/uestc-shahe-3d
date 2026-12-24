import * as T from 'three';
import {inflateSync} from 'three/examples/jsm/libs/fflate.module.js';

export function unpackLibrary(encoded){
 const bytes=atob(encoded),stream=new Uint8Array(bytes.length);
 for(let i=0;i<bytes.length;i++)stream[i]=bytes.charCodeAt(i);
 const b=inflateSync(stream);
 const get=i=>b[i]+256*b[i+1];
 if(String.fromCharCode(...b.subarray(0,4))!=='LBR2')throw Error('Library geometry version');
 const parts={},c=new T.Color();
 let k=6;
 for(let i=0;i<get(4);i++){
   const w=b[k],v=get(k+1),t=get(k+3);
   k+=5;
   const key=String.fromCharCode(...b.subarray(k,k+w));
   k+=w;
   const xyz=new Float32Array(3*v),norm=new Int8Array(3*v),tint=new Float32Array(3*v);
   const id=new Uint8Array(v),tri=new Uint16Array(t);
   for(let j=0;j<v;j++){
     for(let a=0;a<3;a++){
       const l=k+j+a*2*v;
       xyz[j*3+a]=((b[l]|b[l+v]<<8)<<16>>16)/8000;
       norm[j*3+a]=b[k+j+(6+a)*v]
     }
     c.setRGB(b[k+j+9*v]/255,b[k+j+10*v]/255,b[k+j+11*v]/255,T.SRGBColorSpace).toArray(tint,j*3);
     id[j]=b[k+j+12*v]
   }
   k+=v*13;
   let prev=0;
   for(let j=0;j<t;j++)tri[j]=prev=(prev+b[k+j]+256*b[k+j+t])&65535;
   k+=t*2;
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.BufferAttribute(xyz,3));
   g.setAttribute('normal',new T.BufferAttribute(norm,3,true));
   g.setAttribute('color',new T.BufferAttribute(tint,3));
   g.setAttribute('finish',new T.BufferAttribute(id,1));
   g.setIndex(new T.BufferAttribute(tri,1));
   g.computeBoundingSphere();
   parts[key]=g
 }
 return parts
}
